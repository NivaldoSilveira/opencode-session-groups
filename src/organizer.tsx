import { For, Show, createEffect, createMemo, createSignal, onCleanup, onMount } from "solid-js"
import type { MountedSession, SetupContext } from "@opencode/plugin/gui"
import { localeOf, tr } from "./i18n"
import {
  MAX_GROUP_DESCRIPTION,
  MAX_TAG_LENGTH,
  MAX_TAGS,
  TAG_COLOR_VARIANTS,
  UNGROUPED_LABEL,
  UNKNOWN_PROJECT_KEY,
  addGroup,
  applyGroupEdit,
  buildProjects,
  cleanGroupDescription,
  cleanGroupName,
  cleanTag,
  clickSortHeader,
  formatColumnDate,
  formatFullDateTime,
  formatPanelDate,
  groupNameError,
  groupOf,
  knownGroups,
  knownTags,
  legacyKeysOf,
  mergePendingTags,
  normalize,
  normalizeTag,
  normalizeTags,
  PANEL_FOCUS_REFRESH_GAP,
  PANEL_REFRESH_INTERVAL,
  projectAvatarVariant,
  projectInitial,
  projectKeyOf,
  projectLabel,
  removeGroup,
  setGroupColor,
  sessionListSignature,
  setGroupDescription,
  setSortField,
  shouldRefreshPanel,
  sortDirectionOf,
  sortFieldOf,
  tagColorVariant,
  tagQuery,
  tagsChanged,
  tagsHiddenOf,
  tagsOf,
  toggleCollapsed,
  toggleProjectCollapsed,
  toggleSortDirection,
  toggleTagsHidden,
  withGroup,
  withTags,
  type GroupBucket,
  type GroupEdit,
  type LegacyKeys,
  type OrganizerState,
  type ProjectAvatarVariant,
  type ProjectLike,
  type ProjectSection,
  type SessionLike,
  type SortField,
} from "./logic"
import { bumpOrganizerRevision, organizerRevision } from "./revision"

type Ctx = SetupContext<any>

interface Props {
  ctx: Ctx
  onClose: () => void
}

interface ViewProps {
  ctx: Ctx
  /** Changes the frame and the content: dialog (default) or side tab. */
  layout?: "dialog" | "panel"
  /** Session routed by the side panel; feeds the highlight and the refresh. */
  session?: MountedSession
  /** The side tab is visible; the dialog does not use it. */
  visible?: () => boolean
  /** In the dialog, closes after opening a session; omitted in the tab. */
  onClose?: () => void
}

interface TagsDialogProps {
  ctx: Ctx
  current: string[]
  suggestions: string[]
  onDone: (tags?: string[]) => void
}

function TagsDialog(props: TagsDialogProps) {
  const ui = props.ctx.ui
  const t = (key: string) => tr(props.ctx, `organizer.${key}`)
  const [tags, setTags] = createSignal<string[]>(props.current)
  const [draft, setDraft] = createSignal("")
  const [notice, setNotice] = createSignal("")

  const full = () => tags().length >= MAX_TAGS

  const add = (value: string) => {
    const candidates = value.split(",").map(cleanTag).filter(Boolean)
    setDraft("")
    if (candidates.length === 0) return
    const before = tags()
    const next = mergePendingTags(before, value)
    setTags(next)
    if (next.length === before.length + candidates.length) {
      setNotice("")
      return
    }
    // Some tag was left out: either the limit was reached or it was a duplicate.
    if (next.length >= MAX_TAGS) setNotice(t("tags.full").replace("{max}", String(MAX_TAGS)))
    else setNotice(t("tags.duplicate"))
  }

  // Finishes the dialog successfully: the text left in the field (without Enter)
  // joins the list before returning, synchronously, without depending on a signal.
  const save = () => {
    const next = mergePendingTags(tags(), draft())
    setDraft("")
    setTags(next)
    props.onDone(next)
  }

  const remove = (tag: string) =>
    setTags(tags().filter((item) => normalizeTag(item) !== normalizeTag(tag)))

  // Closing with X, Escape or a click outside also settles the caller's wait.
  onCleanup(() => props.onDone(undefined))

  return (
    <ui.Dialog
      title={t("tags.title")}
      description={t("tags.description").replace("{max}", String(MAX_TAGS))}
      footer={
        <div class="osg-footer">
          <div class="osg-footer-right">
            <ui.Button variant="ghost" onClick={() => props.onDone(undefined)}>
              {t("tags.cancel")}
            </ui.Button>
            <ui.Button variant="contrast" onClick={save}>
              {t("tags.save")}
            </ui.Button>
          </div>
        </div>
      }
    >
      <div class="osg-tag-editor">
        <div class="osg-tags osg-tags-edit">
          <For each={tags()}>
            {(tag) => (
              <button
                type="button"
                class="osg-tag osg-tag-edit"
                data-variant={tagColorVariant(tag)}
                title={t("tags.remove").replace("{tag}", tag)}
                onClick={() => remove(tag)}
              >
                <span class="osg-tag-hash">#</span>
                {tag}
                <span class="osg-tag-x" aria-hidden="true">
                  ×
                </span>
              </button>
            )}
          </For>
          <Show when={tags().length === 0}>
            <span class="osg-note osg-tag-none">{t("tags.empty")}</span>
          </Show>
        </div>
        <ui.TextInput
          label={t("tags.label")}
          placeholder={t("tags.placeholder").replace("{max}", String(MAX_TAG_LENGTH))}
          value={draft()}
          onInput={setDraft}
          onSubmit={add}
          disabled={full()}
          autofocus
        />
        <div class="osg-tag-help">
          <span>
            {t("tags.limit")
              .replace("{count}", String(tags().length))
              .replace("{max}", String(MAX_TAGS))
              .replace("{length}", String(MAX_TAG_LENGTH))}
          </span>
          <Show when={notice()}>
            <span class="osg-tag-notice">{notice()}</span>
          </Show>
        </div>
        <Show when={props.suggestions.length > 0}>
          <div class="osg-tag-suggest">
            <div class="osg-tag-suggest-title">{t("tags.suggestions")}</div>
            <div class="osg-tags">
              <For each={props.suggestions}>
                {(tag) => (
                  <button
                    type="button"
                    class="osg-tag osg-tag-suggest-item"
                    data-variant={tagColorVariant(tag)}
                    disabled={full()}
                    onClick={() => add(tag)}
                  >
                    <span class="osg-tag-hash">#</span>
                    {tag}
                  </button>
                )}
              </For>
            </div>
          </div>
        </Show>
      </div>
    </ui.Dialog>
  )
}

