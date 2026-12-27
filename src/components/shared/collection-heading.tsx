import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { NumberTicker } from "@/components/magicui/number-ticker";

export function CollectionHeading({
  href,
  parent,
  title,
  shown,
  total,
  children,
}: {
  href: string;
  parent: string;
  title: string;
  shown: number;
  total: number;
  children: React.ReactNode;
}) {
  return (
    <header className="flex items-end justify-between gap-3 border-b border-border pb-5">
      <div>
        <Link
          href={href}
          className="inline-flex items-center gap-2 py-2 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft size={14} />
          {parent}
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{children}</p>
      </div>
      <div className="shrink-0 text-right tabular-nums" role="status">
        <span className="sr-only">
          {shown} of {total} shown
        </span>
        <div aria-hidden className="text-2xl font-semibold tracking-tight sm:text-4xl">
          <NumberTicker value={shown} grouping /> <span className="text-sm text-muted-foreground">/ {total}</span>
        </div>
        <span aria-hidden className="text-xs text-muted-foreground">
          Shown
        </span>
      </div>
    </header>
  );
}
