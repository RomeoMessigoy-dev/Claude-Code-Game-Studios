/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake styles: how a way of fighting is put together. Each of the styles that are learned on the way lives in a file
   of its own (twin, buckler, kicks, anchor) and hands everything it is made of to addStyle, which tells the rest of the game. */
'use strict';
/**
 * Teach the game a way of fighting.
 *   n blurb play good bad verb    what it is called, what it is like, how it ends people
 *   late first                    where to learn it, and the weapon it is learned with
 *   l h e g d r a x               strikes: the string, heavy, the two endings, out of a dodge, out of a run, in the air, out of a guard
 *   c                             its own answer after a parry, if it has one
 *   wall                          the share of a blocked blow that a shield keeps off (it also makes parrying easier)
 *   swat                          its light blows knock whatever is thrown or shot out of the air
 *   hop fleet worn                at home in the air: one more jump and a way of standing on heads; how much faster on foot; the words for a weapon that is worn
 *   beyond                        beyond(p): what the last light blow of a string goes on to do once the style is well known, in place of a wave
 *   mv anim                       those strikes, and every movement the style has
 *   stance ready guard light      how it stands, keeps moving, covers up; light ones spring backward
 *   pace carry                    how it walks with the weapon out, and where the weapon goes at a run
 *   as                            its own version of what every style can do: rise, plunge, counter, win...
 *   span len pitch kind           where the edge begins and ends, how long it is, how it sounds and how it feels
 *   arts art ends                 the four techniques, their scripts, the names of the two endings
 *   fin final last                the finisher, the name of the last blow of a captain fight and the pose for it
 *   yours                         the same strikes in the hands of somebody who copies you
 *   weapons                       everything there is to fight with
 */
function addStyle(k, s) {
  Object.assign(ANIM, s.anim);
  Object.assign(MV, s.mv);
  STYLE[k] = Object.assign({}, STYLE[k], pickOf(s, 'n blurb play good bad late first l h e g d r a x c wall swat hop fleet worn beyond el tempo'));
  STYLE_VERB[k] = s.verb;
  STANCE[k] = pose3(REST, s.stance);
  if (s.ready) READY[k] = s.ready;
  PUP.GUARD[k] = pose3(STANCE[k], s.guard);
  if (s.light) PUP.LIGHT.add(k);
  MOTION.PACE[k] = s.pace;
  if (s.carry) MOTION.RUN_UP[k] = s.carry;
  for (const n in s.as) (AS[n] = AS[n] || {})[k] = s.as[n];
  if (s.span) VFX.SPAN[k] = s.span;
  if (s.len) RIG.WLEN[k] = s.len;
  Snd.PITCH[k] = s.pitch;
  HIT_KIND[k] = s.kind;
  ENDER[k] = s.ends;
  FIN[k] = s.fin;
  FINAL[k] = s.final;
  LAST_POSE[k] = s.last;
  ARTS[k] = s.arts;
  Object.assign(ART, s.art);
  Object.assign(WEAPONS, s.weapons);
  YOURS[k] = s.yours;
  const an = i => MV[i] && MV[i].an;
  for (const [to, L] of [
    ['one', [s.l[0]]],
    ['two', [s.l[1]]],
    ['four', [s.l[2]]],
    ['three', [s.l[s.l.length - 1]]],
    ['heavy', [s.h]],
    ['flurry', [s.e]],
    ['cross', [s.g]],
    ['dash', [s.d]],
    ['run', [s.r]],
    ['rise', s.a],
  ])
    for (const i of L) if (an(i)) ECHO[an(i)] = to;
}
/** The weapon somebody of a given rank carries: every style has one of each grade, 1 to 5. */
const wepOf = (k, gr) => Object.keys(WEAPONS).find(w => WEAPONS[w].k === k && WEAPONS[w].gr === gr);
/** Some of the fields of an object, by name. */
function pickOf(o, names) {
  const r = {};
  for (const n of names.split(' ')) if (o[n] !== undefined) r[n] = o[n];
  return r;
}
