# Nothing Vending

A free virtual vending machine that dispenses useless digital collectibles. Press the button (or hit Space), get a thing, add it to your collection.

Originally designed in Figma Make ([live version](https://miter-pebble-44846856.figma.site/)).

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # typecheck + production build to dist/
```

## Structure

```
src/
  app/                 App shell: providers, router, root layout, 404 page
  features/
    machine/           Machine page: scene, HUD, vending machine, reveal/share/manual modals,
                       useVendingMachine (the press → drop → reveal choreography)
    collection/        Collection page, cards, detail modal
  components/          Shared UI: CollectibleArt, Modal, Toast, RarityBadge, header, footer, icons
  data/collectibles.ts Catalog, rarity tiers and odds, weighted random pick
  state/collection.tsx Collection store (localStorage-backed React context)
  lib/                 Formatting and share/clipboard helpers
  styles/              tokens → base → components → layout → page styles → motion
```

Styling is plain CSS with design tokens in `styles/tokens.css` (Tailwind v4 is loaded only for its reset). Any element with `data-rarity="common|uncommon|rare|absurd"` gets `--rarity` and `--rarity-strong` colour variables.

The vending machine (`styles/machine.css`) is drawn on a 400-unit canvas with real snack-machine proportions (about 1.8 m tall, 1 m wide). Every length is `calc(N * var(--u))`, so it scales as one illustration at any screen size.

The street (`features/machine/StreetScene.tsx`) is a 1600×900 SVG in one-point perspective (horizon at y 340; 1 m ≈ 328 units where the machine stands, smaller with distance). By day the sun is up-left, so every shadow falls toward the viewer and to the right. `styles/scene.css` uses the same canvas numbers to stand the machine on the near sidewalk: the smaller the machine has to be on a given screen, the farther back it stands. Cars pass on the road behind it.

Night follows the viewer's clock (19:00–06:00) and can be toggled from the HUD. The background is darkened with a multiply layer, nearer things are painted with the same graded colours, and light sources (windows, lamps, headlights, the machine) are drawn on top.

Vending is physical: the machine holds 12 randomly stocked slots, a press picks one, that item tips off its ledge and falls into the tray, and the empty slot restocks a few seconds later (`useVendingMachine.ts`). Each slot is an independent weighted draw, so the published odds still hold. Sound effects are synthesized with Web Audio (`lib/sfx.ts`) and can be muted from the HUD. The keypad is decorative, and the display says so.

The collection is saved in the browser's `localStorage` under `nothing-vending-collection`.
