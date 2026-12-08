import { describe, expect, test } from "bun:test"
import { Schema } from "effect"
import {
  addGroup,
  applyGroupEdit,
  buildGroups,
  buildProjects,
  cleanGroupDescription,
  cleanGroupName,
  cleanTag,
  clickSortHeader,
  DEFAULT_GROUPS,
  defaultGroupsOf,
  formatColumnDate,
  formatDate,
  formatFullDateTime,
  formatPanelDate,
  formatShortDateTime,
  GROUP_KEY,
  groupColorOf,
  groupDescriptionOf,
  groupNameError,
  groupOf,
  isProjectCollapsed,
  isReservedGroupName,
  knownGroups,
  knownTags,
  legacyKeysOf,
  MAX_GROUP_DESCRIPTION,
  MAX_TAG_LENGTH,
  MAX_TAGS,
  matchesQuery,
  mergePendingTags,
  normalize,
  normalizeTag,
  normalizeTags,
  parsePrefix,
  parseQuery,
  parseTags,
  PANEL_FOCUS_REFRESH_GAP,
  PANEL_REFRESH_INTERVAL,
  PROJECT_AVATAR_VARIANTS,
  projectAvatarVariant,
  projectCollapsedOf,
  projectGroupsOf,
  projectInitial,
  projectKeyOf,
  projectLabel,
  projectOrderOf,
  removeGroup,
  renameGroup,
  serializeTags,
  serializeTagsText,
  sessionListSignature,
  setGroupColor,
  setGroupDescription,
  setSortField,
  shouldRefreshPanel,
  slashCommandName,
  sortDirectionOf,
  sortFieldOf,
  sortGroupNames,
  sortSessions,
  TAG_COLOR_VARIANTS,
  tagColorVariant,
  tagsChanged,
  tagsHiddenOf,
  TAGS_KEY,
  tagsOf,
  tagQuery,
  toggleCollapsed,
  toggleProjectCollapsed,
  toggleSortDirection,
  toggleTagsHidden,
  UNGROUPED_LABEL,
  UNKNOWN_PROJECT_KEY,
  withGroup,
  withTags,
  type OrganizerState,
  type SessionLike,
} from "../src/logic"
import { OrganizerSchema } from "../src/store"

const state = (patch: Partial<OrganizerState> = {}): OrganizerState => ({
  groups: ["Reviews", "Stories"],
  order: [],
  collapsed: [],
  ...patch,
})

const session = (id: string, title: string, extra: Partial<SessionLike> = {}): SessionLike => ({
  id,
  title,
  projectID: "p1",
  location: { directory: "/projects/alpha" },
  time: { updated: 1000 },
  ...extra,
})

const project = (id: string, directory: string) => ({ projectID: id, location: { directory } })

const labels = (sections: { label: string }[]) => sections.map((section) => section.label)
const groupLabels = (sections: ReturnType<typeof buildProjects>, index = 0) =>
  sections[index].groups.map((group) => group.label)

describe("prefix and metadata", () => {
  test("reads the bracketed prefix", () => {
    expect(parsePrefix("[Reviews] 1234 - prep")).toBe("Reviews")
    expect(parsePrefix("  [Stories] details")).toBe("Stories")
    expect(parsePrefix("Prepare the review")).toBeUndefined()
    expect(parsePrefix("[] empty")).toBeUndefined()
  })

  test("metadata wins over the prefix", () => {
    expect(groupOf(session("s1", "[Stories] x", { metadata: { [GROUP_KEY]: "Agenda" } }))).toBe("Agenda")
    expect(groupOf(session("s2", "[Stories] x"))).toBe("Stories")
    expect(groupOf(session("s3", "no label"))).toBe("")
  })

  test("an empty metadata value blocks the prefix (ungrouped on purpose)", () => {
    expect(groupOf(session("s1", "[Stories] x", { metadata: { [GROUP_KEY]: "" } }))).toBe("")
  })

  test("writes and clears the metadata without losing the other fields", () => {
    const next = withGroup({ other: 1 }, "Reviews")
    expect(next).toEqual({ other: 1, [GROUP_KEY]: "Reviews" })
    expect(withGroup(next, "  ")).toEqual({ other: 1, [GROUP_KEY]: "" })
  })
})

describe("session project", () => {
  test("projectID wins and the same folder lands in the same project", () => {
    const a = session("a", "A")
    const b = session("b", "B", { location: { directory: "/projects/alpha/" } })
    expect(projectKeyOf(a)).toBe("project:p1")
    expect(projectKeyOf(b)).toBe(projectKeyOf(a))
  })

  test("without projectID the normalized folder is used", () => {
    const a = session("a", "A", { projectID: undefined, location: { directory: "/Projects/A" } })
    const b = session("b", "B", {
      projectID: undefined,
      location: { directory: "\\projects\\a\\" },
    })
    expect(projectKeyOf(a)).toBe(projectKeyOf(b))
    expect(projectKeyOf(a)).toBe("dir:/projects/a")
  })

  test("without projectID and folder it falls back to the unknown project", () => {
    expect(projectKeyOf({ id: "x" })).toBe(UNKNOWN_PROJECT_KEY)
  })
})

describe("grouping by project", () => {
  test("the same group name in different projects stays separate", () => {
    const sections = buildProjects(
      [
        session("a", "[Reviews] one", project("p1", "/projects/a")),
        session("b", "[Reviews] two", project("p2", "/projects/b")),
      ],
      state(),
    )
    expect(labels(sections)).toEqual(["a", "b"])
    expect(sections[0].groups.find((group) => group.label === "Reviews")?.sessions.map((s) => s.id)).toEqual(["a"])
    expect(sections[1].groups.find((group) => group.label === "Reviews")?.sessions.map((s) => s.id)).toEqual(["b"])
  })

  test("projects in pt-BR alphabetical order, ignoring case and accents", () => {
    const sections = buildProjects(
      [
        session("a", "x", project("p1", "/projects/zebra")),
        session("b", "x", project("p2", "/projects/Árvore")),
        session("c", "x", project("p3", "/projects/banana")),
      ],
      state(),
    )
    expect(labels(sections)).toEqual(["Árvore", "banana", "zebra"])
  })

  test("the unknown project goes last", () => {
    const sections = buildProjects(
      [
        session("a", "x", { projectID: undefined, location: undefined }),
        session("b", "x", project("p1", "/projects/zebra")),
      ],
      state(),
      "",
      { unknownProjectLabel: "No project" },
    )
    expect(labels(sections)).toEqual(["zebra", "No project"])
    expect(sections[1].key).toBe(UNKNOWN_PROJECT_KEY)
  })

  test("groups alphabetical with accents, No group last", () => {
    const groups = buildGroups(
      [
        session("a", "[Zebra] z"),
        session("b", "[Árvore] a"),
        session("c", "[banana] b"),
        session("d", "loose"),
      ],
      state({ groups: [] }),
      "project:p1",
    )
    expect(groups.map((group) => group.label)).toEqual(["Árvore", "banana", "Zebra", "No group"])
    expect(groups[3].sessions.map((s) => s.id)).toEqual(["d"])
  })

  test("sorting the sessions does not change the group order", () => {
    const list = [
      session("a", "[Reviews] B", { time: { created: 1, updated: 1 } }),
      session("b", "[Reviews] A", { time: { created: 2, updated: 2 } }),
      session("c", "[Stories] C", { time: { created: 3, updated: 3 } }),
    ]
    const byUpdated = buildProjects(list, state())
    const byTitleAsc = buildProjects(list, state({ sort: "title", direction: "asc" }))
    const byTitleDesc = buildProjects(list, state({ sort: "title", direction: "desc" }))

    expect(groupLabels(byUpdated)).toEqual(["Reviews", "Stories", "No group"])
    expect(groupLabels(byTitleAsc)).toEqual(groupLabels(byUpdated))
    expect(groupLabels(byTitleDesc)).toEqual(groupLabels(byUpdated))
    expect(byUpdated[0].groups[0].sessions.map((s) => s.id)).toEqual(["b", "a"])
    expect(byTitleAsc[0].groups[0].sessions.map((s) => s.id)).toEqual(["b", "a"])
    expect(byTitleDesc[0].groups[0].sessions.map((s) => s.id)).toEqual(["a", "b"])
  })

  test("an empty group appears only in its own project", () => {
    const sections = buildProjects(
      [
        session("a", "[Reviews] x", project("p1", "/projects/a")),
        session("b", "[Reviews] y", project("p2", "/projects/b")),
      ],
      state({
        groups: ["Reviews"],
        groupsByProject: {
          "project:p1": ["Reviews", "Specs"],
          "project:p2": ["Reviews"],
        },
      }),
    )
    expect(groupLabels(sections, 0)).toEqual(["Reviews", "Specs", "No group"])
    expect(groupLabels(sections, 1)).toEqual(["Reviews", "No group"])
  })

  test("a project without sessions does not appear", () => {
    const sections = buildProjects([session("a", "x", project("p1", "/projects/a"))], state(), "", {
      unknownProjectLabel: "No project",
    })
    expect(sections).toHaveLength(1)
    expect(labels(sections)).toEqual(["a"])
  })

  test("the project count sums the visible sessions", () => {
    const sections = buildProjects(
      [
        session("a", "[Reviews] x", project("p1", "/projects/a")),
        session("b", "[Stories] y", project("p1", "/projects/a")),
        session("c", "loose", project("p1", "/projects/a")),
      ],
      state(),
    )
    expect(sections[0].count).toBe(3)
  })
})

