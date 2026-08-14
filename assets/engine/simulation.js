import { buildGraph, exitsFor } from "./graph.js";
import { pointAt } from "./routes.js";

// The living cell. Cargo agents traverse edges continuously; organelles hold
// them briefly, transform them, and dispatch them onward. Nothing here is on a
// timeline — the cell is alive whether or not anything is "playing".

const AGENT_BUDGET_DESKTOP = 120;
const AGENT_BUDGET_SMALL = 40;
// dt is clamped so a backgrounded tab resuming after 30s does not teleport
// every agent across the scene in one frame.
const MAX_DT = 0.05;

const pick = (range, random) => range[0] + random() * (range[1] - range[0]);

export function createSimulation({ random = Math.random, small = false } = {}) {
  const graph = buildGraph();
  const agents = [];
  const timers = graph.sources.map(source => ({
    source, due: pick(source.every, random) * random()
  }));
  let nextId = 1;
  let budget = small ? AGENT_BUDGET_SMALL : AGENT_BUDGET_DESKTOP;

  function spawn(source) {
    const node = graph.nodes.get(source.node);
    if (!node.emits) return;
    const type = source.process === "autophagy" ? "damaged-cargo" : node.emits;
    const exits = exitsFor(graph, node.id, type)
      .filter(edge => edge.process === source.process);
    if (exits.length === 0) return;
    launch(exits[Math.floor(random() * exits.length)], type, source.process);
  }

  function launch(edge, type, process) {
    if (agents.length >= budget) return;
    agents.push({
      id: nextId++, type, process,
      edge, t: 0,
      seconds: pick(edge.seconds, random),
      state: "moving", dwellLeft: 0,
      x: edge.curve.p0.x, y: edge.curve.p0.y
    });
  }

  function arrive(agent) {
    const node = graph.nodes.get(agent.edge.to);
    // Capacity is a real constraint: a full organelle makes cargo queue at the
    // door, which is what turns this into a model rather than an animation.
    if (node.load >= node.capacity) { agent.t = 1; agent.state = "queued"; return; }
    node.load++;
    agent.state = "dwelling";
    agent.dwellLeft = pick(node.dwell, random);
  }

  function depart(agent) {
    const node = graph.nodes.get(agent.edge.to);
    node.load = Math.max(0, node.load - 1);

    if (node.becomes) agent.type = node.becomes;
    if (node.terminal) { agent.state = "done"; return; }

    let exits = exitsFor(graph, node.id, agent.type);
    // The early endosome is the one genuine branch point: recycle to the
    // membrane, or continue to the lysosome for degradation.
    if (node.sorts && exits.length > 1) {
      exits = [exits[random() < 0.45 ? 1 : 0]];
    } else if (exits.length > 1) {
      exits = [exits[Math.floor(random() * exits.length)]];
    }
    if (exits.length === 0) { agent.state = "done"; return; }

    const edge = exits[0];
    agent.edge = edge;
    agent.t = 0;
    agent.seconds = pick(edge.seconds, random);
    agent.state = "moving";
  }

  function tick(rawDt, speed = 1) {
    const dt = Math.min(MAX_DT, Math.max(0, rawDt)) * speed;
    if (dt === 0) return agents;

    for (const timer of timers) {
      timer.due -= dt;
      if (timer.due <= 0) { spawn(timer.source); timer.due = pick(timer.source.every, random); }
    }

    for (const agent of agents) {
      if (agent.state === "moving") {
        agent.t += dt / agent.seconds;
        if (agent.t >= 1) { agent.t = 1; arrive(agent); }
      } else if (agent.state === "queued") {
        arrive(agent);
      } else if (agent.state === "dwelling") {
        agent.dwellLeft -= dt;
        if (agent.dwellLeft <= 0) depart(agent);
      }
      const p = pointAt(agent.edge.curve, agent.t);
      agent.x = p.x; agent.y = p.y;
    }

    for (let i = agents.length - 1; i >= 0; i--) {
      if (agents[i].state === "done") agents.splice(i, 1);
    }
    return agents;
  }

  return {
    graph, agents,
    tick,
    setBudget(small_) { budget = small_ ? AGENT_BUDGET_SMALL : AGENT_BUDGET_DESKTOP; },
    get budget() { return budget; },
    // Warm start so the cell is already populated on first paint rather than
    // filling up over the first ten seconds.
    prime(seconds = 14) { for (let i = 0; i < seconds / MAX_DT; i++) tick(MAX_DT); return agents; },
    counts() {
      const byProcess = {};
      for (const agent of agents) byProcess[agent.process] = (byProcess[agent.process] ?? 0) + 1;
      return byProcess;
    }
  };
}
