# opencode-session-groups

An OpenCode Desktop V2 GUI plugin that organizes your sessions into **virtual
groups per project** — without moving any folder, without changing the native
sidebar and without interfering with your commands.

Groups are virtual: they live in session metadata and in a small local store, so
one session never leaves its project and the same group name can exist in two
different projects without mixing anything.

## Features

- **Organize sessions dialog** (`Ctrl+P` or the slash command `/groups`) listing
  sessions grouped by project, then by group.
- **Pinned "Groups" tab** in the side panel: the same list is always at hand,
  without opening the dialog. The tab is `pinned`, so it appears in every
  session, before the others, and cannot be closed or dragged. The side panel
  still has to be open for the tab to show. The **Open Groups tab** command opens
  the panel already on the tab.
- **Two titlebar buttons**, no popup: **Groups (window)** opens the organizer
  dialog; **Groups (tab)** opens the side tab on the current session. The tab
  button only appears while a session is open; if it is clicked without a
  session, it opens the dialog instead — it never has no effect.
- Each project is a collapsible section with name and count; a project without
  sessions is not listed.
- The project header shows an **avatar with the initial and the same color as
  the tabs** (read from `project.icon.color`; gray when unset), and groups are
  indented below it with a subtle vertical line.
- Inside each project: groups with counts, expand/collapse, search and one click
  to open a session.
- **Move to group** through a menu (including creating a group on the spot),
  **edit tags**, **rename** and **archive** a session.
- **New group** and **Edit group** share one form: name, color and description in
  the same dialog. The color is a dot before the name that also tints the count;
  the palette uses theme tokens (no hard-coded hex) and a color only applies in
  the project that owns the group. The description is a multi-line field (up to
  300 characters, with a counter); when present, a discreet `!` icon shows it in
  a tooltip (hover and keyboard focus, preserving line breaks).
- Next to each group name there is a **pencil** (edit) and a **trash** (delete).
  Deleting asks for confirmation, names the group and tells how many sessions go
  to "No group".
- **Session tags** through the `⋯` menu (or the **Edit current session's tags…**
  command): free text, up to 10 tags of 24 characters, with suggestions from tags
  already used in the same project. Enter adds; clicking a tag removes it.
- Each session takes **two lines**: title (ellipsis and tooltip with the full
  title and folder), fixed-width **Created** and **Updated** columns and the `⋯`
  menu on the first; **only the tags** (chips) on the second, indented to line up
  with the title. A session without tags has no second line.
- A discreet, fixed **column header** (Title, Created, Updated) lets you sort by
  clicking a column; clicking again flips the direction. Tags are not sortable.
- Dates are short (`today 16:19`, `yesterday 18:40`, `12/04/26 16:19` for the
  English format), right-aligned, with the full date in the tooltip.
- Tags are **chips** with a deterministic color per tag. Clicking a chip fills the
  search with `#tag`; with more than three tags the row shows the first three and
  `+N` (the tooltip lists all).
- The project header has **+** (create a group in that project) and a
  **check/toggle** that shows or hides the tag row for all groups of that project.
- In narrower widths the **Created** column is hidden first, then **Updated**
  becomes narrower; nothing wraps or overflows the dialog.
- **Search** matches title, project (folder), group and tags. A term with `#`
  filters by exact tag (case/accents ignored); the remaining terms combine in
  AND.
- **Editing a group** renames all of its sessions in the project and carries the
  color and description to the new name; **deleting a group** sends the project
  sessions to "No group" and removes the color and description.
- Group names are validated in the form: required, no duplicate in the **same
  project** (ignoring case and accents) and no clash with "No group".
- Groups are always listed **alphabetically** (pt-BR, ignoring case and accents),
  with "No group" last. The sort selector affects only the sessions inside the
  groups.
- Empty groups keep showing in their project so you can drop the first session
  into them.

## Installation

### Recommended: from npm

Add `"opencode-session-groups"` to the `plugins` array of your global
`opencode.jsonc`:

```jsonc
{
  "plugins": ["opencode-session-groups"]
}
```

> **It must be the global config.** The buttons and the side tab are part of the
> GUI, and OpenCode Desktop only loads a plugin's GUI from the global
> `~/.config/opencode/opencode.jsonc`. Declaring the plugin in a project's
> `opencode.json` loads only the server part, so no icons appear. After editing
> the file, close and reopen OpenCode Desktop (once, sometimes twice).

