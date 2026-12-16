"use client";
import { useState, useRef, useEffect } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Mic,
  MicOff,
  X,
  Check,
  Download,
  AudioLines,
} from "lucide-react";
import {
  contact,
  questions,
  sample,
  sampleResume,
  initial,
  type Question,
  type Draft,
} from "@/lib/flow";
import { connect } from "@/lib/voice";
const num = (n: number) => String(n).padStart(2, "0");
const stages = [
  ["Basics", "Your profile and student status"],
  ["Background", "A short résumé summary"],
  ["Your work", "Four questions about what you build"],
  ["Preferences", "Timing, location and sponsorship"],
];
export default function Page() {
  const [draft, setDraft] = useState<Draft>(initial);
  const [personal, setPersonal] = useState<Record<string, string>>({});
  const [local, setLocal] = useState("email");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [live, setLive] = useState(false);
  const [muted, setMuted] = useState(false);
  const [level, setLevel] = useState(0);
  const key = useRef("");
  const voice = useRef<Awaited<ReturnType<typeof connect>> | null>(null);
  const all = [...contact, ...questions(draft.answers)];
  const answers = { ...personal, ...draft.answers };
  const current = local || draft.current;
  const drawer = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (drawer.current) drawer.current.open = false;
    window.scrollTo(0, 0);
  }, [current]);
  const index =
    current === "review" ? all.length : all.findIndex((q) => q.id === current);
  const field = all[index];
  const stage =
    index <= all.findIndex((q) => q.id === "newsletter")
      ? 0
      : current === "resume"
        ? 1
        : ["next", "avoid", "impact", "project"].includes(current)
          ? 2
          : 3;
  useEffect(() => {
    const cleanup = () => {
      void voice.current?.stop();
    };
    window.addEventListener("pagehide", cleanup);
    return () => window.removeEventListener("pagehide", cleanup);
  }, []);
  async function run(task: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await task();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Try again.");
    } finally {
      setBusy(false);
    }
  }
  async function send(action: string, id?: string, value?: string) {
    const previous = key.current;
    const res = await fetch("/api/application", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-draft": previous },
      body: JSON.stringify({
        action,
        field: id,
        value,
        revision: draft.revision,
      }),
    });
    const data = await res.json();
    if (previous !== key.current) return;
    if (data.key) key.current = data.key;
    if (data.draft)
      setDraft((old) =>
        data.draft.revision >= old.revision ? data.draft : old,
      );
    if (data.error) throw Error(data.error);
  }
  async function stop() {
    await voice.current?.stop();
    voice.current = null;
    setLive(false);
    setMuted(false);
  }
  async function start() {
    if (!key.current) await send("begin");
    voice.current = await connect(
      key.current,
      () =>
        void send("read").catch(() =>
          setError("Reconnect to refresh your draft."),
        ),
      setLevel,
      () => {
        setLive(false);
        setMuted(false);
        setError("Voice session ended. You can reconnect.");
      },
    );
    setLive(true);
  }
  function basics(next: Record<string, string>, talk = false) {
    void run(async () => {
      setPersonal(next);
      const pending = contact.find((q) => !next[q.id]);
      if (!pending && !key.current) await send("begin");
      setLocal(pending?.id ?? "");
      if (talk) await start();
    });
  }
  function edit(id: string) {
    void run(async () => {
      if (contact.some((q) => q.id === id)) {
        await stop();
        setLocal(id);
      } else {
        await send("edit", id);
        setLocal("");
      }
    });
  }
  function reset() {
    void run(async () => {
      await stop();
      if (key.current) await send("erase").catch(() => {});
      key.current = "";
      setLocal("email");
      setPersonal({});
      setDraft(initial());
    });
  }
  function download() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify({ preview: true, answers }, null, 2)], {
        type: "application/json",
      }),
    );
    const a = document.createElement("a");
    a.download = "talent-draft.json";
    a.href = url;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const history = (
    <div>
      <div className="line tag">
        Your answers{" "}
        <span>
          {Object.keys(answers).length} / {all.length}
        </span>
      </div>
      {all.map((q, i) =>
        answers[q.id] || q.id === current ? (
          <div
            className={"row " + (current === q.id ? "selected" : "")}
            key={q.id}
          >
            <small>{num(i + 1)}</small>
            <div>
              {q.label}
              <p>{answers[q.id]}</p>
            </div>
            {answers[q.id] && q.id !== current && (
              <button
                className="tag"
                disabled={busy}
                onClick={() => edit(q.id)}
              >
                Edit
              </button>
            )}
          </div>
        ) : null,
      )}
    </div>
  );
  return (
    <>
      <header>
        <div className="brand">
          <i />
          talent network
        </div>
        <span className="tag badge">Voice preview</span>
        <a
          className="tag"
          href="https://speedrun-talent-network.com/join/"
          target="_blank"
          rel="noreferrer"
        >
          Original application <ArrowUpRight size={16} />
        </a>
      </header>
      <main>
        <aside className="left">{history}</aside>
        <section>
          <details ref={drawer}>
            <summary className="tag">
              Your answers · {Object.keys(answers).length} / {all.length}
            </summary>
            {history}
          </details>
          <div className="track">
            <div
              style={{ width: (100 * (index + 1)) / (all.length + 1) + "%" }}
            />
          </div>
          <div className="line tag meta">
            <span>{field ? "Question " + num(index + 1) : "Review"}</span>
            <span>
              {stage ? "Proposed · " : ""}
              {stages[stage][0]}
            </span>
          </div>
          {field ? (
            <>
              <h1>{field.title}</h1>
              {current === "impact" && (
                <blockquote>{answers.project}</blockquote>
              )}
              {current === "email" && !personal.email && (
                <div className="try">
                  <button
                    className="pearl"
                    disabled={busy}
                    onClick={() => basics(sample, true)}
                  >
                    <AudioLines />
                    Try voice with a sample profile
                    <ArrowRight />
                  </button>
                  <button
                    className="link"
                    disabled={busy}
                    onClick={() => basics(sample)}
                  >
                    Continue as Casey Rivera without voice
                  </button>
                </div>
              )}
              <Answer
                key={current + draft.revision}
                field={field}
                saved={answers[current] || ""}
                busy={busy}
                save={(v) =>
                  local
                    ? basics({ ...personal, [local]: v })
                    : void run(() => send("answer", current, v))
                }
              />
              {!local && (
                <div className="dock">
                  {live ? (
                    <>
                      <div aria-label="Audio level" className="wave">
                        {Array.from({ length: 17 }, (_, i) => (
                          <i
                            key={i}
                            style={{
                              height:
                                4 +
                                Math.min(34, level * 170) *
                                  (0.4 + 0.6 * Math.abs(Math.sin(i * 7))),
                            }}
                          />
                        ))}
                      </div>
                      <b>{muted ? "Muted" : "Quinn is here"}</b>
                      <button
                        aria-label={muted ? "Unmute" : "Mute"}
                        onClick={() =>
                          void run(async () => {
                            await voice.current?.mute(!muted);
                            setMuted(!muted);
                          })
                        }
                      >
                        {muted ? <MicOff /> : <Mic />}
                      </button>
                      <button
                        aria-label="End voice"
                        onClick={() => void run(stop)}
                      >
                        <X />
                      </button>
                    </>
                  ) : (
                    <button
                      className="pearl"
                      disabled={busy}
                      onClick={() => void run(start)}
                    >
                      <AudioLines />
                      Talk with Quinn
                      <ArrowRight />
                    </button>
                  )}
                </div>
              )}
              <p className="hint">
                {local
                  ? "Use fictional details. Contact fields stay in this tab. Voice uses Agora and connected AI services."
                  : live
                    ? "Speak or tap a choice. After a tap, say “next” to hear the question."
                    : "Voice uses Agora and connected AI services. Use fictional details."}
              </p>
            </>
          ) : (
            <>
              <h1>Your profile is ready to review.</h1>
              <article>
                <strong>{personal.name}</strong>
                <p>
                  {answers.location} · {answers.availability}
                </p>
                {answers.next}
              </article>
              <p>This is a practice draft. Nothing has been submitted.</p>
              {live && (
                <button className="link" onClick={() => void run(stop)}>
                  End voice ×
                </button>
              )}
              {all.map((q) => (
                <div className="review" key={q.id}>
                  <div className="line tag">
                    {q.label}
                    <button disabled={busy} onClick={() => edit(q.id)}>
                      Edit
                    </button>
                  </div>
                  {answers[q.id]}
                </div>
              ))}
              <button className="pearl" onClick={download}>
                <Download />
                Download draft
              </button>
            </>
          )}
          {busy && <p role="status">Connecting…</p>}
          {error && <p role="alert">{error}</p>}
          <nav>
            {index > 0 && (
              <button disabled={busy} onClick={() => edit(all[index - 1].id)}>
                Back
              </button>
            )}
            <button disabled={busy} onClick={reset}>
              Start over
            </button>
            {live && (
              <button
                disabled={busy}
                onClick={() => void run(() => send("read"))}
              >
                Sync
              </button>
            )}
          </nav>
        </section>
        <aside className="right">
          <div className="line tag">Application guide</div>
          {stages.map(([name, desc], i) => (
            <div className="row" key={name}>
              <small>{stage > i ? "✓" : num(i + 1)}</small>
              <div>
                <b>{name}</b>
                <p>{desc}</p>
              </div>
              {stage === i && <i className="dot" />}
            </div>
          ))}
          <p className="note">
            Independent practice demo for a16z speedrun applicants. Only the
            signup questions were verified. Later steps are illustrative.
          </p>
        </aside>
      </main>
      <footer className="tag">
        Unofficial demo · No applications sent · Draft expires after 30 minutes
      </footer>
    </>
  );
}
function Answer({
  field: f,
  saved,
  save,
  busy,
}: {
  field: Question;
  saved: string;
  save: (v: string) => void;
  busy: boolean;
}) {
  const [v, set] = useState(saved);
  const choices = v ? v.split(", ") : [];
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (v.trim() && !busy) save(v.trim());
      }}
    >
      {f.hint && <p className="intro">{f.hint}</p>}
      {f.options ? (
        <div className="choices">
          {f.options.map((option) => {
            const active = choices.includes(option);
            return (
              <button
                type="button"
                key={option}
                aria-pressed={active}
                disabled={busy}
                onClick={() =>
                  f.kind === "choice"
                    ? save(option)
                    : set(
                        (active
                          ? choices.filter((o) => o !== option)
                          : [...choices, option]
                        ).join(", "),
                      )
                }
              >
                {option}
                {active && <Check size={16} />}
              </button>
            );
          })}
        </div>
      ) : ["resume", "story"].includes(f.kind) ? (
        <>
          <textarea
            aria-label={f.label}
            placeholder="Write a brief answer…"
            maxLength={800}
            value={v}
            onChange={(e) => set(e.target.value)}
          />
          <div className="line hint">
            {f.kind === "resume" && (
              <button
                type="button"
                className="link"
                onClick={() => set(sampleResume)}
              >
                Load sample summary
              </button>
            )}
            <span>{v.length} / 800</span>
          </div>
        </>
      ) : (
        <input
          aria-label={f.label}
          type={f.kind}
          min={
            f.kind === "date"
              ? new Date().toISOString().slice(0, 10)
              : undefined
          }
          pattern={f.kind === "url" ? "https://.+" : undefined}
          placeholder={sample[f.id as keyof typeof sample]}
          value={v}
          onChange={(e) => set(e.target.value)}
          maxLength={250}
          required
        />
      )}
      {f.kind !== "choice" && (
        <button className="next" disabled={!v.trim() || busy}>
          Continue <ArrowRight size={18} />
        </button>
      )}
    </form>
  );
}
