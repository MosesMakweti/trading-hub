"use client";
import { Button } from "@/components/ui/button";
export default function LabError({ reset }: { reset: () => void }) {
  return (
    <section role="alert" className="dark rounded-xl bg-background p-8 text-foreground">
      <h2 className="text-xl font-medium">Strategy Lab couldn’t load</h2>
      <p className="my-4 text-muted-foreground">Check your connection and try loading this workspace again.</p>
      <Button onClick={reset}>Try again</Button>
    </section>
  );
}
