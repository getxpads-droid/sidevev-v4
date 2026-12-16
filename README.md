# Sidevev – v4 (preview)

Dark glass design: translucent dark panels over a warm dusk-lit design-studio photo (self-generated image, no third-party photos). Same content, prices, NO/EN switch, floating links and logo loader as sidevev-premium v3.5b.

- Static HTML/CSS/JS. Theme layer: `glass.css` (loaded after `styles.css`). Background dimming: `v4.js`.
- SPECIAL: interactive 3D example store (fictional "Fjellull") in `store3d.js`; three.js (MIT, `vendor/three.module.min.js`) is lazy-loaded near the section, with an image fallback for no WebGL / reduced motion.
- GSAP + ScrollTrigger + SplitText and Lenis in `vendor/`.
- Company details: edit `company.js`. Prices: `SIDEV_PRICES` block.
- Bump cache-busting with `./stamp.sh`.
- Preview only: noindex (meta robots + robots.txt). All businesses shown are fictional design examples.
