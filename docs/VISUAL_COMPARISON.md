# Visual comparison with the reference

The reference is a 544×306 screen recording of another brand's site. Frames are kept
locally (git-ignored), so this document describes the comparison in words rather than
committing third-party frames. Burgello screenshots below were taken on 2 Dec 2026 from
the dev build in headless Chromium (software WebGL), at 1440×900 and 390×844.

![Desktop sections at 1440×900](screenshots/desktop-1440.webp)

![Mobile sections at 390×844](screenshots/mobile-390.webp)

## Section by section

| Section | Reference | Burgello | Match |
| --- | --- | --- | --- |
| Navigation | Slim fixed bar, square logo, six centred uppercase links, bag right | Same layout; supplied mark + wordmark; Order Now button; active-section underline; bag badge | Close |
| Hero | Headline left, tall burger centre, photographic sauce splash + smoke (pre-rendered video, inferred) | Same composition; real-time procedural burger assembles from exploded, sauce droplet burst, steam sprites, seeds and embers | Layout close; fidelity lower (stylised real-time 3D, not photoreal footage) |
| Signature five | Centred title, big centre burger, prev/next peeking at bottom corners, split detail on click | Same composition and choreography; dots, arrows, swipe, keyboard; split detail with Add to Cart / Order Now / Customise | Close |
| Promo | Two-line headline, floating tomatoes, three burgers rising, pill CTA | Same, with "Fresh. Bold. Unforgettable." | Close |
| Menu | 3-column dark cards, hover lift, "Added" state, toast with View, badge update | Same, plus category tabs and quick view. Rating row hidden (no verified reviews) | Close; ratings intentionally absent |
| Ingredient breakdown | Burger rises, explodes, callouts alternate left/right | Scroll-pinned real 3D explode with labels anchored to layers, hover highlight, rotate/zoom/reset | Close; interactive beyond reference |
| Brand story | Centred heading, then image card + 2×2 stat cards + quote | Same layout; stat cards replaced by brand pillars (no invented numbers) | Close; numbers intentionally absent |
| Transition | Big 3-line headline into "Stack it your way" | Word-by-word scroll reveal into the builder heading | Close |
| Builder | Flat 2.5D illustrated stack, ingredient cards, price badge with delta flash | Real-time 3D stack with the same drop-in choreography, price delta badge, categories A–G, limits, explode/360 modes; image-stack fallback | Layout close; richer (3D) |
| Delivery | Line-art street, scooter riding, house icon, stats row | SVG skyline, road, scooter with spinning wheels, pin and house; three honest steps instead of stats | Close; stats intentionally absent |
| Footer | Logo, links, address/hours/contact columns | Same structure; contact fields show "To be announced" until supplied | Close |

## Known differences (deliberate or limitations)

- **Photos (updated 2 Dec 2026).** At the owner's request, the hero, carousel, promo,
  menu and story now use real Unsplash food photos instead of 3D renders, so the
  screenshots above are out of date for those sections. The builder and ingredient
  breakdown keep the stylised procedural 3D, which looks "toy-like" in close-up.
- **Software WebGL in screenshots.** Headless Chromium uses SwiftShader, so lighting and
  anti-aliasing in these screenshots are slightly flatter than on a real GPU.
- **No fabricated data.** Ratings, order counters, temperatures and delivery times shown
  in the reference are not reproduced.
- **Not verified on real devices.** iOS Safari and Android Chrome on physical phones
  have not been tested; only emulated viewports.
