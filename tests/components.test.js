import { test } from "node:test";
import assert from "node:assert/strict";
import { COMPONENTS, RELATED, BY_ID } from "../assets/data/components.js";

const REQUIRED_KEYS = [
  "id", "fa", "en", "go", "cat", "color", "aliases", "summary", "size",
  "abundance", "location", "composition", "function", "io", "interactions",
  "dynamics", "medical", "source", "scenario"
];
const SCENARIO_IDS = ["protein", "transport", "endocytosis", "atp"];

test("there are 24 components", () => {
  assert.equal(COMPONENTS.length, 24);
});

test("every component has every required key, non-empty", () => {
  for (const item of COMPONENTS) {
    for (const key of REQUIRED_KEYS) {
      assert.ok(key in item, `${item.id} is missing ${key}`);
      assert.notEqual(String(item[key]).trim(), "", `${item.id}.${key} is empty`);
    }
  }
});

test("component ids are unique", () => {
  assert.equal(new Set(COMPONENTS.map(c => c.id)).size, COMPONENTS.length);
});

test("every scenario reference is a known scenario", () => {
  for (const item of COMPONENTS) {
    assert.ok(SCENARIO_IDS.includes(item.scenario), `${item.id} has scenario ${item.scenario}`);
  }
});

test("colors are valid hex", () => {
  for (const item of COMPONENTS) {
    assert.match(item.color, /^#[0-9a-f]{6}$/i, `${item.id} color ${item.color}`);
  }
});

test("every RELATED key and value resolves to a real component", () => {
  for (const [id, related] of Object.entries(RELATED)) {
    assert.ok(BY_ID.has(id), `RELATED key ${id} is not a component`);
    for (const other of related) {
      assert.ok(BY_ID.has(other), `RELATED[${id}] references unknown ${other}`);
      assert.notEqual(other, id, `RELATED[${id}] references itself`);
    }
  }
});

test("every component appears in RELATED so compare and system-map always work", () => {
  for (const item of COMPONENTS) {
    assert.ok(Array.isArray(RELATED[item.id]), `${item.id} has no RELATED entry`);
    assert.ok(RELATED[item.id].length >= 2, `${item.id} has fewer than 2 relations`);
  }
});

test("BY_ID assigns a stable declaration-order index", () => {
  COMPONENTS.forEach((item, i) => assert.equal(BY_ID.get(item.id).index, i));
});

test("no component copy claims mitochondria create energy", () => {
  // qa/science-review.md:33 — energy is converted, never created.
  const mito = BY_ID.get("mitochondrion");
  const prose = [mito.summary, mito.function, mito.io, mito.dynamics].join(" ");
  assert.ok(!/تولید انرژی|انرژی می‌سازد|ایجاد انرژی/.test(prose),
    "mitochondrion copy implies energy creation");
});

test("no component copy calls the nucleus a brain", () => {
  // qa/science-review.md:34
  const nucleus = BY_ID.get("nucleus");
  const prose = [nucleus.summary, nucleus.function, nucleus.interactions].join(" ");
  assert.ok(!/مغز/.test(prose), "nucleus copy calls it a brain");
});

test("no component copy calls a lysosome a suicide bag", () => {
  // qa/science-review.md:39
  const lysosome = BY_ID.get("lysosome");
  const prose = [lysosome.summary, lysosome.function, lysosome.medical].join(" ");
  assert.ok(!/کیسه.{0,4}خودکشی|خودکشی/.test(prose), "lysosome copy uses the suicide-bag metaphor");
});

test("centrosome copy distinguishes centrosome from centromere rather than conflating them", () => {
  // qa/science-review.md:40 forbids CONFUSING the two, not naming the confusable
  // term. Copy that names centromere must also draw the distinction; copy that
  // never names it passes trivially.
  const centrosome = BY_ID.get("centrosome");
  const prose = [
    centrosome.summary, centrosome.function, centrosome.composition,
    centrosome.interactions, centrosome.dynamics, centrosome.medical
  ].join(" ");
  if (/سانترومر|centromere/i.test(prose)) {
    assert.match(prose, /فرق دارد|متفاوت|اشتباه نشود|یکی نیست/,
      "centrosome copy names the centromere without distinguishing it");
  }
});

test("centrosome copy separates the organizing region from its centrioles", () => {
  // qa/science-review.md:27 and :40
  const centrosome = BY_ID.get("centrosome");
  const prose = [centrosome.summary, centrosome.composition].join(" ");
  assert.match(prose, /پیرامون‌سانتریولی/, "centrosome copy omits the pericentriolar material");
  assert.match(prose, /سانتریول/, "centrosome copy omits the centrioles");
});

test("every component carries a source reference", () => {
  // qa/science-review.md:42
  for (const item of COMPONENTS) {
    assert.ok(item.source.length > 5, `${item.id} has no usable source`);
  }
});
