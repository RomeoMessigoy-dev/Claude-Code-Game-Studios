<!-- PROTOTYPE - NOT FOR PRODUCTION -->
# Saltwake roadmap

Goal: a polished open-world pirate RPG with its own world, characters, art, animation and sound.
Rule for every stage: nothing that works is removed, old saves keep loading, and nothing is called done until it has been played by the test players and looked at on phone-sized screens.

## Where the game stood when this roadmap was written

| # | Area | Already in the game | Missing or too thin |
|---|---|---|---|
| 1 | World | 15 islands with their own towns, buildings, plants, foes, captains, stories, landmarks, caves and reefs | Desert, jungle, ancient ruins, an abandoned kingdom, real dungeons with rooms, traps and puzzles |
| 2 | Movement | Walk, run, sprint, jump, fall, roll, hop back, swim, planted feet, cloth and hair that lag | Double jump, slide, side step, skid and turn, leaning into turns, landings by height, climbing, diving |
| 3 | Combat | Strings, charged heavies, enders, launcher, air strings, plunge, parry, perfect dodge, counter, stagger, finishers | Running attacks, breaking a foe's guard on purpose, techniques that belong to a weapon |
| 4 | Combo animation | Every blow of five styles has its own animation, with impact frames and trails | The same for new styles, techniques and running attacks |
| 5 | Defence | Dodge, perfect dodge, guard, parry, stamina, warning shapes | Different dodges for forward, back and side |
| 6 | Fighting styles | Blade, greatweapon, spear, brawler, pistol and blade | Weapon techniques and an ultimate for each; defensive, mobile and area-control styles |
| 7 | Powers | 14 bell-shards with three powers and an ultimate each, three breaths, two transformations | Upgrade trees; powers that act on the world |
| 8 | Bosses | 15 captains with own stances, moves, scenes and three phases, seven with arena events | Giant bosses, a theme for each, a last stand, more destruction |
| 9 | People | Names, jobs, traits, homes, daily hours, memory, friends and enemies | Eating, celebrating, being startled, travellers, talk about what you did |
| 10 | Quests | 9 main chapters, 11 island stories with choices, daily jobs | Companion stories, hidden and exploration quests, quests that grow out of friendships |
| 11 | Ships | Seven classes, upgrades, paint, crew, broadsides, boarding, weather, reefs | Your own deck and cabin to walk in, storage, decoration, sails that are raised, swell |
| 12 | Effects | Trails, dust, streaks, rings, decals, light, weather | Heat haze and shock distortion, more destruction |
| 13 | Scenes | Captains' entrances, changes, falls and farewells, all skippable | Discoveries, rare powers, chapter endings |
| 14 | Progression | Levels, weapon, shard and breath mastery, titles, standing, price on your head | Skill points, trees, achievements, collections |
| 15 | Menus | Chart, journal, crew, gear, ship, captain, options | Skills, achievements, statistics in one place |
| 16 | Events | Raids, ambushes, brawls, peddler, rival, falling light, squalls, battles, the Long Eel | Festivals, a travelling market, wandering giants |
| 17 | Sound | 60 effects made by code, a score that follows the fight | Surfaces, ambience, real instruments and melodies, themes for captains |
| 18 | Phone | One flowing display, movable and resizable buttons, both ways up | Room for techniques without more clutter |
| 19 | Speed | 60 frames in town, camp and battle on the test machine; stable memory | Keep it while adding all of the above |
| 20 | Quality | Bug tracker with cause, fix and test for every row; automatic players | Keep it |

## Stages

- **A. Movement.** Section 2 and 5: weight, lean, starts, stops, side step, slide, double jump, landings, climbing, diving, own gait for every style.
- **B. Fighting styles and techniques.** Sections 3, 4, 6, 7: running attacks, guard breaking, three techniques and an ultimate for every style, three new styles.
- **C. Progression.** Sections 14, 15, 7: skill points, trees for styles, shards, breaths and seamanship, achievements, statistics, collections.
- **D. Bosses.** Section 8: giants, last stands, themes, destruction.
- **E. World.** Section 1, 7: desert, jungle, dead kingdom, drowned city; dungeons with rooms, traps, keys and powers that change them.
- **F. Ships.** Section 11: own deck and cabin, storage, decoration, sails, swell, ladders.
- **G. People, quests, events.** Sections 9, 10, 16.
- **H. Sound and scenes.** Sections 17, 12, 13.
- **I. Whole-game test on phones, speed, polish.** Sections 18, 19, 20.

## Stage reports

Added below as each stage is finished.

### Stage A: movement

**1. Implemented.** Squaring up to a foe and circling them, with a turn and a run when you walk away. Dodges that go where you push: a roll, a spring back, a side step. A slide (block at a sprint) that goes under shots and through ankles. A running jump and a second one in the air, a third with the heron shard. Braking, and a turn on one foot. Three weights of landing, with a roll out of a high one if you keep moving. Floating and diving, with 36 keepsakes on the sea bed. Twelve lookouts, a different one on every main island, with ladders to climb and a view that shows you places you have not found. A lesson that teaches: the first blow waits for you, and the button to press lights up.

**2. Animations added.** Skid, pivot, slide, side step, back spring, two running jumps, two somersaults and a twist, falling, medium and heavy landing, floating, treading water, diving stroke, climbing, out of breath, stretching, cracking knuckles, scuffing, shading the eyes, looking round. A way of running for each of the five weapons and a way of standing and stepping for each. Sprinting no longer looks like fast running.

