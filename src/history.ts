import {
  nextMemory,
  recall,
  start,
  test,
  repair,
  type Scenario,
  type Run,
} from "./engine";
import type { Machine } from "./types";
export type Attempt = {
  machine: string;
  scenario: string;
  run: Run;
  practice: boolean;
  hints: number;
  notes: string;
  answer: string;
  confidence: string;
  diagnosis: string;
  mistakes: string[];
  time: number;
  finished: boolean;
};
type Memory = {
  day: number;
  half: number;
  machine: string;
  count: number;
  success: number;
};
type Profile = {
  id: string;
  name: string;
  records: Attempt[];
  memory: Record<string, Memory>;
  lessons?: Record<string, Record<string, string>>;
  current?: Attempt;
};
type Data = { profiles: Profile[]; active: string };
const key =
  typeof window !== "undefined" &&
  window.catalog?.length === 1 &&
  window.catalog[0].id === "gearbox"
    ? "breakpoint.gearbox.v1"
    : typeof window !== "undefined" &&
        window.catalog?.some((m) => m.id === "engine")
      ? window.catalog.length > 4
        ? "breakpoint.academy.v1"
        : "breakpoint.classroom.v1"
      : "breakpoint.history.v1";
export const day = () => Math.floor(Date.now() / 86400000);
function fresh(name: string): Profile {
  return {
    id:
      crypto.randomUUID?.() ??
      Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) =>
        x.toString(16).padStart(2, "0"),
      ).join(""),
    name,
    records: [],
    memory: {},
  };
}
const blank = fresh("Learner");
let data: Data = { profiles: [blank], active: blank.id };
export let ephemeral = false;
// Recompute derived fields rather than trusting stored scores, state or step counters.
// The input consists solely of JSON values. Engine errors invalidate the snapshot.
function matchesFields(a: object, b: object) {
  return (
    a !== null &&
    typeof a === "object" &&
    !Array.isArray(a) &&
    Object.keys(a).length === Object.keys(b).length &&
    Object.entries(b).every(
      ([key, value]) => Object.hasOwn(a, key) && Reflect.get(a, key) === value,
    )
  );
}
const natural = (n: number) => Number.isSafeInteger(n) && n >= 0;
const validDate = (time: number) => natural(time) && time <= 8640000000000000;
const validStrings = (v: string[]) =>
  Array.isArray(v) && v.every((x) => typeof x === "string");
