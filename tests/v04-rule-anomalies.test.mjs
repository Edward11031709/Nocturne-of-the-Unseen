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
    ";this.api={STRINGS,ZONES,RELICS,ITEMS,ZONE_OBJECTS,ABILITIES,ACHIEVEMENTS,SEAT_ORDER,SHELF_ITEMS,SHELF_LIST," +
    "BROADCAST_ROUNDS,defaultSave,migrateSave,useItemResult,seatStepCorrect,spotDiffTarget,shelfItemCorrect,shelfItemRed," +
    "broadcastCorrect,knockOpenSuccess,clerkGrabSuccess,requiredClues,zoneCompletion,endingTitle,trialTicker," +
    "checkAchievements,zoneUnlocked,disorderGain,computeReward,settleRun,SAVE_VERSION};",
  ctx
);
const api = ctx.api;

test("v0.4 has prologue tutorial + three chapter-one rule anomalies, bilingual", () => {
  assert.equal(api.ZONES.length, 5);
  assert.deepEqual([...api.ZONES.map((z) => z.id)], ["observatory", "belfry", "train", "hotel", "store"]);
  assert.equal(api.ZONES.filter((z) => z.chapter === "prologue").length, 2);
  for (const z of api.ZONES.slice(2)) {
    assert.equal(z.chapter, "chapter1");
    assert.ok(z.hotspots.length >= 6, `${z.id} >=6 hotspots`);
    assert.ok(z.difficulty >= 3 && z.minutes >= 12, `${z.id} difficulty/time`);
    assert.ok(api.RELICS[z.relic], `${z.id} relic`);
    const objects = api.ZONE_OBJECTS[z.id];
    assert.ok(objects.length >= 6, `${z.id} >=6 interactables`);
    const kinds = new Set(objects.map((o) => o.kind));
    assert.ok(kinds.has("pickup") && kinds.has("use") && kinds.has("puzzle"), `${z.id} pickup/use/puzzle`);
    for (const o of objects) {
      assert.ok(o.label.zh && o.label.en, `${z.id}/${o.id} bilingual`);
      if (o.gives) assert.ok(api.ITEMS[o.gives], `${o.id} gives real item`);
      if (o.kind === "use") assert.ok(api.ITEMS[o.requires], `${o.id} requires real item`);
    }
  }
  const puzzles = Object.values(api.ZONE_OBJECTS).flat().filter((o) => o.kind === "puzzle").map((o) => o.puzzle);
  for (const p of ["seats", "spotdiff", "shelf"]) assert.ok(puzzles.includes(p), `puzzle ${p}`);
  assert.equal(api.ZONES.reduce((a, z) => a + z.minutes, 0) >= 60, true, "total est. >=60 min");
});

test("unlock chain: prologue then train -> hotel -> store", () => {
  const s = api.defaultSave();
  assert.equal(api.zoneUnlocked(s, "train"), false);
  s.cleared.observatory = "B"; s.cleared.belfry = "B";
  assert.equal(api.zoneUnlocked(s, "train"), true);
  assert.equal(api.zoneUnlocked(s, "hotel"), false);
  s.cleared.train = "A";
  assert.equal(api.zoneUnlocked(s, "hotel"), true);
  assert.equal(api.zoneUnlocked(s, "store"), false);
  s.cleared.hotel = "A";
  assert.equal(api.zoneUnlocked(s, "store"), true);
});

test("new mini-game judges: seats, spot-the-anomaly, shelf hunt", () => {
  api.SEAT_ORDER.forEach((seat, step) => assert.equal(api.seatStepCorrect(step, seat), true));
  assert.equal(api.seatStepCorrect(0, 0), false);
  assert.deepEqual([0, 1, 2].map((r) => api.spotDiffTarget(r)), [4, 7, 1]);
  for (const id of api.SHELF_LIST) {
    assert.equal(api.shelfItemCorrect(id), true);
    assert.equal(api.shelfItemRed(id), false, "list items are never red-tagged");
  }
  assert.equal(api.shelfItemCorrect("shadowCola"), false);
  assert.equal(api.shelfItemRed("shadowCola"), true);
  assert.equal(api.shelfItemRed("milk"), false);
});

