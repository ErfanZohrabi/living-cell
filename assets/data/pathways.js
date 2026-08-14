// The simulation graph.
//
// NODES are places cargo can be, in the SVG user space of #cellSvg
// (viewBox 0 0 1000 660). Every position was read off the actual scene, so an
// agent sitting on a node visually sits on the organelle it names.
//
// EDGES are the physical routes between them. Each carries ONE cubic bézier in
// the strict form "M x y C x1 y1 x2 y2 x3 y3" — assets/engine/routes.js parses
// exactly that shape and nothing else.
//
// The biology lives in the topology. Secretory cargo cannot skip the cis Golgi
// because no edge exists from the ER to the trans face; that is asserted in
// tests/graph.test.js rather than left to a comment.
// qa/science-review.md:50.

export const NODES = [
  // --- nucleus and export -------------------------------------------------
  { id: "nucleus-transcription", organelle: "nucleus", pos: [470, 318],
    capacity: 8, accepts: ["seed"], emits: "mrna", dwell: [1.4, 2.6] },
  { id: "nuclear-pore-west", organelle: "nuclear-pore", pos: [319, 338],
    capacity: 3, accepts: ["mrna"], dwell: [0.5, 1.1] },

  // --- rough ER and the secretory entry ------------------------------------
  { id: "er-ribosome", organelle: "ribosome", pos: [273, 277],
    capacity: 4, accepts: ["mrna"], becomes: "nascent-protein", dwell: [1.2, 2.2] },
  { id: "rough-er-lumen", organelle: "rough-er", pos: [258, 330],
    capacity: 6, accepts: ["nascent-protein"], becomes: "folded-protein",
    consumes: "atp", dwell: [1.6, 3.0] },
  { id: "er-exit", organelle: "rough-er", pos: [330, 390],
    capacity: 4, accepts: ["folded-protein"], dwell: [0.6, 1.3] },

  // --- Golgi: cis receives, trans ships ------------------------------------
  { id: "cis-golgi", organelle: "golgi", pos: [664, 262],
    capacity: 5, accepts: ["folded-protein"], becomes: "glycoprotein", dwell: [1.1, 2.1] },
  { id: "trans-golgi", organelle: "golgi", pos: [790, 340],
    capacity: 5, accepts: ["glycoprotein"], becomes: "secretory-cargo", dwell: [1.0, 1.9] },

  // --- plasma membrane -----------------------------------------------------
  { id: "membrane-exocytosis", organelle: "plasma-membrane", pos: [870, 308],
    capacity: 4, accepts: ["secretory-cargo"], terminal: true, dwell: [0.5, 0.9] },
  { id: "membrane-endocytosis", organelle: "plasma-membrane", pos: [800, 194],
    capacity: 4, accepts: ["seed"], emits: "endocytic-cargo", dwell: [0.9, 1.8] },
  // Recycling needs its own terminal node. Sending cargo back to the
  // endocytic site would loop it round the endosome forever.
  { id: "membrane-recycling", organelle: "plasma-membrane", pos: [830, 232],
    capacity: 5, accepts: ["endocytic-cargo"], terminal: true, dwell: [0.7, 1.4] },

  // --- endosome / lysosome -------------------------------------------------
  { id: "early-endosome", organelle: "early-endosome", pos: [862, 267],
    capacity: 4, accepts: ["endocytic-cargo"], sorts: true, dwell: [1.3, 2.4] },
  { id: "lysosome-peripheral", organelle: "lysosome", pos: [800, 405],
    capacity: 5, accepts: ["endocytic-cargo"], terminal: true, dwell: [1.8, 3.2] },
  { id: "lysosome-basal", organelle: "lysosome", pos: [607, 555],
    capacity: 4, accepts: ["engulfed-cargo"], terminal: true, dwell: [1.8, 3.4] },

  // --- autophagy -----------------------------------------------------------
  { id: "autophagosome", organelle: "autophagosome", pos: [468, 548],
    capacity: 2, accepts: ["damaged-cargo"], becomes: "engulfed-cargo", dwell: [1.5, 2.6] },

  // --- mitochondria: ATP sources ------------------------------------------
  { id: "mito-basal", organelle: "mitochondrion", pos: [686, 458],
    capacity: 6, accepts: ["seed"], emits: "atp", dwell: [0.8, 1.6] },
  { id: "mito-apical", organelle: "mitochondrion", pos: [746, 170],
    capacity: 6, accepts: ["seed"], emits: "atp", dwell: [0.8, 1.6] },
  { id: "mito-lateral", organelle: "mitochondrion", pos: [255, 155],
    capacity: 6, accepts: ["seed"], emits: "atp", dwell: [0.8, 1.6] },

  // --- free ribosomes and degradation --------------------------------------
  { id: "free-ribosome-apical", organelle: "ribosome", pos: [647, 178],
    capacity: 4, accepts: ["atp"], terminal: true, dwell: [0.7, 1.4] },
  { id: "free-ribosome-lateral", organelle: "ribosome", pos: [770, 333],
    capacity: 4, accepts: ["seed"], emits: "spent-protein", dwell: [1.2, 2.4] },
  { id: "proteasome-basal", organelle: "proteasome", pos: [815, 465],
    capacity: 4, accepts: ["spent-protein", "atp"], terminal: true, dwell: [1.4, 2.6] },

  // --- lipid ---------------------------------------------------------------
  { id: "smooth-er", organelle: "smooth-er", pos: [345, 497],
    capacity: 4, accepts: ["seed"], emits: "lipid", dwell: [1.1, 2.2] },
  { id: "lipid-droplet", organelle: "lipid-droplet", pos: [178, 443],
    capacity: 6, accepts: ["lipid"], terminal: true, dwell: [1.4, 2.8] }
];

