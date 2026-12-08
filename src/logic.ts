export const GROUP_KEY = "session-groups.group"

export const TAGS_KEY = "session-groups.tags"

export const MAX_TAGS = 10

export const MAX_TAG_LENGTH = 24

export const MAX_GROUP_DESCRIPTION = 300

/** Label of the bucket that holds sessions without a group. English is the fallback. */
export const UNGROUPED_LABEL = "No group"

export const UNKNOWN_PROJECT_KEY = "__no_project__"

export const UNKNOWN_PROJECT_LABEL = "No project"

/**
 * Public default: no groups at all, only "No group" and the New group button.
 * A team can seed its own list with the `defaultGroups` plugin option.
 */
export const DEFAULT_GROUPS: string[] = []

/**
 * Metadata keys read by older versions of this plugin (or by a forked client),
 * configured through the `legacyGroupKey`/`legacyTagsKey` plugin options. The
 * values are only ever read; every write goes to `GROUP_KEY`/`TAGS_KEY`.
 */
export interface LegacyKeys {
  group?: string
  tags?: string
}

/** Reads the legacy key options from `ctx.options`, ignoring empty or non-string values. */
export function legacyKeysOf(options: Record<string, unknown> | undefined): LegacyKeys {
  const group = options?.legacyGroupKey
  const tags = options?.legacyTagsKey
  return {
    group: typeof group === "string" && group.trim() ? group.trim() : undefined,
    tags: typeof tags === "string" && tags.trim() ? tags.trim() : undefined,
  }
}

/**
 * Reads the `defaultGroups` plugin option: a list of group names used to seed a
 * fresh store. Invalid entries are dropped and duplicates are removed.
 */
export function defaultGroupsOf(options: Record<string, unknown> | undefined): string[] {
  const raw = options?.defaultGroups
  if (!Array.isArray(raw)) return []
  const names: string[] = []
  const seen = new Set<string>()
  for (const item of raw) {
    if (typeof item !== "string") continue
    const name = cleanGroupName(item)
    if (!name) continue
    const key = normalize(name)
    if (seen.has(key)) continue
    seen.add(key)
    names.push(name)
  }
  return names
}

/** The slash command name for a locale: `/grupos` in Portuguese, `/groups` otherwise. */
export function slashCommandName(locale: string | undefined): string {
  return String(locale ?? "").toLowerCase().startsWith("pt") ? "grupos" : "groups"
}

export interface SessionLike {
  id: string
  title?: string
  parentID?: string
  projectID?: string
  directory?: string
  metadata?: Record<string, unknown>
  time?: { created?: number; updated?: number; archived?: number }
  location?: { directory?: string }
}

/** A project as the app lists it: just enough for the avatar (color and folder). */
export interface ProjectLike {
  id?: string
  name?: string
  worktree?: string
  icon?: { color?: string; url?: string; override?: string }
}

/** The same variant names the app's project avatar uses. */
export const PROJECT_AVATAR_VARIANTS = [
  "orange",
  "yellow",
  "cyan",
  "green",
  "red",
  "pink",
  "blue",
  "purple",
  "gray",
] as const

export type ProjectAvatarVariant = (typeof PROJECT_AVATAR_VARIANTS)[number]

/**
 * Project avatar color, exactly as the app resolves it from `project.icon.color`.
 * The stored value is a token name (not hex); `mint`/`lime` are old aliases and
 * anything else falls back to `gray`.
 */
export function projectAvatarVariant(color?: string): ProjectAvatarVariant {
  if (color === "mint") return "cyan"
  if (color === "lime") return "green"
  return (PROJECT_AVATAR_VARIANTS as readonly string[]).includes(color ?? "")
    ? (color as ProjectAvatarVariant)
    : "gray"
}

/** Avatar initial: the first grapheme of the name, uppercased. */
export function projectInitial(name?: string): string {
  const value = (name ?? "").trim()
  if (!value) return "?"
  const segmenter =
    typeof Intl !== "undefined" && "Segmenter" in Intl
      ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
      : undefined
  const first = segmenter
    ? (segmenter.segment(value)[Symbol.iterator]().next().value?.segment ?? Array.from(value)[0])
    : Array.from(value)[0]
  return (first ?? "?").toLocaleUpperCase()
}

export const SORT_FIELDS = ["updated", "created", "title"] as const
export type SortField = (typeof SORT_FIELDS)[number]

export const SORT_DIRECTIONS = ["asc", "desc"] as const
export type SortDirection = (typeof SORT_DIRECTIONS)[number]

export const DEFAULT_SORT: SortField = "updated"
export const DEFAULT_SORT_DIRECTION: SortDirection = "desc"

/**
 * Organizer state.
 *
 * The global fields (`groups`, `order`, `collapsed`) still exist so an old store
 * decodes without loss. They are the starting point for a project that has no
 * list of its own yet; the per-project maps hold the effective state from the
 * first change made in that project.
 *
 * `orderByProject` is kept for compatibility (rename/delete still update the
 * names), but groups are always sorted alphabetically and this field is unused.
 */
