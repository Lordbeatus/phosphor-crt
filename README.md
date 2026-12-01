# Phosphor CRT

A retro terminal style for React, and a portfolio already built with it.
One orange CRT tube: curved glass, scanlines, ASCII illustrations, dotted
leaders and a prompt that actually works. It boots inside a 3D television,
hides a small arcade, and ships with placeholder project screens ready to swap.
Change the words in one file and the tube is yours.

The whole thing is static — no server, no database, no analytics. The prompt runs
in the browser and remembers the last session in `localStorage`. The only
third-party request is the VT323 font from Google Fonts.

## Run it

```sh
bun install
bun run dev        # http://127.0.0.1:5477
bun run build      # static site in dist/
bun run typecheck
```

Node works too: `npm install`, `npm run dev`, `npm run build`.

## What is in the box

- `src/content.ts` — the persona, banner, four sections, three projects, stack,
  contact links and prompt copy. Start here.
- `src/styles.css` — the design tokens: three phosphors (`data-phosphor`),
  tube glass, scanlines, dotted leaders, type scale, motion. The palette lives
  here; a fourth phosphor also needs one entry in `phosphors` (step 3).
- `src/components/` — the kit: `Frame`, `Tube`, `Banner`, `Button`, `Panel`,
  `Tag`, `Field`, `Leader`, `KeyCap`, `MenuItem`, `PageHeader`, `PromptInput`,
  `Segmented`, `Modal`, `Accordion`, `CodeBlock`, `Empty`, `Spinner`, `Logo`,
  `Toast`, `Shot` and the ASCII `AsciiArt`. The shell is a slot: `Frame` takes
  `header` and `footer` nodes, and `PromptInput` takes its label, placeholder
  and send text as props, so the kit can carry copy other than this portfolio's.
- `src/components/CrtIntro.tsx` — the intro: the glTF CRT powering on, the
  portfolio booting on its glass, then a camera push through a warped screen
  shader. It is decorative, skippable and replayable.
- `src/components/CrtModel.tsx` — the glTF television: it loads the generated
  model, finds the `TVScreen` surface, rasterises the power-on / BIOS / portfolio
  screen and its rounded bezel, and pushes the camera through it in the zoom.
  `three` and the model are
  lazy-loaded, so the rest of the site never downloads them.
- `public/models/` — `crt-tv.glb`, the CRT the intro draws on. It is generated
  from three.js geometry by `tools/build-crt-model.mjs` — no textures, no
  third-party asset — and is MIT like the rest of the kit. Rerun
  `bun tools/build-crt-model.mjs` after editing that script.
- `src/components/Arcade.tsx` and `src/components/games/` — the hidden arcade,
  with Snake and Pong cabinets. `src/lib/games.ts` holds the shared canvas
  helpers (palette, backdrop, type).
- `public/images/` — three placeholder project screens (3:2). Each project's
  `shot` points at one. They are tinted to the current phosphor by `Shot`, so
  they read as captures from the same tube.
- `src/lib/ascii.ts` — the ASCII illustrations, rasterised from circles, rings,
  rectangles and lines on a 46 × 19 character grid. Add an art to `ARTS`; the
  `ArtKey` type and the styleguide's gallery follow it automatically.
- `src/lib/commands.tsx` — the prompt: `parse`, side effects and the output log.
- `src/lib/terminal.tsx` — the shared display state (phosphor, effects, overlays,
  toast) that `Frame`, `Footer`, `AsciiArt` and the overlays read. Take it, with
  `storage.ts`, `motion.ts` and `cx.ts`, if you lift those components.
- `src/pages/Home.tsx` — the portfolio: section carousel, index, prompt, modals.
- `src/pages/Styleguide.tsx` — the core tokens and components at `#styleguide`. The
  specimens use the real utilities and variables; colour hexes and font sizes
  are measured from the page, not duplicated in TypeScript. Its specimen copy
  is in `src/pages/styleguideData.ts`, out of the portfolio's content.

## Make it yours

1. **Words and links.** `src/content.ts` holds the placeholder persona
   (`JANE DOE`), the banner, four sections, three projects, the stack, the
   contact links and the prompt intro. Search for `JANE` and replace it. Replace
   every `https://example.com` with a real URL. Then set the document title and
   description in `index.html` (page metadata cannot come from `content.ts`) and
   swap `public/favicon.svg`. `person.email` is the single address: the CONTACT
   section, the prompt's EMAIL link and the `email` command all use it.
2. **Projects.** Each entry in `projects` has an `id` used by `open <id>`, plus
   `live`, `code` and `shot`. The `shot` is a path under `public/` with alt text;
   the work list shows a thumbnail and the project modal shows the full frame.
   Replace the three placeholders in `public/images/` with real 3:2 screenshots
   (keep the paths or update `shot`), and drop the `note: 'PLACEHOLDER SHOT'`
   from each shot. Add or remove entries; the work list, modals and commands all
   read from the same array.
3. **Colour.** Add a block of `--ph*` variables under a new
   `[data-phosphor='...']` selector in `src/styles.css`, then add `{ id, label }`
   to `phosphors` in `src/content.ts`. That is the whole path: the `Phosphor`
   type follows the array, and `#styleguide` reads the computed colours instead
   of a copy. The three that ship are orange, amber and green. Press `C` to
   cycle them, or use the COLOR row under the index (it works on touch; EFFECTS
   does the same for scanlines and flicker).
4. **The mark.** `src/components/Logo.tsx` is a 10 × 10 pixel bitmap. Swap the
   `LOGO_PATTERN` rows for your own glyph, or drop the component.
