// Window half of opencode-session-groups for the plugin.toml GUI format (OpenCode Desktop 2.6+).
// Bundled by esbuild into gui/init.js (CommonJS, no imports at run time).
import {
  MAX_GROUP_DESCRIPTION,
  MAX_TAGS,
  MAX_TAG_LENGTH,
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
  defaultGroupsOf,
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
  normalizeDirectory,
  normalizeTag,
  normalizeTags,
  projectAvatarVariant,
  projectInitial,
  projectKeyOf,
  removeGroup,
  setGroupColor,
  setGroupDescription,
  setSortField,
  slashCommandName,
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
  type OrganizerState,
  type ProjectAvatarVariant,
  type ProjectLike,
  type SessionLike,
  type SortField,
} from "../logic"
import { en, pt } from "../i18n"
import { ORGANIZER_INITIAL, projectAvatarMap, sessionsOf, tagTone, tokenOf } from "./helpers"

declare const require: any
declare const module: any

const plugin = require("@opencode/plugin")
const ui = require("@opencode/ui")

const tables: Record<string, Record<string, string>> = { "pt-br": pt, pt, en }

const PANEL_ID = "groups"
const DIALOG_ID = "organizer"
const FORM_ID = "organizer-form"
const SESSIONS_PATH = "/api/session?limit=200&order=desc&parentID=null&archived=false"
const PROJECTS_PATH = "/api/project?archived=false"
const TAGS_VISIBLE = 3
const EVENT_THROTTLE_MS = 5000

type Screen =
  | { kind: "list" }
  | { kind: "group"; mode: "create" | "edit"; projectKey: string; current?: GroupBucket }
  | { kind: "tags"; sessionId: string; metadata?: Record<string, unknown>; current: string[]; suggestions: string[] }

