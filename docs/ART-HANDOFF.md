# Art handoff

For Claude Code, picking up the site redesign on the `redesign` branch. The copy, type, color and campfire lighting are done. What is left is new art, the scenery between the hero and the campfire, and a few screenshots.

**Do not merge to `master`.** That puts it live. Adam reviews the branch and merges it himself. Delete this file, `docs/` and `tools/` before the merge if he doesn't want them public.

## How to work with Adam

- Show him new art and layout before you build on it. He likes to decide details one at a time, with a recommendation.
- He wants the site to avoid the look and sound of AI. For any words you write, follow https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing. No em dashes.
- The agreed copy is final. Don't reword it while doing art.
- Use American spelling and dates.
- The site doesn't mention that its scenery is AI-made. That is his decision. The Suitless card does say "AI-made art and music", and that stays.

## Decisions already made

| Thing | Decision |
|---|---|
| Place | The hero is Lake Pepin, so wooded river bluffs replace the snowy mountains |
| Headings | National Park, in `assets/fonts` |
| Reading text | Atkinson Hyperlegible Next, in `assets/fonts` |
| Accent | Kayak orange `#f58a2b`: buttons, links, progress bar, brackets |
| Cards | One pale paper, `#e9eee9`. No tape and no tilt |
| Tilt | Only the portrait, the phone screenshots and the small Cryptmas picture |
| Brackets | `{adam}` stays in the menu bar at all times |
| Kayaker | A jointed paper puppet moved in code. No frame-by-frame sprite |
| Dogs | Bernoulli (large, black) and Francis (small, black and white) by the fire |
| Corners | Grasses and rocks replace the ferns |

Section colors, in `css/site.css`: about `#0f2a3f`, work `#12324a`, stack `#143b3c`, builds `#17382b`, contact `#0b1826`.

## Generating the art

Adam has a Ludo.ai Pro account and an asset pipeline in his Suitless repo (a manifest plus a style anchor). Ask him where it is and whether to reuse it here. Never commit an API key.

He has reference photos of himself and both dogs. This repo is public, so keep those photos and all raw exports in `art-src/`, which is in `.gitignore`.

Use `assets/art/pines-a.webp` as the style reference for every piece. Make 3 or 4 versions of each. **Start with the bluffs and Bernoulli, and stop for Adam's OK.** If those two match the pines, do the rest.

Paste this at the start of every prompt:

```
Layered cut-paper craft, matte construction paper with visible fiber, crisp scissor-cut edges, soft shadow falling down and to the right, no outlines, no gloss, no text, plain white background, matching the reference image.
```

| # | Piece | Then add |
|---|---|---|
| 1 | Bluffs | Long, low river bluffs with rounded wooded tops and a few pale limestone faces, 3 overlapping paper layers in deep green and slate blue, very wide. |
| 2 | Bernoulli | Large dog lying down, side view facing left, head up. Curly black coat cut as small paper curls, long floppy ears, tan eyebrows and muzzle, scruffy beard, white blaze down the chest, cream lower legs, white paws, fluffy black tail with a white tip. |
| 3 | Francis | Small scruffy dog sitting, side view facing left. White coat with small black speckles, one large black patch across the back, dark gray and black head with a white stripe between the eyes, small folded ears, curled tail that is black at the base with a fluffy white tip, green collar. |
| 4 | Kayaker | Man seated in an orange kayak, side view facing right, dark curly hair, copper beard graying at the edges, browline glasses, gray jacket. No arms, no paddle. |
| 5 | Arms and paddle | Two separate gray jacket sleeves with hands, and one orange double-bladed kayak paddle, laid flat apart from each other. |
| 6 | Grasses, two versions | Clump of tall, thin prairie and shoreline grasses with a few seed heads, blades leaning slightly to one side, dark green, muted gold and brown. |
| 7 | Rocks | Three low, rounded shoreline rocks of different sizes, overlapping, layered paper in slate gray and blue-gray, with a small patch of moss. |
| 8 | Scales | Simple balance scales, brass and dark green, plain empty pans. |
| 9 | Marshmallow | One white marshmallow on a thin stick, side view. |

