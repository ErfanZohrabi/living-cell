# سلول زنده — Foundation Implementation Plan (Phases 1–3)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Split the single-file app into tested ES modules, rename it to سلول زنده, enlarge the cell on desktop, and fix every known defect and science-review violation — leaving a working, deployable app ready for the simulation engine.

**Architecture:** `index.html` becomes a shell holding markup and the inline SVG scene plus one `<script type="module">`. All logic moves to `assets/` as ES modules. Pure data and logic modules are imported directly by Node for tests; DOM modules are not unit-tested. Code is moved verbatim before it is changed, so move errors and logic errors never land in the same commit.

**Tech Stack:** Vanilla ES modules, no bundler, no dependencies. `node --test` (Node 18+ built-in) for tests. Netlify for hosting.

## Global Constraints

- **No runtime network access.** `connect-src 'none'` and `form-action 'none'` stay in the CSP. No CDN, no fonts, no analytics, ever.
- **No build step and no dependencies.** Files are served exactly as authored. `package.json` exists only to set `"type": "module"` and a `test` script.
- **Persian/RTL is the interface language.** All user-facing copy is Persian. Latin and scientific terms must be wrapped for direction isolation — `<bdi dir="ltr" lang="en">` in markup, or the existing `richText()` helper in JS.
- **Application name is `سلول زنده`.** It replaces `یاخته‌نما` everywhere, including the `localStorage` key.
- **The illustration is schematic and not to scale.** Never add a claim of molecular completeness or clinical validity.
- **`script-src 'unsafe-inline'` must be removed** from the CSP by the end of Task 5. `style-src 'unsafe-inline'` is deliberately retained — see the design spec §4.
- **Every task ends with a passing `npm test` and a commit.**
- Reference: `docs/superpowers/specs/2026-08-14-living-cell-simulation-design.md`
- Reference: `qa/science-review.md`

---

### Task 1: Test harness and the components data module

**Files:**
- Create: `package.json`
- Create: `assets/data/components.js`
- Create: `tests/components.test.js`
- Modify: `index.html` (delete the `COMPONENTS` and `RELATED` literals, lines 1154–1195)

**Interfaces:**
- Consumes: nothing.
- Produces: `assets/data/components.js` exports `COMPONENTS` (array of 24 objects), `RELATED` (object mapping id → array of ids), and `BY_ID` (a `Map` from id to component; each component also gains a numeric `index` property assigned in declaration order).

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "living-cell",
  "version": "1.0.0",
  "description": "سلول زنده — interactive animal cell explorer",
  "type": "module",
  "private": true,
  "scripts": {
    "test": "node --test tests/"
  }
}
```

- [ ] **Step 2: Write the failing test**

Create `tests/components.test.js`:

```js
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
```

- [ ] **Step 3: Run the test to verify it fails**

Run: `npm test`
Expected: FAIL — `Cannot find module '.../assets/data/components.js'`

- [ ] **Step 4: Create the module by moving the data verbatim**

Create `assets/data/components.js`. Copy the `COMPONENTS` array literal from `index.html:1155–1178` **character for character** — do not reword, retranslate, or reformat any Persian copy. Copy the `RELATED` object from `index.html:1182–1195` the same way. Then append the export wiring:

```js
export const COMPONENTS = [
  /* the 24 object literals, moved verbatim from index.html:1155-1178 */
];

export const RELATED = {
  /* moved verbatim from index.html:1182-1195 */
};

export const BY_ID = new Map(COMPONENTS.map((item, index) => {
  item.index = index;
  return [item.id, item];
}));
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npm test`
Expected: PASS — 7 tests.

If "every component appears in RELATED" fails, add the missing entries to `RELATED` using biologically adjacent organelles; do not weaken the assertion.

- [ ] **Step 6: Remove the moved literals from `index.html`**

Delete lines 1154–1195 (the `COMPONENTS` array, the `BY_ID` line, and the `RELATED` object). The page is now broken — that is expected and is repaired in Task 5. Do not attempt to fix it here.

- [ ] **Step 7: Commit**

```bash
git add package.json assets/data/components.js tests/components.test.js index.html
git commit -m "Extract component data into a tested module

Moves COMPONENTS and RELATED verbatim out of index.html and adds
node --test coverage for shape, uniqueness, and referential integrity.
index.html is intentionally non-functional until the module split completes."
```

---

### Task 2: The hotspots data module

**Files:**
- Create: `assets/data/hotspots.js`
- Create: `tests/hotspots.test.js`
- Modify: `index.html` (delete the `HOTSPOTS` literal, lines 1197–1205)

**Interfaces:**
- Consumes: `BY_ID` from `assets/data/components.js`.
- Produces: `assets/data/hotspots.js` exports `HOTSPOTS` — an array of `{ id, component, x, y, label, face, detail }`. `id` is `` `${component}-${n}` `` where `n` is the 1-based position in the source array. `face` is `1`, `-1`, or `0`. `detail` is a Persian string, never undefined.

**Context:** The current derivation at `index.html:1205` computes `face` by testing whether the label ends with the Persian digit `۲` or `۳`. That couples camera-facing behaviour to display text — renaming a label silently changes which hotspots hide when the cell rotates. This task makes `face` and `detail` explicit fields.

- [ ] **Step 1: Write the failing test**

Create `tests/hotspots.test.js`:

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { HOTSPOTS } from "../assets/data/hotspots.js";
import { BY_ID } from "../assets/data/components.js";

test("every hotspot resolves to a real component", () => {
  for (const point of HOTSPOTS) {
    assert.ok(BY_ID.has(point.component), `${point.id} references unknown ${point.component}`);
  }
});

test("hotspot ids are unique", () => {
  assert.equal(new Set(HOTSPOTS.map(p => p.id)).size, HOTSPOTS.length);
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
  const all = new Set(HOTSPOTS.map(p => p.component));
  for (const component of all) {
    assert.ok(front.has(component), `${component} has no always-visible hotspot`);
  }
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test`
Expected: FAIL — `Cannot find module '.../assets/data/hotspots.js'`

- [ ] **Step 3: Create the module**

Create `assets/data/hotspots.js`. Keep the compact source-tuple style, but extend each tuple to `[component, x, y, label, face, detail]`. Preserve the existing 38 coordinates and labels exactly as they appear at `index.html:1198–1204`. Supply `face` explicitly using the values the old derivation produced (labels ending `۲` → `1`, ending `۳` → `-1`, all others → `0`), and write a new Persian `detail` sentence for each point.