export const EDGES = [
  // --- SECRETION -----------------------------------------------------------
  { from: "nucleus-transcription", to: "nuclear-pore-west", via: "molecule", process: "protein",
    path: "M470 318 C 420 322 370 330 319 338", seconds: [1.8, 2.8] },
  { from: "nuclear-pore-west", to: "er-ribosome", via: "molecule", process: "protein",
    path: "M319 338 C 305 320 290 300 273 277", seconds: [1.5, 2.4] },
  { from: "er-ribosome", to: "rough-er-lumen", via: "molecule", process: "protein",
    path: "M273 277 C 268 295 262 312 258 330", seconds: [1.2, 2.0] },
  { from: "rough-er-lumen", to: "er-exit", via: "molecule", process: "protein",
    path: "M258 330 C 280 350 305 372 330 390", seconds: [1.6, 2.6] },
  // Routes BELOW the nucleus (cx470 cy318 rx146 ry137) — a straight ER→Golgi
  // line would pass straight through the nuclear envelope.
  { from: "er-exit", to: "cis-golgi", via: "vesicle", process: "protein",
    path: "M330 390 C 420 545 590 530 664 262", seconds: [3.4, 5.0] },
  { from: "cis-golgi", to: "trans-golgi", via: "cisterna", process: "protein",
    path: "M664 262 C 700 280 750 305 790 340", seconds: [2.2, 3.4] },
  { from: "trans-golgi", to: "membrane-exocytosis", via: "vesicle", process: "protein",
    path: "M790 340 C 820 330 845 315 870 308", seconds: [1.8, 2.9] },

  // --- ENDOCYTOSIS ---------------------------------------------------------
  { from: "membrane-endocytosis", to: "early-endosome", via: "vesicle", process: "endocytosis",
    path: "M800 194 C 824 216 846 242 862 267", seconds: [1.6, 2.5] },
  { from: "early-endosome", to: "lysosome-peripheral", via: "vesicle", process: "endocytosis",
    path: "M862 267 C 855 310 825 360 800 405", seconds: [2.0, 3.1] },
  // The recycling arm. Sorting at the endosome picks between this and the above.
  { from: "early-endosome", to: "membrane-recycling", via: "vesicle", process: "endocytosis",
    path: "M862 267 C 855 254 843 241 830 232", seconds: [1.5, 2.3] },

  // --- ATP -----------------------------------------------------------------
  { from: "mito-lateral", to: "rough-er-lumen", via: "quantum", process: "atp",
    path: "M255 155 C 250 210 252 270 258 330", seconds: [1.7, 2.6] },
  { from: "mito-apical", to: "free-ribosome-apical", via: "quantum", process: "atp",
    path: "M746 170 C 720 168 680 172 647 178", seconds: [1.2, 2.0] },
  { from: "mito-basal", to: "proteasome-basal", via: "quantum", process: "atp",
    path: "M686 458 C 730 470 775 472 815 465", seconds: [1.4, 2.2] },

  // --- AUTOPHAGY -----------------------------------------------------------
  { from: "mito-basal", to: "autophagosome", via: "damaged", process: "autophagy",
    path: "M686 458 C 620 520 540 545 468 548", seconds: [3.0, 4.4] },
  { from: "autophagosome", to: "lysosome-basal", via: "vesicle", process: "autophagy",
    path: "M468 548 C 510 556 565 558 607 555", seconds: [2.0, 3.0] },

  // --- DEGRADATION ---------------------------------------------------------
  { from: "free-ribosome-lateral", to: "proteasome-basal", via: "molecule", process: "degradation",
    path: "M770 333 C 790 370 805 420 815 465", seconds: [2.1, 3.2] },

  // --- LIPID ---------------------------------------------------------------
  { from: "smooth-er", to: "lipid-droplet", via: "vesicle", process: "lipid",
    path: "M345 497 C 300 490 240 465 178 443", seconds: [2.3, 3.5] }
];

