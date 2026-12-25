# Bugs and fixes

How to read this: **Fixed** means the check named in "Test" was run on the build with the bug and failed, then run on the
fixed build and passed. **Open** means nothing has been done yet. Tests run in Chromium with scripted input or real taps
and drags at iPhone sizes. Nobody has playtested this build and it has not run on a physical iPhone.

## Critical

| # | Bug | Cause | Fix | Test | Result |
|---|---|---|---|---|---|
| C1 | Dodge, attack, jump and ability presses were often ignored | A press was used up before the game checked whether you could act, so anything pressed mid-swing or while flinching was thrown away | Presses now wait up to 0.3 s and are only used up when the action starts. Dodge cancels any swing | Press dodge and heavy during a light swing, press attack while hurt | Fixed: 3 of 3 failed before, pass now |
| C2 | "New voyage" wiped your save with no warning | Starting a game overwrote the only save slot | It asks first, and the old voyage is set aside and can be taken back from the title screen | Press New voyage with a save present | Fixed |
| C3 | A damaged or older save could stop the game loading | Saves were loaded without checking | Every load is repaired: missing parts restored, impossible numbers and removed items dropped | Load a save with missing sections, bad gear and unknown crew | Fixed: crashed before, loads now |
| C4 | Sound stayed dead after a phone call or lock screen | iPhones pause sound with an "interrupted" state the game did not know | Any stopped state is resumed on the next touch | Simulated interruption | Fixed in simulation; not checked on a phone |
| C5 | One error froze the game with no message | The main loop hid every error after the first | Each new error is reported, and repeated errors clear the broken scene, keep you alive and save | Force an error every frame during a cutscene | Fixed |
| C6 | An attack on another island cancelled the raid you were fighting, with no reward | Ending any raid cleared the current one | Only its own raid is cleared, and a raid you are in is decided by the fight, not the clock | End a second raid during a first | Fixed |
| C7 | Your own island could be attacked while you stood on it and fall with no enemies appearing | The attack only sent a message | The raid starts around you | Attack an owned island while on it | Fixed |
| C8 | Closing the game before a story decision left that story stuck for good | The decision only existed as a timer in memory | It is part of the save and is offered at the next quiet moment. Old stuck saves recover too | Finish a story, save, reload | Fixed |

## Gameplay