export interface OrganizerState {
  groups: string[]
  order: string[]
  collapsed: string[]
  sort?: SortField
  direction?: SortDirection
  groupsByProject?: Record<string, string[]>
  orderByProject?: Record<string, string[]>
  collapsedByProject?: Record<string, string[]>
  collapsedProjects?: string[]
  /**
   * Projects where the second line of the session (tags) is hidden. Optional:
   * without it, tags show in every project.
   */
  hideTagsByProject?: string[]
  /**
   * Visual group metadata per project, kept only in the plugin's local store.
   * The internal key is the normalized group name (no case/accents); the color
   * and the description follow the group when it is renamed and go away when it
   * is deleted.
   */
  groupMetaByProject?: Record<string, Record<string, GroupMeta>>
  /** The `defaultGroups` option was already copied into the store. */
  defaultsApplied?: boolean
}

/** Color and description of a group, per project. Missing field = default look. */
export interface GroupMeta {
  /** App palette token name; missing = no color. */
  color?: string
  /** Free description, preserving line breaks; missing/empty = no description. */
  description?: string
}

export interface GroupBucket {
  key: string
  label: string
  projectKey: string
  collapsed: boolean
  sessions: SessionLike[]
  /** Color chosen for the group in this project; without it, the default look. */
  color?: ProjectAvatarVariant
  /** Description of the group in this project; without it, no icon appears. */
  description?: string
}

export interface ProjectSection {
  key: string
  label: string
  collapsed: boolean
  count: number
  groups: GroupBucket[]
}

const PREFIX = /^\s*\[([^\]]{1,40})\]/

export function parsePrefix(title: string | undefined): string | undefined {
  if (!title) return undefined
  const match = title.match(PREFIX)
  if (!match) return undefined
  const name = match[1].trim().replace(/\s+/g, " ")
  return name || undefined
}

/**
 * Group of a session. The new metadata key wins over the title prefix. A legacy
 * key, when configured, is read only while the new key is absent; an empty value
 * (new or legacy) means "No group" on purpose and blocks the prefix.
 */
export function groupOf(session: SessionLike, legacy: LegacyKeys = {}): string {
  const raw = session.metadata?.[GROUP_KEY]
  if (typeof raw === "string") return raw.trim()
  if (legacy.group) {
    const old = session.metadata?.[legacy.group]
    if (typeof old === "string") return old.trim()
  }
  return parsePrefix(session.title) ?? ""
}

/** Writes the group to the new key only, keeping every other metadata field. */
export function withGroup(
  metadata: Record<string, unknown> | undefined,
  group: string,
): Record<string, unknown> {
  const next: Record<string, unknown> = { ...(metadata ?? {}) }
  next[GROUP_KEY] = group.trim()
  return next
}

export function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
}

/** Compares group names in pt-BR, ignoring case and accents. */
export function compareGroupNames(a: string, b: string): number {
  const byNormalized = normalize(a).localeCompare(normalize(b), "pt-BR")
  if (byNormalized !== 0) return byNormalized
  return a.localeCompare(b, "pt-BR")
}

export function sortGroupNames(names: string[]): string[] {
  return [...names].sort(compareGroupNames)
}

