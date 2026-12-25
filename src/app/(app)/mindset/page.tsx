import { requireUser } from "@/server/guards";
import { loadMindsetDashboard } from "@/server/services/mindset.service";
import { MindsetDashboard } from "@/components/mindset/mindset-dashboard";
import { loadPractice } from "@/server/services/mindset-practice";

export default async function MindsetPage() {
  const { id } = await requireUser();
  const [data, practice] = await Promise.all([
    loadMindsetDashboard(id),
    loadPractice(id),
  ]);
  return <MindsetDashboard data={data} practice={practice} />;
}
