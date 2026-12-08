export const css = `
.osg-root {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 320px;
}
.osg-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
}
.osg-search {
  flex: none;
}
.osg-controls .osg-search {
  flex: 1;
  min-width: 0;
}
.osg-sort {
  flex: none;
  width: 168px;
}
.osg-sort-dir {
  flex: none;
  font-variant-numeric: tabular-nums;
  min-width: 68px;
}
.osg-list {
  overflow-x: hidden;
  overflow-y: auto;
  max-height: min(58vh, 420px);
  margin: 0 -6px;
  padding: 0 6px;
  container-type: inline-size;
}
/* Column header: stays fixed at the top of the scroll area and uses the same
   grid as the rows, so the columns line up across groups and projects. */
.osg-columns {
  position: sticky;
  top: 0;
  z-index: 2;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 104px 104px 32px;
  grid-template-areas: "title created updated menu";
  align-items: center;
  column-gap: 8px;
  padding: 4px 0 5px 40px;
  margin: 0 0 2px;
  border-bottom: 1px solid color-mix(in srgb, currentColor 10%, transparent);
  background: color-mix(in srgb, currentColor 4%, transparent);
  backdrop-filter: blur(8px);
  font-size: 0.72em;
  font-weight: 600;
  letter-spacing: 0.03em;
  text-transform: uppercase;
}
.osg-col-head {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  min-width: 0;
  padding: 0 2px;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  letter-spacing: inherit;
  text-transform: inherit;
  text-align: left;
  cursor: pointer;
  opacity: 0.62;
}
.osg-col-head:hover {
  opacity: 0.95;
}
.osg-col-head:focus-visible {
  outline: 2px solid color-mix(in srgb, currentColor 40%, transparent);
  outline-offset: 1px;
  border-radius: 3px;
}
.osg-head-title {
  grid-area: title;
  justify-self: start;
  padding-left: 6px;
}
.osg-head-menu {
  grid-area: menu;
}
.osg-sort-mark {
  font-variant-numeric: tabular-nums;
  opacity: 0.9;
}
.osg-project + .osg-project {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid color-mix(in srgb, currentColor 12%, transparent);
}
.osg-project-head {
  display: flex;
  align-items: center;
  gap: 6px;
  border-radius: 6px;
}
.osg-project-head:hover {
  background: color-mix(in srgb, currentColor 6%, transparent);
}
.osg-project-toggle {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 8px 6px;
  border: 0;
  border-radius: 6px;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.osg-project-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 700;
}
.osg-project-actions {
  flex: none;
  display: flex;
  align-items: center;
  gap: 2px;
  margin-left: 2px;
}
.osg-project-tags[aria-pressed="true"] {
  color: inherit;
  opacity: 1;
}
.osg-avatar {
  --osg-avatar-bg: var(--v2-avatar-bg-gray, color-mix(in srgb, currentColor 14%, transparent));
  --osg-avatar-border: var(--v2-avatar-border-gray, color-mix(in srgb, currentColor 26%, transparent));
  box-sizing: border-box;
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border-radius: 4px;
  background:
    linear-gradient(180deg, var(--v2-alpha-light-16, rgba(255, 255, 255, 0.16)) 0%, var(--v2-alpha-light-0, transparent) 100%),
    var(--osg-avatar-bg);
  box-shadow: inset 0 0 0 0.5px var(--osg-avatar-border);
  color: var(--v2-avatar-fg, inherit);
  text-shadow: 0 0 4px var(--v2-alpha-dark-20, transparent);
  font-size: 11px;
  font-weight: 530;
  line-height: 1;
  letter-spacing: 0.05px;
  text-transform: uppercase;
  user-select: none;
}
.osg-avatar[data-variant="orange"] {
  --osg-avatar-bg: var(--v2-avatar-bg-orange, color-mix(in srgb, currentColor 14%, transparent));
  --osg-avatar-border: var(--v2-avatar-border-orange, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-avatar[data-variant="yellow"] {
  --osg-avatar-bg: var(--v2-avatar-bg-yellow, color-mix(in srgb, currentColor 14%, transparent));
  --osg-avatar-border: var(--v2-avatar-border-yellow, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-avatar[data-variant="cyan"] {
  --osg-avatar-bg: var(--v2-avatar-bg-cyan, color-mix(in srgb, currentColor 14%, transparent));
  --osg-avatar-border: var(--v2-avatar-border-cyan, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-avatar[data-variant="green"] {
  --osg-avatar-bg: var(--v2-avatar-bg-green, color-mix(in srgb, currentColor 14%, transparent));
  --osg-avatar-border: var(--v2-avatar-border-green, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-avatar[data-variant="red"] {
  --osg-avatar-bg: var(--v2-avatar-bg-red, color-mix(in srgb, currentColor 14%, transparent));
  --osg-avatar-border: var(--v2-avatar-border-red, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-avatar[data-variant="pink"] {
  --osg-avatar-bg: var(--v2-avatar-bg-pink, color-mix(in srgb, currentColor 14%, transparent));
  --osg-avatar-border: var(--v2-avatar-border-pink, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-avatar[data-variant="blue"] {
  --osg-avatar-bg: var(--v2-avatar-bg-blue, color-mix(in srgb, currentColor 14%, transparent));
  --osg-avatar-border: var(--v2-avatar-border-blue, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-avatar[data-variant="purple"] {
  --osg-avatar-bg: var(--v2-avatar-bg-purple, color-mix(in srgb, currentColor 14%, transparent));
  --osg-avatar-border: var(--v2-avatar-border-purple, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-avatar[data-variant="gray"] {
  --osg-avatar-bg: var(--v2-avatar-bg-gray, color-mix(in srgb, currentColor 14%, transparent));
  --osg-avatar-border: var(--v2-avatar-border-gray, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-project-body {
  display: flex;
  flex-direction: column;
  margin-left: 10px;
  padding-left: 9px;
  border-left: 1px solid color-mix(in srgb, currentColor 12%, transparent);
}
.osg-group + .osg-group {
  margin-top: 4px;
}
.osg-group-head {
  display: flex;
  align-items: center;
  gap: 6px;
  border-radius: 6px;
}
.osg-group-head:hover {
  background: color-mix(in srgb, currentColor 6%, transparent);
}
.osg-group-toggle {
  flex: 0 1 auto;
  max-width: 72%;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 7px 6px;
  border: 0;
  border-radius: 6px;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.osg-spacer {
  flex: 1 1 auto;
}
.osg-caret {
  width: 12px;
  flex: none;
  opacity: 0.65;
  font-size: 0.85em;
}
.osg-group-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 550;
}
.osg-count {
  flex: none;
  margin-left: 2px;
  padding: 0 6px;
  border-radius: 999px;
  background: color-mix(in srgb, currentColor 10%, transparent);
  font-size: 0.78em;
  line-height: 1.7;
  opacity: 0.8;
}
/* Session row in two lines: title, Created, Updated and menu on the first;
   the tags below, indented to line up with the title. */
.osg-row {
  display: flex;
  flex-direction: column;
  margin-left: 20px;
  border-radius: 6px;
}
.osg-row:hover {
  background: color-mix(in srgb, currentColor 6%, transparent);
}
.osg-row-main {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 104px 104px 32px;
  grid-template-areas: "title created updated menu";
  align-items: center;
  column-gap: 8px;
}
.osg-open {
  grid-area: title;
  min-width: 0;
  display: block;
  padding: 5px 6px;
  border: 0;
  border-radius: 6px;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.osg-open:focus-visible {
  outline: 2px solid color-mix(in srgb, currentColor 40%, transparent);
  outline-offset: -2px;
}
.osg-title {
  display: block;
  width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.osg-date {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.78em;
  font-variant-numeric: tabular-nums;
  text-align: right;
  opacity: 0.6;
}
.osg-col-created {
  grid-area: created;
  justify-self: end;
}
.osg-col-updated {
  grid-area: updated;
  justify-self: end;
}
.osg-date.osg-col-created,
.osg-date.osg-col-updated {
  text-align: right;
}
.osg-row-menu {
  grid-area: menu;
  display: flex;
  justify-content: flex-end;
}
.osg-empty,
.osg-note {
  padding: 10px 6px;
  font-size: 0.9em;
  opacity: 0.6;
}
.osg-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
}
.osg-footer-right {
  display: flex;
  gap: 8px;
  margin-left: auto;
}
/* Session tags: second line, indented to line up with the title text. */
.osg-tags {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
}
.osg-row-tags {
  flex-wrap: nowrap;
  min-width: 0;
  overflow: hidden;
  padding: 0 6px 5px;
}
.osg-row-tags .osg-tag {
  flex: 0 1 auto;
  min-width: 0;
  max-width: 88px;
}
.osg-row-tags .osg-tag-more {
  flex: none;
}
.osg-tag {
  --osg-tag-bg: var(--v2-avatar-bg-gray, color-mix(in srgb, currentColor 14%, transparent));
  --osg-tag-border: var(--v2-avatar-border-gray, color-mix(in srgb, currentColor 26%, transparent));
  display: inline-flex;
  align-items: center;
  gap: 1px;
  max-width: 160px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 0 7px;
  border: 0;
  border-radius: 999px;
  background: color-mix(in srgb, var(--osg-tag-bg) 55%, transparent);
  box-shadow: inset 0 0 0 0.5px var(--osg-tag-border);
  color: inherit;
  font: inherit;
  font-size: 0.72em;
  line-height: 1.8;
  cursor: pointer;
}
.osg-tag:hover {
  background: color-mix(in srgb, var(--osg-tag-bg) 78%, transparent);
}
.osg-tag[data-variant="orange"] {
  --osg-tag-bg: var(--v2-avatar-bg-orange, color-mix(in srgb, currentColor 14%, transparent));
  --osg-tag-border: var(--v2-avatar-border-orange, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-tag[data-variant="yellow"] {
  --osg-tag-bg: var(--v2-avatar-bg-yellow, color-mix(in srgb, currentColor 14%, transparent));
  --osg-tag-border: var(--v2-avatar-border-yellow, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-tag[data-variant="cyan"] {
  --osg-tag-bg: var(--v2-avatar-bg-cyan, color-mix(in srgb, currentColor 14%, transparent));
  --osg-tag-border: var(--v2-avatar-border-cyan, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-tag[data-variant="green"] {
  --osg-tag-bg: var(--v2-avatar-bg-green, color-mix(in srgb, currentColor 14%, transparent));
  --osg-tag-border: var(--v2-avatar-border-green, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-tag[data-variant="red"] {
  --osg-tag-bg: var(--v2-avatar-bg-red, color-mix(in srgb, currentColor 14%, transparent));
  --osg-tag-border: var(--v2-avatar-border-red, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-tag[data-variant="pink"] {
  --osg-tag-bg: var(--v2-avatar-bg-pink, color-mix(in srgb, currentColor 14%, transparent));
  --osg-tag-border: var(--v2-avatar-border-pink, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-tag[data-variant="blue"] {
  --osg-tag-bg: var(--v2-avatar-bg-blue, color-mix(in srgb, currentColor 14%, transparent));
  --osg-tag-border: var(--v2-avatar-border-blue, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-tag[data-variant="purple"] {
  --osg-tag-bg: var(--v2-avatar-bg-purple, color-mix(in srgb, currentColor 14%, transparent));
  --osg-tag-border: var(--v2-avatar-border-purple, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-tag[data-variant="gray"] {
  --osg-tag-bg: var(--v2-avatar-bg-gray, color-mix(in srgb, currentColor 14%, transparent));
  --osg-tag-border: var(--v2-avatar-border-gray, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-tag-hash {
  opacity: 0.5;
}
.osg-tag-more {
  cursor: help;
  opacity: 0.8;
}
.osg-tag-x {
  margin-left: 3px;
  opacity: 0.6;
}
/* Group marker and tinted count. */
.osg-group-color {
  flex: none;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--osg-tint-bg, color-mix(in srgb, currentColor 20%, transparent));
  box-shadow: inset 0 0 0 0.5px var(--osg-tint-border, transparent);
}
/* Description "!" icon of the group, with a tooltip on hover and on focus. */
.osg-desc {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 35%, transparent);
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
  opacity: 0.55;
  cursor: help;
  user-select: none;
}
.osg-desc:hover,
.osg-desc:focus-visible {
  opacity: 1;
}
.osg-desc:focus-visible {
  outline: 2px solid color-mix(in srgb, currentColor 45%, transparent);
  outline-offset: 2px;
}
.osg-tooltip-text {
  display: block;
  max-width: 280px;
  white-space: pre-line;
}
.osg-group-color[data-variant="orange"],
.osg-count[data-variant="orange"] {
  --osg-tint-bg: var(--v2-avatar-bg-orange, color-mix(in srgb, currentColor 20%, transparent));
  --osg-tint-border: var(--v2-avatar-border-orange, color-mix(in srgb, currentColor 30%, transparent));
}
.osg-group-color[data-variant="yellow"],
.osg-count[data-variant="yellow"] {
  --osg-tint-bg: var(--v2-avatar-bg-yellow, color-mix(in srgb, currentColor 20%, transparent));
  --osg-tint-border: var(--v2-avatar-border-yellow, color-mix(in srgb, currentColor 30%, transparent));
}
.osg-group-color[data-variant="cyan"],
.osg-count[data-variant="cyan"] {
  --osg-tint-bg: var(--v2-avatar-bg-cyan, color-mix(in srgb, currentColor 20%, transparent));
  --osg-tint-border: var(--v2-avatar-border-cyan, color-mix(in srgb, currentColor 30%, transparent));
}
.osg-group-color[data-variant="green"],
.osg-count[data-variant="green"] {
  --osg-tint-bg: var(--v2-avatar-bg-green, color-mix(in srgb, currentColor 20%, transparent));
  --osg-tint-border: var(--v2-avatar-border-green, color-mix(in srgb, currentColor 30%, transparent));
}
.osg-group-color[data-variant="red"],
.osg-count[data-variant="red"] {
  --osg-tint-bg: var(--v2-avatar-bg-red, color-mix(in srgb, currentColor 20%, transparent));
  --osg-tint-border: var(--v2-avatar-border-red, color-mix(in srgb, currentColor 30%, transparent));
}
.osg-group-color[data-variant="pink"],
.osg-count[data-variant="pink"] {
  --osg-tint-bg: var(--v2-avatar-bg-pink, color-mix(in srgb, currentColor 20%, transparent));
  --osg-tint-border: var(--v2-avatar-border-pink, color-mix(in srgb, currentColor 30%, transparent));
}
.osg-group-color[data-variant="blue"],
.osg-count[data-variant="blue"] {
  --osg-tint-bg: var(--v2-avatar-bg-blue, color-mix(in srgb, currentColor 20%, transparent));
  --osg-tint-border: var(--v2-avatar-border-blue, color-mix(in srgb, currentColor 30%, transparent));
}
.osg-group-color[data-variant="purple"],
.osg-count[data-variant="purple"] {
  --osg-tint-bg: var(--v2-avatar-bg-purple, color-mix(in srgb, currentColor 20%, transparent));
  --osg-tint-border: var(--v2-avatar-border-purple, color-mix(in srgb, currentColor 30%, transparent));
}
.osg-group-color[data-variant="gray"],
.osg-count[data-variant="gray"] {
  --osg-tint-bg: var(--v2-avatar-bg-gray, color-mix(in srgb, currentColor 20%, transparent));
  --osg-tint-border: var(--v2-avatar-border-gray, color-mix(in srgb, currentColor 30%, transparent));
}
.osg-count[data-variant] {
  background: color-mix(in srgb, var(--osg-tint-bg) 42%, transparent);
  box-shadow: inset 0 0 0 0.5px var(--osg-tint-border);
  opacity: 1;
}
/* Tags dialog. */
.osg-tag-editor {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.osg-tags-edit {
  min-height: 30px;
  padding: 6px;
  border: 1px dashed color-mix(in srgb, currentColor 20%, transparent);
  border-radius: 8px;
}
.osg-tags-edit .osg-tag {
  font-size: 0.82em;
}
.osg-tag-none {
  padding: 2px 4px;
}
.osg-tag-help {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: 0.8em;
  opacity: 0.65;
}
.osg-tag-notice {
  font-weight: 600;
}
.osg-tag-suggest-title {
  margin-bottom: 4px;
  font-size: 0.8em;
  opacity: 0.6;
}
.osg-tag-suggest-item {
  opacity: 0.9;
}
.osg-tag-suggest-item:hover {
  opacity: 1;
}
/* Group color picker, inside the new/edit group form. */
.osg-color-grid {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
.osg-color-swatch {
  --osg-swatch-bg: var(--v2-avatar-bg-gray, color-mix(in srgb, currentColor 14%, transparent));
  --osg-swatch-border: var(--v2-avatar-border-gray, color-mix(in srgb, currentColor 26%, transparent));
  position: relative;
  box-sizing: border-box;
  width: 34px;
  height: 34px;
  padding: 0;
  border: 0;
  border-radius: 10px;
  background: var(--osg-swatch-bg);
  box-shadow: inset 0 0 0 1px var(--osg-swatch-border);
  color: inherit;
  cursor: pointer;
}
.osg-color-swatch[data-variant="orange"] {
  --osg-swatch-bg: var(--v2-avatar-bg-orange, color-mix(in srgb, currentColor 14%, transparent));
  --osg-swatch-border: var(--v2-avatar-border-orange, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-color-swatch[data-variant="yellow"] {
  --osg-swatch-bg: var(--v2-avatar-bg-yellow, color-mix(in srgb, currentColor 14%, transparent));
  --osg-swatch-border: var(--v2-avatar-border-yellow, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-color-swatch[data-variant="cyan"] {
  --osg-swatch-bg: var(--v2-avatar-bg-cyan, color-mix(in srgb, currentColor 14%, transparent));
  --osg-swatch-border: var(--v2-avatar-border-cyan, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-color-swatch[data-variant="green"] {
  --osg-swatch-bg: var(--v2-avatar-bg-green, color-mix(in srgb, currentColor 14%, transparent));
  --osg-swatch-border: var(--v2-avatar-border-green, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-color-swatch[data-variant="red"] {
  --osg-swatch-bg: var(--v2-avatar-bg-red, color-mix(in srgb, currentColor 14%, transparent));
  --osg-swatch-border: var(--v2-avatar-border-red, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-color-swatch[data-variant="pink"] {
  --osg-swatch-bg: var(--v2-avatar-bg-pink, color-mix(in srgb, currentColor 14%, transparent));
  --osg-swatch-border: var(--v2-avatar-border-pink, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-color-swatch[data-variant="blue"] {
  --osg-swatch-bg: var(--v2-avatar-bg-blue, color-mix(in srgb, currentColor 14%, transparent));
  --osg-swatch-border: var(--v2-avatar-border-blue, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-color-swatch[data-variant="purple"] {
  --osg-swatch-bg: var(--v2-avatar-bg-purple, color-mix(in srgb, currentColor 14%, transparent));
  --osg-swatch-border: var(--v2-avatar-border-purple, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-color-swatch[data-variant="gray"] {
  --osg-swatch-bg: var(--v2-avatar-bg-gray, color-mix(in srgb, currentColor 14%, transparent));
  --osg-swatch-border: var(--v2-avatar-border-gray, color-mix(in srgb, currentColor 26%, transparent));
}
.osg-color-swatch.is-selected {
  box-shadow:
    inset 0 0 0 1px var(--osg-swatch-border),
    0 0 0 2px currentColor;
}
.osg-color-swatch.is-selected::after {
  content: "✓";
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  font-weight: 700;
  color: var(--v2-avatar-fg, currentColor);
  text-shadow: 0 0 4px var(--v2-alpha-dark-20, transparent);
}
.osg-color-none {
  background: transparent;
  border: 1px dashed color-mix(in srgb, currentColor 30%, transparent);
  box-shadow: none;
  display: flex;
  align-items: center;
  justify-content: center;
}
.osg-color-none.is-selected {
  border-color: currentColor;
}
.osg-color-none.is-selected::after {
  content: none;
}
.osg-color-none span {
  opacity: 0.6;
  font-size: 15px;
}
/* Group actions in the header: pencil and trash instead of the "⋯" menu. */
.osg-group-actions {
  display: flex;
  align-items: center;
  gap: 2px;
  margin-left: 2px;
}
.osg-group-action-danger:hover,
.osg-group-action-danger:focus-visible {
  color: color-mix(in srgb, #e5484d 85%, currentColor);
  background: color-mix(in srgb, #e5484d 12%, transparent);
}
/* Single group form (new/edit). */
.osg-group-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.osg-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.osg-field-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}
.osg-field-label {
  font-size: 0.82em;
  font-weight: 600;
  opacity: 0.8;
}
.osg-counter {
  font-size: 0.78em;
  font-variant-numeric: tabular-nums;
  opacity: 0.55;
}
.osg-group-form .osg-color-swatch {
  width: 26px;
  height: 26px;
  border-radius: 8px;
}
.osg-group-form .osg-color-swatch.is-selected::after {
  font-size: 12px;
}
.osg-textarea {
  box-sizing: border-box;
  width: 100%;
  min-height: 76px;
  max-height: 160px;
  padding: 8px 10px;
  border: 1px solid color-mix(in srgb, currentColor 20%, transparent);
  border-radius: 8px;
  background: color-mix(in srgb, currentColor 4%, transparent);
  color: inherit;
  font: inherit;
  line-height: 1.45;
  resize: vertical;
}
.osg-textarea::placeholder {
  color: inherit;
  opacity: 0.45;
}
.osg-textarea:focus-visible {
  outline: 2px solid color-mix(in srgb, currentColor 45%, transparent);
  outline-offset: 1px;
}
.osg-error {
  font-size: 0.8em;
  font-weight: 600;
  color: color-mix(in srgb, #e5484d 80%, currentColor);
}
/* Small usable width: the Created column goes first, keeping Updated and the menu.
   Tags stay on the second line, indented with the title. */
@container (max-width: 720px) {
  .osg-columns,
  .osg-row-main {
    grid-template-columns: minmax(0, 1fr) 104px 32px;
    grid-template-areas: "title updated menu";
  }
  .osg-col-created {
    display: none;
  }
}
@container (max-width: 540px) {
  .osg-columns,
  .osg-row-main {
    grid-template-columns: minmax(0, 1fr) 88px 32px;
  }
  .osg-row .osg-open {
    padding-bottom: 1px;
  }
}
/* Pinned “Groups” tab of the side panel. The same dialog content, compact. */
.osg-tab-label {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
}
.osg-tab-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.osg-panel-frame {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  padding: 6px 8px 0;
}
.osg-panel-frame > .osg-root {
  flex: 1 1 auto;
  min-height: 0;
}
.osg-panel {
  gap: 8px;
  min-height: 0;
  height: 100%;
}
.osg-panel-controls {
  flex-wrap: wrap;
  gap: 6px;
}
.osg-panel .osg-panel-search {
  flex: 1 1 calc(100% - 32px);
  min-width: 0;
}
.osg-panel .osg-refresh {
  flex: none;
  width: 28px;
  height: 28px;
}
.osg-panel .osg-sort {
  flex: 1 1 auto;
  width: auto;
  min-width: 0;
}
.osg-panel .osg-sort-dir {
  flex: none;
  min-width: 28px;
  padding: 0 5px;
}
.osg-panel .osg-list {
  flex: 1 1 auto;
  min-height: 0;
  max-height: none;
  margin: 0 -2px;
  padding: 0 2px 8px;
}
.osg-panel .osg-project + .osg-project {
  margin-top: 8px;
  padding-top: 8px;
}
.osg-panel .osg-project-toggle {
  gap: 6px;
  padding: 7px 4px;
}
.osg-panel .osg-project-actions,
.osg-panel .osg-group-actions {
  gap: 0;
  margin-left: 0;
}
.osg-panel .osg-project-actions button,
.osg-panel .osg-group-action,
.osg-panel .osg-row-menu button {
  min-width: 26px;
  min-height: 26px;
}
.osg-panel .osg-project-body {
  margin-left: 4px;
  padding-left: 7px;
}
.osg-panel .osg-group-head {
  gap: 4px;
}
.osg-panel .osg-group-toggle {
  max-width: 68%;
  gap: 5px;
  padding: 7px 4px;
}
.osg-panel .osg-count {
  padding: 0 5px;
}
.osg-panel .osg-row {
  margin-left: 7px;
}
/* Two-date block of the tab: Created on top and Updated below, right-aligned.
   The width is fixed so the block does not “dance” between rows; the title
   takes the rest and stays with ellipsis. */
.osg-panel .osg-row-main {
  grid-template-columns: minmax(0, 1fr) 118px 28px;
  grid-template-areas: "title dates menu";
  column-gap: 5px;
}
.osg-dates {
  grid-area: dates;
  justify-self: end;
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  font-size: 0.76em;
  font-variant-numeric: tabular-nums;
  line-height: 1.35;
  white-space: nowrap;
}
.osg-dates-line {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 4px;
  min-width: 0;
}
.osg-dates-label {
  font-size: 0.84em;
  opacity: 0.5;
}
.osg-dates-value {
  opacity: 0.75;
}
/* Only the date of the active sort field is stronger; for Title, none. */
.osg-dates[data-sort="created"] .osg-dates-line[data-field="created"] .osg-dates-value,
.osg-dates[data-sort="updated"] .osg-dates-line[data-field="updated"] .osg-dates-value {
  font-weight: 600;
  opacity: 1;
}
.osg-panel .osg-row .osg-open {
  padding: 6px 4px;
}
.osg-panel .osg-row-tags {
  padding: 0 4px 6px;
}
.osg-panel .osg-row-tags .osg-tag {
  max-width: 78px;
}
.osg-panel .osg-row-current {
  background: color-mix(in srgb, currentColor 9%, transparent);
  box-shadow: inset 2px 0 0 0 color-mix(in srgb, currentColor 50%, transparent);
}
.osg-panel .osg-row-current:hover {
  background: color-mix(in srgb, currentColor 13%, transparent);
}
/* Very narrow width: hides the group count and tightens the indents. */
@container (max-width: 330px) {
  .osg-panel .osg-group-head > .osg-count {
    display: none;
  }
  .osg-panel .osg-project-body {
    margin-left: 0;
    padding-left: 5px;
  }
  .osg-panel .osg-row {
    margin-left: 3px;
  }
}
/* Very small usable width: only the date of the active field is left — Updated
   when sorting by Title — on one line. The two full dates stay in the block
   tooltip. */
@container (max-width: 300px) {
  .osg-panel .osg-row-main {
    grid-template-columns: minmax(0, 1fr) minmax(0, max-content) 28px;
  }
  .osg-dates {
    width: auto;
    min-width: 0;
  }
  .osg-dates-line {
    gap: 5px;
    justify-content: flex-end;
  }
  .osg-dates:not([data-sort="created"]) .osg-dates-line[data-field="created"] {
    display: none;
  }
}
`
