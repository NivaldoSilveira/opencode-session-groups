import { createSignal } from "solid-js"

/**
 * A light notification between the organizer views (dialog and side tab). The
 * plugin store is already reactive; this signal covers the metadata written to
 * the server, which the host does not expose as an event. Writers call
 * `bumpOrganizerRevision`; open views reload silently when the number changes.
 */
const [revision, setRevision] = createSignal(0)

export const organizerRevision = revision

export function bumpOrganizerRevision(): void {
  setRevision((value) => value + 1)
}
