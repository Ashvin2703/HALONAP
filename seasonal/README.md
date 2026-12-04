# HALONAP Christmas 2026, "Midnight & Gold"

Decoration only. It changes no copy, prices, checkout, sign-in, data or analytics.

**Switch off:** remove the two `/seasonal/christmas.*` includes from `index.html`.
It also switches itself off after 6 January 2027 (see the date check at the top of `christmas.js`).

## What it shows
- **Hero:** a string of warm fairy lights in soft swags under the header (4 swags on
  desktop, 2 on phones), hanging baubles in gold, champagne and midnight navy that sway
  gently (4 on desktop, 2 on phones), and light snowfall.
- **Footer:** a gold "Wishing you restful holidays" line above the links, and a few
  faint twinkling stars.

All artwork is drawn in code (SVG, CSS and a canvas). There are no image files.

## Performance and accessibility
- Snow stops when the hero is off screen, when the tab is hidden, and when the
  visitor prefers reduced motion. At most 70 flakes.
- With reduced motion, all animation stops and the snow is hidden.
- Decorations ignore clicks and taps, are hidden from screen readers, and don't print.
  The footer greeting is real text with `role="note"`.
