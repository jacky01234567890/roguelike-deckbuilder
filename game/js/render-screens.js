/* render-screens.js — title, card reward, shop, rest, events, endings.
   Shop/rest/event are where the deck gets thinned and tuned between fights. */
'use strict';

function renderTitle() {
  const showcase = ['cathedral-fall', 'venom-cathedral', 'aegis-of-dawn'].map((id) => cardHtml(cardById(id), {})).join('');
  return `<div class="title-wrap">
    <div class="title-kicker">A ROGUELIKE DECKBUILDER · ONE CLIMB · NO SECOND CHANCES</div>
    <h1 class="game-title">ASHEN<br><span>RELIQUARY</span></h1>
    <p class="title-sub">You are the Lantern Keeper. Draft a deck of ember, venom and prayer,
      read every enemy’s intent, thin your deck at shops and shrines — and face the Hollow Saint at the top.</p>
    <div class="title-cards">${showcase}</div>
    <div>
      <button class="big-btn" onclick="startRunClicked()">✦ Begin the Climb</button>
    </div>
    <div class="howto">
      <span><b>Click</b> a card, then a target</span>
      <span><b>1–9</b> play from hand</span>
      <span><b>E</b> end turn</span>
      <span><b>Intents</b> never lie</span>
    </div>
  </div>`;
}
function startRunClicked() { ensureAudio(); sfx.relic(); newRun(); render(); }

function renderReward() {
  const r = G.reward;
  const relic = r.relic ? relicById(r.relic) : null;
  const cards = r.cards.map((id) =>
    cardHtml(cardById(id), { attrs: `onclick="takeRewardCard('${id}')"` })).join('');
  return `<div class="center-wrap">
    <h2>${r.elite ? '♛ Elite Vanquished!' : '✦ Victory!'}</h2>
    <div class="loot-row">
      <div class="loot-chip">⬢ Looted <b>${r.gold} Gold</b></div>
      ${relic ? `<div class="loot-chip">${relic.icon} Relic: <b>${relic.name}</b> — ${relic.text}</div>` : ''}
      <div class="loot-chip">♥ HP <b>${G.hp}/${G.maxHp}</b> · Deck <b>${G.deck.length}</b> cards</div>
    </div>
    <p class="sub">Choose <b>one card</b> to add to your deck — or skip to keep it lean.</p>
    <div class="choice-row">${cards}</div>
    <button class="ghost-btn" onclick="skipReward()">Skip — keep the deck lean ➤</button>
  </div>`;
}
function claimRewardRelic() {
  if (G.reward && G.reward.relic) { gainRelic(G.reward.relic); sfx.relic(); }
}
function takeRewardCard(id) {
  ensureAudio(); claimRewardRelic();
  addCardToDeck(id); sfx.play();
  toast(`Added ${cardById(id).name} to your deck`);
  backToMap();
}
function skipReward() { ensureAudio(); claimRewardRelic(); backToMap(); }

