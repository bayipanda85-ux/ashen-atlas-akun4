# ashen-atlas-akun4

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/bayipanda85-ux/ashen-atlas-akun4/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/bayipanda85-ux/ashen-atlas-akun4/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Ashen Atlas — Deck of the Drowned Cartographer.** *Every card redraws
the tide.* A complete roguelike deckbuilder in plain canvas and WebAudio:
no library, no assets, no network — now in bright sunlit ink, with every
card fully on screen and its rules on readable parchment. Chart a
branching map of nine drowned floors (combat, elite, rest, shop, mystery,
and the Atlas Keeper boss) and spend 3 energy a turn from a hand of five.

The signature system is the **Tide**: attacks push it toward **Flood**
(+3 damage), skills pull it toward **Ebb** (+4 Block, +2 Poison), and it
calms one step each turn, so the order you play cards in is a real
decision. Alternating card types earns a **Crosswind** +2, and every 3rd
card in a turn completes a **Chart Combo** (draw 1, gain 4 Block).
Enemy intents are big plain words (`⚔ ATK 12`), hovering a card previews
exact damage through Block (with a red LETHAL chip), and relics show
their names in the HUD. 36 original cards (poison, Weak, Vulnerable,
Strength, Thorns, exhaust, draw, energy and tide-shifting tricks —
including the round-3 Sunward Chart, Keeper's Bane, Dawn Ink,
Glass Harbor and First Light), 13
relics (new: Sunward Lens, Dawn Sail), 9 hand-drawn enemy kinds
including the Lantern Moth, 5 mystery
events, gold, card drafts, removal and upgrades (+3 on every number).
The Atlas Keeper fights in phases — he **enrages** at half health and
turns **desperate** at a quarter — under a FINAL BOSS banner. Seeded
runs, combat log, damage floaters, deck viewer, synthesized sea-drone
music with full sound effects, and mouse-or-keyboard play (1–9 select,
Enter confirm, Space/E end turn, D deck, M mute).

## Run it

Open `game/index.html` in a desktop browser (or serve `game/` statically).
Click a card, then click its target; choose your road on the map after
every fight. Screenshot poses: `?shot=combat|map|reward|boss&seed=424242`.

Hand in:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` checks the entry (front door and modules present, 3–4 real
screenshots, no remote references or network calls under `game/`), copies
`game/` and `screenshots/` to the output directory, and writes
`dossier.json` with the vendored make.fun library.

---

<sub>Entered on [make.fun](https://make.fun/?ref=ayq1qtk9&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
