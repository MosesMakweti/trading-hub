"use client";
import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  saveProp,
  countAffiliateClick,
} from "@/actions/prop-management.actions";
import type { Firm } from "@/server/services/prop-catalogue.service";
import "./manage.css";
export function localNow() {
  const d = new Date();
  return new Date(+d - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 19);
}
export function Edit({
  id,
  op,
  label,
  help,
  children,
  confirm = "Save",
  primary = false,
  initial = false,
}: {
  id: string | null;
  op: string;
  label: string;
  help: string;
  children: ReactNode;
  confirm?: string;
  primary?: boolean;
  initial?: boolean;
}) {
  const [open, set] = useState(initial),
    [error, show] = useState(""),
    [busy, wait] = useState(false);
  const router = useRouter();
  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!busy) {
          set(v);
          show("");
        }
      }}
    >
      <DialogTrigger className={primary ? "pa-btn pa-blue" : "pa-btn"}>
        {label}
      </DialogTrigger>
      <DialogContent className="max-h-[85dvh] overflow-y-auto">
        <DialogTitle>{label}</DialogTitle>
        <DialogDescription>{help}</DialogDescription>
        <form
          className="pa-form"
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy) return;
            wait(true);
            show("");
            const data = Object.fromEntries(
              new FormData(e.currentTarget),
            ) as Record<string, string>;
            try {
              for(const key of ["when","openedAt","closedAt"])if(data[key]) data[key] = new Date(data[key]).toISOString();
              const result = await saveProp(id, { ...data, op });
              if (result.error) show(result.error);
              else {
                set(false);
                if (result.href) router.push(result.href);
                else router.refresh();
              }
            } catch {
              show(
                "Connection interrupted. Check the account before retrying.",
              );
            } finally {
              wait(false);
            }
          }}
        >
          {children}
          {error && <p role="alert">{error}</p>}
          <button className="pa-btn pa-blue" disabled={busy}>
            {busy ? "Saving…" : confirm}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
export function Amount({
  name,
  label,
  value,
  optional = false,
  min,
}: {
  name: string;
  label: string;
  value?: number;
  optional?: boolean;
  min?: number;
}) {
  return (
    <label>
      {label}
      <input
        name={name}
        type="number"
        step=".01"
        min={min}
        required={!optional}
        defaultValue={value}
      />
    </label>
  );
}
export function Balance({
  id,
  value,
  currency,
  initial,
}: {
  id: string;
  value: number | null;
  currency: string;
  initial?: boolean;
}) {
  return (
    <Edit
      id={id}
      initial={initial}
      label="Update balance"
      op="balance"
      help={
        "Account balance · " +
        currency +
        " · Records an adjustment, separate from trading P&L."
      }
    >
      <Amount name="next" value={value ?? undefined} label="Current balance" />
      <label>
        As of · local time
        <input
          required
          type="datetime-local"
          step="1"
          name="when"
          defaultValue={localNow()}
        />
      </label>
      <label>
        Reason
        <input name="reason" />
      </label>
      <label>
        Notes
        <textarea name="notes" />
      </label>
    </Edit>
  );
}
export function Acquire({
  firm,
  size,
}: {
  firm: Firm;
  size: Firm["products"][number]["sizes"][number];
}) {
  const [copied, set] = useState(false),
    [consent, allow] = useState(false);
  const s = size.spec;
  function open(purchased: boolean) {
    return (
      <Edit
        id={null}
        op="create"
        primary={!purchased}
        label={purchased ? "Confirm external purchase" : "Log evaluation"}
        confirm="Create account"
        help={
          firm.name +
          " · " +
          s.name +
          " · " +
          s.size.toLocaleString() +
          " " +
          s.currency +
          (purchased
            ? " · Self-reported purchase"
            : " · Virtual only. No purchase required.")
        }
      >
        <input
          type="hidden"
          name="mode"
          value={purchased ? "PURCHASED" : "VIRTUAL"}
        />
        <input type="hidden" name="spec" value={size.specificationId} />
        {purchased && (
          <label>
            <input type="checkbox" required /> I completed checkout with the
            firm.
          </label>
        )}
        <label>
          Account name
          <input
            name="name"
            maxLength={100}
            required
            defaultValue={
              firm.name + " · " + s.name + " " + s.size.toLocaleString()
            }
          />
        </label>
        <Amount
          name="start"
          label="Starting balance"
          min={0.01}
          value={s.size}
        />
        <Amount name="fee" optional min={0} label="Fee paid · optional" />
        <label>
          Creation date
          <input
            name="date"
            type="date"
            required
            defaultValue={localNow().slice(0, 10)}
          />
        </label>
        <Amount name="balance" label="Current balance · optional" optional />
        <label>
          Notes
          <textarea name="notes" />
        </label>
      </Edit>
    );
  }
  return (
    <div className="pf-line">
      {open(false)}
      {size.purchase ? (
        <a
          onClick={() => {
            if (consent) void countAffiliateClick(size.id, true);
          }}
          href={size.purchase}
          target="_blank"
          rel="sponsored noreferrer"
        >
          Purchase evaluation ↗
        </a>
      ) : (
        <span>Affiliate checkout unavailable</span>
      )}
      {firm.offer && (
        <button
          onClick={async () => {
            await navigator.clipboard.writeText(firm.offer!.code);
            set(true);
          }}
        >
          {copied ? "Copied" : "Copy " + firm.offer.code}
        </button>
      )}
      {size.purchase && (
        <label>
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => allow(e.target.checked)}
          />{" "}
          Allow anonymous affiliate click counting
        </label>
      )}
      {open(true)}
    </div>
  );
}
