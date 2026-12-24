// life.js — the vale is inhabited: villagers with errands of their own,
// birds riding the evening thermals, and cloud shadows drifting over
// the meadows so the world feels alive even when the courier stands still.
"use strict";

// Villagers wait at the places the courier route visits, each with a
// cloak colour and a line that hints at the delivery chain.
const VILLAGERS = [
  { x: 1045, y: 2035, cloak: "#7d4a8c", line: "Safe roads, courier!" },
  { x: 745, y: 2335, cloak: "#2e6f8e", line: "" },
  { x: 1680, y: 1330, cloak: "#b3543f", line: "Flour first, gossip after." },
  { x: 2180, y: 610, cloak: "#8f7cc4", line: "" },
  { x: 3870, y: 835, cloak: "#d64541", line: "Fog by midnight, mark me." },
  { x: 3320, y: 1580, cloak: "#3a7d44", line: "" },
  { x: 3345, y: 2565, cloak: "#5b6b8c", line: "The thorn crest? No questions." },
  { x: 1270, y: 2530, cloak: "#47804e", line: "" },
  { x: 1585, y: 2415, cloak: "#c96f4a", line: "The grove hums tonight." },
];

function drawVillager(ctx, v, t, i) {
  const bob = Math.abs(Math.sin(t * 1.6 + i * 1.7)) * 3;
  ctx.save(); ctx.translate(v.x, v.y - bob);
  ctx.fillStyle = "rgba(0,0,0,.20)";
  ctx.beginPath(); ctx.ellipse(0, bob + 3, 18, 6, 0, 0, 7); ctx.fill();
  ctx.fillStyle = v.cloak;
  ctx.beginPath(); ctx.moveTo(-13, -52); ctx.quadraticCurveTo(-20, -20, -14, -2);
  ctx.lineTo(14, -2); ctx.quadraticCurveTo(18, -30, 12, -52); ctx.fill();
  ctx.fillStyle = "#f2c9a0"; ctx.beginPath(); ctx.arc(0, -62, 11, 0, 7); ctx.fill();
  ctx.fillStyle = "#5a4030"; ctx.beginPath(); ctx.arc(0, -67, 11, Math.PI, 0); ctx.fill();
  ctx.restore();
  if (v.line) {
    ctx.font = "600 15px system-ui, sans-serif"; ctx.textAlign = "center";
    const w = ctx.measureText(v.line).width + 20;
    ctx.fillStyle = "rgba(255,251,238,.92)";
    roundRect(ctx, v.x - w / 2, v.y - 118, w, 26, 13); ctx.fill();
    ctx.fillStyle = "#33302a"; ctx.fillText(v.line, v.x, v.y - 100);
  }
}

// Birds circle above the lake and the grove; cloud shadows slide east.
function drawLife(ctx, cam, t) {
  ctx.fillStyle = "rgba(40,60,50,.13)";
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 977 + t * 26) % (WORLD.w + 700)) - 350;
    const cy = 300 + ((i * 613) % 2400);
    ctx.beginPath(); ctx.ellipse(cx, cy, 300, 110, 0.2, 0, 7); ctx.fill();
  }
  VILLAGERS.forEach((v, i) => {
    if (v.x > cam.x - 160 && v.x < cam.x + 1440 && v.y > cam.y - 160 && v.y < cam.y + 880) {
      drawVillager(ctx, v, t, i);
    }
  });
  ctx.strokeStyle = "rgba(30,40,60,.75)"; ctx.lineWidth = 3; ctx.lineCap = "round";
  for (const [bx, by, r, speed] of [[2650, 900, 420, 0.11], [1350, 2250, 300, 0.14], [3600, 1100, 260, 0.09]]) {
    for (let i = 0; i < 5; i++) {
      const a = t * speed + i * 0.55;
      const x = bx + Math.cos(a) * (r + i * 26), y = by + Math.sin(a) * r * 0.36 - i * 14;
      if (x < cam.x - 60 || x > cam.x + 1340 || y < cam.y - 60 || y > cam.y + 780) continue;
      const flap = Math.sin(t * 7 + i * 2.1) * 7;
      ctx.beginPath();
      ctx.moveTo(x - 13, y - flap); ctx.quadraticCurveTo(x - 4, y + 3, x, y);
      ctx.quadraticCurveTo(x + 4, y + 3, x + 13, y - flap); ctx.stroke();
    }
  }
}
