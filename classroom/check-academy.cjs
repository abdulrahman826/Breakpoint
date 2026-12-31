const assert = require("node:assert/strict"),
  { buildSync } = require("esbuild");
global.window = {};
require("../dist/study-data.js");
function mod(entry) {
  const outfile = "dist/test-" + entry.split("/").pop() + ".cjs";
  buildSync({
    entryPoints: ["src/" + entry + ".ts"],
    outfile,
    bundle: true,
    platform: "node",
  });
  delete require.cache[require.resolve("../" + outfile)];
  return require("../" + outfile);
}
const { material, courseQuestions } = mod("academy/material"),
  { start, test, repair } = mod("engine");
assert.equal(window.catalog.length, 17);
const cases = new Set();
for (const m of [...window.catalog]) {
  window.catalog.splice(window.catalog.indexOf(m), 1);
  window.catalog.unshift(m);

  const { grade, paper, questionsFor, readPaper } = mod("gearbox/exam");
  if (m.id !== "gearbox") {
    const { t, pages } = material(m);
    assert.equal(pages.length, 15);
    for (const [id, name] of t.path)
      if (id !== null)
        assert(
          m.parts.some((p) => p.name === name),
          name,
        );
  }
  assert.equal(m.cases.length, 5);
  for (const [i, c] of m.cases.entries()) {
    assert(!cases.has(c.id));
    cases.add(c.id);
    let r = start(c);
    for (const t of c.tests) r = test(c, r, t.id);
    r = repair(c, r, "service", c.inject.node);
    assert(repair(c, r, "verify").verified);
    for (let l = 0; l < 3; l++) {
      const p = paper(i, l),
        qs = questionsFor(p, c);
      assert.equal(qs.length, 10);
      if (m.id !== "gearbox") assert.deepEqual(qs, courseQuestions(m, c, l));
      for (const [j, q] of qs.entries()) {
        assert(q.text && q.why && q.page >= 0 && q.page < 15);
        assert.equal(new Set(q.options).size, q.options.length, c.id + " " + j);
        if (q.options.length)
          for (const k of q.correct.split(",")) assert(q.options[k]);
        if (j === 8) {
          assert.equal(q.correct.split(",").length, 2);
          for (const k of q.correct.split(","))
            assert(c.tests.find((t) => t.label === q.options[k]).informative);
        }
      }
      assert.equal(qs[9].options[qs[9].correct], c.title);
      const total = () => grade(p, c).reduce((n, row) => n + row.earned, 0);
      assert.equal(total(), 0);
      p.answers = qs.map((q) => q.correct);
      assert.equal(total(), 100);
      p.answers[8] = p.answers[8].split(",")[0];
      assert.equal(total(), 93.75);
      assert.deepEqual(readPaper(JSON.stringify(p)), p);
    }
  }
}
console.log(
  cases.size,
  "diagnoses, 255 papers, source pages, answer keys, full, partial and blank scores passed",
);
