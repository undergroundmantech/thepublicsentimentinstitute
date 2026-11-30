# Campaign 2028 game systems

Version 0.9, November 30 2026. Built by On Point Politics.

## Architecture

The game is a pure state engine with a React shell on top.

| Layer | Files | Job |
|---|---|---|
| Engine | app/play/y28/engine28.ts | Primary state PrimS, general state GenS, the Game wrapper, margins, turnout, polls, results |
| Systems | app/play/y28/next28.ts | The twelve systems below, all pure functions over the same state |
| Screens | App28.tsx, Prim28.tsx, Gen28.tsx, Scenes28.tsx, Next28UI.tsx | The phases, the tabs and the election night scenes |
| Shared pixel UI | app/play/px/ | Buttons, maps, the night board |
| Editor | app/play/editor/ | The scenario editor |
| Data | public/play/2028.json, public/play/content/ | The model year and the content packs |
| Test | scripts/play/balance.ts | The balance bot |

Rules every change should keep:

1. State is plain JSON. No classes, no functions, no Dates inside it. That is what makes save, load, the run file and replays work.
2. Randomness only comes from the seeded rng on the Game, through E.rand. Never Math.random inside the engine.
3. Every player action goes through the run and commit pattern in Gen28 and Prim28: copy the state, call one engine function, log it, commit. New actions should do the same.
4. The engine never touches the DOM. Only the files ending in .tsx do.

## The twelve systems and where each lives

| # | System | What it does | Code |
|---|---|---|---|
| 1 | Issue positions | Fifteen positions from the voter model. Each state reacts through its own fx row, so a move can win Arizona and cost Pennsylvania. One rollout a week, at most one step per issue, two days of candidate time. Moving away from your start costs a flip flop penalty, moving away from your party cools your base | next28 platOf, natFx, platRD, setPlatform. Screen PlatformPane. The margin hook is marginsRD in engine28 |
| 2 | Commission polls | Pick a state and a sample of 300, 600, 1,000 or 2,000. Cost is 0.3 million plus 900 per voter, times your manager's poll factor. Error is 52 over the square root of n. Your own read of a state fades in about two weeks | POLL_N, pollCost, pollSdN, commissionPoll. Screen PollOrder |
| 3 | Voter personas | Six composite voters in each of 14 battlegrounds. Each stands for a real group of respondents. Names are invented. The lean moves with your campaign in that state and with your platform, measured from your own start | personasNow, issueDims. Screen VotersPane |
| 4 | Election night order | States report in their real order and the late count shifts the way it really does: mail heavy states move late toward Democrats, Arizona moves late toward Republicans | LATE_COUNT, lateShift. Used in Scenes28 |
| 5 | Opponent personalities | The rival is aggressive, cautious or populist, picked from the seed. The style sets how often it attacks, where it spends and what it says | STYLES, initStyle, rivalWeek |
| 6 | News cycle | One story a week, with heat. Ride it for two days when voters side with you, change the subject for 15 stamina when they do not. Bad crisis outcomes leave a scar that fades | dealNews, newsEdge, rideNews, dodgeNews, addScar, newsWeek. Screen NewsPane |
| 7 | Primary expectations | The press sets a number for you in each contest. Beating it moves money and momentum more than winning, most of all early. You can spend a day lowering the bar | expectation, lowerBar, afterContest. Screen ExpectBar |
| 8 | Reelection and full term | After a win, the first hundred days decide approval at the end of the term, which sets the 2032 national environment. Run again against the other party's next strongest candidate | termOf. Screen TermCard, wired in App28 |
| 9 | Data file content | Cards and crises load from JSON packs at start, so writers can add content without touching code | loadPacks, public/play/content/index.json |
| 10 | Scenario editor | Make your own candidate with a home state and strength, save it in the browser, export and import JSON. The Workshop path for Steam reads the same JSON | app/play/editor, loadCustom, saveCustom, withCustom |
| 11 | Seeded runs and replay log | Every action is logged with its week. Save a run file and load it back, or share a seed | logAct, runFile, readRun. Screen RunFileBar |
| 12 | Balance bot | Plays thousands of seeded games with seven strategies and flags any strategy more than 15 points above the rest | scripts/play/balance.ts |

All the system state lives in one optional field, GenS.nx, plus PrimS.ex for the primaries. An old save without them still loads.

