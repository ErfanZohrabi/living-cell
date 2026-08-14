import { CARRIERS } from "../data/pathways.js";

// Serialises agents to SVG markup written into the existing #particleLayer as a
// single innerHTML assignment per frame — the same technique the old scripted
// visuals used, so the performance profile is a known quantity.

const fixed = value => Number(value).toFixed(1);

export function renderAgents(agents, { spotlight = null, dimmed = 0.12 } = {}) {
  let out = "";
  for (const agent of agents) {
    const carrier = CARRIERS[agent.edge.via] ?? CARRIERS.molecule;
    const lit = !spotlight || agent.process === spotlight;
    const opacity = lit ? 1 : dimmed;
    // Cargo waiting at a full organelle pulses gently, so a queue reads as a
    // queue rather than as a stalled animation.
    const r = agent.state === "queued" ? carrier.r * 1.18 : carrier.r;
    const x = fixed(agent.x), y = fixed(agent.y);

    if (carrier.glow && lit) {
      out += `<circle cx="${x}" cy="${y}" r="${(r * 2.4).toFixed(1)}" fill="${carrier.fill}" opacity="${(0.16 * opacity).toFixed(2)}"></circle>`;
    }
    out += `<circle cx="${x}" cy="${y}" r="${r.toFixed(1)}" fill="${carrier.fill}" opacity="${opacity.toFixed(2)}"></circle>`;
    if (carrier.ring) {
      out += `<circle cx="${x}" cy="${y}" r="${r.toFixed(1)}" fill="none" stroke="${carrier.ring}" stroke-width="1.6" opacity="${(0.8 * opacity).toFixed(2)}"></circle>`;
    }
  }
  return out;
}

// Routes drawn faintly so the learner can see the map the cargo follows even
// when no agent happens to be on that stretch.
export function renderRoutes(edges, { spotlight = null } = {}) {
  return edges.map(edge => {
    const lit = spotlight && edge.process === spotlight;
    if (spotlight && !lit) return "";
    return `<path d="${edge.path}" fill="none" stroke="#5ae2d1" stroke-width="${lit ? 2.2 : 1.2}" `
         + `stroke-dasharray="4 7" opacity="${lit ? 0.5 : 0.14}"></path>`;
  }).join("");
}