As an alternative, the CLI can register the package for you (the exact syntax may
vary between OpenCode versions — in newer builds there is no `add` subcommand):

```sh
opencode plugin -g opencode-session-groups
```

### Local folder (development / testing)

Clone the repository, install the dependencies and build:

```sh
git clone https://github.com/NivaldoSilveira/opencode-session-groups.git
cd opencode-session-groups
bun install
bun run build
```

Then point a folder inside `~/.config/opencode/plugins/` at the clone. On
Windows, a junction:

```powershell
New-Item -ItemType Junction -Path "$HOME\.config\opencode\plugins\opencode-session-groups" -Target "<path to the clone>"
```

On Linux and macOS, a symbolic link:

```sh
ln -s "<path to the clone>" ~/.config/opencode/plugins/opencode-session-groups
```

`dist/` is committed on purpose: the GUI bundle ships with the repository, so the
clone already works before `bun run build` — rebuilding only refreshes the
bundle.

> Installing from a git spec (`github:...` or `git+https://...`) did not work on
> OpenCode Desktop 1.19.6 (Windows); use npm or a local folder instead.

## Configuration

The plugin accepts options through its entry in `opencode.jsonc`. Use the object
form with `package` and `options`:

```jsonc
{
  "plugins": [
    {
      "package": "opencode-session-groups",
      "options": {
        // Groups seeded into a fresh store. Default: [] (only "No group").
        "defaultGroups": ["Reviews", "Specs", "Docs"],
        // Read-only fallback for group/tag metadata written by an older client.
        // Writes always go to the current keys.
        "legacyGroupKey": "old.group",
        "legacyTagsKey": "old.tags"
      }
    }
  ]
}
```

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `defaultGroups` | `string[]` | `[]` | Group names copied into the plugin store once, so a team can start with its own groups. Duplicates and empty names are dropped. |
| `legacyGroupKey` | `string` | unset | Metadata key read as the session group **only while** `session-groups.group` is absent. |
| `legacyTagsKey` | `string` | unset | Metadata key read as the session tags **only while** `session-groups.tags` is absent. |

### Legacy metadata keys

When `legacyGroupKey`/`legacyTagsKey` are set, the plugin reads the legacy value
only if the session does not have the current key yet. Every write goes to the
current key and the legacy key is never deleted. Moving a session to "No group"
writes an empty string to the new key, so the legacy value cannot pull it back.

## How the data is stored

- **Session group** — session metadata `session-groups.group` (a string), written
  on the server through the app's own server. It survives restarts and is visible
  to any client of that server. A session without metadata falls back to a
  bracketed title prefix: `[Reviews] 1234 – spec draft`.
- **Session tags** — session metadata `session-groups.tags`, as **one
  comma-separated string** (`"billing, finance"`). Reading also accepts an array
  written by an older client. Writing tags preserves the other metadata and
  re-reads the session first, so changes from another client are not overwritten.
- **Group color, description, collapsed state, hidden tags and empty groups** —
  the plugin's **local store**, per project. These never go to the server, so
  they are local to your app installation and are not shared with other machines
  or clients.
- **Project scope** — a group belongs to the session's project. The project is
  identified by the `projectID` the server returns (the same for the folder and
  its worktrees); without it, the normalized folder path is used. A session with
  neither lands in the **"No project"** section, always last.

The plugin store keeps decoding older values: fields added later are optional and
missing fields fall back to the defaults.

## Shortcuts and commands

| Command | Shortcut | What it does |
| --- | --- | --- |
| Organize sessions | `mod+shift+g` | Opens the organizer dialog. |
| Organize sessions (slash) | `/groups` (English), `/grupos` (Portuguese) | Same dialog, from the composer. |
| Open Groups tab | — | Opens the side panel on the Groups tab. |
| Move current session to group… | — | Lists only the groups of the open session's project. |
| Edit current session's tags… | — | Opens the tags dialog with suggestions from the current project. |

The default shortcut can be changed in **Settings → Shortcuts**.

## The Groups side tab

