# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and
this project adheres to [Semantic Versioning](https://semver.org/).

## [0.1.1] - 2026-12-08

### Documentation

- State clearly that the plugin must be listed in the **global** `opencode.jsonc`:
  a project-level `opencode.json` loads only the server part, without the GUI.
- Mention that OpenCode Desktop may need to be reopened once or twice after the
  entry is added.
- Screenshots now appear in the package README on npm.

## [0.1.0] - 2026-12-07

### Added

- Organizer dialog for OpenCode Desktop V2 sessions, grouped by project and by
  virtual groups (`mod+shift+g`, slash command `/groups` or `/grupos`).
- Pinned **Groups** tab in the side panel, with the same list, search and
  actions as the dialog, plus a light background refresh.
- Two titlebar buttons: one opens the organizer dialog, the other opens the side
  tab on the current session.
- Collapsible project sections with an avatar (initial and the project tab
  color), group counts and a vertical indent line.
- Create, rename, recolor and describe groups per project, with a single form;
  deleting a group moves its sessions to "No group" without deleting them.
- Session groups stored as session metadata (`session-groups.group`), with an
  optional bracketed title prefix (`[Group] title`) as a fallback.
- Session tags stored as session metadata (`session-groups.tags`), as a single
  comma-separated string; up to 10 tags of 24 characters, with suggestions from
  the same project.
- Two-line session rows: title, created and updated dates and the `⋯` menu on
  the first line; tag chips on the second.
- Sortable column header (title, created, updated), free-text search plus
  `#tag` filtering, and short localized dates.
- Local plugin store for group color, description, collapsing and hidden tags,
  kept per project.
- `defaultGroups`, `legacyGroupKey` and `legacyTagsKey` plugin options.
- English and Brazilian Portuguese UI, with English as the fallback.