test("rule-trial judges: broadcast, knock, clerk shadow", () => {
  // rounds: other, name, station, name, station
  assert.equal(api.broadcastCorrect(0, "silent"), true);
  assert.equal(api.broadcastCorrect(0, "respond"), false);
  assert.equal(api.broadcastCorrect(1, "silent"), true, "never respond to your name");
  assert.equal(api.broadcastCorrect(1, "respond"), false);
  assert.equal(api.broadcastCorrect(2, "stand"), true);
  assert.equal(api.broadcastCorrect(2, "silent"), false);
  assert.equal(api.broadcastCorrect(3, "respond"), false);
  assert.equal(api.broadcastCorrect(4, "stand"), true);
  assert.equal(api.knockOpenSuccess(3), true);
  assert.equal(api.knockOpenSuccess(2), false);
  assert.equal(api.knockOpenSuccess(4), false, "fourth knock: do not open");
  assert.equal(api.clerkGrabSuccess(10), true);
  assert.equal(api.clerkGrabSuccess(50), false);
  assert.equal(api.clerkGrabSuccess(90), true);
});

test("accessibility: every sound-driven trial state has a bilingual visual ticker cue", () => {
  const cases = [
    ["belfry", { phase: "toll" }, "tickerBellToll", "danger"],
    ["belfry", { phase: "safe" }, "tickerBellSafe", "safe"],
    ["observatory", { pos: 50, score: 3 }, "tickerShadowNear", "safe"],
    ["observatory", { pos: 5, score: 3 }, "tickerShadowFar", "info"],
    ["train", { round: 1 }, "tickerBroadcastName", "danger"],
    ["train", { round: 2 }, "tickerBroadcastStation", "safe"],
    ["train", { round: 0 }, "tickerBroadcastOther", "info"],
    ["hotel", { count: 2 }, "tickerKnock", "info"],
    ["hotel", { count: 3 }, "tickerKnockOpen", "safe"],
    ["store", { pos: 50 }, "tickerShadowClerk", "danger"],
    ["store", { pos: 90 }, "tickerShadowClear", "safe"],
  ];
  for (const [zoneId, state, key, kind] of cases) {
    const tk = api.trialTicker(zoneId, state);
    assert.equal(tk.key, key, `${zoneId} ticker key`);
    assert.equal(tk.kind, kind, `${zoneId} ticker kind`);
    assert.ok(api.STRINGS.zh[key] && api.STRINGS.en[key], `${key} bilingual`);
  }
  // settings default on; presentation hooks exist
  const s = api.defaultSave();
  assert.equal(s.settings.visualCues, true);
  assert.equal(s.settings.vibration, true);
  for (const marker of ["ticker", "ticker-track", "toggle-visual", "toggle-vibration", "navigator.vibrate", "seat-grid", "spot-grid", "shelf-grid", "broadcast-box", "knock-dot"]) {
    assert.ok(html.includes(marker), `marker ${marker}`);
  }
});

test("muted playthrough logic: trials completable from visual state alone", () => {
  // Simulate a muted player using only ticker-visible state.
  const s = api.defaultSave();
  s.audio.muted = true;
  // broadcast: read ticker kind each round, choose the safe action
  const choiceFor = { danger: "silent", safe: "stand", info: "silent" };
  for (let round = 0; round < api.BROADCAST_ROUNDS.length; round++) {
    const tk = api.trialTicker("train", { round });
    assert.equal(api.broadcastCorrect(round, choiceFor[tk.kind]), true, `round ${round} via ticker`);
  }
  // knock: open only when ticker says safe
  for (let count = 1; count <= 4; count++) {
    const tk = api.trialTicker("hotel", { count });
    assert.equal(api.knockOpenSuccess(count), tk.kind === "safe", `knock ${count} via ticker`);
  }
  // bell + clerk shadow likewise
  assert.equal(api.trialTicker("belfry", { phase: "toll" }).kind, "danger");
  assert.equal(api.clerkGrabSuccess(50), api.trialTicker("store", { pos: 50 }).kind === "safe");
});