/** Cleans a tag: no `#`, `,` or quotes, collapsed spaces and at most 24 characters. */
export function cleanTag(value: string): string {
  return value
    .replace(/[#,"]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_TAG_LENGTH)
    .trim()
}

/** Tag identity for comparison (lowercase, no accents) and to find its color. */
export function normalizeTag(value: string): string {
  return normalize(cleanTag(value))
}

/**
 * Normalizes any stored format: a comma-separated string (current format) or an
 * array of strings (accepted for compatibility). Drops empty and duplicate
 * values (case/accents) and respects the count and length limits.
 */
export function normalizeTags(value: unknown): string[] {
  const candidates: string[] = Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : typeof value === "string"
      ? value.split(",")
      : []
  const tags: string[] = []
  const seen = new Set<string>()
  for (const item of candidates) {
    if (tags.length >= MAX_TAGS) break
    const tag = cleanTag(item)
    if (!tag) continue
    const key = normalizeTag(tag)
    if (seen.has(key)) continue
    seen.add(key)
    tags.push(tag)
  }
  return tags
}

/** Reads the tags metadata, accepting an array or a string. */
export function parseTags(value: unknown): string[] {
  return normalizeTags(value)
}

/**
 * Format stored on the server: a single comma-separated string. The metadata is
 * opaque to the core, but the value is handled as a string — it is the format
 * the session write accepts and the one already in use for groups. Reading still
 * tolerates an array, in case an older client stored it that way.
 */
export function serializeTags(tags: string[] | readonly string[]): string {
  return normalizeTags(tags).join(", ")
}

/** Old name of the same format, kept for existing importers. */
export function serializeTagsText(tags: string[] | readonly string[]): string {
  return serializeTags(tags)
}

/**
 * Tags of a session. The new key wins; the legacy key, when configured, is read
 * only while the new key is absent.
 */
export function tagsOf(session: SessionLike, legacy: LegacyKeys = {}): string[] {
  const metadata = session.metadata
  if (!metadata) return []
  if (TAGS_KEY in metadata) return normalizeTags(metadata[TAGS_KEY])
  if (legacy.tags && legacy.tags in metadata) return normalizeTags(metadata[legacy.tags])
  return []
}

/** Writes the tags to the new key only, keeping the other metadata (like `withGroup`). */
export function withTags(
  metadata: Record<string, unknown> | undefined,
  tags: readonly string[],
): Record<string, unknown> {
  const next: Record<string, unknown> = { ...(metadata ?? {}) }
  next[TAGS_KEY] = serializeTags(tags)
  return next
}

/**
 * Merges the current list with the text left in the field (typed without Enter,
 * possibly with several comma-separated tags). Applies the same cleaning as
 * `cleanTag`, respects `MAX_TAGS` and removes duplicates by case/accents,
 * preserving the input order. Synchronous on purpose: whoever closes the dialog
 * returns exactly this result.
 */
export function mergePendingTags(current: readonly string[], pending: string): string[] {
  const tags: string[] = []
  const seen = new Set<string>()
  const push = (value: string) => {
    if (tags.length >= MAX_TAGS) return
    const tag = cleanTag(value)
    if (!tag) return
    const key = normalizeTag(tag)
    if (seen.has(key)) return
    seen.add(key)
    tags.push(tag)
  }
  for (const tag of current) push(tag)
  for (const part of pending.split(",")) push(part)
  return tags
}

/**
 * Tells whether the list changed compared with the current one, comparing each
 * position by the normalized tag identity (no case/accents). Used to close the
 * dialog without writing and without a toast when nothing changed.
 */
export function tagsChanged(current: readonly string[], next: readonly string[]): boolean {
  const before = current.map(normalizeTag)
  const after = next.map(normalizeTag)
  if (before.length !== after.length) return true
  return before.some((tag, index) => tag !== after[index])
}

/** Tags already used by the sessions of a project, alphabetical and unique. */
export function knownTags(
  sessions: SessionLike[],
  projectKey: string,
  legacy: LegacyKeys = {},
): string[] {
  const seen = new Set<string>()
  const tags: string[] = []
  for (const session of sessions) {
    if (projectKeyOf(session) !== projectKey) continue
    for (const tag of tagsOf(session, legacy)) {
      const key = normalizeTag(tag)
      if (seen.has(key)) continue
      seen.add(key)
      tags.push(tag)
    }
  }
  return sortGroupNames(tags)
}

/** Colors available for tag chips: the same palette as the project avatar. */
export const TAG_COLOR_VARIANTS = PROJECT_AVATAR_VARIANTS

/**
 * Deterministic tag color: the same name always yields the same token, in any
 * session, regardless of the order the tag appeared in.
 */
export function tagColorVariant(tag: string): ProjectAvatarVariant {
  const key = normalizeTag(tag)
  let hash = 2166136261
  for (let index = 0; index < key.length; index++) {
    hash ^= key.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  const slot = (hash >>> 0) % TAG_COLOR_VARIANTS.length
  return TAG_COLOR_VARIANTS[slot]
}

/** Text the search receives when a chip is clicked: `#tag` or `#"tag with space"`. */
export function tagQuery(tag: string): string {
  const clean = cleanTag(tag)
  if (!clean) return ""
  return /\s/.test(clean) ? `#"${clean}"` : `#${clean}`
}

export interface SearchTerms {
  /** Free terms, normalized (also match the session tags). */
  free: string[]
  /** Tags required by `#` terms, normalized for exact comparison. */
  tags: string[]
}

const QUERY_TOKEN = /#?"[^"]*"|#?\S+/g

/** Splits the search into free terms and tags (`#tag`), accepting quoted tags. */
export function parseQuery(query: string): SearchTerms {
  const terms: SearchTerms = { free: [], tags: [] }
  const tokens = (query ?? "").match(QUERY_TOKEN) ?? []
  for (const token of tokens) {
    const quoted = token.includes('"')
    const unquoted = quoted ? token.replace(/"/g, "") : token
    if (unquoted.startsWith("#")) {
      const tag = normalizeTag(unquoted.slice(1))
      if (tag && !terms.tags.includes(tag)) terms.tags.push(tag)
      continue
    }
    const free = normalize(unquoted)
    if (free && !terms.free.includes(free)) terms.free.push(free)
  }
  return terms
}

/**
 * Session search: every free term must appear in the text (title, project,
 * group and tags) and every `#` tag must exist in the session, in AND.
 */
export function matchesQuery(
  session: SessionLike,
  query: string,
  extra: string[] = [],
  legacy: LegacyKeys = {},
): boolean {
  const terms = parseQuery(query)
  if (terms.free.length === 0 && terms.tags.length === 0) return true
  const tags = tagsOf(session, legacy)
  const haystack = normalize([session.title ?? "", ...extra, ...tags].join(" "))
  if (!terms.free.every((term) => haystack.includes(term))) return false
  if (terms.tags.length === 0) return true
  const keys = new Set(tags.map(normalizeTag))
  return terms.tags.every((tag) => keys.has(tag))
}

function normalizeDirectory(value: string): string {
  return value
    .trim()
    .replace(/\\/g, "/")
    .replace(/\/{2,}/g, "/")
    .replace(/\/+$/, "")
    .toLowerCase()
}

function directoryOf(session: SessionLike): string | undefined {
  const raw = session.location?.directory ?? session.directory
  if (typeof raw !== "string") return undefined
  const clean = raw.trim().replace(/[\\/]+$/, "")
  return clean || undefined
}

/**
 * Stable key of the session's project.
 *
 * `projectID` is the identity the server keeps for the project (the same for the
 * folder and its worktrees). When it is absent, the normalized folder path is
 * used; with neither, the session goes to the "No project" project.
 */
export function projectKeyOf(session: SessionLike): string {
  const id = typeof session.projectID === "string" ? session.projectID.trim() : ""
  if (id) return `project:${id}`
  const directory = directoryOf(session)
  if (directory) return `dir:${normalizeDirectory(directory)}`
  return UNKNOWN_PROJECT_KEY
}

export function projectGroupsOf(state: OrganizerState, projectKey: string): string[] {
  const own = state.groupsByProject?.[projectKey]
  return own ?? state.groups
}

export function projectOrderOf(state: OrganizerState, projectKey: string): string[] {
  const own = state.orderByProject?.[projectKey]
  return own ?? state.order
}

export function projectCollapsedOf(state: OrganizerState, projectKey: string): string[] {
  const own = state.collapsedByProject?.[projectKey]
  return own ?? state.collapsed
}

export function isProjectCollapsed(state: OrganizerState, projectKey: string): boolean {
  return (state.collapsedProjects ?? []).includes(projectKey)
}

/** Group key in the metadata store: the same normalization used to merge groups. */
export function groupMetaKey(name: string): string {
  return normalize(String(name ?? "").replace(/\s+/g, " "))
}

export function groupMetaOf(state: OrganizerState, projectKey: string, name: string): GroupMeta {
  const key = groupMetaKey(name)
  if (!key) return {}
  return state.groupMetaByProject?.[projectKey]?.[key] ?? {}
}

/** Effective group color, only if it is a token of the app palette. */
export function groupColorOf(
  state: OrganizerState,
  projectKey: string,
  name: string,
): ProjectAvatarVariant | undefined {
  const color = groupMetaOf(state, projectKey, name).color
  return (PROJECT_AVATAR_VARIANTS as readonly string[]).includes(color ?? "")
    ? (color as ProjectAvatarVariant)
    : undefined
}

/** Description of the group in its own project; empty/missing = no icon. */
export function groupDescriptionOf(
  state: OrganizerState,
  projectKey: string,
  name: string,
): string | undefined {
  const description = groupMetaOf(state, projectKey, name).description
  return description && description.trim() ? description : undefined
}

function withGroupMeta(
  state: OrganizerState,
  projectKey: string,
  name: string,
  meta: GroupMeta,
): OrganizerState {
  const key = groupMetaKey(name)
  if (!key) return state
  const project = { ...(state.groupMetaByProject?.[projectKey] ?? {}) }
  const clean: GroupMeta = {}
  if (meta.color) clean.color = meta.color
  if (meta.description) clean.description = meta.description
  if (clean.color || clean.description) project[key] = clean
  else delete project[key]
  return {
    ...state,
    groupMetaByProject: { ...(state.groupMetaByProject ?? {}), [projectKey]: project },
  }
}

/** Sets (or removes, with `undefined`) the group color in the given project. */
export function setGroupColor(
  state: OrganizerState,
  projectKey: string,
  name: string,
  color: ProjectAvatarVariant | undefined,
): OrganizerState {
  const current = groupMetaOf(state, projectKey, name)
  return withGroupMeta(state, projectKey, name, { ...current, color })
}

/** Description after cleaning: normalized line breaks, trimmed, at most 300 characters. */
export function cleanGroupDescription(value: string | undefined): string | undefined {
  const clean = (value ?? "")
    .replace(/\r\n/g, "\n")
    .trim()
    .slice(0, MAX_GROUP_DESCRIPTION)
  return clean || undefined
}

/** Sets (or removes, with empty text) the group description in the given project. */
export function setGroupDescription(
  state: OrganizerState,
  projectKey: string,
  name: string,
  description: string | undefined,
): OrganizerState {
  const current = groupMetaOf(state, projectKey, name)
  return withGroupMeta(state, projectKey, name, {
    ...current,
    description: cleanGroupDescription(description),
  })
}

/** Moves the color and the description to the new group name, in the same project. */
export function moveGroupMeta(
  state: OrganizerState,
  projectKey: string,
  from: string,
  to: string,
): OrganizerState {
  const fromKey = groupMetaKey(from)
  const toKey = groupMetaKey(to)
  if (!fromKey || !toKey || fromKey === toKey) return state
  const project = { ...(state.groupMetaByProject?.[projectKey] ?? {}) }
  const meta = project[fromKey]
  if (!meta) return state
  delete project[fromKey]
  project[toKey] = { ...(project[toKey] ?? {}), ...meta }
  return {
    ...state,
    groupMetaByProject: { ...(state.groupMetaByProject ?? {}), [projectKey]: project },
  }
}

/** Removes the color and the description of the group in the given project. */
export function removeGroupMeta(
  state: OrganizerState,
  projectKey: string,
  name: string,
): OrganizerState {
  const key = groupMetaKey(name)
  if (!key) return state
  const project = { ...(state.groupMetaByProject?.[projectKey] ?? {}) }
  if (!(key in project)) return state
  delete project[key]
  return {
    ...state,
    groupMetaByProject: { ...(state.groupMetaByProject ?? {}), [projectKey]: project },
  }
}

export function defaultDirection(field: SortField): SortDirection {
  return field === "title" ? "asc" : "desc"
}

export function sortFieldOf(state: OrganizerState): SortField {
  return state.sort ?? DEFAULT_SORT
}

export function sortDirectionOf(state: OrganizerState): SortDirection {
  return state.direction ?? defaultDirection(sortFieldOf(state))
}

export function setSortField(state: OrganizerState, field: SortField): OrganizerState {
  return { ...state, sort: field, direction: defaultDirection(field) }
}

export function toggleSortDirection(state: OrganizerState): OrganizerState {
  return {
    ...state,
    sort: sortFieldOf(state),
    direction: sortDirectionOf(state) === "asc" ? "desc" : "asc",
  }
}

/**
 * Click on a column header: picks the field with its natural direction (title
 * A–Z, dates newest first) and, on a second click on the same field, flips the
 * current direction. Tags have no sort field.
 */
export function clickSortHeader(state: OrganizerState, field: SortField): OrganizerState {
  if (sortFieldOf(state) === field) return toggleSortDirection(state)
  return setSortField(state, field)
}

function sessionTime(session: SessionLike, field: "created" | "updated"): number | undefined {
  const value = session.time?.[field]
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) return undefined
  return value
}

function tieBreak(a: SessionLike, b: SessionLike): number {
  const byTitle = normalize(a.title ?? "").localeCompare(normalize(b.title ?? ""), "pt-BR")
  if (byTitle !== 0) return byTitle
  return a.id.localeCompare(b.id)
}

/**
 * Sorts the sessions of a group. A session without the chosen date always goes
 * last, in both directions; ties are resolved by title and, finally, by id.
 */
export function sortSessions(
  sessions: SessionLike[],
  field: SortField = DEFAULT_SORT,
  direction: SortDirection = defaultDirection(field),
): SessionLike[] {
  const factor = direction === "asc" ? 1 : -1
  return [...sessions].sort((a, b) => {
    if (field === "title") {
      const byTitle = normalize(a.title ?? "").localeCompare(normalize(b.title ?? ""), "pt-BR")
      if (byTitle !== 0) return byTitle * factor
      return a.id.localeCompare(b.id)
    }
    const left = sessionTime(a, field)
    const right = sessionTime(b, field)
    // No date: always last, so the session does not "jump" to the top when flipped.
    if (left === undefined && right === undefined) return tieBreak(a, b)
    if (left === undefined) return 1
    if (right === undefined) return -1
    if (left !== right) return (left - right) * factor
    return tieBreak(a, b)
  })
}

/**
 * Group names of a project: the declared ones (the project's own list or, when
 * there is none yet, the old global list) plus the ones already used by the
 * project sessions. Always in pt-BR alphabetical order, ignoring case/accents.
 */
export function knownGroups(
  state: OrganizerState,
  sessions: SessionLike[],
  projectKey: string,
  legacy: LegacyKeys = {},
): string[] {
  const seen = new Set<string>()
  const names: string[] = []
  const push = (name: string) => {
    const clean = name.trim()
    if (!clean) return
    const id = normalize(clean)
    if (seen.has(id)) return
    seen.add(id)
    names.push(clean)
  }
  projectGroupsOf(state, projectKey).forEach(push)
  sessions.forEach((session) => {
    if (projectKeyOf(session) !== projectKey) return
    push(groupOf(session, legacy))
  })
  return sortGroupNames(names)
}

export interface BuildGroupsOptions {
  /** Keys of earlier clients, read only while the new key is absent. */
  legacy?: LegacyKeys
  /** Label shown for the bucket without a group; defaults to the English constant. */
  ungroupedLabel?: string
}

/**
 * Builds the groups of a single project. Groups are always alphabetical,
 * regardless of the sort selector, and "No group" goes last.
 */
export function buildGroups(
  sessions: SessionLike[],
  state: OrganizerState,
  projectKey: string,
  query = "",
  options: BuildGroupsOptions = {},
): GroupBucket[] {
  const legacy = options.legacy ?? {}
  const ungroupedLabel = options.ungroupedLabel ?? UNGROUPED_LABEL
  const projectSessions = sessions.filter((session) => projectKeyOf(session) === projectKey)
  const names = knownGroups(state, projectSessions, projectKey, legacy)
  const buckets = new Map<string, GroupBucket>()

  for (const name of names) {
    const meta = groupMetaOf(state, projectKey, name)
    buckets.set(normalize(name), {
      key: name,
      label: name,
      projectKey,
      collapsed: false,
      sessions: [],
      color: groupColorOf(state, projectKey, name),
      description: meta.description,
    })
  }
  const ungrouped: GroupBucket = {
    key: "",
    label: ungroupedLabel,
    projectKey,
    collapsed: false,
    sessions: [],
  }

  for (const session of sortSessions(projectSessions, sortFieldOf(state), sortDirectionOf(state))) {
    const group = groupOf(session, legacy)
    const bucket = group ? buckets.get(normalize(group)) : ungrouped
    if (!bucket) continue
    bucket.sessions.push(session)
  }

  const collapse = new Set(projectCollapsedOf(state, projectKey).map(normalize))
  const declared = projectGroupsOf(state, projectKey)
  const search = normalize(query)

  const result: GroupBucket[] = []
  for (const bucket of buckets.values()) {
    // While searching, everything shows expanded.
    bucket.collapsed = search ? false : collapse.has(normalize(bucket.key))
    if (search) {
      bucket.sessions = bucket.sessions.filter((session) =>
        matchesQuery(session, query, [projectLabel(session), bucket.label], legacy),
      )
      if (bucket.sessions.length === 0) continue
    } else if (bucket.sessions.length === 0 && !declared.some((g) => normalize(g) === normalize(bucket.key))) {
      continue
    }
    result.push(bucket)
  }

  // Always alphabetical; the store `order` field is not consulted.
  result.sort((a, b) => compareGroupNames(a.label, b.label))

  ungrouped.collapsed = search ? false : collapse.has(normalize(UNGROUPED_LABEL))
  if (search) {
    // "No group" also takes part in the search (including by tags).
    ungrouped.sessions = ungrouped.sessions.filter((session) =>
      matchesQuery(session, query, [projectLabel(session), ungrouped.label], legacy),
    )
  }
  if (!search) {
    // "No group" always exists and goes last.
    result.push(ungrouped)
  } else if (ungrouped.sessions.length) {
    result.push(ungrouped)
  }

  return result
}

interface ProjectLabelCandidate {
  directory: string
  label: string
}

function projectSectionLabel(
  projectKey: string,
  sessions: SessionLike[],
  unknownLabel: string,
): string {
  if (projectKey === UNKNOWN_PROJECT_KEY) return unknownLabel

  const candidates: ProjectLabelCandidate[] = []
  for (const session of sessions) {
    const directory = directoryOf(session)
    if (!directory) continue
    const parts = directory.split(/[\\/]/)
    const label = parts[parts.length - 1]
    if (label) candidates.push({ directory, label })
  }
  if (candidates.length > 0) {
    // The shortest path tends to be the project root; the last folder name is the label.
    candidates.sort((a, b) =>
      a.directory.length !== b.directory.length
        ? a.directory.length - b.directory.length
        : a.directory.localeCompare(b.directory, "pt-BR"),
    )
    return candidates[0].label
  }

  const id = sessions.find((session) => session.projectID)?.projectID
  return id ? id : unknownLabel
}

export interface BuildProjectsOptions {
  unknownProjectLabel?: string
  /** Label shown for the bucket without a group. */
  ungroupedLabel?: string
  /** Keys of earlier clients, read only while the new key is absent. */
  legacy?: LegacyKeys
}

/**
 * Splits the sessions by project and builds, inside each project, that project's
 * groups. Projects in alphabetical order (pt-BR, ignoring case/accents), with the
 * unknown project last; a project without sessions does not appear.
 */
export function buildProjects(
  sessions: SessionLike[],
  state: OrganizerState,
  query = "",
  options: BuildProjectsOptions = {},
): ProjectSection[] {
  const byProject = new Map<string, SessionLike[]>()
  for (const session of sessions) {
    const key = projectKeyOf(session)
    const list = byProject.get(key)
    if (list) list.push(session)
    else byProject.set(key, [session])
  }

  const unknownLabel = options.unknownProjectLabel ?? UNKNOWN_PROJECT_LABEL
  const search = normalize(query)
  const sections: ProjectSection[] = []

  for (const [key, projectSessions] of byProject) {
    const groups = buildGroups(projectSessions, state, key, query, {
      legacy: options.legacy,
      ungroupedLabel: options.ungroupedLabel,
    })
    if (search && groups.length === 0) continue
    const count = groups.reduce((total, bucket) => total + bucket.sessions.length, 0)
    sections.push({
      key,
      label: projectSectionLabel(key, projectSessions, unknownLabel),
      collapsed: isProjectCollapsed(state, key),
      count,
      groups,
    })
  }

  sections.sort((a, b) => {
    if (a.key === UNKNOWN_PROJECT_KEY) return 1
    if (b.key === UNKNOWN_PROJECT_KEY) return -1
    return compareGroupNames(a.label, b.label) || a.key.localeCompare(b.key)
  })

  return sections
}

export function projectLabel(session: SessionLike): string {
  const directory = directoryOf(session)
  if (!directory) return "—"
  const parts = directory.split(/[\\/]/)
  return parts[parts.length - 1] || directory
}

export function formatDate(ms: number | undefined): string {
  if (!ms) return ""
  const date = new Date(ms)
  const day = String(date.getDate()).padStart(2, "0")
  const month = String(date.getMonth() + 1).padStart(2, "0")
  return `${day}/${month}`
}

export interface DateLabels {
  today?: string
  yesterday?: string
}

const pad2 = (value: number) => String(value).padStart(2, "0")
const isEnglish = (locale: string) => String(locale).toLowerCase().startsWith("en")

function dayNumber(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
}

function shortDate(date: Date, locale: string): string {
  const day = pad2(date.getDate())
  const month = pad2(date.getMonth() + 1)
  const year = String(date.getFullYear()).slice(-2)
  return isEnglish(locale) ? `${month}/${day}/${year}` : `${day}/${month}/${year}`
}

function fullDate(date: Date, locale: string): string {
  const day = pad2(date.getDate())
  const month = pad2(date.getMonth() + 1)
  const year = String(date.getFullYear())
  return isEnglish(locale) ? `${month}/${day}/${year}` : `${day}/${month}/${year}`
}

/** "today 09:12", "yesterday 18:40" or "12/04/26 12:00" (DD/MM/YY in pt). */
export function formatShortDateTime(
  ms: number | undefined,
  now = Date.now(),
  labels: DateLabels = {},
  locale = "en",
): string {
  if (!ms || !Number.isFinite(ms)) return ""
  const date = new Date(ms)
  const time = `${pad2(date.getHours())}:${pad2(date.getMinutes())}`
  const days = Math.round((dayNumber(new Date(now)) - dayNumber(date)) / 86_400_000)
  if (days === 0 && labels.today) return `${labels.today} ${time}`
  if (days === 1 && labels.yesterday) return `${labels.yesterday} ${time}`
  return `${shortDate(date, locale)} ${time}`
}

/**
 * Short date for the organizer column: "today 16:19", "yesterday 18:40" or
 * "12/04/26 16:19" (DD/MM/YY in pt). Without a date, shows a dash so the column
 * is not empty and keeps its alignment.
 */
export function formatColumnDate(
  ms: number | undefined,
  now = Date.now(),
  labels: DateLabels = {},
  locale = "en",
): string {
  return formatShortDateTime(ms, now, labels, locale) || "—"
}

/** Full date for the tooltip: "12/04/2026 12:00" (DD/MM/YYYY in pt). */
export function formatFullDateTime(ms: number | undefined, locale = "en"): string {
  if (!ms || !Number.isFinite(ms)) return ""
  const date = new Date(ms)
  return `${fullDate(date, locale)} ${pad2(date.getHours())}:${pad2(date.getMinutes())}`
}

export function cleanGroupName(value: string): string {
  return value.replace(/[[\]]/g, " ").replace(/\s+/g, " ").trim().slice(0, 40)
}

/**
 * "No group" (and the localized label) is reserved for sessions without a group
 * and cannot become a group name.
 */
export function isReservedGroupName(value: string, extraLabels: readonly string[] = []): boolean {
  const key = normalize(cleanGroupName(value))
  return [UNGROUPED_LABEL, ...extraLabels].some((label) => normalize(label) === key)
}

/** Why the group name does not work: empty, reserved or already used in the project. */
export type GroupNameError = "empty" | "reserved" | "duplicate"

export interface GroupNameOptions {
  /** Keys of earlier clients, read only while the new key is absent. */
  legacy?: LegacyKeys
  /** Localized labels that are also reserved (the translated "No group"). */
  reservedLabels?: readonly string[]
}

/**
 * Validates a group name in the given project: not empty, not "No group" (or its
 * localized form) and not a duplicate of another group in the SAME project
 * (ignoring case and accents). On edit, `self` is the current group name and does
 * not count as a duplicate.
 */
export function groupNameError(
  state: OrganizerState,
  sessions: SessionLike[],
  projectKey: string,
  value: string,
  self?: string,
  options: GroupNameOptions = {},
): GroupNameError | undefined {
  const name = cleanGroupName(value)
  if (!name) return "empty"
  if (isReservedGroupName(name, options.reservedLabels)) return "reserved"
  const key = normalize(name)
  const own = self ? normalize(cleanGroupName(self)) : undefined
  const taken = knownGroups(state, sessions, projectKey, options.legacy).some((group) => {
    const candidate = normalize(group)
    return candidate === key && candidate !== own
  })
  return taken ? "duplicate" : undefined
}

/** What the group form returns: cleaned name, optional color and description. */
export interface GroupEdit {
  name: string
  color?: ProjectAvatarVariant
  description?: string
}

/**
 * Applies a group edit in the project: if the name changed, renames (the color
 * and the description follow the new name) and then writes the color and the
 * description chosen in the form. An empty cleaned name changes nothing.
 */
export function applyGroupEdit(
  state: OrganizerState,
  projectKey: string,
  from: string,
  edit: GroupEdit,
): OrganizerState {
  const name = cleanGroupName(edit.name)
  if (!name) return state
  let next = state
  if (normalize(name) !== normalize(cleanGroupName(from))) {
    next = renameGroup(next, projectKey, from, name)
  }
  next = setGroupColor(next, projectKey, name, edit.color)
  next = setGroupDescription(next, projectKey, name, edit.description)
  return next
}

function withProjectList(
  state: OrganizerState,
  field: "groupsByProject" | "orderByProject" | "collapsedByProject",
  projectKey: string,
  list: string[],
): Record<string, string[]> {
  return { ...(state[field] ?? {}), [projectKey]: list }
}

/** Creates the group only in the given project. */
export function addGroup(state: OrganizerState, projectKey: string, value: string): OrganizerState {
  const name = cleanGroupName(value)
  if (!name) return state
  const current = projectGroupsOf(state, projectKey)
  if (current.some((group) => normalize(group) === normalize(name))) return state
  return {
    ...state,
    groupsByProject: withProjectList(state, "groupsByProject", projectKey, [...current, name]),
  }
}

/** Renames the group only in the given project. */
export function renameGroup(
  state: OrganizerState,
  projectKey: string,
  from: string,
  value: string,
): OrganizerState {
  const to = cleanGroupName(value)
  if (!to || to === from) return state
  const same = (group: string) => normalize(group) === normalize(from)

  const groups = projectGroupsOf(state, projectKey).map((group) => (same(group) ? to : group))
  const order = projectOrderOf(state, projectKey).map((group) => (same(group) ? to : group))
  const collapsed = projectCollapsedOf(state, projectKey).map((group) => (same(group) ? to : group))

  // The color (and the description) follow the new name, but stay restricted to the owner project.
  const moved = moveGroupMeta(
    {
      ...state,
      groupsByProject: withProjectList(state, "groupsByProject", projectKey, groups),
      orderByProject: withProjectList(state, "orderByProject", projectKey, order),
      collapsedByProject: withProjectList(state, "collapsedByProject", projectKey, collapsed),
    },
    projectKey,
    from,
    to,
  )
  return moved
}

/** Deletes the group only in the given project. */
export function removeGroup(
  state: OrganizerState,
  projectKey: string,
  value: string,
): OrganizerState {
  const same = (group: string) => normalize(group) === normalize(value)

  // Deleting the group also removes its color (and description), without touching other projects.
  return removeGroupMeta(
    {
      ...state,
      groupsByProject: withProjectList(
        state,
        "groupsByProject",
        projectKey,
        projectGroupsOf(state, projectKey).filter((group) => !same(group)),
      ),
      orderByProject: withProjectList(
        state,
        "orderByProject",
        projectKey,
        projectOrderOf(state, projectKey).filter((group) => !same(group)),
      ),
      collapsedByProject: withProjectList(
        state,
        "collapsedByProject",
        projectKey,
        projectCollapsedOf(state, projectKey).filter((group) => !same(group)),
      ),
    },
    projectKey,
    value,
  )
}

export function toggleCollapsed(
  state: OrganizerState,
  projectKey: string,
  value: string,
): OrganizerState {
  const same = (group: string) => normalize(group) === normalize(value)
  const current = projectCollapsedOf(state, projectKey)
  const exists = current.some(same)
  const next = exists ? current.filter((group) => !same(group)) : [...current, value]
  return {
    ...state,
    collapsedByProject: withProjectList(state, "collapsedByProject", projectKey, next),
  }
}

export function toggleProjectCollapsed(state: OrganizerState, projectKey: string): OrganizerState {
  const current = state.collapsedProjects ?? []
  const exists = current.includes(projectKey)
  return {
    ...state,
    collapsedProjects: exists
      ? current.filter((key) => key !== projectKey)
      : [...current, projectKey],
  }
}

/**
 * Tells whether the second line of the session (the tags) is hidden in that
 * project. Missing field (old store) = tags visible.
 */
export function tagsHiddenOf(state: OrganizerState, projectKey: string): boolean {
  return (state.hideTagsByProject ?? []).includes(projectKey)
}

/** Toggles the tags display for one project's sessions, without touching the others. */
export function toggleTagsHidden(state: OrganizerState, projectKey: string): OrganizerState {
  const current = state.hideTagsByProject ?? []
  const next = current.includes(projectKey)
    ? current.filter((key) => key !== projectKey)
    : [...current, projectKey]
  return { ...state, hideTagsByProject: next }
}

/** Gap of the light refresh of the Groups tab while it is visible (15–30 s in practice). */
export const PANEL_REFRESH_INTERVAL = 15_000

/** Grace period for the refresh triggered by focus or by the tab becoming visible again. */
export const PANEL_FOCUS_REFRESH_GAP = 5_000

export interface PanelRefreshInput {
  /** The tab is visible (side panel open on it). */
  visible: boolean
  /** A read is already in progress. */
  loading: boolean
  /** Decision moment, in ms. */
  now: number
  /** Moment of the last completed read, in ms. */
  lastLoadedAt?: number
  /** Minimum grace period since the last read; defaults to the refresh interval. */
  minGap?: number
}

/**
 * Decides whether the tab should read again: only while it is visible, with no
 * read in progress and outside the grace period since the last load. The
 * interval uses the refresh interval; focus and visibility use a short grace.
 */
export function shouldRefreshPanel(input: PanelRefreshInput): boolean {
  if (!input.visible || input.loading) return false
  if (input.lastLoadedAt === undefined) return true
  return input.now - input.lastLoadedAt >= (input.minGap ?? PANEL_REFRESH_INTERVAL)
}

export interface PanelDateOptions {
  /**
   * Includes the time also in the day formats: "yesterday 18:40", "12/04 16:19"
   * and "12/04/25 16:19". Without it, the date comes without time, as before.
   */
  withTime?: boolean
}

/**
 * Compact date for the side tab: "16:19" today, "yesterday", "12/04" in the
 * current year and "12/04/25" in another year. With `withTime`, yesterday, the
 * current year and another year also carry the time ("yesterday 18:40",
 * "12/04 16:19", "12/04/25 16:19"), which is the format of the two-date block of
 * the row. The tooltip still shows the full date of each field.
 */
export function formatPanelDate(
  ms: number | undefined,
  now = Date.now(),
  labels: DateLabels = {},
  locale = "en",
  options: PanelDateOptions = {},
): string {
  if (!ms || !Number.isFinite(ms)) return "—"
  const date = new Date(ms)
  const time = `${pad2(date.getHours())}:${pad2(date.getMinutes())}`
  const days = Math.round((dayNumber(new Date(now)) - dayNumber(date)) / 86_400_000)
  if (days === 0) return time
  const suffix = options.withTime ? ` ${time}` : ""
  if (days === 1 && labels.yesterday) return `${labels.yesterday}${suffix}`
  if (date.getFullYear() === new Date(now).getFullYear()) {
    return `${isEnglish(locale)
      ? `${pad2(date.getMonth() + 1)}/${pad2(date.getDate())}`
      : `${pad2(date.getDate())}/${pad2(date.getMonth() + 1)}`}${suffix}`
  }
  return `${shortDate(date, locale)}${suffix}`
}

/**
 * Light signature of the session list the app keeps loaded. The side tab
 * compares the signature to reload when title, date, group, tags or archived
 * state change, without depending on events the host does not expose.
 */
export function sessionListSignature(
  list: readonly SessionLike[],
  legacy: LegacyKeys = {},
): string {
  return list
    .map((session) =>
      [
        session.id,
        session.title ?? "",
        session.time?.created ?? 0,
        session.time?.updated ?? 0,
        session.time?.archived ?? 0,
        groupOf(session, legacy),
        serializeTags(tagsOf(session, legacy)),
      ].join("\u0001"),
    )
    .join("\u0002")
}