5. **Illustrations.** `src/lib/ascii.ts` exposes `circle`, `ring`, `rect`, `rows`,
   `union`, `stroke` and `line`, then rasterises a stack of them. The four
   portfolio arts are `terminal`, `person`, `layers` and `mail`; five extras are
   included for reuse.
6. **Prompt commands.** Add a name to `commands` in `src/content.ts`, handle it in
   `effect` / `Output` in `src/lib/commands.tsx`. Section shortcuts live in
   `prompt.actions`; their keys and their rows in the shortcut overlay are
   generated from that list, so nothing else needs editing.
7. **The intro.** Plays once per browser tab, then stays out of the way. Replay
   it from the footer's `INTRO` button or with the `intro` command; add
   `?nointro` to the URL to skip it while working on the site; a tab opened in
   the background starts the intro when it is first shown. The glTF CRT is
   `public/models/crt-tv.glb`, drawn by `CrtModel.tsx`: the screen powers on,
   runs a short BIOS, then settles on the identity, terminal art and prompt
   inside a rounded bezel; the glass bulges smoothly as the camera pushes in,
   without the ripple that used to crumple the image. On phones the camera opens
   on the glass itself, with a larger compact status and prompt, so the frame and
   copy stay legible, and the close-up framing skips the glass warp so the push
   stays clean; desktop keeps the full-television framing and warp. Under
   `prefers-reduced-motion` it opens on the finished model screen with an
   `ENTER SITE` button instead of animating. The intro's overlay styles are the
   `/* The intro ... */` block in `src/styles.css`. If the model cannot load,
   the intro opens the site instead of showing a fallback television.
8. **The arcade.** It is meant to be found, not announced: the footer's `COIN`
   button, the hidden `arcade` / `snake` / `pong` commands, or
   `↑↑↓↓←→←→BA`. High scores and Pong wins live in `localStorage`. Swap out or
   remove `Arcade` and its footer button if the new site should stay serious;
   the rest of the kit does not depend on it.

## Keyboard

`↑↓←→` select a section · `1`–`4` jump to one · `↵` open it · `U` read it
`W` `A` `S` work / about / stack · `/` focus the prompt · `↑↓` recall commands
`Esc` leave the prompt or close an overlay · `C` cycle colour · `F` scanlines
and flicker on/off · `?` every shortcut · `↑↑↓↓←→←→BA` opens the arcade

## The prompt

`help` · `whoami` · `work` · `about` · `stack` · `contact` · `open loop` ·
`email` · `color [orange|amber|green]` · `fx [on|off]` · `intro` · `shortcuts` ·
`clear`

`help` ends with a quiet `NOT EVERY COMMAND IS LISTED.` The arcade commands
(`arcade`, `snake`, `pong`) are hidden on purpose; the README is the only place
that lists them. The terminal is deliberately not a chatbot: unknown commands
answer with `COMMAND NOT FOUND`, and a free-text sentence gets a nudge back to
`help`.

## Accessibility and motion

Text uses `--ph` / `--ph-dim` on the glass and passes AA; `--ph-faint` is for
rules and leaders only, never text. Every control has a visible focus ring, the
modal traps and restores focus, and the page has a skip link. Scanline drift,
flicker and the travelling signal are decoration: `F` turns them off, and
`prefers-reduced-motion` keeps them off automatically.

The intro has a skip button and marks the page behind it inert while it plays.
Under `prefers-reduced-motion` it draws the finished screen without the
power-on, boot or camera push, and offers `ENTER SITE`. The 3D model is
decorative; its screen copy is duplicated in the page's own content. The arcade
is keyboard and pointer friendly, labels its canvases, keeps the score in text,
and never sends a score anywhere. Project shots carry alt text; the phosphor
tint and scanlines are decorative.

## Credits

The CRT is original to this project: `tools/build-crt-model.mjs` assembles it
from three.js geometry — a rounded cabinet, a convex glass, two dials, a speaker
grille and rubber feet — and exports `public/models/crt-tv.glb` without a single
texture or third-party asset. The rest of the kit is original too: the shader
that draws the tube, the type, the ASCII art and the arcade.

## License

MIT — see `LICENSE`. It covers the code, the styles, the ASCII art and the
generated CRT model (`public/models/crt-tv.glb`), so this repository can be
forked, restyled and published as it stands. `public/LICENSE` is the same file,
so the built site carries the notice at `/LICENSE` too.

## Deploy

`bun run build` writes a fully static site to `dist/`. Upload that folder to any
static host — GitHub Pages, Cloudflare Pages, Netlify, S3 — with no server
configuration. Asset paths are relative, so a project page under
`/your-repo/` works without changing the Vite `base`.

## Using this as a template

The repository is marked as a template on GitHub: press **Use this template**
→ **Create a new repository**, or:

```sh
gh repo create my-portfolio --template Lordbeatus/phosphor-crt --public --clone
```

The style itself is CSS variables plus React components. For a different app,
start with `src/styles.css` and the pieces of `src/components/` you need (plus
`cx` and, for the tube shell, `lib/terminal.tsx`), and arrange them however the
new page wants. The intro, arcade and project shots are optional: they live in
`CrtIntro.tsx` + `CrtModel.tsx` (with their glTF in `public/models/`),
`Arcade.tsx` and `Shot.tsx`, and the styles are grouped under comments in
`styles.css`.

The CRT model is MIT too, so a fork can keep it, restyle it, or replace
`public/models/crt-tv.glb` with another glTF whose screen material is named
`TVScreen`. `bun tools/build-crt-model.mjs` rebuilds the one that ships.
