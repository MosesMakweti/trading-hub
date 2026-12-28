import { InstrumentLabel } from "@/components/brand/instrument-glyph";
import Link from "next/link";
import type { Practice } from "@/server/services/mindset-practice";
import type { MindsetSessionDTO } from "@/server/services/mindset.service";
import { ArrowUpRight } from "lucide-react";

export function PracticeLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link className="mind-link" href={href}>
      {children}
      <ArrowUpRight size={15} />
    </Link>
  );
}

export function Commitments({ practice: p }: { practice: Practice }) {
  return (
    <section className="mind-card">
      <small>Edge Review</small>
      <h2>Active commitments</h2>
      {p.commitments === null ? (
        <p>Commitments unavailable.</p>
      ) : p.commitments.length ? (
        p.commitments.map((c) => (
          <article key={c.id}>
            <strong>{c.title}</strong>
            <p>
              {c.reviewType === "WEEKLY" ? "Weekly" : "Monthly"} ·{" "}
              {c.current?.applicableObservations
                ? `Followed on ${c.current.followed} of ${c.current.applicableObservations} applicable days`
                : "No applicable observations yet"}
            </p>
          </article>
        ))
      ) : (
        <p>
          Commitments from your latest weekly and monthly reviews will appear
          here.
        </p>
      )}
      <PracticeLink href="/edge">Open Edge Review</PracticeLink>
    </section>
  );
}

export function PreparationLog({
  sessions,
}: {
  sessions: MindsetSessionDTO[];
}) {
  const done = sessions.filter((s) => s.status === "COMPLETED").length;
  return (
    <section className="mind-card">
      <small>Preparation history</small>
      <h2>
        {sessions.length
          ? `${done} of ${sessions.length} completed`
          : "Your first session"}
      </h2>
      {sessions.length ? (
        <>
          <div className="mind-strip" aria-hidden>
            {[...sessions].reverse().map((s) => (
              <i key={s.id} data-state={s.status} />
            ))}
          </div>
          <p>
            Latest {sessions.length} ·{" "}
            {sessions.filter((s) => s.status === "INTERRUPTED").length} ended
            early · {sessions.filter((s) => s.status === "IN_PROGRESS").length}{" "}
            in progress
          </p>
        </>
      ) : (
        <p>
          Begin a session to record your preparation time and the mantras you
          practised by category.
        </p>
      )}
    </section>
  );
}

export function Moods({
  practice: p,
  compact = false,
}: {
  practice: Practice;
  compact?: boolean;
}) {
  return (
    <section className="mind-card">
      <small>Journal · Pre-trade</small>
      <h2>Recorded moods</h2>
      {p.total === null ? (
        <p>Journal unavailable.</p>
      ) : p.total ? (
        <p>
          {p.tagged} of the last {p.total} trades have tags. Each trade can have
          several.
        </p>
      ) : (
        <p>
          Record a mood before a trade in Journal to see how often it appears.
        </p>
      )}
      {p.moods.slice(0, compact ? 4 : undefined).map((m) => (
        <div key={m.label} className="mind-bar">
          <span>{m.label}</span>
          <div>
            <i style={{ width: (m.count / p.tagged) * 100 + "%" }} />
          </div>
          <b>{m.count}</b>
        </div>
      ))}
      <PracticeLink
        href={compact || !p.tagged ? "/journal" : "/analytics?range=all#section-behavioral"}
      >
        {compact || !p.tagged ? "Open Journal" : "Compare outcomes in Analytics"}
      </PracticeLink>
    </section>
  );
}

function Note({ label, value }: { label: string; value?: string | null }) {
  return value ? (
    <>
      <small>{label}</small>
      <div className="whitespace-pre-wrap">{value}</div>
    </>
  ) : null;
}

export function Reviews({ practice: p }: { practice: Practice }) {
  return (
    <section className="mind-card">
      <small>Trade psychology</small>
      <h2>Before and after execution</h2>
      {!p.records.length && (
        <p>
          {p.total === null
            ? "Journal unavailable."
            : "No check-ins or assessments in this sample."}
        </p>
      )}
      {p.records.map((t) => (
        <details key={t.id}>
          <summary>
            <InstrumentLabel symbol={t.assetSymbol} /> · {t.date}
            <span>{t.tags.join(" · ") || "Review"}</span>
          </summary>
          {t.preTradeMoodIntensity != null && (
            <p>Intensity {t.preTradeMoodIntensity}/5</p>
          )}
          <Note label="Mood note" value={t.preTradeMoodNote} />
          <Note label="Mindset" value={t.psychPreTradeMindset} />
          {t.psychology && (
            <p>Psychology · {t.psychology.psychologyPercent}% · Grade {t.psychology.grade}</p>
          )}
          <Note label="Reflection" value={t.psychPostTradeReflection} />
          <Note label="Lesson" value={t.psychLessonsLearned} />
          <Note label="Next time" value={t.psychWhatToWorkOn} />
          <PracticeLink href={`/journal/${t.date}/trades/${t.id}`}>
            Review trade
          </PracticeLink>
        </details>
      ))}
      <PracticeLink href="/journal">Open Journal</PracticeLink>
    </section>
  );
}

export function Lessons({ practice: p }: { practice: Practice }) {
  return (
    <section className="mind-card">
      <small>Close of day</small>
      <h2>Recent reflections</h2>
      {p.days === null ? (
        <p>Reflections unavailable.</p>
      ) : !p.days.length ? (
        <p>
          When you reflect at the end of a trading day, you can revisit your
          notes here.
        </p>
      ) : (
        p.days.map((d) => (
          <details key={d.date}>
            <summary>
              {d.date}
              <span>
                {d.dayMainLesson || d.dayCarryForward || "Read reflection"}
              </span>
            </summary>
            <Note label="Went well" value={d.dayWentWell} />
            <Note label="Improve" value={d.dayToImprove} />
            <Note label="Lesson" value={d.dayMainLesson} />
            <Note label="Carry forward" value={d.dayCarryForward} />
            <PracticeLink href={`/journal/${d.date}`}>Open day</PracticeLink>
          </details>
        ))
      )}
      <PracticeLink href="/today">Open Today</PracticeLink>
    </section>
  );
}
