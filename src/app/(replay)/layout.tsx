import { WorkspaceColour } from "@/components/layout/workspace-colour";
import { getBackground } from "@/server/services/workspace-background";
import { AppBackdrop } from "@/components/layout/app-backdrop";
import { requireUser } from "@/server/guards";
import { DeskShell } from "@/components/layout/desk-shell";
import { CommandCenter } from "@/components/shared/command-center";
import { ResearchShell } from "@/components/simulation/research-shell";

export default async function ReplayLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const background = await getBackground(user.id);
  return (
    <WorkspaceColour key={user.id} owner={user.id} saved={background.colour}>
      <AppBackdrop selection={background.selection} customUrl={background.customUrl ?? undefined} />
      <DeskShell key={user.id} user={{ id:user.id, name: user.name, email: user.email }} />
      <CommandCenter />
      <div className="desk-content"><ResearchShell replay>{children}</ResearchShell></div>
    </WorkspaceColour>
  );
}
