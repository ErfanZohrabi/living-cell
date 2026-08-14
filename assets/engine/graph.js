import { NODES, EDGES, SOURCES } from "../data/pathways.js";
import { parsePath, lengthOf } from "./routes.js";

// Builds the runtime graph and validates it. Validation runs at import time in
// tests and is cheap enough to run in the browser too — a malformed graph is a
// programming error that should fail loudly, not produce a cell where cargo
// quietly vanishes.

export function buildGraph() {
  const nodes = new Map();
  for (const node of NODES) {
    if (nodes.has(node.id)) throw new Error(`duplicate node id: ${node.id}`);
    nodes.set(node.id, { ...node, load: 0 });
  }

  const edges = EDGES.map((edge, index) => {
    if (!nodes.has(edge.from)) throw new Error(`edge ${index} leaves unknown node ${edge.from}`);
    if (!nodes.has(edge.to)) throw new Error(`edge ${index} enters unknown node ${edge.to}`);
    const curve = parsePath(edge.path);
    return { ...edge, index, curve, length: lengthOf(curve) };
  });

  const out = new Map([...nodes.keys()].map(id => [id, []]));
  for (const edge of edges) out.get(edge.from).push(edge);

  return { nodes, edges, out, sources: SOURCES };
}

// Outgoing edges a given cargo type may legally take from a node.
export function exitsFor(graph, nodeId, cargoType) {
  const candidates = graph.out.get(nodeId) ?? [];
  return candidates.filter(edge => {
    const target = graph.nodes.get(edge.to);
    return target.accepts.includes(cargoType);
  });
}

// --- Invariants ----------------------------------------------------------
// These encode qa/science-review.md as structure. Each returns a list of
// problems; an empty list means the graph is sound.

export function validateGraph(graph) {
  const problems = [];

  for (const [id, node] of graph.nodes) {
    if (!Array.isArray(node.accepts) || node.accepts.length === 0) {
      problems.push(`${id} accepts nothing, so no cargo can ever reach it`);
    }
    if (!node.terminal && (graph.out.get(id) ?? []).length === 0 && !node.sorts) {
      problems.push(`${id} is not terminal but has no outgoing edge — cargo would strand there`);
    }
    if (node.capacity < 1) problems.push(`${id} has capacity ${node.capacity}`);
  }

  for (const source of graph.sources) {
    if (!graph.nodes.has(source.node)) problems.push(`source names unknown node ${source.node}`);
  }

  // qa/science-review.md:50 — the secretory route must pass through the cis
  // face before the trans face. Expressed as reachability, not as a comment:
  // if any edge let cargo reach the trans Golgi without first visiting cis,
  // the ordering claim in the app's own copy would be false.
  const intoTrans = graph.edges.filter(e => e.to === "trans-golgi").map(e => e.from);
  if (intoTrans.length === 0) problems.push("nothing reaches the trans Golgi");
  for (const from of intoTrans) {
    if (from !== "cis-golgi") {
      problems.push(`trans Golgi is reachable from ${from}, bypassing the cis face`);
    }
  }

  // The ER must not ship straight to the membrane either.
  for (const edge of graph.edges) {
    if (edge.from.startsWith("rough-er") && edge.to.startsWith("membrane")) {
      problems.push(`${edge.from} ships directly to ${edge.to}, skipping the Golgi`);
    }
    if (edge.from === "er-exit" && edge.to === "trans-golgi") {
      problems.push("ER exit reaches the trans Golgi directly, skipping the cis face");
    }
  }

  return problems;
}
