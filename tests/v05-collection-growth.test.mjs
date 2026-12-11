import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const start = html.indexOf("/*PURE-LOGIC-START*/");
const end = html.indexOf("/*PURE-LOGIC-END*/");
const ctx = vm.createContext({});
vm.runInContext(
  html.slice(start, end) +
    ";this.api={STRINGS,ZONES,RELICS,MATERIALS,ABILITY_REQ,defaultSave,migrateSave,ensureGrowth," +
    "expForLevel,gainExpInto,enhanceCost,canEnhance,enhanceRelic,investigationPower,recommendedPower," +
    "materialDrops,commissionsForDate,ensureDaily,bumpDaily,commissionProgress,claimCommission," +
    "loginStatus,claimLogin,collectionRate,disorderGain,settleRun,SAVE_VERSION,MAX_ENHANCE};",
  ctx
);
const api = ctx.api;

test("v0.5 bilingual strings parity and growth vocabulary", () => {
  assert.deepEqual(Object.keys(api.STRINGS.zh).sort(), Object.keys(api.STRINGS.en).sort());
  for (const k of ["tabCodex","tabCommissions","obtainTitle","enhance","investigatorLevel","power","loginReward"])
    assert.ok(api.STRINGS.zh[k] && api.STRINGS.en[k], k);
  for (const m of Object.values(api.MATERIALS)) {
    assert.ok(api.STRINGS.zh[m.nameKey] && api.STRINGS.en[m.nameKey]);
    assert.ok(api.STRINGS.zh[m.descKey] && api.STRINGS.en[m.descKey]);
    assert.ok(api.STRINGS.zh[m.srcKey] && api.STRINGS.en[m.srcKey]);
  }
});

