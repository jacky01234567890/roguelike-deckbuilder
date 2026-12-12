/* state.js — the single run state G, seeded RNG, and run bookkeeping. */
'use strict';

let seedState = (Date.now() % 2147483647) || 12345;
function rng() {
  seedState = (seedState * 48271) % 2147483647;
  return seedState / 2147483647;
}
function reseed(n) { seedState = n % 2147483647 || 12345; }
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
let uidCounter = 100;
const nextUid = () => 'u' + (uidCounter++);

const G = {
  screen: 'title',        // title | map | combat | reward | shop | rest | event | over | victory
  hp: 72, maxHp: 72, gold: 99,
  deck: [], relics: [],
  map: null, currentNodeId: null, floor: 0,
  combat: null, reward: null, shop: null, event: null,
  stats: { kills: 0, cardsPlayed: 0, goldEarned: 0, floorsClimbed: 0 },
  muted: false,
};

function newRun() {
  G.hp = 72; G.maxHp = 72; G.gold = 99;
  G.deck = starterDeck();
  G.relics = [];
  G.map = generateMap(rng);
  G.currentNodeId = null; G.floor = 0;
  G.combat = null; G.reward = null; G.shop = null; G.event = null;
  G.stats = { kills: 0, cardsPlayed: 0, goldEarned: 0, floorsClimbed: 0 };
  G.screen = 'map';
}

function healPlayer(n) {
  G.hp = Math.min(G.maxHp, G.hp + n);
}
function addGold(n) {
  G.gold += n;
  if (n > 0) G.stats.goldEarned += n;
}
function addCardToDeck(cardId) {
  G.deck.push({ uid: nextUid(), id: cardId });
}
