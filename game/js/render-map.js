/* render-map.js — the branching climb. Boss at the top, start at the bottom,
   reachable rooms glow ember. Clicking a glowing room enters it. */
'use strict';

function renderMap() {
  const map = G.map;
  const reach = new Set(reachableIds());
  const pos = (node) => ({
    x: node.x * 100,
    y: 94 - (node.floor / MAP_FLOORS) * 88,
  });
  let edges = '';
  for (const node of allNodes(map)) {
    for (const nextId of node.next) {
      const a = pos(node);
      const b = pos(nodeById(map, nextId));
      const hot = G.currentNodeId === node.id || (!G.currentNodeId && node.floor === 0);
      edges += `<line x1="${a.x}%" y1="${a.y}%" x2="${b.x}%" y2="${b.y}%"
        stroke="${hot ? '#ff9a3c' : '#8a6fc0'}" stroke-width="${hot ? 3 : 2}"
        stroke-dasharray="6 5" opacity="${hot ? 0.95 : 0.45}"/>`;
    }
  }
  const nodesHtml = allNodes(map).map((node) => {
    const p = pos(node);
    const meta = NODE_META[node.type];
    const cls = ['map-node'];
    if (node.type === 'boss') cls.push('boss');
    if (node.done) cls.push('done');
    if (G.currentNodeId === node.id) cls.push('current');
    if (reach.has(node.id)) cls.push('reachable');
    return `<button class="${cls.join(' ')}" style="left:${p.x}%;top:${p.y}%"
      ${reach.has(node.id) ? `onclick="enterNode('${node.id}')"` : 'disabled'}
      title="${meta.label}">${meta.icon}<small>${meta.label}</small></button>`;
  }).join('');

  return `<div class="map-wrap">
    <div class="map-head">
      <h2>⬢ The Climb</h2>
      <p>${G.currentNodeId ? 'Choose your next chamber — glowing rooms are reachable.' : 'Pick a first chamber at the bottom. Every road ends at the Hollow Saint.'}</p>
      <div class="map-legend">
        <span>⚔ Fight</span><span>♛ Elite = relic</span><span>♨ Rest</span>
        <span>⬢ Shop</span><span>? Event</span><span>☠ Boss</span>
      </div>
    </div>
    <div class="map-board">
      <svg class="edges" preserveAspectRatio="none">${edges}</svg>
      ${nodesHtml}
    </div>
  </div>`;
}

function enterNode(id) {
  ensureAudio();
  sfx.click();
  const node = nodeById(G.map, id);
  if (!node || !reachableIds().includes(id)) return;
  node.done = true;
  G.currentNodeId = id;
  G.floor = node.floor;
  G.stats.floorsClimbed = Math.max(G.stats.floorsClimbed, node.floor + 1);
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') startCombat(node);
  else if (node.type === 'shop') openShop();
  else if (node.type === 'rest') { G.screen = 'rest'; render(); }
  else if (node.type === 'event') openEvent();
  render();
}

function backToMap() {
  G.screen = 'map';
  G.reward = null; G.shop = null; G.event = null; G.combat = null;
  render();
}