interface GroupDialogProps {
  ctx: Ctx
  mode: "create" | "edit"
  projectKey: string
  sessions: SessionLike[]
  state: () => OrganizerState
  current?: GroupBucket
  onDone: (value?: GroupEdit) => void
}

/**
 * Single group form, used by "New group" and "Edit group": name, color and
 * description in the same dialog. Enter saves in the name field; the host closes
 * with Esc or a click outside.
 */
function GroupDialog(props: GroupDialogProps) {
  const ui = props.ctx.ui
  const t = (key: string) => tr(props.ctx, `organizer.${key}`)
  const editing = () => props.mode === "edit" && !!props.current
  const [name, setName] = createSignal(editing() ? (props.current?.label ?? "") : "")
  const [color, setColor] = createSignal<ProjectAvatarVariant | undefined>(
    editing() ? props.current?.color : undefined,
  )
  const [description, setDescription] = createSignal(
    editing() ? (props.current?.description ?? "") : "",
  )
  const [touched, setTouched] = createSignal(false)

  const self = () => (editing() ? props.current?.label : undefined)
  const failure = () =>
    groupNameError(props.state(), props.sessions, props.projectKey, name(), self(), {
      legacy: legacyKeysOf(props.ctx.options),
      reservedLabels: [t("ungrouped")],
    })
  const valid = () => failure() === undefined
  const showError = () => touched() && failure() !== undefined

  const errorMessage = () => {
    switch (failure()) {
      case "empty":
        return t("group.name.empty")
      case "reserved":
        return t("group.name.reserved").replace("{label}", t("ungrouped"))
      case "duplicate":
        return t("group.name.duplicate")
      default:
        return ""
    }
  }

  const save = () => {
    setTouched(true)
    if (!valid()) return
    props.onDone({
      name: cleanGroupName(name()),
      color: color(),
      description: cleanGroupDescription(description()),
    })
  }

  // Arrow keys move the color selection, like a radio group; Tab walks the swatches.
  const pickByOffset = (event: KeyboardEvent, offset: number) => {
    const options: (ProjectAvatarVariant | undefined)[] = [undefined, ...TAG_COLOR_VARIANTS]
    const index = options.findIndex((option) => option === color())
    const next = options[(index + offset + options.length) % options.length]
    setColor(next)
    event.preventDefault()
  }

  const arrowKeys = (offset: number) => (event: KeyboardEvent) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") pickByOffset(event, offset)
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") pickByOffset(event, -offset)
  }

  // Closing with X, Escape or a click outside also settles the caller's wait.
  onCleanup(() => props.onDone(undefined))

  return (
    <ui.Dialog
      title={editing() ? t("group.edit.title") : t("newGroup.title")}
      description={editing() ? t("group.edit.description") : t("newGroup.description")}
      footer={
        <div class="osg-footer">
          <div class="osg-footer-right">
            <ui.Button variant="ghost" onClick={() => props.onDone(undefined)}>
              {t("group.cancel")}
            </ui.Button>
            <ui.Button variant="contrast" disabled={!valid()} onClick={save}>
              {t("group.save")}
            </ui.Button>
          </div>
        </div>
      }
    >
      <div class="osg-group-form">
        <div class="osg-field">
          <span class="osg-field-label">{t("group.name.label")}</span>
          <ui.TextInput
            label={t("group.name.label")}
            placeholder={t("group.name.placeholder")}
            value={name()}
            invalid={showError()}
            autofocus
            onInput={(value: string) => {
              setName(value)
              setTouched(true)
            }}
            onSubmit={save}
          />
          <Show when={showError()}>
            <span class="osg-error" role="alert">
              {errorMessage()}
            </span>
          </Show>
        </div>
        <div class="osg-field">
          <span class="osg-field-label">{t("group.color.label")}</span>
          <div class="osg-color-grid" role="radiogroup" aria-label={t("group.color.label")}>
            <button
              type="button"
              role="radio"
              aria-checked={color() === undefined}
              class={`osg-color-swatch osg-color-none${color() === undefined ? " is-selected" : ""}`}
              title={t("color.none")}
              aria-label={t("color.none")}
              onClick={() => setColor(undefined)}
              onKeyDown={arrowKeys(1)}
            >
              <span aria-hidden="true">×</span>
            </button>
            <For each={TAG_COLOR_VARIANTS}>
              {(variant) => (
                <button
                  type="button"
                  role="radio"
                  aria-checked={color() === variant}
                  class={`osg-color-swatch${color() === variant ? " is-selected" : ""}`}
                  data-variant={variant}
                  title={variant}
                  aria-label={variant}
                  onClick={() => setColor(variant)}
                  onKeyDown={arrowKeys(1)}
                />
              )}
            </For>
          </div>
        </div>
        <div class="osg-field">
          <div class="osg-field-head">
            <span class="osg-field-label">{t("group.description.label")}</span>
            <span class="osg-counter">
              {t("group.description.counter")
                .replace("{count}", String(description().length))
                .replace("{max}", String(MAX_GROUP_DESCRIPTION))}
            </span>
          </div>
          <textarea
            class="osg-textarea"
            aria-label={t("group.description.label")}
            placeholder={t("group.description.placeholder")}
            maxLength={MAX_GROUP_DESCRIPTION}
            rows={4}
            value={description()}
            onInput={(event) => setDescription(event.currentTarget.value)}
          />
        </div>
      </div>
    </ui.Dialog>
  )
}

