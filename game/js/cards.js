/* cards.js — the card pool. fx is data; combat.js resolves it.
   Fields: dmg/hits, block, draw, energy, poison, vuln, weak, strength,
   heal, gold, all (hits every enemy), exhaust (this card), special. */
'use strict';

const CARD_POOL = [
  // starter kit
  { id:'ember-strike', name:'Ember Strike', cost:1, type:'attack', rarity:'starter', icon:'⚔', hue:'#c94f2e', target:'enemy', fx:{dmg:7}, text:'Deal <b>7</b> damage.' },
  { id:'ash-guard', name:'Ash Guard', cost:1, type:'skill', rarity:'starter', icon:'⛨', hue:'#2e6f8e', target:'none', fx:{block:6}, text:'Gain <b>6</b> Block.' },
  { id:'lantern-swing', name:'Lantern Swing', cost:1, type:'attack', rarity:'starter', icon:'✦', hue:'#d98a2b', target:'enemy', fx:{dmg:5,weak:1}, text:'Deal <b>5</b> damage. Apply <b>1 Weak</b>.' },

  // common attacks
  { id:'cinder-jab', name:'Cinder Jab', cost:0, type:'attack', rarity:'common', icon:'➶', hue:'#c94f2e', target:'enemy', fx:{dmg:4}, text:'Deal <b>4</b> damage.' },
  { id:'twin-sparks', name:'Twin Sparks', cost:1, type:'attack', rarity:'common', icon:'✧', hue:'#d98a2b', target:'enemy', fx:{dmg:4,hits:2}, text:'Deal <b>4</b> damage <b>twice</b>.' },
  { id:'bell-ringer', name:'Bell Ringer', cost:1, type:'attack', rarity:'common', icon:'◉', hue:'#8a6a34', target:'enemy', fx:{dmg:6,vuln:1}, text:'Deal <b>6</b> damage. Apply <b>1 Vulnerable</b>.' },
  { id:'sweeping-ash', name:'Sweeping Ash', cost:1, type:'attack', rarity:'common', icon:'≋', hue:'#7a5c8e', target:'all', fx:{dmg:5,all:true}, text:'Deal <b>5</b> damage to <b>ALL</b> enemies.' },
  { id:'venom-nick', name:'Venom Nick', cost:1, type:'attack', rarity:'common', icon:'☣', hue:'#3f9e4d', target:'enemy', fx:{dmg:3,poison:3}, text:'Deal <b>3</b> damage. Apply <b>3 Poison</b>.' },
  { id:'heavy-censer', name:'Heavy Censer', cost:2, type:'attack', rarity:'common', icon:'♜', hue:'#a63a2e', target:'enemy', fx:{dmg:14}, text:'Deal <b>14</b> damage.' },
  { id:'shield-bash', name:'Shield Bash', cost:1, type:'attack', rarity:'common', icon:'⛨', hue:'#2e6f8e', target:'enemy', fx:{special:'blockDmg'}, text:'Deal damage equal to your <b>Block</b>.' },

  // common skills
  { id:'wax-wall', name:'Wax Wall', cost:1, type:'skill', rarity:'common', icon:'▦', hue:'#2e6f8e', target:'none', fx:{block:8}, text:'Gain <b>8</b> Block.' },
  { id:'deep-breath', name:'Deep Breath', cost:0, type:'skill', rarity:'common', icon:'☁', hue:'#39a0c4', target:'none', fx:{draw:2,exhaust:true}, text:'Draw <b>2</b> cards. <b>Exhaust</b>.' },
  { id:'oil-flask', name:'Oil Flask', cost:0, type:'skill', rarity:'common', icon:'⚗', hue:'#3f9e4d', target:'enemy', fx:{poison:4,exhaust:true}, text:'Apply <b>4 Poison</b>. <b>Exhaust</b>.' },
  { id:'second-wind', name:'Second Wind', cost:1, type:'skill', rarity:'common', icon:'❀', hue:'#c45c8e', target:'none', fx:{block:5,draw:1}, text:'Gain <b>5</b> Block. Draw <b>1</b> card.' },
  { id:'kindling', name:'Kindling', cost:0, type:'skill', rarity:'common', icon:'♨', hue:'#d98a2b', target:'none', fx:{energy:1,exhaust:true}, text:'Gain <b>1 Energy</b>. <b>Exhaust</b>.' },
  { id:'soot-veil', name:'Soot Veil', cost:1, type:'skill', rarity:'common', icon:'☾', hue:'#4a3a6e', target:'all', fx:{weak:1,all:true}, text:'Apply <b>1 Weak</b> to <b>ALL</b> enemies.' },
  { id:'mending-draught', name:'Mending Draught', cost:1, type:'skill', rarity:'common', icon:'✚', hue:'#3f9e4d', target:'none', fx:{heal:5,exhaust:true}, text:'Heal <b>5</b> HP. <b>Exhaust</b>.' },

  // uncommon
  { id:'flurry-of-wicks', name:'Flurry of Wicks', cost:1, type:'attack', rarity:'uncommon', icon:'✧', hue:'#d98a2b', target:'enemy', fx:{dmg:3,hits:3}, text:'Deal <b>3</b> damage <b>3 times</b>.' },
  { id:'pyre-offering', name:'Pyre Offering', cost:1, type:'attack', rarity:'uncommon', icon:'♨', hue:'#a63a2e', target:'enemy', fx:{dmg:10,exhaust:true,energy:1}, text:'Deal <b>10</b> damage. Gain <b>1 Energy</b>. <b>Exhaust</b>.' },
  { id:'plague-candle', name:'Plague Candle', cost:1, type:'skill', rarity:'uncommon', icon:'☣', hue:'#3f9e4d', target:'all', fx:{poison:3,all:true}, text:'Apply <b>3 Poison</b> to <b>ALL</b> enemies.' },
  { id:'catalyst-vial', name:'Catalyst Vial', cost:1, type:'skill', rarity:'uncommon', icon:'⚗', hue:'#2f9e6e', target:'enemy', fx:{special:'doublePoison'}, text:'<b>Double</b> an enemy’s Poison.' },
  { id:'iron-choir', name:'Iron Choir', cost:2, type:'skill', rarity:'uncommon', icon:'♜', hue:'#2e6f8e', target:'none', fx:{block:14}, text:'Gain <b>14</b> Block.' },
  { id:'battle-hymn', name:'Battle Hymn', cost:1, type:'power', rarity:'uncommon', icon:'♪', hue:'#6d4bb5', target:'none', fx:{strength:2}, text:'Gain <b>2 Strength</b> for this combat.' },
  { id:'glass-dagger', name:'Glass Dagger', cost:1, type:'attack', rarity:'uncommon', icon:'➶', hue:'#39a0c4', target:'enemy', fx:{dmg:8,draw:1}, text:'Deal <b>8</b> damage. Draw <b>1</b> card.' },
  { id:'grave-tithe', name:'Grave Tithe', cost:1, type:'attack', rarity:'uncommon', icon:'⚖', hue:'#8a6a34', target:'enemy', fx:{dmg:9,gold:6}, text:'Deal <b>9</b> damage. Gain <b>6 Gold</b> if it kills.' },
  { id:'smoke-step', name:'Smoke Step', cost:1, type:'skill', rarity:'uncommon', icon:'☁', hue:'#4a3a6e', target:'none', fx:{block:7,energy:1}, text:'Gain <b>7</b> Block and <b>1 Energy</b>.' },
  { id:'expose-relic', name:'Expose Relic', cost:0, type:'skill', rarity:'uncommon', icon:'◉', hue:'#c45c8e', target:'enemy', fx:{vuln:2,exhaust:true}, text:'Apply <b>2 Vulnerable</b>. <b>Exhaust</b>.' },
  { id:'ashen-ward', name:'Ashen Ward', cost:2, type:'power', rarity:'uncommon', icon:'⛨', hue:'#6d4bb5', target:'none', fx:{special:'ward'}, text:'At the start of your turn, gain <b>4 Block</b>.' },
  { id:'reckless-bell', name:'Reckless Bell', cost:0, type:'attack', rarity:'uncommon', icon:'◉', hue:'#a63a2e', target:'enemy', fx:{dmg:9,special:'selfHurt3'}, text:'Deal <b>9</b> damage. Lose <b>3</b> HP.' },

  // rare
  { id:'cathedral-fall', name:'Cathedral Fall', cost:3, type:'attack', rarity:'rare', icon:'♜', hue:'#a63a2e', target:'all', fx:{dmg:18,all:true}, text:'Deal <b>18</b> damage to <b>ALL</b> enemies.' },
  { id:'saints-ember', name:'Saint’s Ember', cost:2, type:'power', rarity:'rare', icon:'✦', hue:'#6d4bb5', target:'none', fx:{strength:3,heal:6}, text:'Gain <b>3 Strength</b>. Heal <b>6</b> HP.' },
  { id:'hourglass-requiem', name:'Hourglass Requiem', cost:2, type:'skill', rarity:'rare', icon:'⌛', hue:'#8a6a34', target:'none', fx:{draw:3,energy:1,exhaust:true}, text:'Draw <b>3</b> cards. Gain <b>1 Energy</b>. <b>Exhaust</b>.' },
  { id:'venom-cathedral', name:'Venom Cathedral', cost:2, type:'skill', rarity:'rare', icon:'☣', hue:'#2f9e6e', target:'all', fx:{poison:6,all:true}, text:'Apply <b>6 Poison</b> to <b>ALL</b> enemies.' },
  { id:'aegis-of-dawn', name:'Aegis of Dawn', cost:2, type:'skill', rarity:'rare', icon:'☀', hue:'#d98a2b', target:'none', fx:{block:20}, text:'Gain <b>20</b> Block.' },
  { id:'execution-psalm', name:'Execution Psalm', cost:2, type:'attack', rarity:'rare', icon:'⚔', hue:'#7a2430', target:'enemy', fx:{dmg:12,special:'execute'}, text:'Deal <b>12</b> damage, <b>double</b> if the enemy is below half HP.' },
  { id:'phoenix-rite', name:'Phoenix Rite', cost:1, type:'skill', rarity:'rare', icon:'♨', hue:'#e56b1f', target:'none', fx:{heal:12,exhaust:true}, text:'Heal <b>12</b> HP. <b>Exhaust</b>.' },
  { id:'storm-of-keys', name:'Storm of Keys', cost:2, type:'attack', rarity:'rare', icon:'⚷', hue:'#39a0c4', target:'enemy', fx:{dmg:5,hits:4}, text:'Deal <b>5</b> damage <b>4 times</b>.' },
];

const cardById = (id) => CARD_POOL.find((c) => c.id === id);

function starterDeck() {
  return ['ember-strike','ember-strike','ember-strike','ember-strike',
          'ash-guard','ash-guard','ash-guard','ash-guard',
          'lantern-swing','venom-nick'].map((id, i) => ({ uid: 's' + i, id }));
}

/* Weighted reward/shop rolls: commons often, rares are a treat. */
function rollCardIds(n, rng, eliteBonus) {
  const out = [];
  const guard = new Set();
  let tries = 0;
  while (out.length < n && tries++ < 200) {
    const r = rng() + (eliteBonus || 0);
    const rarity = r > 0.93 ? 'rare' : r > 0.62 ? 'uncommon' : 'common';
    const pool = CARD_POOL.filter((c) => c.rarity === rarity);
    const pick = pool[Math.floor(rng() * pool.length)];
    if (guard.has(pick.id)) continue;
    guard.add(pick.id);
    out.push(pick.id);
  }
  return out;
}
