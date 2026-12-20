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

## Iteration 5: technique codex, mastery stages, vows, attributes, interactions, ten new techniques

### Fixed

| # | Bug | Cause | Fix |
|---|---|---|---|
| 35 | Echo Pact's guard showed a series character's name when it blocked | A leftover popup text | It says GUARDIAN |
| 36 | A Nullpoint Spear and a Zero Energy body bounced off technique guards (Orbit Wall, Coil guard) like everything else | The guard check ran before anything could pass it | Hits marked nullify, and a Zero Energy body's strikes, skip technique guards |
| 37 | Thornbloom's Seed Scatter did more damage than most ultimates against a clump of curses | Three seeds each hit everything near them at 1.3x | Seeds hit at 0.8x in a smaller circle; they still root |
| 38 | A technique with no domain said only "No domain" | One short message for every case | It explains the technique trades its domain for strength elsewhere and points to the CODEX page |

### Runs done (all ended with no errors)

35. Every ability of all 30 techniques, cast one by one at three tough curses: all 120 started and each did something real (damage, a status, a summon, a buff, movement, a wall, rot stacks or odds). The ones with no damage are the support abilities (buffs, marks, walls, Tidepool, Bloom Field, Swap Strings).
36. Swap Strings with a puppet out: you and the puppet traded places.
37. Wet: frost on a soaked curse lasted 2 s instead of 1 (DEEP FREEZE); fire on a soaked curse went out (STEAM); soaking a burning curse put the fire out.
38. Rot and echo: a 100 hit on a curse with 60 defence did 49; with 10 rot, 77; tuned with echo, 64.
39. Jackpot: an ability cost 0 CE during a jackpot and 12 CE after.
40. Mastery stages: levels 0, 2 and 4 gave Beginner, Intermediate and Advanced; levels 6 and 8 stayed at Advanced until Grade 2 (then Expert) and 3 bosses (then Master). At Advanced the extension fired (Weightfall's first ability did 61 against 37 without it). Expert cut the ultimate from 70 CE to 47 and its cooldown from 32 s to 24 s. Master gave the +35% ultimate buff.
41. Domain clash: the same eight presses pushed the meter to -0.81 at refinement 4 and to -1.00 (a win) at refinement 6.
42. Vows: Glass Vow made techniques x1.3 and damage taken x1.25; a second vow the same day was refused; the next day Sealed Barrier refused Domain Unfurling and cut costs; Cornered Vow gave x1.4 below 30% HP and x0.85 above 70%.
43. Keen Senses: +10% critical chance and cursed energy at 60%.
44. Guards: Living Coil's block caught a technique hit (0 damage); the same hit with a nullifying weapon went through.
45. The six new domains, each against two curses for six seconds: Deepwell slowed, Overgrowth rooted and bled, Abyssal Tide soaked, Mould Cellar stacked 4 rot, Fortune Hall raised the odds to 0.39, Endless Concert tuned and dazed.
46. Save and continue kept the vow, mastery and technique.
47. The TECHNIQUE tab's six pages (ABILITIES, CODEX, MASTERY, VOWS, ATTRIBUTES, RULES) drawn and paged with A and D.
48. The iteration 1 to 4 runs again (play, phone, trait, paths, swimming, buildings, weapons, account save): same results.

### Not done or thin (honest list)

- **None of the series' own techniques, extensions, domains, characters or signature moves were built,** and their users are not named. The ten new techniques, six new domains, vows and Keen Senses are original. The database covers the 30 techniques in this game.
- **An extension is one follow-up on the first ability,** not a new ability; each technique has one.
- **Mastery stages unlock by use plus story gates** (Grade 2, three bosses). Mentors do not train mastery yet.
- **Bosses and sparring partners do not use the ten new techniques;** only you can have them, by rolling or picking one.
- **Four new techniques have no domain** (Marionette Works, Stonecall, Living Coil, Burst Flesh), on purpose, as the codex says.
- **The new abilities use the existing hand-drawn poses and effects,** each with its own shapes and colours; there are no new full-body animations per ability.
- **Hit-stop on heavy hits pauses delayed effects,** so a follow-up can land later than its stated delay in a busy fight.

## Iteration 6: the menu on phones

### Fixed

| # | Bug | Cause | Fix |
|---|---|---|---|
| 39 | On a phone you could open the TAB menu but never reach SKILLS (or any tab but STATUS), so no skill could be learned | Tabs changed only with the Q and E keys, which have no touch button, and the joystick's touch zone covered the left half of the menu, swallowing taps | Every tab, skill, technique page, vow, item, stat, setting and shop item is tapped directly (once to pick, again to learn, use, spend, swear or buy); < and > step through tabs and X closes; the joystick zone steps aside while a menu or shop is open |
| 40 | The touch buttons along the top covered the menu's row of tabs | The menu sat at the same height | On phones the menu sits lower, under the buttons |

### Runs done (all ended with no errors)

49. iPhone held sideways: MENU opened the menu, a tap on SKILLS opened the skill tree, two taps on Tough Body learned it (5 SP to 4), a tap on the VOWS page and two on Glass Vow swore it, X closed the menu and the joystick came back, two taps in the konbini bought an item (5000 yen to 4840).
50. The same on an iPhone held upright (the game turned sideways): same results.
51. Desktop keys, the phone layout test, the creator and trait tests and the iteration 5 systems test again: same results.

### Not done or thin (honest list)

- **Menu text stays the size it is on a computer,** so it is small on a phone; the rows are tappable but close together.
- **Long lists (items, attributes) scroll by tapping the last row you can see,** not by swiping.

## Iteration 7: combat identity and enemy minds

### Fixed

| # | Bug | Cause | Fix |
|---|---|---|---|
| 41 | Curse users, sorcerer hunters, companions and sparring partners never cast a technique | They spawned with 0 cursed energy, so every cast failed its cost check | They spawn with `enemyCe` (150) and regenerate it |
| 42 | Boss phases made bosses faster and hit harder, not smarter | Each phase multiplied speed and damage | Phases now change behaviour (study, press with combos, frenzy with charges and arena hazards); speed and damage stay |
| 43 | A foe could never block a single light attack | Your wind-ups (0.05 to 0.12 s) are shorter than any foe's reaction delay (0.13 to 0.45 s by tier) | Foes read a string of strikes instead, and guard, parry or step out of it; this is a read, so it can be wrong |
| 44 | A string of light attacks kept a trained foe stunned until it died | Each hit restarted its hit-stun | Curse users, sorcerers and special grades burst out after about 2 s of stun (sooner on higher tiers) and raise a guard; then they wait several seconds before they can do it again |
| 45 | Up to 5 foes could swing at you at once with a 2-foe limit | The scheduler handed out roles, but ranged shots, counters and combo follow-ups ignored it | A hard cap: no more foes swinging at you up close than the tier allows, plus one into a clear opening |
| 46 | The new mastery page would have crashed on open | It still read the old story gates that iteration 7 removed | It reads each stage's feat and shows its progress |
| 47 | A boss's state was blank for its first moments | New foes had no AI state until their first decision | Every foe starts in idle |

### Runs done (all ended with no errors)

52. A pack of six (two Grinners, Long Arm, Crawler, Spitter, Curse User), 25 s: seen fight, observe, reposition, retreat, technique, recover, approach and counter; roles press, wait, flank and ranged; 31 warnings; at most 3 swinging at once (2 tokens, plus 1 into an opening).
53. Light attacks every 0.23 s against a Sorcerer Hunter: it guarded, parried you into a stun, counterattacked and broke out of a stun-lock once in 8 s.
54. Hex Warden with two fighters, 20 s: it stayed behind the line, warded the front fighter 3 times and mended the hurt one 2 times; the curse users cast 6 techniques.
55. All six bosses, 40 s each, health dropped to 60% and 30%: every one showed its intro line, phase popups, its arena ring and THE ARENA CHANGES at its last phase; feints, the clap swap, the kiln forms, the charge, the finisher (DEVOURING SLAM, PYRE ARROW) and hazards were seen.
56. Companion under each of the six commands: defend and assist kept it next to you, attack and follow fought, retreat backed it off.
57. The same fight at each of the five tiers: no errors; tells, reads and damage taken changed with the tier.
58. All 30 techniques: strikes and all four abilities three times on three targets; each signature's hotbar line read live (EDGE, HEAT 99, STRAIN 17, 5 CROWS, ODDS 38%...), feats counted and mastery points came in; Copy took a curse user's technique and spent it on slot 3.
59. 20 foes at once with drawing: 16 ms a step.
60. The earlier regression runs again (desktop, phone, iPad, creator and traits, saving, swimming, wrecking, all bosses, every ability, the phone menu): no errors. The iteration 5 systems run now shows stages waiting for their feats, as intended.
61. The one-shot play run at 1280x720 and at 800x450: no errors.

### Not done or thin (honest list)

- **Enemies have no new animations of their own for the new states;** they reuse the existing poses (block, dodge, sign, hit, roll). The '!' warnings, ground shapes and popups carry most of the reading.
- **Wall impacts, launches, air and ground recovery** were already there; this iteration added the enemy side (foes recover in the air or roll on getting up), not new hit reactions.
- **Popups can pile up over a boss** when several fire at once (PHASE 3 and THE ARENA CHANGES overlap).
- **Feat counts are first guesses** (`featScale` in the tweak panel scales them all); some, like 30 boss hits for Master, may feel long.
- **Five difficulty tiers were checked for errors and for changing numbers,** not balanced by playing each one through.
- **The series' characters were not built.** The examples in the identity document map onto this game's originals: the space-folding prodigy → Boundless Orbit, the king's cuts → Butcher's Altar, the shadow summoner → Shade Kennel, the clap-swapper → Goro's swap, the gambler → Lucky Draw, the soul-shaper → Nuru the Kiln-Born, the copier → the guardian and Copy.

## Iteration 8: every bug we could find, and a more fluid game

### Fixed

| # | Bug | Cause | Fix |
|---|---|---|---|
| 48 | On a phone, NEXT in the character creator (and every other row on the left) did nothing | Iteration 6 made the touch layer put the joystick's zone back on every layout, including over the creator, so it swallowed the taps | The zone steps aside on the title and in the creator as well as in menus |
| 49 | The MENU, MAP, OK and PAUSE buttons sat on the creator's title and page tabs | The top strip showed on every screen | On the title and in the creator only the useful buttons show (ABC and EDIT in the creator, OK and EDIT on the title), in the top right corner |
| 50 | On a phone, dialogue and choices needed the small OK button and the joystick | Only the TAB menu and shops took taps | Tap anywhere to go on in dialogue; tap an option to pick it; the joystick zone steps aside while they are open |
| 51 | The player could be frozen or stopped again and again, stuck for 6 s or more (found by the random soak) | Every freeze, time stop and daze stacked with no limit | At most 2.5 s, then a 1.5 s guard before another can hold you (`ccMax`, `ccGuard`) |
| 52 | Presses made a moment early were lost: a strike early in a swing, a dodge during a swing, a technique during a dodge | Input was read only in the exact frame you could act | A 0.3 s input buffer (`inputBuffer`): the press happens as soon as you can act |
| 53 | Eleven sounds never played (learning, pickups, equipping, eating, resting, clues, quest steps and completions, the relic, curse growls, the cat) | The game asked for sound names that did not exist | All eleven added |
| 54 | The creator's info text ran under the new buttons on the technique page | Long descriptions | On touch screens the figure preview is smaller and the text stops above the buttons |

### Runs done (all ended with no errors)

62. The creator by taps alone on iPhone sideways, iPhone upright, iPhone SE and iPad: title tap, then one tap on NEXT per page to CREATE SORCERER and into play; BACK once; a tap on HAIR STYLE's value stepped it.
63. Dialogue of three lines finished by taps on the left half of a phone screen; a choice picked by one tap on its third option.
64. Walking and fighting a pack on a phone layout: frames at 16.7 ms (median and 95th percentile) in the test browser.
65. Four random-input soaks of 5 minutes each (strikes, techniques, domains, packs, a boss a minute, technique swaps): no errors, no non-finite positions, no stuck player, no stuck overlay or cinematic.
66. All 30 techniques' four abilities, with and without a target: control comes back within 4 s every time.
67. Input buffer: an early J chained L1 into L2, a dodge pressed mid-swing happened after it, a technique pressed mid-dodge was cast after it, a stale press was dropped.
68. Every earlier regression run again (desktop, phone, iPad, creator and traits, paths, saving, swimming, wrecking, arms, all bosses, every ability, the phone menu, iteration 7's AI and signature runs): no errors.
69. The one-shot play run at 1280x720 and at 800x450: no errors.

### Not done or thin (honest list)

- **Tested on phone-shaped browsers, not on your iPhone itself;** a real phone can still differ (Safari's bars, the notch).
- **Menu and creator text is still small on a phone,** though every row is a big tap target.
- **The soak looks for crashes and freezes, not for every wrong number;** balance and feel still need your play.

## Iteration 9: defeated curses die, and every technique has its own win condition

### Fixed

| # | Bug | Cause | Fix |
|---|---|---|---|
| 55 | Defeated curses kept following you: down to 0 health, marked dead, yet walking, chasing and never removed (found by a test that killed every curse type by every kind of hit: all of them got up) | In the hit code, the killing blow's "got hit" reaction ran after the death and set the body back to the hit state; when the stun ran out it stood up and its mind took over again | A killing blow now only flings the body; it stays dead, falls, fades and is gone after 1.6 s. A safety net puts down anything dead that is not lying down (in every run since, it never had to) |
| 56 | A curse that died to a burn or bleed was killed again by every tick: its fade restarted (the body lingered) and the kill counted again for XP and quests | Damage over time kept hurting bodies | A body takes no more damage and its burns, bleeds and rot are cleared at death |
| 57 | A popup on Boundless Orbit's block read a name from the series | An old line left over | It reads ORBIT WALL |
| 58 | (Precaution, not a bug seen) The new win conditions mark a hit (Cleave, Critical Mass, Feedback); a line or cone attack that passes one description of the hit to several foes could have carried a mark to the next foe | Area attacks already copied the hit; other paths were not checked one by one | Every hit of yours is copied per target before any mark is added |

### Runs done (all ended with no errors)

70. Every curse type (grinner, lanky, crawler, spitter, curse user) killed by a light hit, a heavy, a launcher, a technique, a burn and a bleed: each stays dead, does not move, and is gone within 4 s. Before the fix every melee kill left the curse walking.
71. All 30 techniques against a pack of 6 with scripted strikes, dodges and all four abilities for 14 s: every kill counted once, no body moved, nothing dead walked, nothing lingered, and the safety net never fired.
72. Each technique's win condition set up and triggered in play (30 of 30 did what their text says): for example the Orbit Wall stopped a strike with no health lost, a sure-hit got through, and an empty CE bar let the next hit land; Cleave cut a neighbour; Blood Price cast with 0 CE; Frame Skip made a hit miss; Permafrost held 6 s; Leash pulled a foe from 9 tiles to 4.
73. Boundless Orbit against a live pack of 5 for 12 s: health stayed 393 of 393 while CE fell from 193 to 70, 19 hits stopped.
74. Every earlier regression run again (desktop, phone, iPad, creator and traits, paths, saving, swimming, wrecking, arms, bosses, every ability, AI, signatures, input buffer, cast ends): no errors.
75. The one-shot play run at 1280x720 and at 800x450: no errors.

### Not done or thin (honest list)

- **Win conditions belong to you, not to enemies:** a boss or curse user with the same technique does not get them.
- **Untouchable is strong by design:** it lasts as long as your CE. Tune `orbitMin` and `orbitDrain` in the tweak panel if it is too much.
- **Balance of the 30 is untested by real play;** each was checked to work, not to be equally strong.

## Iteration 10: no more swarming, and ideas from big action games

### Fixed

| # | Bug | Cause | Fix |
|---|---|---|---|
| 59 | A pack swarmed you: on Normal about 5 foes stood within 3 tiles of you on average (4 within 2), up to 5 winding up or attacking at once, and you could vanish inside the crowd | Foes waiting their turn circled only 2.6 to 3.4 tiles out, everyone joined the fight however many there were, and the same foes pressed you forever | A fight that takes turns: the tier's few pressers, a waiting ring about 5 tiles out (one may dash in to take a clear opening), a reserve about 7.5 tiles out for anyone past the tier's limit, and pressers rotate out after about 7 s |
| 60 | Curse users' techniques ignored the turns: several could cast at you at once | Casting never asked whether it was its turn | Casts and shots share a ranged turn (1 at a time on Normal, up to 3 on Special Grade) |

### Runs done (all ended with no errors)

76. A pack of 10 (melee, spitters, curse users) around you for 25 s, before and after. Normal: within 3 tiles 5.4 to 2.7 on average, within 2 tiles 4.1 to 2.2, busy at once 5 to 3, shooting at once 2 to 1; 8 of the 10 got a turn. Expert: within 3 tiles 4.6 to 3.2, all 10 got a turn.
77. Pressers killed one by one: each time the next foe stepped in from the ring or the reserve, and the pack of 8 was cleared in 24 s.
78. STYLE: six presses of one strike scored 24 points (MIX IT UP shown), six different strikes scored 62 (Grade 3); a hit taken halved it; a Grade 1 combo paid XP at its end and reset.
79. Motes: a technique kill dropped 4 motes that streamed in within 2 s and refilled 16 CE.
80. The last-foe beat: no slow motion after the first two kills of a fight, slow motion on the third (the last).
81. Edge arrows: a spitter winding up 14 tiles off-screen drew one arrow on the edge.
82. Iteration 7's AI run (at most 3 attacking at once), signatures, bosses, iteration 9's death and win-condition runs, and every earlier regression run: no errors.
83. The one-shot play run at 1280x720 and at 800x450: no errors.

### Not done or thin (honest list)

- **Turns apply to packs that fight you;** bosses still press you whenever they like, by design.
- **The ring needs open ground;** in narrow streets waiting foes stand where they can, which can still feel crowded.
- **Ideas are taken from the genre in general** (turn-taking packs, style grades, kill drops, a last-hit slow motion, off-screen warnings), not copied from any single game.

## Iteration 11: pick your starting level and starting moves

### Fixed

| # | Bug | Cause | Fix |
|---|---|---|---|
| 61 | Opening the game while a phone was turning (or its toolbar was sliding) could throw "clamp is not defined" before the title showed | The screen-fit code used a helper from a file that had not loaded yet when an early resize arrived | The fit code no longer needs that helper |

### Runs done (all ended with no errors)

84. Keys: SUMMARY page, STARTING LEVEL to 30 (Shift steps by 5), START WITH to ALL MOVES + DOMAIN + ULT, CREATE. In play: level 30, 35 skill points, 36 stat points, techniques 1 to 4, the domain and the guard learned, max HP 545 and CE 248, no slot locked. The ultimate (slot 4) cast; the domain (R) unfurled and stayed up.
85. Saved, reloaded, CONTINUE: level 30 and the same skills.
86. Defaults untouched: level 1, 0 skill points, only the first technique (slots 2, 3, 4 and R locked), as before.
87. Left from level 1 wraps to 50; THE WHOLE SKILL TREE at 50: 59 skill points and all 27 skills, both domain upgrades included.
88. Preset mode: STARTING LEVEL shows 20 by default; the preset starts at 20 with its usual skills and Grade 1.
89. Phone (iPhone 13 sideways): tapping the level value twice jumps 1 to 11 to 21, the kit arrow steps it, CREATE SORCERER starts at level 21 with all moves.
90. Every earlier regression run (save, systems, play, paths, bosses, AI, death, win conditions, swarm, style, the creator by taps and the phone menus): no errors.
91. The one-shot play run at 1280x720 and at 800x450: no errors.

### Not done or thin (honest list)

- **Granted skills skip the Grade lock, but your Grade does not change:** you still start at Grade 4 and are promoted by missions, so the stipend and mission order are as before.
- **At low levels the domain may cost more CE than you have:** it costs 75 and level 1 has 60 (less with low reserves). The creator says so when it applies.
- **A technique with no domain keeps R locked** even with ALL MOVES (the body-only techniques); the creator says so.
