import { WorkspaceRedirect } from "@/components/shared/workspace-redirect";


export default async function BacktestRunIndex({ params }: { params: Promise<{ runId: string }> }) {
  const { runId } = await params;
  return <WorkspaceRedirect href={`/backtesting/${runId}/session`} label="session" />;
}