module.exports = plugin.defineWindow((ctx: any) => {
  const Store = ctx.GetService("Store")
  const Server = ctx.GetService("Server")
  const Dialog = ctx.GetService("Dialog")
  const Toast = ctx.GetService("Toast")
  const Tabs = ctx.GetService("Tabs")
  const Layout = ctx.GetService("Layout")
  const Menu = ctx.GetService("Menu")
  const Sessions = ctx.GetService("Sessions")
  const I18n = ctx.GetService("I18n")

  const store = Store.Value("groups", ORGANIZER_INITIAL as OrganizerState)
  const ticker = ctx.CreateSignal()
  const queryEd = ctx.CreateEditor("")
  const nameEd = ctx.CreateEditor("")
  const descEd = ctx.CreateEditor("")
  const tagEd = ctx.CreateEditor("")

  let reloadN = 0
  let lastEventReload = 0
  let screen: Screen = { kind: "list" }
  let formColor: ProjectAvatarVariant | undefined
  let formTouched = false
  let tagList: string[] = []
  let tagNotice = ""
  let pending: ((value: any) => void) | undefined
  let dialogOpen = false
  let reopen = false
  const overlay = new Map<string, Record<string, unknown>>()

  const options = (): Record<string, unknown> => (ctx.options as Record<string, unknown> | undefined) ?? {}
  const legacy = () => legacyKeysOf(options())
  const state = (): OrganizerState => store.Get() ?? (ORGANIZER_INITIAL as OrganizerState)
  const bump = () => ticker.Fire()

  const localeTag = (): string => {
    try {
      return String(I18n.Locale()?.tag || "en")
    } catch {
      return "en"
    }
  }
  const tf = (key: string, args?: Record<string, string | number>): string => {
    const tag = localeTag().toLowerCase()
    const table = tables[tag] ?? tables[tag.split("-")[0]] ?? en
    let text = table[key] ?? en[key] ?? key
    for (const name of Object.keys(args ?? {})) text = text.split(`{${name}}`).join(String(args![name]))
    return text
  }
  const t = (key: string, args?: Record<string, string | number>) => tf(`organizer.${key}`, args)

  // ---- Data ---------------------------------------------------------------
  const applyOverlay = (list: SessionLike[]): SessionLike[] =>
    list.map((session) => {
      const local = overlay.get(session.id)
      if (!local) return session
      if (JSON.stringify(session.metadata ?? {}) === JSON.stringify(local)) {
        overlay.delete(session.id)
        return session
      }
      return { ...session, metadata: local }
    })

  const read = () => {
    const s = Server.Resource(SESSIONS_PATH, reloadN)
    const p = Server.Resource(PROJECTS_PATH, reloadN)
    const ready = s.status === "ready"
    return {
      status: s.status as string,
      error: s.error as string | undefined,
      generation: `${Number(s.generation) || 0}.${Number(p.generation) || 0}`,
      sessions: ready ? applyOverlay(sessionsOf(s.json)) : ([] as SessionLike[]),
      projects: (p.status === "ready" && Array.isArray(p.json) ? p.json : []) as any[],
    }
  }

  const reload = () => {
    reloadN += 1
    Server.Invalidate("/api/session")
    Server.Invalidate("/api/project")
    bump()
  }

  try {
    Server.OnEvent("session.").Connect(() => {
      const now = Date.now()
      if (now - lastEventReload < EVENT_THROTTLE_MS) return
      lastEventReload = now
      reload()
    })
  } catch {}

  const request = async (method: string, path: string, body?: any) => {
    const response = await Server.RequestAsync(method, path, body)
    if (!response.ok) throw new Error(response.error || response.text || `HTTP ${response.status}`)
    return response.json
  }
  const getSession = (id: string) => request("GET", `/api/session/${Server.EncodeUri(id)}`)
  const patchSession = (id: string, body: any) => request("PATCH", `/api/session/${Server.EncodeUri(id)}`, body)

  const toastOk = (title: string) => Toast.Success(title)
  const toastError = (cause: unknown, title?: string) =>
    Toast.Error(title ?? t("writeFailed"), cause instanceof Error ? cause.message : String(cause))

  const metaOf = (id: string): Record<string, unknown> | undefined =>
    overlay.get(id) ?? read().sessions.find((item) => item.id === id)?.metadata

  const writeGroup = async (id: string, group: string) => {
    const metadata = withGroup(metaOf(id), group)
    await patchSession(id, { metadata })
    overlay.set(id, metadata)
  }

  async function persistTags(id: string, tags: readonly string[]) {
    const metadata = withTags(metaOf(id), normalizeTags(tags))
    await patchSession(id, { metadata })
    overlay.set(id, metadata)
  }

  // ---- Screens ------------------------------------------------------------
  const show = (next: Screen, _fromCommand?: boolean) => {
    screen = next
    reopen = dialogOpen
    Dialog.Open(FORM_ID, {})
    bump()
  }
  const finish = (value?: any, dismissed = false) => {
    const resolve = pending
    pending = undefined
    screen = { kind: "list" }
    if (!dismissed) Dialog.Close()
    if (reopen) {
      reopen = false
      setTimeout(() => Dialog.Open(DIALOG_ID, {}), 50)
    }
    bump()
    if (resolve) resolve(value)
  }

  const askGroup = (
    mode: "create" | "edit",
    projectKey: string,
    current: GroupBucket | undefined,
    fromCommand: boolean,
  ): Promise<GroupEdit | undefined> =>
    new Promise((resolve) => {
      nameEd.SetText(current?.label ?? "")
      descEd.SetText(current?.description ?? "")
      formColor = current?.color
      formTouched = false
      pending = resolve
      show({ kind: "group", mode, projectKey, current }, fromCommand)
      nameEd.Focus()
    })

  const askTags = (
    sessionId: string,
    metadata: Record<string, unknown> | undefined,
    current: string[],
    suggestions: string[],
    fromCommand: boolean,
  ): Promise<string[] | undefined> =>
    new Promise((resolve) => {
      tagList = [...current]
      tagNotice = ""
      tagEd.SetText("")
      pending = resolve
      show({ kind: "tags", sessionId, metadata, current, suggestions }, fromCommand)
      tagEd.Focus()
    })

  // ---- Actions ------------------------------------------------------------
  const ungrouped = () => t("ungrouped")

  async function createGroup(projectKey: string, notify: boolean, fromCommand: boolean): Promise<string | undefined> {
    const draft = await askGroup("create", projectKey, undefined, fromCommand)
    if (!draft) return undefined
    const name = cleanGroupName(draft.name)
    if (!name) return undefined
    let next = addGroup(state(), projectKey, name)
    next = setGroupColor(next, projectKey, name, draft.color)
    next = setGroupDescription(next, projectKey, name, draft.description)
    if (next !== state()) store.Set(next)
    if (notify) toastOk(t("group.created"))
    return name
  }

  async function moveTo(session: SessionLike, group: string) {
    try {
      await writeGroup(session.id, group)
      reload()
      toastOk(group ? t("movedTo", { group }) : t("movedToNone"))
    } catch (cause) {
      toastError(cause)
    }
  }

  async function chooseGroup(session: SessionLike, fromCommand: boolean) {
    const projectKey = projectKeyOf(session)
    const names = knownGroups(state(), read().sessions, projectKey, legacy())
    const picked: string | null = await Dialog.SelectAsync({
      title: t("move.title"),
      placeholder: t("move.placeholder"),
      value: groupOf(session, legacy()),
      options: [
        ...names.map((name) => ({ value: name, label: name, group: t("move.groups") })),
        { value: "", label: ungrouped(), group: t("move.other") },
        { value: "__new__", label: t("move.new"), group: t("move.other") },
      ],
    })
    if (picked === null || picked === undefined) return
    if (picked === "__new__") {
      const created = await createGroup(projectKey, false, fromCommand)
      if (created) await moveTo(session, created)
      return
    }
    await moveTo(session, picked)
  }

  async function editTags(session: SessionLike, fromCommand: boolean) {
    try {
      const base = metaOf(session.id) ?? session.metadata
      const current = tagsOf({ ...session, metadata: base }, legacy())
      const own = new Set(current.map(normalizeTag))
      const suggestions = knownTags(read().sessions, projectKeyOf(session), legacy()).filter((tag) => !own.has(normalizeTag(tag)))
      const picked = await askTags(session.id, base, current, suggestions, fromCommand)
      if (picked === undefined || !tagsChanged(current, picked)) return
      await persistTags(session.id, picked)
      reload()
      toastOk(t("tags.saved"))
    } catch (cause) {
      toastError(cause)
    }
  }

  const groupSessions = (bucket: GroupBucket): SessionLike[] =>
    read().sessions.filter(
      (session) =>
        projectKeyOf(session) === bucket.projectKey && normalize(groupOf(session, legacy())) === normalize(bucket.key),
    )

  async function editGroup(bucket: GroupBucket) {
    const draft = await askGroup("edit", bucket.projectKey, bucket, false)
    if (!draft) return
    const name = cleanGroupName(draft.name)
    if (!name) return
    const renamed = normalize(name) !== normalize(bucket.label)
    const colorChanged = (draft.color ?? undefined) !== bucket.color
    const descriptionChanged = (draft.description ?? "") !== (bucket.description ?? "")
    if (!renamed && !colorChanged && !descriptionChanged) return
    try {
      if (renamed) await Promise.all(groupSessions(bucket).map((session) => writeGroup(session.id, name)))
      store.Set(applyGroupEdit(state(), bucket.projectKey, bucket.key, { name, color: draft.color, description: draft.description }))
      if (renamed) reload()
      toastOk(t("group.updated"))
    } catch (cause) {
      toastError(cause)
    }
  }

  async function deleteGroup(bucket: GroupBucket) {
    const targets = groupSessions(bucket)
    const ok: boolean = await Dialog.ConfirmAsync({
      title: t("group.delete"),
      body: t("group.delete.description", { name: bucket.label, count: targets.length }),
      confirmLabel: t("group.delete.confirm"),
      destructive: true,
    })
    if (!ok) return
    try {
      await Promise.all(targets.map((session) => writeGroup(session.id, "")))
      store.Set(removeGroup(state(), bucket.projectKey, bucket.key))
      reload()
      toastOk(t("group.deleted"))
    } catch (cause) {
      toastError(cause)
    }
  }

  async function renameSession(session: SessionLike) {
    const value: string | null = await Dialog.PromptAsync({
      title: t("row.rename"),
      body: t("row.rename.description"),
      initial: session.title ?? "",
    })
    const title = (value ?? "").trim()
    if (!title || title === session.title) return
    try {
      await patchSession(session.id, { title })
      reload()
      toastOk(t("row.renamed"))
    } catch (cause) {
      toastError(cause)
    }
  }

  async function archiveSession(session: SessionLike) {
    try {
      await patchSession(session.id, { archived: true })
      reload()
      toastOk(t("row.archived"))
    } catch (cause) {
      toastError(cause)
    }
  }

  const openSession = (session: SessionLike, inDialog: boolean) => {
    Tabs.Open({ sessionId: session.id, directory: session.location?.directory ?? session.directory, focus: true })
    if (inDialog) Dialog.Close()
  }

  async function rowMenu(session: SessionLike, fromCommand = false) {
    const picked: string | null = await Menu.OpenAsync({
      anchorKey: `menu:${session.id}`,
      items: [
        { id: "move", title: t("row.move") },
        { id: "tags", title: t("row.tags") },
        { id: "rename", title: t("row.rename") },
        { id: "archive", title: t("row.archive"), danger: true },
      ],
    })
    if (picked === "move") await chooseGroup(session, fromCommand)
    else if (picked === "tags") await editTags(session, fromCommand)
    else if (picked === "rename") await renameSession(session)
    else if (picked === "archive") await archiveSession(session)
  }

  // ---- Views --------------------------------------------------------------
  const note = (text: string, key?: string) => ui.text(text, { key: key ?? `n:${text}`, size: 12 })
  const dot = (variant: ProjectAvatarVariant | undefined, size: number, key: string) =>
    ui.box({ key, w: size, h: size, radius: size / 2, fill: tokenOf(variant) }, [])

  const tagChips = (session: SessionLike) => {
    const tags = tagsOf(session, legacy())
    const chips: any[] = tags.slice(0, TAGS_VISIBLE).map((tag) => {
      const v = tagColorVariant(tag)
      const tone = tokenOf(v, "text-weak")
      return ui.box(
        {
          key: `tag:${session.id}:${tag}`,
          px: 7,
          py: 1,
          radius: 10,
          border: tone,
          help: t("tags.filter", { tag }),
          onPress: () => {
            queryEd.SetText(tagQuery(tag))
            bump()
          },
        },
        [ui.text(`#${tag}`, { size: 10, color: tone })],
      )
    })
    if (tags.length > TAGS_VISIBLE)
      chips.push(ui.badge({ key: `more:${session.id}`, text: `+${tags.length - TAGS_VISIBLE}`, help: tags.map((tag) => `#${tag}`).join(" ") }))
    return chips
  }

  const sessionRow = (session: SessionLike, project: { key: string }, dialog: boolean) => {
    const created = (session.time as any)?.created
    const updated = (session.time as any)?.updated
    const labels = { today: t("date.today"), yesterday: t("date.yesterday") }
    const now = Date.now()
    const tag = localeTag()
    const fmt = (ms?: number) =>
      dialog ? formatColumnDate(ms, now, labels, tag) : formatPanelDate(ms, now, labels, tag, { withTime: true })
    const directory = session.location?.directory ?? (session as any).directory ?? ""
    const rows: any[] = [
      ui.row({ gap: 6, align: "center", w: "full" }, [
        ui.box({ grow: 1, minW: 0 }, [
          ui.box({ key: `open:${session.id}`, py: 3, px: 4, help: `${session.title || t("untitled")}\n${directory}`, onPress: () => openSession(session, dialog) }, [
            ui.text(session.title || t("untitled"), { size: 12, truncate: true }),
          ]),
        ]),
        ui.text(fmt(created), { key: `c:${session.id}`, size: 10, color: "text-weak", noWrap: true, w: dialog ? 92 : undefined, help: t("row.createdAt", { date: formatFullDateTime(created, tag) }) }),
        ui.text(fmt(updated), { key: `u:${session.id}`, size: 10, color: "text-weak", noWrap: true, w: dialog ? 92 : undefined, help: t("row.updatedAt", { date: formatFullDateTime(updated, tag) }) }),
        ui.button({ key: `menu:${session.id}`, text: "⋯", variant: "outline", size: "small", onPress: () => void rowMenu(session) }),
      ]),
    ]
    const chips = tagsHiddenOf(state(), project.key) ? [] : tagChips(session)
    if (chips.length > 0) rows.push(ui.row({ key: `tags:${session.id}`, gap: 4, wrap: true, pl: 10, pb: 2 }, chips))
    return ui.col({ key: `s:${session.id}`, gap: 2, py: 2, w: "full" }, rows)
  }

  const groupBlock = (bucket: GroupBucket, project: { key: string }, dialog: boolean) => {
    const id = `${bucket.projectKey}|${bucket.key}`
    const head: any[] = [
      ui.button({ key: `gt:${id}`, text: bucket.collapsed ? "▸" : "▾", variant: "ghost", size: "small", onPress: () => store.Set(toggleCollapsed(state(), bucket.projectKey, bucket.key || UNGROUPED_LABEL)) }),
    ]
    if (bucket.color) head.push(dot(bucket.color, 8, `gd:${id}`))
    head.push(ui.text(bucket.label, { key: `gn:${id}`, weight: 600, size: 12, truncate: true }))
    head.push(ui.badge({ key: `gc:${id}`, text: String(bucket.sessions.length) }))
    if (bucket.description)
      head.push(ui.box({ key: `gi:${id}`, w: 16, h: 16, radius: 8, fill: "surface-3", center: true, help: bucket.description, onPress: () => {} }, [ui.text("!", { size: 10, weight: 700 })]))
    head.push(ui.spacer({ grow: 1 }))
    if (bucket.key) {
      head.push(ui.iconButton({ key: `ge:${id}`, icon: "pencil-line", label: t("group.edit"), help: t("group.edit"), variant: "ghost", size: "small", onPress: () => void editGroup(bucket) }))
      head.push(ui.iconButton({ key: `gx:${id}`, icon: "trash", label: t("group.delete"), help: t("group.delete"), variant: "ghost", size: "small", onPress: () => void deleteGroup(bucket) }))
    }
    const children: any[] = [ui.row({ key: `gh:${id}`, gap: 4, align: "center" }, head)]
    if (!bucket.collapsed) for (const session of bucket.sessions) children.push(ui.box({ key: `si:${session.id}`, pl: 24, w: "full" }, [sessionRow(session, project, dialog)]))
    return ui.col({ key: `g:${id}`, gap: 2, w: "full" }, children)
  }

  const listView = (dialog: boolean) => {
    const data = read()
    const current = state()
    const query = queryEd.Text()
    const avatars = projectAvatarMap(data.projects as ProjectLike[])
    const field = sortFieldOf(current)
    const direction = sortDirectionOf(current)
    const children: any[] = []

    if (dialog) {
      children.push(ui.text(t("title"), { key: "dtitle", weight: 600, size: 15 }))
      children.push(note(t("description"), "ddesc"))
    }
    children.push(
      ui.row({ gap: 6, align: "center" }, [
        ui.box({ grow: 1, minW: 0 }, [
          ui.field({ key: "search", editor: queryEd, placeholder: t(dialog ? "search.placeholder" : "search.placeholder.panel"), clearable: true }),
        ]),
        ui.select({
          key: "sort",
          value: field,
          options: (["updated", "created", "title"] as SortField[]).map((value) => ({ value, label: t(`sort.${value}`) })),
          onChange: (event: any) => store.Set(setSortField(state(), event.value as SortField)),
        }),
        ui.button({
          key: "dir",
          text: direction === "asc" ? "↑ ASC" : "↓ DESC",
          variant: "ghost",
          size: "small",
          help: t("sort.tooltip", { direction: direction === "asc" ? t("sort.asc") : t("sort.desc") }),
          onPress: () => store.Set(toggleSortDirection(state())),
        }),
        ui.iconButton({ key: "refresh", icon: "refresh", label: t("refresh"), help: t("refresh"), variant: "ghost", size: "small", onPress: reload }),
      ]),
    )

    if (data.status === "error") {
      children.push(note(`${t("error")} ${data.error ?? ""}`, "err"))
      children.push(ui.button({ key: "retry", text: t("retry"), variant: "ghost", size: "small", onPress: reload }))
      return ui.col({ gap: 8, pad: 8 }, children)
    }
    if (data.status !== "ready") {
      children.push(note(t("loading"), "loading"))
      return ui.col({ gap: 8, pad: 8 }, children)
    }

    const projects = buildProjects(data.sessions, current, query, {
      legacy: legacy(),
      ungroupedLabel: ungrouped(),
      unknownProjectLabel: t("project.unknown"),
    })
    if (projects.length === 0) {
      children.push(note(query ? t("noResults") : t("empty"), "empty"))
      return ui.col({ gap: 8, pad: 8 }, children)
    }

    if (dialog) {
      const head = (f: SortField, text: string, props: any) =>
        ui.button({ key: `h:${f}`, text: field === f ? `${text} ${direction === "asc" ? "↑" : "↓"}` : text, variant: "ghost", size: "small", help: t("columns.sort", { column: text }), onPress: () => store.Set(clickSortHeader(state(), f)), ...props })
      children.push(
        ui.row({ gap: 6, align: "center", fill: "surface-1", radius: 4, px: 8, py: 2 }, [
          ui.box({ grow: 1 }, [head("title", t("columns.title").toUpperCase(), {})]),
          ui.box({ w: 92 }, [head("created", t("columns.created").toUpperCase(), {})]),
          ui.box({ w: 92 }, [head("updated", t("columns.updated").toUpperCase(), {})]),
          ui.box({ w: 36 }, []),
        ]),
      )
    }

    const sections: any[] = []
    for (const project of projects) {
      const variant: ProjectAvatarVariant =
        project.key === UNKNOWN_PROJECT_KEY ? "gray" : (avatars.get(project.key) ?? "gray")
      const hidden = tagsHiddenOf(current, project.key)
      const header = ui.row({ key: `ph:${project.key}`, gap: 6, align: "center" }, [
        ui.button({ key: `pt:${project.key}`, text: project.collapsed ? "▸" : "▾", variant: "ghost", size: "small", onPress: () => store.Set(toggleProjectCollapsed(state(), project.key)) }),
        ui.box({ key: `pa:${project.key}`, w: 20, h: 20, radius: 5, fill: tokenOf(variant), center: true }, [ui.text(projectInitial(project.label), { size: 11, weight: 700, color: "avatar-text" })]),
        ui.text(project.label, { key: `pn:${project.key}`, weight: 600, size: 12, truncate: true, help: project.label }),
        ui.badge({ key: `pc:${project.key}`, text: String(project.count), help: t("project.sessions", { count: project.count }) }),
        ui.spacer({ grow: 1 }),
        ui.iconButton({ key: `pg:${project.key}`, icon: "plus", label: t("project.newGroup"), help: t("project.newGroupTitle"), variant: "ghost", size: "small", onPress: () => void createGroup(project.key, true, false) }),
        ui.iconButton({ key: `pk:${project.key}`, icon: "check", label: hidden ? t("project.tags.show") : t("project.tags.hide"), help: hidden ? t("project.tags.show") : t("project.tags.hide"), variant: "ghost", size: "small", pressed: !hidden, onPress: () => store.Set(toggleTagsHidden(state(), project.key)) }),
      ])
      const body: any[] = [header]
      if (!project.collapsed) {
        const inner = project.groups.map((bucket: GroupBucket) => groupBlock(bucket, project, dialog))
        body.push(ui.row({ key: `pb:${project.key}`, gap: 0, align: "stretch", pl: 10, w: "full" }, [ui.box({ w: 1, fill: "border-weak" }, []), ui.col({ grow: 1, gap: 4, pl: 8, minW: 0 }, inner)]))
      }
      sections.push(ui.col({ key: `p:${project.key}`, gap: 4, py: 4 }, body))
    }
    children.push(ui.col(dialog ? { key: "list", gap: 6, scrollY: true, h: 500, w: "full" } : { key: "list", gap: 6, w: "full" }, sections))
    if (dialog) children.push(ui.row({ gap: 8, justify: "end", pt: 8 }, [ui.button({ key: "close", text: t("close"), variant: "contrast", onPress: () => Dialog.Close() })]))
    return ui.col({ gap: 8, pad: 8 }, children)
  }

  const formView = (current: Extract<Screen, { kind: "group" }>) => {
    const editing = current.mode === "edit" && !!current.current
    const name = nameEd.Text()
    const failure = groupNameError(state(), read().sessions, current.projectKey, name, editing ? current.current?.label : undefined, {
      legacy: legacy(),
      reservedLabels: [ungrouped()],
    })
    const message =
      failure === "empty" ? t("group.name.empty") : failure === "reserved" ? t("group.name.reserved", { label: ungrouped() }) : failure === "duplicate" ? t("group.name.duplicate") : ""
    const description = descEd.Text()
    const choices: (ProjectAvatarVariant | undefined)[] = [undefined, ...TAG_COLOR_VARIANTS]
    const save = () => {
      formTouched = true
      if (groupNameError(state(), read().sessions, current.projectKey, nameEd.Text(), editing ? current.current?.label : undefined, { legacy: legacy(), reservedLabels: [ungrouped()] })) {
        bump()
        return
      }
      finish({ name: cleanGroupName(nameEd.Text()), color: formColor, description: cleanGroupDescription(descEd.Text()) })
    }
    return ui.col({ gap: 8, pad: 12 }, [
      ui.text(editing ? t("group.edit.title") : t("newGroup.title"), { weight: 600, size: 14 }),
      note(editing ? t("group.edit.description") : t("newGroup.description")),
      ui.text(t("group.name.label"), { size: 12, weight: 600 }),
      ui.field({ key: "gname", editor: nameEd, placeholder: t("group.name.placeholder"), invalid: formTouched && !!failure, onSubmit: save }),
      formTouched && failure ? ui.text(message, { key: "gerr", size: 12, color: "status-danger" }) : null,
      ui.text(t("group.color.label"), { size: 12, weight: 600 }),
      ui.row({ gap: 6, align: "center", wrap: true }, choices.map((choice) =>
        ui.box({
          key: `col:${choice ?? "none"}`,
          w: 24, h: 24, radius: 12, center: true,
          fill: tokenOf(choice, "surface-2"),
          border: formColor === choice ? "border-focus" : "border-weak",
          borderWidth: formColor === choice ? 2 : 1,
          help: choice ? choice : t("color.none"),
          onPress: () => {
            formColor = choice
            bump()
          },
        }, choice ? [] : [ui.text("∅", { size: 11 })]),
      )),
      ui.text(t("group.description.label"), { size: 12, weight: 600 }),
      ui.field({ key: "gdesc", editor: descEd, multiline: true, placeholder: t("group.description.placeholder") }),
      ui.text(t("group.description.counter", { count: description.length, max: MAX_GROUP_DESCRIPTION }), { size: 11, color: description.length > MAX_GROUP_DESCRIPTION ? "status-danger" : "text-weak" }),
      ui.row({ gap: 8, justify: "end" }, [
        ui.button({ key: "gcancel", text: t("group.cancel"), variant: "ghost", onPress: () => finish(undefined) }),
        ui.button({ key: "gsave", text: t("group.save"), variant: "contrast", disabled: !!failure || description.length > MAX_GROUP_DESCRIPTION, onPress: save }),
      ]),
    ].filter(Boolean))
  }

  const addTag = (value: string) => {
    const candidates = value.split(",").map(cleanTag).filter(Boolean)
    tagEd.SetText("")
    tagEd.Focus()
    if (candidates.length === 0) return
    const before = tagList
    const next = mergePendingTags(before, value)
    tagList = next
    if (next.length === before.length + candidates.length) tagNotice = ""
    else if (next.length >= MAX_TAGS) tagNotice = t("tags.full", { max: MAX_TAGS })
    else tagNotice = t("tags.duplicate")
    bump()
  }

  const tagChip = (key: string, tag: string, onPress: () => void, help?: string, removable = false) => {
    const tone = tokenOf(tagColorVariant(tag), "text-weak")
    return ui.box({ key, px: 8, py: 2, radius: 10, border: tone, help, onPress }, [ui.text(removable ? `#${tag}  ×` : `#${tag}`, { size: 11, color: tone })])
  }

  const tagsView = (current: Extract<Screen, { kind: "tags" }>) => {
    const full = tagList.length >= MAX_TAGS
    const done = () => {
      const next = mergePendingTags(tagList, tagEd.Text())
      tagEd.SetText("")
      finish(next)
    }
    const chips: any[] = tagList.map((tag) =>
      tagChip(`et:${tag}`, tag, () => {
        tagList = tagList.filter((item) => normalizeTag(item) !== normalizeTag(tag))
        bump()
      }, t("tags.remove", { tag }), true),
    )
    const suggestions = current.suggestions.filter((tag) => !tagList.some((item) => normalizeTag(item) === normalizeTag(tag)))
    return ui.col({ gap: 10, pad: 16 }, [
      ui.text(t("tags.title"), { weight: 600, size: 15 }),
      note(t("tags.description", { max: MAX_TAGS })),
      ui.box({ key: "tagbox", border: "border-weak", radius: 8, px: 10, py: 8, minH: 40, w: "full" }, [
        ui.row({ gap: 6, wrap: true, align: "center" }, chips.length > 0 ? chips : [note(t("tags.empty"), "noTags")]),
      ]),
      ui.box({ w: 260 }, [
        ui.field({ key: "tagin", editor: tagEd, placeholder: t("tags.placeholder", { max: MAX_TAG_LENGTH }), onSubmit: () => addTag(tagEd.Text()), disabled: full }),
      ]),
      ui.text(t("tags.limit", { count: tagList.length, max: MAX_TAGS, length: MAX_TAG_LENGTH }), { key: "limit", size: 11, color: "text-weak" }),
      tagNotice ? ui.text(tagNotice, { key: "tnote", size: 12, color: "status-warning" }) : null,
      suggestions.length > 0 ? ui.text(t("tags.suggestions"), { size: 11, color: "text-weak" }) : null,
      suggestions.length > 0 ? ui.row({ gap: 6, wrap: true }, suggestions.map((tag) => tagChip(`sg:${tag}`, tag, () => addTag(tag)))) : null,
      ui.row({ gap: 8, justify: "end", pt: 6 }, [
        ui.button({ key: "tcancel", text: t("tags.cancel"), variant: "ghost", onPress: () => finish(undefined) }),
        ui.button({ key: "tsave", text: t("tags.save"), variant: "contrast", onPress: done }),
      ]),
    ].filter(Boolean))
  }

  const surface = (view: any, dialog: boolean) => {
    const data = read()
    const version = [
      store.Version(), ticker.Version(), queryEd.Version(), nameEd.Version(), descEd.Version(), tagEd.Version(),
      data.generation, data.status, screen.kind, dialog, localeTag(),
    ].join("|")
    return view.Memo(`organizer:${dialog ? "d" : "p"}`, version, () => {
      if (screen.kind === "group") return formView(screen)
      if (screen.kind === "tags") return tagsView(screen)
      return listView(dialog)
    })
  }

  // ---- Contributions --------------------------------------------------------
  ctx.AddDialog({
    id: DIALOG_ID,
    title: t("title"),
    size: "x-large",
    render: (view: any) => {
      dialogOpen = true
      return surface(view, true)
    },
    onDismiss: () => {
      dialogOpen = false
    },
  })
  ctx.AddDialog({
    id: FORM_ID,
    title: t("title"),
    size: "normal",
    render: (view: any) => surface(view, true),
    onDismiss: () => {
      if (pending) finish(undefined, true)
    },
  })

  ctx.AddPanel({
    id: PANEL_ID,
    title: t("panel.title"),
    icon: "sessions-stack",
    order: 0,
    width: 360,
    fallback: true,
    mobile: { title: t("panel.title"), order: 0, kind: "drawer", icon: "sessions-stack" },
    list: () => [{ instance: PANEL_ID, title: t("panel.title"), pinned: true, draggable: false, fallback: true }],
    tabTitle: () => t("panel.title"),
    render: (view: any) => surface(view, false),
  })

  const routed = () => {
    try {
      return Sessions.Routed()
    } catch {
      return null
    }
  }

  const openPanel = () => {
    const session = routed()
    if (!session) {
      Toast.Info(t("command.openPanel.noSession"))
      return false
    }
    for (const id of [PANEL_ID, `${ctx.id}.${PANEL_ID}`, `${ctx.id}:${PANEL_ID}`]) {
      try {
        Layout.OpenPanel(id, { sessionId: session.id })
        return true
      } catch {}
    }
    Toast.Error(t("titlebar.panelFailed"), t("titlebar.panelFailed.description"))
    return false
  }

  ctx.AddTitlebarItem({
    id: "groups-window",
    show: () => ({ label: t("titlebar.window.label"), title: t("titlebar.window.title"), icon: "outline-maximize" }),
    run: () => Dialog.Open(DIALOG_ID, {}),
  })
  ctx.AddTitlebarItem({
    id: "groups-tab",
    show: () => (routed() ? { label: t("titlebar.tab.label"), title: t("titlebar.tab.title"), icon: "layout-right" } : null),
    run: () => {
      if (!routed() || !openPanel()) Dialog.Open(DIALOG_ID, {})
    },
  })

  ctx.AddCommand({
    id: "organize",
    title: t("command"),
    description: t("command.description"),
    keywords: "sessions groups organize grupos organizar",
    bind: "mod+shift+g",
    featured: true,
    slash: { name: slashCommandName(localeTag()) },
    run: () => Dialog.Open(DIALOG_ID, {}),
  })
  ctx.AddCommand({
    id: "open-panel",
    title: t("command.openPanel"),
    description: t("command.openPanel.description"),
    keywords: t("command.openPanel.keywords"),
    run: () => void openPanel(),
  })

  const routedLike = (): SessionLike | undefined => {
    const session = routed()
    if (!session) return undefined
    const listed = read().sessions.find((item) => item.id === session.id)
    return (
      listed ?? {
        id: session.id,
        title: session.title,
        projectID: session.projectId,
        location: { directory: session.directory },
      }
    )
  }
  ctx.AddCommand({
    id: "move-current",
    title: t("command.moveCurrent"),
    description: t("command.moveCurrent.description"),
    keywords: "move group session mover grupo",
    requiresSession: true,
    run: () => {
      const session = routedLike()
      if (session) void chooseGroup(session, true)
    },
  })
  ctx.AddCommand({
    id: "edit-tags",
    title: t("command.editTagsCurrent"),
    description: t("command.editTagsCurrent.description"),
    keywords: "tags labels etiquetas",
    requiresSession: true,
    run: () => {
      const session = routedLike()
      if (session) void editTags(session, true)
    },
  })

  // Seed groups from the `defaultGroups` option, once.
  try {
    const defaults = defaultGroupsOf(options())
    if (defaults.length > 0 && !state().defaultsApplied) store.Set({ ...state(), groups: defaults, defaultsApplied: true })
  } catch {}
})
