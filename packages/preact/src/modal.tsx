/**
 * Modal and Drawer: a native <dialog> driven by the app's state.
 * The look lives in @beastui/css (components/modal.css): class="b-modal" (+ "b-drawer").
 *
 * The browser does most of the work: showModal() puts the dialog in the top layer, makes the
 * page inert, keeps the focus inside and closes on Escape (MDN, <dialog>). What is left here:
 * - `open` is state, but a <dialog> opens and closes by method calls: an effect bridges the two;
 * - a click on the backdrop closes it: <dialog closedby> does that, but not in Safari 17.5
 *   (ADR 0005);
 * - the focus goes back to what opened it: native, with a safety net for Safari's edge cases.
 *
 * Both share one hook (useModalDialog) and one frame: a drawer is a modal on an edge. Inside,
 * ModalHeader, ModalBody and ModalFooter are optional parts with one shared inset; any content
 * can go straight in instead.
 */
import { createContext, type ComponentChildren, type DialogHTMLAttributes, type HTMLAttributes, type JSX } from 'preact';
import { useContext, useEffect, useId, useLayoutEffect, useRef } from 'preact/hooks';
import { Button } from './button';

type NativeProps = Omit<
  DialogHTMLAttributes<HTMLDialogElement>,
  'class' | 'className' | 'open' | 'onClose' | 'title' | 'closedby'
>;

/**
 * Who closes it. By default the user can (Escape, the backdrop, the close button), and `onClose`
 * tells the app. With `dismissible={false}`, only the app can, by setting `open` to false: for a
 * state the app knows will end on its own.
 */
type Dismissal =
  | {
      dismissible?: true;
      /**
       * The user asked to close: Escape, a click on the backdrop or the close button. Set `open`
       * to false here. Escape has already closed the dialog by then: the browser does it.
       */
      onClose: () => void;
    }
  | {
      /** Nothing the user does closes it: no close button, Escape and the backdrop do nothing. */
      dismissible: false;
      onClose?: () => void;
    };

export type ModalProps = NativeProps &
  Dismissal & {
  /** Shown or not. The app owns this state. */
  open: boolean;
  /** A hairline between the parts (header, body, footer). */
  divided?: boolean;
  /**
   * The parts (ModalHeader, ModalBody, ModalFooter), any of them, or content straight in the
   * box. Without a ModalHeader, name the modal with `aria-label`.
   */
  children?: ComponentChildren;
  class?: string;
  className?: string;
};

type PartProps<T extends EventTarget> = Omit<HTMLAttributes<T>, 'class' | 'className' | 'role'> & {
  children?: ComponentChildren;
  class?: string;
  className?: string;
};

export type ModalHeaderProps = Omit<PartProps<HTMLElement>, 'title'> & {
  /** The close button's name, for a screen reader. */
  closeLabel?: string;
};
export type ModalBodyProps = PartProps<HTMLDivElement>;
export type ModalFooterProps = PartProps<HTMLElement>;

export type DrawerProps = ModalProps & {
  /** The edge it comes from. `end` (the right, in a left-to-right page) by default. */
  side?: 'start' | 'end';
};

