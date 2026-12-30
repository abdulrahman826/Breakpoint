export interface Test {
  id: string;
  label: string;
  tool?: string;
  minutes: number;
  faulty: string;
  healthy: string;
  informative: boolean;
  requires?: string[];
  distractor?: boolean;
  why_not?: string;
  target?: string;
}
export interface Step {
  action: string;
  node?: string;
  with?: string;
  value_nm?: number;
  test?: string;
  expect?: string;
  note?: string;
}
type State = Record<string, string | number | boolean>;
export interface Scenario {
  id: string;
  schema: number;
  model: string;
  title: string;
  domain: string;
  skills: string[];
  machine_note?: string;
  complaint: string;
  healthy_state: State;
  inject: { node: string; visual: string; set: State };
  symptoms?: { text?: string; channel: string }[];
  tests: Test[];
  fix: { steps: Step[]; wrong_fixes?: { node: string; feedback: string }[] };
  expert_path: string[];
  expert_minutes: number;
  why_prompt: string;
  why_keywords: string[];
  budget_minutes: number;
  cause?: string;
}
export interface Run {
  log: { id: string; minutes: number; at: number }[];
  minutes: number;
  step: number;
  state: State;
  verified: boolean;
  wrong: string[];
  disorder: boolean;
  feedback: string;
  actions: {
    action: string;
    node: string;
    value?: number;
    ok: boolean;
    message: string;
  }[];
}
export function expand(s: string) {
  if (typeof s !== "string" || !s.trim()) throw Error("Missing part");
  const m = /^(.*?)(\d+)\.\.(\d+)$/.exec(s);
  if (!m) {
    if (s.includes("..")) throw Error("Invalid range " + s);
    return [s];
  }
  const [, base, a, b] = m;
  if (!Number.isSafeInteger(+b) || +b < +a || +b - +a > 2048)
    throw Error("Invalid part range " + s);
  return Array.from(
    { length: +b - +a + 1 },
    (_, i) => base + String(+a + i).padStart(a.length, "0"),
  );
}
export function validate(s: Scenario, names: string[]) {
  const check = (ok: unknown, key: string) => {
    if (!ok) throw Error((s?.id || "Scenario") + " · " + key);
  };
  const str = (v: unknown) => typeof v === "string" && v.trim().length > 0;
  const positive = (x: number) => Number.isSafeInteger(x) && x > 0;
  const list = (a: string[]) => Array.isArray(a) && a.length && a.every(str);
  const node = (v: string) =>
    check(
      expand(v).every((n) => names.includes(n)),
      "Unknown node " + v,
    );
  check(s?.schema === 1, "schema");
  for (const k of ["id", "title", "model", "complaint", "why_prompt"] as const)
    check(str(s[k]), k);
  check(positive(s.budget_minutes), "budget_minutes");
  check(list(s.skills), "skills");
  check(list(s.why_keywords), "why_keywords");
  check(
    s.healthy_state &&
      !Array.isArray(s.healthy_state) &&
      typeof s.healthy_state === "object" &&
      Object.keys(s.healthy_state).length &&
      Object.values(s.healthy_state).every(
        (v) => typeof v === "boolean" || str(v) || Number.isFinite(v),
      ),
    "healthy_state",
  );
  if (s.symptoms !== undefined)
    check(
      Array.isArray(s.symptoms) &&
        s.symptoms.every(
          (x) =>
            x &&
            str(x.channel) &&
            (x.text === undefined ? x.channel === "sound" : str(x.text)),
        ),
      "symptoms",
    );
  check(s.inject?.node && s.inject?.set && str(s.inject.visual), "inject");
  node(s.inject.node);
  check(
    Object.entries(s.inject.set).some(([k, v]) => v !== s.healthy_state[k]) &&
      Object.entries(s.inject.set).every(
        ([k, v]) =>
          Object.hasOwn(s.healthy_state, k) &&
          typeof v === typeof s.healthy_state[k],
      ),
    "inject.set",
  );
  check(Array.isArray(s.tests) && s.tests.length, "tests");
  const map = new Map(s.tests.map((t) => [t.id, t]));
  check(map.size === s.tests.length, "duplicate test id");
  const visiting = new Set<string>(),
    visited = new Set<string>();
  function visit(id: string) {
    check(!visiting.has(id), "Circular prerequisite " + id);
    if (visited.has(id)) return;
    const t = map.get(id);
    if (!t) throw Error(s.id + " · unknown test " + id);
    visiting.add(id);
    check(
      [id, t.label, t.faulty, t.healthy].every(str) &&
        positive(t.minutes) &&
        typeof t.informative === "boolean" &&
        (t.distractor === undefined || typeof t.distractor === "boolean"),
      "tests " + id,
    );
    if (t.target) node(t.target);
    if (t.requires !== undefined) {
      check(Array.isArray(t.requires), "requires");
      t.requires.forEach(visit);
    }
    visiting.delete(id);
    visited.add(id);
  }
  s.tests.forEach((t) => visit(t.id));
  check(list(s.expert_path), "expert_path");
  const used = new Set<string>();
  let sum = 0;
  for (const id of s.expert_path) {
    const t = map.get(id);
    check(
      t && !used.has(id) && t.requires?.some((k) => !used.has(k)) !== true,
      "expert_path " + id,
    );
    used.add(id);
    sum += t!.minutes;
  }
  check(sum === s.expert_minutes && sum <= s.budget_minutes, "expert_minutes");
  check(Array.isArray(s.fix?.steps) && s.fix.steps.length >= 2, "fix.steps");
  for (const [i, f] of s.fix.steps.entries()) {
    if (i === s.fix.steps.length - 1) {
      check(
        f.action === "verify" &&
          f.test &&
          map.has(f.test) &&
          f.expect === "healthy" &&
          map.get(f.test)?.healthy !== map.get(f.test)?.faulty,
        "verify",
      );
      continue;
    }
    check(
      ["remove", "replace", "refit", "torque", "prime", "service"].includes(
        f.action,
      ),
      "action",
    );
    if (f.action !== "prime") node(f.node!);
    if (f.action === "torque")
      check(Number.isFinite(f.value_nm) && f.value_nm! > 0, "value_nm");
    if (f.action === "replace") {
      node(f.with!);
      check(f.with!.startsWith("part."), "replacement");
    }
  }
  for (const f of s.fix.wrong_fixes || []) {
    node(f.node);
    check(str(f.feedback), "feedback");
  }
}
export function start(s: Scenario): Run {
  return {
    log: [],
    minutes: 0,
    state: { ...s.healthy_state, ...s.inject.set },
    step: 0,
    verified: false,
    wrong: [],
    actions: [],
    disorder: false,
    feedback: "",
  };
}
export function lock(s: Scenario, r: Run, t: Test) {
  if (r.verified || r.step) return "Repair started";
  const done = r.log.map((e) => e.id);
  if (done.includes(t.id)) return "Recorded";
  const missing = t.requires?.filter((k) => !done.includes(k)) ?? [];
  if (missing.length)
    return (
      "First: " +
      missing.map((id) => s.tests.find((j) => j.id === id)!.label).join(", ")
    );
  if (r.minutes + t.minutes > s.budget_minutes) return "Over budget";
  return "";
}
export function test(s: Scenario, r: Run, id: string): Run {
  const t = s.tests.find((x) => x.id === id);
  if (!t) throw Error("Unknown test");
  const error = lock(s, r, t);
  if (error) throw Error(error);
  const minutes = r.minutes + t.minutes;
  return {
    ...r,
    minutes,
    log: [...r.log, { id, minutes: t.minutes, at: minutes }],
    feedback: t.faulty,
  };
}
export function repair(
  s: Scenario,
  r: Run,
  action: string,
  node = "",
  value?: number,
): Run {
  if (r.verified || !r.log.length) throw Error("No active diagnosis");
  const f = s.fix.steps[r.step],
    matches = (x: Step) =>
      x.action === action && (!x.node || expand(x.node).includes(node));
  const ok = matches(f) && (action !== "torque" || value === f.value_nm);
  let message = "",
    state = r.state,
    verified = false;
  const wrong =
    action === "replace"
      ? s.fix.wrong_fixes?.find((x) => expand(x.node).includes(node))
      : undefined;
  if (!ok) {
    message =
      wrong?.feedback ||
      (matches(f)
        ? "Check the specified torque."
        : "That action does not match the next repair step. Revisit your evidence.");
  } else if (action === "verify") {
    const t = s.tests.find((x) => x.id === f.test)!;
    verified = Object.entries(s.healthy_state).every(
      ([k, v]) => r.state[k] === v,
    );
    if (!verified)
      throw Error(
        "Verification failed. The machine is outside the healthy state.",
      );
    message = t.healthy;
  } else {
    if (r.step === s.fix.steps.length - 2) state = { ...s.healthy_state };
    message = f.note || "Step complete.";
  }
  return {
    ...r,
    state,
    verified,
    step: r.step + Number(ok),
    wrong: ok ? r.wrong : [...r.wrong, node || action],
    disorder:
      r.disorder || (!ok && s.fix.steps.slice(r.step + 1).some(matches)),
    feedback: message,
    actions: [...r.actions, { action, node, value, ok, message }],
  };
}
export function score(s: Scenario, r: Run) {
  const tests = r.log.map((e) => s.tests.find((t) => t.id === e.id)!);
  const cheap = new Set(
    s.tests.filter((t) => t.informative && t.minutes <= 6).map((t) => t.id),
  );
  let premature = false;
  for (const t of tests) {
    if (t.minutes >= 30 && cheap.size) premature = true;
    cheap.delete(t.id);
  }
  const components = [
    (40 * tests.filter((t) => t.informative).length) /
      Math.max(tests.length, 1),
    (25 * s.expert_minutes) / Math.max(s.expert_minutes, r.minutes),
    Math.max(0, 15 - 5 * tests.filter((t) => t.distractor).length),
    premature ? 0 : 10,
    r.verified ? (r.disorder ? 5 : 10) : 0,
  ];
  return {
    components,
    total: Math.round(components.reduce((a, b) => a + b, 0) * 10) / 10,
    premature,
  };
}
export function normalize(
  tags: string[],
  known: string[],
  legacy: Record<string, string[]>,
) {
  return [
    ...new Set(
      tags.flatMap((k) => {
        if (known.includes(k)) return [k];
        if (!Object.hasOwn(legacy, k)) {
          console.warn("Unknown skill", k);
          return [];
        }
        return legacy[k];
      }),
    ),
  ];
}
export function nextMemory(half = 7, good = true) {
  return Math.min(180, Math.max(1, half * (good ? 1.6 : 0.7)));
}
export function recall(last: number, half: number, day: number) {
  return 2 ** (-Math.max(day - last, 0) / half);
}
