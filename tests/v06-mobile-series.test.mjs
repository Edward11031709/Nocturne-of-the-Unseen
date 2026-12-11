import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const bible = readFileSync(new URL("../docs/IP_BIBLE.md", import.meta.url), "utf8");
const start = html.indexOf("/*PURE-LOGIC-START*/");
const end = html.indexOf("/*PURE-LOGIC-END*/");
const ctx = vm.createContext({});
vm.runInContext(
  html.slice(start, end) +
    ";this.api={STRINGS,ZONES,RELICS,MATERIALS,SERIES,COMPANIONS,MASCOT,DIALOGUE,ARCHIVE_FRAGMENTS," +
    "RULE_PUZZLE_SLOTS,defaultSave,migrateSave,ensureGrowth,seriesItems,seriesProgress,seriesSetBonus," +
    "obtainCompanion,rulePuzzleReplay,dialogueLine,archiveUnlocked,disorderGain,settleRun,scoreDeduction,SAVE_VERSION};",
  ctx
);
const api = ctx.api;

test("v0.6 bilingual parity and short interface vocabulary", () => {
  assert.deepEqual(Object.keys(api.STRINGS.zh).sort(), Object.keys(api.STRINGS.en).sort());
  for (const k of ["depart", "rulePuzzle", "placeFragment", "series", "setBonus", "tryNow", "newVerb", "archive"])
    assert.ok(api.STRINGS.zh[k] && api.STRINGS.en[k], k);
  assert.ok(html.includes("0.6.0"));
  assert.equal(api.SAVE_VERSION, 6);
});

test("series data complete, codes unique, matches IP_BIBLE", () => {
  assert.deepEqual(Object.keys(api.SERIES).sort(), ["hotel", "starwatch", "store", "train"]);
  const codes = [];
  for (const r of Object.values(api.RELICS)) {
    assert.ok(api.SERIES[r.series], r.code);
    assert.match(r.code, /^NT-\d{3}$/);
    assert.ok(r.verb && r.verb.zh && r.verb.en, "relic is a new verb");
    codes.push(r.code);
    assert.ok(bible.includes(r.code) && bible.includes(r.name.zh), r.code);
  }
  for (const m of Object.values(api.MATERIALS)) {
    assert.ok(api.SERIES[m.series], m.code);
    assert.match(m.code, /^NT-M\d{3}$/);
    codes.push(m.code);
    assert.ok(bible.includes(m.code), m.code);
  }
  for (const c of Object.values(api.COMPANIONS)) {
    assert.ok(api.SERIES[c.series], c.code);
    assert.match(c.code, /^NT-C\d{3}$/);
    assert.ok(c.name.zh && c.personality.zh && c.effect.zh && c.icon && c.color);
    codes.push(c.code);
    assert.ok(bible.includes(c.code) && bible.includes(c.name.zh), c.code);
  }
  assert.equal(new Set(codes).size, codes.length, "codes unique");
  assert.ok(Object.keys(api.COMPANIONS).length >= 3, "at least 2 new companions");
  assert.equal(api.MASCOT.code, "NT-MASCOT-001");
  assert.ok(bible.includes("NT-MASCOT-001") && bible.includes(api.MASCOT.name.zh));
  for (const z of api.ZONES) assert.ok(api.SERIES[z.series], z.id);
});

test("series progress and set bonus tiers", () => {
  const s = api.defaultSave();
  assert.equal(api.seriesProgress(s, "starwatch").total, 6);
  assert.equal(api.seriesProgress(s, "train").total, 3);
  s.relics.needle = { obtained: true };
  s.equippedRelic = "needle";
  assert.equal(api.seriesSetBonus(s).multiplier, 1, "one item: no bonus");
  s.materials.stardust = 3;
  let bonus = api.seriesSetBonus(s);
  assert.equal(bonus.multiplier, 0.95);
  assert.equal(bonus.power, 35);
  s.relics.bellcore = { obtained: true };
  s.materials.mistCrystal = 1;
  s.materials.starCore = 1;
  api.obtainCompanion(s, "guide");
  bonus = api.seriesSetBonus(s);
  assert.equal(bonus.complete, true);
  assert.equal(bonus.multiplier, 0.9);
  assert.equal(bonus.power, 80);
});

