# opencode-session-groups

> **Requires OpenCode Desktop 2.6.x or newer.** Version 0.2.x uses the new
> `plugin.toml` GUI format. It does **not** work on OpenCode 2.5 and earlier.
> On 2.5, stay on the `0.1.x` line: `opencode-session-groups@0.1.1`.

An OpenCode Desktop GUI plugin that organizes your sessions into **virtual
groups per project**, without moving any folder and without changing the native
sidebar.

Groups are virtual: the group and the tags live in session metadata on the
server, so a session never leaves its project and the same group name can exist
in two projects without mixing anything.

## Features

- **Organize sessions dialog** (`Ctrl+Shift+G` or the slash command `/groups`),
  listing sessions by project, then by group, with search, sorting (title,
  created, updated) and a refresh button.
- **Pinned "Groups" panel** in the side panel, with the same list always at hand.
  Two titlebar buttons open the dialog or the panel.
- Collapsible project sections with an avatar (initial and the project color) and
  a vertical guide line; groups and sessions are indented below.
- **New group / Edit group** form: name, color and description. Names are
  validated (required, no duplicate in the same project, ignoring case and
  accents). Editing renames all its sessions; deleting sends them to "No group".
- **Move to group** from each session's `⋯` menu (creating a group on the spot),
  plus **rename** and **archive**.
- **Session tags**: free text, up to 10 tags of 24 characters, with suggestions
  from tags already used in the same project. Tags show as small colored chips.
- **Search** matches title, project, group and tags; `#tag` filters by exact tag.
- Commands: organize sessions, open the Groups panel, move the current session
  to a group, edit the current session's tags.
- Interface in English and Brazilian Portuguese.

## Installation

Add the plugin to the `plugins` list of your **global** `opencode.jsonc`
(`~/.config/opencode/opencode.jsonc`; on Windows
`%USERPROFILE%\.config\opencode\opencode.jsonc`).

### From a local folder (verified on OpenCode 2.6.1)

```sh
git clone https://github.com/NivaldoSilveira/opencode-session-groups.git
```

```jsonc
{
  "plugins": ["C:/path/to/opencode-session-groups"]
}
```

### From npm

```jsonc
{
  "plugins": ["opencode-session-groups"]
}
```

> The 2.6 runtime documents loading the GUI part of an npm package as pending, so
> if the buttons do not show up from npm, use the local folder above.

The GUI only loads from the **global** config. After editing the file, close and
reopen OpenCode Desktop (once, sometimes twice). The plugin declares the
`server-write` capability, which it needs to save groups and tags on sessions.

## Options

```jsonc
{
  "plugins": [
    {
      "package": "C:/path/to/opencode-session-groups",
      "options": { "defaultGroups": ["Reviews", "Specs", "Docs"] }
    }
  ]
}
```

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `defaultGroups` | `string[]` | `[]` | Group names added once to a fresh store, so a team can start with its own groups. |
| `legacyGroupKey` | `string` | unset | Metadata key read as the group only while the plugin's own key is absent. |
| `legacyTagsKey` | `string` | unset | Metadata key read as the tags only while the plugin's own key is absent. |

## How the data is stored

- **Session group and tags**: session metadata on the app's server
  (`session-groups.group`, and `session-groups.tags` as one comma-separated
  string). They survive restarts and are visible to any client of that server.
- **Group color, description, collapsed state and empty groups**: the plugin's
  local store, per project. They stay in your installation and do not follow you
  to another machine.
- **Project scope**: a group belongs to the session's project, identified by the
  `projectID` the server returns.

## Shortcuts and commands

| Command | Shortcut | What it does |
| --- | --- | --- |
| Organize sessions | `mod+shift+g`, `/groups` (`/grupos` in Portuguese) | Opens the organizer dialog. |
| Open Groups panel | n/a | Opens the side panel on the Groups tab. |
| Move current session to group… | n/a | Lists the groups of the open session's project. |
| Edit current session's tags… | n/a | Opens the tags dialog with suggestions. |

## Limitations

- The GUI plugin API is experimental and may change between OpenCode releases.
  This version targets OpenCode Desktop 2.6.x (plugin contract 1.21).
- Group color and description are local to the installation.
- Groups do not appear in the native sidebar (it has no plugin API); there is no
  drag and drop. At most 200 non-archived sessions are listed.

## Development

```sh
npm install
npm run build:gui   # bundles src/psy/init.ts into gui/init.js (esbuild)
npm test            # smoke test with a mocked host
```

- `gui/plugin.toml`: manifest. `gui/init.js`: bundled GUI code (committed).
- `dist/index.js`: minimal server half that registers the plugin.

## License

[MIT](./LICENSE)
