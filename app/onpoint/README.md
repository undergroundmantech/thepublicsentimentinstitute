# On Point site system v4

This is the whole site redesigned from the On Point Map Maker. It is one stylesheet, one component folder and one asset folder, and it replaces the stack of older layers.

## What is in this folder

```
app/onpoint/onpoint.css        the system. Loaded last in app/layout.tsx so it wins everywhere
app/onpoint/DEPTH.md           the 3D depth field recipes: timeline, average, bars, pedestal, hero stage
app/onpoint/SCROLL.md          the scroll layer: engine, rest frame rule, six scenes, review list
app/onpoint/lib/ratings.ts     ratings scale (0 to 2 tilt, 2 to 6 lean, 6 to 12 likely, 12+ safe), colors, margin format
app/onpoint/lib/data.ts        loaders for public/onpoint/maps
app/onpoint/ui/                every component, exported from app/onpoint/ui/index.ts
app/design-system/page.tsx     the living style guide at /design-system, noindex
public/onpoint/brand/          P mark in white, gold, ink and gradient, lockups, favicon, social frame, grid tile
public/onpoint/maps/us.json    states, labels, electoral votes, 2024 result, On Point 2028 model, Senate and governor seats
public/onpoint/maps/counties/  one file per state: county shapes plus every result on file, and index.json
```

## What changes the moment this is pushed

1. **Every page reskins.** The legacy bridge in section 2 of `onpoint.css` points every old token at the new palette: `--bg`, `--ink`, `--gold`, `--dem`, `--gop`, `--rate-*`, `--county-*` and the rest. That covers the navy ground, the gold accent, the map maker rating ramps and the tan toss up. The most used old classes, like `.card`, `.eye`, `.lede`, `.pill`, `.tbl` and `h1`/`h2`, are restyled in place.
2. **New masthead and footer.** `Masthead` reads the same `navMenu.ts`, so every link survives. It has the gradient strip, the lockup, panel menus, a phone drawer and the live 2028 ticker. `SiteFooter` carries the pitch, the 2026 record and the link columns. The old `Navbar.tsx` and `Footer.tsx` stay in the repo untouched. To go back, swap the two imports in `app/layout.tsx`.
3. **Motion is on.** `OpMotion` turns on reveals and word masks only when script runs and reduced motion is off.

## Building a page with it, for the site chat

Rebuild one section at a time, top to bottom. Use these pieces:

| Need | Use |
|---|---|
| Section heading | `<div className="op-sec-h">` with `op-eye op-eye--sq` and `h2.op-h2`. The key phrase goes in `<span className="op-grad">` |
| Card | `.op-card`, and `.op-card--edge` in a `.op-grid` so the top edge cycles blue, violet, red and gold |
| Big number | `.op-stat` or `.op-kpi`, or `<Roll value>` for numbers that change |
| National map | `<UsMap source="model" />` or `<UsBoard />` for the whole map maker board |
| Senate or governor map | `<UsMap source="senate" />` or `source="governor"` |
| County map | `<CountyMap st="TX" office="sen" year="2026" tilt />` with `<MarginRamp />` and `<RaceResult race={...} />` |
| Polling average | `<PollingAverage title series polls events />`. Add `depth` for the one lead chart on a page |
| Poll list | `<PollTable rows />`. Gold Standard, R leaning and Excluded tags follow the site average policy |
| Ratings | `<span className="op-rate" data-r="R1">Lean R</span>` and `<RatingLegend by />` |
| Seat count | `<Scoreboard D R target />`, `<SeatBar t />` and `<Verdict t />` |
| Timeline | `<Timeline3D stops />` |
| Record or crosstab bars | `<Bars3D bars />` |
| Hero | `<DepthStage>` with a `<Pedestal>` subject. See `DEPTH.md` |
| Buttons | `.op-btn` with `--gold` for the one main action, `--ink`, `--ghost`, `--sm` or `--lg`, and `.op-seg` for toggles |
| Tabs | `.op-tabs` with `aria-current="page"` |
| Call to action | `.op-band` |

**Rules that hold on every page:**
- **Numbers:** leaned numbers only, and every record figure comes from the accuracy record.
- **Colors:** approve is green and disapprove is red. Party colors are used only on data. Gold is the only accent.
- **Brand:** no TPSI logo. On Point is nonpartisan.
- **Motion:** no page to page transitions.
- **Width:** check every page at 390px wide.

## Deploy

From the repo root in the Codespace:

```
unzip -o ~/onpoint_v102_site_system.zip -d .
git add app/onpoint app/design-system app/layout.tsx public/onpoint
git commit -m "v102: site system v2 from the Map Maker, depth field, new masthead and footer"
git push
```


## v3: the render layer

v3 keeps every v2 class and adds a render layer on top: chrome and gold display type, pure CSS spheres and rings, gold light ribbons, a county planet with a zoom inset, and page blocks built from four references Lester sent. Nothing here is footage or a generated image. Every render is CSS or SVG, so it is sharp at any size, themes with light mode and stops moving under reduced motion. The two Pinterest pin links could not be opened from here, so v3 works from the four screenshots.

### What each reference gave, and what it did not

