import { WorkspaceColour } from "@/components/layout/workspace-colour";
import { getBackground } from "@/server/services/workspace-background";
import { requireUser } from "@/server/guards";
import { AppBackdrop } from "@/components/layout/app-backdrop";
import { DeskShell } from "@/components/layout/desk-shell";
import { CommandCenter } from "@/components/shared/command-center";
import { PsychologyResetHost } from "@/components/psychology-reset/psychology-reset-host";
import { getPsychologyResetState } from "@/server/services/psychology-reset.service";
import { CelebrationHost } from "@/components/celebrations/celebration-host";
import { getCelebrationPreferences } from "@/server/services/achievements.service";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  // Optional Trading Psychology Reset: OFF (the default) → nothing renders.
  // A failure here never takes the app down.
  const [background, psychologyReset, celebrationPrefs] = await Promise.all([
    getBackground(user.id),
    getPsychologyResetState(user.id).catch((e) => {
      console.error("[psychology-reset] state load failed", e);
      return { enabled: false, session: null };
    }),
    // Celebrations are optional decoration: a failure falls back to defaults.
    getCelebrationPreferences(user.id).catch(() => ({ animations: true, sound: false })),
  ]);

  return (
    <WorkspaceColour key={user.id} owner={user.id} saved={background.colour}>
      <AppBackdrop selection={background.selection} customUrl={background.customUrl ?? undefined} />
      <DeskShell key={user.id} user={{ id: user.id, name: user.name, email: user.email }} />
      <main className="desk-content min-w-0 flex-1 pt-14">
        <div className="flex-1 p-6">{children}</div>
      </main>
      <CommandCenter />
      <PsychologyResetHost initial={psychologyReset} />
      <CelebrationHost preferences={celebrationPrefs} />
    </WorkspaceColour>
  );
}
