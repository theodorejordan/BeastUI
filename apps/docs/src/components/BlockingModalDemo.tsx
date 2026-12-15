/** A blocking modal: the app reads a library, the user waits, it goes away on its own. */
import { Button, Modal, ModalBody, ModalHeader, Progress } from '@beastui/preact';
import type { JSX } from 'preact';
import { useEffect, useState } from 'preact/hooks';

const FILES = 12;

export default function BlockingModalDemo(): JSX.Element {
  const [read, setRead] = useState<number | null>(null);
  const open = read !== null;

  // One file every 300ms; the app closes the modal when the last one is read.
  useEffect(() => {
    if (read === null) return;
    const timer = setTimeout(() => setRead(read < FILES ? read + 1 : null), 300);
    return () => clearTimeout(timer);
  }, [read]);

  return (
    <>
      <Button onClick={() => setRead(0)}>Read the library again</Button>
      <Modal open={open} dismissible={false}>
        <ModalHeader>Reading the library</ModalHeader>
        <ModalBody>
          <Progress value={read ?? 0} max={FILES} valueText={`${read ?? 0} of ${FILES} files`} aria-label="Files read" />
        </ModalBody>
      </Modal>
    </>
  );
}
