/* relics.js — passive treasures. combat.js / state.js read G.relics for hooks. */
'use strict';

const RELIC_POOL = [
  { id:'brass-key',   icon:'⚷', name:'Brass Key',      text:'Gain 1 extra Energy on the first turn of each combat.' },
  { id:'iron-candle', icon:'♨', name:'Iron Candle',    text:'Start each combat with 8 Block.' },
  { id:'moth-wing',   icon:'❦', name:'Moth Wing',      text:'Draw 1 extra card on the first turn of each combat.' },
  { id:'blood-vial',  icon:'✚', name:'Blood Vial',     text:'Heal 4 HP after every combat.' },
  { id:'war-bell',    icon:'◉', name:'War Bell',       text:'Start each combat with 1 Strength.' },
  { id:'golden-tooth',icon:'◆', name:'Golden Tooth',   text:'Enemies drop 40% more Gold.' },
  { id:'thorn-crown', icon:'♛', name:'Thorn Crown',    text:'Attackers take 3 damage when they hit you.' },
  { id:'venom-pearl', icon:'☣', name:'Venom Pearl',    text:'Your Poison is applied +1 stronger.' },
  { id:'stone-heart', icon:'♥', name:'Stone Heart',    text:'+12 Max HP, and heal 12 now.' },
  { id:'ash-mantle',  icon:'☾', name:'Ash Mantle',     text:'Block no longer expires at the start of your turn.' },
  { id:'coin-purse',  icon:'⬢', name:'Coin Purse',     text:'Gain 90 Gold right now.' },
  { id:'saints-finger',icon:'✦',name:'Saint’s Finger', text:'Start each combat by applying 2 Vulnerable to ALL enemies.' },
];

const relicById = (id) => RELIC_POOL.find((r) => r.id === id);
const hasRelic = (id) => G.relics.includes(id);

function rollRelic(rng) {
  const fresh = RELIC_POOL.filter((r) => !G.relics.includes(r.id));
  if (!fresh.length) return null;
  return fresh[Math.floor(rng() * fresh.length)].id;
}

function gainRelic(id) {
  if (!id || G.relics.includes(id)) return;
  G.relics.push(id);
  if (id === 'stone-heart') { G.maxHp += 12; healPlayer(12); }
  if (id === 'coin-purse') G.gold += 90;
}
