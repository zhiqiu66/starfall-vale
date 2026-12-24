// render.js — painting the vale: layered terrain, roads that read as
// routes, landmark silhouettes on the horizon, and a HUD that always
// answers "where am I, where is the task, how do I get there?"
"use strict";

function drawWorld(ctx, cam, t) {
  const g = ctx.createLinearGradient(0, cam.y, 0, cam.y + 720);
  g.addColorStop(0, "#7fb069"); g.addColorStop(0.55, "#5d9c59"); g.addColorStop(1, "#47804e");
  ctx.fillStyle = g; ctx.fillRect(cam.x, cam.y, 1280, 720);
  // meadow patches
  ctx.fillStyle = "rgba(246,211,101,.16)";
  for (let i = 0; i < 26; i++) {
    const px = ((i * 613) % WORLD.w), py = ((i * 389) % WORLD.h);
    ctx.beginPath(); ctx.ellipse(px, py, 190, 90, i, 0, 7); ctx.fill();
  }
  // lake + river
  ctx.fillStyle = "#3e7cb1";
  ctx.beginPath(); ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.20)";
  ctx.beginPath(); ctx.ellipse(LAKE.x - 90, LAKE.y - 60, LAKE.rx * 0.55, LAKE.ry * 0.4, -0.3, 0, 7); ctx.fill();
  ctx.strokeStyle = "#4a90c4"; ctx.lineWidth = 46; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); RIVER.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke();
  // roads
  for (const [a, b] of ROADS) {
    const A = landmarkById[a], B = landmarkById[b];
    const mx = (A.x + B.x) / 2 + ((A.y - B.y) * 0.12), my = (A.y + B.y) / 2 + ((B.x - A.x) * 0.12);
    ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 34;
    ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.quadraticCurveTo(mx, my, B.x, B.y); ctx.stroke();
    ctx.strokeStyle = "#e3c98f"; ctx.lineWidth = 24;
    ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.quadraticCurveTo(mx, my, B.x, B.y); ctx.stroke();
  }
  // flowers, rocks
  for (const f of SCATTER.flowers) { ctx.fillStyle = f.c; ctx.fillRect(f.x, f.y, 5, 5); }
  for (const r of SCATTER.rocks) {
    ctx.fillStyle = "#8d99ae"; ctx.beginPath();
    ctx.ellipse(r.x, r.y, 16 * r.s, 11 * r.s, 0, 0, 7); ctx.fill();
  }
  // village houses
  const roofs = ["#b3543f", "#8a5a44", "#c96f4a", "#7d4a3a"];
  for (const h of SCATTER.houses) {
    ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(h.x - 34, h.y + 16, 76, 14);
    ctx.fillStyle = "#f0e2c8"; ctx.fillRect(h.x - 36, h.y - 18, 72, 44);
    ctx.fillStyle = roofs[h.hue];
    ctx.beginPath(); ctx.moveTo(h.x - 44, h.y - 18); ctx.lineTo(h.x, h.y - 56); ctx.lineTo(h.x + 44, h.y - 18); ctx.fill();
    ctx.fillStyle = "#5a4030"; ctx.fillRect(h.x - 8, h.y - 2, 16, 28);
    ctx.fillStyle = "#ffd97a"; ctx.fillRect(h.x - 26, h.y - 8, 12, 12); ctx.fillRect(h.x + 14, h.y - 8, 12, 12);
  }
  for (const l of LANDMARKS) drawLandmark(ctx, l, t);
  // trees sorted by depth so canopies overlap naturally
  const trees = SCATTER.trees.filter((tr) => tr.x > cam.x - 80 && tr.x < cam.x + 1360 && tr.y > cam.y - 120 && tr.y < cam.y + 800);
  trees.sort((a, b) => a.y - b.y);
  for (const tr of trees) drawTree(ctx, tr);
}

