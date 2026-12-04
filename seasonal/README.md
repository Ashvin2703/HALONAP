# HALONAP Christmas 2026, "Velvet, Pine & Gold"

Decoration only. It changes no copy, prices, checkout, sign-in, data or analytics.

**Switch off:** remove the two `/seasonal/christmas.*` includes from `index.html`.
It also switches itself off after 6 January 2027 (see the date check at the top of `christmas.js`).

## What it shows
- **Hero:** a lush pine garland in soft swags (4 on desktop, 2 on phones) with warm lights
  woven in, burgundy velvet bows where the swags meet, and a dried orange slice, gold bell
  and baubles hanging from it and swaying gently. Light snowfall.
- **Film and comfort cards:** a pine sprig with red berries and a gold bauble tucked into
  one top corner of each.
- **FAQ photo:** a velvet bow on top, like a wrapped present.
- **Shop popup:** a burgundy-and-gold gift ribbon with a bow across the corner of the
  product photo.
- **Footer:** a gold "Wishing you restful holidays" line, faint twinkling stars, and a quiet
  winter village along the bottom (hills, snowy pines, two cottages with warm windows, a moon).

All artwork is drawn in code (SVG, CSS and a canvas). There are no image files. The pine
needles use a fixed random seed, so they look the same on every visit and after resizing.

## Performance and accessibility
- Snow stops when the hero is off screen, when the tab is hidden, and when the visitor
  prefers reduced motion. At most 60 flakes.
- With reduced motion, all animation stops and the snow is hidden.
- Decorations ignore clicks and taps, are hidden from screen readers, and don't print.
  The footer greeting is real text with `role="note"`.