describe("search and collapsing", () => {
  test("search filters by title and hides empty groups", () => {
    const sections = buildProjects(
      [
        session("a", "[Reviews] 1234"),
        session("b", "[Stories] other"),
      ],
      state(),
      "1234",
    )
    expect(sections).toHaveLength(1)
    expect(sections[0].groups).toHaveLength(1)
    expect(sections[0].groups[0].label).toBe("Reviews")
    expect(sections[0].count).toBe(1)
  })

  test("search ignores accents and case", () => {
    expect(normalize("Visão")).toBe("visao")
    const sections = buildProjects([session("a", "[Reviews] São João")], state(), "sao joao")
    expect(sections[0].groups[0].sessions).toHaveLength(1)
  })

  test("collapsed comes from the project state", () => {
    const sections = buildProjects(
      [session("a", "[Reviews] x")],
      state({ collapsed: ["Reviews"], collapsedByProject: { "project:p1": ["Stories"] } }),
    )
    const reviews = sections[0].groups.find((group) => group.label === "Reviews")
    const stories = sections[0].groups.find((group) => group.label === "Stories")
    expect(reviews?.collapsed).toBe(false)
    expect(stories?.collapsed).toBe(true)
  })

  test("a collapsed project comes from the state", () => {
    const before = state()
    const after = toggleProjectCollapsed(before, "project:p1")
    expect(isProjectCollapsed(after, "project:p1")).toBe(true)
    expect(buildProjects([session("a", "x")], after)[0].collapsed).toBe(true)
    expect(isProjectCollapsed(toggleProjectCollapsed(after, "project:p1"), "project:p1")).toBe(false)
  })
})

describe("session sorting", () => {
  const at = (year: number, month: number, day: number, hour = 12, minute = 0) =>
    new Date(year, month - 1, day, hour, minute).getTime()

  const dated = (id: string, title: string, created: number, updated: number): SessionLike => ({
    id,
    title,
    projectID: "p1",
    location: { directory: "/projects/a" },
    time: { created, updated },
  })

  test("default is last modified, newest first", () => {
    const list = [
      dated("old", "Old", at(2026, 1, 1, 9), at(2026, 2, 1, 9)),
      dated("new", "New", at(2026, 1, 2, 9), at(2026, 3, 1, 9)),
      dated("mid", "Mid", at(2026, 1, 3, 9), at(2026, 2, 15, 9)),
    ]
    expect(sortSessions(list).map((s) => s.id)).toEqual(["new", "mid", "old"])
  })

  test("created date in both directions", () => {
    const list = [
      dated("a", "A", at(2026, 1, 1), at(2026, 5, 1)),
      dated("b", "B", at(2026, 3, 1), at(2026, 2, 1)),
      dated("c", "C", at(2026, 2, 1), at(2026, 4, 1)),
    ]
    expect(sortSessions(list, "created", "desc").map((s) => s.id)).toEqual(["b", "c", "a"])
    expect(sortSessions(list, "created", "asc").map((s) => s.id)).toEqual(["a", "c", "b"])
  })

  test("title A-Z ignores accents and case, and Z-A flips", () => {
    const list = [session("b", "Boat"), session("a", "árvore"), session("c", "casa")]
    expect(sortSessions(list, "title", "asc").map((s) => s.id)).toEqual(["a", "b", "c"])
    expect(sortSessions(list, "title", "desc").map((s) => s.id)).toEqual(["c", "b", "a"])
  })

  test("a session without a date always goes last", () => {
    const list: SessionLike[] = [
      { id: "none", title: "No date", time: {} },
      dated("old", "Old", at(2026, 1, 1), at(2026, 1, 1)),
      dated("new", "New", at(2026, 2, 1), at(2026, 2, 1)),
    ]
    expect(sortSessions(list, "updated", "desc").map((s) => s.id)).toEqual(["new", "old", "none"])
    expect(sortSessions(list, "updated", "asc").map((s) => s.id)).toEqual(["old", "new", "none"])
    expect(sortSessions(list, "created", "desc").map((s) => s.id)).toEqual(["new", "old", "none"])
  })

  test("ties use title and then id, stably", () => {
    const list = [
      session("z", "Zebra", { time: { created: 1, updated: 5 } }),
      session("a", "Abacaxi", { time: { created: 1, updated: 5 } }),
    ]
    expect(sortSessions(list, "updated", "desc").map((s) => s.id)).toEqual(["a", "z"])
    expect(sortSessions(list, "updated", "asc").map((s) => s.id)).toEqual(["a", "z"])
    const sameTitle = [
      session("b", "Same", { time: { created: 1, updated: 5 } }),
      session("a", "Same", { time: { created: 1, updated: 5 } }),
    ]
    expect(sortSessions(sameTitle, "updated", "desc").map((s) => s.id)).toEqual(["a", "b"])
  })

  test("an old state without sorting reads the default", () => {
    const old: OrganizerState = { groups: ["Reviews"], order: [], collapsed: [] }
    expect(sortFieldOf(old)).toBe("updated")
    expect(sortDirectionOf(old)).toBe("desc")
    expect(sortSessions([dated("a", "A", 1, 1), dated("b", "B", 2, 2)]).map((s) => s.id)).toEqual(["b", "a"])
  })

  test("changing the field applies the natural direction and preserves the rest", () => {
    const before = state({ collapsed: ["Stories"] })
    const byTitle = setSortField(before, "title")
    expect(byTitle).toEqual({ ...before, sort: "title", direction: "asc" })
    expect(setSortField(byTitle, "created")).toEqual({ ...before, sort: "created", direction: "desc" })
    expect(byTitle.groups).toEqual(["Reviews", "Stories"])
    expect(byTitle.collapsed).toEqual(["Stories"])
  })

  test("inverting flips the effective direction and stores the current field", () => {
    const old: OrganizerState = { groups: [], order: [], collapsed: [] }
    expect(toggleSortDirection(old)).toEqual({
      groups: [],
      order: [],
      collapsed: [],
      sort: "updated",
      direction: "asc",
    })
    const desc = toggleSortDirection({ ...old, sort: "title", direction: "asc" })
    expect(desc.sort).toBe("title")
    expect(desc.direction).toBe("desc")
  })

  test("clicking the header picks the field and flips on repeat", () => {
    const base = state()
    const byTitle = clickSortHeader(base, "title")
    expect(byTitle).toEqual({ ...base, sort: "title", direction: "asc" })
    expect(clickSortHeader(byTitle, "title")).toEqual({ ...base, sort: "title", direction: "desc" })
    // Another field restarts on its natural direction.
    expect(clickSortHeader(byTitle, "created")).toEqual({ ...base, sort: "created", direction: "desc" })
    // The current field with an inverted direction keeps inverting.
    const updatedAsc = clickSortHeader(base, "updated")
    expect(updatedAsc.direction).toBe("asc")
    expect(clickSortHeader(updatedAsc, "updated").direction).toBe("desc")
  })
})