**3. Systems improved.** Every change of pose carries on from the speed the body already had, instead of cutting to the next one (jumps in speed 200 before, 148 after; raising a guard 154 before, 64 after). The body leans by how hard it speeds up and turns. Coats and hair swing on springs. Heads look at what matters. Footsteps sound like sand, grass, earth, stone, wood, snow, ice, glass, ash or water, and throw up dust of that colour. The dodge and block buttons change their picture when they do something else.

**4. Bugs fixed.** G43, G44, G45 in the tracker, and climbing down from a lookout, found while testing it.

**5. Unfinished.** Footsteps were checked in code and in the test browser, not by ear on a phone. Crew and foes use the new stepping, leaning and landing, but do not slide or climb.

**6. Next.** Stage B: running attacks, guard breaking, techniques and an ultimate for every weapon style, and new styles.

### Stage B: fighting styles and techniques

**1. Implemented.** Four new fighting styles beside the first five: Twin Blades (fast, cuts shots out of the air), Sabre and Buckler (the guard that hits back), Ironshod (kicks, three jumps, always moving) and Ground Tackle (an anchor on a chain: slow, long, holds a whole square). Every one of the nine styles has three techniques and an ultimate, two scripted endings to its combos, its own running attack, guard breaker, air combo and slam, and its own closing blow on a captain. The new styles are found, not chosen: four stories on four islands (The Near Misses, Nobody Gets Past the Soup, The Four O'Clock, The Tenth Day) lead to the people who teach them, each with things to do that happen nowhere else: standing still on a knife board, guarding a soup pot, a post round, hauling a boat out of the ice. Good pupils can ask for a last lesson: four duels in three phases with their own rules, music and endings, each for the best weapon of its style. 19 new weapons, eight new kinds of enemy, five titles. The Styles page shows every move on a figure and says where a style is taught.

**2. Animations added.** 269, from 326 to 595: a stance, guard, walk, run and readiness for each new style; its light and heavy blows, endings, techniques, ultimate and finisher; technique animations for the five old styles; and everything the people in the stories and duels do, from tying a rope to being asked to dance.

**3. Systems improved.** Air combos keep you and the enemy level with each other. Blows that break a guard are announced. Enemies, masters and captains react to techniques. Trails follow the weapon and the height you are at. The moment of impact shows the contact. Friendly matches keep strangers out and have people round the ring. The person a story waits for is offered first. Captains can now share a bar, change the ground they fight on, and answer to the button that suits the moment. The black and white flash, the hush after an ultimate and the pull-back of the camera cover the whole screen on every phone shape.

**4. Bugs fixed.** G46 to G65, U26 to U29 and V18 to V28 in the tracker, 35 in all.

**5. Unfinished.** Sounds and the four duel tunes were checked as signals (loudness, beat), not by ear. Nothing has run on a physical iPhone. Raids and boarding parties that contain the new enemies were played by the test players, but not measured for balance. The heaviest place in the game is the last phase of the knife act: 13 ms a frame on the test machine without a graphics chip, where a town takes 2 to 4.

**6. Next.** Stage C: skill points and trees that change techniques, achievements, statistics, collections and exploration progress.

### Stage C: progression

**1. Implemented.** Skill points and thirteen trees: one for each fighting style, and one each for movement, breaths, shards and seamanship. 104 skills in all, and every one changes what a move does instead of adding a percentage: a third wave behind the last cut, a shield that comes back for a second throw, a shadow of yourself that repeats your power, a broadside that is ready again when you brake. Points come from levels, captains, last lessons, deeds and islands seen to the last corner, and can be taken back free of charge. 38 deeds in three steps each, with coin, skill points, titles and 14 rare pieces of clothing as prizes. A captain's record with everything you have done and how, and a wall with a poster of every captain you have met, your best time against each and what you beat them with. A Finds page: a passport with a stamp from every island and what is still missing there, the 36 things lost at sea, all 45 weapons, the bell in its fourteen pieces, everything that can be landed with a line. An island seen to the last corner pays a skill point and coin, makes everything there a tenth cheaper, and people talk about it.

**2. Animations added.** The three breaths have a gesture of their own (before, the captain only glowed). The figure beside the tree does the technique you are reading about. Ropes on the skill board pull tight when something is learned and go slack when it is taken back. The last knot of a tree is celebrated in a short scene that can be skipped. Medals and stamps come down on paper; people nearby cheer. Upgraded techniques have their own effects: lingering cuts, burning ground, echoes, afterimages that fight.

**3. Systems improved.** The menu keeps its place, its open drawers and its pictures when something changes. Long pages paint their pictures a few at a time. Small messages wait for each other instead of pushing one another off a phone's screen. Reefs always have their full number of chests, all within reach. Everything a save of an earlier version has already earned is counted and paid once.

**4. Bugs fixed.** G66 to G71, U30 to U35, V29 and P12 in the tracker, 14 in all.

**5. Unfinished.** New sounds were checked as signals, not by ear. Nothing has run on a physical iPhone. The sea skills were measured but not filmed.

**6. Next.** Stage D: giant bosses with weak points, a last stand for every captain, themes of their own and more destruction.
