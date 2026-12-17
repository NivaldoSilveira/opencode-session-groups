// src/logic.ts
var GROUP_KEY = "session-groups.group";
var TAGS_KEY = "session-groups.tags";
var MAX_TAGS = 10;
var MAX_TAG_LENGTH = 24;
var MAX_GROUP_DESCRIPTION = 300;
var UNGROUPED_LABEL = "No group";
var UNKNOWN_PROJECT_KEY = "__no_project__";
var UNKNOWN_PROJECT_LABEL = "No project";
var DEFAULT_GROUPS = [];
function legacyKeysOf(options) {
  const group = options == null ? void 0 : options.legacyGroupKey;
  const tags = options == null ? void 0 : options.legacyTagsKey;
  return {
    group: typeof group === "string" && group.trim() ? group.trim() : void 0,
    tags: typeof tags === "string" && tags.trim() ? tags.trim() : void 0
  };
}
function defaultGroupsOf(options) {
  const raw = options == null ? void 0 : options.defaultGroups;
  if (!Array.isArray(raw)) return [];
  const names = [];
  const seen = /* @__PURE__ */ new Set();
  for (const item of raw) {
    if (typeof item !== "string") continue;
    const name = cleanGroupName(item);
    if (!name) continue;
    const key = normalize(name);
    if (seen.has(key)) continue;
    seen.add(key);
    names.push(name);
  }
  return names;
}
function slashCommandName(locale) {
  return String(locale != null ? locale : "").toLowerCase().startsWith("pt") ? "grupos" : "groups";
}
var PROJECT_AVATAR_VARIANTS = [
  "orange",
  "yellow",
  "cyan",
  "green",
  "red",
  "pink",
  "blue",
  "purple",
  "gray"
];
function projectAvatarVariant(color) {
  if (color === "mint") return "cyan";
  if (color === "lime") return "green";
  return PROJECT_AVATAR_VARIANTS.includes(color != null ? color : "") ? color : "gray";
}
function projectInitial(name) {
  var _a, _b;
  const value = (name != null ? name : "").trim();
  if (!value) return "?";
  const segmenter = typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter(void 0, { granularity: "grapheme" }) : void 0;
  const first = segmenter ? (_b = (_a = segmenter.segment(value)[Symbol.iterator]().next().value) == null ? void 0 : _a.segment) != null ? _b : Array.from(value)[0] : Array.from(value)[0];
  return (first != null ? first : "?").toLocaleUpperCase();
}
var DEFAULT_SORT = "updated";
var PREFIX = /^\s*\[([^\]]{1,40})\]/;
function parsePrefix(title) {
  if (!title) return void 0;
  const match = title.match(PREFIX);
  if (!match) return void 0;
  const name = match[1].trim().replace(/\s+/g, " ");
  return name || void 0;
}
function groupOf(session, legacy = {}) {
  var _a, _b, _c;
  const raw = (_a = session.metadata) == null ? void 0 : _a[GROUP_KEY];
  if (typeof raw === "string") return raw.trim();
  if (legacy.group) {
    const old = (_b = session.metadata) == null ? void 0 : _b[legacy.group];
    if (typeof old === "string") return old.trim();
  }
  return (_c = parsePrefix(session.title)) != null ? _c : "";
}
function withGroup(metadata, group) {
  const next = { ...metadata != null ? metadata : {} };
  next[GROUP_KEY] = group.trim();
  return next;
}
function normalize(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}
function compareGroupNames(a, b) {
  const byNormalized = normalize(a).localeCompare(normalize(b), "pt-BR");
  if (byNormalized !== 0) return byNormalized;
  return a.localeCompare(b, "pt-BR");
}
function sortGroupNames(names) {
  return [...names].sort(compareGroupNames);
}
function cleanTag(value) {
  return value.replace(/[#,"]/g, " ").replace(/\s+/g, " ").trim().slice(0, MAX_TAG_LENGTH).trim();
}
function normalizeTag(value) {
  return normalize(cleanTag(value));
}
function normalizeTags(value) {
  const candidates = Array.isArray(value) ? value.filter((item) => typeof item === "string") : typeof value === "string" ? value.split(",") : [];
  const tags = [];
  const seen = /* @__PURE__ */ new Set();
  for (const item of candidates) {
    if (tags.length >= MAX_TAGS) break;
    const tag = cleanTag(item);
    if (!tag) continue;
    const key = normalizeTag(tag);
    if (seen.has(key)) continue;
    seen.add(key);
    tags.push(tag);
  }
  return tags;
}
function serializeTags(tags) {
  return normalizeTags(tags).join(", ");
}
function tagsOf(session, legacy = {}) {
  const metadata = session.metadata;
  if (!metadata) return [];
  if (TAGS_KEY in metadata) return normalizeTags(metadata[TAGS_KEY]);
  if (legacy.tags && legacy.tags in metadata) return normalizeTags(metadata[legacy.tags]);
  return [];
}
function withTags(metadata, tags) {
  const next = { ...metadata != null ? metadata : {} };
  next[TAGS_KEY] = serializeTags(tags);
  return next;
}
function mergePendingTags(current, pending) {
  const tags = [];
  const seen = /* @__PURE__ */ new Set();
  const push = (value) => {
    if (tags.length >= MAX_TAGS) return;
    const tag = cleanTag(value);
    if (!tag) return;
    const key = normalizeTag(tag);
    if (seen.has(key)) return;
    seen.add(key);
    tags.push(tag);
  };
  for (const tag of current) push(tag);
  for (const part of pending.split(",")) push(part);
  return tags;
}
function tagsChanged(current, next) {
  const before = current.map(normalizeTag);
  const after = next.map(normalizeTag);
  if (before.length !== after.length) return true;
  return before.some((tag, index) => tag !== after[index]);
}
function knownTags(sessions, projectKey, legacy = {}) {
  const seen = /* @__PURE__ */ new Set();
  const tags = [];
  for (const session of sessions) {
    if (projectKeyOf(session) !== projectKey) continue;
    for (const tag of tagsOf(session, legacy)) {
      const key = normalizeTag(tag);
      if (seen.has(key)) continue;
      seen.add(key);
      tags.push(tag);
    }
  }
  return sortGroupNames(tags);
}
var TAG_COLOR_VARIANTS = PROJECT_AVATAR_VARIANTS;
function tagColorVariant(tag) {
  const key = normalizeTag(tag);
  let hash = 2166136261;
  for (let index = 0; index < key.length; index++) {
    hash ^= key.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  const slot = (hash >>> 0) % TAG_COLOR_VARIANTS.length;
  return TAG_COLOR_VARIANTS[slot];
}
function tagQuery(tag) {
  const clean = cleanTag(tag);
  if (!clean) return "";
  return /\s/.test(clean) ? `#"${clean}"` : `#${clean}`;
}
var QUERY_TOKEN = /#?"[^"]*"|#?\S+/g;
function parseQuery(query) {
  var _a;
  const terms = { free: [], tags: [] };
  const tokens = (_a = (query != null ? query : "").match(QUERY_TOKEN)) != null ? _a : [];
  for (const token of tokens) {
    const quoted = token.includes('"');
    const unquoted = quoted ? token.replace(/"/g, "") : token;
    if (unquoted.startsWith("#")) {
      const tag = normalizeTag(unquoted.slice(1));
      if (tag && !terms.tags.includes(tag)) terms.tags.push(tag);
      continue;
    }
    const free = normalize(unquoted);
    if (free && !terms.free.includes(free)) terms.free.push(free);
  }
  return terms;
}
function matchesQuery(session, query, extra = [], legacy = {}) {
  var _a;
  const terms = parseQuery(query);
  if (terms.free.length === 0 && terms.tags.length === 0) return true;
  const tags = tagsOf(session, legacy);
  const haystack = normalize([(_a = session.title) != null ? _a : "", ...extra, ...tags].join(" "));
  if (!terms.free.every((term) => haystack.includes(term))) return false;
  if (terms.tags.length === 0) return true;
  const keys = new Set(tags.map(normalizeTag));
  return terms.tags.every((tag) => keys.has(tag));
}
function normalizeDirectory(value) {
  return value.trim().replace(/\\/g, "/").replace(/\/{2,}/g, "/").replace(/\/+$/, "").toLowerCase();
}
function directoryOf(session) {
  var _a, _b;
  const raw = (_b = (_a = session.location) == null ? void 0 : _a.directory) != null ? _b : session.directory;
  if (typeof raw !== "string") return void 0;
  const clean = raw.trim().replace(/[\\/]+$/, "");
  return clean || void 0;
}
function projectKeyOf(session) {
  const id = typeof session.projectID === "string" ? session.projectID.trim() : "";
  if (id) return `project:${id}`;
  const directory = directoryOf(session);
  if (directory) return `dir:${normalizeDirectory(directory)}`;
  return UNKNOWN_PROJECT_KEY;
}
function projectGroupsOf(state, projectKey) {
  var _a;
  const own = (_a = state.groupsByProject) == null ? void 0 : _a[projectKey];
  return own != null ? own : state.groups;
}
function projectOrderOf(state, projectKey) {
  var _a;
  const own = (_a = state.orderByProject) == null ? void 0 : _a[projectKey];
  return own != null ? own : state.order;
}
function projectCollapsedOf(state, projectKey) {
  var _a;
  const own = (_a = state.collapsedByProject) == null ? void 0 : _a[projectKey];
  return own != null ? own : state.collapsed;
}
function isProjectCollapsed(state, projectKey) {
  var _a;
  return ((_a = state.collapsedProjects) != null ? _a : []).includes(projectKey);
}
function groupMetaKey(name) {
  return normalize(String(name != null ? name : "").replace(/\s+/g, " "));
}
function groupMetaOf(state, projectKey, name) {
  var _a, _b, _c;
  const key = groupMetaKey(name);
  if (!key) return {};
  return (_c = (_b = (_a = state.groupMetaByProject) == null ? void 0 : _a[projectKey]) == null ? void 0 : _b[key]) != null ? _c : {};
}
function groupColorOf(state, projectKey, name) {
  const color = groupMetaOf(state, projectKey, name).color;
  return PROJECT_AVATAR_VARIANTS.includes(color != null ? color : "") ? color : void 0;
}
function withGroupMeta(state, projectKey, name, meta) {
  var _a, _b, _c;
  const key = groupMetaKey(name);
  if (!key) return state;
  const project = { ...(_b = (_a = state.groupMetaByProject) == null ? void 0 : _a[projectKey]) != null ? _b : {} };
  const clean = {};
  if (meta.color) clean.color = meta.color;
  if (meta.description) clean.description = meta.description;
  if (clean.color || clean.description) project[key] = clean;
  else delete project[key];
  return {
    ...state,
    groupMetaByProject: { ...(_c = state.groupMetaByProject) != null ? _c : {}, [projectKey]: project }
  };
}
function setGroupColor(state, projectKey, name, color) {
  const current = groupMetaOf(state, projectKey, name);
  return withGroupMeta(state, projectKey, name, { ...current, color });
}
function cleanGroupDescription(value) {
  const clean = (value != null ? value : "").replace(/\r\n/g, "\n").trim().slice(0, MAX_GROUP_DESCRIPTION);
  return clean || void 0;
}
function setGroupDescription(state, projectKey, name, description) {
  const current = groupMetaOf(state, projectKey, name);
  return withGroupMeta(state, projectKey, name, {
    ...current,
    description: cleanGroupDescription(description)
  });
}
function moveGroupMeta(state, projectKey, from, to) {
  var _a, _b, _c, _d;
  const fromKey = groupMetaKey(from);
  const toKey = groupMetaKey(to);
  if (!fromKey || !toKey || fromKey === toKey) return state;
  const project = { ...(_b = (_a = state.groupMetaByProject) == null ? void 0 : _a[projectKey]) != null ? _b : {} };
  const meta = project[fromKey];
  if (!meta) return state;
  delete project[fromKey];
  project[toKey] = { ...(_c = project[toKey]) != null ? _c : {}, ...meta };
  return {
    ...state,
    groupMetaByProject: { ...(_d = state.groupMetaByProject) != null ? _d : {}, [projectKey]: project }
  };
}
function removeGroupMeta(state, projectKey, name) {
  var _a, _b, _c;
  const key = groupMetaKey(name);
  if (!key) return state;
  const project = { ...(_b = (_a = state.groupMetaByProject) == null ? void 0 : _a[projectKey]) != null ? _b : {} };
  if (!(key in project)) return state;
  delete project[key];
  return {
    ...state,
    groupMetaByProject: { ...(_c = state.groupMetaByProject) != null ? _c : {}, [projectKey]: project }
  };
}
function defaultDirection(field) {
  return field === "title" ? "asc" : "desc";
}
function sortFieldOf(state) {
  var _a;
  return (_a = state.sort) != null ? _a : DEFAULT_SORT;
}
function sortDirectionOf(state) {
  var _a;
  return (_a = state.direction) != null ? _a : defaultDirection(sortFieldOf(state));
}
function setSortField(state, field) {
  return { ...state, sort: field, direction: defaultDirection(field) };
}
function toggleSortDirection(state) {
  return {
    ...state,
    sort: sortFieldOf(state),
    direction: sortDirectionOf(state) === "asc" ? "desc" : "asc"
  };
}
function clickSortHeader(state, field) {
  if (sortFieldOf(state) === field) return toggleSortDirection(state);
  return setSortField(state, field);
}
function sessionTime(session, field) {
  var _a;
  const value = (_a = session.time) == null ? void 0 : _a[field];
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) return void 0;
  return value;
}
function tieBreak(a, b) {
  var _a, _b;
  const byTitle = normalize((_a = a.title) != null ? _a : "").localeCompare(normalize((_b = b.title) != null ? _b : ""), "pt-BR");
  if (byTitle !== 0) return byTitle;
  return a.id.localeCompare(b.id);
}
function sortSessions(sessions, field = DEFAULT_SORT, direction = defaultDirection(field)) {
  const factor = direction === "asc" ? 1 : -1;
  return [...sessions].sort((a, b) => {
    var _a, _b;
    if (field === "title") {
      const byTitle = normalize((_a = a.title) != null ? _a : "").localeCompare(normalize((_b = b.title) != null ? _b : ""), "pt-BR");
      if (byTitle !== 0) return byTitle * factor;
      return a.id.localeCompare(b.id);
    }
    const left = sessionTime(a, field);
    const right = sessionTime(b, field);
    if (left === void 0 && right === void 0) return tieBreak(a, b);
    if (left === void 0) return 1;
    if (right === void 0) return -1;
    if (left !== right) return (left - right) * factor;
    return tieBreak(a, b);
  });
}
function knownGroups(state, sessions, projectKey, legacy = {}) {
  const seen = /* @__PURE__ */ new Set();
  const names = [];
  const push = (name) => {
    const clean = name.trim();
    if (!clean) return;
    const id = normalize(clean);
    if (seen.has(id)) return;
    seen.add(id);
    names.push(clean);
  };
  projectGroupsOf(state, projectKey).forEach(push);
  sessions.forEach((session) => {
    if (projectKeyOf(session) !== projectKey) return;
    push(groupOf(session, legacy));
  });
  return sortGroupNames(names);
}
function buildGroups(sessions, state, projectKey, query = "", options = {}) {
  var _a, _b;
  const legacy = (_a = options.legacy) != null ? _a : {};
  const ungroupedLabel = (_b = options.ungroupedLabel) != null ? _b : UNGROUPED_LABEL;
  const projectSessions = sessions.filter((session) => projectKeyOf(session) === projectKey);
  const names = knownGroups(state, projectSessions, projectKey, legacy);
  const buckets = /* @__PURE__ */ new Map();
  for (const name of names) {
    const meta = groupMetaOf(state, projectKey, name);
    buckets.set(normalize(name), {
      key: name,
      label: name,
      projectKey,
      collapsed: false,
      sessions: [],
      color: groupColorOf(state, projectKey, name),
      description: meta.description
    });
  }
  const ungrouped = {
    key: "",
    label: ungroupedLabel,
    projectKey,
    collapsed: false,
    sessions: []
  };
  for (const session of sortSessions(projectSessions, sortFieldOf(state), sortDirectionOf(state))) {
    const group = groupOf(session, legacy);
    const bucket = group ? buckets.get(normalize(group)) : ungrouped;
    if (!bucket) continue;
    bucket.sessions.push(session);
  }
  const collapse = new Set(projectCollapsedOf(state, projectKey).map(normalize));
  const declared = projectGroupsOf(state, projectKey);
  const search = normalize(query);
  const result = [];
  for (const bucket of buckets.values()) {
    bucket.collapsed = search ? false : collapse.has(normalize(bucket.key));
    if (search) {
      bucket.sessions = bucket.sessions.filter(
        (session) => matchesQuery(session, query, [projectLabel(session), bucket.label], legacy)
      );
      if (bucket.sessions.length === 0) continue;
    } else if (bucket.sessions.length === 0 && !declared.some((g) => normalize(g) === normalize(bucket.key))) {
      continue;
    }
    result.push(bucket);
  }
  result.sort((a, b) => compareGroupNames(a.label, b.label));
  ungrouped.collapsed = search ? false : collapse.has(normalize(UNGROUPED_LABEL));
  if (search) {
    ungrouped.sessions = ungrouped.sessions.filter(
      (session) => matchesQuery(session, query, [projectLabel(session), ungrouped.label], legacy)
    );
  }
  if (!search) {
    result.push(ungrouped);
  } else if (ungrouped.sessions.length) {
    result.push(ungrouped);
  }
  return result;
}
function projectSectionLabel(projectKey, sessions, unknownLabel) {
  var _a;
  if (projectKey === UNKNOWN_PROJECT_KEY) return unknownLabel;
  const candidates = [];
  for (const session of sessions) {
    const directory = directoryOf(session);
    if (!directory) continue;
    const parts = directory.split(/[\\/]/);
    const label = parts[parts.length - 1];
    if (label) candidates.push({ directory, label });
  }
  if (candidates.length > 0) {
    candidates.sort(
      (a, b) => a.directory.length !== b.directory.length ? a.directory.length - b.directory.length : a.directory.localeCompare(b.directory, "pt-BR")
    );
    return candidates[0].label;
  }
  const id = (_a = sessions.find((session) => session.projectID)) == null ? void 0 : _a.projectID;
  return id ? id : unknownLabel;
}
function buildProjects(sessions, state, query = "", options = {}) {
  var _a;
  const byProject = /* @__PURE__ */ new Map();
  for (const session of sessions) {
    const key = projectKeyOf(session);
    const list = byProject.get(key);
    if (list) list.push(session);
    else byProject.set(key, [session]);
  }
  const unknownLabel = (_a = options.unknownProjectLabel) != null ? _a : UNKNOWN_PROJECT_LABEL;
  const search = normalize(query);
  const sections = [];
  for (const [key, projectSessions] of byProject) {
    const groups = buildGroups(projectSessions, state, key, query, {
      legacy: options.legacy,
      ungroupedLabel: options.ungroupedLabel
    });
    if (search && groups.length === 0) continue;
    const count = groups.reduce((total, bucket) => total + bucket.sessions.length, 0);
    sections.push({
      key,
      label: projectSectionLabel(key, projectSessions, unknownLabel),
      collapsed: isProjectCollapsed(state, key),
      count,
      groups
    });
  }
  sections.sort((a, b) => {
    if (a.key === UNKNOWN_PROJECT_KEY) return 1;
    if (b.key === UNKNOWN_PROJECT_KEY) return -1;
    return compareGroupNames(a.label, b.label) || a.key.localeCompare(b.key);
  });
  return sections;
}
function projectLabel(session) {
  const directory = directoryOf(session);
  if (!directory) return "\u2014";
  const parts = directory.split(/[\\/]/);
  return parts[parts.length - 1] || directory;
}
var pad2 = (value) => String(value).padStart(2, "0");
var isEnglish = (locale) => String(locale).toLowerCase().startsWith("en");
function dayNumber(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}
function shortDate(date, locale) {
  const day = pad2(date.getDate());
  const month = pad2(date.getMonth() + 1);
  const year = String(date.getFullYear()).slice(-2);
  return isEnglish(locale) ? `${month}/${day}/${year}` : `${day}/${month}/${year}`;
}
function fullDate(date, locale) {
  const day = pad2(date.getDate());
  const month = pad2(date.getMonth() + 1);
  const year = String(date.getFullYear());
  return isEnglish(locale) ? `${month}/${day}/${year}` : `${day}/${month}/${year}`;
}
function formatShortDateTime(ms, now = Date.now(), labels = {}, locale = "en") {
  if (!ms || !Number.isFinite(ms)) return "";
  const date = new Date(ms);
  const time = `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
  const days = Math.round((dayNumber(new Date(now)) - dayNumber(date)) / 864e5);
  if (days === 0 && labels.today) return `${labels.today} ${time}`;
  if (days === 1 && labels.yesterday) return `${labels.yesterday} ${time}`;
  return `${shortDate(date, locale)} ${time}`;
}
function formatColumnDate(ms, now = Date.now(), labels = {}, locale = "en") {
  return formatShortDateTime(ms, now, labels, locale) || "\u2014";
}
function formatFullDateTime(ms, locale = "en") {
  if (!ms || !Number.isFinite(ms)) return "";
  const date = new Date(ms);
  return `${fullDate(date, locale)} ${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}
function cleanGroupName(value) {
  return value.replace(/[[\]]/g, " ").replace(/\s+/g, " ").trim().slice(0, 40);
}
function isReservedGroupName(value, extraLabels = []) {
  const key = normalize(cleanGroupName(value));
  return [UNGROUPED_LABEL, ...extraLabels].some((label) => normalize(label) === key);
}
function groupNameError(state, sessions, projectKey, value, self, options = {}) {
  const name = cleanGroupName(value);
  if (!name) return "empty";
  if (isReservedGroupName(name, options.reservedLabels)) return "reserved";
  const key = normalize(name);
  const own = self ? normalize(cleanGroupName(self)) : void 0;
  const taken = knownGroups(state, sessions, projectKey, options.legacy).some((group) => {
    const candidate = normalize(group);
    return candidate === key && candidate !== own;
  });
  return taken ? "duplicate" : void 0;
}
function applyGroupEdit(state, projectKey, from, edit) {
  const name = cleanGroupName(edit.name);
  if (!name) return state;
  let next = state;
  if (normalize(name) !== normalize(cleanGroupName(from))) {
    next = renameGroup(next, projectKey, from, name);
  }
  next = setGroupColor(next, projectKey, name, edit.color);
  next = setGroupDescription(next, projectKey, name, edit.description);
  return next;
}
function withProjectList(state, field, projectKey, list) {
  var _a;
  return { ...(_a = state[field]) != null ? _a : {}, [projectKey]: list };
}
function addGroup(state, projectKey, value) {
  const name = cleanGroupName(value);
  if (!name) return state;
  const current = projectGroupsOf(state, projectKey);
  if (current.some((group) => normalize(group) === normalize(name))) return state;
  return {
    ...state,
    groupsByProject: withProjectList(state, "groupsByProject", projectKey, [...current, name])
  };
}
function renameGroup(state, projectKey, from, value) {
  const to = cleanGroupName(value);
  if (!to || to === from) return state;
  const same = (group) => normalize(group) === normalize(from);
  const groups = projectGroupsOf(state, projectKey).map((group) => same(group) ? to : group);
  const order = projectOrderOf(state, projectKey).map((group) => same(group) ? to : group);
  const collapsed = projectCollapsedOf(state, projectKey).map((group) => same(group) ? to : group);
  const moved = moveGroupMeta(
    {
      ...state,
      groupsByProject: withProjectList(state, "groupsByProject", projectKey, groups),
      orderByProject: withProjectList(state, "orderByProject", projectKey, order),
      collapsedByProject: withProjectList(state, "collapsedByProject", projectKey, collapsed)
    },
    projectKey,
    from,
    to
  );
  return moved;
}
function removeGroup(state, projectKey, value) {
  const same = (group) => normalize(group) === normalize(value);
  return removeGroupMeta(
    {
      ...state,
      groupsByProject: withProjectList(
        state,
        "groupsByProject",
        projectKey,
        projectGroupsOf(state, projectKey).filter((group) => !same(group))
      ),
      orderByProject: withProjectList(
        state,
        "orderByProject",
        projectKey,
        projectOrderOf(state, projectKey).filter((group) => !same(group))
      ),
      collapsedByProject: withProjectList(
        state,
        "collapsedByProject",
        projectKey,
        projectCollapsedOf(state, projectKey).filter((group) => !same(group))
      )
    },
    projectKey,
    value
  );
}
function toggleCollapsed(state, projectKey, value) {
  const same = (group) => normalize(group) === normalize(value);
  const current = projectCollapsedOf(state, projectKey);
  const exists = current.some(same);
  const next = exists ? current.filter((group) => !same(group)) : [...current, value];
  return {
    ...state,
    collapsedByProject: withProjectList(state, "collapsedByProject", projectKey, next)
  };
}
function toggleProjectCollapsed(state, projectKey) {
  var _a;
  const current = (_a = state.collapsedProjects) != null ? _a : [];
  const exists = current.includes(projectKey);
  return {
    ...state,
    collapsedProjects: exists ? current.filter((key) => key !== projectKey) : [...current, projectKey]
  };
}
function tagsHiddenOf(state, projectKey) {
  var _a;
  return ((_a = state.hideTagsByProject) != null ? _a : []).includes(projectKey);
}
function toggleTagsHidden(state, projectKey) {
  var _a;
  const current = (_a = state.hideTagsByProject) != null ? _a : [];
  const next = current.includes(projectKey) ? current.filter((key) => key !== projectKey) : [...current, projectKey];
  return { ...state, hideTagsByProject: next };
}
function formatPanelDate(ms, now = Date.now(), labels = {}, locale = "en", options = {}) {
  if (!ms || !Number.isFinite(ms)) return "\u2014";
  const date = new Date(ms);
  const time = `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
  const days = Math.round((dayNumber(new Date(now)) - dayNumber(date)) / 864e5);
  if (days === 0) return time;
  const suffix = options.withTime ? ` ${time}` : "";
  if (days === 1 && labels.yesterday) return `${labels.yesterday}${suffix}`;
  if (date.getFullYear() === new Date(now).getFullYear()) {
    return `${isEnglish(locale) ? `${pad2(date.getMonth() + 1)}/${pad2(date.getDate())}` : `${pad2(date.getDate())}/${pad2(date.getMonth() + 1)}`}${suffix}`;
  }
  return `${shortDate(date, locale)}${suffix}`;
}

// src/i18n.ts
var pt = {
  "organizer.command": "Organizar sess\xF5es",
  "organizer.command.description": "Agrupar as sess\xF5es por projeto e por fun\xE7\xE3o",
  "organizer.titlebar.window.label": "Grupos (janela)",
  "organizer.titlebar.window.title": "Abrir grupos em janela",
  "organizer.titlebar.tab.label": "Grupos (aba)",
  "organizer.titlebar.tab.title": "Abrir grupos na aba lateral",
  "organizer.titlebar.panelFailed": "N\xE3o foi poss\xEDvel abrir a aba Grupos.",
  "organizer.titlebar.panelFailed.description": "Abrindo o di\xE1logo Organizar sess\xF5es.",
  "organizer.panel.title": "Grupos",
  "organizer.command.openPanel": "Abrir aba Grupos",
  "organizer.command.openPanel.description": "Abre o painel lateral na aba de grupos",
  "organizer.command.openPanel.keywords": "abrir aba grupos painel lateral groups panel tab",
  "organizer.command.openPanel.noSession": "Abra uma sess\xE3o para ver os grupos no painel lateral.",
  "organizer.refresh": "Atualizar lista",
  "organizer.command.moveCurrent": "Mover sess\xE3o atual para grupo\u2026",
  "organizer.command.moveCurrent.description": "Escolhe o grupo da sess\xE3o aberta",
  "organizer.command.editTagsCurrent": "Editar tags da sess\xE3o atual\u2026",
  "organizer.command.editTagsCurrent.description": "Escolhe as tags da sess\xE3o aberta",
  "organizer.title": "Organizar sess\xF5es",
  "organizer.description": "Grupos virtuais por fun\xE7\xE3o. A sess\xE3o n\xE3o sai do projeto.",
  "organizer.ungrouped": "Sem grupo",
  "organizer.close": "Fechar",
  "organizer.loading": "Carregando sess\xF5es\u2026",
  "organizer.error": "N\xE3o foi poss\xEDvel carregar as sess\xF5es.",
  "organizer.retry": "Tentar de novo",
  "organizer.empty": "Nenhuma sess\xE3o ainda.",
  "organizer.noResults": "Nenhuma sess\xE3o encontrada.",
  "organizer.untitled": "(sem t\xEDtulo)",
  "organizer.noServer": "Servidor do app n\xE3o encontrado.",
  "organizer.writeFailed": "N\xE3o foi poss\xEDvel salvar a altera\xE7\xE3o.",
  "organizer.search.label": "Buscar",
  "organizer.search.placeholder": "T\xEDtulo, grupo, tag ou pasta\u2026",
  "organizer.search.placeholder.panel": "Buscar\u2026",
  "organizer.sort.label": "Ordenar por",
  "organizer.sort.updated": "\xDAltima altera\xE7\xE3o",
  "organizer.sort.created": "Data de cria\xE7\xE3o",
  "organizer.sort.title": "T\xEDtulo (A\u2013Z)",
  "organizer.sort.short.updated": "Alterada",
  "organizer.sort.short.created": "Criada",
  "organizer.sort.short.title": "T\xEDtulo",
  "organizer.sort.asc": "crescente",
  "organizer.sort.desc": "decrescente",
  "organizer.sort.invert": "Inverter dire\xE7\xE3o",
  "organizer.sort.tooltip": "Dire\xE7\xE3o: {direction}. Clique para inverter.",
  "organizer.columns.title": "T\xEDtulo",
  "organizer.columns.tags": "Tags",
  "organizer.columns.created": "Criada",
  "organizer.columns.updated": "Alterada",
  "organizer.columns.sort": "Clique para ordenar por {column}",
  "organizer.columns.sortActive": "{column}: {direction}. Clique para inverter.",
  "organizer.date.today": "hoje",
  "organizer.date.yesterday": "ontem",
  "organizer.row.created": "Criada",
  "organizer.row.updated": "Alterada",
  "organizer.row.datesAria": "Datas de cria\xE7\xE3o e de altera\xE7\xE3o",
  "organizer.row.createdAt": "Criada em {date}",
  "organizer.row.updatedAt": "Alterada em {date}",
  "organizer.project.unknown": "Sem projeto",
  "organizer.project.sessions": "{count} sess\xE3o(\xF5es) neste projeto",
  "organizer.project.newGroupTitle": "Criar um grupo neste projeto",
  "organizer.project.newGroup": "Novo grupo",
  "organizer.project.tags.show": "Mostrar tags",
  "organizer.project.tags.hide": "Ocultar tags",
  "organizer.newGroup": "Novo grupo",
  "organizer.newGroup.title": "Novo grupo",
  "organizer.newGroup.description": "O grupo fica vazio neste projeto at\xE9 voc\xEA mover uma sess\xE3o dele para c\xE1.",
  "organizer.newGroup.placeholder": "Ex.: Revis\xF5es",
  "organizer.move.title": "Mover para grupo",
  "organizer.move.placeholder": "Escolha o grupo",
  "organizer.move.groups": "Grupos",
  "organizer.move.other": "Outros",
  "organizer.move.new": "Novo grupo\u2026",
  "organizer.movedTo": "Movida para {group}.",
  "organizer.movedToNone": "Movida para Sem grupo.",
  "organizer.group.edit": "Editar grupo",
  "organizer.group.edit.title": "Editar grupo",
  "organizer.group.edit.description": "Mude o nome, a cor e a descri\xE7\xE3o do grupo neste projeto.",
  "organizer.group.name.label": "Nome",
  "organizer.group.name.placeholder": "Ex.: Revis\xF5es",
  "organizer.group.name.empty": "Informe um nome para o grupo.",
  "organizer.group.name.reserved": "\u201C{label}\u201D \xE9 reservado para as sess\xF5es sem grupo.",
  "organizer.group.name.duplicate": "J\xE1 existe um grupo com esse nome neste projeto.",
  "organizer.group.color.label": "Cor",
  "organizer.color.none": "Sem cor",
  "organizer.group.description.label": "Descri\xE7\xE3o",
  "organizer.group.description.placeholder": "Ex.: combinado na reuni\xE3o de ontem\u2026",
  "organizer.group.description.aria": "Descri\xE7\xE3o do grupo",
  "organizer.group.description.counter": "{count}/{max} caracteres",
  "organizer.group.save": "Salvar",
  "organizer.group.cancel": "Cancelar",
  "organizer.group.created": "Grupo criado.",
  "organizer.group.updated": "Grupo atualizado.",
  "organizer.group.delete": "Excluir grupo",
  "organizer.group.delete.description": "O grupo \u201C{name}\u201D ser\xE1 exclu\xEDdo e as {count} sess\xE3o(\xF5es) dele v\xE3o para Sem grupo. As sess\xF5es n\xE3o s\xE3o apagadas.",
  "organizer.group.delete.confirm": "Excluir grupo",
  "organizer.group.deleted": "Grupo exclu\xEDdo.",
  "organizer.tags.title": "Editar tags",
  "organizer.tags.description": "At\xE9 {max} tags por sess\xE3o. Enter adiciona; clique na tag para remover.",
  "organizer.tags.label": "Nova tag",
  "organizer.tags.placeholder": "Ex.: cobran\xE7a (at\xE9 {max} caracteres)",
  "organizer.tags.empty": "Sem tags nesta sess\xE3o.",
  "organizer.tags.suggestions": "J\xE1 usadas neste projeto",
  "organizer.tags.remove": "Remover a tag {tag}",
  "organizer.tags.filter": "Filtrar pela tag {tag}",
  "organizer.tags.limit": "{count}/{max} tags \xB7 at\xE9 {length} caracteres cada",
  "organizer.tags.full": "Limite de {max} tags por sess\xE3o.",
  "organizer.tags.duplicate": "Essa tag j\xE1 est\xE1 na lista.",
  "organizer.tags.save": "Salvar",
  "organizer.tags.cancel": "Cancelar",
  "organizer.tags.saved": "Tags salvas.",
  "organizer.tags.notSaved": "As tags n\xE3o foram gravadas.",
  "organizer.tags.notSaved.description": "O servidor devolveu uma lista de tags diferente da escolhida. Reabra o di\xE1logo para conferir e tente de novo.",
  "organizer.row.open": "Abrir sess\xE3o",
  "organizer.row.move": "Mover para grupo\u2026",
  "organizer.row.tags": "Editar tags\u2026",
  "organizer.row.rename": "Renomear sess\xE3o",
  "organizer.row.rename.description": "O t\xEDtulo \xE9 o que aparece na busca e nas abas.",
  "organizer.row.renamed": "Sess\xE3o renomeada.",
  "organizer.row.archive": "Arquivar",
  "organizer.row.archived": "Sess\xE3o arquivada."
};
var en = {
  "organizer.command": "Organize sessions",
  "organizer.command.description": "Group sessions by project and function",
  "organizer.titlebar.window.label": "Groups (window)",
  "organizer.titlebar.window.title": "Open groups in a window",
  "organizer.titlebar.tab.label": "Groups (tab)",
  "organizer.titlebar.tab.title": "Open groups in the side tab",
  "organizer.titlebar.panelFailed": "Could not open the Groups tab.",
  "organizer.titlebar.panelFailed.description": "Opening the Organize sessions dialog.",
  "organizer.panel.title": "Groups",
  "organizer.command.openPanel": "Open Groups tab",
  "organizer.command.openPanel.description": "Opens the side panel on the groups tab",
  "organizer.command.openPanel.keywords": "open groups tab side panel",
  "organizer.command.openPanel.noSession": "Open a session to see the groups in the side panel.",
  "organizer.refresh": "Refresh list",
  "organizer.command.moveCurrent": "Move current session to group\u2026",
  "organizer.command.moveCurrent.description": "Picks the group of the open session",
  "organizer.command.editTagsCurrent": "Edit current session's tags\u2026",
  "organizer.command.editTagsCurrent.description": "Picks the tags of the open session",
  "organizer.title": "Organize sessions",
  "organizer.description": "Virtual groups by function. The session stays in its project.",
  "organizer.ungrouped": "No group",
  "organizer.close": "Close",
  "organizer.loading": "Loading sessions\u2026",
  "organizer.error": "Could not load the sessions.",
  "organizer.retry": "Try again",
  "organizer.empty": "No sessions yet.",
  "organizer.noResults": "No sessions found.",
  "organizer.untitled": "(untitled)",
  "organizer.noServer": "App server not found.",
  "organizer.writeFailed": "Could not save the change.",
  "organizer.search.label": "Search",
  "organizer.search.placeholder": "Title, group, tag or folder\u2026",
  "organizer.search.placeholder.panel": "Search\u2026",
  "organizer.sort.label": "Sort by",
  "organizer.sort.updated": "Last modified",
  "organizer.sort.created": "Created date",
  "organizer.sort.title": "Title (A\u2013Z)",
  "organizer.sort.short.updated": "Updated",
  "organizer.sort.short.created": "Created",
  "organizer.sort.short.title": "Title",
  "organizer.sort.asc": "ascending",
  "organizer.sort.desc": "descending",
  "organizer.sort.invert": "Invert direction",
  "organizer.sort.tooltip": "Direction: {direction}. Click to invert.",
  "organizer.columns.title": "Title",
  "organizer.columns.tags": "Tags",
  "organizer.columns.created": "Created",
  "organizer.columns.updated": "Updated",
  "organizer.columns.sort": "Click to sort by {column}",
  "organizer.columns.sortActive": "{column}: {direction}. Click to invert.",
  "organizer.date.today": "today",
  "organizer.date.yesterday": "yesterday",
  "organizer.row.created": "Created",
  "organizer.row.updated": "Updated",
  "organizer.row.datesAria": "Created and updated dates",
  "organizer.row.createdAt": "Created {date}",
  "organizer.row.updatedAt": "Updated {date}",
  "organizer.project.unknown": "No project",
  "organizer.project.sessions": "{count} session(s) in this project",
  "organizer.project.newGroupTitle": "Create a group in this project",
  "organizer.project.newGroup": "New group",
  "organizer.project.tags.show": "Show tags",
  "organizer.project.tags.hide": "Hide tags",
  "organizer.newGroup": "New group",
  "organizer.newGroup.title": "New group",
  "organizer.newGroup.description": "The group stays empty in this project until you move one of its sessions into it.",
  "organizer.newGroup.placeholder": "e.g. Reviews",
  "organizer.move.title": "Move to group",
  "organizer.move.placeholder": "Pick the group",
  "organizer.move.groups": "Groups",
  "organizer.move.other": "Other",
  "organizer.move.new": "New group\u2026",
  "organizer.movedTo": "Moved to {group}.",
  "organizer.movedToNone": "Moved to No group.",
  "organizer.group.edit": "Edit group",
  "organizer.group.edit.title": "Edit group",
  "organizer.group.edit.description": "Change the group's name, color and description in this project.",
  "organizer.group.name.label": "Name",
  "organizer.group.name.placeholder": "e.g. Reviews",
  "organizer.group.name.empty": "Enter a name for the group.",
  "organizer.group.name.reserved": "\u201C{label}\u201D is reserved for the sessions without a group.",
  "organizer.group.name.duplicate": "A group with this name already exists in this project.",
  "organizer.group.color.label": "Color",
  "organizer.color.none": "No color",
  "organizer.group.description.label": "Description",
  "organizer.group.description.placeholder": "e.g. agreed in yesterday's meeting\u2026",
  "organizer.group.description.aria": "Group description",
  "organizer.group.description.counter": "{count}/{max} characters",
  "organizer.group.save": "Save",
  "organizer.group.cancel": "Cancel",
  "organizer.group.created": "Group created.",
  "organizer.group.updated": "Group updated.",
  "organizer.group.delete": "Delete group",
  "organizer.group.delete.description": "The \u201C{name}\u201D group will be deleted and its {count} session(s) move to No group. The sessions are not deleted.",
  "organizer.group.delete.confirm": "Delete group",
  "organizer.group.deleted": "Group deleted.",
  "organizer.tags.title": "Edit tags",
  "organizer.tags.description": "Up to {max} tags per session. Enter adds; click a tag to remove it.",
  "organizer.tags.label": "New tag",
  "organizer.tags.placeholder": "e.g. billing (up to {max} characters)",
  "organizer.tags.empty": "No tags in this session.",
  "organizer.tags.suggestions": "Already used in this project",
  "organizer.tags.remove": "Remove the {tag} tag",
  "organizer.tags.filter": "Filter by the {tag} tag",
  "organizer.tags.limit": "{count}/{max} tags \xB7 up to {length} characters each",
  "organizer.tags.full": "Limit of {max} tags per session.",
  "organizer.tags.duplicate": "That tag is already in the list.",
  "organizer.tags.save": "Save",
  "organizer.tags.cancel": "Cancel",
  "organizer.tags.saved": "Tags saved.",
  "organizer.tags.notSaved": "The tags were not saved.",
  "organizer.tags.notSaved.description": "The server returned a different tag list than the one chosen. Reopen the dialog to check and try again.",
  "organizer.row.open": "Open session",
  "organizer.row.move": "Move to group\u2026",
  "organizer.row.tags": "Edit tags\u2026",
  "organizer.row.rename": "Rename session",
  "organizer.row.rename.description": "The title is what search and tabs show.",
  "organizer.row.renamed": "Session renamed.",
  "organizer.row.archive": "Archive",
  "organizer.row.archived": "Session archived."
};

// src/psy/helpers.ts
var ORGANIZER_INITIAL = {
  groups: [...DEFAULT_GROUPS],
  order: [],
  collapsed: [],
  sort: "updated",
  direction: "desc"
};
function millis(value) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? void 0 : parsed;
  }
  return void 0;
}
function sessionsOf(json) {
  const list = Array.isArray(json) ? json : Array.isArray(json == null ? void 0 : json.data) ? json.data : [];
  return list.filter((item) => item && typeof item === "object" && !item.parentID).map((item) => {
    var _a, _b;
    return {
      ...item,
      time: { ...item.time, created: millis((_a = item.time) == null ? void 0 : _a.created), updated: millis((_b = item.time) == null ? void 0 : _b.updated) }
    };
  });
}
function projectAvatarMap(projects) {
  var _a, _b;
  const map = /* @__PURE__ */ new Map();
  for (const project of projects) {
    const variant = projectAvatarVariant((_a = project == null ? void 0 : project.icon) == null ? void 0 : _a.color);
    if (project == null ? void 0 : project.id) map.set(`project:${project.id}`, variant);
    const root = (_b = project == null ? void 0 : project.canonical) != null ? _b : project == null ? void 0 : project.worktree;
    if (root) map.set(projectKeyOf({ id: root, location: { directory: root } }), variant);
  }
  return map;
}
function tokenOf(variant, fallback = "icon-weaker") {
  if (!variant || variant === "gray") return fallback;
  return `avatar-${variant}`;
}

// src/psy/init.ts
var plugin = require("@opencode/plugin");
var ui = require("@opencode/ui");
var tables = { "pt-br": pt, pt, en };
var PANEL_ID = "groups";
var DIALOG_ID = "organizer";
var FORM_ID = "organizer-form";
var SESSIONS_PATH = "/api/session?limit=200&order=desc&parentID=null&archived=false";
var PROJECTS_PATH = "/api/project?archived=false";
var TAGS_VISIBLE = 3;
var EVENT_THROTTLE_MS = 5e3;
module.exports = plugin.defineWindow((ctx) => {
  const Store = ctx.GetService("Store");
  const Server = ctx.GetService("Server");
  const Dialog = ctx.GetService("Dialog");
  const Toast = ctx.GetService("Toast");
  const Tabs = ctx.GetService("Tabs");
  const Layout = ctx.GetService("Layout");
  const Menu = ctx.GetService("Menu");
  const Sessions = ctx.GetService("Sessions");
  const I18n = ctx.GetService("I18n");
  const store = Store.Value("groups", ORGANIZER_INITIAL);
  const ticker = ctx.CreateSignal();
  const queryEd = ctx.CreateEditor("");
  const nameEd = ctx.CreateEditor("");
  const descEd = ctx.CreateEditor("");
  const tagEd = ctx.CreateEditor("");
  let reloadN = 0;
  let lastEventReload = 0;
  let screen = { kind: "list" };
  let formColor;
  let formTouched = false;
  let tagList = [];
  let tagNotice = "";
  let pending;
  let dialogOpen = false;
  let reopen = false;
  const overlay = /* @__PURE__ */ new Map();
  const options = () => {
    var _a;
    return (_a = ctx.options) != null ? _a : {};
  };
  const legacy = () => legacyKeysOf(options());
  const state = () => {
    var _a;
    return (_a = store.Get()) != null ? _a : ORGANIZER_INITIAL;
  };
  const bump = () => ticker.Fire();
  const localeTag = () => {
    var _a;
    try {
      return String(((_a = I18n.Locale()) == null ? void 0 : _a.tag) || "en");
    } catch {
      return "en";
    }
  };
  const tf = (key, args) => {
    var _a, _b, _c, _d;
    const tag = localeTag().toLowerCase();
    const table = (_b = (_a = tables[tag]) != null ? _a : tables[tag.split("-")[0]]) != null ? _b : en;
    let text = (_d = (_c = table[key]) != null ? _c : en[key]) != null ? _d : key;
    for (const name of Object.keys(args != null ? args : {})) text = text.split(`{${name}}`).join(String(args[name]));
    return text;
  };
  const t = (key, args) => tf(`organizer.${key}`, args);
  const applyOverlay = (list) => list.map((session) => {
    var _a;
    const local = overlay.get(session.id);
    if (!local) return session;
    if (JSON.stringify((_a = session.metadata) != null ? _a : {}) === JSON.stringify(local)) {
      overlay.delete(session.id);
      return session;
    }
    return { ...session, metadata: local };
  });
  const read = () => {
    const s = Server.Resource(SESSIONS_PATH, reloadN);
    const p = Server.Resource(PROJECTS_PATH, reloadN);
    const ready = s.status === "ready";
    return {
      status: s.status,
      error: s.error,
      generation: `${Number(s.generation) || 0}.${Number(p.generation) || 0}`,
      sessions: ready ? applyOverlay(sessionsOf(s.json)) : [],
      projects: p.status === "ready" && Array.isArray(p.json) ? p.json : []
    };
  };
  const reload = () => {
    reloadN += 1;
    Server.Invalidate("/api/session");
    Server.Invalidate("/api/project");
    bump();
  };
  try {
    Server.OnEvent("session.").Connect(() => {
      const now = Date.now();
      if (now - lastEventReload < EVENT_THROTTLE_MS) return;
      lastEventReload = now;
      reload();
    });
  } catch {
  }
  const request = async (method, path, body) => {
    const response = await Server.RequestAsync(method, path, body);
    if (!response.ok) throw new Error(response.error || response.text || `HTTP ${response.status}`);
    return response.json;
  };
  const getSession = (id) => request("GET", `/api/session/${Server.EncodeUri(id)}`);
  const patchSession = (id, body) => request("PATCH", `/api/session/${Server.EncodeUri(id)}`, body);
  const toastOk = (title) => Toast.Success(title);
  const toastError = (cause, title) => Toast.Error(title != null ? title : t("writeFailed"), cause instanceof Error ? cause.message : String(cause));
  const metaOf = (id) => {
    var _a, _b;
    return (_b = overlay.get(id)) != null ? _b : (_a = read().sessions.find((item) => item.id === id)) == null ? void 0 : _a.metadata;
  };
  const writeGroup = async (id, group) => {
    const metadata = withGroup(metaOf(id), group);
    await patchSession(id, { metadata });
    overlay.set(id, metadata);
  };
  async function persistTags(id, tags) {
    const metadata = withTags(metaOf(id), normalizeTags(tags));
    await patchSession(id, { metadata });
    overlay.set(id, metadata);
  }
  const show = (next, _fromCommand) => {
    screen = next;
    reopen = dialogOpen;
    Dialog.Open(FORM_ID, {});
    bump();
  };
  const finish = (value, dismissed = false) => {
    const resolve = pending;
    pending = void 0;
    screen = { kind: "list" };
    if (!dismissed) Dialog.Close();
    if (reopen) {
      reopen = false;
      setTimeout(() => Dialog.Open(DIALOG_ID, {}), 50);
    }
    bump();
    if (resolve) resolve(value);
  };
  const askGroup = (mode, projectKey, current, fromCommand) => new Promise((resolve) => {
    var _a, _b;
    nameEd.SetText((_a = current == null ? void 0 : current.label) != null ? _a : "");
    descEd.SetText((_b = current == null ? void 0 : current.description) != null ? _b : "");
    formColor = current == null ? void 0 : current.color;
    formTouched = false;
    pending = resolve;
    show({ kind: "group", mode, projectKey, current }, fromCommand);
    nameEd.Focus();
  });
  const askTags = (sessionId, metadata, current, suggestions, fromCommand) => new Promise((resolve) => {
    tagList = [...current];
    tagNotice = "";
    tagEd.SetText("");
    pending = resolve;
    show({ kind: "tags", sessionId, metadata, current, suggestions }, fromCommand);
    tagEd.Focus();
  });
  const ungrouped = () => t("ungrouped");
  async function createGroup(projectKey, notify, fromCommand) {
    const draft = await askGroup("create", projectKey, void 0, fromCommand);
    if (!draft) return void 0;
    const name = cleanGroupName(draft.name);
    if (!name) return void 0;
    let next = addGroup(state(), projectKey, name);
    next = setGroupColor(next, projectKey, name, draft.color);
    next = setGroupDescription(next, projectKey, name, draft.description);
    if (next !== state()) store.Set(next);
    if (notify) toastOk(t("group.created"));
    return name;
  }
  async function moveTo(session, group) {
    try {
      await writeGroup(session.id, group);
      reload();
      toastOk(group ? t("movedTo", { group }) : t("movedToNone"));
    } catch (cause) {
      toastError(cause);
    }
  }
  async function chooseGroup(session, fromCommand) {
    const projectKey = projectKeyOf(session);
    const names = knownGroups(state(), read().sessions, projectKey, legacy());
    const picked = await Dialog.SelectAsync({
      title: t("move.title"),
      placeholder: t("move.placeholder"),
      value: groupOf(session, legacy()),
      options: [
        ...names.map((name) => ({ value: name, label: name, group: t("move.groups") })),
        { value: "", label: ungrouped(), group: t("move.other") },
        { value: "__new__", label: t("move.new"), group: t("move.other") }
      ]
    });
    if (picked === null || picked === void 0) return;
    if (picked === "__new__") {
      const created = await createGroup(projectKey, false, fromCommand);
      if (created) await moveTo(session, created);
      return;
    }
    await moveTo(session, picked);
  }
  async function editTags(session, fromCommand) {
    var _a;
    try {
      const base = (_a = metaOf(session.id)) != null ? _a : session.metadata;
      const current = tagsOf({ ...session, metadata: base }, legacy());
      const own = new Set(current.map(normalizeTag));
      const suggestions = knownTags(read().sessions, projectKeyOf(session), legacy()).filter((tag) => !own.has(normalizeTag(tag)));
      const picked = await askTags(session.id, base, current, suggestions, fromCommand);
      if (picked === void 0 || !tagsChanged(current, picked)) return;
      await persistTags(session.id, picked);
      reload();
      toastOk(t("tags.saved"));
    } catch (cause) {
      toastError(cause);
    }
  }
  const groupSessions = (bucket) => read().sessions.filter(
    (session) => projectKeyOf(session) === bucket.projectKey && normalize(groupOf(session, legacy())) === normalize(bucket.key)
  );
  async function editGroup(bucket) {
    var _a, _b, _c;
    const draft = await askGroup("edit", bucket.projectKey, bucket, false);
    if (!draft) return;
    const name = cleanGroupName(draft.name);
    if (!name) return;
    const renamed = normalize(name) !== normalize(bucket.label);
    const colorChanged = ((_a = draft.color) != null ? _a : void 0) !== bucket.color;
    const descriptionChanged = ((_b = draft.description) != null ? _b : "") !== ((_c = bucket.description) != null ? _c : "");
    if (!renamed && !colorChanged && !descriptionChanged) return;
    try {
      if (renamed) await Promise.all(groupSessions(bucket).map((session) => writeGroup(session.id, name)));
      store.Set(applyGroupEdit(state(), bucket.projectKey, bucket.key, { name, color: draft.color, description: draft.description }));
      if (renamed) reload();
      toastOk(t("group.updated"));
    } catch (cause) {
      toastError(cause);
    }
  }
  async function deleteGroup(bucket) {
    const targets = groupSessions(bucket);
    const ok = await Dialog.ConfirmAsync({
      title: t("group.delete"),
      body: t("group.delete.description", { name: bucket.label, count: targets.length }),
      confirmLabel: t("group.delete.confirm"),
      destructive: true
    });
    if (!ok) return;
    try {
      await Promise.all(targets.map((session) => writeGroup(session.id, "")));
      store.Set(removeGroup(state(), bucket.projectKey, bucket.key));
      reload();
      toastOk(t("group.deleted"));
    } catch (cause) {
      toastError(cause);
    }
  }
  async function renameSession(session) {
    var _a;
    const value = await Dialog.PromptAsync({
      title: t("row.rename"),
      body: t("row.rename.description"),
      initial: (_a = session.title) != null ? _a : ""
    });
    const title = (value != null ? value : "").trim();
    if (!title || title === session.title) return;
    try {
      await patchSession(session.id, { title });
      reload();
      toastOk(t("row.renamed"));
    } catch (cause) {
      toastError(cause);
    }
  }
  async function archiveSession(session) {
    try {
      await patchSession(session.id, { archived: true });
      reload();
      toastOk(t("row.archived"));
    } catch (cause) {
      toastError(cause);
    }
  }
  const openSession = (session, inDialog) => {
    var _a, _b;
    Tabs.Open({ sessionId: session.id, directory: (_b = (_a = session.location) == null ? void 0 : _a.directory) != null ? _b : session.directory, focus: true });
    if (inDialog) Dialog.Close();
  };
  async function rowMenu(session, fromCommand = false) {
    const picked = await Menu.OpenAsync({
      anchorKey: `menu:${session.id}`,
      items: [
        { id: "move", title: t("row.move") },
        { id: "tags", title: t("row.tags") },
        { id: "rename", title: t("row.rename") },
        { id: "archive", title: t("row.archive"), danger: true }
      ]
    });
    if (picked === "move") await chooseGroup(session, fromCommand);
    else if (picked === "tags") await editTags(session, fromCommand);
    else if (picked === "rename") await renameSession(session);
    else if (picked === "archive") await archiveSession(session);
  }
  const note = (text, key) => ui.text(text, { key: key != null ? key : `n:${text}`, size: 12 });
  const dot = (variant, size, key) => ui.box({ key, w: size, h: size, radius: size / 2, fill: tokenOf(variant) }, []);
  const tagChips = (session) => {
    const tags = tagsOf(session, legacy());
    const chips = tags.slice(0, TAGS_VISIBLE).map((tag) => {
      const v = tagColorVariant(tag);
      const tone = tokenOf(v, "text-weak");
      return ui.box(
        {
          key: `tag:${session.id}:${tag}`,
          px: 7,
          py: 1,
          radius: 10,
          border: tone,
          help: t("tags.filter", { tag }),
          onPress: () => {
            queryEd.SetText(tagQuery(tag));
            bump();
          }
        },
        [ui.text(`#${tag}`, { size: 10, color: tone })]
      );
    });
    if (tags.length > TAGS_VISIBLE)
      chips.push(ui.badge({ key: `more:${session.id}`, text: `+${tags.length - TAGS_VISIBLE}`, help: tags.map((tag) => `#${tag}`).join(" ") }));
    return chips;
  };
  const sessionRow = (session, project, dialog) => {
    var _a, _b, _c, _d, _e;
    const created = (_a = session.time) == null ? void 0 : _a.created;
    const updated = (_b = session.time) == null ? void 0 : _b.updated;
    const labels = { today: t("date.today"), yesterday: t("date.yesterday") };
    const now = Date.now();
    const tag = localeTag();
    const fmt = (ms) => dialog ? formatColumnDate(ms, now, labels, tag) : formatPanelDate(ms, now, labels, tag, { withTime: true });
    const directory = (_e = (_d = (_c = session.location) == null ? void 0 : _c.directory) != null ? _d : session.directory) != null ? _e : "";
    const rows = [
      ui.row({ gap: 6, align: "center", w: "full" }, [
        ui.box({ grow: 1, minW: 0 }, [
          ui.box({ key: `open:${session.id}`, py: 3, px: 4, help: `${session.title || t("untitled")}
${directory}`, onPress: () => openSession(session, dialog) }, [
            ui.text(session.title || t("untitled"), { size: 12, truncate: true })
          ])
        ]),
        ui.text(fmt(created), { key: `c:${session.id}`, size: 10, color: "text-weak", noWrap: true, w: dialog ? 92 : void 0, help: t("row.createdAt", { date: formatFullDateTime(created, tag) }) }),
        ui.text(fmt(updated), { key: `u:${session.id}`, size: 10, color: "text-weak", noWrap: true, w: dialog ? 92 : void 0, help: t("row.updatedAt", { date: formatFullDateTime(updated, tag) }) }),
        ui.button({ key: `menu:${session.id}`, text: "\u22EF", variant: "outline", size: "small", onPress: () => void rowMenu(session) })
      ])
    ];
    const chips = tagsHiddenOf(state(), project.key) ? [] : tagChips(session);
    if (chips.length > 0) rows.push(ui.row({ key: `tags:${session.id}`, gap: 4, wrap: true, pl: 10, pb: 2 }, chips));
    return ui.col({ key: `s:${session.id}`, gap: 2, py: 2, w: "full" }, rows);
  };
  const groupBlock = (bucket, project, dialog) => {
    const id = `${bucket.projectKey}|${bucket.key}`;
    const head = [
      ui.button({ key: `gt:${id}`, text: bucket.collapsed ? "\u25B8" : "\u25BE", variant: "ghost", size: "small", onPress: () => store.Set(toggleCollapsed(state(), bucket.projectKey, bucket.key || UNGROUPED_LABEL)) })
    ];
    if (bucket.color) head.push(dot(bucket.color, 8, `gd:${id}`));
    head.push(ui.text(bucket.label, { key: `gn:${id}`, weight: 600, size: 12, truncate: true }));
    head.push(ui.badge({ key: `gc:${id}`, text: String(bucket.sessions.length) }));
    if (bucket.description)
      head.push(ui.box({ key: `gi:${id}`, w: 16, h: 16, radius: 8, fill: "surface-3", center: true, help: bucket.description, onPress: () => {
      } }, [ui.text("!", { size: 10, weight: 700 })]));
    head.push(ui.spacer({ grow: 1 }));
    if (bucket.key) {
      head.push(ui.iconButton({ key: `ge:${id}`, icon: "pencil-line", label: t("group.edit"), help: t("group.edit"), variant: "ghost", size: "small", onPress: () => void editGroup(bucket) }));
      head.push(ui.iconButton({ key: `gx:${id}`, icon: "trash", label: t("group.delete"), help: t("group.delete"), variant: "ghost", size: "small", onPress: () => void deleteGroup(bucket) }));
    }
    const children = [ui.row({ key: `gh:${id}`, gap: 4, align: "center" }, head)];
    if (!bucket.collapsed) for (const session of bucket.sessions) children.push(ui.box({ key: `si:${session.id}`, pl: 24, w: "full" }, [sessionRow(session, project, dialog)]));
    return ui.col({ key: `g:${id}`, gap: 2, w: "full" }, children);
  };
  const listView = (dialog) => {
    var _a, _b;
    const data = read();
    const current = state();
    const query = queryEd.Text();
    const avatars = projectAvatarMap(data.projects);
    const field = sortFieldOf(current);
    const direction = sortDirectionOf(current);
    const children = [];
    if (dialog) {
      children.push(ui.text(t("title"), { key: "dtitle", weight: 600, size: 15 }));
      children.push(note(t("description"), "ddesc"));
    }
    children.push(
      ui.row({ gap: 6, align: "center" }, [
        ui.box({ grow: 1, minW: 0 }, [
          ui.field({ key: "search", editor: queryEd, placeholder: t(dialog ? "search.placeholder" : "search.placeholder.panel"), clearable: true })
        ]),
        ui.select({
          key: "sort",
          value: field,
          options: ["updated", "created", "title"].map((value) => ({ value, label: t(`sort.${value}`) })),
          onChange: (event) => store.Set(setSortField(state(), event.value))
        }),
        ui.button({
          key: "dir",
          text: direction === "asc" ? "\u2191 ASC" : "\u2193 DESC",
          variant: "ghost",
          size: "small",
          help: t("sort.tooltip", { direction: direction === "asc" ? t("sort.asc") : t("sort.desc") }),
          onPress: () => store.Set(toggleSortDirection(state()))
        }),
        ui.iconButton({ key: "refresh", icon: "refresh", label: t("refresh"), help: t("refresh"), variant: "ghost", size: "small", onPress: reload })
      ])
    );
    if (data.status === "error") {
      children.push(note(`${t("error")} ${(_a = data.error) != null ? _a : ""}`, "err"));
      children.push(ui.button({ key: "retry", text: t("retry"), variant: "ghost", size: "small", onPress: reload }));
      return ui.col({ gap: 8, pad: 8 }, children);
    }
    if (data.status !== "ready") {
      children.push(note(t("loading"), "loading"));
      return ui.col({ gap: 8, pad: 8 }, children);
    }
    const projects = buildProjects(data.sessions, current, query, {
      legacy: legacy(),
      ungroupedLabel: ungrouped(),
      unknownProjectLabel: t("project.unknown")
    });
    if (projects.length === 0) {
      children.push(note(query ? t("noResults") : t("empty"), "empty"));
      return ui.col({ gap: 8, pad: 8 }, children);
    }
    if (dialog) {
      const head = (f, text, props) => ui.button({ key: `h:${f}`, text: field === f ? `${text} ${direction === "asc" ? "\u2191" : "\u2193"}` : text, variant: "ghost", size: "small", help: t("columns.sort", { column: text }), onPress: () => store.Set(clickSortHeader(state(), f)), ...props });
      children.push(
        ui.row({ gap: 6, align: "center", fill: "surface-1", radius: 4, px: 8, py: 2 }, [
          ui.box({ grow: 1 }, [head("title", t("columns.title").toUpperCase(), {})]),
          ui.box({ w: 92 }, [head("created", t("columns.created").toUpperCase(), {})]),
          ui.box({ w: 92 }, [head("updated", t("columns.updated").toUpperCase(), {})]),
          ui.box({ w: 36 }, [])
        ])
      );
    }
    const sections = [];
    for (const project of projects) {
      const variant = project.key === UNKNOWN_PROJECT_KEY ? "gray" : (_b = avatars.get(project.key)) != null ? _b : "gray";
      const hidden = tagsHiddenOf(current, project.key);
      const header = ui.row({ key: `ph:${project.key}`, gap: 6, align: "center" }, [
        ui.button({ key: `pt:${project.key}`, text: project.collapsed ? "\u25B8" : "\u25BE", variant: "ghost", size: "small", onPress: () => store.Set(toggleProjectCollapsed(state(), project.key)) }),
        ui.box({ key: `pa:${project.key}`, w: 20, h: 20, radius: 5, fill: tokenOf(variant), center: true }, [ui.text(projectInitial(project.label), { size: 11, weight: 700, color: "avatar-text" })]),
        ui.text(project.label, { key: `pn:${project.key}`, weight: 600, size: 12, truncate: true, help: project.label }),
        ui.badge({ key: `pc:${project.key}`, text: String(project.count), help: t("project.sessions", { count: project.count }) }),
        ui.spacer({ grow: 1 }),
        ui.iconButton({ key: `pg:${project.key}`, icon: "plus", label: t("project.newGroup"), help: t("project.newGroupTitle"), variant: "ghost", size: "small", onPress: () => void createGroup(project.key, true, false) }),
        ui.iconButton({ key: `pk:${project.key}`, icon: "check", label: hidden ? t("project.tags.show") : t("project.tags.hide"), help: hidden ? t("project.tags.show") : t("project.tags.hide"), variant: "ghost", size: "small", pressed: !hidden, onPress: () => store.Set(toggleTagsHidden(state(), project.key)) })
      ]);
      const body = [header];
      if (!project.collapsed) {
        const inner = project.groups.map((bucket) => groupBlock(bucket, project, dialog));
        body.push(ui.row({ key: `pb:${project.key}`, gap: 0, align: "stretch", pl: 10, w: "full" }, [ui.box({ w: 1, fill: "border-weak" }, []), ui.col({ grow: 1, gap: 4, pl: 8, minW: 0 }, inner)]));
      }
      sections.push(ui.col({ key: `p:${project.key}`, gap: 4, py: 4 }, body));
    }
    children.push(ui.col(dialog ? { key: "list", gap: 6, scrollY: true, h: 500, w: "full" } : { key: "list", gap: 6, w: "full" }, sections));
    if (dialog) children.push(ui.row({ gap: 8, justify: "end", pt: 8 }, [ui.button({ key: "close", text: t("close"), variant: "contrast", onPress: () => Dialog.Close() })]));
    return ui.col({ gap: 8, pad: 8 }, children);
  };
  const formView = (current) => {
    var _a;
    const editing = current.mode === "edit" && !!current.current;
    const name = nameEd.Text();
    const failure = groupNameError(state(), read().sessions, current.projectKey, name, editing ? (_a = current.current) == null ? void 0 : _a.label : void 0, {
      legacy: legacy(),
      reservedLabels: [ungrouped()]
    });
    const message = failure === "empty" ? t("group.name.empty") : failure === "reserved" ? t("group.name.reserved", { label: ungrouped() }) : failure === "duplicate" ? t("group.name.duplicate") : "";
    const description = descEd.Text();
    const choices = [void 0, ...TAG_COLOR_VARIANTS];
    const save = () => {
      var _a2;
      formTouched = true;
      if (groupNameError(state(), read().sessions, current.projectKey, nameEd.Text(), editing ? (_a2 = current.current) == null ? void 0 : _a2.label : void 0, { legacy: legacy(), reservedLabels: [ungrouped()] })) {
        bump();
        return;
      }
      finish({ name: cleanGroupName(nameEd.Text()), color: formColor, description: cleanGroupDescription(descEd.Text()) });
    };
    return ui.col({ gap: 8, pad: 12 }, [
      ui.text(editing ? t("group.edit.title") : t("newGroup.title"), { weight: 600, size: 14 }),
      note(editing ? t("group.edit.description") : t("newGroup.description")),
      ui.text(t("group.name.label"), { size: 12, weight: 600 }),
      ui.field({ key: "gname", editor: nameEd, placeholder: t("group.name.placeholder"), invalid: formTouched && !!failure, onSubmit: save }),
      formTouched && failure ? ui.text(message, { key: "gerr", size: 12, color: "status-danger" }) : null,
      ui.text(t("group.color.label"), { size: 12, weight: 600 }),
      ui.row({ gap: 6, align: "center", wrap: true }, choices.map(
        (choice) => ui.box({
          key: `col:${choice != null ? choice : "none"}`,
          w: 24,
          h: 24,
          radius: 12,
          center: true,
          fill: tokenOf(choice, "surface-2"),
          border: formColor === choice ? "border-focus" : "border-weak",
          borderWidth: formColor === choice ? 2 : 1,
          help: choice ? choice : t("color.none"),
          onPress: () => {
            formColor = choice;
            bump();
          }
        }, choice ? [] : [ui.text("\u2205", { size: 11 })])
      )),
      ui.text(t("group.description.label"), { size: 12, weight: 600 }),
      ui.field({ key: "gdesc", editor: descEd, multiline: true, placeholder: t("group.description.placeholder") }),
      ui.text(t("group.description.counter", { count: description.length, max: MAX_GROUP_DESCRIPTION }), { size: 11, color: description.length > MAX_GROUP_DESCRIPTION ? "status-danger" : "text-weak" }),
      ui.row({ gap: 8, justify: "end" }, [
        ui.button({ key: "gcancel", text: t("group.cancel"), variant: "ghost", onPress: () => finish(void 0) }),
        ui.button({ key: "gsave", text: t("group.save"), variant: "contrast", disabled: !!failure || description.length > MAX_GROUP_DESCRIPTION, onPress: save })
      ])
    ].filter(Boolean));
  };
  const addTag = (value) => {
    const candidates = value.split(",").map(cleanTag).filter(Boolean);
    tagEd.SetText("");
    tagEd.Focus();
    if (candidates.length === 0) return;
    const before = tagList;
    const next = mergePendingTags(before, value);
    tagList = next;
    if (next.length === before.length + candidates.length) tagNotice = "";
    else if (next.length >= MAX_TAGS) tagNotice = t("tags.full", { max: MAX_TAGS });
    else tagNotice = t("tags.duplicate");
    bump();
  };
  const tagChip = (key, tag, onPress, help, removable = false) => {
    const tone = tokenOf(tagColorVariant(tag), "text-weak");
    return ui.box({ key, px: 8, py: 2, radius: 10, border: tone, help, onPress }, [ui.text(removable ? `#${tag}  \xD7` : `#${tag}`, { size: 11, color: tone })]);
  };
  const tagsView = (current) => {
    const full = tagList.length >= MAX_TAGS;
    const done = () => {
      const next = mergePendingTags(tagList, tagEd.Text());
      tagEd.SetText("");
      finish(next);
    };
    const chips = tagList.map(
      (tag) => tagChip(`et:${tag}`, tag, () => {
        tagList = tagList.filter((item) => normalizeTag(item) !== normalizeTag(tag));
        bump();
      }, t("tags.remove", { tag }), true)
    );
    const suggestions = current.suggestions.filter((tag) => !tagList.some((item) => normalizeTag(item) === normalizeTag(tag)));
    return ui.col({ gap: 10, pad: 16 }, [
      ui.text(t("tags.title"), { weight: 600, size: 15 }),
      note(t("tags.description", { max: MAX_TAGS })),
      ui.box({ key: "tagbox", border: "border-weak", radius: 8, px: 10, py: 8, minH: 40, w: "full" }, [
        ui.row({ gap: 6, wrap: true, align: "center" }, chips.length > 0 ? chips : [note(t("tags.empty"), "noTags")])
      ]),
      ui.box({ w: 260 }, [
        ui.field({ key: "tagin", editor: tagEd, placeholder: t("tags.placeholder", { max: MAX_TAG_LENGTH }), onSubmit: () => addTag(tagEd.Text()), disabled: full })
      ]),
      ui.text(t("tags.limit", { count: tagList.length, max: MAX_TAGS, length: MAX_TAG_LENGTH }), { key: "limit", size: 11, color: "text-weak" }),
      tagNotice ? ui.text(tagNotice, { key: "tnote", size: 12, color: "status-warning" }) : null,
      suggestions.length > 0 ? ui.text(t("tags.suggestions"), { size: 11, color: "text-weak" }) : null,
      suggestions.length > 0 ? ui.row({ gap: 6, wrap: true }, suggestions.map((tag) => tagChip(`sg:${tag}`, tag, () => addTag(tag)))) : null,
      ui.row({ gap: 8, justify: "end", pt: 6 }, [
        ui.button({ key: "tcancel", text: t("tags.cancel"), variant: "ghost", onPress: () => finish(void 0) }),
        ui.button({ key: "tsave", text: t("tags.save"), variant: "contrast", onPress: done })
      ])
    ].filter(Boolean));
  };
  const surface = (view, dialog) => {
    const data = read();
    const version = [
      store.Version(),
      ticker.Version(),
      queryEd.Version(),
      nameEd.Version(),
      descEd.Version(),
      tagEd.Version(),
      data.generation,
      data.status,
      screen.kind,
      dialog,
      localeTag()
    ].join("|");
    return view.Memo(`organizer:${dialog ? "d" : "p"}`, version, () => {
      if (screen.kind === "group") return formView(screen);
      if (screen.kind === "tags") return tagsView(screen);
      return listView(dialog);
    });
  };
  ctx.AddDialog({
    id: DIALOG_ID,
    title: t("title"),
    size: "x-large",
    render: (view) => {
      dialogOpen = true;
      return surface(view, true);
    },
    onDismiss: () => {
      dialogOpen = false;
    }
  });
  ctx.AddDialog({
    id: FORM_ID,
    title: t("title"),
    size: "normal",
    render: (view) => surface(view, true),
    onDismiss: () => {
      if (pending) finish(void 0, true);
    }
  });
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
    render: (view) => surface(view, false)
  });
  const routed = () => {
    try {
      return Sessions.Routed();
    } catch {
      return null;
    }
  };
  const openPanel = () => {
    const session = routed();
    if (!session) {
      Toast.Info(t("command.openPanel.noSession"));
      return false;
    }
    for (const id of [PANEL_ID, `${ctx.id}.${PANEL_ID}`, `${ctx.id}:${PANEL_ID}`]) {
      try {
        Layout.OpenPanel(id, { sessionId: session.id });
        return true;
      } catch {
      }
    }
    Toast.Error(t("titlebar.panelFailed"), t("titlebar.panelFailed.description"));
    return false;
  };
  ctx.AddTitlebarItem({
    id: "groups-window",
    show: () => ({ label: t("titlebar.window.label"), title: t("titlebar.window.title"), icon: "outline-maximize" }),
    run: () => Dialog.Open(DIALOG_ID, {})
  });
  ctx.AddTitlebarItem({
    id: "groups-tab",
    show: () => routed() ? { label: t("titlebar.tab.label"), title: t("titlebar.tab.title"), icon: "layout-right" } : null,
    run: () => {
      if (!routed() || !openPanel()) Dialog.Open(DIALOG_ID, {});
    }
  });
  ctx.AddCommand({
    id: "organize",
    title: t("command"),
    description: t("command.description"),
    keywords: "sessions groups organize grupos organizar",
    bind: "mod+shift+g",
    featured: true,
    slash: { name: slashCommandName(localeTag()) },
    run: () => Dialog.Open(DIALOG_ID, {})
  });
  ctx.AddCommand({
    id: "open-panel",
    title: t("command.openPanel"),
    description: t("command.openPanel.description"),
    keywords: t("command.openPanel.keywords"),
    run: () => void openPanel()
  });
  const routedLike = () => {
    const session = routed();
    if (!session) return void 0;
    const listed = read().sessions.find((item) => item.id === session.id);
    return listed != null ? listed : {
      id: session.id,
      title: session.title,
      projectID: session.projectId,
      location: { directory: session.directory }
    };
  };
  ctx.AddCommand({
    id: "move-current",
    title: t("command.moveCurrent"),
    description: t("command.moveCurrent.description"),
    keywords: "move group session mover grupo",
    requiresSession: true,
    run: () => {
      const session = routedLike();
      if (session) void chooseGroup(session, true);
    }
  });
  ctx.AddCommand({
    id: "edit-tags",
    title: t("command.editTagsCurrent"),
    description: t("command.editTagsCurrent.description"),
    keywords: "tags labels etiquetas",
    requiresSession: true,
    run: () => {
      const session = routedLike();
      if (session) void editTags(session, true);
    }
  });
  try {
    const defaults = defaultGroupsOf(options());
    if (defaults.length > 0 && !state().defaultsApplied) store.Set({ ...state(), groups: defaults, defaultsApplied: true });
  } catch {
  }
});