```js
import { BY_ID } from "./components.js";

const SOURCE = [
  ["plasma-membrane", 88, 49, "غشای پلاسمایی", 0,
    "مرز دولایهٔ فسفولیپیدی با پروتئین‌های ناقل و گیرنده که تبادل و پیام‌رسانی را کنترل می‌کند."],
  ["nucleolus", 48, 50, "هستک", 0,
    "ناحیهٔ متراکم و بدون غشا در هسته که rRNA ساخته و پردازش می‌شود و زیرواحدهای ریبوزومی مونتاژ می‌شوند."],
  ["mitochondrion", 69, 70, "میتوکندری ۱", 0,
    "این میتوکندری در ناحیهٔ پرمصرف سیتوپلاسم قرار دارد؛ چین‌خوردگی‌های غشای داخلی سطح تنفس سلولی را افزایش می‌دهد."],
  ["mitochondrion", 75, 27, "میتوکندری ۲", 1,
    "میتوکندری دوم نزدیک سطح پشتی سلول؛ با چرخش نما پنهان می‌شود و شمار میتوکندری‌ها با نیاز انرژی سلول تغییر می‌کند."],
  ["mitochondrion", 25, 25, "میتوکندری ۳", -1,
    "میتوکندری سوم در سمت مقابل؛ نشان می‌دهد میتوکندری‌ها پراکنده و متحرک‌اند، نه در یک جای ثابت."]
  /* ...the remaining 33 points, same shape... */
];

export const HOTSPOTS = SOURCE.map(([component, x, y, label, face, detail], i) => ({
  id: `${component}-${i + 1}`,
  component, x, y, face, detail,
  label: label || BY_ID.get(component).fa
}));
```

The `id` formula must stay `` `${component}-${i + 1}` `` using the index across the whole array, so existing ids such as `mitochondrion-11` are unchanged and saved state stays valid.

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test`
Expected: PASS — 13 tests total.

- [ ] **Step 5: Remove the moved literal from `index.html`**

Delete lines 1197–1205.

- [ ] **Step 6: Commit**

```bash
git add assets/data/hotspots.js tests/hotspots.test.js index.html
git commit -m "Extract hotspots into a tested module with explicit face and detail

face was previously inferred from whether a label ended in the Persian
digit two or three, coupling camera behaviour to display text. It is now
an explicit field. Each hotspot also gains its own detail copy, fixing
openCallout reading point.detail, which never existed."
```

---

### Task 3: The state module, with the rotation clamp fix

**Files:**
- Create: `assets/state.js`
- Create: `tests/state.test.js`
- Modify: `index.html` (delete `STORAGE_KEY`, `defaults`, `defaultLayers`, `loadState`, `persist` — lines 1225–1229 and 1231–1250)

**Interfaces:**
- Consumes: `BY_ID` from `assets/data/components.js`.
- Produces: `assets/state.js` exports `STORAGE_KEY` (string `"salol-zende:state:v1"`), `DEFAULT_LAYERS`, `DEFAULTS`, `readState(storage, scenarioPeriods, prefersReducedMotion)` and `writeState(storage, state)`. `readState` takes its dependencies as arguments so it can be tested in Node without a DOM.

**Context:** Two defects are fixed here. `index.html:1241` persists `rotation` with `Number.isFinite` but no clamp, so a corrupted value like `1e9` is restored verbatim. And the storage key changes with the rename, so old `یاخته‌نما` state must be ignored rather than half-read.

- [ ] **Step 1: Write the failing test**

Create `tests/state.test.js`:

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { readState, writeState, DEFAULTS, STORAGE_KEY } from "../assets/state.js";

const PERIODS = { protein: 20, transport: 16, endocytosis: 18, atp: 12 };

function fakeStorage(value) {
  const store = new Map();
  if (value !== undefined) store.set(STORAGE_KEY, value);
  return {
    getItem: key => (store.has(key) ? store.get(key) : null),
    setItem: (key, val) => store.set(key, val),
    _store: store
  };
}

test("absent storage yields defaults", () => {
  assert.deepEqual(readState(fakeStorage(), PERIODS, false).selected, DEFAULTS.selected);
});

test("malformed JSON yields defaults instead of throwing", () => {
  assert.deepEqual(readState(fakeStorage("{not json"), PERIODS, false).selected, DEFAULTS.selected);
});

test("a storage that throws yields defaults", () => {
  const hostile = { getItem() { throw new Error("blocked"); } };
  assert.deepEqual(readState(hostile, PERIODS, false).selected, DEFAULTS.selected);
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

test("notes are capped at 20000 characters", () => {
  const raw = JSON.stringify({ version: 1, notes: "ا".repeat(50000) });
  assert.equal(readState(fakeStorage(raw), PERIODS, false).notes.length, 20000);
});

test("simTime wraps into the selected scenario period", () => {
  const raw = JSON.stringify({ version: 1, scenario: "atp", simTime: 100 });
  const state = readState(fakeStorage(raw), PERIODS, false);
  assert.ok(state.simTime < PERIODS.atp && state.simTime >= 0);
});

test("reduced motion forces auto-rotate off regardless of saved value", () => {
  const raw = JSON.stringify({ version: 1, autoRotate: true });
  assert.equal(readState(fakeStorage(raw), PERIODS, true).autoRotate, false);
});

test("a version mismatch is ignored so old یاخته‌نما state is not half-read", () => {
  const raw = JSON.stringify({ version: 0, selected: "golgi", zoom: 2 });
  const state = readState(fakeStorage(raw), PERIODS, false);
  assert.equal(state.selected, DEFAULTS.selected);
  assert.equal(state.zoom, DEFAULTS.zoom);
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
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test`
Expected: FAIL — `Cannot find module '.../assets/state.js'`

- [ ] **Step 3: Write the module**

Create `assets/state.js`:

