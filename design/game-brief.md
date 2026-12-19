# Cursed Grade — Game Brief

**Pitch:** Create your own jujutsu sorcerer, start at Grade 4 with almost nothing, and fight, train and explore a pixel-art Tokyo until you reach Special Grade — with Black Flash timing strikes and Domain Expansions that transform every fight.

**Genre:** action RPG + beat-'em-up (real-time melee with a z-axis for air combos)

**Controls:** WASD move · Space jump (double jump) · J light · K heavy (W/S+K launcher, air K slam) · L block / parry · Shift dodge / dash · F grab · C charge cursed energy · 1-4 techniques · R Domain Expansion · E talk / interact · Tab menu · M map · P pause

**Question:** does moving and fighting as a sorcerer feel fluid and powerful enough that you want to keep going from Grade 4 toward Special Grade?

**Hooks:** Black Flash timing strike; Domain Expansions that change the whole fight (arena, rules, music, sure-hit, clashes); a custom sorcerer who levels into canon-inspired techniques, each with its own moveset.

**Intent:** payoff builds (you said: "start as a beginner ... gradually become an incredibly powerful sorcerer")

## In your words
Make it pixelated like this but don't actually make the map like that [reference image: references/pasted-1.jpg]

PROJECT: JUJUTSU KAISEN — THE ULTIMATE 2D/3D ACTION RPG — full prompt (sections 1–16 and the final instruction) as typed in the conversation: create your own sorcerer, insane combat system, domain expansions, cursed techniques, Black Flash system, character system, movement and animations, massive open world, boss system, progression (Grade 4 → Special Grade), NPC and world simulation, visual quality, UI and game feel, audio, technical requirements (maintain a BUGS AND FIXES section; document incomplete features honestly), development priorities (phases 1–8). "Your main priority is GAME FEEL."

## Look and references
- Look: chunky isometric pixel art at a low internal resolution scaled up nearest-neighbour; saturated palette like the reference — deep greens, warm timber, teal shallows, navy water — turned toward a Tokyo/Jujutsu setting: grey asphalt, dark tiled roofs, neon shop signs; cursed zones purple-black. Cursed energy: blue for sorcerers, red-purple for curses. Every figure an outlined pixel sprite, never emoji, never plain circles. Signature detail: Black Flash flips the screen to an inverted black-and-red frame. *(inferred (strong))*
- References: references/pasted-1.jpg (pixel density, outlined iso buildings, colour richness — NOT its map).
- View: 2.5D isometric · Camera: follows the hero with smoothing; shake, hit-stop zoom, domain camera pulls. *(inferred (strong))*

## First minute
You make your sorcerer: name, hair / skin / outfit colours, fighting style (Brawler / Blade / Swift). You arrive in the Jujutsu High courtyard; a teacher NPC teaches by doing: move, jump, J-J-J chain. A training dummy teaches heavy, launcher, air combo and dodge. A Grade 4 curse crawls out of the shrine; your first kill bursts XP. Its last hit opens a Black Flash prompt — landing it is the first payoff. *(guessed)*

## Challenge
Real trouble arrives at about minute 3–5 in the city: packs of 3–5 curses around a Grade 3 brute. Death returns you to the last shrine with everything kept and some yen lost. Later: Grade 2/1 zones, roaming special grades, bosses with phases and domains of their own. *(guessed)*

## Core loop
- Explore → fight curses / take missions → XP, yen, skill points
- Unlock techniques, gear and rank up → reach stronger zones and bosses → repeat
- Leads: action leads timing, targeting and camera; the action RPG leads progression and loot.

## Goal & fail state
- Reach Special Grade by beating the final special-grade boss in the cursed district. Death returns you to a shrine.

## Features
- [x] Character creator (name, colours, fighting style)
- [x] Fluid combat: light chains, heavy, launcher, air combo, slam, dash attack, dodge + perfect dodge, block + parry + counter, grab/throw, finishers, hit-stop, shake, trails, debris
- [x] Black Flash: timing window, distortion frame, chain bonus
- [x] Cursed techniques with distinct movesets (Limitless, Shrine, Ten Shadows, Disaster Flames, Blood Manipulation, Boogie Woogie, Cursed Speech, Straw Doll, Idle Transfiguration, Ratio, ...)
- [x] Domain Expansions: hand-sign cinematic, domain arena, sure-hit, clash, collapse, cooldown
- [x] Open world: Jujutsu High, Tokyo streets/shops, neighbourhood, forest, subway, cursed district; NPCs, day/night, rain, destructible props
- [x] Bosses with phases and intros; missions, side quests, random events
- [x] Progression: levels, skill points, Grade 4 → Special Grade, shop gear/accessories, technique mastery
- [x] Canon-inspired playable presets with their techniques
- [x] HUD (HP/CE/stamina, hotbar + cooldowns, level/rank, quest tracker, minimap) and menus (skills, inventory, map); procedural Web Audio

## Your systems
- combat · in the slice
- Black Flash · in the slice
- cursed techniques · in the slice
- domain expansions · in the slice
- open world and exploration · in the slice
- bosses · in the slice
- missions and progression · in the slice
- character customization · in the slice
- NPCs and world simulation · thin stand-in *(guessed)*
- equipment, clothing, accessories · thin stand-in *(guessed)*
- day and night, weather · thin stand-in *(guessed)*
- building interiors · thin stand-in *(guessed)*
- character dialogue voice · later *(guessed)*

## Keep
-

## Avoid
- the reference image's map (an island port)
- attacks where the player simply stands still and presses buttons
- every technique feeling like the same moveset with different colours
- unnecessarily large UI elements
- effects so overwhelming players cannot understand what is happening
- broken placeholder features

## Out of scope
- voice acting (procedural sound and text dialogue instead): change it after play
- true 3D (2.5D isometric instead): change it after play
- full ragdoll physics (knockback arcs and tumbles instead)

## Build order
1. The slice: creator → courtyard tutorial → city packs → cursed-district boss and Special Grade; phases 1–4 deep, 5–8 first pass.
2. Deepen the world, more techniques and bosses, balance and polish after play.

---
**Kill condition:** if combat still feels stiff after two tuning rounds.

**Who it's for / what they feel:** JJK fans who want to feel a sorcerer's power grow under their own hands.

**Games you love / don't:** —
