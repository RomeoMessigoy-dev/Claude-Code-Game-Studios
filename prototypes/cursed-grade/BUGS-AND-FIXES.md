<!-- PROTOTYPE - NOT FOR PRODUCTION -->
# Cursed Grade — Bugs and Fixes Log

Every bug found while building and running the game, what caused it, and the fix.
Runs were headless browser runs driven by scripted key presses, with a screenshot looked at after each.

## Fixed

| # | Bug | Cause | Fix |
|---|-----|-------|-----|
| 1 | Game froze with a blank screen ~5 s into a boss fight | Curse moves had no `pose`, so `Combat.startMove` read `m.pose[0]` of undefined and threw inside the step | `combat.js`: every pose read goes through a fallback `NOPOSE`; `step()` now catches any exception, logs it and keeps running |
| 2 | Enemies walked up to you and never attacked | `ai.cool` started `undefined`, so the attack timer never counted down | `ai.js`: `ai.cool` starts at a random 0.3–1 s |
| 3 | Banners (rank-up, zone name) never went away in some runs | Their timers advanced per draw frame, not per game step | `ui.js`: timers advance in `UI.update` on the fixed step |
| 4 | Quest tracker text ran outside its panel | Wrap width 30 too wide for the panel | Wrap at 25 characters |
| 5 | Tutorial tip covered the zone banner | Both drawn at the top centre | Zone banner at y 24, tip at y 64 |
| 6 | "LV 20" overlapped the HP label; the HP number overlapped the rank badge | HUD columns too close | Labels at x 88, bars at x 104, HP number drawn inside the bar |
| 7 | Far-away actors (a training dummy across the map) drawn inside a domain | Domain view drew every actor | Domain view draws only actors inside the barrier, plus the caster |
| 8 | Boss shadows huge and square | Shadow radius scaled with size without a cap | Radius capped (`min(1.3, scale)`) |
| 9 | Music stalled after the tab was in the background | The scheduler tried to catch up on every missed beat at once | `audio.js`: if behind by more than 0.25 s, skip ahead to now |
| 10 | A thrown NaN position could hang a draw loop | Pixel line and shape helpers looped over non-finite values | `util.js`: shape helpers ignore non-finite or huge values |
| 11 | Mastery levels did nothing | Technique damage didn't read mastery | `player.js`: technique damage multiplied by `Prog.masteryMul` |
| 12 | The tutorial "dodge 3 times" step never completed | Dodge didn't report a quest event | Dodge start fires `Quests.event('dodge')` |
| 13 | Preset summons and allies crashed on their first move | `getMove` didn't look up an ally's own move | `getMove` reads `a.moveDef` for allies and `def0.moves` for enemies |

## Test hooks (left in for testing; they work in any save)