describe("store", () => {
  const decode = Schema.decodeUnknownSync(OrganizerSchema)

  test("an old value, only groups/order/collapsed, stays readable", () => {
    const old = decode({ groups: ["Reviews", "Stories"], order: ["Stories"], collapsed: ["Stories"] })
    expect(old.groups).toEqual(["Reviews", "Stories"])
    expect(old.order).toEqual(["Stories"])
    expect(old.collapsed).toEqual(["Stories"])
    expect(old.sort).toBeUndefined()
    expect(old.direction).toBeUndefined()
    expect(old.groupsByProject).toBeUndefined()
    expect(old.defaultsApplied).toBeUndefined()
    expect(sortFieldOf(old)).toBe("updated")
    expect(sortDirectionOf(old)).toBe("desc")
  })

  test("an old value seeds new projects", () => {
    const old = decode({ groups: ["Reviews", "MyArea"], order: [], collapsed: ["MyArea"] })
    expect(projectGroupsOf(old, "project:new")).toEqual(["Reviews", "MyArea"])
    expect(projectCollapsedOf(old, "project:new")).toEqual(["MyArea"])
    const sections = buildProjects(
      [session("a", "[MyArea] x", project("new", "/projects/new"))],
      old,
    )
    expect(groupLabels(sections)).toEqual(["MyArea", "Reviews", "No group"])
  })

  test("a new value with per-project maps decodes", () => {
    const value = decode({
      groups: [],
      order: [],
      collapsed: [],
      sort: "title",
      direction: "asc",
      groupsByProject: { "project:p1": ["Specs"] },
      orderByProject: { "project:p1": ["Specs"] },
      collapsedByProject: { "project:p1": ["Specs"] },
      collapsedProjects: ["project:p1"],
    })
    expect(sortFieldOf(value)).toBe("title")
    expect(sortDirectionOf(value)).toBe("asc")
    expect(projectGroupsOf(value, "project:p1")).toEqual(["Specs"])
    expect(projectCollapsedOf(value, "project:p1")).toEqual(["Specs"])
    expect(isProjectCollapsed(value, "project:p1")).toBe(true)
  })

  test("an old store without hideTagsByProject decodes with visible tags", () => {
    const old = decode({ groups: [], order: [], collapsed: [] })
    expect(old.hideTagsByProject).toBeUndefined()
    expect(tagsHiddenOf(old, "project:p1")).toBe(false)

    const value = decode({
      groups: [],
      order: [],
      collapsed: [],
      hideTagsByProject: ["project:p2"],
    })
    expect(tagsHiddenOf(value, "project:p2")).toBe(true)
    expect(tagsHiddenOf(value, "project:p1")).toBe(false)
  })

  test("the public default has no seed groups", () => {
    expect(DEFAULT_GROUPS).toEqual([])
  })
})

describe("plugin options", () => {
  test("legacy keys are read from options and trimmed", () => {
    expect(legacyKeysOf(undefined)).toEqual({ group: undefined, tags: undefined })
    expect(legacyKeysOf({})).toEqual({ group: undefined, tags: undefined })
    expect(legacyKeysOf({ legacyGroupKey: " old.group ", legacyTagsKey: " old.tags " })).toEqual({
      group: "old.group",
      tags: "old.tags",
    })
    expect(legacyKeysOf({ legacyGroupKey: 42, legacyTagsKey: "" })).toEqual({
      group: undefined,
      tags: undefined,
    })
  })

  test("defaultGroups ignores invalid entries, cleans names and removes duplicates", () => {
    expect(defaultGroupsOf(undefined)).toEqual([])
    expect(defaultGroupsOf({ defaultGroups: "Reviews" })).toEqual([])
    expect(
      defaultGroupsOf({ defaultGroups: [" Reviews ", "", 7, "[Specs]", "reviews", "Agenda"] }),
    ).toEqual(["Reviews", "Specs", "Agenda"])
  })

  test("slash command follows the locale", () => {
    expect(slashCommandName("en")).toBe("groups")
    expect(slashCommandName("en-US")).toBe("groups")
    expect(slashCommandName("pt-BR")).toBe("grupos")
    expect(slashCommandName(undefined)).toBe("groups")
  })
})

