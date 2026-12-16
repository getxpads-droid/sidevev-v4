# Sidevev – v4 (preview)

Dark glass design: translucent dark panels over a warm dusk-lit design-studio photo (self-generated image, no third-party photos). Same content, prices, NO/EN switch, floating links and logo loader as sidevev-premium v3.5b.

- Static HTML/CSS/JS. Theme layer: `glass.css` (loaded after `styles.css`). Background dimming: `v4.js`.
- SPECIAL: looping showcase video of a fictional 3D online store ("Fjellull") in `assets/showcase/` (16:10 desktop + 9:16 phone cut, MP4 + WebM, posters). `showvid.js` lazy-loads the right cut near the section and pauses it off-screen; reduced motion shows the poster. Product images are self-generated.
- GSAP + ScrollTrigger + SplitText and Lenis in `vendor/`.
- Company details: edit `company.js`. Prices: `SIDEV_PRICES` block.
- Bump cache-busting with `./stamp.sh`.
- Preview only: noindex (meta robots + robots.txt). All businesses shown are fictional design examples.
