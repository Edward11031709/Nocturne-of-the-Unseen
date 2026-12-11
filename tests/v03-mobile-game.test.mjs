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
    ";this.api={STRINGS,ZONES,RELICS,ITEMS,ZONE_OBJECTS,STAR_ORDER,RING_START,RING_TARGET," +
    "defaultSave,migrateSave,useItemResult,starStepCorrect,ringsAligned,runeDeck,runePair," +
    "shadowCatchSuccess,bellStepSuccess,ensureRunFields,objectById,SAVE_VERSION};",
  ctx
);
const api = ctx.api;

test("v0.3 items and escape-room objects are bilingual and wired", () => {
  for (const [id, item] of Object.entries(api.ITEMS)) {
    assert.ok(item.icon && item.name.zh && item.name.en, `item ${id} bilingual`);
  }
  for (const zoneId of ["observatory", "belfry"]) {
    const objects = api.ZONE_OBJECTS[zoneId];
    assert.ok(objects.length >= 6, `${zoneId} has >=6 interactables`);
    const kinds = new Set(objects.map((o) => o.kind));
    assert.ok(kinds.has("pickup") && kinds.has("use") && kinds.has("puzzle"), `${zoneId} pickup/use/puzzle`);
    for (const o of objects) {
      assert.ok(o.label.zh && o.label.en, `${zoneId}/${o.id} label bilingual`);
      assert.ok(o.x >= 0 && o.x <= 100 && o.y >= 0 && o.y <= 100, `${o.id} in scene`);
      if (o.gives) assert.ok(api.ITEMS[o.gives], `${o.id} gives a real item`);
      if (o.kind === "use") {
        assert.ok(api.ITEMS[o.requires], `${o.id} requires a real item`);
        assert.ok(o.text.zh && o.text.en && o.lockedText.zh && o.lockedText.en, `${o.id} texts bilingual`);
      }
      if (o.kind === "puzzle") assert.ok(["star", "rings", "rune"].includes(o.puzzle));
    }
  }
  const puzzles = Object.values(api.ZONE_OBJECTS).flat().filter((o) => o.kind === "puzzle").map((o) => o.puzzle);
  assert.ok(new Set(puzzles).size >= 3, "at least three distinct mini-games");
});

test("item use resolution: correct, wrong, missing, repeat", () => {
  assert.deepEqual(
    { ...api.useItemResult("observatory", "lamp", "matches", {}) },
    { ok: true, flag: "lampLit", gives: null, consumes: false }
  );
  const key = api.useItemResult("observatory", "cabinet", "brassKey", {});
  assert.equal(key.ok, true);
  assert.equal(key.gives, "gear");
  assert.equal(key.consumes, true);
  assert.equal(api.useItemResult("observatory", "cabinet", "matches", {}).reason, "wrong-item");
  assert.equal(api.useItemResult("observatory", "cabinet", null, {}).reason, "no-item-selected");
  assert.equal(api.useItemResult("observatory", "lamp", "matches", { lampLit: true }).reason, "already-done");
  assert.equal(api.useItemResult("belfry", "winch", "crank", {}).gives, "bellClapper");
  assert.equal(api.useItemResult("belfry", "belluse", "bellClapper", {}).flag, "bellReady");
});

test("mini-game judges: star sequence, gear rings, rune pairs", () => {
  api.STAR_ORDER.forEach((star, step) => assert.equal(api.starStepCorrect(step, star), true));
  assert.equal(api.starStepCorrect(0, (api.STAR_ORDER[0] + 1) % 6), false);
  assert.equal(api.ringsAligned(api.RING_START), false);
  assert.equal(api.ringsAligned(api.RING_TARGET), true);
  assert.equal(api.ringsAligned([360, 450, 540]), true, "angles normalize");
  const deck = api.runeDeck(42);
  assert.equal(deck.length, 8);
  const counts = {};
  deck.forEach((s) => (counts[s] = (counts[s] || 0) + 1));
  assert.ok(Object.values(counts).every((c) => c === 2), "four pairs");
  const a = 0;
  const b = deck.findIndex((s, i) => i > 0 && s === deck[a]);
  assert.equal(api.runePair(deck, a, b), true);
  assert.equal(api.runePair(deck, a, a), false);
});

test("rule-trial judges: shadow timing window and bell silence", () => {
  assert.equal(api.shadowCatchSuccess(50, 3), true);
  assert.equal(api.shadowCatchSuccess(59, 3), true);
  assert.equal(api.shadowCatchSuccess(60, 3), false);
  assert.equal(api.shadowCatchSuccess(57, 1), false, "wrong deduction narrows the window");
  assert.equal(api.shadowCatchSuccess(55, 1), true);
  assert.equal(api.bellStepSuccess("safe"), true);
  assert.equal(api.bellStepSuccess("toll"), false);
});

test("v2 save migrates to current version without losing progress or mid-run state", () => {
  const v2 = api.defaultSave();
  v2.version = 2;
  v2.insight = 77;
  v2.relics.needle = { obtained: true, appraised: true };
  v2.companion = { obtained: true, bond: 3 };
  v2.cleared.observatory = "A";
  v2.run = { id: "run-old", zoneId: "belfry", phase: "explore", clues: ["rope"], disorder: 20, deductionScore: null };
  const migrated = api.migrateSave(JSON.parse(JSON.stringify(v2)), null);
  assert.equal(migrated.version, api.SAVE_VERSION);
  assert.ok(api.SAVE_VERSION >= 4);
  assert.equal(migrated.insight, 77);
  assert.equal(migrated.relics.needle.appraised, true);
  assert.equal(migrated.companion.bond, 3);
  assert.equal(migrated.cleared.observatory, "A");
  assert.deepEqual([...migrated.run.items], []);
  assert.deepEqual({ ...migrated.run.flags }, {});
  assert.deepEqual([...migrated.run.puzzlesSolved], []);
  assert.equal(migrated.run.puzzleBonus, 0);
  assert.deepEqual([...migrated.run.clues], ["rope"]);
});

test("relics carry mobile-game rarity tiers", () => {
  for (const relic of Object.values(api.RELICS)) {
    assert.ok(["N", "R", "SR", "SSR"].includes(relic.rarity), `rarity ${relic.rarity}`);
  }
});

test("v0.3 presentation hooks exist and page stays self-contained", () => {
  for (const marker of ["courtyard", "bottom-nav", "inventory-bar", "scene-object", "star-board", "rune-grid", "shadow-track", "bell-banner", "petal"]) {
    assert.ok(html.includes(marker), `marker ${marker}`);
  }
  assert.ok(!/src\s*=\s*"https?:/i.test(html), "no external src");
  assert.ok(!/href\s*=\s*"https?:/i.test(html), "no external href");
  assert.ok(html.includes("0.6.0"), "version shown");
});