describe("legacy metadata keys", () => {
  const legacy = { group: "old.group", tags: "old.tags" }

  test("the legacy group is read while the new key is absent", () => {
    const item = session("s1", "no prefix", { metadata: { "old.group": " Reviews " } })
    expect(groupOf(item, legacy)).toBe("Reviews")
    expect(groupOf(session("s2", "[Specs] x", { metadata: { "old.group": "Reviews" } }), legacy)).toBe("Reviews")
  })

  test("the new key wins over the legacy one, even when empty", () => {
    const both = session("s1", "[Specs] x", {
      metadata: { [GROUP_KEY]: "Agenda", "old.group": "Reviews" },
    })
    expect(groupOf(both, legacy)).toBe("Agenda")
    const cleared = session("s2", "[Specs] x", {
      metadata: { [GROUP_KEY]: "", "old.group": "Reviews" },
    })
    expect(groupOf(cleared, legacy)).toBe("")
  })

  test("without the option the legacy key is ignored", () => {
    const item = session("s1", "no prefix", { metadata: { "old.group": "Reviews" } })
    expect(groupOf(item)).toBe("")
  })

  test("writes go only to the new key and never delete the legacy one", () => {
    const next = withGroup({ "old.group": "Reviews", other: 1 }, "Agenda")
    expect(next).toEqual({ "old.group": "Reviews", other: 1, [GROUP_KEY]: "Agenda" })
    // Moving to "No group" writes an empty new value, so the legacy key does not pull it back.
    const none = withGroup(next, "")
    expect(none[GROUP_KEY]).toBe("")
    expect(none["old.group"]).toBe("Reviews")
    expect(groupOf(session("s1", "[Specs] x", { metadata: none }), legacy)).toBe("")
  })

  test("legacy tags are read while the new key is absent", () => {
    const item = session("s1", "x", { metadata: { "old.tags": "billing, finance" } })
    expect(tagsOf(item, legacy)).toEqual(["billing", "finance"])
    const both = session("s2", "x", {
      metadata: { [TAGS_KEY]: "review", "old.tags": "billing" },
    })
    expect(tagsOf(both, legacy)).toEqual(["review"])
    expect(tagsOf(session("s3", "x", { metadata: { "old.tags": "billing" } }))).toEqual([])
  })

  test("tag writes go only to the new key", () => {
    const next = withTags({ "old.tags": "billing" }, ["review"])
    expect(next[TAGS_KEY]).toBe("review")
    expect(next["old.tags"]).toBe("billing")
  })

  test("grouping, suggestions and search follow the legacy keys", () => {
    const legacyItem = session("a", "loose", { metadata: { "old.group": "Reviews" } })
    const tagged = session("b", "other", { metadata: { "old.tags": "finance" } })
    const groups = buildGroups([legacyItem, tagged], state({ groups: [] }), "project:p1", "", { legacy })
    expect(groups.map((group) => group.label)).toEqual(["Reviews", "No group"])
    expect(knownTags([legacyItem, tagged], "project:p1", legacy)).toEqual(["finance"])
    expect(matchesQuery(tagged, "#finance", [], legacy)).toBe(true)
    expect(matchesQuery(tagged, "#finance")).toBe(false)
    expect(knownGroups(state(), [legacyItem], "project:p1", legacy)).toEqual([
      "Reviews",
      "Stories",
    ])
  })

  test("the list signature changes with the legacy group and tags", () => {
    const base = [session("a", "x", { metadata: { "old.group": "Reviews", "old.tags": "billing" } })]
    expect(sessionListSignature(base, legacy)).toBe(sessionListSignature([...base], legacy))
    expect(
      sessionListSignature([{ ...base[0], metadata: { "old.group": "Agenda", "old.tags": "billing" } }], legacy),
    ).not.toBe(sessionListSignature(base, legacy))
    expect(
      sessionListSignature([{ ...base[0], metadata: { "old.group": "Reviews", "old.tags": "finance" } }], legacy),
    ).not.toBe(sessionListSignature(base, legacy))
  })
})

describe("tags hidden per project", () => {
  test("default is show; toggles only the chosen project and preserves the rest", () => {
    const before = state({ collapsedProjects: ["project:p2"] })
    expect(tagsHiddenOf(before, "project:p1")).toBe(false)

    const hidden = toggleTagsHidden(before, "project:p1")
    expect(tagsHiddenOf(hidden, "project:p1")).toBe(true)
    expect(tagsHiddenOf(hidden, "project:p2")).toBe(false)
    expect(hidden.collapsedProjects).toEqual(["project:p2"])
    expect(hidden.groups).toEqual(before.groups)

    const shown = toggleTagsHidden(hidden, "project:p1")
    expect(tagsHiddenOf(shown, "project:p1")).toBe(false)
    expect(shown.hideTagsByProject).toEqual([])
  })

  test("an old state without the field toggles without breaking", () => {
    const old: OrganizerState = { groups: [], order: [], collapsed: [] }
    expect(tagsHiddenOf(old, "project:p1")).toBe(false)
    const hidden = toggleTagsHidden(old, "project:p1")
    expect(hidden.hideTagsByProject).toEqual(["project:p1"])
    // Toggling twice returns to the initial state, without duplicating keys.
    expect(toggleTagsHidden(hidden, "project:p1").hideTagsByProject).toEqual([])
  })

  test("hiding the tags does not change the tag search nor the metadata", () => {
    const item = session("a", "[Stories] Billing", { metadata: { [TAGS_KEY]: ["finance"] } })
    const hidden = toggleTagsHidden(state(), "project:p1")
    expect(tagsHiddenOf(hidden, "project:p1")).toBe(true)
    expect(tagsOf(item)).toEqual(["finance"])
    expect(matchesQuery(item, "#finance")).toBe(true)
    const sections = buildProjects([item], hidden, "#finance")
    expect(sections[0].groups[0].sessions.map((s) => s.id)).toEqual(["a"])
  })
})

describe("per-project group maintenance", () => {
  test("adds without duplicating by case and only in the project", () => {
    const next = addGroup(state(), "project:p1", "reviews")
    expect(next.groups).toEqual(["Reviews", "Stories"])
    expect(next.groupsByProject).toBeUndefined()
    const added = addGroup(next, "project:p1", "Agenda")
    expect(projectGroupsOf(added, "project:p1")).toEqual(["Reviews", "Stories", "Agenda"])
    expect(projectGroupsOf(added, "project:p2")).toEqual(["Reviews", "Stories"])
  })

  test("renames only in the project, including order and collapsed", () => {
    const before = state({
      groupsByProject: { "project:p1": ["Reviews", "Stories"], "project:p2": ["Reviews", "Stories"] },
      orderByProject: { "project:p1": ["Stories"] },
      collapsedByProject: { "project:p1": ["Stories"] },
    })
    const next = renameGroup(before, "project:p1", "Stories", "User Story")
    expect(projectGroupsOf(next, "project:p1")).toEqual(["Reviews", "User Story"])
    expect(projectGroupsOf(next, "project:p2")).toEqual(["Reviews", "Stories"])
    expect(projectOrderOf(next, "project:p1")).toEqual(["User Story"])
    expect(projectCollapsedOf(next, "project:p1")).toEqual(["User Story"])
    expect(projectCollapsedOf(next, "project:p2")).toEqual([])
  })

  test("removes only in the project", () => {
    const before = state({
      groupsByProject: { "project:p1": ["Reviews", "Stories"], "project:p2": ["Reviews", "Stories"] },
    })
    const next = removeGroup(before, "project:p1", "Stories")
    expect(projectGroupsOf(next, "project:p1")).toEqual(["Reviews"])
    expect(projectGroupsOf(next, "project:p2")).toEqual(["Reviews", "Stories"])
  })

  test("toggles collapsed only in the project", () => {
    const next = toggleCollapsed(state(), "project:p1", "Stories")
    expect(projectCollapsedOf(next, "project:p1")).toEqual(["Stories"])
    expect(projectCollapsedOf(next, "project:p2")).toEqual([])
    expect(projectCollapsedOf(toggleCollapsed(next, "project:p1", "Stories"), "project:p1")).toEqual([])
  })

  test("deleting a group sends the project sessions to No group without touching the other project", () => {
    const a = session("a", "[Stories] x", project("p1", "/projects/a"))
    const b = session("b", "[Stories] y", project("p2", "/projects/b"))
    const before = state({
      groupsByProject: { "project:p1": ["Stories"], "project:p2": ["Stories"] },
    })
    const next = removeGroup(before, "project:p1", "Stories")
    // The dialog writes "" to the sessions of the deleted group; here we simulate that result.
    const afterDelete = [{ ...a, metadata: withGroup(a.metadata, "") }, b]
    const sections = buildProjects(afterDelete, next)
    expect(sections[0].groups.map((group) => group.label)).toEqual(["No group"])
    expect(sections[1].groups.map((group) => group.label)).toEqual(["Stories", "No group"])
    expect(sections[1].groups[0].sessions.map((s) => s.id)).toEqual(["b"])
  })

  test("cleans the group name", () => {
    expect(cleanGroupName("  [Reviews]  ")).toBe("Reviews")
    expect(cleanGroupName("a   b")).toBe("a b")
  })

  test("sorts group names ignoring case and accents", () => {
    expect(sortGroupNames(["Zebra", "árvore", "banana"])).toEqual(["árvore", "banana", "Zebra"])
  })

  test("knownGroups does not mix sessions from another project", () => {
    const names = knownGroups(
      state(),
      [
        session("a", "[Agenda] x", project("p1", "/projects/a")),
        session("b", "[Admin] y", project("p2", "/projects/b")),
      ],
      "project:p1",
    )
    expect(names).toEqual(["Agenda", "Reviews", "Stories"])
  })
})