- Same content, no duplicated logic: the dialog and the tab use the same
  `OrganizerView` component with a `layout: "dialog" | "panel"` prop.
- **Panel mode** (narrow, 300–420 px) has a compact search, sort selector and
  direction, no column header, and two short dates per row (created and updated)
  with full dates in the tooltip. Below ~300 px only the active sort date stays;
  the full dates remain in the tooltip.
- **Opening a session does not close the tab**; the open session is highlighted
  in the list.
- **Live refresh**: the tab reloads when the store changes, when the app's
  reactive session list changes, every 15 s while visible, on focus and when it
  becomes visible again. The small **Refresh list** button forces a read. A
  background refresh never flashes "Loading" nor clears the list on failure.
- **Width and tab**: the initial panel width is 360 px; dragging still works. The
  `sessions-stack` icon appears in the tab label and in the mobile view.
- **Narrow layout (< 768 px)**: the host does not draw the side panel, so the
  same content shows under **More → Groups** in the view bar; the **Groups (tab)**
  titlebar button and the **Open Groups tab** command select that view.
- **Reloading the app does not open the panel by itself**: `pinned` only means
  "listed without being in `open`". After a reload, click **Groups (tab)** in the
  titlebar (or run the command) to open the panel already on the tab.

## Screenshots

<img src="https://raw.githubusercontent.com/NivaldoSilveira/opencode-session-groups/main/docs/dialog.png" width="720" alt="Organize sessions dialog: projects, groups, colors and tags">

<img src="https://raw.githubusercontent.com/NivaldoSilveira/opencode-session-groups/main/docs/side-panel.png" width="360" alt="Pinned side-panel tab with the same list">

<img src="https://raw.githubusercontent.com/NivaldoSilveira/opencode-session-groups/main/docs/new-group.png" alt="New group form: name, color and description">

<img src="https://raw.githubusercontent.com/NivaldoSilveira/opencode-session-groups/main/docs/edit-tags.png" alt="Tag editor with suggestions from the same project">

<img src="https://raw.githubusercontent.com/NivaldoSilveira/opencode-session-groups/main/docs/titlebar-window.png" width="520" alt="Titlebar buttons">

<img src="https://raw.githubusercontent.com/NivaldoSilveira/opencode-session-groups/main/docs/titlebar-tab.png" width="520" alt="Titlebar buttons">

## Limitations

- The GUI plugin API is **experimental** and subject to change between OpenCode
  releases. This plugin targets `@opencode/plugin` 2.x.
- The **Groups tab only appears with the side panel open**; a pinned tab does not
  open the side region by itself, and there is no API for a plugin to open the
  panel on load.
- **Group color and description are local** to the app installation. They are not
  written to the server and do not follow you to another machine.
- Groups do not appear in the native sidebar (it has no plugin API) and there is
  no drag and drop.
- The plugin uses the app's built-in server; it does not sync across servers.
- At most 200 non-archived sessions are listed.
- If another client changes the metadata between listing and writing, the write
  preserves the fields it read.

## Development

```sh
bun install
bun test          # logic tests (groups, colors, tags, search, dates)
bun run build     # builds dist/gui-experimental.cjs and dist/index.js
bun run watch     # continuous rebuild of the GUI bundle
```

Files:

- `src/logic.ts` — pure rules (prefix, metadata, project, groups per project,
  name validation, group color/description, tags, search, dates). Tested in
  `test/logic.test.ts`.
- `src/organizer.tsx` — shared `OrganizerView` (search, sorting, projects,
  groups, sessions, `⋯` menu and dialogs), the dialog and the single new/edit
  group form plus the tags dialog.
- `src/panel.tsx` — pinned Groups tab of the side panel.
- `src/revision.ts` — light signal so the dialog and the tab reload when either
  one writes to the server.
- `src/store.ts` — local store schema (includes optional `groupMetaByProject`,
  `hideTagsByProject` and `defaultsApplied`).
- `src/gui.tsx` — plugin definition, i18n, store, commands, `Panel` tab, titlebar
  buttons and the current session tag command.
- `src/i18n.ts` — English and Brazilian Portuguese strings.
- `src/styles.ts` — injected CSS.
- `src/index.ts` — minimal server half, only registers the plugin.

## License

[MIT](./LICENSE)
