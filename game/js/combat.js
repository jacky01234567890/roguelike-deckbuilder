/* combat.js — turn engine: energy, piles, statuses, intents, win/lose.
   Rendering lives in render-combat.js; this file only mutates state and
   asks for a repaint + floating numbers. */
'use strict';

function startCombat(node) {
  const ids = encounterFor(node.type, node.floor, rng);
  const c = {
    nodeType: node.type, floor: node.floor,
    enemies: ids.map((id) => spawnEnemy(id, rng)),
    drawPile: shuffle(G.deck.map((d) => ({ ...d }))),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 3, maxEnergy: 3, turn: 0,
    block: hasRelic('iron-candle') ? 8 : 0,
    strength: hasRelic('war-bell') ? 1 : 0,
    weak: 0, vuln: 0, ward: 0,
    selectedUid: null, busy: false, over: false,
    log: [],
  };
  G.combat = c;
  if (hasRelic('saints-finger')) c.enemies.forEach((e) => { e.vuln += 2; });
  logLine(node.type === 'boss' ? 'The Hollow Saint rises from the reliquary!'
    : node.type === 'elite' ? 'An elite guardian bars the way!'
    : 'Enemies approach — watch their intents.');
  G.screen = 'combat';
  beginPlayerTurn(true);
}

function logLine(text) {
  const c = G.combat;
  if (!c) return;
  c.log.unshift(text);
  c.log = c.log.slice(0, 4);
}

function beginPlayerTurn(first) {
  const c = G.combat;
  c.turn++;
  if (!first && !hasRelic('ash-mantle')) c.block = 0;
  if (c.ward) c.block += c.ward;
  c.energy = c.maxEnergy + (first && hasRelic('brass-key') ? 1 : 0);
  const drawN = 5 + (first && hasRelic('moth-wing') ? 1 : 0);
  drawCards(drawN);
  c.selectedUid = null;
  sfx.turn();
  render();
}

function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (!c.drawPile.length) {
      if (!c.discardPile.length) return;
      c.drawPile = shuffle(c.discardPile);
      c.discardPile = [];
      logLine('Discard shuffled into the draw pile.');
    }
    c.hand.push(c.drawPile.pop());
    sfx.draw();
  }
}