describe("project avatar", () => {
  test("initial uppercased, with accents and emoji", () => {
    expect(projectInitial("workspace")).toBe("W")
    expect(projectInitial("  temp")).toBe("T")
    expect(projectInitial("árvore")).toBe("Á")
    expect(projectInitial("🚀 rocket")).toBe("🚀")
  })

  test("an empty name becomes a question mark", () => {
    expect(projectInitial("")).toBe("?")
    expect(projectInitial("   ")).toBe("?")
    expect(projectInitial(undefined)).toBe("?")
  })

  test("color uses the same token names as the tabs", () => {
    for (const variant of PROJECT_AVATAR_VARIANTS) {
      expect(projectAvatarVariant(variant)).toBe(variant)
    }
    expect(projectAvatarVariant("mint")).toBe("cyan")
    expect(projectAvatarVariant("lime")).toBe("green")
    expect(projectAvatarVariant(undefined)).toBe("gray")
    expect(projectAvatarVariant("")).toBe("gray")
    expect(projectAvatarVariant("#22c55e")).toBe("gray")
  })

  test("an unknown color is deterministic", () => {
    const first = projectAvatarVariant("roxo")
    for (let index = 0; index < 10; index++) {
      expect(projectAvatarVariant("roxo")).toBe(first)
    }
    expect(first).toBe("gray")
  })
})

describe("session tags", () => {
  test("cleans, normalizes and limits each tag", () => {
    expect(cleanTag("  #Billing  ")).toBe("Billing")
    expect(cleanTag("a, b")).toBe("a b")
    expect(cleanTag("x".repeat(MAX_TAG_LENGTH + 10))).toHaveLength(MAX_TAG_LENGTH)
    expect(normalizeTag("Visão")).toBe("visao")
  })

  test("drops empty and duplicate values by case/accents, and limits the count", () => {
    const many = ["Review", "review", " ", "Agenda", ...Array.from({ length: 10 }, (_, i) => `T${i}`)]
    const tags = normalizeTags(many)
    expect(tags.slice(0, 2)).toEqual(["Review", "Agenda"])
    expect(tags).toHaveLength(MAX_TAGS)
    expect(new Set(tags.map(normalizeTag)).size).toBe(tags.length)
  })

  test("reads an array (current format) and a comma-separated string (old format)", () => {
    expect(parseTags(["a", "B"])).toEqual(["a", "B"])
    expect(parseTags("a, B ,a")).toEqual(["a", "B"])
    expect(parseTags(undefined)).toEqual([])
    expect(parseTags(42)).toEqual([])
  })

  test("serializes as a single comma-separated string", () => {
    expect(serializeTags([" b ", "a", "A"])).toBe("b, a")
    expect(serializeTagsText(["b", "a"])).toBe("b, a")
  })

  test("writes without losing the other metadata and reads it back", () => {
    const next = withTags({ other: 1, [GROUP_KEY]: "Stories" }, ["billing", "review"])
    expect(next).toEqual({ other: 1, [GROUP_KEY]: "Stories", [TAGS_KEY]: "billing, review" })
    expect(typeof next[TAGS_KEY]).toBe("string")
    expect(tagsOf({ id: "s", metadata: next })).toEqual(["billing", "review"])
    expect(tagsOf({ id: "s", metadata: { [TAGS_KEY]: "a, b, a" } })).toEqual(["a", "b"])
  })

  test("suggestions use only the tags of the same project", () => {
    const sessions = [
      session("a", "x", { metadata: { [TAGS_KEY]: ["Review", "Stories"] } }),
      session("b", "y", { metadata: { [TAGS_KEY]: ["review", "Agenda"] } }),
      session("c", "z", {
        projectID: "p2",
        location: { directory: "/projects/b" },
        metadata: { [TAGS_KEY]: ["Admin"] },
      }),
    ]
    expect(knownTags(sessions, "project:p1")).toEqual(["Agenda", "Review", "Stories"])
    expect(knownTags(sessions, "project:p2")).toEqual(["Admin"])
  })

  test("merges the pending text (without Enter), with commas, duplicates and limits", () => {
    // The bug case: typing and clicking Save right away must not lose the tag.
    expect(mergePendingTags([], "billing")).toEqual(["billing"])
    expect(mergePendingTags([], "billing, finance")).toEqual(["billing", "finance"])

    // Keeps the current list order and ignores duplicates by case/accents.
    expect(mergePendingTags(["Billing"], "billing, Visão, visao, AGENDA")).toEqual([
      "Billing",
      "Visão",
      "AGENDA",
    ])
    expect(mergePendingTags(["a"], " , ,, ")).toEqual(["a"])

    // Count and per-tag length limits, same as the dialog.
    const many = mergePendingTags(
      Array.from({ length: MAX_TAGS }, (_, index) => `T${index}`),
      "extra, another",
    )
    expect(many).toHaveLength(MAX_TAGS)
    expect(mergePendingTags([], "x".repeat(MAX_TAG_LENGTH + 5))[0]).toHaveLength(MAX_TAG_LENGTH)

    // Does not change the received list.
    const current = ["a"]
    mergePendingTags(current, "b")
    expect(current).toEqual(["a"])
  })

  test("decides whether the list changed by comparing the normalized identity", () => {
    expect(tagsChanged([], [])).toBe(false)
    expect(tagsChanged(["Billing"], ["billing"])).toBe(false)
    expect(tagsChanged(["Visao"], ["visão"])).toBe(false)
    expect(tagsChanged([], ["billing"])).toBe(true)
    expect(tagsChanged(["billing"], [])).toBe(true)
    expect(tagsChanged(["a", "b"], ["b", "a"])).toBe(true)
    expect(tagsChanged(["a"], ["a", "b"])).toBe(true)
  })

  test("what was typed and saved at once becomes a chip and matches the search", () => {
    const pending = mergePendingTags([], "billing, finance")
    const metadata = withTags({ [GROUP_KEY]: "Context" }, pending)
    const saved: SessionLike = { id: "s", title: "Billing", metadata }

    // Metadata read writes a string and returns both tags (the row chips).
    expect(tagsOf(saved)).toEqual(["billing", "finance"])
    expect(metadata[GROUP_KEY]).toBe("Context")

    // Tag search right after saving, including combined with free text.
    expect(matchesQuery(saved, "#finance")).toBe(true)
    expect(matchesQuery(saved, "#finance billing")).toBe(true)
    expect(matchesQuery(saved, "#agenda")).toBe(false)
    expect(tagsChanged(tagsOf(saved), mergePendingTags(tagsOf(saved), ""))).toBe(false)
  })
})

