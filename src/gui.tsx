import { Command, Panel, Plugin, Store, Style, TitlebarItem } from "@opencode/plugin/gui"
import type { PanelTab } from "@opencode/plugin/gui"
import { en, localeOf, pt, tr } from "./i18n"
import {
  addGroup,
  cleanGroupName,
  defaultGroupsOf,
  groupOf,
  knownTags,
  legacyKeysOf,
  normalizeTag,
  projectGroupsOf,
  projectKeyOf,
  setGroupColor,
  setGroupDescription,
  slashCommandName,
  sortGroupNames,
  tagsChanged,
  tagsOf,
  withGroup,
  type OrganizerState,
} from "./logic"
import { Organizer, persistTags, promptGroup, promptTags } from "./organizer"
import { GroupsPanel } from "./panel"
import { bumpOrganizerRevision } from "./revision"
import { ORGANIZER_INITIAL, OrganizerSchema } from "./store"
import { css } from "./styles"

type OrganizerStore = {
  value: OrganizerState
  set(next: OrganizerState): void
}

/** Id of the side panel tab and of the layout entry. */
const PANEL_ID = "groups"

function panelKey(ctx: any): string {
  return `${ctx.id}:${PANEL_ID}`
}

function openOrganizer(ctx: any) {
  ctx.dialogs.open((dialog: any) => <Organizer ctx={ctx} onClose={dialog.close} />)
}

/**
 * Session used to open the Groups tab: the current one, the active tab or the
 * first open session. The host panel only mounts with a routed session.
 */
function groupsSession(ctx: any) {
  return (
    ctx.sessions.current() ??
    ctx.tabs.list().find((tab: { active?: boolean }) => tab.active)?.session ??
    ctx.sessions.list()[0]
  )
}

/** Opens the side panel already on the Groups tab, warning when there is no session. */
function openGroupsPanel(ctx: any) {
  const t = (key: string) => tr(ctx, key)
  const session = groupsSession(ctx)
  if (!session) {
    ctx.toast.show({ title: t("organizer.command.openPanel.noSession") })
    return
  }
  ctx.layout.open(panelKey(ctx), session, { tab: "open" })
}

/**
 * "Groups (tab)" titlebar button: opens the side tab on the current session.
 * Without an open session (when the host still shows the button), or if opening
 * fails, it opens the dialog — the button never has no effect.
 */
function openGroupsTabFromTitlebar(ctx: any) {
  const session = groupsSession(ctx)
  if (!session) {
    openOrganizer(ctx)
    return
  }
  try {
    ctx.layout.open(panelKey(ctx), session, { tab: "open" })
  } catch (cause) {
    ctx.toast.show({
      variant: "error",
      title: tr(ctx, "organizer.titlebar.panelFailed"),
      description: cause instanceof Error ? cause.message : tr(ctx, "organizer.titlebar.panelFailed.description"),
    })
    openOrganizer(ctx)
  }
}

