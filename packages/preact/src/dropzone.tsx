/**
 * Dropzone and useFileDrop: take files the user drops or picks, and sort them before the app
 * sees them. The look lives in @beastui/css (components/dropzone.css): class="b-dropzone" and
 * its parts, class="b-dropzone-target" for a whole region.
 *
 * What this file adds, the parts that are easy to get wrong by hand:
 * - the drag state does not flicker: dragleave fires each time the pointer crosses a child, so
 *   the hook counts entries and exits instead of trusting one event;
 * - only files light the box up: dragging a text or a link does nothing;
 * - `accept` is checked on drop too. The browser applies it in the picker only;
 * - every refused file comes back with its reason (type, size, count, or the app's own), so the
 *   app can say exactly what went wrong;
 * - a file dropped next to the box does not replace the page: while a drop target is mounted,
 *   the window refuses drops that nothing else took (native file inputs keep theirs).
 *
 * The Dropzone's way in for the keyboard and for voice control is a real button: a hidden
 * native input cannot be named by voice (GOV.UK's research), and WCAG 2.5.7 wants a drag
 * offered another way. A click anywhere in the box opens the picker too.
 */
import type { ComponentChildren, HTMLAttributes, JSX } from 'preact';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Button } from './button';
import { join } from './field';

/** Why a file was refused. 'type' | 'size' | 'count', or what the app's validate returned. */
export type FileRejectionReason = 'type' | 'size' | 'count' | (string & {});

export type FileRejection = { file: File; reason: FileRejectionReason };

export type FileDropOptions = {
  /** The types to take, written like the input's accept: "audio/*,.flac,application/pdf". */
  accept?: string;
  /** Take several files at once. Off: two files dropped together are both refused ('count'). */
  multiple?: boolean;
  /** With multiple: the most files in one drop. More, and all are refused ('count'). */
  maxFiles?: number;
  /** The largest file, in bytes. Larger ones are refused ('size'). */
  maxSize?: number;
  /** The app's own rule, after type and size: return a reason to refuse the file, or nothing. */
  validate?: (file: File) => string | null | undefined;
  /** Nothing can be dropped. */
  disabled?: boolean;
  /** Every drop or pick, once: the files taken, and the ones refused with their reason. */
  onFiles: (accepted: File[], rejected: FileRejection[]) => void;
};

/** Spread on the drop target. The data attributes are what dropzone.css styles. */
export type FileDropTargetProps = {
  onDragEnter: (event: DragEvent) => void;
  onDragOver: (event: DragEvent) => void;
  onDragLeave: (event: DragEvent) => void;
  onDrop: (event: DragEvent) => void;
  'data-dragging'?: '';
  'data-reject'?: '';
};

export type FileDrop = {
  /** Files are held over the target. */
  dragging: boolean;
  /** What is held will be refused. Known before the drop for counts, and for types when
   * accept lists MIME types only: an extension cannot be read until the file lands. */
  reject: boolean;
  /** Sorts files from elsewhere (a picker, a paste) the same way, and calls onFiles. */
  take: (files: ArrayLike<File>) => [File[], FileRejection[]];
  props: FileDropTargetProps;
};

type Rules = { exts: string[]; mimes: string[] };

const parse = (accept: string | undefined): Rules => {
  const rules = (accept ?? '').split(',').map((rule) => rule.trim().toLowerCase()).filter(Boolean);
  return { exts: rules.filter((r) => r.startsWith('.')), mimes: rules.filter((r) => !r.startsWith('.')) };
};

const mimeMatches = (type: string, mimes: string[]): boolean => {
  const t = type.toLowerCase();
  return mimes.some((m) => (m.endsWith('/*') ? t.startsWith(m.slice(0, -1)) : t === m));
};

const accepts = (file: File, rules: Rules): boolean =>
  (!rules.exts.length && !rules.mimes.length) ||
  rules.exts.some((ext) => file.name.toLowerCase().endsWith(ext)) ||
  mimeMatches(file.type, rules.mimes);

