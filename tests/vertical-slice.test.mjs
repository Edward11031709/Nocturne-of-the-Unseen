import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const start = html.indexOf("/*PURE-LOGIC-START*/");
const end = html.indexOf("/*PURE-LOGIC-END*/");
assert.ok(start >= 0 && end > start, "pure logic block exists");
const ctx = vm.createContext({});
vm.runInContext(
  html.slice(start, end) +
    ";this.api={STRINGS,ZONES,RELICS,COMPANION,ABILITIES,defaultSave,migrateSave,zoneById,zoneUnlocked,scoreDeduction,disorderGain,clampDisorder,gradeFor,computeReward,settleRun,SAVE_VERSION};",
  ctx
);
const api = ctx.api;

test("i18n dictionaries have identical keys", () => {
  assert.deepEqual(Object.keys(api.STRINGS.zh).sort(), Object.keys(api.STRINGS.en).sort());
  for (const lang of ["zh", "en"]) {
    for (const [k, v] of Object.entries(api.STRINGS[lang])) {
      if (Array.isArray(v)) assert.ok(v.every((s) => s && s.length), `${lang}.${k} entries non-empty`);
      else assert.ok(typeof v === "string" && v.length, `${lang}.${k} non-empty`);
    }
  }
});

test("all zone content is bilingual with one correct option per deduction slot", () => {
  assert.ok(api.ZONES.length >= 2, "at least two zones");
  for (const z of api.ZONES) {
    for (const field of ["name", "desc", "intro"]) {
      assert.ok(z[field].zh && z[field].en, `${z.id}.${field} bilingual`);
    }
    assert.ok(z.hotspots.length >= 4, `${z.id} has >=4 hotspots`);
    const ids = new Set();
    for (const h of z.hotspots) {
      assert.ok(!ids.has(h.id), `hotspot id unique: ${h.id}`);
      ids.add(h.id);
      assert.ok(h.label.zh && h.label.en && h.text.zh && h.text.en, `${z.id}/${h.id} bilingual`);
      assert.ok(["observe", "rule", "anomaly"].includes(h.cat), `${h.id} category valid`);
      assert.ok(h.x >= 0 && h.x <= 100 && h.y >= 0 && h.y <= 100, `${h.id} position in scene`);
    }
    for (const slot of ["rule", "evidence", "action"]) {
      const opts = z.deduction[slot];
      assert.equal(opts.filter((o) => o.correct).length, 1, `${z.id}.${slot} exactly one correct`);
      for (const o of opts) assert.ok(o.text.zh && o.text.en, `${z.id}.${slot}/${o.id} bilingual`);
    }
    assert.ok(z.actions.length >= 3, `${z.id} has branching actions`);
    for (const a of z.actions) assert.ok(a.label.zh && a.label.en && a.text.zh && a.text.en);
    assert.ok(api.RELICS[z.relic], `${z.id} relic exists`);
  }
  for (const r of Object.values(api.RELICS)) {
    assert.ok(r.name.zh && r.name.en && r.effect.zh && r.effect.en && r.source.zh && r.source.en);
  }
  assert.ok(api.COMPANION.name.zh && api.COMPANION.effect.en);
});

test("legacy prototype save migrates without losing relic/companion/language", () => {
  const s = api.migrateSave(null, { stage: 2, artifact: true, companion: true, clues: true, lang: "en" });
  assert.equal(s.version, api.SAVE_VERSION);
  assert.equal(s.lang, "en");
  assert.equal(s.relics.needle.obtained, true);
  assert.equal(s.companion.obtained, true);
  assert.equal(s.cleared.observatory, "B");
  assert.equal(api.zoneUnlocked(s, "belfry"), true);
});

test("corrupt or missing saves fall back to a fresh v2 save", () => {
  for (const bad of [null, undefined, "junk", 42]) {
    const s = api.migrateSave(bad, null);
    assert.equal(s.version, api.SAVE_VERSION);
    assert.equal(s.insight, 0);
    assert.equal(s.settledRuns.length, 0);
  }
  const round = api.migrateSave(JSON.parse(JSON.stringify(api.defaultSave())), null);
  assert.equal(round.version, api.SAVE_VERSION);
});

