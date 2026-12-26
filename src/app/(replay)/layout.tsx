import { requireUser } from "@/server/guards";
import { Topbar } from "@/components/layout/topbar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { CommandCenter } from "@/components/shared/command-center";
import { ResearchShell } from "@/components/simulation/research-shell";

export default async function ReplayLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  return (
    <SidebarProvider>
      <Topbar user={{ name: user.name, email: user.email }} />
      <CommandCenter />
      <ResearchShell replay>{children}</ResearchShell>
    </SidebarProvider>
  );
}