interface GroupDialogOptions {
  mode: "create" | "edit"
  projectKey: string
  sessions: SessionLike[]
  state: () => OrganizerState
  current?: GroupBucket
}

/**
 * Opens the group form and resolves with what was saved, or undefined when the
 * user cancels/closes.
 */
export function promptGroup(ctx: Ctx, options: GroupDialogOptions): Promise<GroupEdit | undefined> {
  return new Promise((resolve) => {
    let settled = false
    let handle: { close(): void } | undefined
    const finish = (value?: GroupEdit) => {
      if (settled) return
      settled = true
      resolve(value)
      handle?.close()
    }
    handle = ctx.dialogs.open(() => <GroupDialog ctx={ctx} {...options} onDone={finish} />)
  })
}

/**
 * Opens the tags dialog and resolves with the saved list, or undefined when the
 * user cancels/closes. A single component, reused by the session menu and by the
 * current session command.
 */
export function promptTags(
  ctx: Ctx,
  current: string[],
  suggestions: string[],
): Promise<string[] | undefined> {
  return new Promise((resolve) => {
    let settled = false
    let handle: { close(): void } | undefined
    const finish = (value?: string[]) => {
      if (settled) return
      settled = true
      resolve(value)
      handle?.close()
    }
    handle = ctx.dialogs.open(() => (
      <TagsDialog ctx={ctx} current={current} suggestions={suggestions} onDone={finish} />
    ))
  })
}

export interface TagsWriteResult {
  /** true when the server read-back holds exactly the expected tags. */
  ok: boolean
  /** The list we asked to write, already normalized. */
  expected: string[]
  /** The list the server returned on the read-back. */
  saved: string[]
  /** The metadata read back from the session; used to update the local list. */
  metadata?: Record<string, unknown>
}

/**
 * Writes a session's tags and reads the session back to confirm the metadata. It
 * does not trust the update return alone: the success toast may only appear when
 * the read-back on `session-groups.tags` holds what was expected. Shared by the
 * organizer and by the "Edit current session's tags…" command.
 */
export async function persistTags(
  api: any,
  sessionID: string,
  baseMetadata: Record<string, unknown> | undefined,
  tags: readonly string[],
  legacy: LegacyKeys = {},
): Promise<TagsWriteResult> {
  const expected = normalizeTags(tags)
  await api.session.update({ sessionID, metadata: withTags(baseMetadata, expected) })
  const info: any = await api.session.get({ sessionID })
  const metadata = info?.metadata as Record<string, unknown> | undefined
  const saved = tagsOf({ id: sessionID, metadata }, legacy)
  return { ok: !tagsChanged(expected, saved), expected, saved, metadata }
}

/**
 * Project → groups → sessions list shared by the dialog and the side tab. The
 * `panel` mode only compacts the frame (no column header, smaller indents) and
 * adds the refresh; search, sorting, actions and dialogs are exactly the same.
 */