test("deduction scoring counts correct slots", () => {
  const z = api.zoneById("observatory");
  const correct = {};
  for (const slot of ["rule", "evidence", "action"]) {
    correct[slot] = z.deduction[slot].find((o) => o.correct).id;
  }
  assert.equal(api.scoreDeduction(z, correct), 3);
  assert.equal(api.scoreDeduction(z, { rule: "r2", evidence: "e2", action: "a2" }), 0);
  assert.equal(api.scoreDeduction(z, { rule: correct.rule, evidence: "e2", action: "a3" }), 1);
});

test("disorder modifiers: calm, companion, relics, clamp", () => {
  const s = api.defaultSave();
  assert.equal(api.disorderGain(s, 20, {}), 20);
  s.abilities.calm = true;
  assert.equal(api.disorderGain(s, 20, {}), 15);
  s.companion.obtained = true;
  assert.equal(api.disorderGain(s, 20, {}), 13); // 20*.75*.85=12.75 -> 13
  s.equippedRelic = "needle";
  assert.equal(api.disorderGain(s, 28, { wrongDeduction: true }), 9); // 28*.75*.85*.5=8.925 -> 9
  s.equippedRelic = "bellcore";
  assert.equal(api.disorderGain(s, 14, { risky: true }), 0);
  assert.equal(api.disorderGain(s, -8, {}), -8, "relief is not reduced");
  assert.equal(api.clampDisorder(140), 100);
  assert.equal(api.clampDisorder(-5), 0);
});

test("grades and rewards: first clear pays more, forced halves, retreat pays per clue", () => {
  const s = api.defaultSave();
  assert.equal(api.gradeFor(3, 20, false), "S");
  assert.equal(api.gradeFor(3, 90, false), "B");
  assert.equal(api.gradeFor(0, 10, false), "C");
  assert.equal(api.gradeFor(3, 10, true), "C");
  const first = api.computeReward(s, "observatory", "S", 0, false, false, 5);
  s.cleared.observatory = "S";
  const repeat = api.computeReward(s, "observatory", "S", 0, false, false, 5);
  assert.ok(first > repeat && repeat > 0, `first ${first} > repeat ${repeat}`);
  assert.equal(api.computeReward(s, "belfry", "C", 0, true, false, 5), 8);
  assert.equal(api.computeReward(s, "belfry", null, 0, false, true, 4), 12);
});

test("settleRun grants relic/companion once and blocks duplicate settlement", () => {
  const s = api.defaultSave();
  const run = { id: "run-test-1", zoneId: "observatory", clues: ["clock", "tape", "protocol"], disorder: 10, deductionScore: 3 };
  const res = api.settleRun(s, run, { bonus: 0, actionId: "seal" });
  assert.equal(res.duplicate, false);
  assert.equal(res.grade, "S");
  assert.equal(res.newRelic, true);
  assert.equal(res.newCompanion, true);
  assert.ok(s.insight > 0);
  assert.equal(s.cleared.observatory, "S");
  assert.equal(s.run, null);
  const insightAfter = s.insight;
  const dup = api.settleRun(s, run, { bonus: 0, actionId: "seal" });
  assert.equal(dup.duplicate, true);
  assert.equal(s.insight, insightAfter, "no duplicate reward");
  assert.equal(s.runs, 1);
});

test("retreat keeps clues reward but grants no relic or clear", () => {
  const s = api.defaultSave();
  const run = { id: "run-test-2", zoneId: "observatory", clues: ["clock", "tape"], disorder: 30, deductionScore: null };
  const res = api.settleRun(s, run, { retreated: true });
  assert.equal(res.reward, 6);
  assert.equal(res.newRelic, false);
  assert.equal(s.cleared.observatory, undefined);
  assert.equal(api.zoneUnlocked(s, "belfry"), false);
});

test("page is self-contained: no external resources", () => {
  assert.ok(!/src\s*=\s*"https?:/i.test(html), "no external script/img src");
  assert.ok(!/href\s*=\s*"https?:/i.test(html), "no external href");
  assert.ok(!/@import|url\(\s*https?:/i.test(html), "no external CSS");
  assert.ok(html.includes("prefers-reduced-motion"), "reduced motion respected");
  assert.ok(html.includes('aria-live="polite"'), "live region present");
});