### Reject a version if

- it has black outlines, gloss, or a photographic look
- its shadow falls any way but down and to the right
- anything is fused, melted or doubled: paws, blades, hands, legs
- either dog doesn't look like the real one in the photos
- the cutout has a pale fringe or a gray haze on a dark background

Never mirror a piece to fill space or to make a second copy. Mirrored trees and a flipped cloud were the clearest AI signs on the old site.

## Files to deliver

All WebP with transparency, in `assets/art/`. Sizes are the final pixel width.

| File | Width | Replaces | Where |
|---|---|---|---|
| `bluffs.webp` | 2400 | `mountains.webp` | `.mountains` in the hero |
| `kayak-body.webp` | 900 | `kayak.webp` | `.kayak` |
| `kayak-arm-near.webp`, `kayak-arm-far.webp`, `kayak-paddle.webp` | match the body's scale | same | inside `.kayak` |
| `grass-left.webp`, `grass-right.webp` | 700 | `fern-a.webp`, `fern-b.webp` | `.fern.f1`, `.fern.f4` |
| `rocks.webp` | 700 | none | in front of the grasses |
| `scales.webp` | 400 | same name | court outcomes card |
| `bernoulli-night.webp`, `bernoulli-lit.webp` | about 560 | the dog painted into the ground | campfire |
| `francis-night.webp`, `francis-lit.webp` | about 300 | none | campfire |
| `marshmallow.webp` | 300 | none | campfire |

Delete each old file once nothing uses it. Give new classes real names (`.bluffs`, `.grass`) and drop the old ones.

## Hero

- **Bluffs** sit low and wide behind the hills, across most of the horizon. The mountains only covered the left. Keep the title clear of them at 1024 px wide, where the old peak ran into the "I".
- **Moon** (`moon.webp`): a star shows through inside the crescent. Move the star or cover it. The moon also has shadows on two sides.
- **Clouds**: `.cloud.c2` is `cloud-a.webp` flipped, so its light comes from the wrong side. Make a second cloud, or remove the flip.
- **Sky** (`sky.webp`): the torn edges along the top look like black cracks behind the menu. Crop or soften them.

### Kayaker puppet

Layer order, back to front: far arm, body and boat, paddle, near arm.

- Set `transform-origin` at the shoulder for each arm and at the middle of the shaft for the paddle.
- One stroke is about 4.5 seconds, the same as now. The paddle rocks from side to side, and each arm turns so its hand stays on the shaft.
- Keep the existing `bob-boat` rocking on the wrapper, and the scroll travel (`--run`) on `.kayak`.
- Animate `transform` only, stepped at about 24 frames a second like the rest of the site.
- The paddle must never cross his face.

## Campfire

The ground is two pictures stacked in `.camp-ground`: `camp-night` and, on top, `camp-lit`, which flickers. New pieces need both versions, or they will look pasted on. The script makes them:

```
python3 tools/night_grade.py piece art-src/bernoulli.png bernoulli X Y WIDTH
```

X, Y and WIDTH are in pixels of `camp-night.webp` (2430 x 884). The fire is centered at (494, 640).

- **The old dog is painted into the ground.** It fills about x 695 to 928, y 486 to 633. Paint it out of `campfire.webp` first, then run `python3 tools/night_grade.py campground`. Covering it with Bernoulli may leave its ears or tail showing.
- **Bernoulli** goes roughly where the old dog was, somewhat larger.
- **Francis** sits closer to the fire. He is about half Bernoulli's standing height, but Bernoulli is lying down, so check it by eye.
- On phones (`--h: 46vh; --side: .14`) the fire and both dogs must all be in view.
- The stick lying at about x 790, y 665 could go, or become the marshmallow stick.

### Things to tap

