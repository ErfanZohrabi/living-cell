import { test } from "node:test";
import assert from "node:assert/strict";
import { createSimulation } from "../assets/engine/simulation.js";
import { renderAgents, renderRoutes } from "../assets/engine/render.js";

// A seeded generator keeps these deterministic; Math.random would make failures
// unreproducible.
function seeded(seed = 1) {
  let s = seed;
  return () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
}

const run = (sim, seconds, dt = 0.05, speed = 1) => {
  for (let i = 0; i < seconds / dt; i++) sim.tick(dt, speed);
  return sim.agents;
};

test("the cell populates itself with no play command", () => {
  const sim = createSimulation({ random: seeded(7) });
  assert.equal(sim.agents.length, 0);
  run(sim, 20);
  assert.ok(sim.agents.length > 5, `only ${sim.agents.length} agents after 20s`);
});

test("prime() gives a populated cell on the first paint", () => {
  const sim = createSimulation({ random: seeded(3) });
  assert.ok(sim.prime().length > 5);
});

test("agents actually move along their route", () => {
  const sim = createSimulation({ random: seeded(11) });
  run(sim, 6);
  const agent = sim.agents[0];
  const before = { x: agent.x, y: agent.y };
  run(sim, 1);
  assert.notDeepEqual({ x: agent.x, y: agent.y }, before, "agent did not move");
});

test("agents stay inside the SVG viewBox", () => {
  const sim = createSimulation({ random: seeded(5) });
  run(sim, 60);
  for (const agent of sim.agents) {
    assert.ok(agent.x >= 0 && agent.x <= 1000, `${agent.id} x=${agent.x}`);
    assert.ok(agent.y >= 0 && agent.y <= 660, `${agent.id} y=${agent.y}`);
  }
});

test("the population stabilises rather than growing without bound", () => {
  const sim = createSimulation({ random: seeded(13) });
  run(sim, 60);
  const early = sim.agents.length;
  run(sim, 180);
  assert.ok(sim.agents.length <= sim.budget, `exceeded budget: ${sim.agents.length}`);
  assert.ok(sim.agents.length < early * 4, `population ran away: ${early} -> ${sim.agents.length}`);
});

test("the agent budget is never exceeded, even on a small screen", () => {
  const sim = createSimulation({ random: seeded(17), small: true });
  assert.equal(sim.budget, 40);
  run(sim, 300);
  assert.ok(sim.agents.length <= 40, `${sim.agents.length} agents on a small screen`);
});

test("dt is clamped so a backgrounded tab cannot teleport agents", () => {
  const a = createSimulation({ random: seeded(23) });
  const b = createSimulation({ random: seeded(23) });
  run(a, 10);
  // One enormous frame must advance no further than one clamped frame.
  const before = a.agents.map(x => ({ id: x.id, t: x.t }));
  a.tick(30);
  run(b, 10);
  b.tick(0.05);
  const moved = a.agents.find(x => before.some(p => p.id === x.id));
  const twin = b.agents.find(x => x.id === moved?.id);
  if (moved && twin) assert.ok(Math.abs(moved.t - twin.t) < 1e-9, "a 30s frame outran a 50ms frame");
});

test("a zero or negative dt is a no-op", () => {
  const sim = createSimulation({ random: seeded(29) });
  run(sim, 8);
  const snapshot = sim.agents.map(a => a.t);
  sim.tick(0);
  sim.tick(-5);
  assert.deepEqual(sim.agents.map(a => a.t), snapshot);
});

test("speed scales progress without breaking the clamp", () => {
  const slow = createSimulation({ random: seeded(31) });
  const fast = createSimulation({ random: seeded(31) });
  run(slow, 12, 0.05, 1);
  run(fast, 12, 0.05, 4);
  assert.ok(fast.agents.length >= slow.agents.length - 2, "4x speed lost work");
});

test("cargo is transformed as it passes through organelles", () => {
  const sim = createSimulation({ random: seeded(37) });
  run(sim, 240);
  const seen = new Set(sim.agents.map(a => a.type));
  // Over four minutes the secretory arm should show more than its entry form.
  assert.ok(seen.size >= 3, `only saw cargo types: ${[...seen].join(", ")}`);
});

test("every process eventually appears in traffic", () => {
  const sim = createSimulation({ random: seeded(41) });
  const seen = new Set();
  for (let i = 0; i < 6000; i++) { sim.tick(0.05); for (const a of sim.agents) seen.add(a.process); }
  for (const process of ["protein", "endocytosis", "atp", "degradation", "lipid"]) {
    assert.ok(seen.has(process), `${process} never produced traffic`);
  }
});

test("autophagy fires, but rarely", () => {
  const sim = createSimulation({ random: seeded(43) });
  let autophagyFrames = 0, total = 0;
  for (let i = 0; i < 8000; i++) {
    sim.tick(0.05);
    total++;
    if (sim.agents.some(a => a.process === "autophagy")) autophagyFrames++;
  }
  assert.ok(autophagyFrames > 0, "autophagy never fired in 400s");
  assert.ok(autophagyFrames / total < 0.5, "autophagy is supposed to be rare");
});

test("organelle load never exceeds capacity", () => {
  const sim = createSimulation({ random: seeded(47) });
  run(sim, 200);
  for (const [id, node] of sim.graph.nodes) {
    assert.ok(node.load <= node.capacity, `${id} load ${node.load} > capacity ${node.capacity}`);
    assert.ok(node.load >= 0, `${id} load went negative`);
  }
});

// --- rendering ------------------------------------------------------------

test("renderAgents produces valid SVG circles with finite coordinates", () => {
  const sim = createSimulation({ random: seeded(53) });
  run(sim, 30);
  const svg = renderAgents(sim.agents);
  assert.ok(svg.includes("<circle"));
  assert.ok(!/NaN|undefined|Infinity/.test(svg), "render emitted a non-finite coordinate");
});

test("renderAgents dims everything outside the spotlighted process", () => {
  const sim = createSimulation({ random: seeded(59) });
  run(sim, 40);
  const lit = renderAgents(sim.agents, { spotlight: "protein" });
  assert.ok(/opacity="0\.12"/.test(lit), "nothing was dimmed");
  assert.ok(/opacity="1\.00"/.test(lit), "nothing was lit");
});

test("renderAgents on an empty world returns an empty string", () => {
  assert.equal(renderAgents([]), "");
});

test("renderRoutes shows every route unspotlighted and one process when spotlit", () => {
  const sim = createSimulation({ random: seeded(61) });
  const all = renderRoutes(sim.graph.edges);
  const one = renderRoutes(sim.graph.edges, { spotlight: "lipid" });
  assert.ok((all.match(/<path/g) ?? []).length === sim.graph.edges.length);
  assert.ok((one.match(/<path/g) ?? []).length < sim.graph.edges.length);
});