/* Damage through block; vulnerable +50%, weak attacker -25% (floored). */
function dealDamage(target, base, attackerWeak) {
  let dmg = base;
  if (attackerWeak > 0) dmg = Math.floor(dmg * 0.75);
  if (target.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(target.block || 0, dmg);
  target.block = (target.block || 0) - blocked;
  const dealt = dmg - blocked;
  if (target === 'player') { /* never used; player handled in hurtPlayer */ }
  else target.hp -= dealt;
  return { dealt, blocked };
}

function hurtPlayer(raw, attacker) {
  const c = G.combat;
  let dmg = raw;
  if (c.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked;
  const dealt = dmg - blocked;
  G.hp -= dealt;
  floatText('hero', dealt > 0 ? `-${dealt}` : 'Blocked', dealt > 0 ? 'hurt' : 'block');
  if (dealt > 0) { sfx.hurt(); shakeUnit('hero'); }
  else sfx.block();
  if (attacker && hasRelic('thorn-crown') && attacker.hp > 0) {
    attacker.hp -= 3;
    floatText('enemy-' + G.combat.enemies.indexOf(attacker), '-3', '');
  }
  return dealt;
}

function playCard(uid, targetIdx) {
  const c = G.combat;
  if (!c || c.busy || c.over) return;
  const at = c.hand.findIndex((h) => h.uid === uid);
  if (at < 0) return;
  const card = cardById(c.hand[at].id);
  if (card.cost > c.energy) { toast('Not enough Energy'); return; }
  if (card.target === 'enemy') {
    const alive = c.enemies.map((e, i) => i).filter((i) => c.enemies[i].hp > 0);
    if (targetIdx == null) {
      if (alive.length === 1) targetIdx = alive[0];
      else { c.selectedUid = uid; render(); return; }
    }
  }
  c.energy -= card.cost;
  c.hand.splice(at, 1);
  c.selectedUid = null;
  G.stats.cardsPlayed++;
  sfx.play();
  resolveCard(card, targetIdx);
  (card.fx.exhaust ? c.exhaustPile : c.discardPile).push({ uid, id: card.id });
  sweepDead();
  render();
  checkCombatEnd();
}

function resolveCard(card, targetIdx) {
  const c = G.combat;
  const fx = card.fx;
  const targets = fx.all || card.target === 'all'
    ? c.enemies.filter((e) => e.hp > 0)
    : (targetIdx != null && c.enemies[targetIdx] ? [c.enemies[targetIdx]] : []);
  const poisonBonus = hasRelic('venom-pearl') ? 1 : 0;

  for (const e of targets) {
    const idx = c.enemies.indexOf(e);
    if (fx.special === 'blockDmg') hitEnemy(e, idx, c.block, card);
    else if (fx.dmg) {
      const hits = fx.hits || 1;
      for (let h = 0; h < hits; h++) {
        if (e.hp <= 0) break;
        let base = fx.dmg + c.strength;
        if (fx.special === 'execute' && e.hp < e.maxHp / 2) base *= 2;
        hitEnemy(e, idx, base, card);
      }
    }
    if (e.hp > 0) {
      if (fx.poison) { e.poison += fx.poison + poisonBonus; floatText('enemy-' + idx, `☣${fx.poison + poisonBonus}`, 'block'); sfx.poison(); }
      if (fx.vuln) { e.vuln += fx.vuln; floatText('enemy-' + idx, `▼ Vuln ${fx.vuln}`, ''); }
      if (fx.weak) { e.weak += fx.weak; floatText('enemy-' + idx, `▼ Weak ${fx.weak}`, ''); }
      if (fx.special === 'doublePoison') { e.poison *= 2; floatText('enemy-' + idx, `☣=${e.poison}`, 'block'); sfx.poison(); }
    }
    if (fx.gold && e.hp <= 0) { addGold(fx.gold); floatText('enemy-' + idx, `+${fx.gold} Gold`, 'heal'); sfx.gold(); }
  }
  if (fx.block) { c.block += fx.block; floatText('hero', `⛨ +${fx.block}`, 'block'); sfx.block(); }
  if (fx.strength) { c.strength += fx.strength; floatText('hero', `▲ Str +${fx.strength}`, 'heal'); }
  if (fx.heal) { healPlayer(fx.heal); floatText('hero', `+${fx.heal} HP`, 'heal'); }
  if (fx.energy) c.energy += fx.energy;
  if (fx.special === 'ward') { c.ward += 4; floatText('hero', 'Ward +4/turn', 'block'); }
  if (fx.special === 'selfHurt3') { G.hp -= 3; floatText('hero', '-3', 'hurt'); }
  if (fx.draw) drawCards(fx.draw);
  logLine(`Played <b>${card.name}</b>.`);
}

function hitEnemy(e, idx, base, card) {
  const c = G.combat;
  const { dealt, blocked } = dealDamage(e, base, c.weak);
  floatText('enemy-' + idx, dealt > 0 ? `-${dealt}` : 'Blocked', dealt > 0 ? '' : 'block');
  if (blocked && dealt) floatText('enemy-' + idx, `⛨${blocked}`, 'block');
  sfx.hit(); shakeUnit('enemy-' + idx);
}

function sweepDead() {
  const c = G.combat;
  for (const e of c.enemies) {
    if (e.hp <= 0 && !e.counted) {
      e.counted = true;
      G.stats.kills++;
      logLine(`<b>${e.name}</b> crumbles to ash.`);
      sfx.death();
    }
  }
}

function endTurn() {
  const c = G.combat;
  if (!c || c.busy || c.over) return;
  c.busy = true;
  c.selectedUid = null;
  c.discardPile.push(...c.hand);
  c.hand = [];
  render();
  setTimeout(() => enemyPhase(0), 420);
}

function enemyPhase(i) {
  const c = G.combat;
  if (!c || c.over) return;
  // Poison ticks at the start of the enemy phase.
  if (i === 0) {
    for (const e of c.enemies) {
      if (e.hp > 0 && e.poison > 0) {
        e.hp -= e.poison;
        floatText('enemy-' + c.enemies.indexOf(e), `☣ -${e.poison}`, 'block');
        e.poison = Math.max(0, e.poison - 1);
        sfx.poison();
      }
    }
    sweepDead();
    render();
    if (checkCombatEnd()) return;
  }
  const alive = c.enemies.filter((e) => e.hp > 0);
  if (i >= alive.length) {
    // Statuses tick down, then a fresh hand.
    c.enemies.forEach((e) => { e.vuln = Math.max(0, e.vuln - 1); e.weak = Math.max(0, e.weak - 1); });
    c.vuln = Math.max(0, c.vuln - 1); c.weak = Math.max(0, c.weak - 1);
    c.busy = false;
    if (G.hp <= 0) return gameOver();
    beginPlayerTurn(false);
    return;
  }
  const e = alive[i];
  e.block = 0;
  const { move } = intentOf(e);
  e.moveIdx++;
  const idx = c.enemies.indexOf(e);
  if (move.kind === 'attack' || move.kind === 'attackMulti') {
    const hits = move.hits || 1;
    let h = 0;
    const strike = () => {
      if (h++ >= hits || G.hp <= 0) { render(); setTimeout(() => enemyPhase(i + 1), 380); return; }
      let raw = move.val + e.strength;
      if (e.weak > 0) raw = Math.floor(raw * 0.75);
      hurtPlayer(raw, e);
      logLine(`<b>${e.name}</b> hits for ${raw}.`);
      sweepDead(); render();
      setTimeout(strike, 340);
    };
    strike();
    return;
  }
  if (move.kind === 'defend') { e.block += move.val; floatText('enemy-' + idx, `⛨ +${move.val}`, 'block'); sfx.block(); }
  if (move.kind === 'buff') { e.strength += move.val; floatText('enemy-' + idx, `▲ Str +${move.val}`, ''); }
  if (move.kind === 'debuff') { c.weak += move.val; c.vuln += move.val; floatText('hero', 'Cursed!', 'hurt'); logLine(`<b>${e.name}</b> curses you: Weak + Vulnerable.`); }
  if (move.kind === 'poison') { G.hp -= move.val; floatText('hero', `☣ -${move.val}`, 'hurt'); sfx.poison(); logLine(`<b>${e.name}</b> poisons you for ${move.val}.`); }
  render();
  if (G.hp <= 0) return gameOver();
  setTimeout(() => enemyPhase(i + 1), 480);
}

function checkCombatEnd() {
  const c = G.combat;
  if (!c || c.over) return false;
  if (G.hp <= 0) { gameOver(); return true; }
  if (c.enemies.every((e) => e.hp <= 0)) {
    c.over = true;
    setTimeout(combatVictory, 650);
    return true;
  }
  return false;
}

function combatVictory() {
  const c = G.combat;
  const isBoss = c.nodeType === 'boss';
  const isElite = c.nodeType === 'elite';
  if (hasRelic('blood-vial')) healPlayer(4);
  let gold = isBoss ? 0 : Math.round((isElite ? 55 + rng() * 30 : 18 + rng() * 22 + c.floor * 2)
    * (hasRelic('golden-tooth') ? 1.4 : 1));
  addGold(gold);
  sfx.gold();
  if (isBoss) {
    G.screen = 'victory';
    sfx.victory();
    render();
    return;
  }
  G.reward = {
    gold,
    cards: rollCardIds(3, rng, isElite ? 0.14 : 0),
    relic: isElite ? rollRelic(rng) : null,
    elite: isElite,
  };
  G.screen = 'reward';
  render();
}

function gameOver() {
  if (G.combat) G.combat.over = true;
  G.screen = 'over';
  sfx.death();
  render();
}