| Key | What it does |
|---|---|
| ` (backquote) | Spawns a curse pack next to you |
| \ (backslash) | Spawns the next boss next to you |
| = (equals) | Switches to the next cursed technique, refills CE and clears burnout |

## Runs done (all ended with no errors)

1. Tutorial keys: the training ground, dummies, the J/K combo.
2. Boundless Orbit preset: Endless Orbit domain cast, its cinematic and its sure-hit.
3. Lagging Fist preset against a pack: a 36-hit combo, the Crimson Spark zone, and a domain.
4. Every boss spawned and fought: Relic Glutton and Nuru killed.
5. Level-1 player against a pack: died, lost 10% yen, respawned at school.
6. All bosses at once, with domains, the menu tabs and pause.
7. All 20 techniques cycled, each casting all four abilities against packs, for 106 seconds.

## Not done or thin (honest list)

- **No true 3D.** The game is 2D isometric pixel art throughout. No voice acting either: grunts and shouts are synthesised tones.
- **A domain clash** (both sides expanding at once) is built but no run has triggered one. Neither have the shops, building interiors or the full six-mission story to the end.
- **NPC schedules are thin**: civilians walk between a few spots by hour and go home at night, and nothing more.
- **Some sound names are silent**: any effect without a synth recipe plays nothing rather than erroring.
- **Bosses look generic**: most story bosses are recoloured human figures.
- **Unused**: the "house" interior exists but no door leads to it.
- **No online play** and no controller support.
- **Balance is guessed**: XP curve, damage, the Crimson Spark window, the domain costs, talent multipliers, clan bonuses and the custom point budget have not been tuned by playing.

## Iteration 1: clans, talent, cursed-energy stats, people, six-page creator, touch layout editor

### Fixed

| # | Bug | Cause | Fix |
|---|-----|-------|-----|
| 14 | Touch controls would have thrown on every phone at start | `touch.js` still read `tune.touchStick` and `tune.touchButton`, which the new phone/tablet config keys replaced | `touch.js` rewritten on `touchUnitPhone/Tablet`, `touchStickPhone/Tablet`, `touchTabletMin` |
| 15 | Relationship tiers showed the wrong name above Friendly | Tier index read past the end of the list | `lore.js`: index clamped with `Math.min(4, ...)` |
| 16 | Ending a spar stopped the music for good | The spar end called `Sound.music(null)` | The spar end fires `Quests.event('spar', ...)` and leaves the music alone |
| 17 | On phones the button strip covered the zone name and the tutorial tip | The strip sat on the game's top line | When the black side bar is wide enough the strip becomes a column in it; tablets keep it in the bar above the game |
| 18 | The CHARGE label was cut off | Label font too big for six letters | Font size steps down for five- and six-letter labels |
| 19 | One mentor and one boss looked like the series' characters | White hair, blue eyes and a blindfold; a bun with stitches | New hair, eyes and accessories |
| 20 | The first build used the series' characters, techniques, domains, places and items | Built straight from the request's names | Every one replaced with an original name, and the 24 presets with original people and looks; the mechanics are unchanged |

### Runs done (all ended with no errors)

8. Creator, desktop: all six pages, appearance rows changed, per-page reroll of clan, technique, talent and stats, switch to custom, custom clan and stat spending, summary, start. The origin carried into play.
9. Play, desktop: talk to a mentor (choice menu), train a stat (+1, then "tomorrow"), spend a stat point in ORIGIN, PEOPLE and TECHNIQUE tabs, spar to the stop (win counted, tier rose to Friendly), recruit a companion (follows you), a roster boss in its ring defeated (unique drop), save, reload: origin, relationships and companion all came back the same.
10. iPhone 13 landscape emulation: 21 buttons, no overlaps, joystick moved the player, HIT/HEAVY/DASH/JUMP/1/LOCK/CHARGE pressed, editor: HIT dragged, sized up, opacity down, saved, reloaded with the same layout; Cancel kept the saved layout; the creator opened by touch.
11. iPad Pro 11 landscape: tablet layout chosen by itself. iPhone portrait: the turn-sideways hint. Desktop: no touch overlay.
12. The one-shot play run through the creator into play, and an 800x450 window.

### Not done or thin (honest list)

- **Clan missions and personal missions** are registered and start from the talk menu, but no run has finished one.
- **Not every one of the 38 people** has been visited in a run; the checks used one mentor, one sparring partner, one companion and one roster boss.
- **Learning an art from a mentor** needs a closer bond; the run saw the locked option, not the unlock.
- **Companions** follow and fight in the city; going into the subway or rooftop with one has not been run.
- **Touch layout editor**: drag, size, opacity, reset, save and cancel are tested; very small phones (under 640 px wide) have not been tried.

## Iteration 2: animation, move and domain effects, original boss designs, bigger map, destruction, clashes

### Fixed

| # | Bug | Cause | Fix |
|---|-----|-------|-----|
| 21 | Every curse and boss had at most 100 health (Akuro was meant to have 6,400) | `makeActor` kept its default `maxHp: 100` because enemies are spawned with `hp` only | `maxHp` now comes from what the spawn passes, else from `hp`. `enemyHp` in `config.js` went from 1 to 0.45 so fights stay near what was played |
| 22 | The map tab still said "Jujutsu High" and "Tokyo" | Missed by the iteration 1 rename | Labels now read Hollowpine Academy and Kagehara, plus the five new regions |
| 23 | Two accessories and a domain rule still echoed one of the series' characters (a blindfold, face markings, a domain that froze everyone) | Left from the first build | Blindfold became a monocle, the markings became freckles, Endless Orbit now slows and drags enemies into orbit |
| 24 | A bigger map would not fit one canvas on a phone | The ground was pre-rendered into one canvas of (w + h) x 16 pixels | The ground is cut into chunks of at most 2048 x 1024 |

### Runs done (all ended with no errors)

13. Every boss and the redesigned curses side by side, zoomed in.
14. The five new regions visited, region names and shrines checked, each shot.
15. A heavy into a curse's wind-up: clash started, J mashed, clash won, the curse staggered and took the winning blow.
16. An ultimate: the cut-in held the world, then the release with an impact frame and speed lines.
17. A tree broken: it toppled, landed, left a trunk on the ground.
18. Your domain next to Akuro: he counter-unfurled, the domain clash ran, your domain won. Then his Red Abattoir with its altar.
19. The iteration 1 runs again (creator, mentor, spar, companion, roster boss, save and reload; iPhone and iPad touch layouts and the editor): same results.
20. The one-shot play run through the creator into play, and an 800x450 window.

### Not done or thin (honest list)

- **The bosses are original designs, not the series' characters.** That part of the request was not built.
- **Buildings do not crumble.** Props break, topple and explode; walls and houses stay standing.
- **Clashes between two non-player fighters** (a companion and a curse) do not happen; one side of every clash is you.
- **The new regions** have shrines, curses and props but no story missions or people of their own yet.
- **Balance** with real enemy health has only been measured (hits to kill), not played through to Akuro.
- **The impact frame** needs canvas filters; Safari before 18 gets a plain grey frame instead.


## Iteration 3: good, neutral or evil paths, Zero Energy, the trait bug, a bigger phone screen

### Fixed

| # | Bug | Cause | Fix |
|---|---|---|---|
| 25 | On a phone, a trait picked in the creator came out randomized in the game | The joystick sends up or down and sideways in the same moment. Scrolling past ORIGIN METHOD with a little sideways drift switched it back to random, which rolled a whole new origin. Drifting over CLAN or TRAIT changed them too | The creator reads one direction a step: a scroll never changes the row it lands on. On menus the joystick sends only its strongest direction. Switching the method keeps each method's own origin, so going back to CUSTOM restores your picks. RANDOMIZE EVERYTHING needs a second press |
| 26 | The Cursed Energy page showed only numbers ("> 4"), with no stat names or bars | The stat rows had no label, so they were drawn as buttons | Stat rows are drawn as stats: name, bar and value |
| 27 | A stat of 0 counted as 4 | `Lore.stat` used `value \|\| 4` | Only a missing value falls back to 4 |
| 28 | On a phone the game sat between two black bars, small | The screen was fixed at 16:9 | The logical screen widens to the phone's shape (up to 1760 x 720) and the world is zoomed 130% on phones. A phone held upright turns the game sideways. All three are in Settings |
| 29 | On a phone the creator could only be worked with the joystick, and the fight buttons covered it | Touch input was keys only | The creator's rows, < > buttons and tabs are tapped, as are the title's options. The fight buttons hide on the title, the creator, the pause screen and the TAB menu |
| 30 | The top button strip covered the area name once the game filled the screen | It sat at the top centre | In play it sits under the status panel; on menus it returns to the top edge |

### Runs done (all ended with no errors)

21. Creator on a desktop: a custom trait picked, a down-and-sideways press in one step (only the row moved), CUSTOM to RANDOMIZED and back (the trait kept), reserves lowered to 0 (Zero Energy and body arts), the Evil path, CREATE: in the game the trait, path, 0 CE and body arts held.
22. Creator on an iPhone 13 held sideways, by taps only: NEW GAME tapped, the CLAN tab, CUSTOM, Zero Energy, then into the game: the trait held. The joystick moved the sorcerer.
23. An iPhone 13 held upright: the game turned sideways and filled the screen, the joystick steered in the turned frame.
24. The three paths: a weak curse targets a Good or Neutral sorcerer and ignores an Evil one; yen, shop prices, technique damage, CE on kills and mentor warmth differ as written; a sorcerer hunter attacks an Evil sorcerer.
25. A desktop window 1600 wide: the game fills it.
26. The iteration 1 and 2 runs again (mentor, spar, companion, roster boss, save and reload; iPhone and iPad layouts and the editor): same results.

### Not done or thin (honest list)

- **The bosses keep their original names and designs, not the series' named characters.** That part of the request was not built.
- **Your path is chosen once, in the creator.** Deeds do not move you between good and evil yet.
- **Sorcerer hunters** use the curse user's fighting AI with sorcerer techniques; they have no story of their own.
- **Turning the game sideways** is tested in a phone-sized browser, not on a real iPhone; if it misbehaves, Settings turns it off.

## Iteration 4: saving, swimming, breaking buildings, cinematic beats, more clans, special grade tools

### Fixed

| # | Bug | Cause | Fix |
|---|---|---|---|
| 31 | CONTINUE always put you back at the last shrine or the academy, at morning | The save kept no position or time of day; it was written only at shrines and by SAVE NOW | The save keeps your zone, position and time of day (not inside a boss fight, domain or ring). It autosaves every 40 seconds in calm moments and saves when you quit to the title, close the tab or switch away |
| 32 | Weapon traits did nothing: the Veilcutter's "ignores defence", the Nullpoint Spear's "cancels shields and summons", the Drake Cleaver's "stores impact" | The traits were written on the items but no code read them | arms.js applies them on every hit: pierce ignores defence, nullify strips armour and borrowed bodies and hits summons four times as hard, the cleaver stores a quarter of each light hit and lets it go on the next heavy |
| 33 | Trains, tanks, shelves, counters and beds could not be broken | They had no HP | They have HP now; trains and tanks take a lot |
| 34 | The shop and the ITEMS tab ran off the bottom of the screen with a long list | Every row was drawn | Both scroll with the selection and show MORE markers |

### Runs done (all ended with no errors)

27. Swimming: walked from the shore into a pond and swam (sprite low in the water, ripples, splash); J in the water does nothing but a note; four seconds in deep water with no stamina cost HP.
28. Save and continue: saved at a spot, reloaded the page, CONTINUE put the sorcerer at the same spot and time of day; an autosave was written after 42 seconds of calm.
29. Account save, with a stand-in for the Claude page: three quick saves sent one write to `data/users/<id>/save`; with this device's save wiped, the title still offered CONTINUE and it landed at the saved spot.
30. Buildings: at level 1 a heavy on a tier 2 building said "TOO STURDY: POWER 1 / 12" and did nothing; at level 20 it cracked, then collapsed in a slow-motion beat with letterbox bars, the ground became walkable with rubble, its door closed, and the next day, far away, it stood again.
31. All eleven weapons against three tough curses: each trait showed (release, pierce, nullify, crescent wave, chain pull, quake, echo, burn, pins and lance, chain lightning).
32. Kill cam: the last of three curses went down in slow motion with CLEAR; a cinematic beat never starts or draws over a shop or menu.
33. 400 random origins: all thirteen clans appear, weighted by rarity.
34. The iteration 1 to 3 runs again (creator, trait, paths, phone, save and reload): same results.

### Not done or thin (honest list)

- **The clans and weapons are original.** The series' own clans and special grade tools were not built; six new houses and eight new tools were made instead.
- **The account save was tested with a stand-in,** not inside Claude itself. Outside Claude the game saves on the device only.
- **Fallen buildings are not kept in the save:** reloading the game rebuilds them all.
- **Curses cannot swim:** they wait on the shore, and the ranged ones still shoot.
- **Collapses are drawn as the building sinking into its footprint;** there are no falling chunks of wall.
