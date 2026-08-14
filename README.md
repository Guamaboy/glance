# Glance

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A minimalist speed reader for the web. Paste any text and read it one word at a
time, held in a fixed position, so your eyes never have to travel.

<!-- Add a screenshot or GIF here — e.g. ![Glance](docs/screenshot.png) -->

## Why one word at a time?

When you read normally your eyes don't glide across the line — they jump between
fixation points in short bursts called saccades, and a large share of your
reading time is spent on those jumps rather than on the words. Presenting words
one at a time in a single spot removes the jumps entirely. The technique is
called **RSVP** (Rapid Serial Visual Presentation).

Glance also tints one letter of every word red. That's the **optimal
recognition point** — roughly a quarter of the way in, where the eye naturally
lands when it identifies a word. Keeping it in the same place on every word
gives your eye a fixed anchor, so words register without being scanned.

The catch worth knowing up front: comprehension, not speed, is the goal. Most
people read 200–250 WPM and can comfortably move to 400–500 with RSVP. Past
that you're increasingly predicting from context rather than reading. The
built-in demo text ramps from 300 to 900 WPM so you can find your own ceiling.

## Features

- **Inline speed changes** — write `### 450 WPM` on its own line and playback
  switches speed from that point on. Great for ramping up gradually or slowing
  down for a dense section.
- **Live transcript** — the full text sits below the reader and highlights
  word-by-word as you go, auto-centering on the current word. Scroll or hover
  and it politely stops following you; click any word to jump your cursor there
  and edit in place.
- **Punctuation-aware pacing** — commas get a 2x pause, sentence endings 3x, so
  the rhythm tracks the prose instead of running flat.
- **Drift-corrected timing** — words are scheduled against an absolute timeline
  rather than chained timeouts, so playback doesn't gradually fall behind. If
  the tab is backgrounded, it re-anchors instead of fast-forwarding through
  everything it missed.
- **Paragraph navigation** — skip forward a paragraph, or back to restart the
  current one.
- No accounts, no tracking, no network requests. Your text never leaves the tab.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `Space` | Play / pause |
| `←` / `→` | Jump back / forward 10 words |
| `↑` / `↓` | Speed ±50 WPM |
| `+` / `-` | Speed ±50 WPM |
| `Esc` | Exit the reader |

## Speed directive syntax

Any line matching `### <number> WPM` is treated as a speed change rather than
content. It's removed from the reading flow and shown as a marker in the
transcript.

```text
### 300 WPM
Start here, nice and easy, while you get used to the rhythm.

### 500 WPM
Now pick up the pace.
```

## Running locally

Requires Node.js 20.19+ or 22.12+.

```bash
git clone <your-fork-url>
cd glance
npm install
npm run dev
```

Then open the URL it prints (usually `http://localhost:5173`).

| Script | Does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Run TypeScript with no emit |

## Deploying

The build output is entirely static — no server, no API, no environment
variables — so it will run on any static host.

**Cloudflare Pages:** connect the repository and use:

| Setting | Value |
| --- | --- |
| Framework preset | Vite |
| Build command | `npm run build` |
| Build output directory | `dist` |

The Node version is pinned by `.node-version`. Caching and security headers come
from `public/_headers`; note the Content-Security-Policy there is deliberately
strict (`default-src 'self'`), so if you add analytics or any third-party script
you'll need to widen it.

**Anywhere else:** run `npm run build` and serve `dist/` as static files.

## Built with

| | |
| --- | --- |
| [React](https://react.dev) | UI |
| [Vite](https://vite.dev) | Build tooling |
| [Tailwind CSS](https://tailwindcss.com) | Styling |
| [Lucide](https://lucide.dev) | Icons |
| TypeScript | Types |

No webfonts and no runtime dependencies beyond React — the production build is
roughly 74 KB over the wire.

## Contributing

Issues and pull requests are welcome. If you're proposing a change to the
reading engine ([`utils/rsvpEngine.ts`](utils/rsvpEngine.ts)) or the timing loop
([`components/Reader.tsx`](components/Reader.tsx)), please describe what it does
to comprehension at speed, not just to the numbers — the whole point is reading,
not scrolling quickly.

Fork it, deploy your own, take the pivot-alignment idea and build something
better with it. That's what it's here for.

## License

[MIT](LICENSE) — do what you like with it, just keep the copyright notice.