```js
import { BY_ID } from "./data/components.js";

export const STORAGE_KEY = "salol-zende:state:v1";

export const DEFAULT_LAYERS = {
  membrane: true, organelles: true, cytoskeleton: true, molecules: true, transport: true
};

export const DEFAULTS = {
  selected: "nucleus", bookmarks: [], notes: "", speed: 1,
  layers: { ...DEFAULT_LAYERS }, autoRotate: false, simTime: 0,
  scenario: "protein", rotation: 0, tilt: 0, zoom: 1
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const fresh = () => ({ ...DEFAULTS, layers: { ...DEFAULT_LAYERS } });

export function readState(storage, scenarioPeriods, prefersReducedMotion) {
  try {
    const raw = JSON.parse(storage.getItem(STORAGE_KEY));
    if (!raw || raw.version !== 1) return fresh();

    const layers = { ...DEFAULT_LAYERS };
    for (const key of Object.keys(layers)) {
      if (typeof raw.layers?.[key] === "boolean") layers[key] = raw.layers[key];
    }

    const scenario = scenarioPeriods[raw.scenario] ? raw.scenario : DEFAULTS.scenario;
    const period = scenarioPeriods[scenario];
    const storedTime = Number(raw.simTime);

    return {
      ...DEFAULTS,
      layers,
      selected: BY_ID.has(raw.selected) ? raw.selected : DEFAULTS.selected,
      bookmarks: Array.isArray(raw.bookmarks)
        ? [...new Set(raw.bookmarks.filter(id => BY_ID.has(id)))]
        : [],
      notes: typeof raw.notes === "string" ? raw.notes.slice(0, 20000) : "",
      speed: [0.5, 1, 2, 4].includes(Number(raw.speed)) ? Number(raw.speed) : 1,
      autoRotate: prefersReducedMotion ? false : raw.autoRotate === true,
      simTime: Number.isFinite(storedTime) && storedTime >= 0 ? storedTime % period : 0,
      scenario,
      rotation: clamp(Number(raw.rotation) || 0, -360, 360),
      tilt: clamp(Number(raw.tilt) || 0, -24, 24),
      zoom: clamp(Number(raw.zoom) || 1, 0.68, 2.2)
    };
  } catch {
    return fresh();
  }
}

export function writeState(storage, state) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify({
      version: 1,
      selected: state.selected, bookmarks: state.bookmarks, notes: state.notes,
      speed: state.speed, layers: state.layers, autoRotate: state.autoRotate,
      simTime: state.simTime, scenario: state.scenario,
      rotation: state.rotation, tilt: state.tilt, zoom: state.zoom
    }));
  } catch {
    /* storage full or blocked; saved state is a convenience, not a requirement */
  }
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test`
Expected: PASS — 26 tests total.

- [ ] **Step 5: Remove the moved code from `index.html`**

Delete `STORAGE_KEY`, `defaultLayers`, `defaults` (lines 1225–1229) and `loadState`/`persist` (lines 1231–1250).

- [ ] **Step 6: Commit**

```bash
git add assets/state.js tests/state.test.js index.html
git commit -m "Extract state persistence into a tested module and clamp rotation

readState takes storage, scenario periods, and the reduced-motion flag as
arguments so it is testable without a DOM. Fixes rotation being restored
without a clamp, and moves to a salol-zende storage key so pre-rename
state is ignored rather than partially read."
```

---

### Task 4: Extract scenarios, helpers, and the SVG scene selectors

**Files:**
- Create: `assets/data/scenarios.js`
- Create: `assets/utils.js`
- Create: `tests/utils.test.js`
- Modify: `index.html` (delete `SCENARIOS` lines 1207–1212 and the helper consts 1214–1224)

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `assets/data/scenarios.js` exports `SCENARIOS` and `SCENARIO_PERIODS` (`{ protein: 20, transport: 16, endocytosis: 18, atp: 12 }`).
  - `assets/utils.js` exports `clamp(v, min, max)`, `fract(v)`, `smooth(v)`, `span(u, a, b)`, `lerp(a, b, t)`, `faNum(value)`, `normalize(value)`, `escapeHTML(value)`, `richText(value)`, `formatTime(seconds)`, `qbez(a, b, c, t)`.

- [ ] **Step 1: Write the failing test**

Create `tests/utils.test.js`:

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { clamp, smooth, span, lerp, normalize, escapeHTML, richText, formatTime } from "../assets/utils.js";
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
  assert.equal(normalize("ياخته"), normalize("یاخته"));
  assert.equal(normalize("كروماتين"), normalize("کروماتین"));
});

test("normalize strips zero-width non-joiners and spacing", () => {
  assert.equal(normalize("شبکهٔ‌آندوپلاسمی"), normalize("شبکه ٔ آندوپلاسمی".replace(/ /g, "")));
});

