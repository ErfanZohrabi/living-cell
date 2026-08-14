import { test } from "node:test";
import assert from "node:assert/strict";
import { HOTSPOTS } from "../assets/data/hotspots.js";
import { BY_ID } from "../assets/data/components.js";
import { richText } from "../assets/utils.js";

test("there are 38 hotspots", () => {
  assert.equal(HOTSPOTS.length, 38);
});

test("every hotspot resolves to a real component", () => {
  for (const point of HOTSPOTS) {
    assert.ok(BY_ID.has(point.component), `${point.id} references unknown ${point.component}`);
  }
});

test("hotspot ids are unique and keep the original id formula", () => {
  assert.equal(new Set(HOTSPOTS.map(p => p.id)).size, HOTSPOTS.length);
  HOTSPOTS.forEach((point, i) => {
    assert.equal(point.id, `${point.component}-${i + 1}`, "id formula changed; saved state would break");
  });
});

test("coordinates are percentages inside the stage", () => {
  for (const point of HOTSPOTS) {
    assert.ok(point.x >= 5 && point.x <= 95, `${point.id} x=${point.x} is out of range`);
    assert.ok(point.y >= 5 && point.y <= 95, `${point.id} y=${point.y} is out of range`);
  }
});

test("face is an explicit field, not derived from label text", () => {
  for (const point of HOTSPOTS) {
    assert.ok([-1, 0, 1].includes(point.face), `${point.id} has face ${point.face}`);
  }
});

test("every hotspot has its own detail copy", () => {
  for (const point of HOTSPOTS) {
    assert.equal(typeof point.detail, "string", `${point.id} has no detail`);
    assert.ok(point.detail.length > 20, `${point.id} detail is too short to be useful`);
  }
});

test("detail copy is distinct for every hotspot", () => {
  const seen = new Map();
  for (const point of HOTSPOTS) {
    assert.ok(!seen.has(point.detail), `${point.id} reuses the detail of ${seen.get(point.detail)}`);
    seen.set(point.detail, point.id);
  }
});

test("repeated-instance labels are distinct within a component", () => {
  const byComponent = new Map();
  for (const point of HOTSPOTS) {
    const seen = byComponent.get(point.component) ?? new Set();
    assert.ok(!seen.has(point.label), `${point.component} reuses label ${point.label}`);
    seen.add(point.label);
    byComponent.set(point.component, seen);
  }
});

test("every component with hotspots has at least one front-facing point", () => {
  const front = new Set(HOTSPOTS.filter(p => p.face === 0).map(p => p.component));
  for (const component of new Set(HOTSPOTS.map(p => p.component))) {
    assert.ok(front.has(component), `${component} has no always-visible hotspot`);
  }
});

test("detail copy is plain text, never markup", () => {
  // Direction isolation has exactly one owner: richText() at render time.
  // Hand-written <bdi> in the data would be escaped by richText and rendered
  // as visible tag text, so the data layer must stay markup-free.
  for (const point of HOTSPOTS) {
    assert.ok(!/[<>]/.test(point.detail), `${point.id} contains markup: ${point.detail}`);
  }
});

test("no Latin survives outside a bdi element after rendering", () => {
  // qa/science-review.md:41 — bare Latin inside Persian prose renders scrambled.
  // Asserted by elimination rather than by term, because richText correctly
  // keeps a charge with its ion: "Ca²⁺" is one isolated run, not "Ca" plus stray
  // superscripts.
  for (const point of HOTSPOTS) {
    const outside = richText(point.detail).replace(/<bdi[^>]*>.*?<\/bdi>/g, "");
    const stray = outside.match(/[A-Za-z]{2,}/g);
    assert.equal(stray, null, `${point.id} leaves Latin unisolated: ${stray?.join(", ")}`);
  }
});

test("every category with multiple valid instances can satisfy a quiz target", () => {
  // qa/science-review.md:47
  const counts = new Map();
  for (const point of HOTSPOTS) counts.set(point.component, (counts.get(point.component) ?? 0) + 1);
  for (const multi of ["mitochondrion", "ribosome", "lysosome", "vesicle",
                       "small-vacuole", "microtubule", "intermediate-filament"]) {
    assert.ok((counts.get(multi) ?? 0) >= 2,
      `${multi} has fewer than 2 hotspots, so its instances cannot all be quizzed`);
  }
});
