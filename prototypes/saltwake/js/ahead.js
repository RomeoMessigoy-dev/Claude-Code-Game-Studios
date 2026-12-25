/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake, work done ahead of need: ground, pictures and the moving sea are made a little at a time in the moments
   a frame has to spare, so that nothing has to be drawn in a hurry when it comes into view. */
'use strict';
const AHEAD = (() => {
  const at = { x: 0, y: 0, z: null },
    v = { x: 0, y: 0 };
  let jobs = [], // things to make when there is nothing more pressing, as generators with short steps
    sweep = 0;
  const seas = () => [GROUND.brew('calm'), GROUND.brew('rough')];
  /** Go on with the waiting jobs until the time is up. Returns true while there are any left. */
  function idle(until) {
    while (jobs.length) {
      if (jobs[0].next().done) jobs.shift();
      if (performance.now() >= until) break;
    }
    return jobs.length > 0;
  }
  return {
    /** Work for the spare part of one frame. */
    tick(dt, until) {
      const z = R.z,
        f = Math.min(1, dt * 4);
      if (at.z !== z) {
        at.z = z;
        v.x = v.y = 0;
      } else if (dt > 0) {
        v.x = lerp(v.x, clamp((R.vx - at.x) / dt, -400, 400), f);
        v.y = lerp(v.y, clamp((R.vy - at.y) / dt, -400, 400), f);
      }
      at.x = R.vx;
      at.y = R.vy;
      PICS.now += dt;
      if ((sweep += dt) > 5) {
        sweep = 0;
        PICS.tidy();
      }
      if (GROUND.ahead(z, R.vx, R.vy, VW, VH, v.x, v.y, until)) return true;
      return VIEW.ahead(until) || idle(until);
    },
    /** A new voyage: start on the sea first, it is the largest thing. */
    begin() {
      jobs = seas();
      at.z = null;
    },
    /** Behind the wave: everything the first minute needs. Returns true while there is still something to do. */
    settle(until) {
      if (at.z !== R.z) {
        VIEW.aim();
        at.z = R.z;
        at.x = R.vx;
        at.y = R.vy;
        v.x = v.y = 0;
      }
      if (GROUND.ahead(R.z, R.vx, R.vy, VW, VH, 0, 0, until) || VIEW.ahead(until)) return true;
      // the calm sea is needed at once; the rough one can be made while you play
      if (R.z === WORLD && jobs.length > 1) idle(until);
      return R.z === WORLD && jobs.length > 1;
    },
    get left() {
      return jobs.length;
    },
  };
})();