test("v3 save migrates to v4 keeping progress, relics, research, settings defaults", () => {
  const v3 = api.defaultSave();
  v3.version = 3;
  delete v3.settings; delete v3.achievements;
  v3.insight = 123;
  v3.relics.needle = { obtained: true, appraised: true };
  v3.relics.bellcore = { obtained: true, appraised: false };
  v3.companion = { obtained: true, bond: 4 };
  v3.abilities = { echo: true, calm: true };
  v3.cleared = { observatory: "S", belfry: "A" };
  v3.run = { id: "run-v3", zoneId: "belfry", phase: "explore", clues: ["rope"], disorder: 10, items: ["matches"], flags: {}, puzzlesSolved: [], puzzleBonus: 6 };
  const m = api.migrateSave(JSON.parse(JSON.stringify(v3)), null);
  assert.equal(m.version, 6);
  assert.equal(api.SAVE_VERSION, 6);
  assert.equal(m.insight, 123);
  assert.equal(m.relics.needle.appraised, true);
  assert.equal(m.companion.bond, 4);
  assert.equal(m.abilities.echo, true);
  assert.equal(m.cleared.belfry, "A");
  assert.equal(m.run.zoneId, "belfry");
  assert.equal(m.settings.visualCues, true);
  assert.equal(m.settings.vibration, true);
  assert.deepEqual({ ...m.achievements }, {});
  assert.equal(api.zoneUnlocked(m, "train"), true, "prologue clear unlocks chapter one");
});

test("new relic/research effects and anti-farm economy", () => {
  const s = api.defaultSave();
  s.equippedRelic = "endlessTicket";
  assert.equal(api.disorderGain(s, 8, { puzzle: true }), 4);
  s.equippedRelic = "shadowReceipt";
  assert.equal(api.disorderGain(s, 38, { enter: true }), 19);
  s.equippedRelic = null;
  s.abilities.earplug = true;
  assert.equal(api.disorderGain(s, 12, { trial: true }), 6);
  assert.equal(api.requiredClues(s), 3);
  s.abilities.archive = true;
  assert.equal(api.requiredClues(s), 2);
  // repeat clears scale puzzle/action bonus too (no infinite farming)
  const first = api.computeReward(s, "train", "S", 30, false, false, 6);
  s.cleared.train = "S";
  const repeat = api.computeReward(s, "train", "S", 30, false, false, 6);
  assert.ok(repeat < first * 0.5, `repeat ${repeat} << first ${first}`);
  assert.equal(api.zoneCompletion(s, "train"), 100);
  assert.equal(api.zoneCompletion(s, "hotel"), 0);
});

test("achievements and ending titles", () => {
  const s = api.defaultSave();
  const run = { id: "r1", zoneId: "train", clues: ["a", "b", "c"], disorder: 10, deductionScore: 3 };
  const res = api.settleRun(s, run, { bonus: 10, actionId: "seal" });
  assert.equal(res.grade, "S");
  assert.ok(res.newAchievements.includes("firstS"));
  assert.ok(res.newAchievements.includes("lowDisorder"));
  assert.ok(res.newAchievements.includes("chapterOne"));
  assert.equal(res.newRelic, true);
  assert.equal(api.endingTitle(s), null, "no ending before all zones cleared");
  for (const z of api.ZONES) s.cleared[z.id] = "S";
  for (const id of Object.keys(api.RELICS)) s.relics[id] = { obtained: true, appraised: true };
  assert.equal(api.endingTitle(s), "endingWatcher");
  const fresh = api.checkAchievements(s, run, "S");
  assert.ok(fresh.includes("collector") && fresh.includes("allZones"));
  assert.equal(api.checkAchievements(s, run, "S").length, 0, "achievements grant once");
});

test("v0.4 self-contained, version shown, scene art for new zones", () => {
  assert.ok(!/src\s*=\s*"https?:/i.test(html));
  assert.ok(!/href\s*=\s*"https?:/i.test(html));
  assert.ok(html.includes("0.6.0"));
  for (const fn of ["trainSVG", "hotelSVG", "storeSVG", "chapter-head", "ach-grid", "stream-light", "rain-line", "neon-flicker"]) {
    assert.ok(html.includes(fn), `marker ${fn}`);
  }
});
