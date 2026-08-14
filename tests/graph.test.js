import { test } from "node:test";
import assert from "node:assert/strict";
import { buildGraph, validateGraph, exitsFor } from "../assets/engine/graph.js";
import { parsePath, pointAt, lengthOf, insideCell } from "../assets/engine/routes.js";
import { NODES, EDGES, SOURCES, PROCESS_LABELS } from "../assets/data/pathways.js";
import { BY_ID } from "../assets/data/components.js";

const graph = buildGraph();

test("the graph builds and validates clean", () => {
  assert.deepEqual(validateGraph(graph), []);
});

test("every node names a real component", () => {
  for (const node of NODES) {
    assert.ok(BY_ID.has(node.organelle), `${node.id} names unknown organelle ${node.organelle}`);
  }
});

test("every node sits inside the cell membrane", () => {
  for (const node of NODES) {
    assert.ok(insideCell(node.pos[0], node.pos[1]),
      `${node.id} at ${node.pos} is outside the cell`);
  }
});

test("every route stays inside the cell along its whole length", () => {
  for (const edge of graph.edges) {
    for (let i = 0; i <= 20; i++) {
      const p = pointAt(edge.curve, i / 20);
      assert.ok(insideCell(p.x, p.y),
        `${edge.from} -> ${edge.to} leaves the cell at t=${(i / 20).toFixed(2)} (${p.x.toFixed(0)}, ${p.y.toFixed(0)})`);
    }
  }
});

test("every route starts and ends on the nodes it claims to join", () => {
  for (const edge of graph.edges) {
    const from = graph.nodes.get(edge.from), to = graph.nodes.get(edge.to);
    const start = pointAt(edge.curve, 0), end = pointAt(edge.curve, 1);
    assert.ok(Math.hypot(start.x - from.pos[0], start.y - from.pos[1]) < 1,
      `${edge.from} -> ${edge.to} does not start at ${edge.from}`);
    assert.ok(Math.hypot(end.x - to.pos[0], end.y - to.pos[1]) < 1,
      `${edge.from} -> ${edge.to} does not end at ${edge.to}`);
  }
});

// --- The biology, as structure -------------------------------------------

test("secretory cargo cannot skip the cis Golgi", () => {
  // qa/science-review.md:50. This is the whole point of modelling the pathway
  // as a graph: the ordering is not an animation script that could be edited
  // out of order, it is the absence of an edge.
  const intoTrans = graph.edges.filter(e => e.to === "trans-golgi");
  assert.ok(intoTrans.length > 0, "nothing reaches the trans Golgi");
  for (const edge of intoTrans) {
    assert.equal(edge.from, "cis-golgi", `trans Golgi reachable from ${edge.from}`);
  }
});

test("the full secretory route is walkable in the required order", () => {
  const required = ["rough-er-lumen", "er-exit", "cis-golgi", "trans-golgi", "membrane-exocytosis"];
  for (let i = 0; i < required.length - 1; i++) {
    const hop = graph.edges.find(e => e.from === required[i] && e.to === required[i + 1]);
    assert.ok(hop, `no edge ${required[i]} -> ${required[i + 1]}`);
  }
});

test("nothing ships from the ER straight to the plasma membrane", () => {
  for (const edge of graph.edges) {
    assert.ok(!(edge.from.includes("er-") && edge.to.startsWith("membrane")),
      `${edge.from} -> ${edge.to} skips the Golgi`);
  }
});

test("the Golgi never originates cargo", () => {
  // qa/science-review.md:21 — the Golgi modifies and sorts; it does not
  // synthesise. A Golgi node that emitted would contradict the copy.
  for (const node of NODES) {
    if (node.organelle === "golgi") assert.ok(!node.emits, `${node.id} emits ${node.emits}`);
  }
});

test("the nucleus does not itself make protein", () => {
  // qa/science-review.md:34 — it exports mRNA; translation happens at ribosomes.
  const nucleus = NODES.find(n => n.id === "nucleus-transcription");
  assert.equal(nucleus.emits, "mrna");
  assert.ok(!nucleus.becomes, "the nucleus transforms cargo into a protein");
});

test("translation happens at ribosomes, not in the ER lumen", () => {
  const ribosome = NODES.find(n => n.id === "er-ribosome");
  assert.equal(ribosome.becomes, "nascent-protein");
  assert.equal(ribosome.organelle, "ribosome");
});

test("the endosome is the only sorting branch point", () => {
  const sorters = NODES.filter(n => n.sorts);
  assert.deepEqual(sorters.map(n => n.id), ["early-endosome"]);
  assert.ok(exitsFor(graph, "early-endosome", "endocytic-cargo").length >= 2,
    "the endosome must offer both recycling and degradation");
});

test("autophagy delivers to a lysosome, never straight to the proteasome", () => {
  const fromAutophagosome = graph.edges.filter(e => e.from === "autophagosome");
  assert.ok(fromAutophagosome.length > 0);
  for (const edge of fromAutophagosome) {
    assert.equal(graph.nodes.get(edge.to).organelle, "lysosome");
  }
});

test("ATP is produced only by mitochondria", () => {
  for (const node of NODES) {
    if (node.emits === "atp") assert.equal(node.organelle, "mitochondrion", `${node.id} emits ATP`);
  }
  const emitters = NODES.filter(n => n.emits === "atp");
  assert.ok(emitters.length >= 2, "multiple mitochondria should supply ATP");
});

test("ATP is consumed somewhere, not just produced", () => {
  const consumers = NODES.filter(n => n.accepts.includes("atp"));
  assert.ok(consumers.length >= 2, "ATP with no sink would just accumulate");
});

test("every declared process has at least one edge and a Persian label", () => {
  const processes = new Set(EDGES.map(e => e.process));
  for (const process of processes) {
    assert.ok(PROCESS_LABELS[process], `process ${process} has no Persian label`);
  }
  for (const process of Object.keys(PROCESS_LABELS)) {
    assert.ok(processes.has(process), `labelled process ${process} has no edges`);
  }
});

test("every source can actually launch something", () => {
  for (const source of SOURCES) {
    const node = graph.nodes.get(source.node);
    assert.ok(node, `unknown source node ${source.node}`);
    assert.ok(node.emits, `${source.node} is a source but emits nothing`);
  }
});

// --- Route maths ----------------------------------------------------------

test("parsePath rejects anything that is not one cubic segment", () => {
  assert.throws(() => parsePath("M0 0 L10 10"), /one cubic segment/);
  assert.throws(() => parsePath("M0 0"), /one cubic segment/);
});

test("pointAt hits both endpoints exactly", () => {
  const curve = parsePath("M10 20 C 30 40 50 60 70 80");
  assert.deepEqual(pointAt(curve, 0), { x: 10, y: 20 });
  assert.deepEqual(pointAt(curve, 1), { x: 70, y: 80 });
});

test("lengthOf is at least the straight-line distance", () => {
  const curve = parsePath("M0 0 C 50 100 150 100 200 0");
  assert.ok(lengthOf(curve) >= 200);
});

test("insideCell distinguishes the cell interior from the outside", () => {
  assert.ok(insideCell(470, 318), "the nucleus centre should be inside");
  assert.ok(!insideCell(5, 5), "the top-left corner should be outside");
  assert.ok(!insideCell(995, 655), "the bottom-right corner should be outside");
});
