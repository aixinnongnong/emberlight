# Emberlight — The Last Lighthouse

An original point-and-click adventure built for the
[make.fun](https://make.fun) bounty **"Make the best point and click game"**
([competition page](https://make.fun/c/best-point-and-click-game-20261206-2000)).

![Emberlight — the keeper's cottage](screenshots/1-start.jpg)

## The game

For sixty years the lighthouse at Ember Rock has never gone dark. Tonight a
storm has put the great lamp out, Grandpa the keeper has twisted his leg, and
the mail ship *Meridian* is due past the rocks at midnight. You are **Pip**,
the keeper's grandchild. The light is yours tonight.

A complete little adventure in four rooms — the keeper's cottage, the yard,
the shed and the lamp room — with a full puzzle chain that follows from the
story: Grandpa's brass key opens the shed; the oil can fills at the barrel;
the storm lantern lights with the mantel matches; and at the top of
ninety-one iron stairs the great lamp waits for oil, a trimmed wick, and one
brave match. Grandpa and Miso the cat remember what you've done and say so.

## Play it

The game is plain static files under `game/` — no build step, no network.
Serve the folder with anything, for example:

```sh
node serve.ts          # then open http://localhost:8080
```

- **Left-click** — walk there; click a thing to use it; click an inventory
  item, then a thing, to use the item on it; click items together to combine
- **Right-click** — look at a thing (or an inventory item) closely
- **H** or the **? hotspots** button — every usable thing glints
- **Esc** — put a selected item back

All art is painted in code on a canvas; all sound is synthesized with
WebAudio. Nothing is loaded from the network.

## Layout

- `main.ts` — the hand-in program (Node 22): copies `game/` and
  `screenshots/` to the output directory and writes `dossier.json` with the
  vendored make.fun library
- `vendor/makefun-game.ts` — the make.fun dossier library, as shipped in the
  bounty kit
- `game/index.html` — the page; `game/src/` — the game itself, one job per
  file: `scenes.js` (the four rooms and the story), `actor.js` (Pip,
  Grandpa, Miso), `dialogue.js`, `inventory.js`, `input.js`, `art.js`,
  `audio.js`, `items.js`, `state.js`, `config.js`, `shots.js`
- `screenshots/` — real renders of the game, taken from its own
  `?shot=` states

## License

MIT — see [LICENSE](LICENSE).