async function moveCurrent(ctx: any) {
  const session = ctx.sessions.current()
  if (!session) return
  const t = (key: string) => tr(ctx, key)
  const legacy = legacyKeysOf(ctx.options)
  const store = (ctx.stores as any).groups as OrganizerStore
  const api = session.server.client
  let projectKey = projectKeyOf({
    id: session.id,
    projectID: session.project?.id,
    location: { directory: session.directory ?? session.location?.directory },
  })
  let names: string[] = []
  let sessionList: any[] = []
  try {
    const response = await api.session.list({ limit: 200, order: "desc", parentID: null, archived: false })
    sessionList = response.data ?? []
    // The list carries the real projectID; it corrects the guess from the mounted session.
    const current = sessionList.find((item: { id: string }) => item.id === session.id)
    if (current) projectKey = projectKeyOf(current)
    for (const item of sessionList) {
      // Only sessions of the same project join the group list of the current session.
      if (projectKeyOf(item) !== projectKey) continue
      const group = groupOf(item, legacy)
      if (group) names.push(group)
    }
  } catch {
    // without the list, only the declared groups of this project are used
  }
  names = [...projectGroupsOf(store.value, projectKey), ...names]

  const seen = new Set<string>()
  const options: { title: string; value: string; group?: string }[] = []
  for (const name of sortGroupNames(names)) {
    const clean = name.trim()
    const key = clean.toLocaleLowerCase("pt-BR")
    if (!clean || seen.has(key)) continue
    seen.add(key)
    options.push({ title: clean, value: clean, group: t("organizer.move.groups") })
  }
  options.push({ title: t("organizer.ungrouped"), value: "", group: t("organizer.move.other") })
  options.push({ title: t("organizer.move.new"), value: "__new__", group: t("organizer.move.other") })

  let picked = await ctx.dialogs.select({
    title: t("organizer.move.title"),
    placeholder: t("organizer.move.placeholder"),
    options,
  })
  if (picked === undefined) return
  if (picked === "__new__") {
    // Same form as the organizer: name, color and description in a single dialog.
    const draft = await promptGroup(ctx, {
      mode: "create",
      projectKey,
      sessions: sessionList,
      state: () => store.value,
    })
    if (!draft) return
    const name = cleanGroupName(draft.name)
    if (!name) return
    const before = store.value
    let next = addGroup(before, projectKey, name)
    next = setGroupColor(next, projectKey, name, draft.color)
    next = setGroupDescription(next, projectKey, name, draft.description)
    if (next !== before) store.set(next)
    picked = name
  }

  try {
    const info = await api.session.get({ sessionID: session.id })
    const metadata = withGroup(info.metadata as Record<string, unknown> | undefined, picked)
    await api.session.update({ sessionID: session.id, metadata })
    bumpOrganizerRevision()
    ctx.toast.show({
      variant: "success",
      title: picked ? t("organizer.movedTo").replace("{group}", picked) : t("organizer.movedToNone"),
    })
  } catch (cause) {
    ctx.toast.show({
      variant: "error",
      title: t("organizer.writeFailed"),
      description: cause instanceof Error ? cause.message : String(cause),
    })
  }
}

async function editCurrentTags(ctx: any) {
  const session = ctx.sessions.current()
  if (!session) return
  const t = (key: string) => tr(ctx, key)
  const legacy = legacyKeysOf(ctx.options)
  const api = session.server.client
  try {
    const info = await api.session.get({ sessionID: session.id })
    const metadata = info.metadata as Record<string, unknown> | undefined

    // Suggestions come only from sessions in the same project as the current one.
    let projectKey = projectKeyOf({
      id: session.id,
      projectID: session.project?.id,
      location: { directory: session.directory ?? session.location?.directory },
    })
    let suggestions: string[] = []
    try {
      const response = await api.session.list({
        limit: 200,
        order: "desc",
        parentID: null,
        archived: false,
      })
      const data = response.data ?? []
      const current = data.find((item: { id: string }) => item.id === session.id)
      if (current) projectKey = projectKeyOf(current)
      const own = new Set(
        tagsOf({ id: session.id, metadata }, legacy).map((tag) => normalizeTag(tag)),
      )
      suggestions = knownTags(data, projectKey, legacy).filter(
        (tag) => !own.has(normalizeTag(tag)),
      )
    } catch {
      // without the list, the dialog opens without suggestions
    }

    const current = tagsOf({ id: session.id, metadata }, legacy)
    const tags = await promptTags(ctx, current, suggestions)
    if (tags === undefined) return
    // Final list equal to the current one: closes without writing and without a success toast.
    if (!tagsChanged(current, tags)) return
    const result = await persistTags(api, session.id, metadata, tags, legacy)
    bumpOrganizerRevision()
    if (!result.ok) {
      ctx.toast.show({
        variant: "error",
        title: t("organizer.tags.notSaved"),
        description: t("organizer.tags.notSaved.description"),
      })
      return
    }
    ctx.toast.show({ variant: "success", title: t("organizer.tags.saved") })
  } catch (cause) {
    ctx.toast.show({
      variant: "error",
      title: t("organizer.writeFailed"),
      description: cause instanceof Error ? cause.message : String(cause),
    })
  }
}

/**
 * Applies the `defaultGroups` option to a fresh store, once. The flag keeps the
 * seed groups from coming back after the user deletes them.
 */
