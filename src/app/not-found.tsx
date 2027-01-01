import Link from "next/link";
import { Compass } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";

export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-[70dvh] max-w-xl place-items-center px-5">
      <EmptyState
        icon={Compass}
        title="Page unavailable"
        description="This link may be outdated, or the record may belong to another account."
        action={
          <Link href="/" className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
            Return to Traditorium
          </Link>
        }
      />
    </main>
  );
}
