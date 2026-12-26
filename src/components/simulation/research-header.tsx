import type { ReactNode } from "react";
export function ResearchHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <header className="bt-heading">
      <div>
        <span className="bt-kicker">Historical research · Simulation</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {actions}
    </header>
  );
}
