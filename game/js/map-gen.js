/* map-gen.js — a branching climb: 10 floors of rooms, then the boss.
   Every node links to 1–2 nodes on the floor above; routes genuinely fork
   between safe rests/shops and greedy elites. */
'use strict';

const NODE_META = {
  fight: { icon:'⚔', label:'FIGHT' },
  elite: { icon:'♛', label:'ELITE' },
  rest:  { icon:'♨', label:'REST' },
  shop:  { icon:'⬢', label:'SHOP' },
  event: { icon:'?', label:'EVENT' },
  boss:  { icon:'☠', label:'BOSS' },
  start: { icon:'✦', label:'START' },
};

const MAP_FLOORS = 10;

function generateMap(rng) {
  const floors = [];
  for (let f = 0; f < MAP_FLOORS; f++) {
    const count = f === 0 ? 3 : 3 + (rng() < 0.45 ? 1 : 0);
    const nodes = [];
    for (let i = 0; i < count; i++) {
      nodes.push({
        id: `f${f}n${i}`, floor: f, idx: i,
        x: (i + 1) / (count + 1) + (rng() - 0.5) * 0.05,
        type: roomTypeFor(f, rng), next: [], done: false,
      });
    }
    floors.push(nodes);
  }
  // Guarantee the interesting rooms exist on a run.
  forceType(floors, 4, 'elite', rng);
  forceType(floors, 7, 'elite', rng);
  forceType(floors, 5, 'shop', rng);
  forceType(floors, 8, 'rest', rng);
  forceType(floors, 9, 'rest', rng);
  // Wire edges upward: nearest neighbour, plus a fork half the time.
  for (let f = 0; f < MAP_FLOORS - 1; f++) {
    for (const node of floors[f]) {
      const above = floors[f + 1].slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(above[0].id);
      if (above[1] && rng() < 0.55) node.next.push(above[1].id);
    }
    // No orphan rooms: anything unreachable gets an edge from its nearest below.
    for (const up of floors[f + 1]) {
      if (!floors[f].some((n) => n.next.includes(up.id))) {
        const below = floors[f].slice().sort((a, b) => Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
        below.next.push(up.id);
      }
    }
  }
  const boss = { id:'boss', floor: MAP_FLOORS, idx: 0, x: 0.5, type:'boss', next: [], done: false };
  for (const node of floors[MAP_FLOORS - 1]) node.next = ['boss'];
  return { floors, boss };
}

function roomTypeFor(floor, rng) {
  if (floor === 0) return 'fight';
  const r = rng();
  if (floor >= 3 && r < 0.13) return 'elite';
  if (r < 0.27) return 'event';
  if (r < 0.40) return 'rest';
  if (r < 0.50) return 'shop';
  return 'fight';
}

function forceType(floors, floor, type, rng) {
  const row = floors[floor];
  if (row.some((n) => n.type === type)) return;
  row[Math.floor(rng() * row.length)].type = type;
}

function allNodes(map) {
  return [...map.floors.flat(), map.boss];
}
function nodeById(map, id) {
  return allNodes(map).find((n) => n.id === id);
}
/* Rooms the player may enter now: floor 0 at the start, else edges from here. */
function reachableIds() {
  if (!G.currentNodeId) return G.map.floors[0].map((n) => n.id);
  const here = nodeById(G.map, G.currentNodeId);
  return here ? here.next : [];
}