function seedDefaultGroups(ctx: any) {
  const defaults = defaultGroupsOf(ctx.options)
  if (defaults.length === 0) return
  const store = (ctx.stores as any).groups as OrganizerStore
  if (store.value.defaultsApplied) return
  store.set({ ...store.value, groups: defaults, defaultsApplied: true })
}

export default Plugin.define({
  i18n: {
    "pt-BR": pt,
    "pt-br": pt,
    pt,
    en,
  },
  stores: {
    groups: Store.global(OrganizerSchema, ORGANIZER_INITIAL),
  },
  setup(ctx) {
    seedDefaultGroups(ctx)
    ctx.add(Style, css)
    ctx.add(Command, () => ({
      id: "organize",
      bind: "mod+shift+g",
      title: tr(ctx, "organizer.command"),
      description: tr(ctx, "organizer.command.description"),
      keywords: "sessions groups organize grupos organizar",
      featured: true,
      slash: { name: slashCommandName(localeOf(ctx)) },
      run: () => openOrganizer(ctx),
    }))
    ctx.add(Command, () => ({
      id: "open-panel",
      title: tr(ctx, "organizer.command.openPanel"),
      description: tr(ctx, "organizer.command.openPanel.description"),
      keywords: tr(ctx, "organizer.command.openPanel.keywords"),
      run: () => openGroupsPanel(ctx),
    }))
    ctx.add(Command, () => ({
      id: "move-current",
      title: tr(ctx, "organizer.command.moveCurrent"),
      description: tr(ctx, "organizer.command.moveCurrent.description"),
      keywords: "move group session mover grupo",
      enabled: !!ctx.sessions.current(),
      run: () => void moveCurrent(ctx),
    }))
    ctx.add(Command, () => ({
      id: "edit-tags",
      title: tr(ctx, "organizer.command.editTagsCurrent"),
      description: tr(ctx, "organizer.command.editTagsCurrent.description"),
      keywords: "tags labels etiquetas",
      enabled: !!ctx.sessions.current(),
      run: () => void editCurrentTags(ctx),
    }))
    // Pinned tab in the side panel. `pinned` keeps it listed in every session,
    // before the others, without closing or dragging; the host still needs the
    // panel open to show it, and the command above opens and selects the tab.
    const groupsTab: PanelTab = {
      id: PANEL_ID,
      get title() {
        return tr(ctx, "organizer.panel.title")
      },
      pinned: true,
      // Last resort in the selection: when the panel opens without a chosen tab,
      // it shows Groups instead of the empty view. File/context tabs, which also
      // use `fallback`, keep precedence.
      fallback: true,
      closable: false,
      draggable: false,
      label: () => (
        <span class="osg-tab-label">
          <ctx.ui.Icon name="sessions-stack" size="small" />
          <span class="osg-tab-text">{tr(ctx, "organizer.panel.title")}</span>
        </span>
      ),
    }
    ctx.add(Panel, () => ({
      id: PANEL_ID,
      region: "side",
      width: 360,
      mobile: {
        title: tr(ctx, "organizer.panel.title"),
        order: 0,
        kind: "drawer",
        icon: "sessions-stack",
      },
      // The pinned tab is always listed, open or not; the dialog uses the same content.
      list: () => [groupsTab],
      render: (props) => <GroupsPanel ctx={ctx} session={props.session} />,
    }))
    // Two distinct titlebar icons: window (opens the dialog) and side tab.
    // The tab icon uses the reactive form and only appears with an open session:
    // the host re-evaluates the function when the routed session enters or leaves.
    // Without a session, only the window icon remains. `run` still falls back to
    // the dialog when there is no session.
    ctx.add(TitlebarItem, () => ({
      id: "groups-window",
      label: tr(ctx, "organizer.titlebar.window.label"),
      title: tr(ctx, "organizer.titlebar.window.title"),
      icon: "outline-maximize",
      run: () => openOrganizer(ctx),
    }))
    ctx.add(TitlebarItem, () =>
      groupsSession(ctx)
        ? {
            id: "groups-tab",
            label: tr(ctx, "organizer.titlebar.tab.label"),
            title: tr(ctx, "organizer.titlebar.tab.title"),
            icon: "layout-right",
            run: () => openGroupsTabFromTitlebar(ctx),
          }
        : undefined,
    )
  },
})
