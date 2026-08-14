import { BY_ID } from "./data/components.js";

// Renamed from yakhtehnama:state:v1 alongside the app rename. Pre-rename state
// is intentionally not migrated — it is a convenience cache, not user data.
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

// Dependencies are arguments, not imports, so this is testable without a DOM.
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
      // Previously restored verbatim behind Number.isFinite, so a corrupted 1e9
      // survived a reload and spun the scene out of view.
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
    // Storage full, disabled, or blocked by privacy settings. Saved state is a
    // convenience; the app must keep working without it.
  }
}