// Where new cargo enters the world, and how often (seconds between spawns).
// Keeping spawn rates here rather than in the engine makes the traffic mix a
// data decision, tunable without touching the tick loop.
export const SOURCES = [
  { node: "nucleus-transcription", every: [2.6, 4.2], process: "protein" },
  { node: "membrane-endocytosis", every: [3.0, 5.0], process: "endocytosis" },
  { node: "mito-basal", every: [1.6, 2.6], process: "atp" },
  { node: "mito-apical", every: [1.8, 2.8], process: "atp" },
  { node: "mito-lateral", every: [1.8, 3.0], process: "atp" },
  { node: "free-ribosome-lateral", every: [4.0, 6.5], process: "degradation" },
  { node: "smooth-er", every: [3.4, 5.4], process: "lipid" },
  // Autophagy is rare on purpose: a mitochondrion becomes damaged on a low
  // hazard rate so the pathway has an honest trigger rather than firing at
  // random. No user-facing stress control — perturbations were deferred.
  { node: "mito-basal", every: [38, 52], process: "autophagy" }
];

// Visual treatment per carrier form. Radii stay well under the organelle radii
// they travel between so cargo never reads as an organelle itself.
export const CARRIERS = {
  molecule: { r: 4.5, fill: "#f7d27a", glow: false },
  vesicle: { r: 8, fill: "#f0c77d", glow: false, ring: "#ffe2a1" },
  cisterna: { r: 6, fill: "#ff9a7f", glow: false },
  quantum: { r: 4, fill: "#92eab5", glow: true },
  damaged: { r: 9, fill: "#c37f73", glow: false, ring: "#ffc6aa" }
};

// Persian labels for the process legend and tour spotlighting.
export const PROCESS_LABELS = {
  protein: "ترشح پروتئین",
  endocytosis: "اندوسیتوز و بازیافت",
  atp: "ساخت و مصرف ATP",
  autophagy: "اتوفاژی",
  degradation: "تجزیه در پروتئازوم",
  lipid: "ذخیرهٔ لیپید"
};
