import { DEFAULT_GROUPS, normalizeDirectory, projectAvatarVariant, projectKeyOf, type OrganizerState, type ProjectAvatarVariant, type ProjectLike, type SessionLike } from "../logic"

export const ORGANIZER_INITIAL: OrganizerState = {
  groups: [...DEFAULT_GROUPS],
  order: [],
  collapsed: [],
  sort: "updated",
  direction: "desc",
}

function millis(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value
  if (typeof value === "string") {
    const parsed = Date.parse(value)
    return Number.isNaN(parsed) ? undefined : parsed
  }
  return undefined
}

/** Root sessions from the server's `{ data: [...] }` answer, with times as milliseconds. */
export function sessionsOf(json: any): SessionLike[] {
  const list: any[] = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : []
  return list
    .filter((item) => item && typeof item === "object" && !item.parentID)
    .map((item) => ({
      ...item,
      time: { ...item.time, created: millis(item.time?.created), updated: millis(item.time?.updated) },
    }))
}

/** Avatar color per project key: by project id and by root folder. */
export function projectAvatarMap(projects: ProjectLike[]): Map<string, ProjectAvatarVariant> {
  const map = new Map<string, ProjectAvatarVariant>()
  for (const project of projects as any[]) {
    const variant = projectAvatarVariant(project?.icon?.color)
    if (project?.id) map.set(`project:${project.id}`, variant)
    const root = project?.canonical ?? project?.worktree
    if (root) map.set(projectKeyOf({ id: root, location: { directory: root } }), variant)
  }
  return map
}

/** Semantic color token for a project/group color variant; gray uses a neutral token. */
export function tokenOf(variant: ProjectAvatarVariant | undefined, fallback = "icon-weaker"): string {
  if (!variant || variant === "gray") return fallback
  return `avatar-${variant}`
}

/** The pill tones the host offers; the rest of the variants share the closest one. */
export function tagTone(variant: ProjectAvatarVariant): "success" | "warning" | "danger" | "accent" | undefined {
  switch (variant) {
    case "orange":
    case "yellow":
      return "warning"
    case "green":
    case "cyan":
      return "success"
    case "red":
    case "pink":
      return "danger"
    case "blue":
    case "purple":
      return "accent"
    default:
      return undefined
  }
}