/* ---------------- shop ---------------- */
const CARD_PRICES = { common: 48, uncommon: 78, rare: 128 };
function openShop() {
  G.shop = {
    cards: rollCardIds(4, rng, 0.05).map((id) => ({ id, price: CARD_PRICES[cardById(id).rarity], sold: false })),
    relic: rollRelic(rng), relicPrice: 150, relicSold: false,
    removePrice: 75, removed: false,
    healPrice: 40, healed: false,
  };
  G.screen = 'shop';
}
function renderShop() {
  const s = G.shop;
  const items = s.cards.map((item, i) => {
    const card = cardById(item.id);
    const cant = G.gold < item.price;
    return `<div class="shop-item">
      ${cardHtml(card, { cls: item.sold ? ' unplayable' : '', attrs: item.sold ? '' : `onclick="buyCard(${i})"` })}
      <div class="price ${cant && !item.sold ? 'cant' : ''}">${item.sold ? 'SOLD' : `⬢ ${item.price} Gold`}</div>
    </div>`;
  }).join('');
  const relic = s.relic ? relicById(s.relic) : null;
  return `<div class="center-wrap" style="justify-content:flex-start;padding-top:16px;gap:12px">
    <h2 style="font-size:38px">⬢ The Gilded Stall</h2>
    <p class="sub">You carry <b style="color:var(--gold)">${G.gold} Gold</b> · Deck ${G.deck.length} cards · HP ${G.hp}/${G.maxHp}. Click a card to buy it.</p>
    <div class="shop-grid">${items}</div>
    <div class="shop-services">
      ${relic ? `<button class="service" ${s.relicSold ? 'disabled' : ''} onclick="buyRelic()">
        <b>${relic.icon} ${relic.name}</b><br>${relic.text}<br><span class="price">${s.relicSold ? 'SOLD' : `⬢ ${s.relicPrice} Gold`}</span></button>` : ''}
      <button class="service" ${s.removed ? 'disabled' : ''} onclick="buyRemove()">
        <b>✂ Thin the Deck</b><br>Remove one card forever — smaller decks draw their best cards more often.<br>
        <span class="price">${s.removed ? 'DONE' : `⬢ ${s.removePrice} Gold`}</span></button>
      <button class="service" ${s.healed ? 'disabled' : ''} onclick="buyHeal()">
        <b>✚ Warm Broth</b><br>Heal 18 HP.<br><span class="price">${s.healed ? 'DONE' : `⬢ ${s.healPrice} Gold`}</span></button>
    </div>
    <button class="big-btn" style="font-size:20px;padding:10px 34px" onclick="backToMap()">Leave the Stall ➤</button>
  </div>`;
}
function buyCard(i) {
  ensureAudio();
  const item = G.shop.cards[i];
  if (item.sold || G.gold < item.price) { toast('Not enough Gold'); return; }
  G.gold -= item.price; item.sold = true;
  addCardToDeck(item.id); sfx.gold(); render();
}
function buyRelic() {
  ensureAudio();
  const s = G.shop;
  if (s.relicSold || !s.relic || G.gold < s.relicPrice) { toast('Not enough Gold'); return; }
  G.gold -= s.relicPrice; s.relicSold = true;
  gainRelic(s.relic); sfx.relic(); render();
}
function buyHeal() {
  ensureAudio();
  const s = G.shop;
  if (s.healed || G.gold < s.healPrice) { toast('Not enough Gold'); return; }
  G.gold -= s.healPrice; s.healed = true; healPlayer(18); sfx.gold(); render();
}
function buyRemove() {
  ensureAudio();
  const s = G.shop;
  if (s.removed || G.gold < s.removePrice) { toast('Not enough Gold'); return; }
  openDeckOverlay('remove', () => {
    G.gold -= s.removePrice; s.removed = true; sfx.gold(); render();
  });
}

/* ---------------- rest ---------------- */
function renderRest() {
  return `<div class="center-wrap">
    <div class="event-art">♨</div>
    <h2>A Quiet Shrine</h2>
    <p class="sub">Candle-smoke, warm stone, a moment to breathe. HP ${G.hp}/${G.maxHp} · Deck ${G.deck.length} cards.</p>
    <div class="shop-services">
      <button class="service" onclick="restHeal()"><b>✚ Rest</b><br>Heal 30% of your Max HP (${Math.round(G.maxHp * 0.3)} HP).</button>
      <button class="service" onclick="restThin()"><b>✂ Meditate</b><br>Remove one card from your deck forever.</button>
      <button class="service" onclick="restForge()"><b>⚒ Forge</b><br>Gain a random uncommon or rare card.</button>
    </div>
  </div>`;
}
function restHeal() { ensureAudio(); healPlayer(Math.round(G.maxHp * 0.3)); sfx.relic(); backToMap(); }
function restThin() { ensureAudio(); openDeckOverlay('remove', () => backToMap()); }
function restForge() {
  ensureAudio();
  const id = rollCardIds(1, rng, 0.45)[0];
  addCardToDeck(id); toast(`Forged ${cardById(id).name}`); sfx.relic(); backToMap();
}

