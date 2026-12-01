/** Four buttons, four kinds of news, one region for the page. */
import { Button, Notifications, notify, type NotifyOptions } from '@beastui/preact';
import type { JSX } from 'preact';

/**
 * Docs only: the theme picker sets data-theme on the demo's stage, not on <html> as an app
 * would. The region lives at the end of <body>, so it takes the stage's theme at each click.
 */
function show(event: Event, options: NotifyOptions): void {
  const stage = (event.currentTarget as HTMLElement).closest<HTMLElement>('.docs-demo__stage');
  const region = document.querySelector<HTMLElement>('.b-notifications');
  if (stage && region) {
    if (stage.dataset.theme) region.dataset.theme = stage.dataset.theme;
    else delete region.dataset.theme;
  }
  notify(options);
}

export default function NotificationDemo(): JSX.Element {
  return (
    <>
      <Button onClick={(e) => show(e, { message: 'Link copied' })}>Copy link</Button>
      <Button
        onClick={(e) =>
          show(e, {
            message: 'Contract.pdf moved to the bin',
            actions: (close) => <Button onClick={close}>Undo</Button>,
          })
        }
      >
        Delete file
      </Button>
      <Button
        onClick={(e) => show(e, { tone: 'warning', title: 'Storage almost full', message: '95 GB of 100 GB used.' })}
      >
        Fill storage
      </Button>
      <Button
        onClick={(e) =>
          show(e, { tone: 'danger', title: 'Couldn’t upload Logo.svg', message: 'The file is over the 2 GB limit.' })
        }
      >
        Upload a large file
      </Button>
      <Notifications />
    </>
  );
}
