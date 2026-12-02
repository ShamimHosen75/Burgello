# Reference Analysis

Source: `Feed _ LinkedIn.mp4` (supplied by the project owner). 133.2 s, 544×306 px, a LinkedIn screen recording of a third-party burger website (the footer shows the brand name "Obsidian"). The recording is low resolution, so small body copy is unreadable; only layout, hierarchy, motion and interaction patterns can be analysed with confidence.

Method: frames were extracted at 1 fps with FFmpeg (`ffmpeg -i "references/Feed _ LinkedIn.mp4" -vf fps=1 references/frames/f_%03d.jpg`), tiled into 4×4 contact sheets and inspected section by section. A selection of frames is kept locally in `references/frames/` (git-ignored, because the frames show another brand's assets).

What can **not** be confirmed from a recording: the original technology (WebGL vs. video vs. images), source code, asset formats, backend behaviour, or what happens after "Add to cart". Statements below marked *(inferred)* are judgement calls, not observed facts.

## Global observations

| Aspect | Observation |
|---|---|
| Canvas | Dark, near-black full-bleed background with a warm amber radial glow behind products. |
| Navigation | Slim fixed bar ~44 px: small square logo left, six uppercase micro-links centred (HOME · ABOUT · CRAFT · SPECIALS · SHOP · MENU), bag icon right. After the first add-to-cart a small orange badge appears on the bag. |
| Typography | Very wide, heavy display face for headlines (Unbounded-like extended grotesque), two-tone: white words + yellow/gold accent words, trailing period. Tiny letter-spaced eyebrow labels above headings. |
| Accent colour | Saturated yellow/gold for accents, CTAs, prices and active states. Green for "added" success states. |
| Rhythm | Each section fills roughly one viewport; content centred with generous empty space. Scroll is native (scrollbar visible in recording). |
| Motion | Elements fade/slide up as they enter; products scale and drift; very little hard pinning except the ingredient breakdown *(inferred)*. |

## Section-by-section

### 1. Hero (00:00–00:14)
- Layout: headline block left (~35% width, vertically centred), towering burger centre-left/centre, empty dark space right.
- Headline: 4 lines, last two in gold.
- Burger: a tall multi-layer photographic burger with ingredients floating apart, then a large cheese/sauce splash bursts around the patties (00:03–00:08), followed by smoke rolling in from the sides and settling particles on a dark "table" surface (00:09–00:14).
- Technology: almost certainly a **pre-rendered video or image sequence** — fluid sauce simulation and volumetric smoke at that fidelity are not plausible in real-time WebGL on a marketing site *(inferred)*.
- Burgello implementation: real-time procedural Three.js burger that starts exploded, assembles, and is surrounded by sesame/crumb particles, sauce droplet bursts and soft steam sprites. This is honest real-time geometry, not photoreal footage. A slot for a future licensed/pre-rendered hero video is documented.

### 2. Signature collection (00:14–00:29)
- Heading "The Signature Five." centred at top, gold accent word. Floating decorative ingredients (chilli, lettuce) at top corners.
- One large burger centred; name (white, bold) + 2-line description + tiny meta line beneath.
- Previous and next burgers peek from the **bottom-left and bottom-right corners**, smaller and cropped.
- Changing burger: centre burger slides/fades out sideways and shrinks, next one scales up into the centre (~0.6 s).
- Clicking the centre burger: burger translates to the right half, the text block is replaced on the left by a detail view — rating line + tag pill, big product name (2 lines), paragraph, price + small gold "Buy now" button. Clicking again returns to the carousel.
- Burgello implementation: same composition with five original procedural burgers, keyboard/swipe/buttons/dots, split detail view with Add to Cart + Order Now.

### 3. Promotional showcase (00:29–00:38)
- Eyebrow + headline "FRESH. HOT. / UNFORGETTABLE." (second line gold) centred.
- Tomato slices float and rotate around the frame.
- Three burgers rise from below the fold into a row, centre one slightly larger and forward.
- Gold pill CTA "Explore the menu" appears under the burgers.
- Burgello: "FRESH. / BOLD. / UNFORGETTABLE." with three rendered burgers, floating tomato/lettuce, scroll-linked rise and parallax.

### 4. Menu (00:38–00:55)
- Eyebrow + "One Signature Experience" + short paragraph, centred.
- Three-column grid of dark rounded cards. Card: image top (burger on dark, small tag top-left, small gold badge top-right), meta row, category label + star rating, product name (accent on hover), description, ingredient chips, price bottom-left, "+ ADD TO ORDER" button bottom-right.
- Hover: card lifts, name turns gold, button fills gold.
- Click add: button turns green "✓ Added" for ~1.5 s; toast appears bottom-right "Added "X" to your order" with a gold "View" action; bag badge updates.
- Burgello: same card anatomy, category filter tabs, honest data (no fabricated ratings — rating row is hidden unless verified ratings exist), quick-view modal.

### 5. Ingredient breakdown (00:55–01:03)
- Black stage; an assembled double cheeseburger rises from the bottom edge into the centre.
- Layers separate vertically into an exploded stack; thin horizontal callout lines with dot ends connect layers to small labels alternating left and right (Top Bun, Pickles, Tomatoes, First Beef Patty with Cheese, Second Beef Patty with Cheese, Lettuce, Cheddar Cheese, Red Onions, Bottom Bun).
- Burgello: real-time exploded burger driven by scroll, Html callouts anchored to each 3D layer, hover/tap highlight, rotate, zoom, reset.

### 6. Brand story (01:03–01:12)
- Centred heading "Born From Open Embers & Molten Cheese." (accent words gold) + paragraph.
- Then split: tall burger image card left; right side eyebrow, 2-line heading "Not Just a Burger. An Unapologetic Ritual.", paragraph, 2×2 stat cards (temperatures, percentages, opening time) and a quote card with gold left border.
- Burgello: same split composition, but the stat cards become **brand pillars** (Bold Flavours, Signature Recipes, Thoughtful Ingredients, Made for Every Craving). No invented temperatures, sourcing claims or hours.

### 7. Transition (01:12–01:20)
- Big centred 3-line headline "Where Flame Meets Molten Gold." with gold last line, eyebrow above and below; then a section with 3 small feature cards; then "Stack it your way." heading fades in as the builder rises.
- Burgello: "WHERE FLAME / MEETS FLAVOUR." word-by-word scroll reveal flowing into "STACK IT / YOUR WAY."

### 8. Burger builder (01:20–01:53)
- Left column: category labels (PATTIES, TOPPINGS), small square ingredient cards (line-art icon, name, price). Selected cards get a highlighted border and a gold count bubble top-right; a small "–" appears top-left to remove one.
- Right column: a large **flat 2.5D illustrated burger** — top bun, bottom bun and coloured rounded-rectangle layers. Price badge top-right ("₹20.00" base) with a green "+₹x" delta flash after each change.
- Adding: the top bun lifts, the new layer drops in from above, the stack grows; removing collapses smoothly. Multiple patties allowed.
- Summary card under the cards: big total, ingredient summary line, Undo / Clear buttons, full-width gold "Add to cart" button.
- Technology: DOM/CSS or 2D canvas layers *(inferred)*.
- Burgello: real-time **3D** stack (Three.js) with the same choreography, plus categories A–G, quantities, limits, meal extras, live summary, and a 2.5D image fallback without WebGL.

### 9. Delivery + footer (01:53–02:13)
- Thin line-art street: dashed road line, faint skyline silhouette, small house icon at the right end; a line-art scooter with a gold delivery box rides left → right and back, a small speech tag above it.
- Paragraph + small inline chips; then a stats row (large gold number + labels).
- Footer: logo + brand name + short text + gold links; columns "Find the Best" (links) and "Flagship Kitchen" (address, hours, email, phone); bottom bar with copyright and policy links.
- Burgello: SVG scooter + skyline animated with GSAP, honest copy (no delivery times, no order counters), editable placeholders for contact/hours.

## Items intentionally not reproduced
- Any photography, footage, copy, names or numbers from the reference brand.
- Stats such as order counters, cooking temperatures, "100%" claims, opening times.
- The reference's star ratings (Burgello has no verified reviews yet).
