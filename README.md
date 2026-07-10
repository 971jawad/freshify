# Freshify — the page changes flavor

A smoothie-bowl brand site where switching flavor repaints the entire experience: background field, giant typography, the bowl itself, the stats, the chips — all four flavors, one page.

**Live demo:** https://971jawad.github.io/freshify/

## Features

- **Flavor carousel** — giant staggered-letter flavor word behind an original SVG smoothie bowl (four bowls, every berry/kiwi/mango cube drawn by hand in SVG). Arrow buttons, keyboard arrows, touch swipe, and a 7s auto-advance that backs off the moment you interact.
- **Live brand stats** — kcal / grams-of-fruit counters ease to each flavor's numbers; added sugar stays 0g, always.
- **Build-a-bowl configurator** — pick a base and two toppings, the SVG preview restacks live and the price recalculates; "Add to box" feeds a cart badge with a toast.
- Floating garnish parallax that follows the pointer, flavor-aware theming via CSS custom properties, validated newsletter form, responsive to 360px, `prefers-reduced-motion` respected everywhere.

## Design notes

- **Type:** Bricolage Grotesque, weight 800 for flavor words at 21vw — the typography *is* the packaging.
- **Palette:** four saturated flavor fields (berry violet, crimson, amber, leaf green) with one shared off-white ink. Dominant color + sharp accent, never a gradient wash.
- **Motion:** letters rise like fruit dropping into a blender — fast in, no idle wobble.

## Tech

Vanilla HTML/CSS/JS. No frameworks, no build step, no image files — only external resource is Google Fonts.

## Run locally

Open `index.html`, or `python -m http.server`.

## Contact

Questions or ideas: **971jawadahmed@gmail.com**

Built by **Jawad Ahmed** — [github.com/971jawad](https://github.com/971jawad)
