import { CONCEPTS } from "@/components/brand/diagrams";
import { SectionHeading } from "@/components/brand/module-hero";
import { Shapes } from "lucide-react";

/**
 * Concept library — the visual vocabulary strategies are written in. Each
 * card is a precise diagram of a concept (illustrative, not market data) so a
 * playbook can be read at a glance, not only as text.
 */
export function ConceptLibrary({ compact = false }: { compact?: boolean }) {
  const items = compact ? CONCEPTS.slice(0, 6) : CONCEPTS;
  return (
    <section className="space-y-4" aria-labelledby="concept-library">
      <SectionHeading
        eyebrow="Visual playbook"
        title={<span id="concept-library">Concept library</span>}
        icon={Shapes}
        description="The building blocks of a strategy, drawn precisely. Illustrations of each concept's shape — not market data."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(({ key, title, body, Diagram }) => (
          <figure key={key} className="glass lift group overflow-hidden rounded-xl">
            <div className="surface-grid border-b border-border bg-muted/40 px-3 pt-3 pb-1">
              <Diagram />
            </div>
            <figcaption className="space-y-1 p-4">
              <div className="font-semibold tracking-tight">{title}</div>
              <p className="text-sm text-muted-foreground">{body}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
