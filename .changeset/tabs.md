---
'@beastui/tokens': patch
'@beastui/css': patch
'@beastui/preact': patch
---

Tabs: switch between panels of content that share one place. CSS `.b-tabs` (the tab list: large size, one hairline, scrolls sideways when full) and `.b-tab` (muted text, ink when selected, a mark in the signal colour); `.b-tabs__mark` slides under the selected tab. In the playful theme the tabs are floating pills: a solid ink pill slides to the selected tab, a tinted one shows on hover, no line. The playful theme's signal colour is ink, no longer green. Preact `<Tabs>`, `<TabList>`, `<Tab>`, `<TabPanel>`: WAI-ARIA tabs keyboard (one tab stop, arrows, Home, End, right to left), `activation` automatic or manual, controlled (`value` + `onChange`) or not (`defaultValue`), disabled tabs skipped, the list scrolls to the selected tab, `keepMounted` panels.
