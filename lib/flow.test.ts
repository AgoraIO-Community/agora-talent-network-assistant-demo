import { test } from "node:test";
import assert from "node:assert/strict";
import { change, initial, guide, arrangements, questions } from "./flow";
function setup() {
  const s = initial();
  const save = (value: string) =>
    assert.equal(
      change(s, {
        action: "answer",
        field: s.current,
        revision: s.revision,
        value,
      }),
      undefined,
    );
  save("No");
  return { s, save };
}
test("student branch, then correction removes both dependent answers", () => {
  const { s, save } = setup();
  save("Yes");
  assert.equal(s.current, "graduation");
  save("2099-01-01");
  save(arrangements.join(", "));
  assert.equal(s.current, "newsletter");
  change(s, { action: "edit", field: "student", revision: s.revision });
  save("No");
  assert.deepEqual(s.answers, { founder: "No", student: "No" });
});
test("reject stale, invalid, wrong-field and voice opt-in writes", () => {
  const { s, save } = setup();
  for (const b of [
    { revision: 0 },
    { value: "Maybe" },
    { field: "newsletter" },
  ])
    assert.ok(
      change(
        s,
        { action: "answer", field: "student", value: "Yes", revision: 1, ...b },
        true,
      ),
    );
  save("No");
  assert.ok(
    change(
      s,
      { action: "answer", field: "newsletter", value: "Yes", revision: 2 },
      true,
    ),
  );
  assert.equal(guide(s).manual, true);
});
test("date and option validation", () => {
  const { s, save } = setup();
  save("Yes");
  for (const value of ["2099-02-29", "2020-01-01", "abc"])
    assert.ok(
      change(s, { action: "answer", field: "graduation", revision: 2, value }),
    );
  save("2099-02-20");
  assert.ok(
    change(s, {
      action: "answer",
      field: "schedule",
      revision: 3,
      value: "Other",
    }),
  );
});
test("nonstudent completes review, can reopen and edit a story", () => {
  const { s, save } = setup();
  save("No");
  for (const q of questions(s.answers).slice(2))
    save(q.options?.[0] ?? "My answer");
  assert.equal(s.current, "review");
  change(s, { action: "edit", field: "project", revision: s.revision });
  save("A game");
  assert.equal(s.answers.project, "A game");
  assert.equal(s.current, "review");
  assert.ok(!JSON.stringify(guide(s)).includes("A game"));
});