describe("tag search", () => {
  const tagged = (id: string, title: string, tags: string[]): SessionLike =>
    session(id, title, { metadata: { [TAGS_KEY]: tags } })

  test("a # term filters by exact tag, ignoring case and accents", () => {
    expect(matchesQuery(tagged("a", "Billing", ["Visão"]), "#visao")).toBe(true)
    // "#visao general" is two things: exact tag "visao" + free text "general".
    expect(matchesQuery(tagged("a", "Billing", ["visao general"]), "#visao general")).toBe(false)
    expect(matchesQuery(tagged("a", "Billing", ["visao general"]), '#"visão general"')).toBe(true)
  })

  test("free text also matches the session tags", () => {
    expect(matchesQuery(tagged("a", "Billing", ["finance"]), "finance")).toBe(true)
    expect(matchesQuery(tagged("a", "Billing", ["finance"]), "agenda")).toBe(false)
  })

  test("free terms and tags combine in AND", () => {
    const item = tagged("a", "Billing finance", ["visao"])
    expect(matchesQuery(item, "finance #visao")).toBe(true)
    expect(matchesQuery(item, "finance #agenda")).toBe(false)
    expect(matchesQuery(item, "1234 #visao")).toBe(false)
    expect(matchesQuery(item, "finance billing")).toBe(true)
    expect(matchesQuery(item, "finance agenda")).toBe(false)
  })

  test("query parsing separates free terms and tags, with quotes", () => {
    expect(parseQuery('finance #Visão #"Tag with space"')).toEqual({
      free: ["finance"],
      tags: ["visao", "tag with space"],
    })
    expect(parseQuery("")).toEqual({ free: [], tags: [] })
    expect(parseQuery("#")).toEqual({ free: [], tags: [] })
  })

  test("the chip generates the query text, quoted when the tag has a space", () => {
    expect(tagQuery("Visão")).toBe("#Visão")
    expect(tagQuery("Tag with space")).toBe('#"Tag with space"')
    expect(tagQuery("  ")).toBe("")
  })

  test("the organizer search hides groups without a session with the tag", () => {
    const sections = buildProjects(
      [
        session("a", "[Stories] Billing", { metadata: { [TAGS_KEY]: ["finance"] } }),
        session("b", "[Reviews] Agenda", { metadata: { [TAGS_KEY]: ["other"] } }),
      ],
      state(),
      "#finance",
    )
    expect(sections).toHaveLength(1)
    expect(sections[0].groups.map((group) => group.label)).toEqual(["Stories"])
  })

  test("No group is also filtered by the search and by the tags", () => {
    const list = [
      session("a", "billing", { metadata: { [TAGS_KEY]: ["finance"] } }),
      session("b", "another subject", { metadata: { [TAGS_KEY]: ["agenda"] } }),
    ]
    const byTag = buildProjects(list, state(), "#finance")
    expect(byTag).toHaveLength(1)
    expect(byTag[0].groups.map((group) => group.label)).toEqual(["No group"])
    expect(byTag[0].groups[0].sessions.map((item) => item.id)).toEqual(["a"])

    const missing = buildProjects(list, state(), "unknown")
    expect(missing).toHaveLength(0)
  })
})

describe("tag color", () => {
  test("is deterministic and comes from the avatar palette", () => {
    const first = tagColorVariant("Billing")
    for (let index = 0; index < 10; index++) {
      expect(tagColorVariant("Billing")).toBe(first)
    }
    expect(tagColorVariant("billing")).toBe(first)
    expect(tagColorVariant("Visão")).toBe(tagColorVariant("visao"))
    expect(TAG_COLOR_VARIANTS).toContain(first)
    expect(PROJECT_AVATAR_VARIANTS).toContain(first)
  })
})

describe("group color", () => {
  const base = (patch: Partial<OrganizerState> = {}) => state(patch)

  test("writes and reads only in the owner project, without touching the group list", () => {
    const before = base()
    const next = setGroupColor(before, "project:p1", "Reviews", "green")
    expect(groupColorOf(next, "project:p1", "reviews")).toBe("green")
    expect(groupColorOf(next, "project:p2", "Reviews")).toBeUndefined()
    expect(next.groupMetaByProject?.["project:p2"]).toBeUndefined()
    expect(next.groups).toEqual(before.groups)
    expect(next.groupsByProject).toBeUndefined()
  })

  test("No color removes the project entry", () => {
    const withColor = setGroupColor(base(), "project:p1", "Stories", "red")
    const cleared = setGroupColor(withColor, "project:p1", "Stories", undefined)
    expect(groupColorOf(cleared, "project:p1", "Stories")).toBeUndefined()
    expect(groupColorOf(withColor, "project:p1", "Stories")).toBe("red")
  })

  test("renaming carries the color and deleting removes it, without touching the other project", () => {
    const before = setGroupColor(
      setGroupColor(
        base({
          groupsByProject: { "project:p1": ["Reviews", "Stories"], "project:p2": ["Reviews"] },
        }),
        "project:p1",
        "Reviews",
        "cyan",
      ),
      "project:p1",
      "Stories",
      "red",
    )
    const renamed = renameGroup(before, "project:p1", "Reviews", "Agenda")
    expect(groupColorOf(renamed, "project:p1", "Agenda")).toBe("cyan")
    expect(groupColorOf(renamed, "project:p1", "Reviews")).toBeUndefined()
    expect(groupColorOf(renamed, "project:p1", "Stories")).toBe("red")

    const removed = removeGroup(renamed, "project:p1", "Stories")
    expect(groupColorOf(removed, "project:p1", "Stories")).toBeUndefined()
    expect(groupColorOf(removed, "project:p1", "Agenda")).toBe("cyan")
  })

  test("the color reaches the built group, and No group never has one", () => {
    const colored = setGroupColor(base(), "project:p1", "Reviews", "pink")
    const groups = buildGroups([session("a", "[Reviews] x")], colored, "project:p1")
    expect(groups.find((group) => group.label === "Reviews")?.color).toBe("pink")
    expect(groups.find((group) => group.label === UNGROUPED_LABEL)?.color).toBeUndefined()
  })

  test("an old store without groupMetaByProject stays readable", () => {
    const decode = Schema.decodeUnknownSync(OrganizerSchema)
    const old = decode({ groups: [], order: [], collapsed: [] })
    expect(old.groupMetaByProject).toBeUndefined()
    expect(groupColorOf(old, "project:p1", "Reviews")).toBeUndefined()

    const value = decode({
      groups: [],
      order: [],
      collapsed: [],
      groupMetaByProject: { "project:p1": { reviews: { color: "green" } } },
    })
    expect(groupColorOf(value, "project:p1", "Reviews")).toBe("green")
  })
})

