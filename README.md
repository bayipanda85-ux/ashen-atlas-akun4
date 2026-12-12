# ashen-atlas-akun4

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/bayipanda85-ux/ashen-atlas-akun4/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/bayipanda85-ux/ashen-atlas-akun4/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Ashen Atlas — Deck of the Drowned Cartographer.** A complete roguelike
deckbuilder in plain canvas and WebAudio: no library, no assets, no network.
Chart a branching map of nine drowned floors (combat, elite, rest, shop,
mystery, and the Atlas Keeper boss), read every enemy's intent bubble before
it hits, and spend 3 energy a turn from a hand of five. 25 original cards
combine into plans — poison that ticks, Weak and Vulnerable, Strength,
Thorns, exhaust, card draw and energy tricks — while 8 relics, gold, card
drafts, card removal and card upgrades (+3 on every number) reshape the deck
each run. Eight hand-drawn enemy kinds, a seeded run generator, combat log,
damage floaters, deck viewer, and synthesized sea-drone music with full
sound effects. Playable by mouse alone or keyboard alone (1–9 select,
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