function drawTree(ctx, tr) {
  const s = tr.s;
  ctx.fillStyle = "rgba(0,0,0,.16)";
  ctx.beginPath(); ctx.ellipse(tr.x + 8, tr.y + 4, 26 * s, 9 * s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#6b4a2f"; ctx.fillRect(tr.x - 4 * s, tr.y - 26 * s, 8 * s, 28 * s);
  const greens = ["#2f6b3a", "#3a7d44", "#47804e"];
  ctx.fillStyle = greens[Math.floor(tr.tone * 3)];
  for (const [dx, dy, r] of [[0, -62, 34], [-24, -40, 24], [24, -40, 24]]) {
    ctx.beginPath(); ctx.arc(tr.x + dx * s, tr.y + dy * s, r * s, 0, 7); ctx.fill();
  }
  ctx.fillStyle = "rgba(255,255,255,.13)";
  ctx.beginPath(); ctx.arc(tr.x - 10 * s, tr.y - 74 * s, 15 * s, 0, 7); ctx.fill();
}

function drawLandmark(ctx, l, t) {
  ctx.save(); ctx.translate(l.x, l.y);
  ctx.fillStyle = "rgba(0,0,0,.18)";
  ctx.beginPath(); ctx.ellipse(10, 8, 78, 20, 0, 0, 7); ctx.fill();
  if (l.kind === "lighthouse") {
    ctx.fillStyle = "rgba(255,240,180,.28)";
    const a = t * 0.5;
    ctx.beginPath(); ctx.moveTo(0, -238);
    ctx.lineTo(Math.cos(a) * 460, -238 + Math.sin(a) * 120);
    ctx.lineTo(Math.cos(a + 0.22) * 460, -238 + Math.sin(a + 0.22) * 120); ctx.fill();
    for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? "#d64541" : "#f2f0e6"; ctx.fillRect(-26 + i * 2, -60 - i * 38, 52 - i * 4, 40); }
    ctx.fillStyle = "#2b2d42"; ctx.fillRect(-20, -262, 40, 26);
    ctx.fillStyle = "#ffe9a3"; ctx.beginPath(); ctx.arc(0, -249, 11, 0, 7); ctx.fill();
  } else if (l.kind === "castle") {
    ctx.fillStyle = "#9aa7c7"; ctx.fillRect(-95, -120, 190, 124);
    for (const dx of [-95, 62]) { ctx.fillRect(dx, -196, 38, 200); ctx.fillStyle = "#5b6b8c";
      ctx.beginPath(); ctx.moveTo(dx - 6, -196); ctx.lineTo(dx + 19, -248); ctx.lineTo(dx + 44, -196); ctx.fill(); ctx.fillStyle = "#9aa7c7"; }
    ctx.fillStyle = "#5b6b8c"; ctx.fillRect(-30, -168, 60, 52);
    ctx.beginPath(); ctx.moveTo(-38, -168); ctx.lineTo(0, -224); ctx.lineTo(38, -168); ctx.fill();
    ctx.fillStyle = "#d64541"; ctx.beginPath(); ctx.moveTo(0, -224); ctx.lineTo(34, -212); ctx.lineTo(0, -200); ctx.fill();
    ctx.fillStyle = "#2b2d42"; ctx.beginPath(); ctx.arc(0, 4, 26, Math.PI, 0); ctx.fillRect(-26, 4, 52, 6); ctx.fill();
    ctx.fillStyle = "#ffd97a"; for (const dx of [-66, -22, 22, 66]) ctx.fillRect(dx, -92, 13, 20);
  } else if (l.kind === "windmill") {
    ctx.fillStyle = "#e8dcc0"; ctx.beginPath();
    ctx.moveTo(-42, 4); ctx.lineTo(-26, -168); ctx.lineTo(26, -168); ctx.lineTo(42, 4); ctx.fill();
    ctx.fillStyle = "#8a5a44"; ctx.beginPath(); ctx.moveTo(-34, -168); ctx.lineTo(0, -206); ctx.lineTo(34, -168); ctx.fill();
    ctx.save(); ctx.translate(0, -158); ctx.rotate(t * 0.7);
    ctx.fillStyle = "#f6efdd";
    for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.fillRect(-7, -118, 26, 112); }
    ctx.restore();
    ctx.fillStyle = "#5a4030"; ctx.fillRect(-11, -34, 22, 38);
  } else if (l.kind === "mountain") {
    ctx.fillStyle = "#7d8aa5"; ctx.beginPath();
    ctx.moveTo(-260, 30); ctx.lineTo(-60, -300); ctx.lineTo(40, -190); ctx.lineTo(130, -330); ctx.lineTo(290, 30); ctx.fill();
    ctx.fillStyle = "#eef3fb";
    ctx.beginPath(); ctx.moveTo(-60, -300); ctx.lineTo(-96, -238); ctx.lineTo(-60, -252); ctx.lineTo(-30, -232); ctx.lineTo(-8, -252); ctx.fill();
    ctx.beginPath(); ctx.moveTo(130, -330); ctx.lineTo(92, -262); ctx.lineTo(130, -278); ctx.lineTo(162, -256); ctx.lineTo(188, -278); ctx.fill();
    ctx.fillStyle = "rgba(255,120,60,.85)"; ctx.beginPath(); ctx.arc(130, -322, 9 + Math.sin(t * 3) * 2, 0, 7); ctx.fill();
  } else if (l.kind === "shrine") {
    for (const dx of [-64, -22, 22, 64]) { ctx.fillStyle = "#cfc4e8"; ctx.fillRect(dx - 9, -120, 18, 124); }
    ctx.fillStyle = "#8f7cc4"; ctx.fillRect(-92, -146, 184, 26);
    ctx.beginPath(); ctx.moveTo(-104, -146); ctx.lineTo(0, -196); ctx.lineTo(104, -146); ctx.fill();
    const bob = Math.sin(t * 2) * 8;
    ctx.fillStyle = "#ffe9a3"; star(ctx, 0, -84 + bob, 26);
    ctx.fillStyle = "rgba(255,233,163,.30)"; ctx.beginPath(); ctx.arc(0, -84 + bob, 44, 0, 7); ctx.fill();
  } else if (l.kind === "port") {
    ctx.fillStyle = "#8a6a48"; ctx.fillRect(-110, -8, 220, 26);
    for (const dx of [-70, 30]) {
      ctx.fillStyle = "#6b4a2f"; ctx.beginPath();
      ctx.moveTo(dx - 52, -16); ctx.lineTo(dx + 56, -16); ctx.lineTo(dx + 34, 12); ctx.lineTo(dx - 30, 12); ctx.fill();
      ctx.strokeStyle = "#4a3524"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(dx, -16); ctx.lineTo(dx, -118); ctx.stroke();
      ctx.fillStyle = "#f6efdd"; ctx.beginPath();
      ctx.moveTo(dx + 4, -114); ctx.lineTo(dx + 4, -24); ctx.lineTo(dx + 48, -24); ctx.fill();
    }
    ctx.fillStyle = "#c96f4a"; ctx.fillRect(-24, -64, 52, 48);
    ctx.fillStyle = "#8a5a44"; ctx.beginPath(); ctx.moveTo(-32, -64); ctx.lineTo(2, -94); ctx.lineTo(36, -64); ctx.fill();
  } else if (l.kind === "grove") {
    ctx.fillStyle = "#5a4030"; ctx.fillRect(-14, -90, 28, 94);
    ctx.fillStyle = "#2f6b3a";
    for (const [dx, dy, r] of [[0, -170, 86], [-70, -116, 56], [70, -116, 56]]) {
      ctx.beginPath(); ctx.arc(dx, dy, r, 0, 7); ctx.fill();
    }
    ctx.fillStyle = "#f2a7c3";
    for (let i = 0; i < 14; i++) { const a = i * 2.4; ctx.beginPath(); ctx.arc(Math.cos(a) * 66, -150 + Math.sin(a) * 44, 6, 0, 7); ctx.fill(); }
  } else if (l.kind === "village") {
    ctx.fillStyle = "#8a6a48"; ctx.fillRect(-6, -118, 12, 122);
    ctx.fillStyle = "#e8a04c"; ctx.beginPath(); ctx.moveTo(6, -118); ctx.lineTo(64, -104); ctx.lineTo(6, -90); ctx.fill();
    ctx.fillStyle = "#ffd97a"; ctx.beginPath(); ctx.arc(0, -128, 12, 0, 7); ctx.fill();
  }
  ctx.restore();
  // name plate
  ctx.font = "600 19px system-ui, sans-serif"; ctx.textAlign = "center";
  const w = ctx.measureText(l.name).width + 22;
  ctx.fillStyle = "rgba(16,24,43,.66)";
  roundRect(ctx, l.x - w / 2, l.y + 22, w, 28, 14); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.fillText(l.name, l.x, l.y + 42);
}