/** The state ↔ showModal() bridge, the backdrop click and the focus return. */
function useModalDialog(open: boolean, onClose: (() => void) | undefined, dismissible: boolean) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  // Latest props for the native event handlers, without re-binding them.
  const latest = useRef({ open, onClose, dismissible });
  latest.current = { open, onClose, dismissible };
  // Did the press start on the backdrop? A text selection dragged out of the box ends with a
  // click on the dialog too, outside its box: that one must not close it.
  const pressedOutside = useRef(false);

  // Layout effect: open before the browser paints, so there is no flash of the page alone.
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    // Escape first sends 'cancel': not dismissible, it is refused.
    const onCancel = (e: Event): void => {
      if (!latest.current.dismissible) e.preventDefault();
    };
    // 'close' fires however it closed: our close() above, Escape, a <form method="dialog">.
    const onNativeClose = (): void => {
      // Not dismissible and the app still says open: the browser closed it anyway. Chrome lets
      // Escape close a dialog without a cancellable 'cancel' when the user has not interacted
      // with the page yet (MDN, cancel event). It goes straight back.
      if (latest.current.open && !latest.current.dismissible) {
        if (dialog.isConnected) dialog.showModal();
        return;
      }
      // Safety net: if the browser left the focus nowhere, give it back to the opener.
      const lost = document.activeElement === null || document.activeElement === document.body;
      if (lost && opener.current?.isConnected) opener.current.focus();
      opener.current = null;
      // Closed by the browser while the app still says open: tell the app.
      if (latest.current.open) latest.current.onClose?.();
    };
    dialog.addEventListener('cancel', onCancel);
    dialog.addEventListener('close', onNativeClose);
    return () => {
      dialog.removeEventListener('cancel', onCancel);
      dialog.removeEventListener('close', onNativeClose);
      // Unmounted while open: the page must not stay inert.
      if (dialog.open) dialog.close();
    };
  }, []);

  const outside = (dialog: HTMLDialogElement, e: MouseEvent): boolean => {
    if (e.target !== dialog) return false;
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  return {
    ref,
    onPointerDown: (e: PointerEvent) => {
      pressedOutside.current = ref.current !== null && outside(ref.current, e);
    },
    onClick: (e: MouseEvent) => {
      const dismiss = pressedOutside.current && ref.current && outside(ref.current, e);
      if (dismiss && latest.current.dismissible) latest.current.onClose?.();
      pressedOutside.current = false;
    },
  };
}

const CloseIcon = (): JSX.Element => (
  <svg class="b-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

/** What the parts need from their modal: the title's id, which names it, and how to close. */
const ModalContext = createContext<{ titleId: string; onClose?: () => void; dismissible: boolean } | null>(
  null,
);

const join = (...names: (string | undefined)[]): string => names.filter(Boolean).join(' ');

function Frame({
  open,
  onClose,
  dismissible = true,
  divided,
  children,
  classes,
  ...rest
}: Omit<ModalProps, 'class' | 'className'> & { classes: string }): JSX.Element {
  const dialog = useModalDialog(open, onClose, dismissible);
  const titleId = useId();
  // Named by the header's title, unless the app names it itself.
  const labelledBy = rest['aria-labelledby'] ?? (rest['aria-label'] === undefined ? titleId : undefined);
  return (
    <dialog
      {...rest}
      {...dialog}
      class={classes}
      data-divided={divided ? '' : undefined}
      aria-labelledby={labelledBy}
    >
      <ModalContext.Provider value={{ titleId, onClose, dismissible }}>{children}</ModalContext.Provider>
    </dialog>
  );
}

/** The title, which names the modal, and the close button (none when it is not dismissible). */
export function ModalHeader({
  closeLabel = 'Close',
  children,
  class: extraClass,
  className,
  ...rest
}: ModalHeaderProps): JSX.Element {
  const modal = useContext(ModalContext);
  return (
    <header {...rest} class={join('b-modal-head', extraClass, className)}>
      <h2 class="b-modal-title" id={modal?.titleId}>
        {children}
      </h2>
      {modal?.dismissible !== false && (
        <Button class="b-modal-close" variant="quiet" iconOnly aria-label={closeLabel} onClick={modal?.onClose}>
          <CloseIcon />
        </Button>
      )}
    </header>
  );
}

/** The content. The only part that scrolls, so the header and the footer stay in view. */
export function ModalBody({ class: extraClass, className, ...rest }: ModalBodyProps): JSX.Element {
  return <div {...rest} class={join('b-modal-body', extraClass, className)} />;
}

/** The actions (Cancel, Save), at the end of the row. */
export function ModalFooter({ class: extraClass, className, ...rest }: ModalFooterProps): JSX.Element {
  return <footer {...rest} class={join('b-modal-foot', extraClass, className)} />;
}

/** A box in the middle of the screen, for a short task or a question: confirm, rename, end of a game. */
export function Modal({ class: extraClass, className, ...props }: ModalProps): JSX.Element {
  return <Frame {...props} classes={join('b-modal', extraClass, className)} />;
}

/** A modal on an edge, for longer content beside the page's context: details, settings, a guide. */
export function Drawer({ side = 'end', class: extraClass, className, ...props }: DrawerProps): JSX.Element {
  return (
    <Frame
      {...props}
      data-side={side === 'start' ? 'start' : undefined}
      classes={join('b-modal b-drawer', extraClass, className)}
    />
  );
}