/* ---------------- events ---------------- */
const EVENTS = [
  { icon:'⚱', title:'The Weeping Urn', text:'A sealed urn hums with old prayers. Something inside wants out — or in.',
    choices:[
      { label:'Break it open', detail:'Gain a relic, lose 8 HP', run:() => { G.hp -= 8; gainRelic(rollRelic(rng)); } },
      { label:'Leave an offering', detail:'Pay 40 Gold, heal 14 HP', run:() => { G.gold = Math.max(0, G.gold - 40); healPlayer(14); } },
      { label:'Walk away', detail:'Nothing happens', run:() => {} },
    ] },
  { icon:'⚖', title:'The Ash Merchant', text:'“Your memories for my wares,” she rasps. “Fair is fair.”',
    choices:[
      { label:'Trade a memory', detail:'Remove a card, gain 70 Gold', run:() => { addGold(70); openDeckOverlay('remove', () => backToMap()); return 'stay'; } },
      { label:'Buy her secret', detail:'Pay 60 Gold, gain a rare card', run:() => { G.gold = Math.max(0, G.gold - 60); addCardToDeck(rollCardIds(1, rng, 0.9)[0]); } },
      { label:'Decline', detail:'Nothing happens', run:() => {} },
    ] },
  { icon:'☠', title:'A Fallen Keeper', text:'Another lantern, long cold. Their deck is scattered in the ash.',
    choices:[
      { label:'Take their best card', detail:'Gain an uncommon or rare card', run:() => addCardToDeck(rollCardIds(1, rng, 0.45)[0]) },
      { label:'Take their purse', detail:'Gain 65 Gold', run:() => addGold(65) },
      { label:'Bury them', detail:'Heal 10 HP, +4 Max HP', run:() => { G.maxHp += 4; healPlayer(10); } },
    ] },
];
function openEvent() {
  G.event = EVENTS[Math.floor(rng() * EVENTS.length)];
  G.screen = 'event';
}
function renderEvent() {
  const e = G.event;
  const choices = e.choices.map((ch, i) =>
    `<button class="service" onclick="chooseEvent(${i})"><b>${ch.label}</b><br>${ch.detail}</button>`).join('');
  return `<div class="center-wrap">
    <div class="event-art">${e.icon}</div>
    <h2>${e.title}</h2>
    <p class="sub">${e.text}</p>
    <div class="shop-services">${choices}</div>
  </div>`;
}
function chooseEvent(i) {
  ensureAudio();
  const result = G.event.choices[i].run();
  sfx.relic();
  if (G.hp <= 0) { gameOver(); return; }
  if (result !== 'stay') backToMap(); else render();
}

/* ---------------- endings ---------------- */
function statGrid() {
  return `<div class="stat-grid">
    <div class="stat-box"><b>${G.stats.floorsClimbed}</b>floors climbed</div>
    <div class="stat-box"><b>${G.stats.kills}</b>enemies felled</div>
    <div class="stat-box"><b>${G.stats.cardsPlayed}</b>cards played</div>
    <div class="stat-box"><b>${G.deck.length}</b>cards in deck</div>
    <div class="stat-box"><b>${G.relics.length}</b>relics held</div>
  </div>`;
}
function renderOver() {
  return `<div class="center-wrap">
    <div class="event-art">✝</div>
    <h2 class="end-title">The Lantern Goes Out</h2>
    <p class="sub">The reliquary keeps your ash. The next Keeper will find your deck scattered on floor ${G.floor + 1}…</p>
    ${statGrid()}
    <button class="big-btn" onclick="startRunClicked()">✦ Climb Again</button>
  </div>`;
}
function renderVictory() {
  return `<div class="center-wrap">
    <div class="event-art">☀</div>
    <h2 class="end-title">Dawn Over the Reliquary</h2>
    <p class="sub">The Hollow Saint is ash on the wind. You descend with ${G.hp} HP, ${G.gold} Gold,
      and a deck that told a story. The lantern burns on.</p>
    ${statGrid()}
    <button class="big-btn" onclick="startRunClicked()">✦ New Climb</button>
  </div>`;
}
