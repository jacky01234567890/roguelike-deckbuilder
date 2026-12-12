/* render-combat.js — combat screen: hero, intent-telegraphed enemies,
   fanned hand, energy orb, piles. Creatures are original inline SVG. */
'use strict';

/* Original vector creatures, one silhouette per art.shape. */
function creatureSvg(art, seed) {
  const { body, trim, eye } = art;
  const eyes = `<circle cx="42" cy="52" r="5" fill="${eye}"/><circle cx="58" cy="52" r="5" fill="${eye}"/>`;
  const shapes = {
    blob: `<path d="M20 96 Q14 44 50 34 Q86 44 80 96 Q50 106 20 96Z" fill="${body}"/>
      <path d="M38 36 Q50 14 62 36 Q50 28 38 36Z" fill="${trim}"/>
      <rect x="44" y="18" width="12" height="14" rx="4" fill="${trim}"/><circle cx="50" cy="14" r="6" fill="#ffb054"/>
      ${eyes}<path d="M40 70 Q50 78 60 70" stroke="${trim}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    imp: `<path d="M28 96 L36 48 Q50 36 64 48 L72 96 Q50 104 28 96Z" fill="${body}"/>
      <path d="M34 44 Q20 22 30 8 Q40 24 44 38Z" fill="${trim}"/><path d="M66 44 Q80 22 70 8 Q60 24 56 38Z" fill="${trim}"/>
      ${eyes}<path d="M38 68 L46 76 L50 68 L54 76 L62 68" stroke="#fff" stroke-width="3" fill="none"/>
      <circle cx="50" cy="86" r="7" fill="#ffb054"/>`,
    bat: `<path d="M50 44 Q18 18 6 40 Q20 46 16 62 Q32 56 40 70 L60 70 Q68 56 84 62 Q80 46 94 40 Q82 18 50 44Z" fill="${body}"/>
      <ellipse cx="50" cy="66" rx="17" ry="24" fill="${trim}"/>
      <path d="M38 46 L34 28 L48 40Z" fill="${body}"/><path d="M62 46 L66 28 L52 40Z" fill="${body}"/>
      ${eyes}<path d="M44 64 L48 72 L52 64 L56 72 L60 64" stroke="#fff" stroke-width="2.5" fill="none"/>`,
    hound: `<ellipse cx="50" cy="72" rx="30" ry="24" fill="${body}"/>
      <circle cx="50" cy="44" r="22" fill="${body}"/>
      <path d="M32 34 L24 10 L42 26Z" fill="${trim}"/><path d="M68 34 L76 10 L58 26Z" fill="${trim}"/>
      <ellipse cx="50" cy="56" rx="12" ry="8" fill="${trim}"/>${eyes}
      <path d="M42 62 L46 70 L50 62 L54 70 L58 62" stroke="#fff" stroke-width="2.5" fill="none"/>
      <path d="M24 88 L18 104 M76 88 L82 104" stroke="${trim}" stroke-width="7" stroke-linecap="round"/>`,
    hood: `<path d="M24 100 Q22 30 50 16 Q78 30 76 100 Q50 108 24 100Z" fill="${body}"/>
      <ellipse cx="50" cy="48" rx="17" ry="20" fill="${trim}"/>${eyes}
      <circle cx="50" cy="82" r="10" fill="none" stroke="#b8ffd0" stroke-width="3"/>
      <path d="M50 74 L50 90 M42 82 L58 82" stroke="#b8ffd0" stroke-width="3"/>`,
    wraith: `<path d="M28 100 Q24 34 50 18 Q76 34 72 100 L62 88 L52 100 L42 88 L32 100Z" fill="${body}" opacity="0.92"/>
      <ellipse cx="50" cy="46" rx="15" ry="18" fill="${trim}"/>${eyes}
      <ellipse cx="50" cy="64" rx="5" ry="8" fill="${trim}"/>
      <path d="M30 66 Q14 58 12 44 M70 66 Q86 58 88 44" stroke="${body}" stroke-width="7" fill="none" stroke-linecap="round"/>`,
    knight: `<path d="M30 100 L34 52 Q50 42 66 52 L70 100Z" fill="${body}"/>
      <rect x="36" y="14" width="28" height="34" rx="9" fill="${body}"/>
      <rect x="40" y="30" width="20" height="5" rx="2" fill="${trim}"/>
      <path d="M50 14 Q44 -2 60 -4 Q54 8 56 16Z" fill="#e5484d"/>
      <path d="M50 56 L62 62 L62 84 Q50 92 38 84 L38 62Z" fill="${trim}"/>
      <path d="M50 62 L50 84 M42 70 L58 70" stroke="#ffd166" stroke-width="4"/>${''}`,
    golem: `<rect x="24" y="44" width="52" height="52" rx="12" fill="${body}"/>
      <rect x="36" y="16" width="28" height="30" rx="8" fill="${body}"/>
      <rect x="8" y="50" width="18" height="44" rx="9" fill="${trim}"/><rect x="74" y="50" width="18" height="44" rx="9" fill="${trim}"/>
      ${eyes}<path d="M38 66 L50 58 L60 72" stroke="#ffb054" stroke-width="4" fill="none"/>
      <circle cx="50" cy="82" r="7" fill="#ff9a3c"/>`,
    saint: `<path d="M22 104 Q20 34 50 14 Q80 34 78 104 Q50 112 22 104Z" fill="${body}"/>
      <circle cx="50" cy="16" r="15" fill="none" stroke="#ffd166" stroke-width="4"/>
      <ellipse cx="50" cy="46" rx="16" ry="21" fill="#241a12"/>
      <circle cx="44" cy="44" r="3.5" fill="${eye}"/><circle cx="56" cy="44" r="3.5" fill="${eye}"/>
      <path d="M50 66 L50 96 M36 78 L64 78" stroke="${trim}" stroke-width="6" stroke-linecap="round"/>
      <path d="M26 60 Q8 48 10 28 M74 60 Q92 48 90 28" stroke="${body}" stroke-width="8" fill="none" stroke-linecap="round"/>`,
  };
  return `<svg class="creature" viewBox="0 0 100 112" aria-hidden="true">${shapes[art.shape] || shapes.blob}</svg>`;
}

function heroSvg() {
  return `<svg class="creature" viewBox="0 0 100 112" aria-hidden="true">
    <path d="M26 104 Q24 38 50 20 Q76 38 74 104 Q50 110 26 104Z" fill="#2e5f6e"/>
    <path d="M26 104 Q24 38 50 20 Q76 38 74 104 L64 104 Q64 52 50 34 Q36 52 36 104Z" fill="#1d4250"/>
    <ellipse cx="50" cy="46" rx="15" ry="18" fill="#f0c8a0"/>
    <path d="M34 44 Q36 24 50 22 Q64 24 66 44 Q58 34 50 34 Q42 34 34 44Z" fill="#173a4d"/>
    <circle cx="44" cy="47" r="2.6" fill="#241a12"/><circle cx="56" cy="47" r="2.6" fill="#241a12"/>
    <path d="M44 58 Q50 62 56 58" stroke="#8a5a34" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <rect x="42" y="72" width="16" height="12" rx="3" fill="#8a6a34"/>
    <circle cx="84" cy="66" r="13" fill="#ffb054" opacity="0.35"/>
    <rect x="77" y="54" width="14" height="22" rx="4" fill="#3a2a12"/>
    <circle cx="84" cy="65" r="6" fill="#ffd166"/>
    <path d="M68 62 Q78 58 80 54" stroke="#f0c8a0" stroke-width="6" fill="none" stroke-linecap="round"/>
  </svg>`;
}

function statusChips(unit, isPlayer) {
  const chips = [];
  if (unit.block > 0) chips.push(`<span class="status-chip block">⛨ Block ${unit.block}</span>`);
  if (unit.strength > 0) chips.push(`<span class="status-chip good">▲ Strength ${unit.strength}</span>`);
  if (unit.poison > 0) chips.push(`<span class="status-chip bad">☣ Poison ${unit.poison}</span>`);
  if (unit.vuln > 0) chips.push(`<span class="status-chip bad">▼ Vulnerable ${unit.vuln}</span>`);
  if (unit.weak > 0) chips.push(`<span class="status-chip bad">▼ Weak ${unit.weak}</span>`);
  if (isPlayer && unit.ward > 0) chips.push(`<span class="status-chip good">⛨ Ward ${unit.ward}/turn</span>`);
  return chips.join('');
}

function cardHtml(card, opts) {
  const o = opts || {};
  const rot = o.rot || 0;
  const lift = o.lift || 0;
  return `<div class="card ${card.type} ${card.rarity}${o.cls || ''}" ${o.attrs || ''}
      style="transform:rotate(${rot}deg) translateY(${lift}px)" title="${card.name}">
    <div class="cost">${card.cost}</div>
    <div class="cname">${card.name}</div>
    <div class="ctype">${card.rarity} · ${card.type}</div>
    <div class="cart" style="background:radial-gradient(circle at 50% 35%, ${card.hue}dd, ${card.hue} 55%, #1a1228)">${card.icon}</div>
    <div class="ctext">${card.text}</div>
    ${o.key ? `<div class="ckey">[${o.key}]</div>` : ''}
  </div>`;
}

function renderCombat() {
  const c = G.combat;
  const selected = c.selectedUid ? cardById(c.hand.find((h) => h.uid === c.selectedUid).id) : null;
  const where = c.nodeType === 'boss' ? 'THE RELIQUARY HEART' : c.nodeType === 'elite' ? 'ELITE CHAMBER' : `FLOOR ${c.floor + 1} · CHAMBER`;
  const enemiesHtml = c.enemies.map((e, i) => {
    if (e.hp <= 0) return `<div class="enemy" style="opacity:.25"><div class="unit-name">${e.name}</div><div style="font-size:44px">✝</div><div>ash</div></div>`;
    const intent = intentOf(e);
    const targetable = selected && selected.target === 'enemy';
    return `<div class="enemy${e.boss ? ' boss' : ''}${targetable ? ' targetable' : ''}" id="unit-enemy-${i}"
        ${targetable ? `onclick="clickEnemy(${i})"` : ''}>
      <div><span class="intent ${intent.cls}">${intent.icon} ${intent.amount} <span class="intent-word">${intent.word}</span></span></div>
      ${creatureSvg(e.art, i)}
      <div class="unit-name">${e.name}${e.elite ? ' ♛' : ''}</div>
      <div class="hpbar"><div class="fill" style="width:${Math.max(0, e.hp / e.maxHp * 100)}%"></div>
        <div class="hptext">♥ ${e.hp} / ${e.maxHp}</div></div>
      <div class="status-row">${statusChips(e, false)}</div>
    </div>`;
  }).join('');

  const n = c.hand.length;
  const handHtml = c.hand.map((h, i) => {
    const card = cardById(h.id);
    const mid = (n - 1) / 2;
    const rot = (i - mid) * 3.2;
    const lift = Math.abs(i - mid) * 7;
    const cls = (card.cost > c.energy ? ' unplayable' : '') + (c.selectedUid === h.uid ? ' selected' : '');
    return cardHtml(card, { rot, lift, cls, key: i + 1, attrs: `onclick="clickCard('${h.uid}')"` });
  }).join('');

  return `<div class="combat-wrap">
    <div class="arena">
      <div class="floor"></div>
      <div class="turn-log"><b>Turn ${c.turn}</b> · Deck ${G.deck.length} cards<br>${c.log.join('<br>')}</div>
      <div class="combat-banner"><div class="where">${where}</div>
        <div class="what">${c.enemies.filter((e) => e.hp > 0).map((e) => e.name).join('  ·  ')}</div></div>
      <div class="hero-side" id="unit-hero">
        ${heroSvg()}
        <div class="unit-name">The Lantern Keeper</div>
        <div class="hpbar"><div class="fill" style="width:${Math.max(0, G.hp / G.maxHp * 100)}%"></div>
          <div class="hptext">♥ ${G.hp} / ${G.maxHp}</div></div>
        <div class="status-row">${statusChips(c, true)}</div>
      </div>
      <div class="enemy-row">${enemiesHtml}</div>
    </div>
    <div class="hand-zone">
      ${selected ? `<div class="pick-hint">Choose a target for ${selected.name} — or press Esc</div>` : ''}
      <div class="energy-orb"><div class="n">${c.energy}/${c.maxEnergy}</div><div class="lbl">ENERGY</div></div>
      <div class="pile draw"><div>Draw</div><div class="count">${c.drawPile.length}</div><div>pile</div></div>
      <div class="hand">${handHtml || '<div style="color:#cbbd9c;font-size:18px;padding-bottom:70px">Hand empty — End Turn</div>'}</div>
      <div class="pile discard"><div>Discard</div><div class="count">${c.discardPile.length}</div><div>pile</div></div>
      <div class="pile exhaust"><div>Exhaust</div><div class="count">${c.exhaustPile.length}</div><div>pile</div></div>
      <button class="end-turn" ${c.busy || c.over ? 'disabled' : ''} onclick="endTurn()">End Turn ➤</button>
    </div>
  </div>`;
}

function clickCard(uid) {
  ensureAudio();
  const c = G.combat;
  if (!c || c.busy) return;
  if (c.selectedUid === uid) { c.selectedUid = null; render(); return; }
  playCard(uid, null);
}
function clickEnemy(i) {
  ensureAudio();
  const c = G.combat;
  if (c && c.selectedUid) playCard(c.selectedUid, i);
}