export function OrganizerView(props: ViewProps) {
  const ctx = props.ctx
  const ui = ctx.ui
  const t = (key: string) => tr(ctx, `organizer.${key}`)
  const narrow = () => props.layout === "panel"
  const store = (ctx.stores as any).groups as {
    value: OrganizerState
    set(next: OrganizerState): void
  }
  // Keys of earlier clients (plugin options), read only while the new key is absent.
  const legacy = () => legacyKeysOf(ctx.options)
  const ungroupedLabel = () => t("ungrouped")

  const [sessions, setSessions] = createSignal<SessionLike[]>([])
  const [projectList, setProjectList] = createSignal<ProjectLike[]>([])
  const [loading, setLoading] = createSignal(true)
  const [refreshing, setRefreshing] = createSignal(false)
  const [error, setError] = createSignal<string>()
  const [query, setQuery] = createSignal("")
  let lastLoadedAt: number | undefined
  let loadToken = 0

  const state = () => store.value
  const sort = () => sortFieldOf(state())
  const direction = () => sortDirectionOf(state())

  const dateLabels = () => ({ today: t("date.today"), yesterday: t("date.yesterday") })

  // Short dates of the columns: "today 16:19", "yesterday 18:40" or "12/04/26 16:19".
  const columnDate = (session: SessionLike, field: "created" | "updated"): string =>
    formatColumnDate(session.time?.[field], Date.now(), dateLabels(), localeOf(ctx))

  // In the tab, the two dates of the row in the short format: time only today,
  // "yesterday 18:40", "12/04 16:19" in the current year and "12/04/25 16:19" otherwise.
  const panelDate = (session: SessionLike, field: "created" | "updated"): string =>
    formatPanelDate(session.time?.[field], Date.now(), dateLabels(), localeOf(ctx), {
      withTime: true,
    })

  const columnDateTooltip = (session: SessionLike, field: "created" | "updated"): string | undefined => {
    const full = formatFullDateTime(session.time?.[field], localeOf(ctx))
    if (!full) return undefined
    const key = field === "created" ? "row.createdAt" : "row.updatedAt"
    return t(key).replace("{date}", full)
  }

  // Tooltip of the tab date block: the full date of each field, with a label.
  const panelDatesTooltip = (session: SessionLike): string =>
    [columnDateTooltip(session, "created"), columnDateTooltip(session, "updated")]
      .filter(Boolean)
      .join(" · ")

  // The folder leaves the row (the project is already in the section header) but
  // stays in the title tooltip and in the search. In the tab, the tooltip also
  // carries the creation date.
  const titleTooltip = (session: SessionLike): string => {
    const title = session.title || t("untitled")
    const folder = projectLabel(session)
    const base = folder && folder !== "—" ? `${title} · ${folder}` : title
    const created = narrow() ? columnDateTooltip(session, "created") : undefined
    return created ? `${base} · ${created}` : base
  }

  const columnLabel = (field: SortField): string => {
    switch (field) {
      case "title":
        return t("columns.title")
      case "created":
        return t("columns.created")
      default:
        return t("columns.updated")
    }
  }

  const columnTooltip = (field: SortField): string => {
    const label = columnLabel(field)
    if (sort() !== field) return t("columns.sort").replace("{column}", label)
    return t("columns.sortActive")
      .replace("{column}", label)
      .replace("{direction}", directionWord())
  }

  const sortHeader = (field: SortField, cls: string) => (
    <button
      type="button"
      class={`osg-col-head ${cls}`}
      title={columnTooltip(field)}
      aria-label={columnTooltip(field)}
      onClick={() => store.set(clickSortHeader(state(), field))}
    >
      <span>{columnLabel(field)}</span>
      <Show when={sort() === field}>
        <span class="osg-sort-mark" aria-hidden="true">
          {direction() === "asc" ? "↑" : "↓"}
        </span>
      </Show>
    </button>
  )

  const sortOptions = () => [
    { value: "updated", label: narrow() ? t("sort.short.updated") : t("sort.updated") },
    { value: "created", label: narrow() ? t("sort.short.created") : t("sort.created") },
    { value: "title", label: narrow() ? t("sort.short.title") : t("sort.title") },
  ]

  const directionWord = () => t(direction() === "asc" ? "sort.asc" : "sort.desc")

  const serverId = (): string | undefined => {
    for (const id of ctx.servers.list()) {
      const ref = ctx.servers.get(id)
      if (ref?.builtin) return id
    }
    return undefined
  }

  const client = () => {
    const id = serverId()
    return id ? ctx.servers.get(id)?.client : undefined
  }

  const toastError = (detail?: string) => {
    ctx.toast.show({
      variant: "error",
      title: t("writeFailed"),
      description: detail,
    })
  }

  const toastOk = (title: string) => {
    ctx.toast.show({ variant: "success", title })
  }

  /**
   * Reads the list from the server. `quiet` is the background refresh (side tab):
   * it does not clear the current list nor flash "Loading" when the read fails.
   */
  const load = async (quiet = false) => {
    const token = ++loadToken
    if (quiet) setRefreshing(true)
    else {
      setLoading(true)
      setError(undefined)
    }
    try {
      const api = client()
      if (!api) throw new Error(t("noServer"))
      const [response, projectResponse] = await Promise.all([
        api.session.list({
          limit: 200,
          order: "desc",
          parentID: null,
          archived: false,
        }),
        api.project.list({ archived: false }).catch(() => [] as ProjectLike[]),
      ])
      if (token !== loadToken) return
      setProjectList(projectResponse ?? [])
      setSessions((response.data ?? []).filter((session: SessionLike) => !session.parentID))
      setError(undefined)
    } catch (cause) {
      if (token !== loadToken) return
      if (!quiet || sessions().length === 0) {
        setError(cause instanceof Error ? cause.message : String(cause))
      }
    } finally {
      if (token === loadToken) {
        lastLoadedAt = Date.now()
        setLoading(false)
        setRefreshing(false)
      }
    }
  }

  /**
   * Light refresh decided by the pure logic: only in the tab, while visible, with
   * no read in progress and outside the grace period. The interval uses 15 s;
   * focus/return use 5 s.
   */
  const refreshStale = (minGap: number) => {
    if (!narrow()) return
    const visible = props.visible?.() ?? true
    if (
      shouldRefreshPanel({
        visible,
        loading: loading() || refreshing(),
        now: Date.now(),
        lastLoadedAt,
        minGap,
      })
    ) {
      void load(true)
    }
  }

  onMount(() => {
    void load()
    if (!narrow()) return
    // The host does not expose session events: besides the periodic refresh, the
    // tab reloads on focus and when it becomes visible again.
    const timer = window.setInterval(() => refreshStale(PANEL_REFRESH_INTERVAL), PANEL_REFRESH_INTERVAL)
    onCleanup(() => window.clearInterval(timer))
    const onFocus = () => refreshStale(PANEL_FOCUS_REFRESH_GAP)
    window.addEventListener("focus", onFocus)
    onCleanup(() => window.removeEventListener("focus", onFocus))
  })

  // The dialog and the tab reload when either one writes to the server.
  let seenRevision = organizerRevision()
  createEffect(() => {
    const revision = organizerRevision()
    if (revision === seenRevision) return
    seenRevision = revision
    void load(true)
  })

  // The app keeps the open sessions in `server.data` reactively; when title,
  // date, group, tags or archived state change there, the tab updates itself.
  let seenSessionSignature: string | undefined
  createEffect(() => {
    const list = props.session?.server.data.session.list()
    if (!list) return
    const signature = sessionListSignature(list as unknown as SessionLike[], legacy())
    if (seenSessionSignature === undefined) {
      seenSessionSignature = signature
      return
    }
    if (signature === seenSessionSignature) return
    seenSessionSignature = signature
    void load(true)
  })

  // Showing the tab again (reopening the side panel) also refreshes.
  let wasVisible = props.visible?.() ?? true
  createEffect(() => {
    const visible = props.visible?.() ?? true
    if (visible && !wasVisible) refreshStale(PANEL_FOCUS_REFRESH_GAP)
    wasVisible = visible
  })

  const projects = createMemo(() =>
    buildProjects(sessions(), state(), query(), {
      unknownProjectLabel: t("project.unknown"),
      ungroupedLabel: ungroupedLabel(),
      legacy: legacy(),
    }),
  )

  // The same color the tabs use: the app's project.icon.color (token), by projectID and by root folder.
  const avatarVariants = createMemo(() => {
    const map = new Map<string, ProjectAvatarVariant>()
    for (const project of projectList()) {
      const variant = projectAvatarVariant(project.icon?.color)
      if (project.id) map.set(`project:${project.id}`, variant)
      if (project.worktree) {
        map.set(projectKeyOf({ id: project.id ?? project.worktree, location: { directory: project.worktree } }), variant)
      }
    }
    return map
  })

  const avatarVariantOf = (project: ProjectSection): ProjectAvatarVariant =>
    project.key === UNKNOWN_PROJECT_KEY ? "gray" : (avatarVariants().get(project.key) ?? "gray")

  const knownNames = (session: SessionLike): string[] =>
    knownGroups(state(), sessions(), projectKeyOf(session), legacy())

  const writeGroup = async (session: SessionLike, group: string): Promise<Record<string, unknown>> => {
    const api = client()
    if (!api) throw new Error(t("noServer"))
    const metadata = withGroup(session.metadata, group)
    await api.session.update({ sessionID: session.id, metadata })
    return metadata
  }

  const applyLocal = (ids: string[], group: string) => {
    const target = new Set(ids)
    setSessions((list) =>
      list.map((session) =>
        target.has(session.id) ? { ...session, metadata: withGroup(session.metadata, group) } : session,
      ),
    )
  }

  const tagSuggestions = (session: SessionLike): string[] => {
    const own = new Set(tagsOf(session, legacy()).map(normalizeTag))
    return knownTags(sessions(), projectKeyOf(session), legacy()).filter(
      (tag) => !own.has(normalizeTag(tag)),
    )
  }

  // Chips: at most three per line; the rest becomes "+N" with all of them in the tooltip.
  const TAGS_VISIBLE = 3
  const visibleTags = (session: SessionLike): string[] => tagsOf(session, legacy()).slice(0, TAGS_VISIBLE)
  const hiddenTags = (session: SessionLike): string[] => tagsOf(session, legacy()).slice(TAGS_VISIBLE)

  const editTags = async (session: SessionLike) => {
    try {
      const api = client()
      if (!api) throw new Error(t("noServer"))
      // Reads the metadata from the server again to avoid overwriting another client's changes.
      const info: any = await api.session.get({ sessionID: session.id })
      const fresh: SessionLike = {
        ...session,
        title: typeof info?.title === "string" ? info.title : session.title,
        metadata: info?.metadata as Record<string, unknown> | undefined,
      }
      const current = tagsOf(fresh, legacy())
      const picked = await promptTags(ctx, current, tagSuggestions(fresh))
      if (picked === undefined) return
      // Final list equal to the current one: closes without writing and without a success toast.
      if (!tagsChanged(current, picked)) return
      const result = await persistTags(api, session.id, fresh.metadata, picked, legacy())
      // The local list now reflects what the server returned (chips and search).
      const metadata = result.metadata ?? withTags(fresh.metadata, result.saved)
      setSessions((list) =>
        list.map((item) => (item.id === session.id ? { ...item, metadata } : item)),
      )
      bumpOrganizerRevision()
      if (!result.ok) {
        toastError(t("tags.notSaved"))
        return
      }
      toastOk(t("tags.saved"))
    } catch (cause) {
      toastError(cause instanceof Error ? cause.message : String(cause))
    }
  }

  const openSession = (session: SessionLike) => {
    const server = serverId()
    if (!server) return
    ctx.tabs.open({ server, id: session.id }, { focus: true })
    // In the side tab the session opens and the tab stays open; in the dialog it closes.
    props.onClose?.()
  }

  // Session in focus in the app: highlights the row only in the tab (the dialog keeps its look).
  const currentSessionId = (): string | undefined => props.session?.id ?? ctx.sessions.current()?.id

  const moveTo = async (session: SessionLike, group: string) => {
    try {
      const metadata = await writeGroup(session, group)
      setSessions((list) => list.map((item) => (item.id === session.id ? { ...item, metadata } : item)))
      bumpOrganizerRevision()
      toastOk(group ? t("movedTo").replace("{group}", group) : t("movedToNone"))
    } catch (cause) {
      toastError(cause instanceof Error ? cause.message : String(cause))
    }
  }

  const chooseGroup = async (session: SessionLike) => {
    const projectKey = projectKeyOf(session)
    const names = knownNames(session)
    const options = [
      ...names.map((name) => ({ title: name, value: name, group: t("move.groups") })),
      { title: ungroupedLabel(), value: "", group: t("move.other") },
      { title: t("move.new"), value: "__new__", group: t("move.other") },
    ]
    const picked = await ctx.dialogs.select({
      title: t("move.title"),
      placeholder: t("move.placeholder"),
      options,
      current: groupOf(session, legacy()),
    })
    if (picked === undefined) return
    if (picked === "__new__") {
      const created = await createGroup(projectKey, false)
      if (!created) return
      await moveTo(session, created)
      return
    }
    await moveTo(session, picked)
  }

  // Same form as "New group": creates the group already with color and description.
  const createGroup = async (projectKey: string, notify = true): Promise<string | undefined> => {
    let draft: GroupEdit | undefined
    try {
      draft = await promptGroup(ctx, {
        mode: "create",
        projectKey,
        sessions: sessions(),
        state,
      })
    } catch (cause) {
      toastError(cause instanceof Error ? cause.message : String(cause))
      return undefined
    }
    if (!draft) return undefined
    const name = cleanGroupName(draft.name)
    if (!name) return undefined
    try {
      let next = addGroup(state(), projectKey, name)
      next = setGroupColor(next, projectKey, name, draft.color)
      next = setGroupDescription(next, projectKey, name, draft.description)
      if (next !== state()) store.set(next)
      if (notify) toastOk(t("group.created"))
    } catch (cause) {
      toastError(cause instanceof Error ? cause.message : String(cause))
      return undefined
    }
    return name
  }

  // Sessions of the group in the project, even the ones the search hid at the moment.
  const groupSessions = (bucket: GroupBucket): SessionLike[] =>
    sessions().filter(
      (session) =>
        projectKeyOf(session) === bucket.projectKey &&
        normalize(groupOf(session, legacy())) === normalize(bucket.key),
    )

  // Same form as "New group", in edit mode: renames (rewriting the metadata of the
  // project sessions) and applies color and description.
  const editGroup = async (bucket: GroupBucket) => {
    let draft: GroupEdit | undefined
    try {
      draft = await promptGroup(ctx, {
        mode: "edit",
        projectKey: bucket.projectKey,
        sessions: sessions(),
        state,
        current: bucket,
      })
    } catch (cause) {
      toastError(cause instanceof Error ? cause.message : String(cause))
      return
    }
    if (!draft) return
    const name = cleanGroupName(draft.name)
    if (!name) return

    const renamed = normalize(name) !== normalize(bucket.label)
    const colorChanged = (draft.color ?? undefined) !== bucket.color
    const descriptionChanged = (draft.description ?? "") !== (bucket.description ?? "")
    if (!renamed && !colorChanged && !descriptionChanged) return

    try {
      if (renamed) {
        const targets = groupSessions(bucket)
        const api = client()
        if (!api) throw new Error(t("noServer"))
        // Reads each session again before writing, to avoid overwriting other fields from another client.
        await Promise.all(
          targets.map(async (session) => {
            const info: any = await api.session.get({ sessionID: session.id })
            const metadata = withGroup(info?.metadata as Record<string, unknown> | undefined, name)
            await api.session.update({ sessionID: session.id, metadata })
          }),
        )
        applyLocal(
          targets.map((session) => session.id),
          name,
        )
      }
      store.set(
        applyGroupEdit(state(), bucket.projectKey, bucket.key, {
          name,
          color: draft.color,
          description: draft.description,
        }),
      )
      if (renamed) bumpOrganizerRevision()
      toastOk(t("group.updated"))
    } catch (cause) {
      toastError(cause instanceof Error ? cause.message : String(cause))
    }
  }

  const deleteGroupPrompt = async (bucket: GroupBucket) => {
    const targets = groupSessions(bucket)
    const ok = await ctx.dialogs.confirm({
      title: t("group.delete"),
      description: t("group.delete.description")
        .replace("{name}", bucket.label)
        .replace("{count}", String(targets.length)),
      confirm: t("group.delete.confirm"),
      danger: true,
    })
    if (!ok) return
    try {
      await Promise.all(targets.map((session) => writeGroup(session, "")))
      store.set(removeGroup(state(), bucket.projectKey, bucket.key))
      applyLocal(
        targets.map((session) => session.id),
        "",
      )
      bumpOrganizerRevision()
      toastOk(t("group.deleted"))
    } catch (cause) {
      toastError(cause instanceof Error ? cause.message : String(cause))
    }
  }

  const renameSessionPrompt = async (session: SessionLike) => {
    const value = await ctx.dialogs.prompt({
      title: t("row.rename"),
      description: t("row.rename.description"),
      value: session.title ?? "",
    })
    const title = (value ?? "").trim()
    if (!title || title === session.title) return
    try {
      const api = client()
      if (!api) throw new Error(t("noServer"))
      await api.session.update({ sessionID: session.id, title })
      setSessions((list) => list.map((item) => (item.id === session.id ? { ...item, title } : item)))
      bumpOrganizerRevision()
      toastOk(t("row.renamed"))
    } catch (cause) {
      toastError(cause instanceof Error ? cause.message : String(cause))
    }
  }

  const archiveSession = async (session: SessionLike) => {
    try {
      const api = client()
      if (!api) throw new Error(t("noServer"))
      await api.session.update({ sessionID: session.id, archived: true })
      setSessions((list) => list.filter((item) => item.id !== session.id))
      bumpOrganizerRevision()
      toastOk(t("row.archived"))
    } catch (cause) {
      toastError(cause instanceof Error ? cause.message : String(cause))
    }
  }

  const toggle = (bucket: GroupBucket) => {
    store.set(toggleCollapsed(state(), bucket.projectKey, bucket.key || UNGROUPED_LABEL))
  }

  const toggleProject = (projectKey: string) => {
    store.set(toggleProjectCollapsed(state(), projectKey))
  }

  const rowMenu = (session: SessionLike) => [
    { label: t("row.open"), onSelect: () => openSession(session) },
    { label: t("row.move"), onSelect: () => void chooseGroup(session) },
    { label: t("row.tags"), onSelect: () => void editTags(session) },
    { label: t("row.rename"), onSelect: () => void renameSessionPrompt(session) },
    { type: "separator" as const },
    { label: t("row.archive"), onSelect: () => void archiveSession(session) },
  ]

  const groupActions = (bucket: GroupBucket) => {
    const label = t("group.edit")
    return (
      <div class="osg-group-actions">
        <ui.Tooltip value={label}>
          <ui.IconButton
            icon="pencil-line"
            size="small"
            label={label}
            class="osg-group-action"
            onClick={() => void editGroup(bucket)}
          />
        </ui.Tooltip>
        <ui.Tooltip value={t("group.delete")}>
          <ui.IconButton
            icon="trash"
            size="small"
            label={t("group.delete")}
            class="osg-group-action osg-group-action-danger"
            onClick={() => void deleteGroupPrompt(bucket)}
          />
        </ui.Tooltip>
      </div>
    )
  }

  const body = () => (
      <div class={narrow() ? "osg-root osg-panel" : "osg-root"}>
        <div class={narrow() ? "osg-controls osg-panel-controls" : "osg-controls"}>
          <ui.TextInput
            class={narrow() ? "osg-search osg-panel-search" : "osg-search"}
            label={t("search.label")}
            placeholder={narrow() ? t("search.placeholder.panel") : t("search.placeholder")}
            type="search"
            value={query()}
            onInput={setQuery}
            autofocus
          />
          <Show when={narrow()}>
            <ui.Tooltip value={t("refresh")}>
              <ui.IconButton
                class="osg-refresh"
                icon="refresh"
                size="small"
                label={t("refresh")}
                busy={refreshing()}
                onClick={() => void load(true)}
              />
            </ui.Tooltip>
          </Show>
          <ui.Select
            class="osg-sort"
            label={t("sort.label")}
            value={sort()}
            options={sortOptions()}
            onChange={(value: string) => store.set(setSortField(state(), value as SortField))}
          />
          <ui.Tooltip value={t("sort.tooltip").replace("{direction}", directionWord())}>
            <ui.Button
              class="osg-sort-dir"
              variant="ghost"
              size="small"
              onClick={() => store.set(toggleSortDirection(state()))}
            >
              {narrow()
                ? direction() === "asc"
                  ? "↑"
                  : "↓"
                : direction() === "asc"
                  ? "↑ ASC"
                  : "↓ DESC"}
            </ui.Button>
          </ui.Tooltip>
        </div>

        <Show when={error()}>
          {(message) => (
            <div class="osg-note">
              {t("error")} {message()}{" "}
              <ui.Button variant="ghost" size="small" onClick={() => void load()}>
                {t("retry")}
              </ui.Button>
            </div>
          )}
        </Show>

        <Show when={loading()}>
          <div class="osg-note">
            <ui.Loader size="small" /> {t("loading")}
          </div>
        </Show>

        <Show when={!loading() && !error()}>
          <Show
            when={projects().length > 0}
            fallback={<div class="osg-empty">{query() ? t("noResults") : t("empty")}</div>}
          >
            <div class="osg-list">
              <Show when={!narrow()}>
                <div class="osg-columns">
                  {sortHeader("title", "osg-head-title")}
                  {sortHeader("created", "osg-col-created osg-head-created")}
                  {sortHeader("updated", "osg-col-updated osg-head-updated")}
                  <span class="osg-head-menu" aria-hidden="true" />
                </div>
              </Show>
              <For each={projects()}>
                {(project) => (
                  <div class="osg-project">
                    <div class="osg-project-head">
                      <button class="osg-project-toggle" onClick={() => toggleProject(project.key)}>
                        <span class="osg-caret">{project.collapsed ? "▸" : "▾"}</span>
                        <span class="osg-avatar" data-variant={avatarVariantOf(project)} aria-hidden="true">
                          {projectInitial(project.label)}
                        </span>
                        <span class="osg-project-name" title={project.label}>
                          {project.label}
                        </span>
                        <span
                          class="osg-count"
                          title={t("project.sessions").replace("{count}", String(project.count))}
                        >
                          {project.count}
                        </span>
                      </button>
                      <div class="osg-project-actions">
                        <ui.Tooltip value={t("project.newGroup")}>
                          <ui.IconButton
                            icon="plus"
                            size="small"
                            label={t("project.newGroup")}
                            onClick={() => void createGroup(project.key)}
                          />
                        </ui.Tooltip>
                        <ui.Tooltip
                          value={
                            tagsHiddenOf(state(), project.key)
                              ? t("project.tags.show")
                              : t("project.tags.hide")
                          }
                        >
                          <ui.IconButton
                            icon="check"
                            size="small"
                            label={
                              tagsHiddenOf(state(), project.key)
                                ? t("project.tags.show")
                                : t("project.tags.hide")
                            }
                            class="osg-project-tags"
                            pressed={!tagsHiddenOf(state(), project.key)}
                            onClick={() => store.set(toggleTagsHidden(state(), project.key))}
                          />
                        </ui.Tooltip>
                      </div>
                    </div>
                    <Show when={!project.collapsed}>
                      <div class="osg-project-body">
                        <For each={project.groups}>
                          {(bucket) => (
                            <div class="osg-group">
                              <div class="osg-group-head">
                                <button class="osg-group-toggle" onClick={() => toggle(bucket)}>
                                  <span class="osg-caret">{bucket.collapsed ? "▸" : "▾"}</span>
                                  <Show when={bucket.color}>
                                    {(color) => (
                                      <span
                                        class="osg-group-color"
                                        data-variant={color()}
                                        aria-hidden="true"
                                      />
                                    )}
                                  </Show>
                                  <span class="osg-group-name">{bucket.label}</span>
                                </button>
                                <Show when={bucket.description}>
                                  {(description) => (
                                    <ui.Tooltip
                                      value={
                                        <span class="osg-tooltip-text">{description()}</span>
                                      }
                                    >
                                      <span
                                        class="osg-desc"
                                        role="img"
                                        tabindex="0"
                                        title={description()}
                                        aria-label={`${t("group.description.aria")}: ${description()}`}
                                      >
                                        !
                                      </span>
                                    </ui.Tooltip>
                                  )}
                                </Show>
                                <span class="osg-count" data-variant={bucket.color}>
                                  {bucket.sessions.length}
                                </span>
                                <span class="osg-spacer" aria-hidden="true" />
                                <Show when={bucket.key}>{groupActions(bucket)}</Show>
                              </div>
                              <Show when={!bucket.collapsed}>
                                <For each={bucket.sessions}>
                                  {(session) => (
                                    <div
                                      class={
                                        narrow() && currentSessionId() === session.id
                                          ? "osg-row osg-row-current"
                                          : "osg-row"
                                      }
                                    >
                                      <div class="osg-row-main">
                                        <button
                                          class="osg-open"
                                          title={titleTooltip(session)}
                                          onClick={() => openSession(session)}
                                        >
                                          <span class="osg-title">{session.title || t("untitled")}</span>
                                        </button>
                                        <Show
                                          when={narrow()}
                                          fallback={
                                            <>
                                              <span
                                                class="osg-date osg-row-created osg-col-created"
                                                title={columnDateTooltip(session, "created")}
                                              >
                                                {columnDate(session, "created")}
                                              </span>
                                              <span
                                                class="osg-date osg-row-updated osg-col-updated"
                                                title={columnDateTooltip(session, "updated")}
                                              >
                                                {columnDate(session, "updated")}
                                              </span>
                                            </>
                                          }
                                        >
                                          <div
                                            class="osg-dates"
                                            data-sort={sort()}
                                            role="group"
                                            aria-label={t("row.datesAria")}
                                            title={panelDatesTooltip(session)}
                                          >
                                            <span class="osg-dates-line" data-field="created">
                                              <span class="osg-dates-label">{t("row.created")}</span>
                                              <span class="osg-dates-value">
                                                {panelDate(session, "created")}
                                              </span>
                                            </span>
                                            <span class="osg-dates-line" data-field="updated">
                                              <span class="osg-dates-label">{t("row.updated")}</span>
                                              <span class="osg-dates-value">
                                                {panelDate(session, "updated")}
                                              </span>
                                            </span>
                                          </div>
                                        </Show>
                                        <div class="osg-row-menu">
                                          <ui.Menu label="⋯" trigger="button" items={rowMenu(session)} />
                                        </div>
                                      </div>
                                      <Show
                                        when={
                                          !tagsHiddenOf(state(), project.key) &&
                                          tagsOf(session, legacy()).length > 0
                                        }
                                      >
                                        <div class="osg-tags osg-row-tags">
                                          <For each={visibleTags(session)}>
                                            {(tag) => (
                                              <button
                                                type="button"
                                                class="osg-tag"
                                                data-variant={tagColorVariant(tag)}
                                                title={t("tags.filter").replace("{tag}", tag)}
                                                onClick={() => setQuery(tagQuery(tag))}
                                              >
                                                <span class="osg-tag-hash">#</span>
                                                {tag}
                                              </button>
                                            )}
                                          </For>
                                          <Show when={hiddenTags(session).length > 0}>
                                            <ui.Tooltip
                                              value={
                                                <span class="osg-tooltip-text">
                                                  {hiddenTags(session).join("\n")}
                                                </span>
                                              }
                                            >
                                              <span class="osg-tag osg-tag-more" tabindex="0">
                                                +{hiddenTags(session).length}
                                              </span>
                                            </ui.Tooltip>
                                          </Show>
                                        </div>
                                      </Show>
                                    </div>
                                  )}
                                </For>
                              </Show>
                            </div>
                          )}
                        </For>
                      </div>
                    </Show>
                  </div>
                )}
              </For>
            </div>
          </Show>
        </Show>
      </div>
  )

  if (narrow()) return body()

  return (
    <ui.Dialog
      title={t("title")}
      description={t("description")}
      size="x-large"
      footer={
        <div class="osg-footer">
          <div class="osg-footer-right">
            <ui.Button variant="contrast" onClick={props.onClose}>
              {t("close")}
            </ui.Button>
          </div>
        </div>
      }
    >
      {body()}
    </ui.Dialog>
  )
}

/** “Organize sessions” dialog; uses the same OrganizerView in dialog mode. */
export function Organizer(props: Props) {
  return <OrganizerView ctx={props.ctx} layout="dialog" onClose={props.onClose} />
}