describe("group description", () => {
  test("writes, preserves line breaks and limits the size", () => {
    const next = setGroupDescription(state(), "project:p1", "Reviews", "  Line 1\r\nLine 2  ")
    expect(groupDescriptionOf(next, "project:p1", "Reviews")).toBe("Line 1\nLine 2")
    expect(groupDescriptionOf(next, "project:p2", "Reviews")).toBeUndefined()

    const long = setGroupDescription(state(), "project:p1", "Reviews", "x".repeat(MAX_GROUP_DESCRIPTION + 30))
    expect(groupDescriptionOf(long, "project:p1", "Reviews")).toHaveLength(MAX_GROUP_DESCRIPTION)
  })

  test("empty text removes the description and does not clear the color", () => {
    const before = setGroupColor(state(), "project:p1", "Stories", "blue")
    const described = setGroupDescription(before, "project:p1", "Stories", "billing scope")
    expect(groupColorOf(described, "project:p1", "Stories")).toBe("blue")
    const cleared = setGroupDescription(described, "project:p1", "Stories", "   ")
    expect(groupDescriptionOf(cleared, "project:p1", "Stories")).toBeUndefined()
    expect(groupColorOf(cleared, "project:p1", "Stories")).toBe("blue")
  })

  test("the normalized key ignores case, accents and repeated spaces", () => {
    const next = setGroupDescription(state(), "project:p1", "Visão  Geral", "aligned")
    expect(groupDescriptionOf(next, "project:p1", "visao geral")).toBe("aligned")
    expect(groupDescriptionOf(next, "project:p1", "VISÃO   GERAL")).toBe("aligned")
    expect(next.groupMetaByProject?.["project:p1"]?.["visao geral"]?.description).toBe("aligned")
  })

  test("renaming carries color and description together; deleting removes both", () => {
    const before = setGroupDescription(
      setGroupColor(state(), "project:p1", "Reviews", "cyan"),
      "project:p1",
      "Reviews",
      "agreed scope",
    )
    const renamed = renameGroup(before, "project:p1", "Reviews", "Agenda")
    expect(groupColorOf(renamed, "project:p1", "Agenda")).toBe("cyan")
    expect(groupDescriptionOf(renamed, "project:p1", "Agenda")).toBe("agreed scope")
    expect(groupDescriptionOf(renamed, "project:p1", "Reviews")).toBeUndefined()

    const removed = removeGroup(renamed, "project:p1", "Agenda")
    expect(groupColorOf(removed, "project:p1", "Agenda")).toBeUndefined()
    expect(groupDescriptionOf(removed, "project:p1", "Agenda")).toBeUndefined()
  })

  test("the description reaches the built group and No group never has one", () => {
    const described = setGroupDescription(state(), "project:p1", "Stories", "billing X")
    const groups = buildGroups([session("a", "[Stories] x"), session("b", "loose")], described, "project:p1")
    expect(groups.find((group) => group.label === "Stories")?.description).toBe("billing X")
    expect(groups.find((group) => group.label === UNGROUPED_LABEL)?.description).toBeUndefined()
  })

  test("an old store decodes without a description and the new one reads color + description", () => {
    const decode = Schema.decodeUnknownSync(OrganizerSchema)
    const old = decode({ groups: [], order: [], collapsed: [] })
    expect(old.groupMetaByProject).toBeUndefined()
    expect(groupDescriptionOf(old, "project:p1", "Stories")).toBeUndefined()

    const value = decode({
      groups: [],
      order: [],
      collapsed: [],
      groupMetaByProject: {
        "project:p1": { stories: { color: "red", description: "line 1\nline 2" } },
      },
    })
    expect(groupColorOf(value, "project:p1", "Stories")).toBe("red")
    expect(groupDescriptionOf(value, "project:p1", "Stories")).toBe("line 1\nline 2")
  })
})

describe("group name and editing", () => {
  test("empty and reserved names are rejected", () => {
    expect(groupNameError(state(), [], "project:p1", "   ")).toBe("empty")
    expect(groupNameError(state(), [], "project:p1", "[]")).toBe("empty")
    expect(groupNameError(state(), [], "project:p1", "No group")).toBe("reserved")
    expect(groupNameError(state(), [], "project:p1", " no   GROUP ")).toBe("reserved")
    expect(isReservedGroupName("NO GROUP")).toBe(true)
    expect(groupNameError(state(), [], "project:p1", "Agenda")).toBeUndefined()
  })

  test("the localized no-group label is also reserved", () => {
    expect(isReservedGroupName("Sem grupo", ["Sem grupo"])).toBe(true)
    expect(
      groupNameError(state(), [], "project:p1", "sem grupo", undefined, {
        reservedLabels: ["Sem grupo"],
      }),
    ).toBe("reserved")
    expect(groupNameError(state(), [], "project:p1", "Sem grupo")).toBeUndefined()
  })

  test("duplicates ignore case and accents within the same project", () => {
    const before = state({ groupsByProject: { "project:p1": ["Visão"] } })
    expect(groupNameError(before, [], "project:p1", "visao")).toBe("duplicate")
    expect(groupNameError(before, [], "project:p1", "  VISÃO  ")).toBe("duplicate")
  })

  test("the same name is allowed in another project", () => {
    const before = state({ groupsByProject: { "project:p1": ["Visão"] } })
    expect(groupNameError(before, [], "project:p2", "visao")).toBeUndefined()
  })

  test("a group used by a project session also counts as a duplicate", () => {
    const sessions = [session("a", "[Agenda] x", project("p1", "/projects/a"))]
    expect(groupNameError(state(), sessions, "project:p1", "agenda")).toBe("duplicate")
    expect(groupNameError(state(), sessions, "project:p2", "agenda")).toBeUndefined()
  })

  test("editing without changing the name does not report a duplicate", () => {
    const before = state({ groupsByProject: { "project:p1": ["Reviews", "Stories"] } })
    expect(groupNameError(before, [], "project:p1", "Reviews", "Reviews")).toBeUndefined()
    expect(groupNameError(before, [], "project:p1", "reviews", "Reviews")).toBeUndefined()
    expect(groupNameError(before, [], "project:p1", "Stories", "Reviews")).toBe("duplicate")
  })

  test("renaming through the form moves color and description", () => {
    const before = setGroupDescription(
      setGroupColor(state({ groupsByProject: { "project:p1": ["Reviews"] } }), "project:p1", "Reviews", "green"),
      "project:p1",
      "Reviews",
      "agreed scope",
    )
    const next = applyGroupEdit(before, "project:p1", "Reviews", {
      name: "Agenda",
      color: "green",
      description: "agreed scope",
    })
    expect(projectGroupsOf(next, "project:p1")).toEqual(["Agenda"])
    expect(groupColorOf(next, "project:p1", "Agenda")).toBe("green")
    expect(groupDescriptionOf(next, "project:p1", "Agenda")).toBe("agreed scope")
    expect(groupColorOf(next, "project:p1", "Reviews")).toBeUndefined()
  })

  test("editing without renaming only applies color and description", () => {
    const before = state({ groupsByProject: { "project:p1": ["Reviews"] } })
    const next = applyGroupEdit(before, "project:p1", "Reviews", {
      name: "Reviews",
      color: "red",
    })
    expect(projectGroupsOf(next, "project:p1")).toEqual(["Reviews"])
    expect(groupColorOf(next, "project:p1", "Reviews")).toBe("red")
    expect(groupDescriptionOf(next, "project:p1", "Reviews")).toBeUndefined()
    const cleared = applyGroupEdit(next, "project:p1", "Reviews", { name: "Reviews" })
    expect(groupColorOf(cleared, "project:p1", "Reviews")).toBeUndefined()
  })

  test("the 300-character limit applies to the description and the form", () => {
    const long = "x".repeat(MAX_GROUP_DESCRIPTION + 40)
    expect(cleanGroupDescription(long)).toHaveLength(MAX_GROUP_DESCRIPTION)
    expect(cleanGroupDescription("  line 1\r\nline 2  ")).toBe("line 1\nline 2")
    expect(cleanGroupDescription("   ")).toBeUndefined()
    const next = applyGroupEdit(state(), "project:p1", "Reviews", {
      name: "Reviews",
      description: long,
    })
    expect(groupDescriptionOf(next, "project:p1", "Reviews")).toHaveLength(MAX_GROUP_DESCRIPTION)
  })
})

