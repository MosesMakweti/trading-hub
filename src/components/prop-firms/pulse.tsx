"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
export function Pulse({ rail = false }: { rail?: boolean }) {
  const router = useRouter();
  const [alerts, setAlerts] = useState<{ href: string; text: string }[]>([]);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    let last = "",
      busy = false;
    async function check() {
      if (document.hidden || busy) return;
      busy = true;
      try {
        const response = await fetch("/api/prop-monitor", {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!response.ok) throw Error();
        const { token, alerts } = await response.json();
        if (!rail && last && token !== last) router.refresh();
        last = token;
        setAlerts(alerts);
        setFailed(false);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      } finally {
        busy = false;
      }
    }
    void check();
    const timer = setInterval(check, 30000);
    document.addEventListener("visibilitychange", check);
    return () => {
      controller.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [router, rail]);
  if (!failed && !alerts.length) return null;
  return (
    <aside
      role="status"
      className="mb-2 rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-2 text-sm"
    >
      {failed ? (
        "Account monitoring unavailable. Displayed results may be stale."
      ) : (
        <details>
          <summary>
            {alerts[0].text}
            {alerts.length > 1 ? " +" + (alerts.length - 1) : ""}
          </summary>
          {alerts.map((a) => (
            <Link className="block py-2 workspace-action" key={a.href} href={a.href}>
              {a.text}
            </Link>
          ))}
        </details>
      )}
    </aside>
  );
}
