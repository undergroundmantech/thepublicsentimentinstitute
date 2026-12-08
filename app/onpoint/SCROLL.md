# The scroll layer, v4

Scroll scenes for onpointpolitics.us, built from the references Lester sent on Dec 8: the ProtoPie parallax desert, the AirPods Pro product film, the Cosmos Studio wordmark, the layered illustrated landscape, the Lake Thun hero, the app showcase phones, the mouse parallax Wonderland page and the stacked phone cards. Everything is CSS and SVG driven by one small engine. No footage, no scroll library, no page to page transitions.

See every scene in page order at /design-system/scroll.

## The engine

Mount `<OpScroll />` once in app/layout.tsx, after `<OpMotion />`. It is already there in this package.

It writes CSS variables and nothing else. CSS does every move.

| Variable | Where | What it is |
| --- | --- | --- |
| `--p` | a `Scene`, or any block with `data-op-scroll="view"` | 0 to 1. On a sticky scene it runs while the stage is pinned. On any other block it runs while the block crosses the screen |
| `--v` | blocks with `data-op-scroll="view"` | the same pass as minus 1 to 1, zero when the block is centered, for parallax |
| `--c` | each card in a `CardStack` | 0 to 1, how far the next card has slid over it |
| `--mx` `--my` | blocks with `data-op-pointer` | pointer position minus 1 to 1, mouse and pen only, never touch |
| `--op-page` | the root | 0 to 1 down the whole page, drives the top progress bar and the chapter rail |
| `--op-mast-h` | the root | the masthead height, so pinned stages clear it |

It also reads `data-op-chapter="Name"` on sections and shows the fixed chapter rail, 01 of 06, on wide screens.

Work done per frame: one requestAnimationFrame per scroll, only for blocks an IntersectionObserver says are near the screen, one getBoundingClientRect each. Nothing redraws React on scroll except the chapter rail when the chapter changes.

## The rest frame rule

Every rule reads its variable with a default, so with no script, or with reduced motion, nothing moves and every scene shows its rest frame:

- Sticky tracks collapse to one screen. Stages stop pinning.
- `SandwichHero` rests at the start, headline over the map. Every other scene rests at its end, fully built.
- Beats that fade out are only for words that pass by, never the only copy of a fact.

Check a new scene by turning on reduced motion: the page must still read top to bottom with nothing missing.

## The shells

- `Scene` takes `len`, the scroll track in screen heights times 100, so 300 is three screens of scrolling, and `rest`, 0 or 1. Keep `len` between 160 and 320. Phones get 80 percent of it.
- `Beat` takes `a` and `b`, the stretch of `--p` where it fades and rises in, and `out`, the stretch where it leaves.
- `Float` takes `depth`, pixels of travel with the pointer. Negative moves against it. Use two or three per scene.
- `ScrollCue` is the mouse outline with a falling gold dot. Only on the first scene of a page.

## The scenes and when to use them

### 1. SandwichHero, from the parallax desert

The headline sits between layers: sky, a far ridge, the headline, then the map on a curved ground in front. Scrolling sinks the headline and raises the ground over it.
Use for: the home page and the 2028 forecast landing. One word or year only, it is set at about a third of the screen width.

### 2. GiantType, from the Cosmos wordmark

Full width condensed type with a render standing in front of it, four corner notes and a round button. The two words part as the block enters and leaves.
Use for: a brand moment between scenes, a state page opener with the state's planet in front, an election night opener.
The corner countdown uses `DaysTo`, which fills in after load so server and browser match.

### 3. ScrollFilm, from the AirPods film

A pinned stage. The map starts as a steep close shot and pulls back to the forecast while three captions pass, the rating legend stacks in, and the tally lands.
Use for: the forecast landing, a Senate or governor map, a results night recap. Swap `UsMap` for `CountyMap` for a state film.

### 4. CardStack, from the stacked phone cards

Cards pin under each other; the one underneath shrinks a little and dims as the next slides over it.
Use for: services, the life of a poll, the races to watch, a candidate's record. Three to five cards. Each card's art is a real map, a real poll on `Papers`, or a render.

### 5. RiseFan, from the app showcase

Three phones rise into a fan as the section comes up. Each screen has a label, a title and real art.
Use for: showing the site on phones, the Weighting Room on phones, the Map Maker. Never imply an app store app that does not exist.

### 6. Ridges, from the layered landscape

Four ridges at four depths rise at four speeds into a closing call. The nearest ridge has a gold rim.
Use for: the last scene of a long page, just above the footer.

### Pointer parallax, from Wonderland

Any block with `data-op-pointer` moves its `Float` children with the mouse. It is on in the hero, the wordmark and the ridges. Touch screens never get it.

### Chapter rail and progress, from the Lake Thun hero

The rail shows the current chapter number, the total and the chapter name, with a gold line filling as you go. The bar across the top uses the brand gradient, the one brand element allowed to carry it here.

## House rules that ride on every scene

- Navy ground and grid, gold the only accent, Big Shoulders display, Barlow body, JetBrains Mono data.
- Party colors on data only. Approve green, disapprove red. Every On Point number leaned.
- Numbers on scenes come from live data or from the 2026 accuracy record, never typed in by hand for effect.
- No glow. No looping motion on data. The scroll cue is the one loop, and reduced motion stops it.
- One pinned scene per screen of content. Never two pinned scenes back to back without a normal block between them, or the page feels stuck.
- No page to page transitions.

## Review before shipping, as a hostile reviewer

1. Scroll the page fast on a phone. Does anything stutter, jump or leave a blank screen?
2. Turn on reduced motion. Does every fact still show?
3. Turn off script. Same question.
4. Does the page scroll sideways at 390 wide?
5. Is the headline readable in the first frame without scrolling?
6. Does every number on a scene trace to live data or the accuracy record?
7. Light mode: do the ridges, ground and cards still separate from the page?
