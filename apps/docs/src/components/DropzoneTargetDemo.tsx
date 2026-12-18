/** useFileDrop on a whole list: nothing shows until files are held over it. */
import { useFileDrop } from '@beastui/preact';
import type { JSX } from 'preact';
import { useState } from 'preact/hooks';

export default function DropzoneTargetDemo(): JSX.Element {
  const [files, setFiles] = useState(['Budget 2027.xlsx', 'Contract.pdf']);
  const drop = useFileDrop({
    multiple: true,
    onFiles: (accepted) => setFiles((names) => [...names, ...accepted.map((file) => file.name)]),
  });
  return (
    <section class="b-dropzone-target" data-test-dropzone-region aria-label="Projects" {...drop.props} style={{ inlineSize: '100%', padding: 'var(--b-space-4)' }}>
      <table class="b-table">
        <thead>
          <tr>
            <th data-grow>Projects</th>
          </tr>
        </thead>
        <tbody>
          {files.map((name) => (
            <tr key={name}>
              <td data-grow>{name}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