| Reference | Take | Do not take |
| --- | --- | --- |
| Mr. L Production | Giant stacked headline with one accent word, a render breaking out of each service card, round arrow buttons on project cards, a numbered vertical process, a dark band with a spark | Orange. Gold is the only accent. No portrait photos of people |
| AV Digital Designer | Silver chrome headline type, a stat strip with line icons, a five step horizontal process, a chrome finish on the closing band | Sci fi chrome blobs for their own sake. Every render here sits next to real data |
| SPACED | A query bar under the hero, outlined stat boxes, state tabs, a planet with reticles and a zoom inset, a horizon at the foot of the page | Space photography and planet textures. The planet is a real county map |
| Pinterest motion boards | Type that moves on entry, objects arranged on an arc, layers at different depths | Looping motion on data, and any page to page transition |

### New parts

| Part | Class or component | Use it for |
| --- | --- | --- |
| Mega headline | `.op-mega` with `.op-chrome`, `.op-goldtext`, `.op-dot` | Home and landing heroes only, one per page |
| Display line | `.op-display` with an `em` in gold | Section heads |
| Kicker | `Kicker`, `.op-kicker`, `.op-kicker--spaced` | Line before a heading |
| Hero | `.op-hero3`, `__copy`, `__art` | Copy on the left, a render on the right |
| Buttons | `.op-pillbtn`, `--line`, `.op-playbtn`, `.op-roundbtn`, `--solid` | Pill calls to action, video, card arrows |
| Stat strip | `StatStrip` | Four record numbers under a hero |
| Stat box | `StatBox` | Two to four outlined numbers with a footer row |
| Object card | `ObjCard` with `top`, `ry`, `ty` | Services, products, three across |
| Project card | `ProjectCard` | A race with its county map as the art |
| Steps and flow | `Steps`, `Flow` | Numbered process, vertical or five across |
| Query bar | `.op-query` with `--n` | State, office and year pickers |
| Closing band | `CtaBand`, `chrome` for the silver finish | One per page, above the footer |
| Horizon | `.op-horizon3` | The curve of a planet above the footer |
| Renders | `Sphere`, `Torus`, `Spark`, `Ribbons`, `ChromeWave`, `Planet` | See DEPTH.md, section 10 |
| Icons | `Icon` | Line icons drawn on a 24 grid, currentColor |

### Light mode

v3 moves light mode to warm paper `#f2efea` with ink `#0d0e12` and a deeper gold `#b7791f`, so gold text passes contrast on paper. Chrome type turns to graphite on paper.

### Data rules still hold

Party colors stay on data only. Approve is green and disapprove is red. Every On Point number is leaned. The record figures in the stat strip come from the 2026 accuracy record and must be checked against it before they change.


## v4: the scroll layer

v4 adds scroll scenes on top of v3. One engine, `OpScroll` in ui/Scroll.tsx, writes CSS variables and the stylesheet does every move. The full recipes are in SCROLL.md, and every scene runs in page order at /design-system/scroll.

### What each reference gave, and what it did not

| Reference | Take | Do not take |
| --- | --- | --- |
| ProtoPie parallax desert | Headline sandwiched between layers, the foreground rising over it | Photo dunes. Our foreground is the forecast map on a curved ground |
| AirPods Pro film | A pinned stage where scrolling scrubs one object from a close shot to the full view, captions passing | Product hardware and white type on pure black. We stay navy and gold |
| Cosmos Studio | Full width condensed wordmark with a render standing in front, corner notes, round contact button | The faceless figure. Our render is a real county planet |
| Layered illustrated landscape | Ridges at several depths moving at several speeds | Cartoon trees and boats |
| Lake Thun hero | A chapter counter with a progress line, a scroll cue | Stock night photography |
| App showcase phones | Three phones rising into a fan | Pink and magenta. Any claim of an app store app |
| Mouse parallax Wonderland | Renders that drift with the pointer at different depths | Serif display type, floating teapots |
| Stacked phone cards | Cards that pin and stack, the one underneath sinking and dimming | The light grey palette |

### New parts

| Part | Component | Use it for |
| --- | --- | --- |
| Engine | `OpScroll` | Once in the layout. Progress bar and chapter rail come with it |
| Sticky scene | `Scene` with `len` and `rest` | Any pinned scroll scene |
| Beat | `Beat` with `a`, `b`, `out` | Words and chips that pass through a scene |
| Float | `Float` with `depth` | Pointer parallax for renders |
| Scroll cue | `ScrollCue` | First scene of a page |
| Sandwich hero | `SandwichHero` | Home and landing heroes |
| Wordmark | `GiantType`, `DaysTo` | Brand moments, state openers |
| Map film | `ScrollFilm` | Forecast and results maps |
| Card stack | `CardStack`, `Papers` | Services, steps, races to watch |
| Phone fan | `RiseFan`, `MiniCounty` | The site on phones |
| Ridges | `Ridges` | The closing scene above the footer |

### What changes the moment this is pushed

`OpScroll` is mounted in app/layout.tsx, so every page gets the thin progress bar across the top. Nothing else moves on existing pages until a page uses the scenes. The new route /design-system/scroll is noindex like /design-system.