/** Sorts files by the options, in that order: count, type, size, then the app's rule. */
export function sortFiles(files: ArrayLike<File>, options: Omit<FileDropOptions, 'onFiles' | 'disabled'>): [File[], FileRejection[]] {
  const list = Array.from(files);
  const max = options.multiple ? (options.maxFiles ?? Infinity) : 1;
  if (list.length > max) return [[], list.map((file) => ({ file, reason: 'count' }))];
  const rules = parse(options.accept);
  const accepted: File[] = [];
  const rejected: FileRejection[] = [];
  for (const file of list) {
    const reason = !accepts(file, rules)
      ? 'type'
      : options.maxSize !== undefined && file.size > options.maxSize
        ? 'size'
        : options.validate?.(file);
    if (reason) rejected.push({ file, reason });
    else accepted.push(file);
  }
  return [accepted, rejected];
}

const hasFiles = (event: DragEvent): boolean => Array.from(event.dataTransfer?.types ?? []).includes('Files');

/** Before the drop the browser shows kinds and MIME types, never names or sizes. */
const refusedWhileHeld = (event: DragEvent, options: FileDropOptions): boolean => {
  const items = Array.from(event.dataTransfer?.items ?? []).filter((item) => item.kind === 'file');
  const max = options.multiple ? (options.maxFiles ?? Infinity) : 1;
  if (items.length > max) return true;
  const rules = parse(options.accept);
  if (rules.exts.length || !rules.mimes.length) return false;
  // An empty type is unknown (some systems give none for .aiff, .flac): not refused yet.
  return items.some((item) => item.type !== '' && !mimeMatches(item.type, rules.mimes));
};

/* The window guard, shared by every mounted target. A drop that no target took (nothing called
   preventDefault) would make the browser open the file in place of the app. */
let guards = 0;
const isFileInput = (target: EventTarget | null): boolean =>
  target instanceof HTMLInputElement && target.type === 'file';
const guardOver = (event: DragEvent): void => {
  if (event.defaultPrevented || !hasFiles(event) || isFileInput(event.target)) return;
  event.preventDefault();
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'none';
};
const guardDrop = (event: DragEvent): void => {
  if (event.defaultPrevented || !hasFiles(event) || isFileInput(event.target)) return;
  event.preventDefault();
};

export function useFileDrop(options: FileDropOptions): FileDrop {
  const [dragging, setDragging] = useState(false);
  const [reject, setReject] = useState(false);
  const depth = useRef(0);
  // The latest options, read inside the handlers: an inline onFiles never goes stale.
  const latest = useRef(options);
  latest.current = options;

  const reset = (): void => {
    depth.current = 0;
    setDragging(false);
    setReject(false);
  };

  // Layout, not passive: set up in the same commit as the target, so a target that unmounts
  // before the next frame never leaves the guard counted.
  useLayoutEffect(() => {
    if (guards++ === 0) {
      window.addEventListener('dragover', guardOver);
      window.addEventListener('drop', guardDrop);
    }
    // A drag cancelled or dropped elsewhere may never leave this target cleanly.
    const end = (): void => reset();
    window.addEventListener('drop', end);
    window.addEventListener('dragend', end);
    return () => {
      window.removeEventListener('drop', end);
      window.removeEventListener('dragend', end);
      if (--guards === 0) {
        window.removeEventListener('dragover', guardOver);
        window.removeEventListener('drop', guardDrop);
      }
    };
  }, []);

  // Turned off mid-drag: drop the state, or the box would stay lit.
  useEffect(() => {
    if (options.disabled) reset();
  }, [options.disabled]);

  const take = (files: ArrayLike<File>): [File[], FileRejection[]] => {
    const sorted = sortFiles(files, latest.current);
    if (files.length) latest.current.onFiles(...sorted);
    return sorted;
  };

  const props: FileDropTargetProps = {
    onDragEnter: (event) => {
      if (latest.current.disabled || !hasFiles(event)) return;
      event.preventDefault();
      if (depth.current++ === 0) {
        setDragging(true);
        setReject(refusedWhileHeld(event, latest.current));
      }
    },
    onDragOver: (event) => {
      if (latest.current.disabled || !hasFiles(event)) return;
      // Without this, the browser never fires drop here.
      event.preventDefault();
      // Copy even when refused: the drop still reaches the app, which says why.
      if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
    },
    onDragLeave: () => {
      if (depth.current === 0) return;
      if (--depth.current === 0) reset();
    },
    onDrop: (event) => {
      if (latest.current.disabled || !hasFiles(event)) return;
      event.preventDefault();
      reset();
      take(event.dataTransfer?.files ?? []);
    },
    'data-dragging': dragging ? '' : undefined,
    'data-reject': dragging && reject ? '' : undefined,
  };

  return { dragging, reject: dragging && reject, take, props };
}

type NativeProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  'class' | 'className' | 'title' | 'icon' | 'onClick' | 'onDragEnter' | 'onDragOver' | 'onDragLeave' | 'onDrop'
>;

export type DropzoneProps = NativeProps &
  FileDropOptions & {
    /** The first line. Default: "Drop a file here", or "Drop files here" with multiple. */
    title?: ComponentChildren;
    /** What is taken: the types and the largest size. */
    description?: ComponentChildren;
    /** Replaces the upload icon. false: no icon. */
    icon?: ComponentChildren | false;
    /** The button's text. Default: "Choose file", or "Choose files" with multiple. */
    buttonLabel?: ComponentChildren;
    /** One line under the button, announced when it changes: the file chosen, a check
     * running, why files were refused. */
    status?: ComponentChildren;
    /** The last files were refused: the border and the status turn red. */
    invalid?: boolean;
    /** Posts the files taken with a native <form>, under this name. */
    name?: string;
    class?: string;
    className?: string;
  };

const UploadIcon = (): JSX.Element => (
  <svg class="b-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 15V4M7 9l5-5 5 5M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3" />
  </svg>
);

// A click on these does its own thing; anywhere else in the box opens the picker.
const OWN_CLICK = 'a, button, input, label, select, textarea, summary';

export function Dropzone({
  accept,
  multiple = false,
  maxFiles,
  maxSize,
  validate,
  disabled = false,
  onFiles,
  title,
  description,
  icon,
  buttonLabel,
  status,
  invalid = false,
  name,
  class: extraClass,
  className,
  ...rest
}: DropzoneProps): JSX.Element {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);

  // With a name, the input keeps the files taken, so a native form posts them; without, it is
  // emptied after each pick, so choosing the same file again still reports it.
  const keep = (accepted: File[]): void => {
    const el = input.current;
    if (!el || !name || !accepted.length) return;
    const transfer = new DataTransfer();
    accepted.forEach((file) => transfer.items.add(file));
    el.files = transfer.files;
  };

  const drop = useFileDrop({
    accept,
    multiple,
    maxFiles,
    maxSize,
    validate,
    disabled,
    onFiles: (accepted, rejected) => {
      keep(accepted);
      onFiles(accepted, rejected);
    },
  });

  const open = (): void => {
    if (!disabled) input.current?.click();
  };

  const descId = description !== undefined ? `${id}-desc` : undefined;

  return (
    <div
      {...rest}
      {...drop.props}
      class={join('b-dropzone', extraClass, className)}
      data-invalid={invalid ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      onClick={(event) => {
        if (!(event.target as Element).closest(OWN_CLICK)) open();
      }}
    >
      {icon !== false && <div class="b-dropzone__media">{icon ?? <UploadIcon />}</div>}
      <p class="b-dropzone__title" id={`${id}-title`}>
        {title ?? (multiple ? 'Drop files here' : 'Drop a file here')}
      </p>
      {description !== undefined && (
        <p class="b-dropzone__description" id={descId}>
          {description}
        </p>
      )}
      <div class="b-dropzone__actions">
        <Button disabled={disabled} aria-describedby={join(`${id}-title`, descId, `${id}-status`)} onClick={open}>
          {buttonLabel ?? (multiple ? 'Choose files' : 'Choose file')}
        </Button>
      </div>
      <p class="b-dropzone__status" id={`${id}-status`} role="status">
        {status}
      </p>
      <input
        ref={input}
        class="b-dropzone__input"
        type="file"
        tabIndex={-1}
        aria-hidden="true"
        accept={accept}
        multiple={multiple}
        name={name}
        disabled={disabled}
        onChange={(event) => {
          const el = event.currentTarget;
          const [accepted] = drop.take(el.files ?? []);
          if (!name || !accepted.length) el.value = '';
        }}
      />
    </div>
  );
}
