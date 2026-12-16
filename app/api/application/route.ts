import { change, guide } from "@/lib/flow";
import { lookup, begin, erase } from "@/lib/store";
import { notify } from "@/lib/notify";
export async function POST(req: Request) {
  const json = Response.json;
  const voice = req.headers.has("authorization");
  const [key, secret] = voice
    ? (req.headers.get("authorization") ?? "")
        .replace(/^Bearer /, "")
        .split(".")
    : [req.headers.get("x-draft") ?? ""];
  const b = await req.json().catch(() => null);
  if (!b || typeof b.action !== "string")
    return json({ error: "Invalid request" }, { status: 400 });
  if (!voice && b.action === "begin" && req.headers.has("x-draft")) {
    try {
      const key = begin();
      return json({ key, draft: lookup(key)!.draft });
    } catch {
      return json({ error: "Try again later." }, { status: 429 });
    }
  }
  const s = lookup(key);
  if (!s || (voice && (!s.secret || s.secret !== secret)))
    return json({ error: "Session expired. Start over." }, { status: 401 });
  if (!voice && b.action === "erase") {
    erase(key);
    return json({ ok: true });
  }
  const error = b.action === "read" ? undefined : change(s.draft, b, voice);
  if (voice) {
    const result = { ok: !error, error, ...guide(s.draft) };
    if (!error && b.action === "answer")
      return json({ ...result, delivered: await notify(s.channel) });
    return json(result);
  }
  return json({ draft: s.draft, error });
}
