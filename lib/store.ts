import { initial } from "./flow";
function create() {
  return {
    draft: initial(),
    expires: Date.now() + 1800000,
    channel: "",
    secret: "",
    agent: "",
    uid: "",
  };
}
type Session = ReturnType<typeof create>;
const host = globalThis as typeof globalThis & {
  talentSessions?: Map<string, Session>;
};
const sessions = (host.talentSessions ??= new Map());
export function lookup(key: string) {
  for (const [id, s] of sessions)
    if (s.expires <= Date.now()) sessions.delete(id);
  return sessions.get(key);
}
export function begin() {
  lookup("");
  if (sessions.size >= 300) throw Error("Session limit");
  const key = crypto.randomUUID();
  sessions.set(key, create());
  return key;
}
export function erase(key: string) {
  sessions.delete(key);
}
