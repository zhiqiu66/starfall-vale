// player.js — the courier and the sky-cart: weighted movement, a hop,
// and a vehicle that turns a long road into a short one.
"use strict";

function makePlayer() {
  return {
    x: 900, y: 2240, vx: 0, vy: 0, dir: 1, walkPhase: 0,
    hop: 0, hopV: 0, riding: false, cartAngle: -Math.PI / 2,
    cart: { x: 1010, y: 2265 },
  };
}

function updatePlayer(p, keys, dt) {
  const ax = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  const ay = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
  const len = Math.hypot(ax, ay) || 1;
  const speed = p.riding ? 620 : keys.run ? 330 : 215;
  const accel = p.riding ? 2.2 : 9;
  p.vx += ((ax / len) * speed * (ax || ay ? 1 : 0) - p.vx) * Math.min(1, accel * dt);
  p.vy += ((ay / len) * speed * (ax || ay ? 1 : 0) - p.vy) * Math.min(1, accel * dt);
  p.x = Math.max(40, Math.min(WORLD.w - 40, p.x + p.vx * dt));
  p.y = Math.max(40, Math.min(WORLD.h - 40, p.y + p.vy * dt));
  const moving = Math.hypot(p.vx, p.vy);
  if (moving > 12) {
    p.walkPhase += dt * moving * 0.045;
    if (Math.abs(p.vx) > 8) p.dir = p.vx > 0 ? 1 : -1;
    if (p.riding) p.cartAngle = Math.atan2(p.vy, p.vx);
  }
  if (p.hop > 0 || p.hopV !== 0) {
    p.hop += p.hopV * dt; p.hopV -= 1500 * dt;
    if (p.hop <= 0) { p.hop = 0; p.hopV = 0; }
  }
  if (!p.riding) { /* cart stays parked where it was left */ }
  else { p.cart.x = p.x; p.cart.y = p.y; }
}
