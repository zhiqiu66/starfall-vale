// world.js — the vale itself: terrain, roads, landmarks, trees, villages.
// One shared deterministic layout so the minimap, the world map and the
// ground under the player's feet always agree with each other.
"use strict";

const WORLD = { w: 4200, h: 3000 };

const LANDMARKS = [
  { id: "village",   name: "Emberwick Village", x: 900,  y: 2100, kind: "village",   color: "#e8a04c" },
  { id: "lighthouse",name: "Gullspire Lighthouse", x: 3750, y: 620, kind: "lighthouse", color: "#f2f0e6" },
  { id: "castle",    name: "Thornkeep Castle",  x: 3100, y: 2350, kind: "castle",    color: "#9aa7c7" },
  { id: "windmill",  name: "Barleywind Mill",   x: 1750, y: 1250, kind: "windmill",  color: "#d9c08a" },
  { id: "shrine",    name: "Shrine of the Fallen Star", x: 2250, y: 520, kind: "shrine", color: "#b48ce8" },
  { id: "port",      name: "Saltmarsh Port",    x: 3400, y: 1500, kind: "port",      color: "#5fb8c9" },
  { id: "peak",      name: "Mount Cinderpeak",  x: 650,  y: 550,  kind: "mountain",  color: "#c7d2e8" },
  { id: "grove",     name: "Whisperwood Grove", x: 1350, y: 2450, kind: "grove",     color: "#4e9a5f" },
];

// Roads connect the landmarks in a loop with two cross-country spurs.
const ROADS = [
  ["village", "windmill"], ["windmill", "shrine"], ["shrine", "lighthouse"],
  ["lighthouse", "port"], ["port", "castle"], ["castle", "grove"],
  ["grove", "village"], ["windmill", "port"], ["village", "peak"],
  ["peak", "shrine"], ["windmill", "castle"],
];

const LAKE = { x: 2650, y: 1050, rx: 520, ry: 330 };
const RIVER = [
  { x: 650, y: 700 }, { x: 1200, y: 980 }, { x: 1850, y: 1080 },
  { x: 2400, y: 1050 }, { x: 3050, y: 1280 }, { x: 3600, y: 1480 },
];

// Deterministic scatter: same forest every visit, no Math.random at runtime.
function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function buildScatter() {
  const rnd = seeded(20261224);
  const trees = [], rocks = [], flowers = [], houses = [];
  for (let i = 0; i < 900; i++) {
    const x = rnd() * WORLD.w, y = rnd() * WORLD.h;
    const inLake = ((x - LAKE.x) / LAKE.rx) ** 2 + ((y - LAKE.y) / LAKE.ry) ** 2 < 1.15;
    if (inLake) continue;
    const nearGrove = Math.hypot(x - 1350, y - 2450) < 620;
    // keep canopies off landmarks, name plates and the roads themselves
    const onLandmark = LANDMARKS.some((l) => Math.hypot(x - l.x, y - l.y) < 215);
    const onRoad = ROADS.some(([a, b]) => {
      const A = LANDMARKS.find((l) => l.id === a), B = LANDMARKS.find((l) => l.id === b);
      const dx = B.x - A.x, dy = B.y - A.y;
      const u = Math.max(0, Math.min(1, ((x - A.x) * dx + (y - A.y) * dy) / (dx * dx + dy * dy)));
      return Math.hypot(x - (A.x + u * dx), y - (A.y + u * dy)) < 78;
    });
    if (!onLandmark && !onRoad && (nearGrove || rnd() < 0.42)) {
      trees.push({ x, y, s: 0.75 + rnd() * 0.8, tone: rnd() });
    }
  }
  for (let i = 0; i < 130; i++) rocks.push({ x: rnd() * WORLD.w, y: rnd() * WORLD.h, s: 0.6 + rnd() });
  for (let i = 0; i < 700; i++) flowers.push({ x: rnd() * WORLD.w, y: rnd() * WORLD.h, c: ["#f6d365", "#f2a7c3", "#ffffff", "#b48ce8"][i % 4] });
  const village = LANDMARKS[0];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2, r = 130 + (i % 3) * 95;
    houses.push({ x: village.x + Math.cos(a) * r, y: village.y + Math.sin(a) * r * 0.72, hue: i % 4 });
  }
  return { trees, rocks, flowers, houses };
}

const SCATTER = buildScatter();
const landmarkById = Object.fromEntries(LANDMARKS.map((l) => [l.id, l]));