test("embedded original art: 3 data URIs, total under 600KB, no external assets", () => {
  const imgs = [...html.matchAll(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/g)];
  assert.equal(imgs.length, 3);
  const total = imgs.reduce((a, m) => a + m[1].length, 0);
  assert.ok(total < 600 * 1024, `base64 total ${total}`);
  assert.ok(!/src="https?:\/\//.test(html), "no external img src");
  assert.ok(!/url\(https?:\/\//.test(html), "no external css url");
  assert.ok(html.includes("obtain-card") && html.includes("renderObtain"), "obtain ceremony");
  assert.ok(html.includes("codex-grid") && html.includes("iconSVG"), "codex icons");
  assert.ok(html.includes('id="loading"'), "loading screen");
  assert.ok(html.includes("0.5.0"));
});

test("level curve and exp gain with cap", () => {
  assert.equal(api.expForLevel(1), 40);
  assert.ok(api.expForLevel(10) > api.expForLevel(9));
  const holder = { level: 1, exp: 0 };
  const ups = api.gainExpInto(holder, 40 + 75 + 10);
  assert.equal(ups, 2);
  assert.equal(holder.level, 3);
  assert.equal(holder.exp, 10);
  const maxed = { level: 29, exp: 0 };
  api.gainExpInto(maxed, 100000);
  assert.equal(maxed.level, 30);
  assert.equal(maxed.exp, 0);
});

test("v4 save migrates to v5 with growth fields, progress preserved", () => {
  const v4 = api.defaultSave();
  v4.version = 4;
  delete v4.player; delete v4.materials; delete v4.commissions; delete v4.login; delete v4.daily;
  v4.insight = 88; v4.cleared = { observatory: "S", belfry: "A" };
  v4.relics = { needle: { obtained: true, appraised: true } };
  v4.companion = { obtained: true, bond: 4 };
  v4.equippedRelic = "needle";
  const m = api.migrateSave(JSON.parse(JSON.stringify(v4)), null);
  assert.equal(m.version, 5);
  assert.equal(api.SAVE_VERSION, 5);
  assert.equal(m.insight, 88);
  assert.equal(m.cleared.observatory, "S");
  assert.equal(m.relics.needle.enhance, 0);
  assert.equal(m.companion.bond, 4);
  assert.equal(m.companion.level, 1);
  assert.equal(m.player.level, 1);
  assert.equal(typeof m.materials.stardust, "number");
  assert.ok(m.commissions && m.login && m.daily);
});

test("settle grants materials, exp, obtain rewards; duplicate relic converts", () => {
  const s = api.defaultSave();
  const run = { id: "r1", zoneId: "observatory", clues: ["a","b","c"], disorder: 10,
    deductionScore: 3, puzzleBonus: 6, items: [], flags: {}, puzzlesSolved: ["star"] };
  const res = api.settleRun(s, run, { bonus: 14, actionId: "enter" });
  assert.equal(res.newRelic, true);
  assert.equal(res.newCompanion, true);
  assert.ok(res.rewards.some(r => r.kind === "relic" && r.isNew));
  assert.ok(res.rewards.some(r => r.kind === "companion"));
  assert.ok(res.rewards.some(r => r.kind === "material" && r.id === "stardust"));
  assert.ok(res.rewards.some(r => r.kind === "exp"));
  assert.ok(s.materials.stardust > 0);
  assert.ok(s.player.exp > 0 || s.player.level > 1);
  const before = s.materials.stardust;
  const run2 = { ...run, id: "r2" };
  const res2 = api.settleRun(s, run2, { bonus: 0, actionId: "seal" });
  assert.equal(res2.duplicateRelic, true);
  assert.equal(s.relics.needle.copies, 1);
  assert.ok(s.materials.stardust > before);
  const dup = api.settleRun(s, run2, { bonus: 0, actionId: "seal" });
  assert.equal(dup.duplicate, true);
});

test("enhancement consumes insight/materials and strengthens effect", () => {
  const s = api.defaultSave();
  s.insight = 500;
  s.relics.needle = { obtained: true, appraised: true, enhance: 0, copies: 0 };
  s.equippedRelic = "needle";
  s.materials.stardust = 50;
  const before = api.disorderGain(s, 100, { wrongDeduction: true });
  assert.equal(api.canEnhance(s, "needle"), true);
  const cost = api.enhanceCost("needle", 0);
  const res = api.enhanceRelic(s, "needle");
  assert.equal(res.ok, true);
  assert.equal(s.relics.needle.enhance, 1);
  assert.equal(s.insight, 500 - cost.insight);
  assert.equal(s.materials.stardust, 50 - cost.materials.stardust);
  for (let i = 0; i < 5; i++) api.enhanceRelic(s, "needle");
  const after = api.disorderGain(s, 100, { wrongDeduction: true });
  assert.ok(after < before, `enhanced ${after} < base ${before}`);
  s.relics.needle.enhance = api.MAX_ENHANCE;
  assert.equal(api.enhanceCost("needle", api.MAX_ENHANCE), null);
  assert.equal(api.enhanceRelic(s, "needle").ok, false);
  const poor = api.defaultSave();
  poor.relics.needle = { obtained: true, appraised: true, enhance: 0, copies: 0 };
  assert.equal(api.canEnhance(poor, "needle"), false);
});

test("daily commissions refresh, progress, claim once, anti-farm", () => {
  const s = api.defaultSave();
  const day1 = new Date("2026-12-11T10:00:00").getTime();
  api.ensureDaily(s, day1);
  assert.equal(s.commissions.items.length, 3);
  assert.deepEqual(api.commissionsForDate("2026-12-11"), s.commissions.items.map(i => i.id));
  const first = s.commissions.items[0].id;
  assert.equal(api.claimCommission(s, first, day1).ok, false, "not done yet");
  for (let i = 0; i < 8; i++) {
    api.bumpDaily(s, "clears", day1); api.bumpDaily(s, "puzzles", day1);
    api.bumpDaily(s, "craft", day1); api.bumpDaily(s, "clues", day1);
  }
  const insightBefore = s.insight;
  const claimed = api.claimCommission(s, first, day1);
  assert.equal(claimed.ok, true);
  assert.ok(s.insight > insightBefore);
  assert.equal(api.claimCommission(s, first, day1).ok, false, "claim once");
  const day2 = day1 + 86400000;
  api.ensureDaily(s, day2);
  assert.equal(s.daily.clears, 0, "counters reset next day");
  assert.equal(s.commissions.items.every(i => !i.claimed), true);
});

test("login reward streak, once per day, clock-back guard", () => {
  const s = api.defaultSave();
  const d1 = new Date("2026-12-11T09:00:00").getTime();
  assert.equal(api.loginStatus(s, d1).claimable, true);
  const r1 = api.claimLogin(s, d1);
  assert.equal(r1.ok, true); assert.equal(r1.streak, 1);
  assert.equal(api.claimLogin(s, d1).ok, false);
  const d2 = d1 + 86400000;
  const r2 = api.claimLogin(s, d2);
  assert.equal(r2.ok, true); assert.equal(r2.streak, 2);
  assert.equal(api.loginStatus(s, d1).claimable, false, "clock back blocked");
  const d5 = d2 + 3 * 86400000;
  assert.equal(api.claimLogin(s, d5).streak, 1, "gap resets streak");
});

test("power, recommended power, collection rate, ability level gates", () => {
  const s = api.defaultSave();
  const base = api.investigationPower(s);
  s.player.level = 10;
  s.companion = { obtained: true, bond: 5, level: 8, exp: 0 };
  s.relics.needle = { obtained: true, appraised: true, enhance: 3, copies: 0 };
  assert.ok(api.investigationPower(s) > base);
  for (const z of api.ZONES) assert.ok(api.recommendedPower(z) > 0);
  assert.ok(api.recommendedPower(api.ZONES[4]) > api.recommendedPower(api.ZONES[0]));
  const rate = api.collectionRate(s);
  assert.equal(rate.total, Object.keys(api.RELICS).length + Object.keys(api.MATERIALS).length);
  assert.ok(rate.got >= 1 && rate.pct > 0);
  assert.ok(api.ABILITY_REQ.archive > api.ABILITY_REQ.echo);
});
