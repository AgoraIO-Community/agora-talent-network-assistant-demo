const yes = ["Yes", "No"];
export const arrangements = [
  "Between-term internship",
  "Part-time during school",
  "Full-time during school",
  "Full-time after graduation",
];
export type Question = {
  id: string;
  label: string;
  title: string;
  kind: string;
  options?: string[];
  hint?: string;
};
const q = (
  id: string,
  label: string,
  title: string,
  kind = "story",
  options?: string[],
  hint?: string,
): Question => ({ id, label, title, kind, options, hint });
export const contact = [
  q("email", "Email address", "Where can we reach you?", "email"),
  q(
    "profile",
    "Profile URL",
    "Where can we see your work?",
    "url",
    undefined,
    "Use a LinkedIn profile or a public résumé link.",
  ),
  q("name", "Full name", "What’s your full name?", "text"),
];
export const sample = {
  email: "casey.rivera@example.com",
  profile: "https://www.linkedin.com/in/fictional-demo-casey-rivera-000000",
  name: "Casey Rivera",
};
export const sampleResume =
  "Product engineer · 4 years building collaborative tools. Led a three-person team that shipped a browser-based level editor. TypeScript, React and WebGL.";
export type Draft = {
  answers: Record<string, string>;
  current: string;
  revision: number;
};
export const initial = (): Draft => ({
  answers: {},
  current: "founder",
  revision: 0,
});
export function questions(a: Draft["answers"]) {
  return [
    q(
      "founder",
      "Founding",
      "Are you starting a company or considering it?",
      "choice",
      yes,
    ),
    q(
      "student",
      "Student status",
      "Are you a full-time student?",
      "choice",
      yes,
    ),
    ...(a.student === "Yes"
      ? [
          q(
            "graduation",
            "Graduation",
            "When do you expect to graduate?",
            "date",
          ),
          q(
            "schedule",
            "Work schedule",
            "Which work arrangements suit you?",
            "multi",
            arrangements,
            "Select all that fit.",
          ),
        ]
      : []),
    q(
      "newsletter",
      "Newsletter",
      "Would you like the newsletter?",
      "choice",
      yes,
      "Preview only. No email will be sent.",
    ),
    q(
      "resume",
      "Résumé",
      "What’s your background?",
      "resume",
      undefined,
      "Share a brief professional summary. Leave out contact details.",
    ),
    q(
      "project",
      "Project",
      "What have you built that you’re proud of?",
      "story",
      undefined,
      "What problem did it solve, and for whom?",
    ),
    q(
      "impact",
      "Contribution",
      "What did you personally change?",
      "story",
      undefined,
      "Describe one decision you made and its impact.",
    ),
    q("next", "Next challenge", "What would you like to build next?"),
    q("avoid", "Dealbreakers", "What would you prefer to avoid?"),
    q("availability", "Availability", "When could you start?", "choice", [
      "Immediately",
      "Within a month",
      "In 1–3 months",
      "Later",
      "Just exploring",
    ]),
    q(
      "location",
      "Location",
      "Where would you like to work?",
      "story",
      undefined,
      "Include cities or a preference for remote work.",
    ),
    q("visa", "Sponsorship", "Will you need visa sponsorship?", "choice", [
      "Yes",
      "No",
      "Unsure",
      "Prefer to skip",
    ]),
  ];
}
export const step = (s: Draft) =>
  questions(s.answers).find((q) => q.id === s.current);
export function guide(s: Draft) {
  const field = step(s);
  return {
    revision: s.revision,
    field: s.current,
    ask: field?.title ?? "Your draft is ready to review on screen.",
    choices: field?.options,
    format:
      field?.kind === "date"
        ? "YYYY-MM-DD"
        : field?.kind === "multi"
          ? "comma-separated choices"
          : field?.kind,
    manual: !field || field.id === "newsletter",
  };
}
export function change(s: Draft, b: Record<string, unknown>, voice = false) {
  const id = String(b.field);
  if (Number(b.revision) !== s.revision)
    return "The screen changed. Check the current question.";
  const list = questions(s.answers);
  if (
    b.action === "edit" &&
    !voice &&
    list.some((q) => q.id === id) &&
    s.answers[id]
  ) {
    s.current = id;
    s.revision++;
    return;
  }
  const f = step(s);
  if (b.action !== "answer" || !f || f.id !== id)
    return "Answer the current question first.";
  if (voice && id === "newsletter") return "Please choose on screen.";
  let value = typeof b.value === "string" ? b.value.trim() : "";
  if (!value || value.length > 800 || value.includes("{{args."))
    return "Use 1 to 800 characters.";
  if (
    f.kind === "date" &&
    (!/^\d{4}-\d\d-\d\d$/.test(value) ||
      !Number.isFinite(Date.parse(value)) ||
      new Date(value).toISOString().slice(0, 10) !== value ||
      value < new Date().toISOString().slice(0, 10))
  )
    return "Choose today or a future date.";
  if (f.options) {
    const parts =
      f.kind === "multi" ? value.split(",").map((p) => p.trim()) : [value];
    if (!parts.every((p) => f.options!.includes(p)))
      return "Choose from the options on screen.";
    value = [...new Set(parts)].join(", ");
  }
  s.answers[id] = value;
  if (id === "student" && value === "No") {
    delete s.answers.graduation;
    delete s.answers.schedule;
  }
  s.current =
    questions(s.answers).find((q) => !s.answers[q.id])?.id ?? "review";
  s.revision++;
}