test("escapeHTML neutralises markup", () => {
  assert.equal(escapeHTML('<img src=x onerror="alert(1)">'),
    "&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
});

test("richText escapes first, then isolates Latin runs", () => {
  const out = richText("تولید ATP در <b>میتوکندری</b>");
  assert.ok(out.includes('<bdi dir="ltr" lang="en">ATP</bdi>'));
  assert.ok(out.includes("&lt;b&gt;"));
  assert.ok(!out.includes("<b>"));
});

test("formatTime pads to mm:ss", () => {
  assert.equal(formatTime(0), "00:00");
  assert.equal(formatTime(65), "01:05");
});

test("every scenario period matches SCENARIO_PERIODS", () => {
  for (const [id, scenario] of Object.entries(SCENARIOS)) {
    assert.equal(scenario.period, SCENARIO_PERIODS[id]);
  }
});

test("scenario milestones are sorted and start at zero", () => {
  for (const [id, scenario] of Object.entries(SCENARIOS)) {
    const times = scenario.milestones.map(([at]) => at);
    assert.equal(times[0], 0, `${id} does not start at 0`);
    assert.deepEqual(times, [...times].sort((a, b) => a - b), `${id} milestones are unsorted`);
    assert.ok(times.at(-1) <= 1, `${id} has a milestone past 1`);
  }
});

test("every scenario names a real anchor component", () => {
  for (const [id, scenario] of Object.entries(SCENARIOS)) {
    assert.equal(typeof scenario.component, "string", `${id} has no anchor component`);
    assert.ok(scenario.fa.length > 0, `${id} has no Persian name`);
  }
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test`
Expected: FAIL — modules not found.

- [ ] **Step 3: Create both modules**

`assets/data/scenarios.js` — move the `SCENARIOS` object from `index.html:1207–1212` verbatim, then add:

```js
export const SCENARIO_PERIODS = Object.fromEntries(
  Object.entries(SCENARIOS).map(([id, scenario]) => [id, scenario.period])
);
```

`assets/utils.js` — move the helper consts from `index.html:1214–1224` verbatim, convert each to a named `export`, and add `formatTime` (moved from `index.html:1485`) and `qbez` (moved from `index.html:1494`). Do not move `qs` or `qsa`; those are DOM helpers and belong in `assets/ui/dom.js`, created in Task 5.

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test`
Expected: PASS — 38 tests total.

- [ ] **Step 5: Remove the moved code from `index.html`**

Delete lines 1207–1224, plus `formatTime` and `qbez` at their original locations.

- [ ] **Step 6: Commit**

```bash
git add assets/data/scenarios.js assets/utils.js tests/utils.test.js index.html
git commit -m "Extract scenarios and pure helpers into tested modules

Adds coverage for the RTL-critical helpers: normalize folding Arabic yeh
and kaf onto Persian forms, and richText escaping before it isolates
Latin runs."
```

---

### Task 5: Complete the module split and drop script-src 'unsafe-inline'

**Files:**
- Create: `assets/ui/dom.js`, `assets/ui/library.js`, `assets/ui/info.js`, `assets/ui/scene.js`, `assets/ui/hotspots.js`, `assets/ui/quiz.js`, `assets/ui/compare.js`, `assets/ui/modal.js`, `assets/ui/controls.js`, `assets/ui/simulation.js`, `assets/app.css`, `assets/main.js`
- Modify: `index.html` (remove the `<style>` block at 9–801 and the remaining `<script>` block; update the CSP)

**Interfaces:**
- Consumes: everything exported in Tasks 1–4.
- Produces: `assets/main.js` is the single entry point, loaded as `<script type="module" src="assets/main.js"></script>`. It owns the mutable `state` object and passes it to render functions. Each `assets/ui/*.js` module exports render and wire functions taking `(state, deps)` and returning nothing.

**Context:** This is the largest task and the highest-risk one. The rule is **move, do not improve**. Preserve the existing dense one-liner formatting exactly. The only permitted changes are adding `import`/`export` lines and replacing direct references with imported bindings. Any behaviour change belongs in a later task.

- [ ] **Step 1: Move the stylesheet**

Cut lines 9–801 of `index.html` (everything between `<style>` and `</style>`, exclusive) into `assets/app.css`. Replace with:

```html
<link rel="stylesheet" href="assets/app.css">
```

- [ ] **Step 2: Verify the page still styles correctly**

Run: `npx netlify-cli dev --dir . --port 8888` (or `python3 -m http.server 8888`)
Open `http://localhost:8888`. Expected: the page is unstyled *only* if the link path is wrong. Layout must be pixel-identical to the baseline commit. Do not proceed until it is.

- [ ] **Step 3: Create the DOM helper module**

Create `assets/ui/dom.js`:

```js
export const qs = (selector, root = document) => root.querySelector(selector);
export const qsa = (selector, root = document) => [...root.querySelectorAll(selector)];
```

- [ ] **Step 4: Move the remaining script into modules, verbatim**

Distribute the remaining functions from the old `<script>` block by responsibility:

| Module | Functions moved (original line numbers) |
|---|---|
| `ui/library.js` | `renderList` (1270), library open/close (1710–1730) |
| `ui/info.js` | `renderInfo` (1288), `renderLearning` (1307) |
| `ui/scene.js` | `renderSceneSelection` (1322), `componentLayer` (1346), `updateWorld` (1361) |
| `ui/hotspots.js` | `hotspotSet` (1350), `renderHotspots` (1354), `updateHotspots` (1368), `openCallout` (1397), `closeCallout` (1410) |
| `ui/quiz.js` | `shuffle` (1601), `startQuiz` (1605), `renderQuiz` (1615), `answerQuiz` (1625), `retryQuiz` (1638), `exitQuiz` (1639) |
| `ui/compare.js` | `renderCompare` (1434), `openCompare` (1444), `closeCompare` (1453) |
| `ui/modal.js` | `modalContent` (1663), `setModalBackground` (1679), `openModal` (1682), `closeModal` (1690), `resetSavedState` (1698) |
| `ui/controls.js` | `updateControls` (1460), `setNav` (1658), `updateRoot` (1255), `announce`/`toast` (1251–1252) |
| `ui/simulation.js` | `milestoneFor` (1489), `dot` (1495), the four `*Visual` functions (1497–1573), `updateSimulationVisual` (1574), `setPlaying` (1586), `startScenario` (1590), `resetSimulation` (1599), `animationFrame` (1647) |
| `main.js` | `state` construction (1245–1246), `current`, `selectComponent` (1417), `renderAll` (1430), `resetViewer`, and every `addEventListener` call (1735–1878) |

- [ ] **Step 5: Wire the entry point**

Replace the old `<script>` block in `index.html` with:

```html
<script type="module" src="assets/main.js"></script>
```

- [ ] **Step 6: Tighten the CSP**

In `index.html:6`, change `script-src 'unsafe-inline'` to `script-src 'self'`. Leave `style-src 'unsafe-inline'` in place — hotspot and callout positioning uses `style` attributes inside `innerHTML`, and removing it would break them. The full directive becomes:

```
default-src 'none'; style-src 'self' 'unsafe-inline'; script-src 'self'; img-src data: blob:; font-src data:; connect-src 'none'; media-src data: blob:; worker-src blob:; object-src 'none'; base-uri 'none'; form-action 'none'
```

- [ ] **Step 7: Verify the app is fully functional**

Serve the directory and confirm, with the browser console open and **zero errors**:

1. The component list renders 24 items grouped by category.
2. Clicking an organelle in the SVG selects it and updates the info panel.
3. Search for `میتوکندری` and for `mitochondria` both match.
4. The four toolbar toggles (rotate, isolate, section, layers) work.
5. Play the simulation; the scrubber advances and milestone text changes.
6. Start a quiz, answer one question, exit.
7. Reload the page; the selected component and bookmarks persist.

- [ ] **Step 8: Run the tests**

Run: `npm test`
Expected: PASS — 38 tests, unchanged.

- [ ] **Step 9: Commit**

```bash
git add index.html assets tests
git commit -m "Complete the ES module split and remove script-src unsafe-inline

Code is moved verbatim; no behaviour changes. index.html is now shell
markup, the inline SVG scene, and a single module entry point.
style-src unsafe-inline is retained deliberately — hotspot positioning
uses style attributes inside innerHTML."
```

---

### Task 6: Rename the application to سلول زنده

**Files:**
- Modify: `index.html` (title at 8, brand at 808, SVG description at 897)
- Modify: `assets/ui/modal.js` (profile and about copy)
- Modify: `assets/main.js` (reset toast copy)

**Interfaces:**
- Consumes: nothing new.
- Produces: no API change. `STORAGE_KEY` already changed in Task 3.

- [ ] **Step 1: Find every occurrence**

Run: `grep -rn "یاخته‌نما" index.html assets/`
Expected: matches in the `<title>`, the brand button, the brand `aria-label`, the profile modal, and the reset toast.

- [ ] **Step 2: Replace each occurrence**

- `<title>` becomes `سلول زنده — آزمایشگاه تعاملی سلول`
- The brand button label becomes `سلول زنده`
- `data-testid="brand-home"` `aria-label` becomes `بازگشت به کاوش و انتخاب پیش‌فرض`
- The reset toast becomes `دادهٔ سلول زنده بازنشانی شد`

Do not change any `data-testid` value — those are test hooks and renaming them breaks the selectors used throughout `assets/ui/`.

- [ ] **Step 3: Verify nothing was missed**

Run: `grep -rn "یاخته" index.html assets/`
Expected: no output.

- [ ] **Step 4: Run the tests**

Run: `npm test`
Expected: PASS — 38 tests.

- [ ] **Step 5: Commit**

```bash
git add index.html assets
git commit -m "Rename the application to سلول زنده"
```

---

### Task 7: Desktop layout — icon rail and a wider stage

**Files:**
- Modify: `assets/app.css` (`.workspace`, `.library-panel`, `.cell-stage`, media queries)
- Modify: `index.html` (add the rail toggle button to the library panel header)
- Modify: `assets/ui/library.js` (rail collapse state)

**Interfaces:**
- Consumes: `qs` from `ui/dom.js`.
- Produces: `assets/ui/library.js` exports `setRailCollapsed(collapsed)`. Collapsed state lives on `#app` as `data-rail="collapsed" | "expanded"`; CSS keys off that attribute only.

**Context:** Baseline on a 1440×900 laptop is a 608×400 cell. Target is ~980×645 — about 2.6× the area. The gain comes from collapsing the 285px library to a 56px rail and lifting the page max-width.

- [ ] **Step 1: Add the rail toggle to the markup**

In `index.html`, inside `.panel-heading` of `#libraryPanel`, before the existing close button:

```html
<button class="rail-toggle" type="button" data-testid="rail-toggle"
        aria-expanded="true" aria-controls="libraryPanel"
        aria-label="جمع کردن کتابخانه به نوار باریک">
  <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M9 6 15 12 9 18"></path>
  </svg>
</button>
```

- [ ] **Step 2: Update the workspace grid**

In `assets/app.css`, replace the `.workspace` rule (originally `index.html:204–214`):

```css
.workspace {
  order: 3;
  display: grid;
  grid-template-columns: minmax(240px, 285px) minmax(560px, 1fr) minmax(300px, 340px);
  grid-template-areas: "library viewer info" "library cards info";
  align-items: start;
  gap: 16px;
  max-width: 1920px;
  margin: 0 auto;
  padding: 0 clamp(16px, 3vw, 44px) 24px;
}

#app[data-rail="collapsed"] .workspace {
  grid-template-columns: 56px minmax(560px, 1fr) minmax(300px, 340px);
}
```

- [ ] **Step 3: Style the collapsed rail**

```css
#app[data-rail="collapsed"] .library-panel .panel-heading > div,
#app[data-rail="collapsed"] .library-panel .search-row,
#app[data-rail="collapsed"] .library-panel .filter-row,
#app[data-rail="collapsed"] .library-panel .component-name,
#app[data-rail="collapsed"] .library-panel .component-science,
#app[data-rail="collapsed"] .library-panel .component-group,
#app[data-rail="collapsed"] .library-panel .empty-state { display: none; }

#app[data-rail="collapsed"] .library-panel .component-item button {
  justify-content: center;
  padding: 6px 0;
}

.rail-toggle { border: 0; background: transparent; padding: 6px; }
.rail-toggle svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2; }
#app[data-rail="collapsed"] .rail-toggle svg { transform: scaleX(-1); }

@media (max-width: 1240px) {
  #app[data-rail="collapsed"] .workspace { grid-template-columns: 56px minmax(0, 1fr); }
}
@media (max-width: 900px) {
  #app[data-rail="collapsed"] .workspace { grid-template-columns: minmax(0, 1fr); }
  .rail-toggle { display: none; }
}
```

The rail is desktop-only; below 900px the library is already a drawer.

- [ ] **Step 4: Reclaim the stage margins**

Replace the `.cell-stage` inset (originally `index.html:380`) and raise the canvas floor:

```css
.cell-stage { inset: 2%; }
.viewer-canvas { min-height: min(72vh, 720px); }
```

Leave the `max-width: 600px` override of `.cell-stage { inset: 8% 1%; }` untouched.

- [ ] **Step 5: Wire the toggle**

In `assets/ui/library.js`:

```js
export function setRailCollapsed(collapsed) {
  qs("#app").dataset.rail = collapsed ? "collapsed" : "expanded";
  const toggle = qs('[data-testid="rail-toggle"]');
  toggle.setAttribute("aria-expanded", String(!collapsed));
  toggle.setAttribute("aria-label", collapsed
    ? "باز کردن کتابخانهٔ اجزا"
    : "جمع کردن کتابخانه به نوار باریک");
}
```

Wire it in `assets/main.js`, defaulting to expanded:

```js
qs("#app").dataset.rail = "expanded";
qs('[data-testid="rail-toggle"]').addEventListener("click", () => {
  setRailCollapsed(qs("#app").dataset.rail !== "collapsed");
});
```

- [ ] **Step 6: Measure the result**

Serve the app, size the browser window to 1440×900, and run in the console:

```js
document.querySelector("#cellSvg").getBoundingClientRect()
```

Expected: width ≥ 950 with the rail collapsed. Record the actual number in the commit message.

- [ ] **Step 7: Verify responsive behaviour did not regress**

At 1280px, 900px, 600px, and 340px wide: no horizontal page scroll, the library drawer still opens below 900px, and the rail toggle is hidden below 900px.

- [ ] **Step 8: Commit**

```bash
git add index.html assets/app.css assets/ui/library.js assets/main.js
git commit -m "Collapse the library to an icon rail and widen the desktop stage

Lifts the workspace max-width to 1920px, raises the viewer column floor
to 560px, and reclaims the stage inset from 4%/5% to 2%. Cell renders at
<measured>px wide on a 1440px viewport, up from 608px."
```

---

### Task 8: Focus mode

**Files:**
- Modify: `index.html` (toolbar button)
- Modify: `assets/app.css` (focus-mode rules)
- Create: `assets/ui/focus.js`
- Modify: `assets/main.js` (wiring)

**Interfaces:**
- Consumes: `qs` from `ui/dom.js`.
- Produces: `assets/ui/focus.js` exports `setFocusMode(on)` and `isFocusMode()`. State lives on `#app` as `data-focus="true" | "false"`.

- [ ] **Step 1: Add the toolbar button**

In `index.html`, inside `.viewer-tools`, after `data-testid="tool-section"`:

```html
<button class="tool-button" type="button" data-testid="tool-focus"
        aria-pressed="false" aria-label="نمای تمام‌صفحهٔ سلول">
  <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"></path>
  </svg>
</button>
```

- [ ] **Step 2: Add the CSS**

```css
#app[data-focus="true"] .site-header,
#app[data-focus="true"] .intro-strip,
#app[data-focus="true"] .library-panel,
#app[data-focus="true"] .info-panel,
#app[data-focus="true"] .learning-section,
#app[data-focus="true"] .timeline { display: none; }

#app[data-focus="true"] .workspace {
  max-width: none;
  padding: 0;
  grid-template-columns: minmax(0, 1fr);
  grid-template-areas: "viewer";
}
#app[data-focus="true"] .viewer-panel {
  position: fixed;
  z-index: 50;
  inset: 0;
  border-radius: 0;
}
#app[data-focus="true"] .viewer-canvas { min-height: 100dvh; }
#app[data-focus="true"] .cell-stage { inset: 1%; }
```

- [ ] **Step 3: Write the module**

Create `assets/ui/focus.js`:

```js
import { qs } from "./dom.js";

export const isFocusMode = () => qs("#app").dataset.focus === "true";

export function setFocusMode(on) {
  qs("#app").dataset.focus = String(on);
  const button = qs('[data-testid="tool-focus"]');
  button.setAttribute("aria-pressed", String(on));
  button.setAttribute("aria-label", on ? "خروج از نمای تمام‌صفحه" : "نمای تمام‌صفحهٔ سلول");
  qs("#globalStatus").textContent = on
    ? "نمای تمام‌صفحه باز شد؛ برای خروج کلید Escape را بزنید"
    : "نمای تمام‌صفحه بسته شد";
}
```

- [ ] **Step 4: Wire it, including Escape**

In `assets/main.js`:

```js
qs("#app").dataset.focus = "false";
qs('[data-testid="tool-focus"]').addEventListener("click", () => {
  setFocusMode(!isFocusMode());
  updateHotspots();
});
```

In the existing global `Escape` handler (originally `index.html:1864`), add `isFocusMode()` as the **last** branch, after modal, drawer, compare, callout, and layers — so Escape closes overlays before it leaves focus mode:

```js
else if (isFocusMode()) { setFocusMode(false); updateHotspots(); }
```

- [ ] **Step 5: Verify**

Serve the app. Enter focus mode and confirm: the cell fills the viewport, hotspots reposition correctly, clicking an organelle still selects it, Escape exits, and focus returns to the toolbar button. With a callout open, the first Escape closes the callout and the second exits focus mode.

- [ ] **Step 6: Run the tests**

Run: `npm test`
Expected: PASS — 38 tests.

- [ ] **Step 7: Commit**

```bash
git add index.html assets/app.css assets/ui/focus.js assets/main.js
git commit -m "Add focus mode for projection and classroom use

Escape exits, but only after any open overlay has been dismissed."
```

---

### Task 9: Make the quiz order genuinely random

**Files:**
- Modify: `assets/utils.js` (add `shuffle`)
- Modify: `assets/ui/quiz.js` (import `shuffle`, rewrite `retryQuiz`)
- Create: `tests/shuffle.test.js`

**Interfaces:**
- Consumes: nothing.
- Produces: `assets/utils.js` exports `shuffle(items, random = Math.random)`. The injected `random` makes the function deterministic under test.

**Where this lives, and why it matters:** `shuffle` goes in `assets/utils.js`, **not** `assets/ui/quiz.js`. `utils.js` is dependency-free, so Node can import it directly. `quiz.js` transitively imports DOM modules; importing it under `node --test` would execute their top-level code and fail. Pure logic that needs testing must not live behind a DOM import.

**Context:** The current `shuffle` at `index.html:1601–1604` is a cyclic rotation by `(BY_ID.get(state.selected).index + attempt) % length`. The relative order of questions never changes. Both the retry announcement and the end-of-quiz screen tell the student the order is refreshed each time, which is false, and a memorizable sequence is what `qa/science-review.md:51` exists to prevent.

- [ ] **Step 1: Write the failing test**

Create `tests/shuffle.test.js`:

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { shuffle } from "../assets/utils.js";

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

test("shuffle is not a rotation", () => {
  // A rotation preserves every element's successor. Over many runs a real
  // shuffle must break at least one adjacency.
  const successorBroken = Array.from({ length: 60 }, () => shuffle(ITEMS)).some(out =>
    out.some((item, i) => {
      const original = ITEMS.indexOf(item);
      const expected = ITEMS[(original + 1) % ITEMS.length];
      return out[(i + 1) % out.length] !== expected;
    })
  );
  assert.ok(successorBroken, "shuffle only ever produced rotations");
});

test("shuffle produces more than length distinct orderings", () => {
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
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- --test-name-pattern="shuffle"`
Expected: FAIL — "only 8 orderings for 8 items — still a rotation".

- [ ] **Step 3: Replace the implementation**

Delete `shuffle` from `assets/ui/quiz.js` and add to `assets/utils.js`:

```js
export function shuffle(items, random = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
```

- [ ] **Step 4: Update the callers**

Add `import { shuffle } from "../utils.js";` to `assets/ui/quiz.js`. `startQuiz` calls `shuffle(targets)` with no second argument — unchanged.

In `retryQuiz`, delete the `attempt` counter and the rotation fallback. Replace the re-order logic with a re-shuffle that is checked against the previous order so a repeat is genuinely unlikely rather than merely announced:

```js
const previous = quiz.order.join("|");
let next = shuffle(quiz.order);
for (let tries = 0; next.join("|") === previous && quiz.order.length > 1 && tries < 8; tries++) {
  next = shuffle(quiz.order);
}
quiz.order = next;
```

Also remove `attempt: 0` from the quiz object literal in `startQuiz`.

- [ ] **Step 5: Run the test to verify it passes**

Run: `npm test`
Expected: PASS — 44 tests total.

- [ ] **Step 6: Verify in the browser**

Start a quiz on the same component three times. The question order must differ between runs. The end screen's claim that the order is refreshed each time is now true.

- [ ] **Step 7: Commit**

```bash
git add assets/ui/quiz.js tests/quiz.test.js
git commit -m "Replace the quiz rotation with a real Fisher-Yates shuffle

shuffle() was a cyclic rotation by a deterministic offset, so the
question sequence never changed while the UI claimed it did. A
memorizable sequence is what science-review.md:51 exists to prevent."
```

---

### Task 10: Scientific corrections to the SVG scene

**Files:**
- Modify: `index.html` (SVG scene, lines 981–1043)

**Interfaces:**
- Consumes: nothing.
- Produces: no API change. `data-svg-component` and `data-instance` attribute values must not change — `assets/ui/scene.js` and `assets/ui/hotspots.js` select on them.

**Context:** Each fix below maps to a specific checklist line in `qa/science-review.md`.

- [ ] **Step 1: Make cristae continuous with the inner membrane** — `qa/science-review.md:22`

At `index.html:985` the cristae are three detached S-curves floating inside the matrix. Cristae are infoldings *of* the inner membrane. Redraw each crista so it starts on the inner-membrane path and folds inward:

```html
<path d="M652 424c14 16 30 4 34 20s16 20 28 10M660 462c16-14 28 0 34-14s18-16 30-6M700 415c10 20 24 12 30 26"
      fill="none" stroke="#7e3348" stroke-width="6" stroke-linecap="round"></path>
```

Apply the same correction to the scaled instances at `index.html:988` and `989`.

- [ ] **Step 2: Direction-isolate the cis and trans labels** — `qa/science-review.md:41`

At `index.html:995`, the labels are bare `<text>` in an RTL document. SVG `<text>` does not inherit `<bdi>`, so set the direction explicitly on the element:

```html
<text x="635" y="238" fill="#d6bd91" font-size="17" direction="ltr" unicode-bidi="isolate" lang="en">cis</text>
<text x="785" y="370" fill="#d6bd91" font-size="17" direction="ltr" unicode-bidi="isolate" lang="en">trans</text>
```

- [ ] **Step 3: Add a select-ring to every repeated instance** — `qa/science-review.md:47`

Mitochondria 2 and 3, lysosome 2, small-vacuole 2, and both proteasomes have no `.select-ring`, so selecting the category highlights only the first instance. Add one `<ellipse class="select-ring">` or `<circle class="select-ring">` inside each `data-instance` group, sized to that instance's geometry. For the transformed groups at `index.html:988–989`, place the ring inside the transformed group so it inherits the same `translate`/`rotate`/`scale`.

- [ ] **Step 4: Make the rough ER visibly continuous with the nuclear envelope** — `qa/science-review.md:19`

The rough ER cisternae at `index.html:943` end near x=352; the nuclear envelope's left edge is at x=317 (`cx=470`, `rx=153`). Extend the topmost cisterna so it visibly meets the envelope:

```html
<path d="M352 218c-76-52-143-10-119 30s-37 43-78 20"></path>
<path d="M352 218c14-8 30-12 44-9" stroke-width="14"></path>
```

The second path is the bridge to the envelope. Keep it inside the same `<g>` so it inherits the ER gradient and stays part of the same hit target.

- [ ] **Step 5: Anchor ribosomes to the ER cytosolic face** — `qa/science-review.md:19`

The four ER-associated ribosomes at `index.html:1000` (218,227 / 273,277 / 207,349 / 301,398) must sit *on* a cisterna outline, on its cytosolic (outer) side, not float in the lumen. Move each to a point on the nearest rough-ER path, offset 9 units outward. Keep the six free cytosolic ribosomes where they are — both populations are required.

- [ ] **Step 6: Verify ribosomes stay smaller than vesicles and lysosomes** — `qa/science-review.md:11`

Ribosome radii are 5–7; vesicles 9–13; lysosomes 25–34. This already holds. Confirm no radius introduced in Step 5 breaks it.

- [ ] **Step 7: Verify in the browser**

Serve the app. Select each of mitochondrion, lysosome, small-vacuole, and proteasome, and confirm **every** instance shows a selection ring. Confirm `cis` and `trans` read left-to-right. Confirm cristae visibly connect to the inner membrane at both ends.

- [ ] **Step 8: Run the tests**

Run: `npm test`
Expected: PASS — 44 tests.

- [ ] **Step 9: Commit**

```bash
git add index.html
git commit -m "Correct the cell illustration against the science review

Cristae are now folds continuous with the inner membrane rather than
detached squiggles; cis/trans labels are direction-isolated for RTL;
every repeated organelle instance carries a selection ring; the rough ER
visibly meets the nuclear envelope; ER-bound ribosomes sit on the
cytosolic face."
```

---

### Task 11: Make nested hit priority explicit and testable

**Files:**
- Create: `assets/data/hit-priority.js`
- Modify: `assets/ui/scene.js`
- Create: `tests/hit-priority.test.js`
- Modify: `index.html` (SVG — no reordering, only a `data-hit-priority` attribute)

**Interfaces:**
- Consumes: `COMPONENTS` from `data/components.js`.
- Produces: `assets/data/hit-priority.js` exports `HIT_PRIORITY` — an object mapping component id to an integer, higher wins. Components absent from the map default to `0`.

**Context:** `qa/science-review.md:46` requires nucleolus to beat nucleus and ribosome to beat rough ER. Today this holds only because `nucleolus-target` appears after `nucleus-target` in the SVG, so it paints last and receives the pointer event. Nothing records that this ordering is load-bearing, so any visual reordering silently breaks quiz fairness.

- [ ] **Step 1: Write the failing test**

Create `tests/hit-priority.test.js`:

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { HIT_PRIORITY } from "../assets/data/hit-priority.js";
import { BY_ID } from "../assets/data/components.js";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const order = [...html.matchAll(/data-svg-component="([a-z-]+)"/g)].map(m => m[1]);
const priorityOf = id => HIT_PRIORITY[id] ?? 0;

test("every priority key is a real component", () => {
  for (const id of Object.keys(HIT_PRIORITY)) {
    assert.ok(BY_ID.has(id), `${id} is not a component`);
  }
});

test("nucleolus outranks nucleus", () => {
  assert.ok(priorityOf("nucleolus") > priorityOf("nucleus"));
});

test("ribosome outranks rough ER", () => {
  assert.ok(priorityOf("ribosome") > priorityOf("rough-er"));
});

test("organelles outrank the cytoplasm background", () => {
  for (const item of BY_ID.values()) {
    if (item.id === "cytoplasm") continue;
    assert.ok(priorityOf(item.id) > priorityOf("cytoplasm"), `${item.id} does not outrank cytoplasm`);
  }
});

test("SVG paint order agrees with declared priority", () => {
  // A higher-priority component must appear later in the document, because
  // later siblings paint on top and win the pointer event.
  order.forEach((id, i) => {
    order.slice(i + 1).forEach(later => {
      assert.ok(priorityOf(later) >= priorityOf(id),
        `${later} paints after ${id} but has lower hit priority — reordering the SVG broke quiz fairness`);
    });
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test`
Expected: FAIL — `Cannot find module '.../assets/data/hit-priority.js'`

- [ ] **Step 3: Write the module**

Create `assets/data/hit-priority.js`. Derive the tiers from the existing SVG order so the test passes without moving any element:

```js
// Higher wins. Tiers mirror SVG paint order, which is what actually decides
// pointer events: later siblings paint on top. Declaring it here means
// tests/hit-priority.test.js fails loudly if the scene is ever reordered.
// Required by qa/science-review.md:46.
export const HIT_PRIORITY = {
  cytoplasm: 0,
  "plasma-membrane": 1,
  actin: 2, "intermediate-filament": 2, microtubule: 2,
  "rough-er": 3, "smooth-er": 3,
  nucleus: 4,
  "nuclear-envelope": 5,
  chromatin: 6, "nuclear-pore": 6,
  nucleolus: 7,
  mitochondrion: 8, golgi: 8,
  ribosome: 9,
  lysosome: 10, vesicle: 10, "small-vacuole": 10, "early-endosome": 10,
  peroxisome: 10, autophagosome: 10, proteasome: 10, "lipid-droplet": 10,
  centrosome: 11
};
```

- [ ] **Step 4: Annotate the SVG**

For each `<g data-svg-component="X">` in `index.html`, add `data-hit-priority="N"` matching the map. Do **not** reorder any element — the attribute documents the existing order.

- [ ] **Step 5: Run the test to verify it passes**

Run: `npm test`
Expected: PASS — 49 tests total.

If "SVG paint order agrees with declared priority" fails, the map is wrong, not the SVG. Correct the map to match paint order, then confirm the nucleolus and ribosome assertions still hold; if they cannot both hold, the SVG genuinely needs reordering and that is a real bug to fix.

- [ ] **Step 6: Commit**

```bash
git add assets/data/hit-priority.js tests/hit-priority.test.js index.html
git commit -m "Declare nested hit priority explicitly and assert it in tests

Nucleolus-over-nucleus and ribosome-over-rough-ER previously held only
by SVG document order, with nothing recording that the order was
load-bearing. A test now fails if the scene is reordered."
```

---

### Task 12: Complete the science review checklist

**Files:**
- Modify: `qa/science-review.md`
- Modify: `index.html` and `assets/data/components.js` as any failure requires

**Interfaces:**
- Consumes: everything.
- Produces: a fully resolved checklist.

- [ ] **Step 1: Serve the app and work the checklist top to bottom**

Run: `npx netlify-cli dev --dir . --port 8888`

Go through all 40 boxes in `qa/science-review.md` in order — Scene consistency, Required structures, Content claims, Interaction and quiz fairness. For each, verify against the running application, not against the source.

- [ ] **Step 2: Tick what passes, fix what fails**

Change `- [ ]` to `- [x]` only after verifying in the browser. When an item fails, fix it in the relevant file and re-verify before ticking.

- [ ] **Step 3: Annotate anything you disagree with**

If a checklist item is wrong, not applicable, or in tension with another item, do not tick it. Leave it unticked and append an indented note:

```markdown
- [ ] The item as written.
  - **Not applied:** the reason, and what was done instead.
```

- [ ] **Step 4: Pay particular attention to the content claims**

These are copy in `assets/data/components.js`, not drawing:

- Mitochondria copy must say energy is **converted**, never created — `:33`
- Nucleus copy must not call it a "brain" and must not claim it makes proteins — `:34`
- Nucleolus copy must cover rRNA and subunit assembly, not protein synthesis — `:35`
- Rough ER copy must limit its route to secreted, lysosomal, and membrane proteins — `:36`
- Golgi copy must not describe it as synthesising proteins — `:21`
- Lysosome copy must avoid "suicide bag" — `:39`
- Centrosome copy must not confuse centrosome with centromere — `:40`
- Every component must carry a visible source and no claim of clinical validity — `:42`

- [ ] **Step 5: Add a completion record**

At the end of `qa/science-review.md`:

```markdown
## Review record

- Reviewed against commit `<sha>` on 2026-08-14.
- Items not applied are annotated inline with the reason.
```

- [ ] **Step 6: Run the tests**

Run: `npm test`
Expected: PASS — 49 tests.

- [ ] **Step 7: Commit**

```bash
git add qa/science-review.md index.html assets
git commit -m "Complete the science review checklist

Every item verified against the running app. Items not applied are
annotated inline with the reason rather than ticked."
```

---

## Definition of done for Phases 1–3

- `npm test` passes with 49 tests.
- The browser console is free of errors on load and through a full interaction pass.
- The cell renders at least 950px wide on a 1440px viewport; focus mode fills the window.
- Every box in `qa/science-review.md` is ticked or annotated with a reason.
- `grep -rn "یاخته" index.html assets/` returns nothing.
- The CSP contains `script-src 'self'` with no `'unsafe-inline'`.
- The app still works with `localStorage` disabled and under `prefers-reduced-motion: reduce`.

## What comes next

Phases 4–5 — the simulation graph engine, the tours migration, the bilingual README, the Farsi report, and deployment — are planned separately in
`docs/superpowers/plans/2026-08-14-living-cell-engine.md`, written once this plan lands. The engine plan depends on the module boundaries this plan establishes, so writing it earlier would mean guessing at its own inputs.
