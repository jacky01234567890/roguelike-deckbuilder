/* main.js — HUD, screen router, deck overlay, floaters, keyboard,
   and deterministic ?shot= scenes used for the entry screenshots. */
'use strict';

function renderHud() {
  const relics = G.relics.map((id) => {
    const r = relicById(id);
    return `<span class="relic-chip" title="${r.name} — ${r.text}">${r.icon}</span>`;
  }).join('');
  document.getElementById('hud').innerHTML = `
    <span class="brand">✦ ASHEN RELIQUARY</span>
    <span class="stat">♥ <b>${Math.max(0, G.hp)}/${G.maxHp}</b></span>
    <span class="stat">⬢ <b>${G.gold}</b> Gold</span>
    <span class="stat">Floor <b>${G.currentNodeId ? G.floor + 1 : '—'}</b>/11</span>
    <span class="relic-strip">${relics}</span>
    <span class="spacer"></span>
    <button class="hud-btn" onclick="openDeckOverlay('view')">▦ Deck (${G.deck.length})</button>
    <button class="hud-btn" onclick="toggleMute()">${G.muted ? '♪ Off' : '♪ On'}</button>`;
}
function toggleMute() { G.muted = !G.muted; renderHud(); }

function render() {
  renderHud();
  const el = document.getElementById('screen');
  const views = {
    title: renderTitle, map: renderMap, combat: renderCombat,
    reward: renderReward, shop: renderShop, rest: renderRest,
    event: renderEvent, over: renderOver, victory: renderVictory,
  };
  el.innerHTML = (views[G.screen] || renderTitle)();
}

/* Deck overlay: view mode, or remove mode (click a card to thin the deck). */
let overlayDone = null;
function openDeckOverlay(mode, done) {
  overlayDone = done || null;
  const el = document.getElementById('overlay');
  const sorted = G.deck.slice().sort((a, b) => cardById(a.id).name.localeCompare(cardById(b.id).name));
  el.innerHTML = `<h2>${mode === 'remove' ? '✂ Choose a card to remove forever' : `▦ Your Deck — ${G.deck.length} cards`}</h2>
    <div class="deck-grid">${sorted.map((d) => cardHtml(cardById(d.id), {
      attrs: mode === 'remove' ? `onclick="removeFromDeck('${d.uid}')"` : '',
    })).join('')}</div>
    <p style="margin-top:18px"><button class="ghost-btn" onclick="closeDeckOverlay()">${mode === 'remove' ? 'Cancel' : 'Close'} (Esc)</button></p>`;
  el.classList.add('open');
}
function closeDeckOverlay() {
  document.getElementById('overlay').classList.remove('open');
  overlayDone = null;
}
function removeFromDeck(uid) {
  const at = G.deck.findIndex((d) => d.uid === uid);
  if (at < 0) return;
  const [gone] = G.deck.splice(at, 1);
  toast(`Removed ${cardById(gone.id).name}`);
  const done = overlayDone;
  closeDeckOverlay();
  if (done) done(); else render();
}

function floatText(unitKey, text, cls) {
  const anchor = document.getElementById('unit-' + unitKey);
  const layer = document.getElementById('floaters');
  if (!anchor || !layer) return;
  const app = document.getElementById('app').getBoundingClientRect();
  const r = anchor.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'floater ' + (cls || '');
  el.textContent = text;
  el.style.left = (r.left - app.left + r.width / 2 - 30 + (Math.random() * 36 - 18)) + 'px';
  el.style.top = (r.top - app.top + 30) + 'px';
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1100);
}
function shakeUnit(unitKey) {
  const el = document.getElementById('unit-' + unitKey);
  if (!el) return;
  el.classList.remove('hit');
  void el.offsetWidth;
  el.classList.add('hit');
}
let toastTimer = null;
function toast(text) {
  const el = document.getElementById('toast');
  el.textContent = text;
  el.style.display = 'block';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.style.display = 'none'; }, 2200);
}

document.addEventListener('keydown', (ev) => {
  ensureAudio();
  if (ev.key === 'Escape') {
    closeDeckOverlay();
    if (G.combat) { G.combat.selectedUid = null; render(); }
    return;
  }
  if (G.screen !== 'combat' || !G.combat) return;
  if (ev.key >= '1' && ev.key <= '9') {
    const h = G.combat.hand[Number(ev.key) - 1];
    if (h) clickCard(h.uid);
  } else if (ev.key === 'e' || ev.key === 'E' || ev.key === ' ') {
    ev.preventDefault();
    endTurn();
  }
});
document.addEventListener('pointerdown', ensureAudio, { once: true });

