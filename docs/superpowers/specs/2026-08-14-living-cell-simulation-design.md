# سلول زنده (Living Cell) — Design

**Date:** 2026-08-14
**Status:** Approved
**Repo:** `/Users/erfan/Documents/ChatGPT/cell`

## 1. Context

The project is a Persian/RTL, offline, single-file interactive animal-cell explorer, currently
`index.html` (1,878 lines, 172 KB) plus a `qa/science-review.md` QA checklist. The git repository
has no commits; both files are untracked.

The existing app renders a schematic interphase animal cell as inline SVG, with 24 selectable
organelles, a searchable component library, an info panel, a hotspot quiz, a compare panel, and
four scripted 12–20 s animations driven by hand-written `*Visual()` functions.

## 2. Goals

1. Replace the four scripted animations with a **continuous simulation engine** — the cell is
   always alive, not alive only while a timeline plays.
2. Make the cell **substantially larger and more legible on desktop**.
3. Fix all defects and satisfy every item in `qa/science-review.md`.
4. Rename the application to **سلول زنده**.
5. Ship to GitHub and Netlify with a bilingual README.

### Non-goals

- Multi-cell / cell-to-cell interaction. Explicitly deferred.
- Numerical whole-cell physiology modelling (ATP budgets, stress curves, charts).
- Any network access at runtime. The app stays fully offline.
- A build step or bundler. The app is served as authored.

## 3. Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Simulation scope | Within a single cell | Reuses the existing scene; a second scene would double the drawing work for less teaching value. |
| Simulation model | Continuous engine, always running | The scripted timeline made the cell inert between plays. |
| Engine architecture | Fused graph: stateful nodes + authored bézier edges | Correct motion *and* testable topology. See §5. |
| Code organization | ES modules, no bundler | A 230 KB single file is not safely editable. Netlify serves modules natively. |
| Desktop layout | Option C — icon rail + focus mode | 2.6× cell area by default, ~6× in focus mode. |
| Name | سلول زنده | Replaces یاخته‌نما throughout. |

## 4. File layout

```
index.html                  shell markup + inline SVG scene + one <script type="module">
netlify.toml                publish config
README.md                   bilingual (fa + en)
.gitignore                  .DS_Store, .superpowers/, .netlify/
assets/
  app.css                   all styles
  main.js                   wiring only
  state.js                  load / validate / persist
  data/
    components.js           24 organelles + RELATED graph
    hotspots.js             38 hotspots
    pathways.js             simulation graph (nodes + edges)
  engine/
    graph.js                node/edge model + invariant checks
    routes.js               bézier evaluation, arc-length parameterisation
    simulation.js           tick loop, cargo agents
    render.js               agent → SVG serialisation
  ui/
    library.js  info.js  quiz.js  compare.js  modal.js  controls.js  tours.js
tests/                      node --test, zero dependencies
docs/superpowers/specs/     this document
qa/science-review.md        existing checklist, to be completed
```

The SVG scene stays inline in `index.html`. It is static markup and belongs in the document.

### CSP

`script-src 'unsafe-inline'` is **dropped**; scripts load from `'self'` as modules.

`style-src 'unsafe-inline'` is **retained**. Hotspots and callouts are positioned via `style`
attributes inside `innerHTML` strings, which CSP blocks without it. Converting these to CSSOM
property writes is possible but is churn disproportionate to the benefit. This is a deliberate,
recorded tradeoff, not an oversight.

`connect-src 'none'` and `form-action 'none'` are unchanged. The application cannot make network
requests.

## 5. The simulation graph

`assets/data/pathways.js` declares a directed graph. **Nodes are organelle sites with state.**
**Edges are physical routes.**

```js
// A node: where cargo can be, and what happens to it there.
{
  id: "cis-golgi",
  organelle: "golgi",          // maps to a COMPONENTS id
  pos: [664, 262],             // SVG user units
  capacity: 6,
  accepts: ["nascent-protein"],
  transform: "glycosylate",    // mutates cargo.type on departure
  dwell: [1.2, 2.4]            // seconds, uniform random
}

// An edge: the route between two nodes.
{
  from: "rough-er",
  to: "cis-golgi",
  via: "vesicle",              // rendered carrier form
  path: "M352 300 C470 300 560 275 664 262",
  seconds: [2.6, 4.1]
}
```

### Cargo agent

```js
{ id, type, edge, t, speed, state, tourTag }
```

`t` advances by `dt * speed / edgeSeconds` each tick. On `t >= 1` the agent is offered to the
destination node; if the node is at capacity the agent holds at `t = 1` (a visible queue, which is
the point). Otherwise it dwells, is transformed, and is dispatched onto an outgoing edge.

### Processes modelled

| Process | Path |
|---|---|
| Secretion | nucleus → ribosome → rough ER → vesicle → **cis** Golgi → **trans** Golgi → vesicle → plasma membrane |
| Endocytosis | plasma membrane → early endosome → recycle to membrane **or** → lysosome |
| ATP production | mitochondrion emits ATP quanta, consumed by loaded nodes |
| Autophagy | stressed mitochondrion → autophagosome → lysosome |

A mitochondrion becomes "stressed" on a low fixed hazard rate (roughly one event per 45 s of
simulated time, one at a time). There is no user-facing stress control — perturbation controls were
explicitly deferred — but the mechanism exists so autophagy has an honest trigger rather than
firing at random.
| Lipid storage | smooth ER → lipid droplet |
| Degradation | cytosolic protein → proteasome |

### Why the graph matters

`qa/science-review.md:50` requires secretory cargo to follow
rough ER → transport vesicle → cis Golgi → trans Golgi → destination vesicle → target.

