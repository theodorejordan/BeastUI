/** The Preact component, live. `variant` picks the example: the main one, a disabled tab, or
 *  more tabs than the width holds. */
import { Tab, TabList, TabPanel, Tabs } from '@beastui/preact';
import type { JSX } from 'preact';

const panel = { margin: 'var(--b-space-4) 0 0', color: 'var(--b-color-text-muted)' };

type Example = { label: string; first: string; width?: string; tabs: { value: string; text: string; disabled?: boolean }[] };

const EXAMPLES: Record<'main' | 'disabled' | 'many', Example> = {
  main: {
    label: 'Project',
    first: 'files',
    tabs: [
      { value: 'files', text: '12 files: Budget 2027.xlsx, Contract.pdf and 10 more.' },
      { value: 'activity', text: 'Contract.pdf was uploaded 2 hours ago.' },
      { value: 'settings', text: 'Shared with 3 people. Files are kept for 30 days after deletion.' },
    ],
  },
  disabled: {
    label: 'Export',
    first: 'CSV',
    tabs: [
      { value: 'CSV', text: 'One row per file, comma separated.' },
      { value: 'PDF', text: '', disabled: true },
    ],
  },
  many: {
    label: 'Year',
    first: '2027',
    width: '240px',
    tabs: ['2027', '2026', '2025', '2024', '2023', '2022'].map((year) => ({
      value: year,
      text: `Files added in ${year}.`,
    })),
  },
};

const title = (value: string): string => value.charAt(0).toUpperCase() + value.slice(1);

export default function TabsDemo({ variant = 'main' }: { variant?: keyof typeof EXAMPLES }): JSX.Element {
  const { label, first, width = '100%', tabs } = EXAMPLES[variant];
  return (
    <div style={{ inlineSize: width }}>
      <Tabs defaultValue={first}>
        <TabList label={label}>
          {tabs.map((tab) => (
            <Tab key={tab.value} value={tab.value} disabled={tab.disabled}>
              {title(tab.value)}
            </Tab>
          ))}
        </TabList>
        {tabs.map((tab) => (
          <TabPanel key={tab.value} value={tab.value}>
            <p style={panel}>{tab.text}</p>
          </TabPanel>
        ))}
      </Tabs>
    </div>
  );
}