function star(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fill();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function drawCourier(ctx, p, t) {
  if (!p.riding) drawCart(ctx, p.cart.x, p.cart.y, -0.5, t);
  const bob = Math.abs(Math.sin(p.walkPhase)) * 5;
  ctx.save(); ctx.translate(p.x, p.y - p.hop);
  ctx.fillStyle = "rgba(0,0,0,.22)";
  ctx.beginPath(); ctx.ellipse(0, p.hop + 4, 24, 8, 0, 0, 7); ctx.fill();
  if (p.riding) {
    // dust trail + speed streaks sell the sky-cart's pace
    ctx.strokeStyle = "rgba(255,244,214,.65)"; ctx.lineWidth = 4; ctx.lineCap = "round";
    for (let i = 0; i < 4; i++) {
      const back = 54 + i * 30, sway = Math.sin(t * 9 + i * 1.9) * 7;
      ctx.beginPath();
      ctx.moveTo(-Math.cos(p.cartAngle) * back, 8 - Math.sin(p.cartAngle) * back + sway);
      ctx.lineTo(-Math.cos(p.cartAngle) * (back + 42), 8 - Math.sin(p.cartAngle) * (back + 42) + sway);
      ctx.stroke();
    }
    drawCart(ctx, 0, 2, p.cartAngle, t);
  }
  const lift = p.riding ? 7 : 0;
  ctx.translate(0, -lift - bob);
  ctx.scale(p.dir, 1);
  // legs
  ctx.strokeStyle = "#3a4a6b"; ctx.lineWidth = 9; ctx.lineCap = "round";
  const swing = p.riding ? 0 : Math.sin(p.walkPhase) * 13;
  if (p.riding) { // seated: knees bent over the cart's edge
    ctx.beginPath(); ctx.moveTo(-2, -24); ctx.lineTo(16, -16); ctx.lineTo(18, -2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, -24); ctx.lineTo(8, -13); ctx.lineTo(9, 0); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(swing, -2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(-swing, -2); ctx.stroke();
  }
  // cloak + body
  ctx.fillStyle = "#c0392b";
  ctx.beginPath(); ctx.moveTo(-16, -74); ctx.quadraticCurveTo(-30 - swing * 0.4, -34, -18, -14);
  ctx.lineTo(14, -14); ctx.quadraticCurveTo(20, -48, 14, -74); ctx.fill();
  ctx.fillStyle = "#2e6f8e"; ctx.fillRect(-13, -76, 26, 34);
  ctx.fillStyle = "#f2c14e"; ctx.fillRect(-13, -48, 26, 7);
  // parcel on the back
  ctx.fillStyle = "#c9a86a"; ctx.fillRect(-26, -82, 22, 24);
  ctx.strokeStyle = "#8a6a48"; ctx.lineWidth = 3; ctx.strokeRect(-26, -82, 22, 24);
  ctx.beginPath(); ctx.moveTo(-26, -70); ctx.lineTo(-4, -70); ctx.stroke();
  // head + hat
  ctx.fillStyle = "#f2c9a0"; ctx.beginPath(); ctx.arc(2, -90, 14, 0, 7); ctx.fill();
  ctx.fillStyle = "#2e6f8e"; ctx.beginPath(); ctx.arc(2, -96, 15, Math.PI, 0); ctx.fill();
  ctx.fillRect(-16, -98, 36, 6);
  ctx.fillStyle = "#f2c14e"; star(ctx, 2, -108, 7);
  ctx.restore();
}

function drawCart(ctx, x, y, angle, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  ctx.fillStyle = "rgba(0,0,0,.20)";
  ctx.beginPath(); ctx.ellipse(0, 16, 52, 13, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#7a4a2b"; roundRect(ctx, -48, -20, 96, 40, 14); ctx.fill();
  ctx.fillStyle = "#9c6238"; roundRect(ctx, -48, -20, 96, 16, 12); ctx.fill();
  ctx.fillStyle = "#c9a86a"; ctx.fillRect(-40, -14, 30, 24);
  ctx.strokeStyle = "#8a6a48"; ctx.lineWidth = 3; ctx.strokeRect(-40, -14, 30, 24);
  for (const dx of [-30, 30]) {
    ctx.fillStyle = "#2b2d42"; ctx.beginPath(); ctx.arc(dx, 22, 13, 0, 7); ctx.fill();
    ctx.fillStyle = "#f2c14e"; ctx.beginPath(); ctx.arc(dx, 22, 5, 0, 7); ctx.fill();
  }
  ctx.fillStyle = "#5fb8c9"; ctx.beginPath(); ctx.arc(52, 0, 9 + Math.sin(t * 6) * 2, 0, 7); ctx.fill();
  ctx.restore();
}

function drawHud(ctx, state) {
  const { player: p, quest: q, t } = state;
  // quest tracker
  ctx.fillStyle = "rgba(16,24,43,.78)"; roundRect(ctx, 22, 20, 470, 96, 16); ctx.fill();
  ctx.strokeStyle = "rgba(242,193,78,.8)"; ctx.lineWidth = 2; roundRect(ctx, 22, 20, 470, 96, 16); ctx.stroke();
  ctx.textAlign = "left"; ctx.fillStyle = "#f2c14e";
  ctx.font = "700 17px system-ui, sans-serif";
  ctx.fillText(`QUEST ${Math.min(q.step + 1, QUEST_CHAIN.length)}/${QUEST_CHAIN.length} · THE VALE COURIER`, 42, 50);
  ctx.fillStyle = "#fff"; ctx.font = "600 19px system-ui, sans-serif";
  wrapText(ctx, questTitle(q), 42, 80, 432, 23);
  // coins + shards
  const got = q.shards.filter((s) => s.taken).length;
  ctx.font = "700 19px system-ui, sans-serif";
  const purse = `◉ ${q.coins} coins    ★ ${got}/10 shards`;
  ctx.fillStyle = "rgba(16,24,43,.78)";
  roundRect(ctx, 22, 128, ctx.measureText(purse).width + 40, 42, 14); ctx.fill();
  ctx.fillStyle = "#ffd97a"; ctx.fillText(purse, 42, 156);
  // compass ribbon
  const target = questTarget(q);
  if (target) {
    const ang = Math.atan2(target.y - p.y, target.x - p.x);
    const dist = Math.round(Math.hypot(target.x - p.x, target.y - p.y) / 10);
    ctx.fillStyle = "rgba(16,24,43,.78)"; roundRect(ctx, 520, 20, 240, 46, 23); ctx.fill();
    ctx.save(); ctx.translate(562, 43); ctx.rotate(ang);
    ctx.fillStyle = "#f2c14e"; ctx.beginPath();
    ctx.moveTo(16, 0); ctx.lineTo(-8, -9); ctx.lineTo(-3, 0); ctx.lineTo(-8, 9); ctx.fill(); ctx.restore();
    ctx.fillStyle = "#fff"; ctx.font = "600 18px system-ui, sans-serif";
    ctx.fillText(`${target.name.split(" ")[0]} · ${dist}m`, 590, 50);
  }
  drawMinimap(ctx, state);
  if (t < q.messageUntil) {
    ctx.font = "600 20px system-ui, sans-serif"; ctx.textAlign = "center";
    const w = Math.min(900, ctx.measureText(q.message).width + 48);
    ctx.fillStyle = "rgba(16,24,43,.85)"; roundRect(ctx, 640 - w / 2, 622, w, 48, 16); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.fillText(q.message, 640, 653);
  }
  if (state.mapOpen) drawBigMap(ctx, state);
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(" "); let line = "", yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW && line) { ctx.fillText(line, x, yy); line = ""; yy += lh; }
    line += w + " ";
  }
  ctx.fillText(line.trim(), x, yy);
}

function drawMinimap(ctx, state) {
  const { player: p, quest: q } = state;
  const mx = 1032, my = 20, mw = 226, mh = 162;
  ctx.fillStyle = "rgba(24,42,34,.88)"; roundRect(ctx, mx, my, mw, mh, 16); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 2; roundRect(ctx, mx, my, mw, mh, 16); ctx.stroke();
  const sx = (x) => mx + 10 + (x / WORLD.w) * (mw - 20);
  const sy = (y) => my + 10 + (y / WORLD.h) * (mh - 20);
  ctx.fillStyle = "#3e7cb1";
  ctx.beginPath(); ctx.ellipse(sx(LAKE.x), sy(LAKE.y), LAKE.rx / WORLD.w * mw, LAKE.ry / WORLD.h * mh, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(227,201,143,.75)"; ctx.lineWidth = 2;
  for (const [a, b] of ROADS) {
    ctx.beginPath(); ctx.moveTo(sx(landmarkById[a].x), sy(landmarkById[a].y));
    ctx.lineTo(sx(landmarkById[b].x), sy(landmarkById[b].y)); ctx.stroke();
  }
  for (const l of LANDMARKS) {
    ctx.fillStyle = l.color; ctx.beginPath(); ctx.arc(sx(l.x), sy(l.y), 4.5, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,.5)"; ctx.lineWidth = 1; ctx.stroke();
  }
  const target = questTarget(q);
  if (target) { ctx.fillStyle = "#f2c14e"; star(ctx, sx(target.x), sy(target.y), 9); }
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(sx(p.x), sy(p.y), 5, 0, 7); ctx.fill();
  ctx.strokeStyle = "#c0392b"; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = "#fff"; ctx.font = "700 13px system-ui, sans-serif"; ctx.textAlign = "left";
  ctx.fillText("STARFALL VALE", mx + 14, my + mh - 10);
}

function drawBigMap(ctx, state) {
  const { player: p, quest: q } = state;
  ctx.fillStyle = "rgba(10,16,30,.82)"; ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = "#20362a"; roundRect(ctx, 140, 60, 1000, 600, 24); ctx.fill();
  ctx.strokeStyle = "#f2c14e"; ctx.lineWidth = 3; roundRect(ctx, 140, 60, 1000, 600, 24); ctx.stroke();
  const sx = (x) => 180 + (x / WORLD.w) * 920;
  const sy = (y) => 100 + (y / WORLD.h) * 520;
  // forest wash + river so the map reads as terrain, not a diagram
  ctx.fillStyle = "rgba(78,154,95,.5)";
  for (const tr of SCATTER.trees) {
    ctx.beginPath(); ctx.arc(sx(tr.x), sy(tr.y), 5, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = "#4a90c4"; ctx.lineWidth = 9; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); RIVER.forEach((pt, i) => i ? ctx.lineTo(sx(pt.x), sy(pt.y)) : ctx.moveTo(sx(pt.x), sy(pt.y))); ctx.stroke();
  ctx.fillStyle = "#3e7cb1";
  ctx.beginPath(); ctx.ellipse(sx(LAKE.x), sy(LAKE.y), LAKE.rx / WORLD.w * 920, LAKE.ry / WORLD.h * 520, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.font = "italic 600 16px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillText("Mirror Lake", sx(LAKE.x), sy(LAKE.y) + 5);
  ctx.strokeStyle = "#e3c98f"; ctx.lineWidth = 5; ctx.lineCap = "round";
  for (const [a, b] of ROADS) {
    ctx.beginPath(); ctx.moveTo(sx(landmarkById[a].x), sy(landmarkById[a].y));
    ctx.lineTo(sx(landmarkById[b].x), sy(landmarkById[b].y)); ctx.stroke();
  }
  ctx.textAlign = "center";
  for (const l of LANDMARKS) {
    ctx.fillStyle = l.color; ctx.beginPath(); ctx.arc(sx(l.x), sy(l.y), 11, 0, 7); ctx.fill();
    ctx.strokeStyle = "#10182b"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "600 17px system-ui, sans-serif";
    ctx.fillText(l.name, sx(l.x), sy(l.y) - 20);
  }
  const target = questTarget(q);
  if (target) { ctx.fillStyle = "#f2c14e"; star(ctx, sx(target.x), sy(target.y), 17); }
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(sx(p.x), sy(p.y), 9, 0, 7); ctx.fill();
  ctx.strokeStyle = "#c0392b"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#f2c14e"; ctx.font = "800 30px system-ui, sans-serif";
  ctx.fillText("MAP OF STARFALL VALE", 640, 96);
  // compass rose + legend
  ctx.save(); ctx.translate(1058, 142);
  ctx.fillStyle = "#f2c14e"; star(ctx, 0, 0, 26);
  ctx.fillStyle = "#fff"; ctx.font = "800 16px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillText("N", 0, -36); ctx.restore();
  ctx.textAlign = "left"; ctx.font = "600 15px system-ui, sans-serif"; ctx.fillStyle = "#e8e2cf";
  ctx.fillText("★  delivery target      ●  you      —  courier roads", 196, 614);
  ctx.fillStyle = "#fff"; ctx.font = "600 18px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillText(questTitle(q) + "   ·   M to close", 700, 640);
}
