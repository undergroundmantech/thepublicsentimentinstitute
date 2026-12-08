# The depth field: cinematic 3D without footage

Every "Higgsfield look" on the site is built in CSS and SVG instead. It is sharper on any screen, loads in kilobytes, never shows fake text, and can carry live numbers, which a video never can.

The classes live in `app/onpoint/onpoint.css` section 17. The React pieces live in `app/onpoint/ui/Depth.tsx`. You can see all of them on `/design-system`.

## The one rule: every scene is a stage of planes

Stack the layers back to front, always in this order:

| # | Plane | What it is | Class |
|---|---|---|---|
| 1 | Sky | A navy radial that is lighter at the top | `.op-stage` background |
| 2 | Light | A gold key light from above, plus a cool rim light from the side | `.op-beam`, `.op-beam--cool`, `.op-pool` |
| 3 | Floor | A grid on a 74 degree tilt that creeps toward the viewer, with a thin gold horizon | `.op-floor`, `.op-horizon` |
| 4 | Far shapes | Small, blurred 1.2px, and slow | `.op-plane[data-depth="far"]` |
| 5 | Mid shapes | Medium, sharp | `.op-plane[data-depth="mid"]` |
| 6 | Subject | The map, chart, number or headline | `.op-stage__subject` |
| 7 | Near shapes | Large, and the fastest to move | `.op-plane[data-depth="near"]` |
| 8 | Grain | Film texture, so gradients never band | `.op-grain` |

`DepthStage` writes three variables on the stage. Every plane reads them and moves by its own depth, and that difference is what reads as 3D:

- `--mx` and `--my` follow the pointer, from -1 to 1. Far planes move 10px, mid planes 22px, near planes 40px.
- `--p` is scroll progress, from 0 to 1. Far planes drift 40px, mid planes 80px, near planes 140px.
- If script never runs, every plane sits in its finished place.

## House rules that ride on every scene

- **Colors:**
  - The ground is navy `#06080f`. Gold `#e8c66a` is the only light color.
  - The brand gradient appears only on brand shapes: `.op-shard`, `.op-cube--brand` and the gradient headline word.
  - Party blue and red appear only where they carry data: maps, chart lines, pillars and bars.
- **Shading:**
  - Shadows are hard and stacked, like the Map Maker lift: `.op-lift` on SVG and `.op-extrude` on boxes. No glow and no neon.
  - A shape is shaded by its faces: the top is lit and gold tinted, the sides are two navy steps, and the bottom is near black.
- **Content:** no text inside shapes, no logos on shapes, and no fake interface. Real numbers sit on the subject plane.

## The recipes

### 1. Hero stage, used on home and the forecast landing pages

```tsx
<DepthStage full minHeight={640} shapes="default">
  <div className="op-wrap op-race-hero">
    <div>eyebrow, <h1 className="op-h1"><Words text="Every race." /> ...</h1>, lede, buttons</div>
    <Pedestal><UsMap source="model" labels={false} /></Pedestal>
  </div>
</DepthStage>
```

- **Planes:** beams, floor, a far ring and cube, a mid gradient shard and brand cube, a near ballot slab.
- **Motion:**
  - The headline enters with a staggered mask reveal, each word sliding up 70ms after the last. The trigger is entering view and the easing is `cubic-bezier(.2,.8,.2,1)`.
  - The states drop in left to right by longitude with a small overshoot, using `cubic-bezier(.2,1.4,.4,1)`.
  - The floor creeps toward the viewer once every 9 seconds.

### 2. Map on a pedestal, used for spotlight states, early vote and race pages

Wrap any map in `<Pedestal>`:

- a gold key light cone from above,
- a warm pool of light on the floor,
- an elliptical stage top with a dark skirt,
- the map extruded with `op-lift`.

For county maps, set `tilt` on `CountyMap` to get the 16 degree desk tilt and the lift. This is the look of the early vote spotlight graphics.

### 3. Timeline as a road, used for the life of a poll, election nights, candidate histories and what moved

```tsx
<Timeline3D stops={[{ when: "Day 1", title: "The questionnaire", text: "..." }, ...]} />
```

- **The road:** a gold center line on a 62 degree road that fades into the distance.
- **The stops:** stops alternate sides. The first stop is far, at 62 percent scale and 55 percent opacity. The last stop is near, at full scale and full opacity, so the eye travels from the distance toward the viewer.
- **Motion:** stops land far to near, 90ms apart.
- **Phones:** stops stack in one column and the road stays behind them.

### 4. Polling average on a plate, used for averages, approval and right track

```tsx
<PollingAverage title="Generic ballot" series={...} polls={...} events={...} depth />
```

