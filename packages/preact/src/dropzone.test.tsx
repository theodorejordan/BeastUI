import '@beastui/css/beastui.css';
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { Dropzone, useFileDrop, type FileDropOptions } from './dropzone';

const root = document.body.appendChild(document.createElement('div'));
afterEach(() => render(null, root));

const box = (): HTMLElement => document.querySelector('.b-dropzone')!;
const fileInput = (): HTMLInputElement => document.querySelector('.b-dropzone__input')!;

const mp3 = (name = 'Interview.mp3', size = 10): File => new File([new Uint8Array(size)], name, { type: 'audio/mpeg' });
const pdf = (): File => new File(['%PDF'], 'Contract.pdf', { type: 'application/pdf' });

const transfer = (files: File[]): DataTransfer => {
  const data = new DataTransfer();
  files.forEach((file) => data.items.add(file));
  return data;
};

const fire = (el: Element, type: string, data: DataTransfer): DragEvent => {
  const event = new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: data });
  el.dispatchEvent(event);
  return event;
};

/** A whole drag: enter the box, cross a child, then drop. */
const dropOn = (el: Element, files: File[]): void => {
  const data = transfer(files);
  fire(el, 'dragenter', data);
  fire(el, 'dragover', data);
  fire(el, 'drop', data);
};

const tick = (): Promise<void> => new Promise((r) => setTimeout(r));

describe('Dropzone', () => {
  it('draws the box, a named button tied to the text, and an empty live status', () => {
    render(<Dropzone description="MP3 or WAV, up to 2 GB." onFiles={() => {}} />, root);
    const button = page.getByRole('button', { name: 'Choose file' }).element() as HTMLButtonElement;
    expect(box().querySelector('.b-dropzone__title')!.textContent).toBe('Drop a file here');
    const described = button.getAttribute('aria-describedby')!.split(' ').map((id) => document.getElementById(id)!.textContent);
    expect(described).toEqual(['Drop a file here', 'MP3 or WAV, up to 2 GB.', '']);
    expect(box().querySelector('.b-dropzone__status')!.getAttribute('role')).toBe('status');
    expect(fileInput().tabIndex).toBe(-1);
  });

  it('multiple changes the default words and the input', () => {
    render(<Dropzone multiple onFiles={() => {}} />, root);
    expect(page.getByRole('button', { name: 'Choose files' }).element()).toBeTruthy();
    expect(box().querySelector('.b-dropzone__title')!.textContent).toBe('Drop files here');
    expect(fileInput().multiple).toBe(true);
  });

  it('lights up while files are held, without flickering over children, and takes the drop', async () => {
    const onFiles = vi.fn();
    render(<Dropzone onFiles={onFiles} />, root);
    const data = transfer([mp3()]);
    const title = box().querySelector('.b-dropzone__title')!;
    expect(fire(box(), 'dragenter', data).defaultPrevented).toBe(true);
    await tick();
    expect(box().hasAttribute('data-dragging')).toBe(true);
    // Into a child: enter on the child, then leave the box. Still lit.
    fire(title, 'dragenter', data);
    fire(box(), 'dragleave', data);
    await tick();
    expect(box().hasAttribute('data-dragging')).toBe(true);
    expect(fire(title, 'dragover', data).defaultPrevented).toBe(true);
    fire(title, 'drop', data);
    await tick();
    expect(box().hasAttribute('data-dragging')).toBe(false);
    expect(onFiles).toHaveBeenCalledWith([data.files[0]], []);
  });

  it('goes dark when the files leave', async () => {
    render(<Dropzone onFiles={() => {}} />, root);
    const data = transfer([mp3()]);
    fire(box(), 'dragenter', data);
    fire(box(), 'dragleave', data);
    await tick();
    expect(box().hasAttribute('data-dragging')).toBe(false);
  });

  it('ignores a dragged text or link', async () => {
    render(<Dropzone onFiles={() => {}} />, root);
    const data = new DataTransfer();
    data.setData('text/plain', 'hello');
    expect(fire(box(), 'dragenter', data).defaultPrevented).toBe(false);
    await tick();
    expect(box().hasAttribute('data-dragging')).toBe(false);
  });

  it('checks accept on drop: MIME wildcards and extensions', () => {
    const onFiles = vi.fn();
    render(<Dropzone multiple accept="audio/*,.flac" onFiles={onFiles} />, root);
    const flac = new File(['x'], 'Take 2.FLAC', { type: '' });
    const doc = pdf();
    const song = mp3();
    dropOn(box(), [song, flac, doc]);
    expect(onFiles).toHaveBeenCalledWith([song, flac], [{ file: doc, reason: 'type' }]);
  });

  it('refuses every file when there are too many, single or maxFiles', () => {
    const onFiles = vi.fn();
    render(<Dropzone onFiles={onFiles} />, root);
    const a = mp3('a.mp3');
    const b = mp3('b.mp3');
    dropOn(box(), [a, b]);
    expect(onFiles).toHaveBeenLastCalledWith([], [{ file: a, reason: 'count' }, { file: b, reason: 'count' }]);
    render(<Dropzone multiple maxFiles={2} onFiles={onFiles} />, root);
    dropOn(box(), [a, b, mp3('c.mp3')]);
    expect(onFiles.mock.lastCall![0]).toEqual([]);
    expect(onFiles.mock.lastCall![1]).toHaveLength(3);
  });

  it('refuses by size, then by the app’s rule', () => {
    const onFiles = vi.fn();
    const big = mp3('Big.mp3', 2000);
    const old = mp3('Old.mp3');
    const ok = mp3('Ok.mp3');
    render(
      <Dropzone multiple maxSize={1000} validate={(file) => (file.name.startsWith('Old') ? 'exists' : null)} onFiles={onFiles} />,
      root,
    );
    dropOn(box(), [big, old, ok]);
    expect(onFiles).toHaveBeenCalledWith([ok], [
      { file: big, reason: 'size' },
      { file: old, reason: 'exists' },
    ]);
  });

  it('shows the refusal while the files are held, when the types can tell', async () => {
    render(<Dropzone accept="audio/*" onFiles={() => {}} />, root);
    fire(box(), 'dragenter', transfer([pdf()]));
    await tick();
    expect(box().hasAttribute('data-reject')).toBe(true);
    fire(box(), 'dragleave', transfer([pdf()]));
    // An extension cannot be read before the drop: not refused yet.
    render(<Dropzone accept=".mp3" onFiles={() => {}} />, root);
    fire(box(), 'dragenter', transfer([pdf()]));
    await tick();
    expect(box().hasAttribute('data-reject')).toBe(false);
  });

  it('opens the picker from the button and from the box, once each', async () => {
    render(<Dropzone onFiles={() => {}} />, root);
    const click = vi.spyOn(fileInput(), 'click').mockImplementation(() => {});
    await page.getByRole('button', { name: 'Choose file' }).click();
    expect(click).toHaveBeenCalledTimes(1);
    (box().querySelector('.b-dropzone__title') as HTMLElement).click();
    expect(click).toHaveBeenCalledTimes(2);
  });

  it('sorts a picked file the same way, and empties the input so the same file can come back', () => {
    const onFiles = vi.fn();
    render(<Dropzone accept="audio/*" onFiles={onFiles} />, root);
    const song = mp3();
    fileInput().files = transfer([song]).files;
    fileInput().dispatchEvent(new Event('change', { bubbles: true }));
    expect(onFiles).toHaveBeenCalledWith([song], []);
    expect(fileInput().files!.length).toBe(0);
  });

  it('with a name, keeps the dropped files in the input for a native form', () => {
    render(<Dropzone name="recording" accept="audio/*" onFiles={() => {}} />, root);
    const song = mp3();
    dropOn(box(), [song]);
    expect(fileInput().name).toBe('recording');
    expect(fileInput().files![0]).toBe(song);
  });

  it('disabled: no drop, no picker, a disabled button', async () => {
    const onFiles = vi.fn();
    render(<Dropzone disabled onFiles={onFiles} />, root);
    const click = vi.spyOn(fileInput(), 'click').mockImplementation(() => {});
    const data = transfer([mp3()]);
    expect(fire(box(), 'dragenter', data).defaultPrevented).toBe(false);
    fire(box(), 'drop', data);
    (box().querySelector('.b-dropzone__title') as HTMLElement).click();
    expect(onFiles).not.toHaveBeenCalled();
    expect(click).not.toHaveBeenCalled();
    expect(box().hasAttribute('data-disabled')).toBe(true);
    expect((page.getByRole('button', { name: 'Choose file' }).element() as HTMLButtonElement).disabled).toBe(true);
  });

  it('invalid and status: the red state and the line', () => {
    render(<Dropzone invalid status="Contract.pdf isn’t an audio file." onFiles={() => {}} />, root);
    expect(box().hasAttribute('data-invalid')).toBe(true);
    expect(box().querySelector('.b-dropzone__status')!.textContent).toBe('Contract.pdf isn’t an audio file.');
  });
});

