/* enemies.js — bestiary. moves cycle in order; intent is always telegraphed.
   kind: attack | attackMulti | defend | buff | debuff | poison
   art: shape + palette keys consumed by the SVG creature painter. */
'use strict';

const ENEMY_TYPES = {
  waxling: { name:'Waxling', hp:[26,32], art:{shape:'blob',body:'#e8c97a',trim:'#b97b2a',eye:'#3a2408'},
    moves:[{kind:'attack',val:6},{kind:'defend',val:6},{kind:'attack',val:8}] },
  censerImp: { name:'Censer Imp', hp:[30,38], art:{shape:'imp',body:'#c45c3a',trim:'#7a2e1d',eye:'#ffe9b0'},
    moves:[{kind:'attack',val:7},{kind:'buff',val:2},{kind:'attackMulti',val:4,hits:2}] },
  bellBat: { name:'Bell Bat', hp:[22,28], art:{shape:'bat',body:'#5b4a8a',trim:'#2e2450',eye:'#ffd166'},
    moves:[{kind:'attackMulti',val:3,hits:3},{kind:'debuff',val:1},{kind:'attack',val:9}] },
  sootHound: { name:'Soot Hound', hp:[34,42], art:{shape:'hound',body:'#4a4038',trim:'#241a12',eye:'#ff9a3c'},
    moves:[{kind:'attack',val:10},{kind:'attack',val:7},{kind:'buff',val:2}] },
  venomAcolyte: { name:'Venom Acolyte', hp:[32,40], art:{shape:'hood',body:'#2f7a4d',trim:'#17402a',eye:'#b8ffd0'},
    moves:[{kind:'poison',val:3},{kind:'attack',val:6},{kind:'defend',val:9}] },
  glassWraith: { name:'Glass Wraith', hp:[36,44], art:{shape:'wraith',body:'#9adbe8',trim:'#2e6f8e',eye:'#123a4d'},
    moves:[{kind:'attack',val:11},{kind:'debuff',val:1},{kind:'attackMulti',val:5,hits:2}] },
  choirKnight: { name:'Choir Knight', hp:[48,58], art:{shape:'knight',body:'#8a93a8',trim:'#3a4055',eye:'#ffd166'},
    moves:[{kind:'defend',val:12},{kind:'attack',val:13},{kind:'attack',val:9},{kind:'buff',val:2}] },
  ashGolem: { name:'Ash Golem', hp:[62,74], art:{shape:'golem',body:'#7a6a58',trim:'#3a2f24',eye:'#ff9a3c'},
    moves:[{kind:'attack',val:15},{kind:'defend',val:14},{kind:'attack',val:11}] },
  // elites
  reliquaryWarden: { name:'Reliquary Warden', hp:[96,108], elite:true, art:{shape:'knight',body:'#c9973f',trim:'#6e4a12',eye:'#fff3c4'},
    moves:[{kind:'attack',val:14},{kind:'defend',val:16},{kind:'attackMulti',val:6,hits:3},{kind:'buff',val:3}] },
  motherOfMoths: { name:'Mother of Moths', hp:[88,100], elite:true, art:{shape:'bat',body:'#9b7bff',trim:'#4a2e7a',eye:'#ffe9b0'},
    moves:[{kind:'poison',val:4},{kind:'attackMulti',val:5,hits:3},{kind:'debuff',val:2},{kind:'attack',val:16}] },
  // boss
  hollowSaint: { name:'THE HOLLOW SAINT', hp:[168,168], boss:true, art:{shape:'saint',body:'#e8e0cc',trim:'#8a2b3a',eye:'#e5484d'},
    moves:[{kind:'attack',val:16},{kind:'buff',val:3},{kind:'attackMulti',val:7,hits:3},
           {kind:'defend',val:20},{kind:'poison',val:5},{kind:'attack',val:22}] },
};

const ENCOUNTERS = {
  early: [['waxling'], ['waxling','bellBat'], ['censerImp'], ['bellBat','bellBat'], ['sootHound']],
  mid: [['censerImp','waxling'], ['venomAcolyte','bellBat'], ['glassWraith'], ['sootHound','censerImp'], ['choirKnight']],
  late: [['ashGolem'], ['choirKnight','venomAcolyte'], ['glassWraith','glassWraith'], ['ashGolem','bellBat'], ['choirKnight','sootHound']],
  elite: [['reliquaryWarden'], ['motherOfMoths']],
  boss: [['hollowSaint']],
};

function encounterFor(nodeType, floor, rng) {
  if (nodeType === 'boss') return ENCOUNTERS.boss[0].slice();
  if (nodeType === 'elite') return ENCOUNTERS.elite[Math.floor(rng() * ENCOUNTERS.elite.length)].slice();
  const band = floor <= 3 ? 'early' : floor <= 7 ? 'mid' : 'late';
  const list = ENCOUNTERS[band];
  return list[Math.floor(rng() * list.length)].slice();
}

function spawnEnemy(typeId, rng) {
  const t = ENEMY_TYPES[typeId];
  const hp = t.hp[0] + Math.floor(rng() * (t.hp[1] - t.hp[0] + 1));
  return {
    typeId, name: t.name, art: t.art, boss: !!t.boss, elite: !!t.elite,
    hp, maxHp: hp, block: 0, strength: 0,
    poison: 0, vuln: 0, weak: 0,
    moves: t.moves, moveIdx: Math.floor(rng() * t.moves.length),
  };
}

const INTENT_META = {
  attack:      { icon:'⚔', word:'ATTACKS', cls:'' },
  attackMulti: { icon:'⚔', word:'ATTACKS', cls:'' },
  defend:      { icon:'⛨', word:'DEFENDS', cls:'defend' },
  buff:        { icon:'▲', word:'EMPOWERS', cls:'buff' },
  debuff:      { icon:'▼', word:'CURSES', cls:'buff' },
  poison:      { icon:'☣', word:'POISONS', cls:'buff' },
};

function intentOf(enemy) {
  const m = enemy.moves[enemy.moveIdx % enemy.moves.length];
  const meta = INTENT_META[m.kind];
  let amount = '';
  if (m.kind === 'attack') amount = String(Math.max(0, m.val + enemy.strength));
  else if (m.kind === 'attackMulti') amount = `${Math.max(0, m.val + enemy.strength)}×${m.hits}`;
  else amount = String(m.val);
  return { move: m, icon: meta.icon, word: meta.word, cls: meta.cls, amount };
}