| # | Bug | Cause | Fix | Test | Result |
|---|---|---|---|---|---|
| G1 | People and enemies stood inside each other | Nothing kept bodies apart | Overlapping bodies ease apart; heavier ones give less ground | Drop five people on one spot | Fixed: 0 px apart before |
| G2 | Townspeople walked through houses and stalls | They moved in a mode that ignored walls | They walk and find a way round | 2.5 minutes in each of three towns | Fixed: inside something 4.2% of the time before |
| G3 | Enemies got stuck behind walls | They only walked straight at you | They search for a route | Enemy behind a U-shaped wall | Fixed: still stuck after 14 s before |
| G4 | Anything pushed into a wall could walk on through it | Collision was switched off once inside | It is eased back out to open ground | Start inside rock and push deeper | Fixed |
| G5 | Burning or drowning to death said you had beaten yourself | Damage with no attacker was credited to the player | The cause is named, and kills by fire or bleeding go to whoever caused them | Die to fire | Fixed |
| G6 | The ship prompt hid people standing next to it | The ship always won | The nearest thing comes first, and the second is offered too | Stand by a sailor and the ship | Fixed |
| G7 | After a boss, reward and decision windows opened in the wrong order | Waiting windows were added to the front of the queue | They open in the order they happened | Open three at once | Fixed |
| G8 | A robbed stranger stood frozen for ever | They were turned into an object nothing controlled | They get up and leave | Rob one, wait 10 s | Fixed |
| G9 | Practice dummies could be stacked | Each use made a new one | Using it again resets the one that is there | Use it four times | Fixed: 4 dummies before |
| G10 | "Camps cleared" paid out with no fight | It only checked that no camp fighters were left | They must have been there today and your side must have beaten them | Remove the camp without fighting | Fixed |
| G11 | Peddlers, strangers and packs piled up on an island | They were never removed | They leave once you are far away | Eight peddlers in a row | Fixed: 8 at once before |
| G12 | The derelict ship gave its prize before the fight | The reward ran on boarding | It is given when the deck is clear | Board it | Fixed |
| G13 | Bosses kept reacting to habits from much earlier fights | Habits were never forgotten | They fade over about 25 seconds | 30 dodges, wait a minute | Fixed |
| G14 | Enemy dodging and chatter happened more often on faster screens | Chances were rolled per frame | Chances are per second | Code change; same rates by calculation | Fixed, not measured |
| G15 | Thunder, chat and some decisions ran on while paused | They used real-time timers | They use game time | Full suites pass | Fixed, no separate test |
| G16 | Some story steps wait on chance events with no hint | No marker exists for them | Every step of every story and job now has a marker on the map, or is a choice made on the spot | Walk through all 67 stories and jobs step by step and look for a step with no marker | Fixed: 0 steps without one |
| G17 | The ship's cannons gave no sign they were reloading | No feedback on the fire button | The fire button shows the reload, and shot type has its own button | Screenshots | Fixed in Stage 3 |
| G18 | Every boss thinks the same way | One shared routine picked a random move whenever the timer ran out | Each of the 14 captains and your rival has their own way of moving, strings of blows, answers to what you do, and a trick in the arena you can turn against them | An automatic player fought every one of them 4 to 5 times at two skill levels; each trick was seen in a fight or set off on purpose | Fixed |
| G19 | Doors do not open; there are no interiors | Never built | Every island has seven or eight rooms you can walk into: tavern, shop, smithy, clinic, tailor, hall, somebody's home and more, with people keeping hours in them | Enter and leave every room on every island at six hours of the day (546 visits), and use everything in them | Fixed |
| G20 | Weapons cannot be sold or compared in shops | Shops are plain text lists | The shop shows what each weapon changes against the one in your hand, and buys the ones you do not want | Buy, compare and sell in the shop, check coin and bag after each | Fixed |
| G21 | Guns missed anyone standing right in front of them, for you and for enemies | The shot was born beyond the target | A shot now sweeps the whole path from the shooter's body | Fire at touching distance with both guns | Fixed: no damage before |
| G22 | Springing back out of a blow never counted as a perfect dodge | Only being hit while rolling was checked | A blow that would have landed an instant ago now counts | 14 enemy types, 6 dodges each | Fixed: 6 of 6 for 12 types. The golem's ground slam and the shark's charge need different timing |
| G23 | Lunging enemies ended up inside you | Their step was a fixed length | A lunge stops in front of its target | Film of 18 enemy types | Fixed |
| G24 | A captain could sit exactly on the point where they should change phase and not change | A rounding error in the comparison | A tiny allowance | Set health to the exact point | Fixed for all 15 |
| G25 | A beaten captain could stand up again and never die | An arena trap put them back on their feet after the last blow, while the game already counted them as beaten | Somebody who is beaten can no longer be staggered, and the game checks it every step | One of 95 test fights hung this way before; none in the runs after | Fixed |
| G26 | A captain could heal back almost to full and drag the fight out | Mrs Quince could mend without limit in her second stage | She mends less each time, four times at most, and never past where that stage began | A fight of 231 seconds ended at 82% of her health before; 50 to 100 seconds now | Fixed |
| G27 | Captain fights were over before you saw what they could do | Weapon upgrades grew faster than captains' health | Health now grows with level at the same rate, blows are a little lighter, and two hearts drop between stages | Automatic player: 11 to 28 seconds before, mostly 35 to 70 now. A person will take longer | Fixed |
| G28 | Losing to a captain cut straight to black | No scene for it | The captain turns to you and has something to say first | Tested with Odalys Crake | Fixed |
| G29 | On every island a path led to an empty spot | The viewpoint was a place on the map with nothing at it | Twelve landmarks, one an island. Each can be seen from far off, does something different once a day, and gives a lasting reward the first time | Walk up to all twelve, use each one, try again the same day | Fixed |
| G30 | The practice dummy vanished in the middle of practice | It left after 25 seconds whatever you were doing | It stays as long as you keep hitting it and goes back to its post afterwards | Hit it steadily for a minute | Fixed: gone after 25 s before |
| G31 | Guards could be placed in the sea or inside a building | They stood at fixed distances from the town centre | They take the nearest dry, open ground | Generate 20 worlds and check every post, door, stall and workplace can be reached on foot | Fixed |
| G32 | Camp enemies stood in a row waiting for you | They had nothing to do until they saw you | They sit by the fire, eat, sharpen things and keep watch, get up when they see you, and go back if you leave | On all 24 camps: look on from outside their sight, walk in, walk away | Fixed: all sit down, all get up, all go back |
| G33 | Camps and caves killed each other off before you arrived | People and wild animals placed together counted as enemies | Whoever lives in a place is on one side | Leave every camp and cave alone for 15 seconds and look for wounds | Fixed: 18 of 24 camps and 11 of 12 caves before, 0 now |
| G34 | A blow could knock you out of the door and lose you a tavern fight | Touching the doorway counted as leaving | In a fight only walking at the door for half a second does | Knock the player into the doorway, then walk at it | Fixed |
| G35 | A new captain was level 2 before doing anything | Waking up at home counted as discovering an island | The home island no longer counts | New game, read the level | Fixed |
| G36 | New captains could be ambushed, raided or struck by lightning within seconds of waking up | Random events ignored how new you were | Until your first story is done or you reach level 3 there are no ambushes, no raids at home, and no storm in the first hours | 72 new captains left standing for 25 seconds | Fixed: 4 of 48 hurt before, none of 72 now |
| G37 | Choosing pirate or Ledger changed almost nothing | The answer was only stored | It sets your price, coin and who trusts you, and the page says so | Start both ways and compare | Fixed |
| G38 | A bad clock reading could freeze the game for good | The camera ran off to infinity and the ground painter never finished | Time never runs backwards, and a lost camera returns to the captain | Feed the game a clock that jumps back | Fixed: froze before |
| G39 | Ships piled up on one berth, lay on top of your own ship, stood on land and got stuck behind headlands | Every ship was made at, and steered straight for, the exact spot where your own ship lies, and nothing kept hulls apart | The water has proper routes around the islands, each harbour has up to six anchorages, ships give way to each other, and hulls push instead of passing through | Stand at 14 harbours for 150 seconds each and count, in two worlds | Fixed: 191 seconds inside each other, 101 on land and 128 stops before; 0, 0 and 1 now |
| G40 | Ships sailed straight through each other, also through yours | No collision between hulls | Hulls shove each other aside, the lighter one further. Running into an enemy at speed damages both, them more | Ram a moored friend and a becalmed enemy | Fixed |
| G41 | At sea the prompt could say one thing and do another, for example "Go ashore" and then hail a passing ship | The label and the action were worked out separately | Each offer carries its own action, two can be offered at once, and by a pier landing comes first | The hail prompt alongside a friend and the boarding prompt alongside a beaten ship shown in both layouts, boarding opens the deck; landing by touch in the story runs | Fixed |
| G42 | In a crowd the prompt offered whoever stood a hair closer, and nothing showed which person taught the lesson a chapter asked for | Only distance counted; only recruits and elders had a mark | The person your chapter needs has the mark, the arrow and the first prompt | First two chapters played by touch alone in both layouts, twice each | Fixed |
| G43 | Anybody facing left slid their planted foot thirteen units with every step while circling | Which way they stepped was worked out without the mirror that faces them left | The step direction is mirrored too | Planted foot measured over 12 steps each way: 13.26 units before, 0.03 after | Fixed |
| G44 | The first lesson of the story never said what to press. Somebody who only knew attack could swing at the master for 75 seconds and fail | The master fought like any other foe and simply got up again | The master teaches: the first blow waits in the air until you answer it, the right button lights up, a ring closes on the next ones, the last comes unannounced; every mistake gets its own remark, and there is no clock | Seven kinds of pupil with each of the five weapons: attentive ones learn in 10 seconds, one who only mashes attack in 24 to 41 | Fixed |
| G45 | A master jumped to another spot and grew by a seventh when a lesson began, and jumped back when it ended | The opponent was a new, larger figure placed beside you | They start where they stand, keep their size and walk home afterwards | Distance between the two figures at the end of 35 lessons: 0 to 1 units | Fixed |