- **Dogs:** a tap makes the dog perk up (a small tilt or hop) and shows his name for about 2 seconds.
- **Marshmallow:** it browns in 3 or 4 steps as you tap, or slowly as you scroll in. The last step can catch fire. A tap after that gives you a new one.
- `.camp-ground` is `aria-hidden`, so put these in their own layer above it as real `<button>`s with labels ("Bernoulli", "Francis", "Toast the marshmallow"). At least 44 px, with a visible focus ring.
- `.camp-ground` and `.embers` ignore clicks already. Make sure nothing else sits on top of the buttons.

## One trip from lake to camp

At the moment there is no scenery between the hero and the campfire, only the section colors and a cut-paper edge between them.

| Section | Where you are | What to add at the edges |
|---|---|---|
| About | Near the shore | Water, grasses, rocks |
| Westlaw | On the surface, water getting shallower | Very faint ripples. Keep it quiet behind the screenshots |
| How I build | Shoreline | The empty kayak pulled up on the rocks |
| Projects | In the woods | Pines, fireflies |
| Campfire | Camp | Done, plus the dogs and marshmallow |

- The moon moves across the sky between the hero and the campfire, so time passes.
- Scenery stays at the sides and never behind text. Phones get less of it.
- The empty kayak needs one more piece: the boat without him. Generate it with the kayaker so the boats match.
- `js/scroll.js` already sets `--p` for each `[data-scene]` and `--lp` for each `[data-local]`. Use those before adding anything new.

## Performance and accessibility

- Read the comments in `site.css` and `scroll.js` first. They record fixes for real lag: no fixed full-page texture, shadows on the picture and never on the moving layer, stepped animation, and sections paused when off screen.
- Keep the hero's pictures under about 600 KB in total. The old kayak sprite alone was 404 KB.
- Give phones smaller versions with `srcset` or the `max-width: 820px, (pointer: coarse)` block.
- With reduced motion on, everything stands still and stays visible.

## Other jobs still open

- [x] Retake the Suitless screenshots that show the hero as "Wren". The hero has no name now. In `assets/suitless/`: `screen-battle`. In `assets/suitless/devlog/`: `battle`, `scene`.
- [x] (Already fixed in the game: the gold dot now shows only on new entries.) In the Suitless repo, the journal shows two bullets on every line. Fix that, then retake `journal`.
- [x] (Swapped for The Old Oak, `card-oldoak`.) Swap `card-masterpiece` in "A lawyer, an AI and a card game". It looks glossy and 3D beside the other two cards.
- [x] Replace the Cryptmas picture (`cryptmas.webp`) with a real screenshot of a puzzle.
- [x] Clean the specks off the Lionstone badge and export it larger than 240 px.
- [x] Adam confirmed (December 30, 2026) that the "ACR" tab and the "KM" icon in the Westlaw screenshots are fine to show publicly.
- [x] On phones, crop the Verify screenshot to the highlighted passage and its source so it can be read.
- [x] Remake `assets/share.jpg` (1200 x 630) from the finished hero, and update its alt text in `index.html`.
- [x] Moved to `../site-archive/` (outside the repo), December 30, 2026. The Sweater Vest Forecast and Home Gardens of Stillwater pages and their files stayed. Delete unused files once Adam agrees: in `assets/art`, `cards-fan`, `shoe`, `paper-stack`, `paper-grain`, `paper-cream`; `assets/suitless/screen-map`; and the leftovers from the old home page in `css/` and the root.

Not decided yet: Adam's own handwriting for a few labels, and an optional campfire sound that stays off until tapped. Ask before doing either.

## Check before you call it done

1. Look at the page at 390, 1024, 1440 and 2560 px wide, all the way down.
2. Zoom in on every new piece on its real background and look for fringes.
3. Tab through the page. The dogs and marshmallow work from the keyboard.
4. Turn on reduced motion and scroll again.
5. No console errors, no missing files, and no sideways scroll on a phone.

To run it locally: `python3 -m http.server 8000`, then open http://localhost:8000.
