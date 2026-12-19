# Blocky on the Viibe rooftop

This landing page replaces the round-table hero described in the historical UI contract. The account, sign-in and policy pages remain separate.

Source is v1b3x0r/lm-launcher at 6be1e3d. The sky and props come from src/lib/components/Rooftop.svelte. The controller and animation styles come from src/lib/components/digipet, with the image URL supplied by the Viibe base path. The original static/assets/digipet atlas and metadata are copied intact to public/brand/blocky. Keep the transparent 48 px grid, 44 px baseline and source colours when updating. The September posters are references for Blocky's identity, not active product copy.

The browser uses local hours 07, 17 and 20. The initial server palette is dusk. Motion can be paused without stopping the clock. On very short screens the roof scrolls away. When updating the port, check both sides of the three cutoffs, reduced motion, pause/resume, tab visibility, phone anchors and the signed-out account page.