describe("Groups side tab", () => {
  const now = new Date(2026, 11, 7, 15, 30).getTime()
  const dateLabels = { today: "today", yesterday: "yesterday" }

  test("compact date: time today, yesterday, month/day in the year and year outside it", () => {
    expect(formatPanelDate(new Date(2026, 11, 7, 9, 5).getTime(), now, dateLabels)).toBe("09:05")
    expect(formatPanelDate(new Date(2026, 11, 6, 18, 40).getTime(), now, dateLabels)).toBe("yesterday")
    expect(formatPanelDate(new Date(2026, 11, 4, 12).getTime(), now, dateLabels)).toBe("12/04")
    expect(formatPanelDate(new Date(2025, 11, 4, 12).getTime(), now, dateLabels)).toBe("12/04/25")
    expect(formatPanelDate(new Date(2026, 11, 4, 12).getTime(), now, dateLabels, "pt-BR")).toBe("04/12")
    expect(formatPanelDate(new Date(2025, 11, 4, 12).getTime(), now, dateLabels, "pt-BR")).toBe("04/12/25")
    expect(formatPanelDate(undefined, now, dateLabels)).toBe("—")
  })

  test("yesterday without a label falls back to the date", () => {
    const yesterday = new Date(2026, 11, 6, 18, 40).getTime()
    expect(formatPanelDate(yesterday, now, {})).toBe("12/06")
  })

  test("compact date with time: today only the time, yesterday, same year and another year", () => {
    const withTime = { withTime: true }
    const formata = (date: Date, locale = "en") =>
      formatPanelDate(date.getTime(), now, dateLabels, locale, withTime)
    expect(formata(new Date(2026, 11, 7, 9, 5))).toBe("09:05")
    expect(formata(new Date(2026, 11, 6, 18, 40))).toBe("yesterday 18:40")
    expect(formata(new Date(2026, 11, 4, 12, 30))).toBe("12/04 12:30")
    expect(formata(new Date(2025, 11, 4, 12, 30))).toBe("12/04/25 12:30")
    expect(formata(new Date(2026, 11, 4, 12, 30), "pt-BR")).toBe("04/12 12:30")
    expect(formata(new Date(2025, 11, 4, 12, 30), "pt-BR")).toBe("04/12/25 12:30")
  })

  test("compact date with time: missing or invalid date becomes a dash", () => {
    const withTime = { withTime: true }
    expect(formatPanelDate(undefined, now, dateLabels, "en", withTime)).toBe("—")
    expect(formatPanelDate(Number.NaN, now, dateLabels, "en", withTime)).toBe("—")
    expect(formatPanelDate(new Date(2026, 11, 6, 18, 40).getTime(), now, {}, "en", withTime)).toBe(
      "12/06 18:40",
    )
  })

  test("refresh only with the tab visible, no load in progress and outside the grace period", () => {
    expect(
      shouldRefreshPanel({ visible: true, loading: false, now, lastLoadedAt: now - PANEL_REFRESH_INTERVAL }),
    ).toBe(true)
    expect(shouldRefreshPanel({ visible: false, loading: false, now })).toBe(false)
    expect(shouldRefreshPanel({ visible: true, loading: true, now, lastLoadedAt: now - 60_000 })).toBe(false)
    expect(shouldRefreshPanel({ visible: true, loading: false, now })).toBe(true)
    expect(
      shouldRefreshPanel({ visible: true, loading: false, now, lastLoadedAt: now - PANEL_REFRESH_INTERVAL + 1 }),
    ).toBe(false)
  })

  test("focus and visibility use the short grace period", () => {
    const recent = now - PANEL_FOCUS_REFRESH_GAP + 100
    const stale = now - PANEL_FOCUS_REFRESH_GAP - 100
    expect(shouldRefreshPanel({ visible: true, loading: false, now, lastLoadedAt: recent })).toBe(false)
    expect(
      shouldRefreshPanel({
        visible: true,
        loading: false,
        now,
        lastLoadedAt: stale,
        minGap: PANEL_FOCUS_REFRESH_GAP,
      }),
    ).toBe(true)
  })

  test("the list signature changes with title, date, group, tags and archived state", () => {
    const base = [session("a", "[Stories] billing", { metadata: { [TAGS_KEY]: "finance" } })]
    expect(sessionListSignature(base)).toBe(sessionListSignature([...base]))
    expect(sessionListSignature([...base, session("b", "other")])).not.toBe(sessionListSignature(base))
    expect(sessionListSignature([{ ...base[0], title: "other" }])).not.toBe(sessionListSignature(base))
    expect(
      sessionListSignature([{ ...base[0], metadata: { [GROUP_KEY]: "Agenda", [TAGS_KEY]: "finance" } }]),
    ).not.toBe(sessionListSignature(base))
    expect(
      sessionListSignature([{ ...base[0], metadata: { [TAGS_KEY]: "agenda" } }]),
    ).not.toBe(sessionListSignature(base))
    expect(sessionListSignature([{ ...base[0], time: { updated: 2 } }])).not.toBe(
      sessionListSignature(base),
    )
    expect(sessionListSignature([{ ...base[0], time: { archived: 1 } }])).not.toBe(
      sessionListSignature(base),
    )
  })
})

describe("utilities", () => {
  test("project label and date", () => {
    expect(projectLabel(session("a", "x", { location: { directory: "/projects/reviews" } }))).toBe("reviews")
    expect(projectLabel(session("a", "x", { location: undefined }))).toBe("—")
    expect(projectLabel(session("a", "x", { location: undefined, directory: "/projects/other" }))).toBe("other")
    const ms = new Date(2026, 11, 4, 12).getTime()
    expect(formatDate(ms)).toBe("04/12")
    expect(formatDate(undefined)).toBe("")
  })

  test("short date with today, yesterday and an old date", () => {
    const now = new Date(2026, 11, 7, 15, 30).getTime()
    const dateLabels = { today: "today", yesterday: "yesterday" }
    expect(formatShortDateTime(new Date(2026, 11, 7, 9, 5).getTime(), now, dateLabels)).toBe("today 09:05")
    expect(formatShortDateTime(new Date(2026, 11, 6, 18, 40).getTime(), now, dateLabels)).toBe("yesterday 18:40")
    expect(formatShortDateTime(new Date(2026, 11, 4, 12).getTime(), now, dateLabels)).toBe("12/04/26 12:00")
    expect(formatShortDateTime(new Date(2026, 11, 4, 12).getTime(), now, dateLabels, "pt-BR")).toBe("04/12/26 12:00")
    expect(formatShortDateTime(undefined, now, dateLabels)).toBe("")
  })

  test("column date uses the short format and a dash when there is no date", () => {
    const now = new Date(2026, 11, 7, 15, 30).getTime()
    const dateLabels = { today: "today", yesterday: "yesterday" }
    expect(formatColumnDate(new Date(2026, 11, 7, 9, 5).getTime(), now, dateLabels)).toBe("today 09:05")
    expect(formatColumnDate(new Date(2026, 11, 4, 12).getTime(), now, dateLabels)).toBe("12/04/26 12:00")
    expect(formatColumnDate(new Date(2026, 11, 4, 12).getTime(), now, dateLabels, "pt-BR")).toBe("04/12/26 12:00")
    expect(formatColumnDate(undefined, now, dateLabels)).toBe("—")
  })

  test("full date for the tooltip", () => {
    const ms = new Date(2026, 11, 4, 12, 7).getTime()
    expect(formatFullDateTime(ms)).toBe("12/04/2026 12:07")
    expect(formatFullDateTime(ms, "pt-BR")).toBe("04/12/2026 12:07")
    expect(formatFullDateTime(undefined)).toBe("")
  })
})