## Animation

| # | Bug | Cause | Fix | Test | Result |
|---|---|---|---|---|---|
| A1 | Feet slide on the ground | The walk cycle ran on a clock, not on distance | Feet follow the distance really travelled and stay planted while the body moves over them | Measured the foot on the ground while walking and running | Fixed: slips 0.2 units while the body moves 9 |
| A2 | Walking up or down shows a side view | Only one direction was ever drawn | People and animals are now jointed figures drawn from any angle | Film of eight directions | Fixed |
| A3 | Most fighters share the same swings | Attacks reuse a small set of poses | 43 player attacks and 27 enemy attacks have their own animation: gather, strike, follow through, recover | Counted, and watched on film | Fixed: 15 before |
| A4 | Movement looks choppy and snaps between actions | 14 frames a second and no blending | Every body is redrawn each frame and blends from the pose it was in | Film at 30 frames a second | Fixed |
| A5 | Every boss uses the same entrance, rage and defeat | One scene shared by all, with a different line of text | Own entrance, own change scenes and own defeat for all 14 captains; the rival has four sets, one per temper | Every scene filmed and looked at; a skipped scene ends the same as a watched one | Fixed |
| A6 | Portraits had closed eyes and faced away | The still picture was taken in the middle of a blink | Eyes open, turned toward you | Screenshots | Fixed |