function validRun(machine: Machine, s: Scenario, r: Run) {
  if (
    !r ||
    !Array.isArray(r.log) ||
    r.log.length > s.tests.length ||
    !Array.isArray(r.actions) ||
    !validStrings(r.wrong) ||
    typeof r.feedback !== "string"
  )
    return false;
  let replay = start(s);
  for (const entry of r.log) {
    if (!entry || typeof entry.id !== "string") return false;
    replay = test(s, replay, entry.id);
    if (!matchesFields(entry, replay.log[replay.log.length - 1])) return false;
  }
  const testFeedback = replay.feedback;
  let errors = 0;
  for (const entry of r.actions) {
    if (
      !entry ||
      typeof entry.node !== "string" ||
      !s.fix.steps.some((f) => f.action === entry.action) ||
      (entry.action === "prime" || entry.action === "verify"
        ? entry.node !== ""
        : !machine.parts.some((p) => !p.hidden && p.key === entry.node)) ||
      (entry.action === "torque"
        ? entry.value === undefined ||
          !Number.isFinite(entry.value) ||
          entry.value <= 0
        : entry.value !== undefined)
    )
      return false;
    // Failure lists grow independently of step state. Replay one action at a time
    // to keep validation linear even for a long series of unsuccessful repairs.
    replay = repair(
      s,
      { ...replay, actions: [], wrong: [] },
      entry.action,
      entry.node,
      entry.value,
    );
    const result = replay.actions[0];
    if (result.ok !== entry.ok || result.message !== entry.message)
      return false;
    if (!result.ok && r.wrong[errors++] !== replay.wrong[0]) return false;
  }
  return (
    r.minutes === replay.minutes &&
    r.step === replay.step &&
    r.verified === replay.verified &&
    r.disorder === replay.disorder &&
    r.wrong.length === errors &&
    matchesFields(r.state, replay.state) &&
    (r.feedback === replay.feedback ||
      (!replay.step && r.feedback === testFeedback))
  );
}
function validAttempt(a: Attempt, finished: boolean) {
  if (
    !a ||
    a.finished !== finished ||
    !validDate(a.time) ||
    !natural(a.hints) ||
    typeof a.practice !== "boolean" ||
    (!a.practice && a.hints !== 0) ||
    typeof a.notes !== "string" ||
    typeof a.answer !== "string" ||
    !["", "Low", "Medium", "High"].includes(a.confidence) ||
    !validStrings(a.mistakes)
  )
    return false;
  const machine = window.catalog.find((m) => m.id === a.machine);
  const scenario = machine?.cases.find((s) => s.id === a.scenario);
  if (!machine || !scenario || !validRun(machine, scenario, a.run))
    return false;
  if (
    (finished && !a.run.verified) ||
    (a.run.step > 0 && !a.confidence) ||
    ((a.confidence || a.run.actions.length || a.mistakes.length) &&
      a.run.log.length < 2)
  )
    return false;
  if (scenario.fix.steps[0].action !== "service")
    return a.diagnosis === "" && !a.mistakes.length;
  const validTitle = (title: string) =>
    machine.cases.some((s) => s.title === title);
  return (
    (a.diagnosis === "" || validTitle(a.diagnosis)) &&
    (!a.run.step || a.diagnosis === scenario.title) &&
    a.mistakes.every((title) => title !== scenario.title && validTitle(title))
  );
}
function validMemory(memory: Record<string, Memory>) {
  return (
    memory !== null &&
    typeof memory === "object" &&
    !Array.isArray(memory) &&
    Object.entries(memory).every(
      ([id, v]) =>
        v &&
        window.skills.some((s) => s.id === id) &&
        window.catalog.some(
          (m) =>
            m.id === v.machine && m.cases.some((c) => c.skills.includes(id)),
        ) &&
        natural(v.day) &&
        validDate((v.day + 182) * 86400000) &&
        Number.isFinite(v.half) &&
        v.half >= 1 &&
        v.half <= 180 &&
        natural(v.count) &&
        v.count > 0 &&
        natural(v.success) &&
        v.success <= v.count,
    )
  );
}
function validSnapshot(obj: Data) {
  if (!obj || !Array.isArray(obj.profiles)) return false;
  const ids = new Set<string>(),
    names = new Set<string>();
  for (const p of obj.profiles) {
    if (
      !p ||
      typeof p.id !== "string" ||
      !/^[a-zA-Z0-9_-]{1,80}$/.test(p.id) ||
      ids.has(p.id) ||
      typeof p.name !== "string" ||
      !p.name.trim() ||
      p.name !== p.name.trim() ||
      p.name.length > 30 ||
      names.has(p.name.toLowerCase()) ||
      !Array.isArray(p.records) ||
      p.records.length > 150 ||
      !p.records.every((a) => validAttempt(a, true)) ||
      (p.current !== undefined && !validAttempt(p.current, false)) ||
      !validMemory(p.memory) ||
      (p.lessons !== undefined &&
        (!p.lessons ||
          typeof p.lessons !== "object" ||
          Array.isArray(p.lessons) ||
          !Object.entries(p.lessons).every(
            ([machine, log]) =>
              window.catalog.some((m) => m.id === machine) &&
              log &&
              typeof log === "object" &&
              !Array.isArray(log) &&
              Object.values(log).every(
                (v) => typeof v === "string" && v.length <= 800,
              ),
          )))
    )
      return false;
    ids.add(p.id);
    names.add(p.name.toLowerCase());
  }
  return ids.has(obj.active);
}
let snapshot: string | null = null;
try {
  const saved = (snapshot = localStorage.getItem(key));
  if (saved !== null) {
    const obj: Data = JSON.parse(saved);
    if (!validSnapshot(obj)) throw Error("Incompatible progress");
    data = obj;
  }
} catch {
  // Never overwrite unreadable progress. The app reports session-only storage.
  ephemeral = true;
}

