# Ashen Reliquary

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/jacky01234567890/roguelike-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/jacky01234567890/roguelike-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder in plain HTML/CSS/JS — no libraries, no
network, no build step. Open `game/index.html` in a browser and climb.

You are the Lantern Keeper. Draft a deck of ember, venom and prayer, read
every enemy's telegraphed intent, and fight up a branching reliquary —
fights, elites, rests, shops and strange events — to the Hollow Saint.

## What's inside

- **Branching map** — 10 floors of forking rooms (fight / elite / rest /
  shop / event) ending in a boss; routes force real risk/reward choices.
- **Card combat** — 3 Energy a turn, draw 5, draw/discard/exhaust piles,
  click a card then a target (or keys 1–9, E to end turn).
- **Telegraphed intents** — every enemy shows exactly what it will do next:
  attack (single or multi-hit), defend, empower, curse, or poison.
- **Statuses & synergies** — Block, Poison, Vulnerable, Weak, Strength;
  37 cards across poison-doubling, block-as-damage, exhaust-energy,
  multi-hit Strength scaling, and execute lines.
- **Deckbuilding** — choose 1 of 3 cards after fights (or skip to stay
  lean), buy cards/relics at shops, remove cards at shops and shrines,
  collect 12 passive relics from elites and events.
- **Feel** — original inline-SVG creatures, fanned hand with hover lift,
  floating damage numbers, screen shake, procedural WebAudio sfx.

## Layout

- `game/js/cards.js` — the 37-card pool and reward rolls
- `game/js/enemies.js` — bestiary, encounters, intent telegraphs
- `game/js/relics.js` — passive treasures and their hooks
- `game/js/map-gen.js` — branching climb generation
- `game/js/state.js` — run state and seeded RNG
- `game/js/combat.js` — turn engine: energy, piles, statuses
- `game/js/render-combat.js` — arena, hand, SVG creatures
- `game/js/render-map.js` — the climb screen
- `game/js/render-screens.js` — title, reward, shop, rest, events, endings
- `game/js/audio.js` — procedural WebAudio sfx
- `game/js/main.js` — HUD, router, deck overlay, keyboard
- `main.ts` — copies `game/` + `screenshots/` to `/output`, writes the dossier

## Run the hand-in locally

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed.