function Region(props: Partial<FileDropOptions> & { onFiles: FileDropOptions['onFiles'] }) {
  const drop = useFileDrop(props);
  return (
    <main class="b-dropzone-target" {...drop.props}>
      <p>List</p>
    </main>
  );
}

describe('useFileDrop', () => {
  it('turns any region into a target', async () => {
    const onFiles = vi.fn();
    render(<Region multiple onFiles={onFiles} />, root);
    const region = document.querySelector('main')!;
    fire(region, 'dragenter', transfer([mp3()]));
    await tick();
    expect(region.hasAttribute('data-dragging')).toBe(true);
    dropOn(region.querySelector('p')!, [mp3(), mp3('b.mp3')]);
    expect(onFiles.mock.lastCall![0]).toHaveLength(2);
  });

  it('guards the window while mounted: a drop next to the target does not open the file', () => {
    render(<Region onFiles={() => {}} />, root);
    expect(fire(document.body, 'dragover', transfer([mp3()])).defaultPrevented).toBe(true);
    expect(fire(document.body, 'drop', transfer([mp3()])).defaultPrevented).toBe(true);
    render(null, root);
    expect(fire(document.body, 'drop', transfer([mp3()])).defaultPrevented).toBe(false);
  });

  it('leaves native file inputs alone', () => {
    render(<Region onFiles={() => {}} />, root);
    const native = document.body.appendChild(Object.assign(document.createElement('input'), { type: 'file' }));
    expect(fire(native, 'drop', transfer([mp3()])).defaultPrevented).toBe(false);
    native.remove();
  });
});