- **The plate:** the chart lies on a plate tilted 18 degrees back, with a front lip.
- **The lines:** each line is drawn three times: a blurred cast shadow 10px down, a side ribbon 5px down at 45 percent opacity, and the line itself. Together they read as a raised ribbon.
- **The polls:** each poll is a faint dot at 38 percent opacity that sharpens on hover.
- **Reflection and pointer:** a 60px floor reflection sits under the plate, flipped and faded. The plate turns up to 4 degrees toward the pointer.
- **Motion:** the lines draw in over 1.3 seconds when the chart is built.
- **When to use it:** use `depth` on the one lead chart of a page, and the flat version everywhere else. Three tilted charts in one screen is noise.

### 5. 3D bars, used for records, seat counts and crosstab headlines

```tsx
<Bars3D bars={[{ label: "Senate", v: 91.4, shown: "32 of 35", color: "var(--op-violet)" }]} />
```

- **The cuboid:** each bar is a front face, a lit top made with `skewX(-45deg)` and a shaded side made with `skewY(-45deg)`.
- **Colors:** set `--c` per bar. Use party colors for party data and the brand blue, violet and gold for anything else.
- **Motion:** bars grow with a slight overshoot.

### 6. Poll pillars, used for a field of polls on a race page

`<PollPillars polls={[{ label, margin }]} />` stands one column per poll on a tilted floor. Height follows the margin and color follows who leads. It is the 3D cousin of a dot plot and works best behind a headline number.

### 7. Standees, used when a scoreboard or stat card stands in the field

Add `.op-standee` to turn a card 10 degrees toward the center with a hard floor shadow, or `.op-standee--r` for the mirror. Put two of them on either side of a map.

### 8. A curtain between sections, inside a page only

Use `.op-curtain` with three `<i>`. The slats fold from 70 degrees to flat as `--p` goes from 0 to 1. It is never a page to page transition, since the site has none.

### 9. A new shape

Build it from faces:

1. Make a container with `transform-style: preserve-3d`.
2. Add one `<i>` per face, each placed with `rotateX` or `rotateY` and `translateZ(half the size)`.
3. Light the faces with the shading order: top, front, side, back.
4. Give it `.op-shape` so it floats on the 14 second loop.
5. Place it with `--x`, `--y` and `--s`, and use `--fd` to offset its float.

### 10. Renders, added in v3

All six are CSS or SVG. None loads an image.

- **Sphere.** One element with three radial gradients: a hot spot at top left, the body tone, and a dark core at bottom right, plus a soft floor shadow. Tones are gold, chrome, navy and brand. `<Sphere size={150} tone="gold" />`.
- **Torus.** Three stacked layers of a conic gradient, each cut into a ring by a radial mask, tilted with rotateX. The top layer carries the highlight, the middle the body and the bottom the shadow. `<Torus size={200} thick={34} />`. It turns slowly and stops under reduced motion.
- **Ribbons.** Three SVG curves, each drawn three times: a wide blurred haze, a mid trail and a thin bright core that draws itself once on entry. Use them behind a hero render, never over data. `seed` changes the curves, `tone` picks gold or chrome.
- **Chrome wave.** One SVG surface filled with a metal gradient and a thin edge highlight. It sits at the bottom of a card and bleeds past it.
- **Spark.** A four point star from two crossed gradients. Use one or two per section at most.
- **Planet.** A state's real county results drawn inside a circle with a shade that makes it read as a sphere, a ring around it, two reticles and a zoom inset on one county. The inset finds the county box with getBBox and draws only that part of the map. Pass `focus` with a county FIPS code, or it picks the county with the most votes. The map drifts a little on a CSS animation; nothing redraws per frame.

Rules for renders: one hero render per page, renders sit beside or behind data and never on top of numbers, gold or chrome only, never a party color on a render.

## Performance and access

- **Budget:** at most 6 floating shapes and 1 depth stage per screen. Blur is only on the far plane.
- **What animates:** only transform and opacity, plus one `filter` on the map. Never box-shadow.
- **Phones:** the far plane is hidden and shapes shrink to 52px.
- **Reduced motion:** with `prefers-reduced-motion`, the floor, shapes and grain stop, the planes go flat, and every entrance shows finished.
- **Light theme:** the same world at noon. The floor and beams are paler, the beams multiply instead of screen, and the grain is lighter.

## Review before shipping, as a hostile reviewer

1. Does the subject read in one glance with the planes turned off?
2. Does any shape cross the headline or a number? If so, move the shape, not the text.
3. Is gold the only light, and is the gradient only on brand shapes?
4. Does it hold at 390px wide and in light mode?
5. Does every number trace to the accuracy record or the live feeds?
6. Does it still make sense with script off?
