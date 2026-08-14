import { test } from "node:test";
import assert from "node:assert/strict";
import {
  clamp, smooth, span, lerp, normalize, escapeHTML, richText, formatTime, shuffle
} from "../assets/utils.js";
import { SCENARIOS, SCENARIO_PERIODS } from "../assets/data/scenarios.js";

test("clamp bounds both ends", () => {
  assert.equal(clamp(5, 0, 1), 1);
  assert.equal(clamp(-5, 0, 1), 0);
  assert.equal(clamp(0.5, 0, 1), 0.5);
});

test("smooth is a smoothstep pinned at 0 and 1", () => {
  assert.equal(smooth(0), 0);
  assert.equal(smooth(1), 1);
  assert.ok(smooth(0.5) > 0.4 && smooth(0.5) < 0.6);
  assert.equal(smooth(-3), 0);
  assert.equal(smooth(3), 1);
});

test("span maps a sub-range onto 0..1", () => {
  assert.equal(span(0, 0.2, 0.8), 0);
  assert.equal(span(1, 0.2, 0.8), 1);
});

test("lerp interpolates", () => {
  assert.equal(lerp(0, 10, 0.5), 5);
});

test("normalize folds Arabic yeh and kaf onto Persian forms", () => {
  // Students type on both Arabic and Persian keyboard layouts.
  assert.equal(normalize("ياخته"), normalize("یاخته"));
  assert.equal(normalize("كروماتين"), normalize("کروماتین"));
});

test("normalize strips zero-width non-joiners so search survives them", () => {
  assert.equal(normalize("شبکه‌آندوپلاسمی"), normalize("شبکهآندوپلاسمی"));
});

test("normalize is case-insensitive for Latin aliases", () => {
  assert.equal(normalize("Mitochondria"), normalize("mitochondria"));
});

test("escapeHTML neutralises markup", () => {
  assert.equal(escapeHTML('<img src=x onerror="alert(1)">'),
    "&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
});

test("richText escapes before it isolates, so markup cannot survive", () => {
  const out = richText("تولید ATP در <b>میتوکندری</b>");
  assert.ok(out.includes("&lt;"), "angle brackets were not escaped");
  assert.ok(!/<b>/.test(out), "raw markup survived");
});

test("richText does not wrap the innards of HTML entities", () => {
  // Regression: escapeHTML turns "<b>" into "&lt;b&gt;", and the Latin-run
  // wrapper used to match the lt and gt inside those entities, emitting
  // "&<bdi…>lt</bdi>;" — visible garbage in any copy containing < > or &.
  const out = richText("<b>م</b>");
  assert.ok(!/&<bdi/.test(out), `entity was split: ${out}`);
  assert.match(out, /&lt;/);
  assert.match(out, /&gt;/);
});

test("richText direction-isolates Latin runs for RTL", () => {
  // qa/science-review.md:41
  assert.match(richText("مقدار ATP"), /<bdi dir="ltr" lang="en">ATP<\/bdi>/);
});

test("richText leaves pure Persian untouched", () => {
  assert.equal(richText("هستهٔ سلول"), "هستهٔ سلول");
});

test("formatTime pads to mm:ss in Persian digits", () => {
  // The interface is Persian; Latin digits here would be a bug, not a feature.
  assert.equal(formatTime(0), "۰۰:۰۰");
  assert.equal(formatTime(65), "۰۱:۰۵");
});

test("every scenario period matches SCENARIO_PERIODS", () => {
  for (const [id, scenario] of Object.entries(SCENARIOS)) {
    assert.equal(scenario.period, SCENARIO_PERIODS[id]);
  }
});

test("scenario milestones are sorted, start at zero, and stay within the run", () => {
  for (const [id, scenario] of Object.entries(SCENARIOS)) {
    const times = scenario.milestones.map(([at]) => at);
    assert.equal(times[0], 0, `${id} does not start at 0`);
    assert.deepEqual(times, [...times].sort((a, b) => a - b), `${id} milestones are unsorted`);
    assert.ok(times.at(-1) <= 1, `${id} has a milestone past 1`);
  }
});

test("every scenario names an anchor component and a Persian title", () => {
  for (const [id, scenario] of Object.entries(SCENARIOS)) {
    assert.equal(typeof scenario.component, "string", `${id} has no anchor component`);
    assert.ok(scenario.fa.length > 0, `${id} has no Persian name`);
  }
});

// --- shuffle: replaces a cyclic rotation, qa/science-review.md:51 ---

const ITEMS = ["a", "b", "c", "d", "e", "f", "g", "h"];

test("shuffle preserves every element exactly once", () => {
  const out = shuffle(ITEMS);
  assert.equal(out.length, ITEMS.length);
  assert.deepEqual([...out].sort(), [...ITEMS].sort());
});

test("shuffle does not mutate its input", () => {
  const copy = [...ITEMS];
  shuffle(ITEMS);
  assert.deepEqual(ITEMS, copy);
});

test("shuffle produces far more than length orderings, so it is not a rotation", () => {
  const seen = new Set(Array.from({ length: 400 }, () => shuffle(ITEMS).join("|")));
  assert.ok(seen.size > ITEMS.length,
    `only ${seen.size} orderings for ${ITEMS.length} items — still a rotation`);
});

test("shuffle is deterministic under an injected random source", () => {
  const fixed = () => 0.42;
  assert.deepEqual(shuffle(ITEMS, fixed), shuffle(ITEMS, fixed));
});

test("shuffle handles empty and single-item inputs", () => {
  assert.deepEqual(shuffle([]), []);
  assert.deepEqual(shuffle(["only"]), ["only"]);
});
