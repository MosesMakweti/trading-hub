import { ResearchShell } from "@/components/simulation/research-shell";
export default function Layout({ children }: { children: React.ReactNode }) {
  return <ResearchShell>{children}</ResearchShell>;
}
