/** The Preact component, live: one file, PDF or image, up to 20 MB. The status says what happened. */
import { Dropzone, type FileRejection } from '@beastui/preact';
import type { JSX } from 'preact';
import { useState } from 'preact/hooks';

const why = ({ file, reason }: FileRejection): string =>
  reason === 'count'
    ? 'Choose one file at a time.'
    : reason === 'size'
      ? `${file.name} is over 20 MB.`
      : `${file.name} isn’t a PDF or an image.`;

export default function DropzoneDemo(): JSX.Element {
  const [status, setStatus] = useState('');
  const [invalid, setInvalid] = useState(false);
  return (
    <div style={{ inlineSize: '100%' }}>
      <Dropzone
        data-test-dropzone
        accept="application/pdf,image/*"
        maxSize={20 * 1024 * 1024}
        description="PDF or image, up to 20 MB."
        status={status}
        invalid={invalid}
        onFiles={(accepted, rejected) => {
          setInvalid(rejected.length > 0);
          setStatus(rejected.length ? why(rejected[0]) : `${accepted[0].name} added.`);
        }}
      />
    </div>
  );
}
