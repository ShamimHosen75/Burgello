# Animation Timeline

Timings refined from 1 fps frame extraction of the reference; durations are estimates (±0.5 s). The right-hand column is what Burgello implements and with which technology.

| Ref time | Reference behaviour | Burgello implementation | Tech |
|---|---|---|---|
| 00:00 | Page visible, burger stack exploded, headline static | Preloader (logo mark reveal, real progress: fonts + hero 3D chunk) → fades out | CSS + JS |
| 00:00–00:03 | Ingredients float apart vertically | Hero burger waits exploded for 1.5 s after the preloader fades (gentle per-layer bob), so the assembly plays in view | R3F `useFrame` damping |
| 00:03–00:08 | Layers close up; large sauce/cheese splash | Layers assemble over 3.4 s with a soft quartic ease-in-out; sauce droplets burst near the end (2.4 s life, low gravity); camera dollies in slowly | R3F instanced particles |
| 00:08–00:14 | Smoke rolls in, particles settle, burger complete | Steam fades in slowly once assembled, sesame/crumb particles drift; slow idle rotation; softened pointer parallax | R3F sprites, instancing |
| 00:14 | Signature heading reveal | Heading words slide up (stagger 0.06 s) | GSAP ScrollTrigger |
| 00:14–00:26 | Carousel steps, ~0.6 s slide/scale per step | Centre ↔ side transition 0.7 s `power3.out`, side previews at bottom corners | GSAP + CSS transforms |
| 00:18, 00:22 | Click → split detail view | Burger translates right, detail panel staggers in from left 0.6 s | GSAP timeline |
| 00:27–00:33 | Tomatoes float, headline reveal, burgers rise | Floating tomato/lettuce (continuous yoyo), 3 burgers rise with scrub, centre forward | GSAP ScrollTrigger scrub |
| 00:33–00:37 | CTA pill appears | CTA fade/slide up | GSAP |
| 00:38–00:44 | Menu heading + cards stagger in | Cards `y: 60 → 0`, stagger 0.08 s | GSAP ScrollTrigger batch |
| 00:44–00:52 | Add to order → green "Added", toast bottom-right | Button success state 1.6 s, toast slides in, bag badge pops | React state + CSS keyframes |
| 00:55–00:58 | Burger rises from bottom edge | Section pinned (~170vh scroll, scrub smoothing 1.2 s), burger rises | ScrollTrigger pin + scrub |
| 00:58–01:02 | Layers explode, callouts draw in alternating sides | `explode` 0 → 1 scrubbed; Html callout line width 0 → 100% per label | R3F + GSAP proxy object |
| 01:02–01:03 | Re-assemble *(partly visible)* | Hold for reading, then `explode` 1 → 0 over the last quarter of the pin (no snap) | ScrollTrigger |
| 01:03–01:12 | Story heading, split image + text, cards | Heading reveal, image parallax (y −8%), pillars stagger | GSAP |
| 01:12–01:20 | Big transition type, then "Stack it your way" | Word-by-word reveal scrubbed, glow intensity follows progress | GSAP ScrollTrigger scrub |
| 01:20–01:53 | Builder: top bun lifts, layer drops, price delta flash | Layer targets recomputed from state; new layer drops from +1.8 units above and settles in ~0.6 s (damped), scale 0.6 → 1; exiting layer flies up & fades 0.35 s; price delta chip | R3F damping (no GSAP to avoid conflicts) |
| 01:53–02:00 | Scooter rides along line-art road | Filled scooter-and-rider illustration rides slowly to the house (~15 s loop): eases away, cruises, brakes to a stop; wheels turn with distance travelled, body bobs and leans; skyline parallax | GSAP timeline + SVG |
| 02:00–02:13 | Footer | Footer columns fade in | GSAP |

## Rules
- Desktop (fine pointer) uses Lenis smooth wheel scrolling driven from the GSAP ticker, so scrubs stay in sync. Touch devices keep native scrolling; reduced motion disables it. Other scrubbed tweens use 0.8–1 s smoothing.
- One controller per scene: GSAP owns DOM/scroll timelines; React Three Fiber `useFrame` damping owns 3D transforms. GSAP only writes to plain proxy objects (e.g. `{ explode }`) that `useFrame` reads, so the two never fight over the same transform.
- All GSAP code runs inside `gsap.context()` and is reverted on unmount.
- `prefers-reduced-motion: reduce` → no scrubbing/pinning, hero shown assembled, carousel cross-fades, scooter static.
- Canvases pause (`frameloop="never"`) when off-screen.
