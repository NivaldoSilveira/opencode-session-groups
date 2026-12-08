import { usePanel, type MountedSession } from "@opencode/plugin/gui"
import { OrganizerView } from "./organizer"

interface Props {
  ctx: any
  session: MountedSession
}

/**
 * Pinned "Groups" tab of the side panel. It only mounts the frame and hands over
 * the routed session; the list, the search and the actions are the same as the
 * dialog, in panel mode.
 */
export function GroupsPanel(props: Props) {
  const panel = usePanel()
  return (
    <div class="osg-panel-frame">
      <OrganizerView
        ctx={props.ctx}
        session={props.session}
        layout="panel"
        visible={() => panel.visible()}
      />
    </div>
  )
}