## User interface

| # | Bug | Cause | Fix | Test | Result |
|---|---|---|---|---|---|
| U1 | Tapping "Use" could instantly pick an answer in the window it opened | The browser's follow-up click landed on whatever had appeared under the finger | A click only counts on the layer where the press began | Real tap on Use beside a townsperson, then on Goodbye | Fixed: the window closed itself before |
| U2 | Touch buttons overlap and cover the fight | Fixed positions that ignore screen size | New control layout: one joystick, attack in the corner, dodge, block and jump around it, abilities on an outer arc. Scaled to the phone, and abilities appear only once you have them | Overlap measured at 320x568, 390x844 and 844x390 | Fixed: no buttons overlap |
| U3 | The joystick can die mid-fight until you lift your thumb | The controls were rebuilt while being held | Buttons are built once and only moved or hidden. The joystick starts wherever your thumb lands and follows it | Hold the stick, attack with the other thumb, force a refresh, keep moving | Fixed |
| U4 | Button names are cut to seven letters | Text used as icons | Every button has its own picture. Attack shows your weapon and abilities take their element's colour | Screenshots | Fixed |
| U5 | Menu, map, boss bar, crew and messages overlap on phones | Fixed positions | New HUD. Coin, clock and story line fade out in a fight, and the boss bar takes their place | Screenshots at three sizes, both ways up | Fixed |
| U6 | The action prompt cannot be tapped | It is only a label | Prompts are buttons. If two things are near, both can be tapped | Real tap on "Talk to" | Fixed |
| U7 | Menu tabs run off the side of the screen | Nine tabs in one row | Seven places in a bar along the bottom, with pages inside them | Real taps through all seven | Fixed |
| U8 | Swimming and guard stamina are nearly invisible | They borrow another bar | Stamina has its own bar | Screenshots | Fixed |
| U9 | Character creator is one long form that rebuilds on every tap and starts with no confirmation | Never designed for phones | Six short pages with a preview you can turn: who you are, looks, weapon, ship, home island, and a last page that sums it up, lets you change any answer and asks before you set sail | 47 real taps from the title through all six pages to the beach, at three screen sizes | Fixed |
| U10 | A quick tap on Block did nothing | It only worked while held | A tap raises your guard long enough to parry | Tap block just before a blow | Fixed: failed before |
| U11 | "Next step" messages covered the screen and repeated the story line | Shown in both places | The story line opens itself for a few seconds instead | Screenshots | Fixed |
| U12 | Award banners covered the captain you were fighting | They appeared the moment they were earned | They wait until the fight or scene is over | Earn a title in a boss fight | Fixed |
| U13 | The dots for a captain's stages did not follow the fight | The bar read a value under the wrong name | Reads the right one | Read off the bar at each stage of a fight | Fixed |
| U14 | A captain's name card covered what they were saying on phones | Both were pinned to the same corner | Name on the left, words underneath | Checked at three phone sizes | Fixed |
| U15 | 2 and 5 looked alike in headings and prices | The heading typeface draws them almost the same | Figures come from the text typeface | Compare all ten digits side by side | Fixed, checked by eye |
| U16 | The controls stayed on screen round a conversation when the phone was sideways | Only the upright layout hid them | They are hidden in both | Talk to someone at 390x844 and 844x390 and look for overlaps | Fixed: none |
| U17 | Captions and island names could not be read over sand | Plain text straight on the picture | They sit on a dark band at the bottom of the screen | Screenshots of the opening on all three starting islands, both ways up | Fixed |
| U18 | Settings in a conversation did not show which choice was on | A general button style overrode the mark | The chosen one is marked | Screenshot | Fixed |
| U19 | The ship page showed a toy boat on flat blue | It reused the small map picture | Your own ship under sail with your crew aboard, at the real time of day; ships for sale are shown in your colours; more colours and pictures of the flags | Four ships, both ways up | Fixed |
| U20 | Pieces of the display covered each other: companions under the stick, messages over the quest box, the captain's bar over your own | Every piece had a fixed place, right for one screen only | One column that flows, and prompts look for a free strip wherever the buttons are | 17 situations on 16 iPhone shapes: 205 problems before, 1 or 2 now, only when three companions join in the same instant | Fixed |
| U21 | Buttons in the menu seemed dead: messages such as "Saved" and "Not enough coin" were drawn behind the open menu | Drawing order | Messages are on top, and at the foot of the menu | Every such button on a phone | Fixed |
| U22 | Buttons kept an old picture after a change of weapon, shard, breath, shot or sail | Pictures were only redrawn when something remembered to ask | They follow the state by themselves | Live touch run | Fixed |
| U23 | Small text was unreadable on bright walls and snow | Plain text straight on the world | Dark pills and edges | Pictures of day, night, snow and town | Fixed |
| U24 | Messages covered the words of an open conversation | One place for messages everywhere | They sit on the panel's shoulder, or beside the name on a phone held sideways | Ten kinds of conversation, both layouts | Fixed |
| U25 | Sideways, the timing games (lock, anvil, fishing, coconuts, drum, vigil, hour bells) were taller than the screen and hid their last button; the signpost used half its width | Everything stacked; a style name used twice | Picture on one side, one large button under the thumb on the other | All 27 panels measured on four phone shapes | Fixed |