## Data schema

public/play/2028.json holds the model year. Two keys feed the new systems. Both are aggregates only. There are no respondent rows, no names, no addresses and no voter IDs anywhere in the game data.

```ts
plat: {
  dims: { k: string; l: string }[];             // the 15 issues, key and label
  scale: unknown; note: string;                 // how a step is sized, and a plain note
  pos: { D: Record<string, number[]>;           // each candidate's position on every issue, -2 to +2
         R: Record<string, number[]> };
  fx: Record<string, number[]>;                 // per state, the margin effect of one step on each issue
  lean: Record<string, number>;                 // per state baseline
}
personas: Record<string, {                      // 14 battleground states, 6 each
  n: string; g: string; age: string;            // invented first name, sex, age band such as "30-44"
  race: string; edu: string;
  v24: string;                                  // 2024 vote or "Did not vote"
  top: string; outlook: string;                 // top issue and political outlook of the group
  share: number;                                // percent of the state's voters this group stands for
  lean: number;                                 // margin lean, positive for the Democrat
  fx: number[];                                 // how one step on each issue moves this group
  real: number;                                 // how many real answers sit behind this persona
}[]>
```

Positive margin numbers favor the Democrat throughout the engine. The screens flip them to the player's side.

## Adding a content pack

1. Write a JSON file in public/play/content/, for example season-2028.json:

```json
{
  "id": "season-2028", "name": "The 2028 season", "about": "What this pack adds.",
  "cards": [
    { "id": "pk28-rail", "k": 8, "when": "both", "title": "A rail strike",
      "prompt": "Freight workers walk out the week before Thanksgiving.",
      "opts": [
        { "label": "Back the workers", "say": "Pay them and end this.", "pos": -1.0 },
        { "label": "Order them back", "say": "The country cannot stop.", "pos": 1.0 } ] }
  ],
  "crises": [
    { "id": "pk28-bridge", "title": "A bridge collapse", "prompt": "A bridge falls in {me}'s home state.",
      "opts": [
        { "label": "Fly in today", "say": "I am on my way.", "risk": 0.1, "base": 0.1, "up": 0.2, "dn": -0.3 } ] }
  ]
}
```

In a card, k is the index into the issues list in 2028.json, 8 is energy and 1 is health care, and pos is where the answer puts you on that issue. In a crisis, risk is the chance it goes badly, base is the sure effect, and up and dn are the good and bad outcomes. {me} and {op} fill in the candidate names.

2. Add the file name to public/play/content/index.json under packs.
3. Reload. Packs merge on top of the base deck. Use a new id to add, the same id to replace.

Copy season-2027.json for the exact field names the engine reads.

## The balance bot

```
npx tsx scripts/play/balance.ts 40 lean
```

The first number is games per strategy and side, the second is the difficulty. It prints a win rate for each strategy on each side.

Findings at 40 games, lean difficulty:

1. Democrats win about 75 to 93 percent. Ground game is best at 93 percent, 13 points above doing nothing. No strategy runs away from the others, so nothing is broken.
2. Republicans win about 0 to 3 percent. Playing the Republican is close to unwinnable, because the game starts from the model's real 2028 year, which leans Democratic. This is the biggest design problem left.

Fixes to try, one at a time, rerunning the bot after each:

1. A Balanced difficulty that starts the national environment at even and keeps Realistic as the model year.
2. A small handicap for the trailing side: cheaper ads or more stamina.
3. Scenario starts such as a recession or a scandal that move the year.

## Notes for advancing the UI

1. Keep the engine untouched where possible. Every screen reads state and calls engine functions, so a new UI can replace any .tsx file without changing results.
2. The look lives in app/play/play.css and app/play/y28/play28.css. The new panes use nx dash classes, all at the end of play28.css.
3. Approve and disapprove, gains and losses, use green and red. Party blue and red are for candidates and the map only.
4. Fonts ship from npm through app/fonts.ts in the standalone app so the game runs offline, which the Steam build needs.
5. For Steam, wrap the built app in Electron or Tauri, map the run file and the editor's JSON to Steam Cloud and Workshop, and replace app/lib/ev.ts with Steamworks stats.
6. Do not show the On Point weighting or how the model is built. The game ships with model outputs only.
7. Ads are off in the game. Keep GAME_ADS false in app/play/y28/ads28.tsx.
