import { test } from "node:test";
import assert from "node:assert/strict";
import { readState, writeState, DEFAULTS, STORAGE_KEY } from "../assets/state.js";

const PERIODS = { protein: 20, transport: 16, endocytosis: 18, atp: 12 };

function fakeStorage(value) {
  const store = new Map();
  if (value !== undefined) store.set(STORAGE_KEY, value);
  return {
    getItem: key => (store.has(key) ? store.get(key) : null),
    setItem: (key, val) => store.set(key, val)
  };
}

test("absent storage yields defaults", () => {
  assert.equal(readState(fakeStorage(), PERIODS, false).selected, DEFAULTS.selected);
});

test("malformed JSON yields defaults instead of throwing", () => {
  assert.equal(readState(fakeStorage("{not json"), PERIODS, false).selected, DEFAULTS.selected);
});

test("a storage that throws yields defaults", () => {
  const hostile = { getItem() { throw new Error("blocked"); } };
  assert.equal(readState(hostile, PERIODS, false).selected, DEFAULTS.selected);
});

test("an unknown selected component falls back to the default", () => {
  const raw = JSON.stringify({ version: 1, selected: "chloroplast" });
  assert.equal(readState(fakeStorage(raw), PERIODS, false).selected, DEFAULTS.selected);
});

test("rotation is clamped rather than restored verbatim", () => {
  const raw = JSON.stringify({ version: 1, rotation: 1e9 });
  const state = readState(fakeStorage(raw), PERIODS, false);
  assert.ok(state.rotation >= -360 && state.rotation <= 360, `rotation was ${state.rotation}`);
});

test("zoom and tilt stay inside their ranges", () => {
  const raw = JSON.stringify({ version: 1, zoom: 99, tilt: -400 });
  const state = readState(fakeStorage(raw), PERIODS, false);
  assert.ok(state.zoom <= 2.2 && state.zoom >= 0.68);
  assert.ok(state.tilt <= 24 && state.tilt >= -24);
});

test("bookmarks are filtered to real components and de-duplicated", () => {
  const raw = JSON.stringify({ version: 1, bookmarks: ["nucleus", "nucleus", "cell-wall"] });
  assert.deepEqual(readState(fakeStorage(raw), PERIODS, false).bookmarks, ["nucleus"]);
});

test("a non-array bookmarks value does not crash", () => {
  const raw = JSON.stringify({ version: 1, bookmarks: "nucleus" });
  assert.deepEqual(readState(fakeStorage(raw), PERIODS, false).bookmarks, []);
});

test("notes are capped at 20000 characters", () => {
  const raw = JSON.stringify({ version: 1, notes: "ا".repeat(50000) });
  assert.equal(readState(fakeStorage(raw), PERIODS, false).notes.length, 20000);
});

test("simTime wraps into the selected scenario period", () => {
  const raw = JSON.stringify({ version: 1, scenario: "atp", simTime: 100 });
  const state = readState(fakeStorage(raw), PERIODS, false);
  assert.ok(state.simTime < PERIODS.atp && state.simTime >= 0);
});

test("an unknown scenario falls back to the default", () => {
  const raw = JSON.stringify({ version: 1, scenario: "mitosis" });
  assert.equal(readState(fakeStorage(raw), PERIODS, false).scenario, DEFAULTS.scenario);
});

test("only whitelisted speeds are accepted", () => {
  const raw = JSON.stringify({ version: 1, speed: 999 });
  assert.equal(readState(fakeStorage(raw), PERIODS, false).speed, 1);
});

test("layer flags must be booleans to be honoured", () => {
  const raw = JSON.stringify({ version: 1, layers: { membrane: "no", organelles: false } });
  const state = readState(fakeStorage(raw), PERIODS, false);
  assert.equal(state.layers.membrane, true, "a non-boolean must not disable a layer");
  assert.equal(state.layers.organelles, false);
});

test("reduced motion forces auto-rotate off regardless of saved value", () => {
  const raw = JSON.stringify({ version: 1, autoRotate: true });
  assert.equal(readState(fakeStorage(raw), PERIODS, true).autoRotate, false);
});

test("a version mismatch is ignored so pre-rename state is not half-read", () => {
  const raw = JSON.stringify({ version: 0, selected: "golgi", zoom: 2 });
  const state = readState(fakeStorage(raw), PERIODS, false);
  assert.equal(state.selected, DEFAULTS.selected);
  assert.equal(state.zoom, DEFAULTS.zoom);
});

test("mutating a returned state does not leak into the next read", () => {
  const storage = fakeStorage();
  const first = readState(storage, PERIODS, false);
  first.layers.membrane = false;
  assert.equal(readState(storage, PERIODS, false).layers.membrane, true);
});

test("writeState round-trips through readState", () => {
  const storage = fakeStorage();
  writeState(storage, { ...DEFAULTS, selected: "golgi", zoom: 1.4, bookmarks: ["nucleus"] });
  const state = readState(storage, PERIODS, false);
  assert.equal(state.selected, "golgi");
  assert.equal(state.zoom, 1.4);
  assert.deepEqual(state.bookmarks, ["nucleus"]);
});

test("writeState never throws when storage is full", () => {
  const full = { setItem() { throw new Error("QuotaExceededError"); } };
  assert.doesNotThrow(() => writeState(full, DEFAULTS));
});