## Performance

| # | Problem | Cause | Fix | Test | Result |
|---|---|---|---|---|---|
| P1 | Hitches when the camera zooms | Every canvas was recreated on each step of the zoom | The picture is drawn once at the target size and eased | Count canvases rebuilt during 2 seconds of zooming | Improved: 90 before, 13 now |
| P2 | Memory grows during long play | Up to 2,600 separate sprite images; ship, prop and portrait images never released, and the scenery itself held on to them | People own one small canvas each, given back when out of sight. Pictures nobody has looked at for a while are let go once they need more than 40 MB, and caves and decks hand theirs back when you leave | 24 rounds through every island: town, rooms, menus, fights, caves, captains, sailing | Fixed: levels off at 55 to 71 MB of pictures; it reached 144 MB before |
| P3 | Interface work many times a second even when nothing changed | HUD text and map redrawn on a timer | The page is only written to when a value changes, and map colours are worked out once | Measure 3,000 frames of a journey | Fixed: 0.05 ms a frame |
| P4 | Many effects at once cost more and more | Lists searched against themselves every frame | Every list of effects has a limit | Double the number of people, shots, sparks and blows and time each step | Fixed: eight times as many blows cost one and a half times as much |
| P5 | Titles were checked in full every frame | No timer | Checked once a second | Titles still awarded in the full run | Fixed |
| P6 | Blank squares at the edge when moving fast | Ground is painted only when already visible | One square ahead of you is painted each frame, and a jump paints everything at once | 10 seconds at 250 units a second, with a jump | Fixed: none missing |
| P7 | Small hitches while walking and sailing | A square of ground was painted whole in one frame, and buildings were drawn the moment they came into view | Ground, buildings and the moving sea are made in small steps ahead of you, soonest needed first | Walk dock, town, camp and sail between three islands, timing every frame | Fixed: 11 slow frames on the first island before, 4 now, and none on the walks between town and camp |
| P8 | The whole moving sea was drawn under dry land | No check for whether any water showed | Only the part of the view with water in it is drawn, and plain daylight needs no light layer | Time a frame in five places | Fixed: a town took 4.7 ms and now takes 2.2, the open sea 6.5 and now 3.1 |
| P9 | The loading wave froze | The world was built in one go | One island at a time, and everything the first minute needs is drawn before the wave runs off | Time every frame of the wave, also with the processor slowed four times | Fixed: longest pause 492 ms before, 66 now |
| P10 | Low power mode on iPhones runs games at 30 frames a second | Never considered | The world always moves in the same small steps, however few frames are drawn | Run, jump, dodge, strike and be shot at 60, 30 and 20 frames a second | Fixed: the same at 60 and 30 |
| P11 | Sounds could pile up, and went on in the background | Finished sounds stayed connected | They disconnect themselves, there is a limit, and leaving the page silences the game | Read in the code; not heard on a phone | Fixed, needs a listen on a real phone |