export function user() {
  return data.profiles.find((p) => p.id === data.active)!;
}
export function profiles() {
  return data.profiles;
}
export function save() {
  if (!ephemeral)
    try {
      if (localStorage.getItem(key) !== snapshot)
        throw Error("Another tab updated the learner data");
      const next = JSON.stringify(data);
      if (next !== snapshot) localStorage.setItem(key, next);
      snapshot = next;
    } catch {
      ephemeral = true;
    }
  return !ephemeral;
}
export function switchUser(id: string) {
  if (!data.profiles.some((p) => p.id === id))
    throw Error("Profile unavailable");
  data.active = id;
  save();
}
export function addUser(name: string) {
  const n = name.trim();
  if (
    !n ||
    n.length > 30 ||
    data.profiles.some((p) => p.name.toLowerCase() === n.toLowerCase())
  )
    throw Error("Use a unique name of 1–30 characters.");
  const p = fresh(n);
  data.profiles.push(p);
  switchUser(p.id);
}
export function removeUser() {
  data.profiles = data.profiles.filter((p) => p.id !== data.active);
  if (!data.profiles.length) data.profiles.push(fresh("Learner"));
  switchUser(data.profiles[0].id);
}
export function schedule(catalog: Machine[]) {
  return Object.entries(user().memory)
    .flatMap(([id, v]) => {
      const skill = window.skills.find((s) => s.id === id);
      if (!skill) return [];
      const choices = catalog.flatMap((m) =>
        m.cases.filter((c) => c.skills.includes(id)).map((c) => ({ m, c })),
      );
      const other = choices.filter((x) => x.m.id !== v.machine);
      const pool = other.length ? other : choices;
      if (!pool.length) return [];
      const next =
        pool.find((x) => !user().records.some((a) => a.scenario === x.c.id)) ||
        pool[0];
      return [
        {
          skill,
          v,
          next,
          repeat: !other.length,
          due: recall(v.day, v.half, day()) < 0.5,
          date: v.day + Math.floor(v.half) + 1,
        },
      ];
    })
    .sort((a, b) => a.date - b.date);
}
export const observed = new Set<string>();
export function finish(a: Attempt) {
  observed.clear();
  if (a.finished) return;
  const p = user(),
    s = window.catalog
      .find((m) => m.id === a.machine)!
      .cases.find((s) => s.id === a.scenario)!;
  a.finished = true;
  a.time = Date.now();
  p.records.unshift(a);
  p.records.length = Math.min(150, p.records.length);
  delete p.current;
  const r = a.run,
    ids = r.log.map((e) => e.id);
  for (const id of s.skills) {
    const skill = window.skills.find((x) => x.id === id);
    if (!skill) continue;
    const evidence = Object.values(skill.on).find((x) =>
      x.tests.some((t) => s.tests.some((j) => j.id === t)),
    );
    let ok = !a.mistakes.length && !r.wrong.length;
    if (id === "confirm.the.repair") ok = r.verified && !r.disorder;
    else if (id === "test.that.discriminates")
      ok =
        ids.filter((k) => s.tests.find((t) => t.id === k)?.informative).length /
          Math.max(1, ids.length) >=
        0.7;
    else if (evidence) {
      if (!evidence.tests.some((k) => ids.includes(k))) continue;
      if (evidence.before) {
        const index = ids.findIndex((k) => evidence.before?.includes(k));
        ok = evidence.tests.every(
          (k) => ids.includes(k) && (index < 0 || ids.indexOf(k) < index),
        );
      } else ok = ok && !evidence.dead_ends?.some((k) => ids.includes(k));
    } else if (
      !s.cause ||
      !s.tests.some((t) => t.informative && ids.includes(t.id))
    )
      continue;
    observed.add(id);
    const old = p.memory[id];
    const independent = ok && !a.hints;
    p.memory[id] = {
      day: day(),
      half: nextMemory(old?.half, independent),
      machine: a.machine,
      count: (old?.count || 0) + 1,
      success: (old?.success || 0) + Number(independent),
    };
  }
  save();
}
save();