In this model that ordering **is the data**. No edge exists from `rough-er` to `trans-golgi`, so no
cargo can skip the cis face. The scientific requirement becomes a graph invariant asserted in
`tests/graph.test.js` rather than a convention a future editor must remember.

## 6. Rendering and performance

- Ticks on `requestAnimationFrame`; `dt` clamped to 50 ms so a backgrounded tab cannot teleport
  agents across the scene.
- Agents serialise to SVG circles written into the existing `#particleLayer` as a single
  `innerHTML` assignment per frame — the same technique the current `*Visual()` functions use.
- Budget: **120 agents** desktop, **40** under `(max-width: 900px)`.
- `prefers-reduced-motion: reduce` freezes agents in place rather than hiding them, so the scene
  still reads as populated.
- The loop halts on `visibilitychange` and for the duration of a quiz.

## 7. Desktop layout (Option C)

Default state:

- Library collapses to a **56 px icon rail**, expanding on click or `/` keypress.
- Info panel keeps a fixed 340 px column.
- `.workspace` max-width rises from 1680 px to 1920 px.
- `.cell-stage` inset drops from `4% 5%` to `2%`.

Result on a 1440×900 laptop: the cell renders at roughly **980×645** instead of 608×400 — about
2.6× the area.

Focus mode:

- A toolbar button expands the stage to fill the viewport; `Escape` exits.
- Roughly **1470×810** on the same laptop, ~6× the original area.
- Intended for projection and classroom use.

Organelle stroke widths and in-scene label sizes scale with the container so that a larger cell is
more readable, not merely larger. Tablet and phone breakpoints are unchanged.

## 8. Migration of existing features

The four scenarios become **guided tours** (`assets/ui/tours.js`). A tour does not run its own
animation; it spotlights the relevant subgraph, dims the remainder, and steps through the existing
Persian milestone copy while the live engine supplies the motion. The timeline UI, scrubber, speed
control, and all authored milestone strings are retained. The four `*Visual()` functions are
deleted.

**Scrubbing.** A continuous engine has no global timeline to seek. A tour therefore tags one
**cohort** of cargo; the scrubber maps to that cohort's progress along its route while background
traffic continues to flow. Scrubbing moves the cohort, not the world.

## 9. Defects and science review

Confirmed before implementation:

| Defect | Location | Checklist item |
|---|---|---|
| Cristae drawn as detached interior squiggles | `index.html:985` | `:22` |
| `cis` / `trans` are bare `<text>` in an RTL document | `index.html:995` | `:41` |
| `select-ring` present on only the first instance of repeated organelles | mitochondria 2–3, lysosome 2, small-vacuole 2 | `:47` |
| Nested hit priority relies on SVG DOM order alone | `index.html:955` vs `:975` | `:46` |
| Ribosomes not anchored to the ER cytosolic face | `index.html:1000` | `:19` |
| Rough ER not visibly continuous with the nuclear envelope | `index.html:941` | `:19` |

A full defect pass precedes implementation and extends this table. Every checkbox in
`qa/science-review.md` is then verified against the running application and ticked. Where a
checklist item is judged wrong or not applicable, it is annotated with the reason rather than
ticked.

## 10. Testing

`node --test` over the pure data and logic modules. No dependencies, no build step. Browser ES
modules import cleanly into Node.

- **Graph invariants** — secretory ordering; every edge endpoint resolves to a declared node; no
  orphan nodes; no cargo type accepted by zero nodes.
- **State** — `state.js` rejects malformed or hostile `localStorage` payloads and falls back to
  defaults.
- **Quiz fairness** — every hotspot maps to a live component; every instance mapped as valid can
  satisfy its category target.
- **Routes** — every authored bézier stays inside the cell boundary path.

Rendering, layout, and scientific illustration accuracy are verified manually against
`qa/science-review.md`; they are not unit-tested.

## 11. Delivery

1. `.gitignore` covering `.DS_Store`, `.superpowers/`, `.netlify/`.
2. `README.md` in Farsi and English, documenting the goal and the complete feature set.
3. A short Farsi report summarising the work performed.
4. The finished project copied to `/Users/erfan/Desktop/EZ/TMP/cell`.
5. Published to GitHub. Repository name and visibility to be confirmed with the user before
   creation.
6. Deployed to Netlify:

   ```bash
   npx netlify-cli deploy --dir . --prod
   ```

   No build step; the site is static. `netlify.toml` sets the publish directory and security
   headers mirroring the document CSP.

## 12. Phasing

This specification is larger than one sitting. Implementation proceeds in five phases, each of
which leaves the application working and committable:

| Phase | Content | Verifiable by |
|---|---|---|
| 1 | Module split — code extracted verbatim, no behaviour change. Rename to سلول زنده. | App behaves identically to the baseline commit. |
| 2 | Desktop layout (Option C) and scene legibility. | Cell renders ~980×645; focus mode fills the viewport. |
| 3 | Defect fixes and full `qa/science-review.md` completion. | Every checklist box verified and ticked or annotated. |
| 4 | Simulation engine — graph, routes, agents, renderer. | `node --test` passes; cell is continuously alive. |
| 5 | Tours migration, README, Farsi report, deploy. | Site live on Netlify; repo on GitHub. |

Phase 1 must land before Phase 4. Phases 2 and 3 are independent of each other and of the engine.

## 13. Risks

| Risk | Mitigation |
|---|---|
| Continuous motion distracts from the quiz | The engine halts for the duration of a quiz. |
| 120 agents on a low-end device | Agent budget is media-query driven; `dt` is clamped. |
| Module split introduces regressions in dense one-liner code | Modules are extracted verbatim first and refactored only afterwards, so behaviour changes are separable from moves. |
| Scrubbing semantics confuse users familiar with the old timeline | Tour cohort is visually tagged and the scrubber label states what it controls. |
