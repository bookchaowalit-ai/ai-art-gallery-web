# Design direction: AI Art Gallery, the gallery wall

**Identity in one line:** a charcoal gallery wall under warm spotlights, with museum placards in serif and
empty frames already hung, waiting for the first work.

Since 2026-12-11 the site keeps the shared Reader shell for structure (`app/reader-shell.css`,
`components/reader-shell.tsx`, `READER.md`), but its look is the gallery theme at the end of
`app/globals.css`, which overrides the shell tokens. Keep `reader-shell.css` a clean copy of the shell.

## Type

- **Cormorant Garamond** (500/600, roman and italic, `next/font`): the brand, the h1, section titles and
  placard titles. Large sizes only (17px and up).
- **Jost** (variable, `next/font`): body text, buttons, chips and small-caps labels (eyebrow, tagline,
  "Frame 1" on a placard). Thai falls back to Noto Sans Thai / the system Thai font.

## Palette (one theme: the wall is charcoal in light and dark colour schemes)

| Token | Value | Use | Contrast |
|---|---|---|---|
| `--rs-bg` | `#1c1c1f` | the wall | — |
| `--rs-fg` | `#efece6` | text | 14.4:1 on the wall |
| `--rs-muted` | `#b0aba3` | secondary text | 7.5:1 wall, 6.7:1 surface |
| `--rs-accent` / `--rs-button` | `#e3c48e` brass | links, primary button | 10.2:1 wall; button text `#1c1c1f` 10.2:1 |
| `--rs-focus` | `#f3d9a8` | 3px focus ring | 12.4:1 |
| `--rs-field-line` | `#8a867f` | control edges | 4.7:1 wall, 4.2:1 surface (UI needs 3:1) |
| `--ag-placard` | `#e6e5e1` | placards (steps, work captions) | ink `#1c1c1f` 13.5:1, muted `#4a4844` 7.2:1, number `#5b4a2a` 6.8:1 |
| `--ag-frame` | `#0c0c0e` | frame moulding | decorative |

A soft warm spotlight (`--ag-light`, a radial gradient) falls on the head of the page and inside each frame.

## Signature

While the registry is empty, three frames hang on the wall under their own light, each with a placard:
"Frame n / Waiting for its first work" (one frame on phones). They are decoration (`aria-hidden`); the empty
state below them says the same in words. Once works are filed, each work card is framed the same way with
its caption on a placard, and the frames go away.

## First viewport

Top bar (brand in serif, small-caps tagline, Source, Bookchaowalit hub), the eyebrow, one h1 and a lede
that states the honest condition: no works filed and no generation feed connected. Then the empty wall,
the empty state with "See finished projects" and "Follow the source", "How a work gets on the wall"
(three numbered placards) and "Read it from your tools" (`list_works`). No fake works, no invented dates.

## Works

When works are filed: view chips (All files / Incoming / Archive, `aria-pressed`, with counts), a result
count (`role="status"`), then framed cards: image (4:3, `loading="lazy"`, real alt text), placard with
title, artist and year, provenance, and a Synthetic label for generated samples.

## Floor

Text >= 12px, controls >= 44px, square-cornered (2px) buttons and chips, 3px focus ring, forced-colors
rules, no motion; the 404 page keeps the same top bar and footer.
