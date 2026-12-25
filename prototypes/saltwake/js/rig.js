/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake body rig: a jointed 3D figure drawn as pixels. A pose (see anims.js) becomes joints,
   joints become shaded limbs in a depth buffer, and the buffer becomes a sprite. One figure can
   face any direction, wear anything and be drawn at any size, so the same code makes the people
   in the world, the portraits and the wanted posters. */
'use strict';
const RIG = (() => {
  /* ---------- the drawing buffer ----------
     Body space is world units: X right, Y toward the viewer, Z up. On screen a step in Y counts half. */
  const N = 352;
  const col = new Int32Array(N * N),
    dep = new Float32Array(N * N).fill(-1e9),
    pid = new Uint8Array(N * N);
  const CA = 0.5,
    CB = 0.866,
    CG = 0.5,
    DET = CA * CG + CB;
  const LX = -0.532,
    LY = -0.411,
    LZ = 0.74; // light from the upper left, on screen
  const D = Math.PI / 180;
  let clip = 0, // when set, nothing is drawn below the ground (planted swords)
    K = 2,
    ox = 176,
    oy = 240,
    bx0 = N,
    by0 = N,
    bx1 = -1,
    by1 = -1;

  /** Clear the buffer and choose the scale (pixels per unit) and where the feet stand. */
  function begin(k = 2, x = 176, y = 240) {
    for (let j = by0; j <= by1; j++) {
      const a = j * N + bx0,
        b = j * N + bx1 + 1;
      pid.fill(0, a, b);
      dep.fill(-1e9, a, b);
    }
    bx0 = by0 = N;
    bx1 = by1 = -1;
    K = k;
    ox = x;
    oy = y;
  }
  const seen = (x0, y0, x1, y1) => {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  };
  /* colours are packed as the canvas stores them: 0xAABBGGRR */
  const abgr = c => (0xff000000 | ((c & 255) << 16) | (c & 0xff00) | (c >> 16)) | 0;
  const rampC = new Map();
  /** Four tones of a colour, darkest first: shadows lean violet, lights lean warm. */
  function ramp(c, kind = 'cloth') {
    const key = kind + rgb(c);
    let r = rampC.get(key);
    if (r) return r;
    const b = rgb(c),
      q =
        kind === 'skin'
          ? [mixC(b, 0x4a1734, 0.52), mixC(b, 0x8a3040, 0.27), b, mixC(b, 0xfff0d2, 0.26)]
          : kind === 'metal'
            ? [mixC(b, 0x16142e, 0.62), mixC(b, 0x2a2a58, 0.36), b, mixC(b, 0xffffff, 0.68)]
            : kind === 'glow'
              ? [mixC(b, 0x2a1a5a, 0.15), b, mixC(b, 0xffffff, 0.35), mixC(b, 0xffffff, 0.8)]
              : kind === 'hair'
                ? [mixC(b, 0x120a26, 0.55), mixC(b, 0x1c1040, 0.32), b, mixC(b, 0xfff0d0, 0.26)]
                : [mixC(b, 0x140c2a, 0.56), mixC(b, 0x241445, 0.31), b, mixC(b, 0xffeec4, 0.2)];
    r = Int32Array.from(q.map(abgr));
    rampC.set(key, r);
    return r;
  }
  const toneOf = v => (v > 0.9 ? 3 : v > 0.38 ? 2 : v > -0.12 ? 1 : 0);

  /** A sphere. */
  function ball(p, r, m, id) {
    const x = ox + p[0] * K,
      y = oy + (CA * p[1] - p[2]) * K,
      d = (CB * p[1] + CG * p[2]) * K;
    r *= K;
    const x0 = Math.max(1, Math.floor(x - r)),
      x1 = Math.min(N - 2, Math.ceil(x + r)),
      y0 = Math.max(1, Math.floor(y - r)),
      y1 = Math.min(N - 2, Math.ceil(y + r));
    if (x1 < x0 || y1 < y0) return;
    seen(x0, y0, x1, y1);
    for (let j = y0; j <= y1; j++) {
      const dy = j + 0.5 - y;
      for (let i = x0, q = j * N + x0; i <= x1; i++, q++) {
        const dx = i + 0.5 - x,
          e = r * r - dx * dx - dy * dy;
        if (e < 0) continue;
        const h = Math.sqrt(e);
        if (d + h <= dep[q]) continue;
        dep[q] = d + h;
        pid[q] = id;
        col[q] = m[toneOf((dx * LX + dy * LY + h * LZ) / r)];
      }
    }
  }
  /** A limb: a capsule from a to b that tapers from ra to rb. */
  function cap(a, b, ra, rb, m, id) {
    const ax = ox + a[0] * K,
      ay = oy + (CA * a[1] - a[2]) * K,
      ad = (CB * a[1] + CG * a[2]) * K,
      ux = ox + b[0] * K - ax,
      uy = oy + (CA * b[1] - b[2]) * K - ay,
      ud = (CB * b[1] + CG * b[2]) * K - ad,
      L2 = ux * ux + uy * uy;
    if (ud * ud > L2) ball(ud > 0 ? b : a, ud > 0 ? rb : ra, m, id);
    ra *= K;
    rb *= K;
    const R = Math.max(ra, rb),
      x0 = Math.max(1, Math.floor(Math.min(ax, ax + ux) - R)),
      x1 = Math.min(N - 2, Math.ceil(Math.max(ax, ax + ux) + R)),
      y0 = Math.max(1, Math.floor(Math.min(ay, ay + uy) - R)),
      y1 = Math.min(N - 2, Math.ceil(Math.max(ay, ay + uy) + R));
    if (x1 < x0 || y1 < y0) return;
    seen(x0, y0, x1, y1);
    const iv = L2 > 0.01 ? 1 / L2 : 0,
      dr = rb - ra;
    for (let j = y0; j <= y1; j++) {
      const py = j + 0.5 - ay;
      for (let i = x0, q = j * N + x0; i <= x1; i++, q++) {
        const px = i + 0.5 - ax;
        let t = (px * ux + py * uy) * iv;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = px - ux * t,
          dy = py - uy * t,
          r = ra + dr * t,
          e = r * r - dx * dx - dy * dy;
        if (e < 0) continue;
        const h = Math.sqrt(e),
          d = ad + ud * t + h;
        if (d <= dep[q] || (clip && CA * d < CB * (j + 0.5 - oy))) continue;
        dep[q] = d;
        pid[q] = id;
        col[q] = m[toneOf((dx * LX + dy * LY + h * LZ) / r)];
      }
    }
  }
  /** An ellipsoid with its own axes f, s, u and radii. `fn(qf,qs,qu)` may choose another ramp per point, or null to leave a hole. */
  function ell(c, F, S, U, rf, rs, ru, m, id, fn, bias = 0) {
    const a0 = F[0] / rf,
      a1 = F[1] / rf,
      a2 = F[2] / rf,
      b0 = S[0] / rs,
      b1 = S[1] / rs,
      b2 = S[2] / rs,
      c0 = U[0] / ru,
      c1 = U[1] / ru,
      c2 = U[2] / ru;
    const cx_ = ox + c[0] * K,
      cy = oy + (CA * c[1] - c[2]) * K,
      cd = (CB * c[1] + CG * c[2] + bias) * K;
    const v1 = 1 / DET,
      v2 = CA / DET,
      f_ = a1 * v1 + a2 * v2,
      s_ = b1 * v1 + b2 * v2,
      u_ = c1 * v1 + c2 * v2,
      bb = f_ * f_ + s_ * s_ + u_ * u_;
    const ex = K * Math.hypot(F[0] * rf, S[0] * rs, U[0] * ru),
      yy = (A, r) => (CA * A[1] - A[2]) * r,
      ey = K * Math.hypot(yy(F, rf), yy(S, rs), yy(U, ru));
    const x0 = Math.max(1, Math.floor(cx_ - ex)),
      x1 = Math.min(N - 2, Math.ceil(cx_ + ex)),
      y0 = Math.max(1, Math.floor(cy - ey)),
      y1 = Math.min(N - 2, Math.ceil(cy + ey));
    if (x1 < x0 || y1 < y0) return;
    seen(x0, y0, x1, y1);
    const iK = 1 / K,
      wx = -0.532,
      wy = 0.435,
      wz = 0.726;
    for (let j = y0; j <= y1; j++) {
      const py = (j + 0.5 - cy) * iK,
        y_ = (CG * py) / DET,
        z_ = (-CB * py) / DET;
      for (let i = x0, q = j * N + x0; i <= x1; i++, q++) {
        const px = (i + 0.5 - cx_) * iK,
          af = a0 * px + a1 * y_ + a2 * z_,
          as = b0 * px + b1 * y_ + b2 * z_,
          au = c0 * px + c1 * y_ + c2 * z_,
          ab = af * f_ + as * s_ + au * u_,
          disc = ab * ab - bb * (af * af + as * as + au * au - 1);
        if (disc < 0) continue;
        const t = (Math.sqrt(disc) - ab) / bb,
          d = cd + t * K;
        if (d <= dep[q] || (clip && CA * d < CB * (j + 0.5 - oy))) continue;
        const qf = af + t * f_,
          qs = as + t * s_,
          qu = au + t * u_;
        let k = m;
        if (fn) {
          k = fn(qf, qs, qu);
          if (!k) continue;
        }
        const nx = a0 * qf + b0 * qs + c0 * qu,
          ny = a1 * qf + b1 * qs + c1 * qu,
          nz = a2 * qf + b2 * qs + c2 * qu,
          nl = (nx * wx + ny * wy + nz * wz) / Math.sqrt(nx * nx + ny * ny + nz * nz);
        dep[q] = d;
        pid[q] = id;
        col[q] = k[toneOf(nl)];
      }
    }
  }
  /** A flat blade from a to b with half-widths wa and wb along direction E; one edge catches the light. */
  function bar(a, b, wa, wb, E, m, id) {
    cap(a, b, 0.42, 0.34, m, id);
    const ax = ox + a[0] * K,
      ay = oy + (CA * a[1] - a[2]) * K,
      ad = (CB * a[1] + CG * a[2]) * K,
      ux = ox + b[0] * K - ax,
      uy = oy + (CA * b[1] - b[2]) * K - ay,
      ud = (CB * b[1] + CG * b[2]) * K - ad,
      vx = E[0] * K,
      vy = (CA * E[1] - E[2]) * K,
      vd = (CB * E[1] + CG * E[2]) * K,
      det = ux * vy - uy * vx;
    if (Math.abs(det) < 0.4) return;
    const w = Math.max(wa, wb),
      X = [ax - vx * w, ax + vx * w, ax + ux - vx * w, ax + ux + vx * w],
      Y = [ay - vy * w, ay + vy * w, ay + uy - vy * w, ay + uy + vy * w],
      x0 = Math.max(1, Math.floor(Math.min(X[0], X[1], X[2], X[3]))),
      x1 = Math.min(N - 2, Math.ceil(Math.max(X[0], X[1], X[2], X[3]))),
      y0 = Math.max(1, Math.floor(Math.min(Y[0], Y[1], Y[2], Y[3]))),
      y1 = Math.min(N - 2, Math.ceil(Math.max(Y[0], Y[1], Y[2], Y[3])));
    if (x1 < x0 || y1 < y0) return;
    seen(x0, y0, x1, y1);
    for (let j = y0; j <= y1; j++)
      for (let i = x0, q = j * N + x0; i <= x1; i++, q++) {
        const px = i + 0.5 - ax,
          py = j + 0.5 - ay,
          t = (px * vy - py * vx) / det;
        if (t < -0.01 || t > 1.01) continue;
        const v = (ux * py - uy * px) / det,
          h = wa + (wb - wa) * t;
        if (v > h || v < -h) continue;
        const d = ad + ud * t + vd * v + 0.6;
        if (d <= dep[q] || (clip && CA * d < CB * (j + 0.5 - oy))) continue;
        dep[q] = d;
        pid[q] = id;
        col[q] = m[v > h * 0.3 ? 3 : v < -h * 0.45 ? 1 : 2];
      }
  }
  /** Colour one pixel at a point on the body, if that part of the body is what shows there. */
  function dot(x, y, c, id) {
    x |= 0;
    y |= 0;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const q = y * N + x;
    if (pid[q] === id) col[q] = c;
  }

  /* ---------- joints ---------- */
  const HC = 13.6, // hip height
    TOR = 8.2,
    THI = 6.4,
    SHI = 6.1,
    ARU = 5.3,
    ARF = 5.1,
    HR = 4.5; // head radius
  const WLEN = { blade: 17, heavy: 25, spear: 27, hook: 22, quill: 27, sticks: 14, staff: 21 };
  const J = {},
    A = {};
  for (const k of 'H N C shR shL elR elL haR haL hpR hpL knR knL anR anL toR toL heR heL'.split(' ')) J[k] = [0, 0, 0];
  for (const k of 'Ft St Ut Fp Sp Fh Sh Uh W E O F S U'.split(' ')) A[k] = [0, 0, 0];
  const nrm = v => {
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    v[0] /= l;
    v[1] /= l;
    v[2] /= l;
    return v;
  };
  const crs = (o, a, b) => {
    const x = a[1] * b[2] - a[2] * b[1],
      y = a[2] * b[0] - a[0] * b[2],
      z = a[0] * b[1] - a[1] * b[0];
    o[0] = x;
    o[1] = y;
    o[2] = z;
    return o;
  };
  /** Bend a two-bone limb from `a` toward target `t`; `p` is the way the middle joint points. Writes the joint and the end reached. */
  function bend(a, t, l1, l2, p, mid, end) {
    let x = t[0] - a[0],
      y = t[1] - a[1],
      z = t[2] - a[2],
      d = Math.hypot(x, y, z) || 0.001;
    const L = clamp(d, Math.abs(l1 - l2) + 0.1, (l1 + l2) * 0.998);
    x /= d;
    y /= d;
    z /= d;
    const q = (l1 * l1 - l2 * l2 + L * L) / (2 * L),
      h = Math.sqrt(Math.max(0, l1 * l1 - q * q)),
      k = p[0] * x + p[1] * y + p[2] * z;
    let a0 = p[0] - x * k,
      a1 = p[1] - y * k,
      a2 = p[2] - z * k;
    d = Math.hypot(a0, a1, a2) || 1;
    mid[0] = a[0] + x * q + (a0 / d) * h;
    mid[1] = a[1] + y * q + (a1 / d) * h;
    mid[2] = a[2] + z * q + (a2 / d) * h;
    end[0] = a[0] + x * L;
    end[1] = a[1] + y * L;
    end[2] = a[2] + z * L;
  }
  const t1 = [0, 0, 0],
    t2 = [0, 0, 0],
    t3 = [0, 0, 0];
  /** Lift a weapon held `z` above the ground until all `l` of it is clear of it. */
  function clear(W, z, l) {
    if (W[2] >= 0 || W[2] <= -0.95) return;
    const n = (0.5 - z) / l;
    if (W[2] >= n) return;
    const q = Math.hypot(W[0], W[1]) || 1,
      m = Math.min(0, Math.max(n, -1)),
      r = Math.sqrt(1 - m * m);
    W[0] = (W[0] / q) * r;
    W[1] = (W[1] / q) * r;
    W[2] = m;
  }
  /** Turn a pose into joint positions (J) and axes (A) around the ground point, facing angle `th`. `mir` -1 swaps hands. */
  function solve(L, p, th, mir = 1) {
    const sc = L.scale || 1,
      bw = L.build || 1,
      ss = Math.sin,
      cc = Math.cos;
    // all of this is in the body's own frame: forward, right, up
    const py = p[3] * D,
      cy = py + p[6] * D,
      H = J.H,
      Ut = A.Ut,
      Ft = A.Ft,
      St = A.St,
      Fp = A.Fp,
      Sp = A.Sp;
    H[0] = p[0];
    H[1] = p[1];
    H[2] = HC + p[2];
    Fp[0] = cc(py);
    Fp[1] = ss(py);
    Fp[2] = 0;
    Sp[0] = -ss(py);
    Sp[1] = cc(py);
    Sp[2] = 0;
    const tp = p[4] * D,
      tr = p[5] * D;
    Ut[0] = ss(tp) * cc(tr);
    Ut[1] = ss(tr);
    Ut[2] = cc(tp) * cc(tr);
    nrm(Ut);
    Ft[0] = cc(cy);
    Ft[1] = ss(cy);
    Ft[2] = 0;
    const k = Ft[0] * Ut[0] + Ft[1] * Ut[1];
    Ft[0] -= Ut[0] * k;
    Ft[1] -= Ut[1] * k;
    Ft[2] -= Ut[2] * k;
    nrm(Ft);
    crs(St, Ut, Ft);
    const Nk = J.N,
      sw = 3.75 * bw;
    for (let i = 0; i < 3; i++) {
      Nk[i] = H[i] + Ut[i] * TOR;
      J.shR[i] = Nk[i] + St[i] * sw - Ut[i] * 0.95;
      J.shL[i] = Nk[i] - St[i] * sw - Ut[i] * 0.95;
      J.hpR[i] = H[i] + Sp[i] * 1.75 * bw - (i === 2 ? 0.6 : 0);
      J.hpL[i] = H[i] - Sp[i] * 1.75 * bw - (i === 2 ? 0.6 : 0);
    }
    // weapon and hands
    const W = A.W,
      O = A.O;
    W[0] = p[17];
    W[1] = p[18];
    W[2] = p[19];
    nrm(W);
    O[0] = p[20];
    O[1] = p[21];
    O[2] = p[22];
    nrm(O);
    const arm = (sh, i0, reach, sg, el, ha, grip) => {
      t1[0] = p[i0];
      t1[1] = p[i0 + 1];
      t1[2] = p[i0 + 2];
      nrm(t1);
      const r = clamp(reach, 0.12, 1) * (ARU + ARF);
      for (let i = 0; i < 3; i++) t2[i] = sh[i] + (Ft[i] * t1[0] + St[i] * t1[1] + Ut[i] * t1[2]) * r;
      if (grip > 0) for (let i = 0; i < 3; i++) t2[i] = lerp(t2[i], J.haR[i] + W[i] * p[37], grip);
      for (let i = 0; i < 3; i++) t3[i] = Ft[i] * -0.4 + St[i] * 0.5 * sg - Ut[i] * 0.72;
      bend(sh, t2, ARU, ARF, t3, el, ha);
    };
    arm(J.shR, 9, p[12], 1, J.elR, J.haR, 0);
    const wl = L.wpn && (L.wpn.k === 'anchor' ? p[39] + 10.6 * (L.wpn.z || 1) : WLEN[L.wpn.k]);
    if (wl && !p[32]) clear(W, J.haR[2] + p[34], L.wpn.l || wl);
    arm(J.shL, 13, p[16], -1, J.elL, J.haL, p[35]);
    if (wl && !p[32] && L.wpn.k === 'twin') clear(O, J.haL[2] + p[34], L.wpn.l || wl);
    // legs: the ball of the foot stays put while the heel lifts
    const leg = (hp, i0, sg, kn, an, to, he) => {
      const pi = p[i0 + 3] * D,
        up = Math.max(0, pi),
        c = cc(pi),
        s = ss(pi),
        fy = py * 0.6 + sg * 0.16,
        fx = cc(fy),
        fs = ss(fy);
      t1[0] = p[i0] + fx * 2 * (1 - cc(up));
      t1[1] = p[i0 + 1] + fs * 2 * (1 - cc(up));
      t1[2] = p[i0 + 2] + 1.45 + 2 * ss(up);
      t2[0] = Fp[0] + Sp[0] * 0.12 * sg;
      t2[1] = Fp[1] + Sp[1] * 0.12 * sg;
      t2[2] = 0.1;
      bend(hp, t1, THI, SHI, t2, kn, an);
      to[0] = an[0] + fx * 2.3 * c;
      to[1] = an[1] + fs * 2.3 * c;
      to[2] = an[2] - 2.3 * s - 0.5;
      he[0] = an[0] - fx * 0.8 * c;
      he[1] = an[1] - fs * 0.8 * c;
      he[2] = an[2] + 0.8 * s - 0.45;
    };
    leg(J.hpR, 23, 1, J.knR, J.anR, J.toR, J.heR);
    leg(J.hpL, 27, -1, J.knL, J.anL, J.toL, J.heL);
    // head
    const hy = p[7] * D,
      hp = p[8] * D,
      Fh = A.Fh,
      Uh = A.Uh,
      hr = HR * (L.headS || 1);
    Fh[0] = cc(hy) * cc(hp);
    Fh[1] = ss(hy) * cc(hp);
    Fh[2] = -ss(hp);
    Uh[0] = cc(hy) * ss(hp);
    Uh[1] = ss(hy) * ss(hp);
    Uh[2] = cc(hp);
    crs(A.Sh, Uh, Fh);
    for (let i = 0; i < 3; i++) J.C[i] = Nk[i] + Ut[i] * 0.7 + Uh[i] * hr * 0.92 + Fh[i] * 0.5;
    // the blade's edge: whatever is most "up" across the weapon
    const E = A.E;
    if (Math.abs(W[2]) > 0.9) {
      E[0] = 1;
      E[1] = 0;
      E[2] = 0;
    } else {
      E[0] = 0;
      E[1] = 0;
      E[2] = 1;
    }
    const e = E[0] * W[0] + E[1] * W[1] + E[2] * W[2];
    E[0] -= W[0] * e;
    E[1] -= W[1] * e;
    E[2] -= W[2] * e;
    nrm(E);
    // now into the world: spin, somersault, tilt, facing
    const a = th + p[31] * D * mir,
      ca = cc(a),
      sa = ss(a),
      F = A.F,
      S = A.S,
      U = A.U;
    F[0] = ca;
    F[1] = sa;
    F[2] = 0;
    S[0] = -sa * mir;
    S[1] = ca * mir;
    S[2] = 0;
    U[0] = U[1] = 0;
    U[2] = 1;
    if (p[32]) {
      const c = cc(p[32] * D),
        s = ss(p[32] * D);
      for (let i = 0; i < 3; i++) {
        const f = F[i],
          u = U[i];
        U[i] = u * c + f * s;
        F[i] = f * c - u * s;
      }
    }
    if (p[33]) {
      const c = cc(p[33] * D),
        s = ss(p[33] * D);
      for (let i = 0; i < 3; i++) {
        const f = S[i],
          u = U[i];
        U[i] = u * c + f * s;
        S[i] = f * c - u * s;
      }
    }
    if (p[38]) {
      // turning about the length of the body, whichever way that points: a corkscrew
      const c = cc(p[38] * D),
        s = ss(p[38] * D);
      for (let i = 0; i < 3; i++) {
        const f = F[i],
          q = S[i];
        F[i] = f * c + q * s;
        S[i] = q * c - f * s;
      }
    }
    const zz = HC + p[34];
    for (const key in J) {
      const o = J[key],
        f = o[0],
        s = o[1],
        u = o[2] - HC;
      o[0] = (F[0] * f + S[0] * s + U[0] * u) * sc;
      o[1] = (F[1] * f + S[1] * s + U[1] * u) * sc;
      o[2] = (F[2] * f + S[2] * s + U[2] * u + zz) * sc;
    }
    for (const key in A) {
      if (key === 'F' || key === 'S' || key === 'U') continue;
      const o = A[key],
        f = o[0],
        s = o[1],
        u = o[2];
      o[0] = F[0] * f + S[0] * s + U[0] * u;
      o[1] = F[1] * f + S[1] * s + U[1] * u;
      o[2] = F[2] * f + S[2] * s + U[2] * u;
    }
    // heads are drawn as if seen from a little lower, so faces are not hidden under hair
    for (const key of ['Fh', 'Sh', 'Uh']) {
      const o = A[key],
        y = o[1],
        z = o[2];
      o[1] = y * 0.97 - z * 0.242;
      o[2] = z * 0.97 + y * 0.242;
    }
  }
  return {
    N,
    col,
    dep,
    pid,
    J,
    A,
    D,
    HR,
    WLEN,
    begin,
    ramp,
    ball,
    cap,
    ell,
    bar,
    dot,
    solve,
    nrm,
    abgr,
    /** Where a body-space point lands in the buffer. */
    at: (p, o) => {
      o[0] = ox + p[0] * K;
      o[1] = oy + (CA * p[1] - p[2]) * K;
      return o;
    },
    /** Hide whatever would be below the ground, for things stuck in it. */
    ground: on => (clip = on),
    get K() {
      return K;
    },
    get box() {
      return [bx0, by0, bx1, by1, ox, oy];
    },
  };
})();
