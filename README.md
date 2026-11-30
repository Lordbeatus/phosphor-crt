# Phosphor CRT

A retro terminal style for React, and a portfolio already built with it.
One orange CRT tube: curved glass, scanlines, ASCII illustrations, dotted
leaders and a prompt that actually works. Change the words in one file and the
tube is yours.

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
  `Toast` and the ASCII `AsciiArt`. The shell is a slot: `Frame` takes `header`
  and `footer` nodes, and `PromptInput` takes its label, placeholder and send
  text as props, so the kit can carry copy other than this portfolio's.
- `src/lib/ascii.ts` — the ASCII illustrations, rasterised from circles, rings,
  rectangles and lines on a 46 × 19 character grid. Add an art to `ARTS`; the
  `ArtKey` type and the styleguide's gallery follow it automatically.
- `src/lib/commands.tsx` — the prompt: `parse`, side effects and the output log.
- `src/lib/terminal.tsx` — the shared display state (phosphor, effects, overlays,
  toast) that `Frame`, `Footer`, `AsciiArt` and the overlays read. Take it, with
  `storage.ts`, `motion.ts` and `cx.ts`, if you lift those components.
- `src/pages/Home.tsx` — the portfolio: section carousel, index, prompt, modals.
- `src/pages/Styleguide.tsx` — every token and component at `#styleguide`. The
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
   `live` and `code` links. Add or remove entries; the work list, modals and
   commands all read from the same array.
3. **Colour.** Add a block of `--ph*` variables under a new
   `[data-phosphor='...']` selector in `src/styles.css`, then add `{ id, label }`
   to `phosphors` in `src/content.ts`. That is the whole path: the `Phosphor`
   type follows the array, and `#styleguide` reads the computed colours instead
   of a copy. The three that ship are orange, amber and green. Press `C` to
   cycle them, or use the COLOR row under the index (it works on touch; EFFECTS
   does the same for scanlines and flicker).
4. **The mark.** `src/components/Logo.tsx` is a 10 × 10 pixel bitmap. Swap the
   `PATTERN` rows for your own glyph, or drop the component.
5. **Illustrations.** `src/lib/ascii.ts` exposes `circle`, `ring`, `rect`, `rows`,
   `union`, `stroke` and `line`, then rasterises a stack of them. The four
   portfolio arts are `terminal`, `person`, `layers` and `mail`; five extras are
   included for reuse.
6. **Prompt commands.** Add a name to `commands` in `src/content.ts`, handle it in
   `effect` / `Output` in `src/lib/commands.tsx`. Section shortcuts live in
   `prompt.actions`; their keys and their rows in the shortcut overlay are
   generated from that list, so nothing else needs editing.

## Keyboard

`↑↓←→` select a section · `1`–`4` jump to one · `↵` open it · `U` read it
`W` `A` `S` work / about / stack · `/` focus the prompt · `↑↓` recall commands
`Esc` leave the prompt or close an overlay · `C` cycle colour · `F` scanlines
and flicker on/off · `?` every shortcut

## The prompt

`help` · `whoami` · `work` · `about` · `stack` · `contact` · `open loop` ·
`email` · `color [orange|amber|green]` · `fx [on|off]` · `shortcuts` · `clear`

The terminal is deliberately not a chatbot: unknown commands answer with
`COMMAND NOT FOUND`, and a free-text sentence gets a nudge back to `help`.

## Accessibility and motion

Text uses `--ph` / `--ph-dim` on the glass and passes AA; `--ph-faint` is for
rules and leaders only, never text. Every control has a visible focus ring, the
modal traps and restores focus, and the page has a skip link. Scanline drift,
flicker and the travelling signal are decoration: `F` turns them off, and
`prefers-reduced-motion` keeps them off automatically.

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
new page wants.
