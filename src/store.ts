import { Schema } from "effect"
import { DEFAULT_GROUPS, PROJECT_AVATAR_VARIANTS, type OrganizerState } from "./logic"

const StringList = Schema.Array(Schema.String)

const ColorName = Schema.Literals([...PROJECT_AVATAR_VARIANTS])

const GroupMetaSchema = Schema.Struct({
  color: Schema.optional(ColorName),
  description: Schema.optional(Schema.String),
})

/**
 * The sort fields and the per-project maps are optional on purpose: a value
 * stored before this version (only groups/order/collapsed) still decodes and
 * falls back to the logic defaults. The maps hold each project's state; when a
 * project has no entry, the old global list is used as a starting point.
 *
 * `groupMetaByProject` holds the group colors and descriptions per project and
 * is also optional: an older store without it decodes normally and the groups
 * look the way they did before (no color, no description). The same goes for
 * `hideTagsByProject`: without the field, tags show in every project.
 *
 * `defaultsApplied` records that the `defaultGroups` option was already copied
 * into the store, so a team's seed groups are not recreated after the user
 * deletes them.
 */
export const OrganizerSchema = Schema.Struct({
  groups: StringList,
  order: StringList,
  collapsed: StringList,
  sort: Schema.optional(Schema.Literals(["updated", "created", "title"])),
  direction: Schema.optional(Schema.Literals(["asc", "desc"])),
  groupsByProject: Schema.optional(Schema.Record(Schema.String, StringList)),
  orderByProject: Schema.optional(Schema.Record(Schema.String, StringList)),
  collapsedByProject: Schema.optional(Schema.Record(Schema.String, StringList)),
  collapsedProjects: Schema.optional(StringList),
  hideTagsByProject: Schema.optional(StringList),
  groupMetaByProject: Schema.optional(
    Schema.Record(Schema.String, Schema.Record(Schema.String, GroupMetaSchema)),
  ),
  defaultsApplied: Schema.optional(Schema.Boolean),
})

export const ORGANIZER_INITIAL: OrganizerState = {
  groups: [...DEFAULT_GROUPS],
  order: [],
  collapsed: [],
  sort: "updated",
  direction: "desc",
}
