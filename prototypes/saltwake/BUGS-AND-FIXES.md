# Bugs and fixes

"Tested" means the fix was run again in Chromium, either by a scripted bot using the game's inputs or by a real tap, key press or drag. No person has playtested the game, and it has not run on a physical phone.

| Bug | Cause | Fix | Tested |
|---|---|---|---|
| Heavy-attack button did not finish a beaten boss | The attack code consumed the press before the finisher check | Finisher is checked first; it also triggers by itself after 12 seconds | Yes, boss runs |
| A beaten boss could wake and attack during its aftermath | It stayed hostile until removed | It turns peaceful as soon as it is resolved | Yes, boss runs |
| Burn or bleed could "beat" a boss a second time and leave a stuck prompt | Damage over time kept ticking through the finisher | Effects are cleared and a boss can only fall once | Yes, boss runs |
| Player could die while the boss knelt | Lingering hazards | Player cannot be hurt until the finisher | Boss runs passed; not isolated in its own test |
| Could not board the ship from the end of the dock | Ship moored 96 px away, reach was 92 px | Reach is now 135 px | Yes |
| Parry lesson could never be passed | Parries were not counted | They are counted | Yes |
| Crew beat your sparring master for you | They joined lessons | They stand aside and return afterwards | Yes, lessons run |
| Perfect dodge almost never triggered | Dodging moved you out of reach, so no hit was judged | Slipping just out of reach now counts | Yes, lesson passes |
| Crash when some residents chatted | One of them had no profile | Only residents with profiles chat | Yes |
| Crash writing news about a raid from a reef or ship | No island name was available there | Falls back to the home port | Yes |
| Cannonballs could vanish before landing | Removed when their timer ended, before the hit check | Kept until they land | Yes, naval duels |
| Interrupted attacks lost their next lunge | A flag was not reset | Reset at the start of each attack | Not isolated |
| Move and weapon names were overwritten by numbers | One field had two meanings | Separate fields | Yes, data check |
| Early camps died in 2 to 3 seconds, bosses too quickly | Health too low | Both raised | Bot only; needs human feel |
| Messages covered the fight; boss card overlapped dialogue on phones; wind arrow sat under Menu | Layout | Moved | Yes, screenshots |

## Known gaps
- No house interiors. Doors do not open.
- 15 bosses plus the rival, 14 shards, 26 weapons, 11 named companions, 15 islands: a complete set, not hundreds.
- Several shard powers and weapons share attack animations.
- Factions raid and take islands by simulation. You fight raids on foot; there are no armies to command.
- Sinking puts you back in port with a repaired ship and 15% less coin. Ships cannot be lost for good.
- One save slot, kept in the browser. Clearing site data deletes it.
- Hob Brask, Juno Halloway and the final secret boss beat the test bot often. They may be too hard on Fair.
- Offline, the pixel font falls back to a system font.
- Not tested: Safari, Firefox, gamepads, physical phones, sessions longer than a few minutes of real time.
