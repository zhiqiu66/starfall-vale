// quests.js — the courier route: a chain of deliveries that walks the
// player across the whole vale, landmark to landmark, with a star-shard
// collecting side goal for explorers who leave the road.
"use strict";

const QUEST_CHAIN = [
  { from: "village", to: "windmill", item: "a sack of ember-wheat flour",
    say: "Miller Bram is waiting on this flour before the ovens cool." },
  { from: "windmill", to: "shrine", item: "a vial of first-press barley oil",
    say: "The shrine lamps burn barley oil, and tonight they are dark." },
  { from: "shrine", to: "lighthouse", item: "a polished star-lens",
    say: "Gullspire's light must sweep the bay before the fog rolls in." },
  { from: "lighthouse", to: "port", item: "the harbourmaster's tide charts",
    say: "Saltmarsh boats sail on these charts at dawn." },
  { from: "port", to: "castle", item: "a sealed letter with a thorn crest",
    say: "Thornkeep pays well and asks no questions. Neither should you." },
  { from: "castle", to: "grove", item: "a cutting from the castle rose",
    say: "The grove keeper collects impossible plants. This one qualifies." },
  { from: "grove", to: "village", item: "a basket of whisperwood honey",
    say: "Home again. Emberwick's innkeeper has a pie with your name on it." },
];

const SHARD_SPOTS = [
  [650, 420], [2250, 380], [3750, 480], [2650, 760], [1350, 2280],
  [3100, 2180], [900, 1930], [1750, 1080], [3400, 1330], [2050, 1750],
];

function makeQuestState() {
  return {
    step: 0, carrying: false, done: false, coins: 0,
    shards: SHARD_SPOTS.map(([x, y]) => ({ x, y, taken: false })),
    message: "Talk to the courier post in Emberwick Village (E).",
    messageUntil: 0,
  };
}

function questTarget(q) {
  if (q.done) return null;
  const link = QUEST_CHAIN[q.step];
  return landmarkById[q.carrying ? link.to : link.from];
}

function questTitle(q) {
  if (q.done) return "The Vale Courier — route complete!";
  const link = QUEST_CHAIN[q.step];
  return q.carrying
    ? `Deliver ${link.item} to ${landmarkById[link.to].name}`
    : `Pick up ${link.item} at ${landmarkById[link.from].name}`;
}
