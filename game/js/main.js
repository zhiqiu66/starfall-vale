// main.js — game loop, input, interactions, and the ?shot= scenes used
// to take the entry screenshots from the real running game.
"use strict";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);

const state = {
  player: makePlayer(), quest: makeQuestState(),
  keys: {}, t: 0, mapOpen: false, last: performance.now(),
};

function say(text, seconds = 4) {
  state.quest.message = text;
  state.quest.messageUntil = state.t + seconds;
}

function interact() {
  const p = state.player, q = state.quest;
  const target = questTarget(q);
  if (!target || Math.hypot(p.x - target.x, p.y - target.y) > 190) {
    say(target ? `Head for ${target.name} — follow the gold star.` : "Route complete. The vale is yours.");
    return;
  }
  const link = QUEST_CHAIN[q.step];
  if (!q.carrying) {
    q.carrying = true;
    say(`${link.say} (${link.item} collected)`, 5);
  } else {
    q.carrying = false; q.step += 1; q.coins += 40;
    if (q.step >= QUEST_CHAIN.length) {
      q.done = true;
      say("Route complete! +40 coins. Emberwick throws you a pie parade.", 7);
    } else {
      say(`Delivered! +40 coins. Next pickup: ${landmarkById[QUEST_CHAIN[q.step].from].name}.`, 5);
    }
  }
}

function toggleCart() {
  const p = state.player;
  if (p.riding) { p.riding = false; p.cart.x = p.x + 40; p.cart.y = p.y + 10; say("Parked the sky-cart."); }
  else if (Math.hypot(p.x - p.cart.x, p.y - p.cart.y) < 150) {
    p.riding = true; p.x = p.cart.x; p.y = p.cart.y;
    say("Sky-cart engaged. The vale just got smaller.", 3.5);
  } else say("Your sky-cart is parked elsewhere — check the road behind you.");
}

addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
  state.keys[k] = true;
  if (k === "e") interact();
  if (k === "f") toggleCart();
  if (k === "m") state.mapOpen = !state.mapOpen;
  if (k === " " && state.player.hop === 0) state.player.hopV = 560;
});
addEventListener("keyup", (e) => { state.keys[e.key.toLowerCase()] = false; });

function readKeys() {
  const k = state.keys;
  return {
    left: k.a || k.arrowleft, right: k.d || k.arrowright,
    up: k.w || k.arrowup, down: k.s || k.arrowdown,
    run: k.shift,
  };
}

function frame(now) {
  const dt = Math.min(0.05, (now - state.last) / 1000);
  state.last = now; state.t += dt;
  const p = state.player, q = state.quest;
  if (!state.mapOpen && !params.has("shot")) updatePlayer(p, readKeys(), dt);
  for (const s of q.shards) {
    if (!s.taken && Math.hypot(p.x - s.x, p.y - s.y) < 60) {
      s.taken = true; q.coins += 15;
      say("Star shard found! +15 coins. The fallen star remembers you.", 3.5);
    }
  }
  const cam = {
    x: Math.max(0, Math.min(WORLD.w - 1280, p.x - 640)),
    y: Math.max(0, Math.min(WORLD.h - 720, p.y - 400)),
  };
  ctx.save(); ctx.translate(-cam.x, -cam.y);
  drawWorld(ctx, cam, state.t);
  drawLife(ctx, cam, state.t);
  for (const s of q.shards) {
    if (s.taken) continue;
    const bob = Math.sin(state.t * 2.4 + s.x) * 7;
    ctx.fillStyle = "rgba(255,233,163,.35)";
    ctx.beginPath(); ctx.arc(s.x, s.y - 34 + bob, 30, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffe9a3"; star(ctx, s.x, s.y - 34 + bob, 17);
  }
  const target = questTarget(q);
  if (target) {
    const bob = Math.sin(state.t * 3) * 9;
    ctx.fillStyle = "#f2c14e"; star(ctx, target.x, target.y - 190 + bob, 24);
    ctx.strokeStyle = "rgba(242,193,78,.55)"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(target.x, target.y + 14, 66, 18, 0, 0, 7); ctx.stroke();
  }
  drawCourier(ctx, p, state.t);
  ctx.restore();
  // gentle golden-hour vignette
  const v = ctx.createRadialGradient(640, 360, 420, 640, 360, 820);
  v.addColorStop(0, "rgba(255,190,90,0)"); v.addColorStop(1, "rgba(60,30,80,.28)");
  ctx.fillStyle = v; ctx.fillRect(0, 0, 1280, 720);
  drawHud(ctx, state);
  requestAnimationFrame(frame);
}

// Screenshot scenes: ?shot=start|map|vehicle|quest freezes a composed view.
function applyShot() {
  const shot = params.get("shot");
  if (!shot) return;
  const p = state.player, q = state.quest;
  state.t = 12.5;
  if (shot === "start") {
    p.x = 1150; p.y = 2200; p.cart.x = 1078; p.cart.y = 2152; q.carrying = true;
    say("Deliver a sack of ember-wheat flour to Barleywind Mill.", 999);
  } else if (shot === "map") {
    p.x = 1900; p.y = 1500; q.carrying = true; q.coins = 80;
    state.mapOpen = true;
  } else if (shot === "vehicle") {
    p.x = 3470; p.y = 685; p.riding = true; p.cartAngle = -0.45; p.dir = 1;
    q.step = 2; q.carrying = true; q.coins = 120;
    say("Sky-cart engaged. Gullspire Lighthouse ahead.", 999);
  } else if (shot === "quest") {
    p.x = 2980; p.y = 2420; q.step = 4; q.carrying = true; q.coins = 200;
    say("Thornkeep Castle: deliver the sealed letter (E).", 999);
  }
  q.shards[0].taken = q.shards[6].taken = true;
}

applyShot();
requestAnimationFrame(frame);
