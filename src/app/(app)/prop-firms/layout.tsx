import WorkspaceFrame from "@/components/layout/workspace-frame"
import {Pulse} from "@/components/prop-firms/pulse"
export default function Layout({children}:{children:React.ReactNode}){
 return <WorkspaceFrame><Pulse/>{children}</WorkspaceFrame>
}