/* ---- staged scenes for screenshots: ?shot=cover|map|reward|boss ---- */
function stageShot(kind) {
  reseed(20261213);
  newRun();
  G.hp = 58; G.gold = 164;
  G.relics = ['brass-key', 'iron-candle', 'blood-vial', 'war-bell'];
  ['twin-sparks','plague-candle','iron-choir','battle-hymn','glass-dagger','sweeping-ash']
    .forEach(addCardToDeck);
  if (kind === 'map') {
    // Mid-climb: a few floors done, standing before an elite fork.
    for (let f = 0; f < 4; f++) G.map.floors[f][1].done = true;
    const here = G.map.floors[3][1];
    G.currentNodeId = here.id; G.floor = 3; G.stats.floorsClimbed = 4;
    G.screen = 'map';
  } else if (kind === 'reward') {
    G.currentNodeId = G.map.floors[6][1].id; G.floor = 6;
    G.reward = { gold: 87, cards: ['cathedral-fall', 'catalyst-vial', 'smoke-step'],
                 relic: 'venom-pearl', elite: true };
    G.screen = 'reward';
  } else if (kind === 'boss') {
    G.hp = 49; G.gold = 212;
    G.relics.push('ash-mantle', 'thorn-crown');
    G.currentNodeId = 'boss'; G.floor = 10;
    startCombat({ type: 'boss', floor: 10 });
    const c = G.combat;
    c.turn = 4; c.energy = 2; c.block = 11; c.strength = 2;
    c.enemies[0].hp = 121; c.enemies[0].poison = 6; c.enemies[0].vuln = 1;
    c.enemies[0].moveIdx = 2; // telegraphs 7x3
    c.hand = ['execution-psalm','aegis-of-dawn','flurry-of-wicks','deep-breath','venom-nick']
      .map((id) => ({ uid: nextUid(), id }));
    c.discardPile = [{ uid: nextUid(), id: 'ember-strike' }, { uid: nextUid(), id: 'ash-guard' },
                     { uid: nextUid(), id: 'twin-sparks' }, { uid: nextUid(), id: 'lantern-swing' }];
    c.exhaustPile = [{ uid: nextUid(), id: 'kindling' }, { uid: nextUid(), id: 'oil-flask' }];
    c.log = ['Played <b>Battle Hymn</b>.', 'The Hollow Saint empowers itself.', 'Poison ticks for 6.'];
  } else { // cover: rich mid-combat, three intents on show
    G.currentNodeId = G.map.floors[5][1].id; G.floor = 5;
    startCombat({ type: 'fight', floor: 5 });
    const c = G.combat;
    c.enemies = [spawnEnemy('choirKnight', rng), spawnEnemy('venomAcolyte', rng), spawnEnemy('bellBat', rng)];
    c.enemies[0].hp = 41; c.enemies[0].block = 12; c.enemies[0].moveIdx = 1; // attacks 13
    c.enemies[1].hp = 27; c.enemies[1].poison = 5; c.enemies[1].vuln = 2; c.enemies[1].moveIdx = 0; // poisons 3
    c.enemies[2].hp = 19; c.enemies[2].weak = 1; c.enemies[2].moveIdx = 0; // attacks 3x3
    c.turn = 3; c.energy = 2; c.block = 9; c.strength = 1;
    c.hand = ['twin-sparks','plague-candle','iron-choir','glass-dagger','kindling']
      .map((id) => ({ uid: nextUid(), id }));
    c.drawPile = c.drawPile.slice(0, 8);
    c.discardPile = [{ uid: nextUid(), id: 'ember-strike' }, { uid: nextUid(), id: 'ash-guard' },
                     { uid: nextUid(), id: 'lantern-swing' }];
    c.exhaustPile = [{ uid: nextUid(), id: 'oil-flask' }];
    c.log = ['Played <b>Sweeping Ash</b> — hit ALL enemies.', 'Venom Acolyte is Poisoned (5).', 'Choir Knight defends for 12.'];
  }
  render();
}

const shotKind = new URLSearchParams(location.search).get('shot');
if (shotKind) stageShot(shotKind);
else { G.deck = starterDeck(); render(); }
