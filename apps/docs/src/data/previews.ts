// One still of each component for the index's cards: plain @beastui/css markup, keyed by the
// page's slug. A card is a link, so a preview holds nothing to click (the card sets it `inert`).
// A component with no entry shows its card without a preview.
const icon = (d: string) => `<svg class="b-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const info = `<svg class="b-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>`;

export const previews: Record<string, string> = {
  alert: `<div class="b-alert">
  <span class="b-alert-icon">${info}</span>
  <div class="b-alert-content"><div class="b-alert-description">Files over 2 GB upload in parts.</div></div>
</div>`,
  button: `<button class="b-btn" data-variant="primary" type="button">Upload</button>
<button class="b-btn" data-variant="secondary" type="button">Cancel</button>`,
  checkbox: `<label class="b-choice"><input class="b-checkbox" type="checkbox" checked /><span>Email me about comments</span></label>`,
  drawer: `<div class="b-modal b-drawer" data-still>
  <header class="b-modal-head"><h3 class="b-modal-title">Budget 2027.xlsx</h3></header>
  <div class="b-modal-body">84 kB, shared with Finance.</div>
</div>`,
  dropzone: `<div class="b-dropzone">
  <div class="b-dropzone-media">${icon('M12 15V4M7 9l5-5 5 5M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3')}</div>
  <p class="b-dropzone-title">Drop a file here</p>
</div>`,
  empty: `<div class="b-empty">
  <div class="b-empty-media">${icon('M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4')}</div>
  <p class="b-empty-title">No results</p>
</div>`,
  field: `<div class="b-field">
  <label class="b-field-label" for="idx-project">Project name</label>
  <input class="b-input" id="idx-project" placeholder="Spring launch" />
</div>`,
  menu: `<div class="b-menu" data-still role="presentation">
  <div class="b-menu-item">Rename</div>
  <div class="b-menu-item">Move to…</div>
  <div class="b-menu-separator"></div>
  <div class="b-menu-item" data-tone="danger">Delete</div>
</div>`,
  modal: `<div class="b-modal" data-still>
  <header class="b-modal-head"><h3 class="b-modal-title">Rename file</h3></header>
  <div class="b-modal-body">Budget 2027.xlsx</div>
  <footer class="b-modal-foot"><span class="b-btn" data-variant="primary">Save</span></footer>
</div>`,
  'multi-select': `<div class="b-field">
  <label class="b-field-label" for="idx-formats">Export as</label>
  <button class="b-select" type="button" id="idx-formats" aria-haspopup="listbox">
    <span class="b-select-text"><span class="b-select-value">PDF, CSV</span></span>
  </button>
</div>`,
  notification: `<div class="b-notification" data-still>
  <div class="b-alert">
    <span class="b-alert-icon">${info}</span>
    <div class="b-alert-content"><div class="b-alert-description">Link copied</div></div>
  </div>
</div>`,
  'number-input': `<div class="b-field">
  <label class="b-field-label" for="idx-copies">Copies</label>
  <span class="b-input b-number">
    <input id="idx-copies" type="text" inputmode="numeric" value="2" />
    <span class="b-number-steps">
      <button class="b-number-step" data-step="down" type="button" tabindex="-1" aria-label="Decrease"></button>
      <button class="b-number-step" data-step="up" type="button" tabindex="-1" aria-label="Increase"></button>
    </span>
  </span>
</div>`,
  popover: `<div class="b-popover" data-still role="presentation">
  <div class="b-field">
    <label class="b-field-label" for="idx-filter">Filter</label>
    <input class="b-input" id="idx-filter" placeholder="Name contains" />
  </div>
</div>`,
  separator: `<span>12 tracks</span>
<span class="b-separator" data-variant="dot" data-orientation="vertical"></span>
<span>48 min</span>
<span class="b-separator" data-variant="dot" data-orientation="vertical"></span>
<span>2026</span>`,
  progress: `<div class="b-progress" role="progressbar" aria-label="Uploading" aria-valuemin="0" aria-valuemax="12" aria-valuenow="3" style="--b-progress-value: 25"></div>`,
  radio: `<fieldset class="b-radio-group">
  <legend class="b-field-label">Who can open the link</legend>
  <label class="b-choice"><input class="b-radio" type="radio" name="idx-access" checked /><span>My team</span></label>
  <label class="b-choice"><input class="b-radio" type="radio" name="idx-access" /><span>Anyone</span></label>
</fieldset>`,
  'segmented-control': `<div class="b-seg" role="radiogroup" aria-label="Order">
  <label><input type="radio" name="idx-order" value="alpha" checked /><span>A–Z</span></label>
  <label><input type="radio" name="idx-order" value="recent" /><span>Recent</span></label>
</div>`,
  select: `<div class="b-field">
  <label class="b-field-label" for="idx-zone">Time zone</label>
  <span class="b-select"><select id="idx-zone"><option>London</option><option selected>Paris</option></select></span>
</div>`,
  skeleton: `<p aria-busy="true"><span class="b-skeleton" aria-hidden="true">Budget 2027.xlsx was shared on Monday.</span></p>`,
  slider: `<div class="b-field">
  <div class="b-field-head">
    <label class="b-field-label" for="idx-quality">Image quality</label>
    <output class="b-field-value" for="idx-quality" aria-hidden="true">80%</output>
  </div>
  <input class="b-slider" id="idx-quality" type="range" min="0" max="100" value="80" style="--b-slider-value: 0.8" />
</div>`,
  switch: `<label class="b-choice"><input class="b-switch" type="checkbox" role="switch" checked /><span>Sync over mobile data</span></label>`,
  table: `<table class="b-table">
  <thead><tr><th data-grow>Name</th><th data-align="end">Size</th></tr></thead>
  <tbody>
    <tr><td data-grow>Budget 2027.xlsx</td><td data-align="end">84 kB</td></tr>
    <tr data-selected><td data-grow>Team photo.jpg</td><td data-align="end">3.6 MB</td></tr>
  </tbody>
</table>`,
  tabs: `<div class="b-tabs" role="tablist" aria-label="Project">
  <button class="b-tab" type="button" role="tab" aria-selected="true">Files</button>
  <button class="b-tab" type="button" role="tab" aria-selected="false" tabindex="-1">Activity</button>
</div>`,
  tag: `<span class="b-tag">Draft</span> <span class="b-tag" data-tone="warning">Review</span>`,
  textarea: `<div class="b-field">
  <label class="b-field-label" for="idx-note">Note</label>
  <textarea class="b-input" id="idx-note" placeholder="Add a line for the team"></textarea>
</div>`,
  tooltip: `<div class="b-tooltip" data-still role="presentation">Download</div>`,
  tree: `<ul class="b-tree" aria-label="Folders">
  <li>
    <div class="b-tree-row" style="--b-tree-level: 0">
      <button class="b-tree-toggle" type="button" aria-expanded="true" aria-label="Expand Projects"><span class="b-chevron" aria-hidden="true"></span></button>
      <button class="b-tree-name" type="button">Projects</button>
    </div>
    <ul><li><div class="b-tree-row" style="--b-tree-level: 1"><button class="b-tree-name" type="button" aria-current="true">Website</button></div></li></ul>
  </li>
</ul>`,
  veil: `<div class="b-veil-region">
  <div class="b-veil-content">
    <p>Budget 2027.xlsx</p>
  </div>
  <div class="b-veil" data-still>
    <div class="b-veil-frame"><div class="b-veil-card"><p class="b-veil-title">Exporting</p></div></div>
  </div>
</div>`,
};