test("rule puzzle replay states per zone, no exam wording", () => {
  assert.deepEqual([...api.RULE_PUZZLE_SLOTS], ["rule", "evidence", "action"]);
  for (const z of api.ZONES) {
    assert.equal(api.rulePuzzleReplay(z.id, 3).state, "revealed");
    assert.equal(api.rulePuzzleReplay(z.id, 2).state, "unstable");
    assert.equal(api.rulePuzzleReplay(z.id, 0).state, "distorted");
    assert.ok(api.rulePuzzleReplay(z.id, 3).kind.length > 3);
  }
  assert.ok(html.includes("fragment-card") && html.includes("rule-stage"), "puzzle UI");
  assert.ok(html.includes("dragstart") && html.includes("slot-place"), "drag or tap placement");
  assert.ok(!html.includes("答錯"), "no exam-style wrong-answer wording");
});

test("dialogue and archive text stay short (three-layer text)", () => {
  for (const z of api.ZONES) {
    for (const moment of ["enter", "clue", "rule", "fail"]) {
      const line = api.dialogueLine(z.id, moment);
      assert.ok(line.zh.length <= 24, `${z.id}/${moment} zh ${line.zh}`);
      assert.ok(line.en.length <= 60, `${z.id}/${moment} en`);
    }
    const frag = api.ARCHIVE_FRAGMENTS[z.id];
    assert.match(frag.code, /^NT-A\d{3}$/);
    assert.ok(frag.text.zh.length <= 40);
  }
  const s = api.defaultSave();
  assert.equal(api.archiveUnlocked(s, "train"), false);
  s.cleared.train = "S";
  assert.equal(api.archiveUnlocked(s, "train"), true);
});

test("v5 save migrates to v6, companions backfilled, guide preserved", () => {
  const v5 = api.defaultSave();
  v5.version = 5;
  delete v5.companions;
  delete v5.activeCompanion;
  delete v5.archiveSeen;
  v5.companion = { obtained: true, level: 4, bond: 7, exp: 12 };
  v5.insight = 321;
  const m = api.migrateSave(JSON.parse(JSON.stringify(v5)));
  assert.equal(m.version, 6);
  assert.equal(m.insight, 321);
  assert.equal(m.companions.guide.obtained, true);
  assert.equal(m.companions.guide.level, 4);
  assert.equal(m.companions.guide.bond, 7);
  assert.equal(m.companions.ticketCat.obtained, false);
  assert.equal(m.activeCompanion, "guide");
  assert.deepEqual({ ...m.archiveSeen }, {});
});

test("new companions obtainable via settle and skills reduce disorder", () => {
  const s = api.defaultSave();
  const run = { id: "t1", zoneId: "train", clues: ["a", "b", "c"], disorder: 10,
    deductionScore: 3, puzzleBonus: 0, items: [], flags: {}, puzzlesSolved: [] };
  const res = api.settleRun(s, run, { bonus: 0, actionId: "seal" });
  assert.equal(res.newCompanion, true);
  assert.equal(s.companions.ticketCat.obtained, true);
  assert.ok(res.rewards.some(r => r.kind === "companion" && r.id === "ticketCat"));

  const base = api.defaultSave();
  const plain = api.disorderGain(base, 100, { puzzle: true });
  api.obtainCompanion(base, "ticketCat");
  base.activeCompanion = "ticketCat";
  const withCat = api.disorderGain(base, 100, { puzzle: true });
  assert.ok(withCat < plain, `cat skill ${withCat} < ${plain}`);

  const s2 = api.defaultSave();
  api.obtainCompanion(s2, "storeShadow");
  s2.activeCompanion = "storeShadow";
  assert.ok(api.disorderGain(s2, 100, { enter: true }) < api.disorderGain(api.defaultSave(), 100, { enter: true }));
});

test("mobile shell markers and self-containment", () => {
  for (const marker of ["depart-orb", "side-rail", "resource-bar", "home-marquee", "zone-rail",
    "chapter-map", "series-tabs", "companion-wall", "clue-wall", "nav-depart", "mascotHTML"])
    assert.ok(html.includes(marker), marker);
  const imgs = [...html.matchAll(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/g)];
  assert.equal(imgs.length, 3);
  assert.ok(!/src="https?:\/\//.test(html), "no external img src");
  assert.ok(!/url\(https?:\/\//.test(html), "no external css url");
  assert.ok(html.length < 900 * 1024, `single file size ${html.length}`);
});