## Visual

| # | Problem | Cause | Fix | Test | Result |
|---|---|---|---|---|---|
| V1 | Pixels shimmer while walking | The picture is scaled by an uneven amount | Every art pixel now covers a whole number of screen pixels | Measured on an iPhone-sized screen | Fixed: 5.52 before, 3 now |
| V2 | Names print over each other | No check for overlap | Names look for a free spot and the nearest one wins | Six people in one place, before and after | Fixed |
| V3 | Nights are too dark on a phone | Light level tuned on a monitor | Moonlight is brighter and bluer, and lamps are warmer | Same street at one in the morning, before and after | Improved. Needs a look on a real phone outdoors |
| V4 | Every town has the same layout | One template | Twelve towns, each laid out by hand with its own houses, streets and centrepiece | Generate 20 worlds and check every town for overlaps and blocked doors | Fixed |
| V5 | Title text is hard to read over the sun | No backing | New title: a drawn sea with a ship, islands, clouds and gulls at the real hour, and lettering with its own outline | Looked at by day, dusk, night and dawn at four sizes | Fixed |
| V6 | "How to fight" read as "How to Aght" | The heading font joins f and i into one shape | Joined letters are off | Screenshot | Fixed |
| V7 | Striped grass, and a sea pattern that visibly repeated | Small tiles with straight-line noise | New textures from waves, with slow shadows several screens wide over the sea | Screenshots | Fixed |
| V8 | Damage numbers covered each other and crew hits were as loud as yours | All were drawn at one size in one place | Your numbers push older ones up. Crew damage adds up in one small number | Film with three crewmates | Fixed |
| V9 | Burn and bleed numbers piled up over the enemy | A new full-size number twice a second | One small running total at the shoulder | Checked on film | Fixed |
| V10 | Buildings turned see-through with nobody behind them | The check used a box round the building, sky included | It checks the painted pixels | Walk past every side of a gabled house | Fixed |
| V11 | The coast was a straight cut from grass to deep water in places | Paths and clearings pushed land out past the shallows | The sea always has a shallow edge | Count deep-water tiles touching land in 8 worlds | Fixed: 746 before, 0 now |
| V12 | Every wood looked the same, with bare ground between the trees | One tree drawing in different colours | Eighteen kinds of tree, with grass, flowers, mushrooms and stones that suit the island | Look at a wood on all twelve islands | Fixed, checked by eye |
| V13 | A camp was one flame, and a cave was a black hole in a grey ball | Placeholder drawings | Tents, fire, seats, flags and stores; rock mouths that suit the island, and a lit way out | Look at a camp, a cave and a hideout on several islands | Fixed, checked by eye |
| V14 | The ship you board had a bare deck | Never drawn | Masts with rigging, guns, hatch, wheel, rope and shot | Look at a small and a large ship from end to end | Fixed, checked by eye |
| V15 | The sea slid sideways faster the longer you played | Its drift was worked out from the wind now and all the time you had played | The drift adds up little by little | Follow the pattern through an hour of play while the wind turns | Fixed |
| V16 | Ships at sea were rounded blocks. Water showed through the sails, a lowered sail was a stick, and the crew was painted over the canvas | One small drawing turned by hand, people drawn last | Every ship is drawn from its real shape on 32 headings: planks, decks, guns, rigging, sails that fill and furl, holes when hit. People stand between the hull and the sails, you are at the wheel, flags fly with the wind, and there is foam, wake, smoke and a lantern at night | Seven ships on eight headings, full and furled; day, night, storm and battle, upright and sideways; 12 s of hard turning among four ships at 60 frames a second | Fixed, checked by eye |
| V17 | A sinking ship was cut off square and gone in two seconds, yours too; wreckage floated before she was under | A picture sliding behind a line | She goes down by the bow in boiling water, slower, and what is left floats up afterwards | Film of an enemy and of your own ship going down | Fixed, checked by eye |

## Fixed in the first version

Finisher button ignored; beaten bosses waking up; burn finishing a boss twice; dying during a finisher; boarding from the
dock; parry lesson never passing; crew fighting your sparring partner; perfect dodge almost never triggering; crashes in
town chat and in news written at sea; cannonballs vanishing; interrupted attacks losing their lunge; move names replaced
by numbers; fights ending too quickly.
