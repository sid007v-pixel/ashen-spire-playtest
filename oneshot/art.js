// 잿빛 첨탑 원샷판 - 도트 그림. 모든 그림은 여기서 코드로 찍는다(외부 그림 없음).
// 20색 고정. 관절 좌표(포즈)를 섞어 매 프레임 다시 그리므로 팔·허리·무기가 실제로 움직인다.
const PAL = ['', '#0e0d0c', '#1d1c1a', '#2b2926', '#3b3833', '#4f4a43', '#6a645a', '#8c857a', '#b3ab9d', '#ebe4d6',
  '#3a1f12', '#6e3418', '#a8541f', '#e3a64a', '#f6d88a', '#4a1a17', '#8f2f27', '#cf5d4c', '#3e5a52', '#86ad9f', '#5c6670'];
const A1 = 1, A2 = 2, A3 = 3, A4 = 4, A5 = 5, A6 = 6, A7 = 7, A8 = 8, A9 = 9, E1 = 10, E2 = 11, E3 = 12, E4 = 13, E5 = 14, B1 = 15, B2 = 16, B3 = 17, V1 = 18, V2 = 19, S1 = 20;
const RGB = PAL.map(h => h ? [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) : [0, 0, 0]);
const RAMP = {
  iron: [A3, A5, A6, A7, A8], dark: [A2, A3, A4, A5], ash: [A3, A4, A5, A6, A7], cloth: [A2, A3, A4], red: [B1, B1, B2, B2],
  hide: [E1, E1, E2], bone: [A5, A7, A8, A9], steel: [S1, A7, A8, A9], verd: [V1, V1, V2], fur: [A2, A3, A4, A5], pale: [A4, A6, A7, A8]
};
const PART_ID = { head: 1, body: 2, arm: 3, leg: 4, wing: 5, pack: 6 };

class Spr {
  constructor(w, h) { this.w = w; this.h = h; this.c = new Uint8Array(w * h); this.p = new Uint8Array(w * h); this.at = {}; }
  put(x, y, c, p) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = y * this.w + x; this.c[i] = c; if (p !== undefined) this.p[i] = PART_ID[p] || 0; }
  // 모양 하나를 칠한다: 왼쪽 위에서 오는 빛 + 1도트 외곽선
  fill(x0, y0, x1, y1, inside, ramp, part) {
    x0 = Math.floor(x0) - 1; y0 = Math.floor(y0) - 1; x1 = Math.ceil(x1) + 1; y1 = Math.ceil(y1) + 1;
    const w = x1 - x0 + 1, h = y1 - y0 + 1, m = new Int8Array(w * h).fill(-1), n = ramp.length;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const s = inside(x + x0 + .5, y + y0 + .5);
      if (s !== null) m[y * w + x] = Math.max(0, Math.min(n - 1, Math.floor(s * n)));
    }
    const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && m[y * w + x] >= 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (m[y * w + x] >= 0) this.put(x + x0, y + y0, ramp[m[y * w + x]], part);
      else if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) this.put(x + x0, y + y0, A1, part);
    }
  }
  ell(cx, cy, rx, ry, ramp, part) {
    this.fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => { const a = (x - cx) / rx, b = (y - cy) / ry, d = a * a + b * b; return d > 1 ? null : .5 - .36 * a - .42 * b; }, ramp, part);
  }
  limb(a, b, r1, r2, ramp, part) {
    const [x1, y1] = a, [x2, y2] = b, dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy || 1, R = Math.max(r1, r2);
    this.fill(Math.min(x1, x2) - R, Math.min(y1, y2) - R, Math.max(x1, x2) + R, Math.max(y1, y2) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / L)), r = r1 + (r2 - r1) * t, u = (x - x1 - dx * t) / r, v = (y - y1 - dy * t) / r;
      return u * u + v * v > 1 ? null : .5 - .4 * u - .36 * v;
    }, ramp, part);
  }
  poly(pts, ramp, part) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), ax = Math.min(...xs), bx = Math.max(...xs), ay = Math.min(...ys), by = Math.max(...ys);
    this.fill(ax, ay, bx, by, (x, y) => {
      let c = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; }
      return c ? 1 - (.62 * (x - ax) / (bx - ax || 1) + .38 * (y - ay) / (by - ay || 1)) : null;
    }, ramp, part);
  }
  line(a, b, c, part) {
    let [x, y] = a.map(Math.round); const [X, Y] = b.map(Math.round), dx = Math.abs(X - x), dy = -Math.abs(Y - y), sx = x < X ? 1 : -1, sy = y < Y ? 1 : -1; let e = dx + dy;
    for (let i = 0; i < 400; i++) { this.put(x, y, c, part); if (x === X && y === Y) break; const f = 2 * e; if (f >= dy) { e += dy; x += sx; } if (f <= dx) { e += dx; y += sy; } }
  }
  spot(x, y, cs, part) { x = Math.round(x); y = Math.round(y); cs.forEach(([dx, dy, c]) => this.put(x + dx, y + dy, c, part)); }
  eye(x, y, part) { this.spot(x, y, [[0, 0, E4], [1, 0, E5], [0, 1, E3], [1, 1, E3], [-1, 0, E1], [2, 0, E1]], part); }
  crack(x, y, part, s = 1) { this.spot(x, y, [[0, -4, E3], [0, -3, E4], [1, -2, E4], [1, -1, E5], [0, 0, E5], [-1, 1, E4], [-2, 2, E4], [-2, 3, E3], [2, 0, E3], [3, 1, E3], [-3, 0, E1], [4, 2, E1]], part); if (s > 1) this.crack(x + 5, y + 4, part); }
  stump(x, y, part) { this.spot(x, y, [[-1, 0, B2], [0, 0, E4], [1, 0, B2], [-1, 1, E3], [0, 1, E5], [1, 1, E3], [0, 2, B2], [-1, 2, B1], [1, 2, B1], [0, 4, E3]], part); }
  // 날 있는 무기: 폭이 있는 칼
  blade(a, b, w, part) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * w, ny = dx / L * w, q = [b[0] - dx / L * w * 1.6, b[1] - dy / L * w * 1.6];
    this.poly([[a[0] + nx, a[1] + ny], [q[0] + nx, q[1] + ny], b, [q[0] - nx, q[1] - ny], [a[0] - nx, a[1] - ny]], RAMP.steel, part);
    if (w > 1.5) this.line([a[0] + dx * .1, a[1] + dy * .1], [a[0] + dx * .8, a[1] + dy * .8], A6, part);
  }
}

const mix = (a, b, t) => a + (b - a) * t;
function lerpPose(p, q, t) { const o = {}; for (const k in q) o[k] = Array.isArray(q[k]) ? q[k].map((v, i) => mix((p[k] || q[k])[i], v, t)) : mix(p[k] ?? q[k], q[k], t); return o; }

/* ---------- 인간형 적 ---------- 좌표: 발 가운데가 (0,0), 위가 +. 왼쪽 아래의 나를 본다 */
const HELM = {}, WPN = {}; let artK = 1; // 구역마다 머리와 무기를 더 꽂는 자리, artK는 적이 둘일 때 그림 배율
const HP = { // 무기 팔(w), 반대 팔(o), 상체 기울기, 앉는 정도
  idle: { lean: 0, sit: 0, we: [-23, 54], wh: [-25, 40], tip: [-37, 66], oe: [22, 52], oh: [21, 38], step: 0 },
  wind: { lean: 7, sit: 3, we: [-16, 74], wh: [-6, 88], tip: [20, 104], oe: [18, 60], oh: [6, 74], step: 0 },
  hit: { lean: -13, sit: 6, we: [-27, 50], wh: [-36, 32], tip: [-54, 8], oe: [17, 54], oh: [27, 44], step: -7 },
  jab: { lean: -8, sit: 3, we: [-26, 58], wh: [-37, 54], tip: [-56, 46], oe: [21, 54], oh: [24, 42], step: -4 },
  guard: { lean: 3, sit: 6, we: [-20, 52], wh: [-14, 60], tip: [-20, 86], oe: [10, 52], oh: [-6, 56], step: 0 },
  cast: { lean: -3, sit: 0, we: [-26, 62], wh: [-31, 76], tip: [-38, 98], oe: [25, 62], oh: [30, 76], step: 0 },
  hurt: { lean: 11, sit: 4, we: [-15, 50], wh: [-21, 36], tip: [-36, 26], oe: [28, 56], oh: [32, 46], step: 3 },
  stun: { lean: 5, sit: 9, we: [-17, 46], wh: [-19, 30], tip: [-35, 14], oe: [20, 46], oh: [20, 30], step: 0 }
};
function human(o, ps, br, bob) {
  const k = o.k || 1, W = Math.round(136 * k), H = Math.round(116 * k), g = new Spr(W, H), cx = W * .55, by = H - 6, P = ps;
  const sit = P.sit + (br.leg ? 9 : 0), U = (x, y) => [cx + (x + P.step + P.lean * y / 80) * k, by - (y - sit) * k + bob], G = (x, y) => [cx + (x + P.step * .5) * k, by - y * k];
  const A = o.armor, L = o.limb, hip = [U(-6, 37), U(6, 37)], t = o.thin || 1;
  if (o.cape) g.poly([U(-10, 70), U(14, 70), U(22 + P.lean * -.4, 26), G(24, 6), G(6, 10), U(-6, 34)], o.cape, 'body');
  // 다리
  const boot = (x, y) => g.limb([x + 2 * k, y], [x - 4 * k, y + k], 3.2 * k, 2.4 * k, o.boot || L, 'leg');
  if (br.leg) { const kn = G(13, 18); g.limb(hip[1], kn, 5 * k * t, 4 * k * t, L, 'leg'); g.stump(kn[0], kn[1] + 2, 'leg'); const k2 = G(-16, 9); g.limb(hip[0], k2, 5 * k * t, 4 * k * t, L, 'leg'); const f2 = G(0, 3); g.limb(k2, f2, 4 * k * t, 3 * k * t, L, 'leg'); }
  else {
    const k1 = G(12, 19 - sit * .3), f1 = G(15, 4); g.limb(hip[1], k1, 5 * k * t, 3.8 * k * t, L, 'leg'); g.limb(k1, f1, 4 * k * t, 3 * k * t, o.shin || L, 'leg'); boot(f1[0], f1[1]);
    const k2 = G(-13 + P.step * .4, 20 - sit * .3), f2 = G(-13 + P.step * .6, 3); g.limb(hip[0], k2, 5.4 * k * t, 4 * k * t, L, 'leg'); g.limb(k2, f2, 4.2 * k * t, 3.2 * k * t, o.shin || L, 'leg'); boot(f2[0], f2[1]);
    if (o.knee) g.ell(k2[0], k2[1], 3.6 * k, 3.6 * k, o.knee, 'leg');
  }
  // 반대 팔
  const os = U(14, 64), oe = U(...P.oe), oh = U(...P.oh);
  g.limb(os, oe, 4.6 * k * t, 3.6 * k * t, L, 'arm'); g.limb(oe, oh, 3.8 * k * t, 3 * k * t, o.fore || L, 'arm'); g.ell(oh[0], oh[1], 3 * k, 3 * k, o.hand || L, 'arm');
  // 몸통
  if (o.skirt) g.poly([U(-11, 42), U(11, 42), U(15, 24), U(5, 27), U(-3, 22), U(-15, 26)], o.skirt, 'body');
  g.poly([U(-15, 69), U(15, 69), U(12, 52), U(10, 39), U(-10, 39), U(-12, 52)], A, 'body');
  if (o.plate) { const c = U(-3, 58); g.ell(c[0], c[1], 10 * k, 9 * k, A, 'body'); }
  if (o.tabard) g.poly([U(-6, 56), U(4, 56), U(5, 22), U(-1, 26), U(-7, 21)], o.tabard, 'body');
  if (o.ribs) for (let i = 0; i < 4; i++) g.line(U(-8, 62 - i * 5), U(6, 60 - i * 5), A2, 'body');
  if (o.ember) { const c = U(-4, 57); g.crack(c[0], c[1], 'body'); }
  g.poly([U(-11, 42), U(11, 42), U(11, 38), U(-11, 38)], RAMP.hide, 'body');
  const bk = U(-3, 40); g.spot(bk[0], bk[1], [[0, 0, A8], [1, 0, A7], [0, 1, A6], [1, 1, A6]], 'body');
  if (br.body) { const c = U(1, 56); g.crack(c[0], c[1], 'body', 2); }
  if (!o.bare) { const s1 = U(15, 66); g.ell(s1[0], s1[1], 6 * k, 5 * k, A, 'arm'); }
  // 머리
  const hd = U(-3 + P.lean * -.15, 80), hx = hd[0], hy = hd[1], q = k;
  g.limb(U(-1, 68), U(-2, 73), 3.6 * k, 3.4 * k, RAMP.dark, 'head');
  if (br.head && o.helm !== 'hood') { g.ell(hx, hy, 6.4 * q, 7.4 * q, RAMP.bone, 'head'); g.spot(hx, hy, [[-4, -1, A1], [-3, -1, A1], [-4, 0, A1], [-3, 0, E4], [1, -1, A1], [2, -1, A1], [1, 0, E4], [2, 0, A1], [-1, 3, A1]], 'head'); g.line([hx - 4 * q, hy + 5 * q], [hx + 2 * q, hy + 5 * q], A3, 'head'); g.crack(hx + 2 * q, hy - 3 * q, 'head'); }
  else if (o.helm === 'husk') { g.ell(hx, hy, 7 * q, 8 * q, RAMP.ash, 'head'); g.ell(hx - 3 * q, hy + 4 * q, 3 * q, 2.4 * q, RAMP.cloth, 'head'); g.eye(hx - 5 * q, hy - 1, 'head'); g.eye(hx + 1 * q, hy - 1, 'head'); g.line([hx + 3, hy - 7 * q], [hx + 1, hy - 3 * q], E3, 'head'); }
  else if (o.helm === 'hood') { g.poly([[hx - 9 * q, hy + 8 * q], [hx - 9 * q, hy - 4 * q], [hx - 2 * q, hy - 11 * q], [hx + 7 * q, hy - 6 * q], [hx + 9 * q, hy + 9 * q]], RAMP.dark, 'head'); g.ell(hx - 3 * q, hy + 1, 4.6 * q, 5.6 * q, [A1, A2], 'head'); g.eye(hx - 6 * q, hy, 'head'); g.eye(hx - 1 * q, hy, 'head'); if (br.head) g.crack(hx + 3, hy, 'head'); }
  else if (o.helm === 'mask') { g.ell(hx, hy, 7 * q, 8 * q, RAMP.hide, 'head'); g.ell(hx - 4 * q, hy - 1, 2.6 * q, 2.6 * q, RAMP.verd, 'head'); g.ell(hx + 2 * q, hy - 1, 2.6 * q, 2.6 * q, RAMP.cloth, 'head'); g.limb([hx - 3 * q, hy + 4 * q], [hx - 6 * q, hy + 8 * q], 2.6 * q, 2.4 * q, RAMP.iron, 'head'); }
  else if (o.helm === 'kettle') { g.ell(hx - 1, hy + 2, 6 * q, 6.4 * q, [A2, A3, A4], 'head'); g.eye(hx - 5 * q, hy + 2, 'head'); g.eye(hx, hy + 2, 'head'); g.ell(hx, hy - 4 * q, 7 * q, 5 * q, [E1, A4, A5, E3, A7], 'head'); g.limb([hx - 10 * q, hy - 1], [hx + 9 * q, hy - 2], 1.6, 1.6, [E1, A5, A7], 'head'); }
  else if (HELM[o.helm]) HELM[o.helm](g, hx, hy, q, br);
  else { // 전신 투구
    g.poly([[hx - 7 * q, hy - 4 * q], [hx - 3 * q, hy - 9 * q], [hx + 4 * q, hy - 9 * q], [hx + 8 * q, hy - 3 * q], [hx + 7 * q, hy + 7 * q], [hx - 3 * q, hy + 9 * q], [hx - 8 * q, hy + 3 * q]], RAMP.iron, 'head');
    g.line([hx - 8 * q, hy - 1], [hx + 3 * q, hy - 1], A1, 'head'); g.line([hx - 8 * q, hy], [hx + 3 * q, hy], A1, 'head'); g.eye(hx - 5 * q, hy - 1, 'head'); g.eye(hx - 0 * q, hy - 1, 'head');
    for (let i = 0; i < 3; i++) g.put(hx - 4 * q + i * 2, hy + 4 * q, A2, 'head');
    if (o.crest) { g.poly([[hx + 1 * q, hy - 9 * q], [hx + 2 * q, hy - 16 * q], [hx + 12 * q, hy - 14 * q], [hx + 15 * q, hy - 2 * q], [hx + 8 * q, hy - 5 * q]], RAMP.red, 'head'); }
  }
  // 무기 팔 (앞쪽)
  const ws = U(-14, 64), we = U(...P.we), wh = U(...P.wh), tp = U(...P.tip);
  if (br.arm) { const m = [mix(ws[0], we[0], .6), mix(ws[1], we[1], .6)]; g.limb(ws, m, 4.6 * k * t, 4 * k * t, L, 'arm'); g.stump(m[0], m[1], 'arm'); }
  else {
    const wp = o.weapon, wv = [tp[0] - wh[0], tp[1] - wh[1]], wl = Math.hypot(...wv) || 1, dir = [wv[0] / wl, wv[1] / wl];
    const along = d => [wh[0] + dir[0] * d * k, wh[1] + dir[1] * d * k];
    if (wp === 'great') { g.limb(along(-9), along(6), 1.3 * k, 1.3 * k, RAMP.hide, 'arm'); g.blade(along(8), along(44), 3 * k, 'arm'); const c = along(7), n = [-dir[1] * 7 * k, dir[0] * 7 * k]; g.limb([c[0] - n[0], c[1] - n[1]], [c[0] + n[0], c[1] + n[1]], 1.4 * k, 1.4 * k, RAMP.iron, 'arm'); }
    if (wp === 'sword') { g.blade(along(3), along(28), 1.9 * k, 'arm'); const c = along(3), n = [-dir[1] * 5 * k, dir[0] * 5 * k]; g.limb([c[0] - n[0], c[1] - n[1]], [c[0] + n[0], c[1] + n[1]], 1.1, 1.1, RAMP.hide, 'arm'); }
    if (wp === 'bow') { const n = [-dir[1], dir[0]], a = along(4), s = 20 * k, pt = (u, v) => [a[0] + n[0] * u + dir[0] * v, a[1] + n[1] * u + dir[1] * v], q1 = pt(-s, -7 * k), q2 = pt(s, -7 * k), pull = o._pull ? oh : pt(0, -7 * k); g.line(q1, pull, A7, 'arm'); g.line(q2, pull, A7, 'arm'); g.limb(q1, pt(-s * .45, 0), 1, 1.8, RAMP.hide, 'arm'); g.limb(pt(-s * .45, 0), pt(s * .45, 0), 1.8, 1.8, RAMP.hide, 'arm'); g.limb(pt(s * .45, 0), q2, 1.8, 1, RAMP.hide, 'arm'); if (o._pull) { const e = along(15); g.line(pull, e, A9, 'arm'); g.spot(e[0], e[1], [[0, 0, E4], [-1, 0, E5], [0, 1, E3]], 'arm'); } }
    if (WPN[wp]) WPN[wp](g, along, k, dir); const ak = o.armk || 1;
    g.limb(ws, we, 5 * k * t * (ak > 1 ? 1.3 : 1), 3.8 * k * t * ak, L, 'arm'); g.limb(we, wh, 4 * k * t * ak, 3 * k * t * ak, o.fore || L, 'arm'); g.ell(wh[0], wh[1], 3.2 * k * ak, 3.2 * k * ak, o.hand || L, 'arm');
    if (wp === 'claw') for (let i = -1; i < 2; i++) { const e = along(9), n = [-dir[1] * i * 3 * k, dir[0] * i * 3 * k]; g.line([wh[0] + n[0] * .6, wh[1] + n[1] * .6], [e[0] + n[0], e[1] + n[1]], A9, 'arm'); g.line([wh[0] + n[0] * .6 + 1, wh[1] + n[1] * .6], [e[0] + n[0] + 1, e[1] + n[1]], A6, 'arm'); }
    if (o.shield) { const s = [wh[0] + (o._up ? -3 : -1) * k, wh[1] - 1 * k]; g.ell(s[0], s[1], 12 * k, 14 * k, [E1, A4, E2, A6, A7], 'arm'); g.ell(s[0], s[1], 8.6 * k, 10.4 * k, [E1, E2, A5, A6], 'arm'); g.ell(s[0], s[1], 3 * k, 3 * k, RAMP.iron, 'arm'); }
  }
  if (!o.bare) g.ell(ws[0], ws[1] - 2 * k, 7 * k, 5.6 * k, A, 'arm');
  g.at = { head: hd, body: U(1, 54), arm: br.arm ? ws : [(we[0] + wh[0]) / 2, (we[1] + wh[1]) / 2], leg: G(-13, 20) };
  g.foot = [cx, by]; return g;
}

/* ---------- 괴물 ---------- r: 0 평소, 1 웅크림(준비), 2 덮침 */
const MP = { idle: { r: 0, w: 0 }, wind: { r: -1, w: 1 }, hit: { r: 1, w: -1 }, jab: { r: .8, w: -.6 }, guard: { r: -.7, w: 0 }, cast: { r: -.5, w: 1 }, hurt: { r: -.8, w: .3 }, stun: { r: -.4, w: -.4 } };
const MON = {
  rat(ps, br, bob, T) { const g = new Spr(76, 60), r = ps.r, x = 42 - r * 9, y = 40 + bob + (r < 0 ? 3 : 0);
    let q = [x + 18, y + 4]; for (let i = 0; i < 8; i++) { const n = [x + 20 + i * 2.2, y + 3 - Math.sin(i * .7 + T * .06) * 4 - i * .6]; g.limb(q, n, 1.3, 1, RAMP.hide, 'body'); q = n; }
    for (const [lx, s] of [[-9, 1], [-2, -1], [9, 1], [15, -1]]) g.limb([x + lx, y + 6], [x + lx - s * r * 5 - 2, 53], 2.4, 1.5, RAMP.fur, 'body');
    g.ell(x + 7, y, 14, 10, RAMP.fur, 'body'); g.ell(x - 7, y - 2, 9, 8, RAMP.ash, 'body');
    const hx = x - 16 - r * 3, hy = y - 4 - r * 3; g.ell(hx + 5, hy - 7, 3.4, 4, RAMP.hide, 'body'); g.limb([hx + 2, hy], [hx - 9, hy + 4], 6, 2.2, RAMP.ash, 'body');
    if (r > .3) { g.poly([[hx - 9, hy + 4], [hx - 1, hy + 4], [hx - 7, hy + 10]], RAMP.red, 'body'); g.put(hx - 7, hy + 5, A9, 'body'); g.put(hx - 5, hy + 5, A9, 'body'); }
    g.eye(hx - 2, hy - 2, 'body'); g.crack(x + 7, y - 2, 'body'); g.at = { body: [x, y - 2] }; g.foot = [42, 54]; return g; },
  crow(ps, br, bob, T) { const g = new Spr(104, 84), r = ps.r, f = br.wing ? .2 : Math.sin(T * .16) * .8 + ps.w, x = 54 - r * 12, y = 40 + bob * 2 + r * 8 + (br.wing ? 22 : 0);
    const wing = s => { const up = f * 18; if (br.wing) { g.limb([x + s * 5, y], [x + s * 12, y + 8], 3, 1.6, RAMP.fur, 'wing'); g.stump(x + s * 12, y + 8, 'wing'); return; } const a = [x + s * 4, y - 3], b = [x + s * 19, y - 9 - up], c = [x + s * 37, y - 4 - up * 1.3]; g.poly([a, b, c, [x + s * 32, y + 6 - up * .7], [x + s * 25, y + 4 - up * .4], [x + s * 19, y + 12 - up * .2], [x + s * 12, y + 7], [x + s * 6, y + 10]], RAMP.fur, 'wing'); g.limb(a, b, 2.6, 2, RAMP.dark, 'wing'); g.limb(b, c, 2, 1, RAMP.dark, 'wing'); };
    wing(1); g.poly([[x + 4, y + 6], [x + 20, y + 20], [x + 12, y + 22], [x, y + 10]], RAMP.dark, 'body'); g.ell(x, y + 2, 8, 11, RAMP.fur, 'body'); wing(-1);
    for (const s of [-3, 3]) { g.line([x + s, y + 12], [x + s - 1, y + 19], E2, 'body'); g.line([x + s - 4, y + 20], [x + s + 2, y + 20], E2, 'body'); }
    const hx = x - 6, hy = y - 10; g.ell(hx, hy, 6.4, 6, RAMP.ash, 'body'); g.poly([[hx - 4, hy - 3], [hx - 17, hy + 4 + r * 2], [hx - 4, hy + 4]], RAMP.pale, 'body'); g.eye(hx - 3, hy - 2, 'body'); g.at = { body: [x + 1, y + 3], wing: br.wing ? [x + 12, y + 6] : [x + 22, y - 5 - f * 14] }; g.foot = [54, 78]; return g; },
  spider(ps, br, bob, T) { const g = new Spr(136, 84), r = ps.r, x = 60 - r * 8, y = 46 + bob - r * 3 + (br.leg ? 14 : 0);
    const leg = (s, i) => { const bx = x - 4 + i * 5, lift = (s < 0 && i < 2) ? Math.max(0, ps.w) * 20 - Math.min(0, ps.w) * -4 : 0, kn = [bx + s * (18 + i * 2), y - 18 + i * 3 - lift], ft = [bx + s * (27 + i * 6) + (s < 0 && i < 2 ? -r * 9 : 0), 77 - i * 1.5 - lift * 1.4]; if (br.leg && (i + (s > 0 ? 1 : 0)) % 2 === 0) { g.limb([bx, y], [mix(bx, kn[0], .6), mix(y, kn[1], .6)], 2.4, 2, RAMP.fur, 'leg'); g.stump(mix(bx, kn[0], .6), mix(y, kn[1], .6), 'leg'); return; } g.limb([bx, y], kn, 2.4, 2, RAMP.fur, 'leg'); g.limb(kn, ft, 2, .8, RAMP.ash, 'leg'); };
    for (let i = 0; i < 4; i++) leg(1, i); g.ell(x + 15, y - 7, 16, 14, RAMP.ash, 'body'); g.crack(x + 14, y - 10, 'body', 2); for (let i = 3; i >= 0; i--) leg(-1, i); g.ell(x - 5, y, 9, 8, RAMP.fur, 'body');
    [[-11, -3], [-7, -5], [-11, 1], [-6, -1]].forEach(([a, b]) => { g.put(x + a, y + b, E4, 'body'); g.put(x + a + 1, y + b, E5, 'body'); }); g.limb([x - 11, y + 5], [x - 14, y + 11], 1.8, .8, RAMP.bone, 'body'); g.limb([x - 6, y + 6], [x - 7, y + 12], 1.8, .8, RAMP.bone, 'body');
    g.at = { body: [x + 13, y - 8], leg: [x - 24, y - 12] }; g.foot = [60, 78]; return g; },
  maggot(ps, br, bob, T) { const g = new Spr(92, 72), r = ps.r, x = 48 - r * 6; const seg = (i, j) => Math.sin(T * .07 + i * 1.3 + j) * 1.4;
    [[20, 56, 11], [6, 58, 12], [-10, 58, 11], [16, 42, 12], [-2, 42, 13], [8, 28, 11 + r]].forEach(([a, b, s], i) => { g.ell(x + a + seg(i, 0), b + seg(i, 2) + bob, s, s * .82, RAMP.pale, 'body'); g.line([x + a - 4, b - s * .6 + bob], [x + a - 2, b + s * .5 + bob], A5, 'body'); });
    const hx = x - 8 - r * 14, hy = 26 - r * 5 + bob; g.limb([x + 2, 34], [hx, hy], 9, 7, RAMP.pale, 'body'); g.ell(hx - 3, hy + 1, 4.4, 4.6, RAMP.red, 'body'); [[-6, -2], [-3, -4], [0, -2], [-6, 3], [0, 3]].forEach(([a, b]) => g.put(hx + a, hy + b, A9, 'body')); g.ell(x + 18, 40, 3, 3, RAMP.verd, 'body'); g.ell(x - 6, 58, 3.4, 3, RAMP.verd, 'body'); g.at = { body: [x + 2, 42] }; g.foot = [48, 66]; return g; },
  porter(ps, br, bob, T) { const g = new Spr(132, 122), r = ps.r, x = 72 - r * 8, y = 70 + bob;
    if (!br.pack) { g.poly([[x + 2, y - 52], [x + 34, y - 58], [x + 46, y - 16], [x + 34, y + 12], [x + 6, y + 4]], RAMP.hide, 'pack'); g.limb([x + 12, y - 50], [x + 28, y - 60], 5, 4, RAMP.pale, 'pack'); g.ell(x + 34, y - 62, 5, 5.4, RAMP.bone, 'pack'); g.spot(x + 32, y - 62, [[0, 0, A1], [3, 0, A1], [1, 3, A1]], 'pack'); g.limb([x + 40, y - 30], [x + 50, y - 12], 3, 2.4, RAMP.pale, 'pack'); g.line([x + 4, y - 40], [x + 44, y - 26], A7, 'pack'); g.line([x + 6, y - 20], [x + 44, y - 8], A7, 'pack'); }
    for (const s of [1, -1]) { g.limb([x + s * 11, y + 16], [x + s * 15, y + 32], 8, 7, RAMP.fur, 'body'); g.limb([x + s * 15, y + 34], [x + s * 15 - 6, y + 43], 7, 5, RAMP.hide, 'body'); }
    g.limb([x + 18, y - 18], [x + 28, y + 4], 8, 7, RAMP.ash, 'arm'); g.limb([x + 28, y + 4], [x + 24, y + 20], 7, 8, RAMP.ash, 'arm');
    g.ell(x, y - 2, 24, 25, RAMP.ash, 'body'); g.ell(x - 4, y + 6, 16, 14, RAMP.pale, 'body'); g.line([x - 4, y - 6], [x - 5, y + 18], A3, 'body'); g.limb([x - 20, y + 16], [x + 20, y + 16], 3, 3, RAMP.hide, 'body'); if (br.body) g.crack(x, y, 'body', 2);
    const hx = x - 14 - r * 4, hy = y - 28; g.ell(hx, hy, 9, 9, RAMP.ash, 'body'); g.limb([hx - 6, hy + 3], [hx + 4, hy + 4], 2, 2, RAMP.cloth, 'body'); g.eye(hx - 6, hy - 2, 'body'); g.eye(hx, hy - 2, 'body');
    const s = [x - 20, y - 16]; if (br.arm) { const e = [x - 30, y - 4]; g.limb(s, e, 9, 8, RAMP.ash, 'arm'); g.stump(e[0], e[1], 'arm'); g.at.arm = e; } else { const a = r < 0 ? -r : 0, b = r > 0 ? r : 0, e = [x - 33 + a * 4 - b * 4, y + 2 - a * 34 + b * 2], h = [x - 36 + a * 22 - b * 14, y + 24 - a * 82 + b * 6]; g.limb(s, e, 9, 8, RAMP.ash, 'arm'); g.limb(e, h, 8, 9, RAMP.ash, 'arm'); g.ell(h[0], h[1], 9, 9, RAMP.pale, 'arm'); g.at.arm = [(e[0] + h[0]) / 2, (e[1] + h[1]) / 2]; }
    Object.assign(g.at, { body: [x - 2, y + 2], pack: [x + 28, y - 26] }); g.foot = [72, 114]; return g; }
};
const KIND = {
  husk: { armor: RAMP.ash, limb: RAMP.ash, helm: 'husk', weapon: 'claw', bare: 1, ember: 1, ribs: 1, thin: .86, skirt: RAMP.cloth },
  starving: { armor: RAMP.hide, limb: RAMP.fur, helm: 'mask', weapon: 'claw', bare: 1, thin: .8, skirt: RAMP.cloth, fore: RAMP.pale, hand: RAMP.pale },
  archer: { armor: RAMP.dark, limb: RAMP.ash, helm: 'hood', weapon: 'bow', bare: 1, thin: .86, skirt: RAMP.dark, cape: RAMP.cloth },
  shieldman: { armor: [E1, A4, A5, E3, A7], limb: RAMP.fur, helm: 'kettle', weapon: 'sword', shield: 1, plate: 1, skirt: RAMP.hide },
  knight: { k: 1.12, armor: RAMP.iron, limb: RAMP.iron, helm: 'full', weapon: 'great', plate: 1, tabard: RAMP.red, knee: RAMP.iron, cape: RAMP.cloth },
  captain: { k: 1.32, armor: RAMP.iron, limb: RAMP.iron, helm: 'full', crest: 1, weapon: 'great', plate: 1, tabard: RAMP.cloth, knee: RAMP.iron, cape: RAMP.red }
};
function drawEnemy(kind, pose, br, bob, T, tag) {
  if (KIND[kind]) { const o = { ...KIND[kind], k: (KIND[kind].k || 1) * artK, _pull: kind === 'archer' && tag === 'wind', _up: tag === 'guard' }; return human(o, pose, br, bob); }
  return MON[kind](pose, br, bob, T);
}
const poseOf = (kind, name) => (KIND[kind] ? HP : MP)[name];
// 활은 겨누는 자세가 다르다
const ARCHER = { wind: { lean: 4, sit: 2, we: [-26, 64], wh: [-36, 64], tip: [-60, 58], oe: [12, 72], oh: [-6, 66], step: 0 }, hit: { lean: -2, sit: 1, we: [-27, 64], wh: [-38, 62], tip: [-60, 56], oe: [24, 66], oh: [22, 76], step: 0 } };

/* ---------- 내 캐릭터 (뒷모습) ---------- */
const PP = {
  idle: { lean: 0, sit: 0, e: [18, 34], h: [21, 24], tip: [38, 44], se: [-15, 32], sh: [-15, 20], x: 0 },
  wind: { lean: -5, sit: 2, e: [14, 46], h: [4, 58], tip: [-14, 74], se: [-13, 36], sh: [-9, 26], x: -3 },
  hit: { lean: 9, sit: 2, e: [23, 42], h: [33, 42], tip: [58, 50], se: [-17, 32], sh: [-20, 24], x: 9 },
  bash: { lean: 10, sit: 2, e: [14, 32], h: [12, 22], tip: [24, 6], se: [12, 46], sh: [28, 46], x: 10 },
  guard: { lean: 1, sit: 6, e: [16, 32], h: [16, 22], tip: [30, 34], se: [2, 42], sh: [15, 42], x: 0 },
  hurt: { lean: -8, sit: 4, e: [14, 30], h: [18, 18], tip: [34, 8], se: [-19, 34], sh: [-23, 26], x: -5 },
  down: { lean: -10, sit: 16, e: [14, 24], h: [18, 14], tip: [36, 6], se: [-16, 24], sh: [-18, 14], x: -4 }
};
for (const n in PP) Object.assign(PP[n], { fr: [9, 4], fl: [-9, 4] }); // 발 자리(오른발, 왼발). 스킬마다 다른 자세는 motion.js에 있다
const WLEN = { sword: 27, great: 38, mace: 29 }; // 무기 길이. motion.js가 닿는 자리를 잴 때도 쓴다
function drawHero(P, bob, look) { // look.wp: 손에 든 무기, look.cp: 망토가 뒤로 날리는 정도
  const wp = look.wp || 'sword', cp = look.cp || 0, fr = P.fr || [9, 4], fl = P.fl || [-9, 4], g = new Spr(172, 132), cx = 66 + P.x, by = 128, U = (x, y) => [cx + x + P.lean * y / 60, by - (y - P.sit) + bob], G = (x, y) => [cx + x - P.x * .4, by - y];
  const L = RAMP.fur, I = RAMP.iron;
  for (const s of [1, -1]) { const q = s > 0 ? fr : fl, k = G((s * 5 + q[0]) / 2, (24 + q[1]) / 2 - P.sit * .3), f = G(...q); if (s > 0 && look.leg === 2) { g.limb(U(5, 24), k, 4, 3, L); look.pLeg ? g.limb(k, f, 2, 2, [E2, E3, E4]) : g.stump(k[0], k[1]); continue; } g.limb(U(s * 5, 24), k, 4.6, 3.6, L); g.limb(k, f, 3.8, 3, I); g.limb([f[0] - 1, f[1]], [f[0] + 3, f[1] + 1], 3, 2.4, RAMP.dark); }
  const sw = () => { const e = U(...P.e), h = U(...P.h), t = U(...P.tip), s = U(12, 43); if (look.arm === 2 && !look.pArm) { const m = [mix(s[0], e[0], .7), mix(s[1], e[1], .7)]; g.limb(s, m, 4.4, 3.6, L); g.stump(m[0], m[1]); return; }
    const R = look.arm === 2 ? [E1, E2, E3, E4] : L, d = [t[0] - h[0], t[1] - h[1]], l = Math.hypot(...d) || 1, A = n => [h[0] + d[0] / l * n, h[1] + d[1] / l * n]; const c = A(4), z = wp === 'great' ? 7 : 5, n = [-d[1] / l * z, d[0] / l * z];
    if (wp === 'mace') { g.limb(A(-5), A(19), 1.6, 1.6, RAMP.hide); const m = A(23); for (const [a, b] of [[8, 0], [-8, 0], [0, 8], [0, -8]]) g.limb(m, [m[0] + a, m[1] + b], 1.8, .7, RAMP.steel); g.ell(m[0], m[1], 6, 6, RAMP.iron); g.spot(m[0], m[1], [[0, 0, E5], [1, 0, E4], [0, 1, E4], [-1, 0, E3], [0, -1, E3]]); }
    else { g.blade(A(4), A(WLEN[wp]), wp === 'great' ? 3 : 2, 'arm'); if (wp === 'great') g.line(A(9), A(31), E4); g.limb([c[0] - n[0], c[1] - n[1]], [c[0] + n[0], c[1] + n[1]], 1.1, 1.1, RAMP.hide); } g.limb(s, e, 4.4, 3.6, R); g.limb(e, h, 3.8, 3, R); g.ell(h[0], h[1], 3, 3, look.arm === 2 ? [E3, E4, E5] : I); };
  const front = P.h[1] > 30; if (front) sw();
  const sh = () => { const s = U(-11, 43), e = U(...P.se), h = U(...P.sh); g.limb(s, e, 4.4, 3.6, L); g.limb(e, h, 3.8, 3, L); g.poly([[h[0] - 8, h[1] - 12], [h[0] + 7, h[1] - 12], [h[0] + 8, h[1] + 3], [h[0], h[1] + 14], [h[0] - 8, h[1] + 3]], I); g.line([h[0], h[1] - 10], [h[0], h[1] + 11], A5); g.line([h[0] - 6, h[1] - 3], [h[0] + 6, h[1] - 3], A5); g.spot(h[0], h[1] - 3, [[0, 0, look.mark], [1, 0, look.mark], [0, 1, look.mark], [1, 1, look.mark], [-1, 0, look.mark], [0, -1, look.mark]]); };
  const far = P.se[0] > 0; if (far) sh();
  g.poly([U(-13, 45), U(13, 45), U(10, 22), U(-10, 22)], I);
  g.poly([U(-11, 46), U(10, 46), U(13 - P.lean * .5 + cp, 14 + Math.abs(cp) * .3), U(5 + cp, 10 + Math.abs(cp) * .5), U(-3 + cp, 13 + Math.abs(cp) * .4), U(-13 - P.lean * .5 + cp, 9 + Math.abs(cp) * .3)], look.cape); g.line(U(-3, 40), U(-5 + cp, 16 + Math.abs(cp) * .4), look.cape[0]); g.line(U(4, 40), U(5 + cp, 15 + Math.abs(cp) * .4), look.cape[0]);
  g.ell(...U(-13, 44), 6, 5, I); g.ell(...U(13, 44), 6, 5, I);
  const h = U(1 + P.lean * .1, 55); g.limb(U(0, 46), h, 3.6, 3.6, RAMP.dark); g.ell(h[0], h[1], 7.4, 8, I); g.line([h[0] + 1, h[1] - 8], [h[0] + 1, h[1] + 5], A8); g.line([h[0] - 6, h[1] + 4], [h[0] + 6, h[1] + 4], A4); g.limb([h[0] + 6, h[1] + 2], [h[0] + 9, h[1] + 3], 2.4, 2, RAMP.hide); if (look.head) g.crack(h[0] - 2, h[1] + 1);
  if (!far) sh(); if (!front) sw();
  const l = U(-7, 17); g.line(l, [l[0], l[1] + 3], A7); g.ell(l[0], l[1] + 7, 3.4, 4, [E2, E3, E4, E5]); g.put(l[0], l[1] + 6, A9); g.lamp = [l[0], l[1] + 7];
  g.foot = [66, 128]; g.mid = U(2, 34); return g;
}

/* ---------- 배경 ---------- */
function seeded(n) { let s = (n * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function bgCorridor(w, h, seed, mood) {
  const g = new Spr(w, h), R = seeded(seed + 7), hz = Math.round(h * .54), vx = Math.round(w * .66), warm = mood === 'rest' || mood === 'shop';
  const dit = (x, y, v, r) => { const n = r.length - 1, t = Math.max(0, Math.min(.999, v)) * n, i = t | 0; return r[(t - i) > ((x + y) % 2 ? .3 : .7) ? i + 1 : i]; };
  // 벽과 안개
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const d = Math.hypot((x - vx) / w * 1.5, (y - hz * .62) / h * 1.4);
    let c;
    if (y < hz) c = dit(x, y, 1 - d * 1.25, [A2, A3, A4, A5]);
    else { const t = (y - hz) / (h - hz); c = dit(x, y, .55 - t * .55 + (.3 - Math.abs(x - vx) / w * .4), [A2, A3, A4]); }
    g.put(x, y, c);
  }
  // 벽돌
  for (let y = 4, r = 0; y < hz; y += 11, r++) for (let x = (r % 2) * 11 - 6; x < w; x += 22) { const near = Math.abs(x - vx) > w * .2; if (near && R() < .75) { g.line([x, y], [x + 18, y], A2); g.line([x, y], [x, y + 8], A2); if (R() < .35) g.line([x + 2, y + 1], [x + 9, y + 1], A4); } }
  // 먼 문: 재가 쏟아지는 창
  const aw = Math.round(w * .15), at = Math.round(hz * .16);
  for (let y = at; y < hz; y++) for (let x = vx - aw; x <= vx + aw; x++) { const top = y - at < aw ? Math.sqrt(Math.max(0, aw * aw - (aw - (y - at)) ** 2)) : aw; if (Math.abs(x - vx) <= top) g.put(x, y, dit(x, y, .35 + (y - at) / hz * .8, [A4, A5, A6])); else if (Math.abs(x - vx) <= top + 3) g.put(x, y, A2); }
  g.line([vx, at], [vx, hz], A3); g.line([vx - aw, Math.round(hz * .55)], [vx + aw, Math.round(hz * .55)], A3);
  // 기둥
  for (const [px, pw] of [[w * .06, 13], [w * .35, 9], [w * .97, 12]]) { const x = Math.round(px); for (let y = 0; y < hz + pw; y++) for (let i = -pw; i <= pw; i++) { const e = Math.abs(i) / pw; g.put(x + i, y, e > .9 ? A1 : i < -pw * .3 ? A4 : i < pw * .35 ? A3 : A2); } g.poly([[x - pw - 3, hz + pw - 6], [x + pw + 3, hz + pw - 6], [x + pw + 5, hz + pw + 2], [x - pw - 5, hz + pw + 2]], [A2, A3, A4]); g.poly([[x - pw - 3, 0], [x + pw + 3, 0], [x + pw, 8], [x - pw, 8]], [A2, A3, A4]); }
  // 찢긴 깃발
  if (mood !== 'altar') { const x = Math.round(w * .2); g.poly([[x - 9, 8], [x + 9, 8], [x + 9, 58 + R() * 10], [x + 3, 50], [x - 2, 62 + R() * 9], [x - 9, 48]], [B1, B1, E1]); g.line([x - 11, 8], [x + 11, 8], A5); }
  // 바닥 원근선
  for (let i = -9; i < 12; i++) { const x = vx + i * w * .24; for (let y = hz + 1; y < h; y++) { const t = (y - hz) / (h - hz); g.put(vx + (i * 5) + (x - vx - i * 5) * t * 1.3, y, A2); } }
  for (let i = 1; i < 7; i++) { const y = hz + Math.round((h - hz) * (i / 7) ** 1.7); g.line([0, y], [w, y], A2); }
  g.line([0, hz], [w, hz], A1);
  // 잿더미와 해골
  for (let i = 0; i < 7; i++) { const x = R() * w, y = hz + 6 + R() * (h - hz) * .7, s = 5 + R() * 9; g.ell(x, y, s, 2 + s * .18, [A3, A4, A5]); }
  if (R() < .6) { const x = w * (.42 + R() * .1), y = hz + 16; g.ell(x, y, 4, 3.6, [A4, A5, A6]); g.put(x - 2, y, A1); g.put(x + 1, y, A1); }
  if (seed > 10 && typeof bgSanctum === 'function') bgSanctum(g, w, h, seed);
  if (warm) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.hypot((x - w * .5) / w, (y - h * .74) / h); const i = y * w + x; if (d < .32 && (x + y) % 2 === 0 && g.c[i] >= A3 && g.c[i] <= A5) g.c[i] = d < .16 ? E2 : E1; }
  return g;
}
const PROP = { // 방 삽화. 가운데 아래(x,y)에 놓는다
  fire(g, x, y, T) { g.limb([x - 15, y], [x + 14, y - 5], 3.4, 3, RAMP.hide); g.limb([x + 15, y], [x - 13, y - 6], 3.4, 3, RAMP.hide); const f = Math.sin(T * .2) * 3; g.poly([[x - 11, y - 5], [x - 8, y - 22 - f], [x - 3, y - 15], [x + 1, y - 36 + f], [x + 6, y - 17], [x + 10, y - 24 - f], [x + 12, y - 5]], [E3, E3, E4]); g.poly([[x - 5, y - 5], [x - 2, y - 14], [x + 1, y - 22 + f], [x + 5, y - 5]], [E4, E5]); g.ell(x - 38, y - 1, 12, 5, RAMP.cloth); g.limb([x + 32, y - 2], [x + 44, y - 32], 1.4, 1.2, RAMP.steel); },
  shop(g, x, y, T) { g.poly([[x - 44, y - 10], [x + 26, y - 10], [x + 22, y - 32], [x - 40, y - 32]], RAMP.hide); g.poly([[x - 50, y - 60], [x + 32, y - 60], [x + 38, y - 48], [x - 56, y - 48]], RAMP.red); for (const s of [-46, 26]) g.limb([x + s, y - 48], [x + s, y - 8], 1.6, 1.6, RAMP.hide); for (const s of [-30, 14]) { g.ell(x + s, y - 7, 9, 9, RAMP.hide); g.ell(x + s, y - 7, 3, 3, RAMP.iron); } [[-32, V2], [-22, B3], [-12, E4]].forEach(([a, c]) => { g.ell(x + a, y - 37, 3.6, 4.4, [c === V2 ? V1 : E1, c]); g.line([x + a, y - 44], [x + a, y - 42], A7); }); const b = Math.sin(T * .05) > 0 ? 1 : 0; g.poly([[x - 6, y - 32], [x + 16, y - 32], [x + 12, y - 50 + b], [x - 2, y - 50 + b]], RAMP.fur); g.ell(x + 5, y - 54 + b, 7, 7.6, RAMP.hide); g.ell(x + 2, y - 55 + b, 2.4, 2.4, RAMP.verd); g.ell(x + 8, y - 55 + b, 2.4, 2.4, RAMP.verd); g.line([x + 26, y - 47], [x + 26, y - 40], A7); g.ell(x + 26, y - 36, 3.6, 4.6, [E3, E4, E5]); },
  body(g, x, y) { g.limb([x - 22, y - 3], [x + 4, y - 8], 7, 9, RAMP.fur); g.limb([x - 20, y - 2], [x - 42, y], 4, 3, RAMP.dark); g.limb([x + 6, y - 10], [x + 10, y - 30], 9, 7, RAMP.iron); g.ell(x + 8, y - 40, 7, 7.6, RAMP.iron); g.line([x + 2, y - 41], [x + 11, y - 41], A1); g.limb([x + 2, y - 28], [x - 12, y - 8], 3.6, 3, RAMP.fur); g.poly([[x + 24, y], [x + 46, y], [x + 44, y - 18], [x + 26, y - 18]], RAMP.hide); g.line([x + 25, y - 11], [x + 45, y - 11], A6); g.blade([x - 30, y - 6], [x - 40, y - 44], 2); },
  altar(g, x, y, T) { g.poly([[x - 34, y], [x + 34, y], [x + 28, y - 9], [x - 28, y - 9]], RAMP.ash); g.poly([[x - 22, y - 9], [x + 22, y - 9], [x + 26, y - 30], [x - 26, y - 30]], RAMP.ash); g.crack(x, y - 18, undefined, 2); const f = Math.sin(T * .1) * 2; g.ell(x, y - 44 + f, 8, 9, [B1, B2, B3, E4]); g.put(x - 3, y - 48 + f, E5); for (const s of [-20, 20]) { g.limb([x + s, y - 31], [x + s, y - 40], 2, 1.8, RAMP.bone); g.poly([[x + s - 2, y - 41], [x + s, y - 49 - f], [x + s + 2, y - 41]], [E4, E5]); } },
  chest(g, x, y, T, open) { if (open) { g.poly([[x - 28, y - 20], [x + 28, y - 20], [x + 24, y - 46], [x - 24, y - 46]], RAMP.hide); g.poly([[x - 22, y - 20], [x + 22, y - 20], [x + 19, y - 41], [x - 19, y - 41]], [A1, A2, A2]); g.poly([[x - 26, y - 14], [x + 26, y - 14], [x + 23, y - 22], [x - 23, y - 22]], [A1, A1, A2]); const f = Math.sin(T * .12); g.ell(x, y - 18, 15 + f, 4, [E3, E4]); for (let i = 0; i < 5; i++) { const t = (T * .35 + i * 9) % 26; g.put(Math.round(x - 14 + i * 7), Math.round(y - 20 - t), t < 14 ? E4 : E3); } g.poly([[x - 26, y], [x + 26, y], [x + 26, y - 15], [x - 26, y - 15]], RAMP.hide); for (const s of [-18, 18]) { g.limb([x + s, y - 14], [x + s, y - 1], 1.6, 1.6, RAMP.iron); g.limb([x + s, y - 44], [x + s, y - 24], 1.6, 1.6, RAMP.iron); } g.ell(x, y - 13, 4, 4, RAMP.iron); return; } g.poly([[x - 26, y], [x + 26, y], [x + 26, y - 18], [x - 26, y - 18]], RAMP.hide); g.poly([[x - 28, y - 18], [x + 28, y - 18], [x + 22, y - 32], [x - 22, y - 32]], RAMP.hide); for (const s of [-18, 18]) g.limb([x + s, y - 30], [x + s, y - 1], 1.6, 1.6, RAMP.iron); g.ell(x, y - 17, 4, 4.6, RAMP.iron); g.spot(x, y - 17, [[0, 0, E4], [0, 1, E3]]); },
  gate(g, x, y) { g.poly([[x - 34, y], [x - 34, y - 62], [x - 16, y - 82], [x + 16, y - 82], [x + 34, y - 62], [x + 34, y]], RAMP.ash); g.poly([[x - 24, y], [x - 24, y - 56], [x - 10, y - 70], [x + 10, y - 70], [x + 24, y - 56], [x + 24, y]], [A1, A1, A2]); for (let i = -18; i < 24; i += 9) g.limb([x + i, y - 60], [x + i, y - 2], 1, 1, RAMP.iron); g.eye(x - 8, y - 34); g.eye(x + 6, y - 34); },
  door(g, x, y, T, k) { const c = k === 'boss' ? RAMP.red : RAMP.hide; g.poly([[x - 21, y], [x - 21, y - 46], [x - 12, y - 58], [x + 12, y - 58], [x + 21, y - 46], [x + 21, y]], RAMP.ash); g.poly([[x - 15, y], [x - 15, y - 42], [x - 8, y - 51], [x + 8, y - 51], [x + 15, y - 42], [x + 15, y]], c); for (const s of [-7, 1, 8]) g.line([x + s, y - 46], [x + s, y - 2], E1); g.line([x - 14, y - 14], [x + 14, y - 14], A5); g.line([x - 14, y - 38], [x + 14, y - 38], A5); g.ell(x + 10, y - 24, 2, 2, RAMP.iron); ICON[k] && ICON[k](g, x, y - 68); }
};
const ICON = {
  fight(g, x, y) { g.blade([x - 6, y + 6], [x + 7, y - 7], 1.4); g.blade([x + 6, y + 6], [x - 7, y - 7], 1.4); },
  elite(g, x, y) { g.ell(x, y - 1, 6, 6, RAMP.bone); g.spot(x, y, [[-3, -1, A1], [-2, -1, A1], [-3, 0, B3], [2, -1, A1], [3, -1, A1], [2, 0, B3], [-2, 4, A1], [0, 4, A1], [2, 4, A1]]); g.poly([[x - 6, y - 5], [x - 10, y - 11], [x - 3, y - 7]], RAMP.red); g.poly([[x + 6, y - 5], [x + 10, y - 11], [x + 3, y - 7]], RAMP.red); },
  event(g, x, y) { g.limb([x - 4, y - 5], [x + 2, y - 7], 1.6, 1.6, RAMP.bone); g.limb([x + 3, y - 5], [x, y], 1.6, 1.4, RAMP.bone); g.ell(x, y + 6, 1.8, 1.8, RAMP.bone); },
  shop(g, x, y) { g.ell(x, y + 1, 6, 6.4, RAMP.hide); g.limb([x - 3, y - 6], [x + 3, y - 6], 1.4, 1.4, RAMP.hide); g.spot(x, y, [[-1, 0, E4], [0, 0, E5], [1, 0, E4], [0, 1, E4], [0, -1, E4]]); },
  rest(g, x, y) { g.poly([[x - 6, y + 5], [x - 4, y - 3], [x, y - 9], [x + 3, y - 2], [x + 6, y + 5]], [E3, E3, E4]); g.poly([[x - 2, y + 5], [x, y - 2], [x + 3, y + 5]], [E4, E5]); },
  chest(g, x, y) { g.poly([[x - 8, y + 5], [x + 8, y + 5], [x + 8, y - 5], [x - 8, y - 5]], RAMP.hide); g.line([x - 7, y], [x + 7, y], A7); g.put(x, y, E4); g.put(x, y + 1, E4); },
  boss(g, x, y) { g.poly([[x - 9, y + 6], [x - 10, y - 5], [x - 4, y], [x, y - 8], [x + 4, y], [x + 10, y - 5], [x + 9, y + 6]], [E3, E4, E5]); }
};
// 첫 화면: 첨탑
function bgTitle(w, h) {
  const g = new Spr(w, h), R = seeded(31), cx = Math.round(w * .5), base = Math.round(h * .9);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.hypot((x - cx) / w * 1.3, (y - h * .2) / h * 1.25), t = Math.max(0, Math.min(.999, 1.02 - d * 1.5)) * 4, i = t | 0; g.put(x, y, [A2, A3, A4, A5, A6][(t - i) > ((x + y) % 2 ? .3 : .7) ? i + 1 : i]); }
  const ridge = (y0, amp, c, n) => { let p = y0; for (let x = 0; x < w; x++) { p += (R() - .5) * n; p = Math.max(y0 - amp, Math.min(y0 + amp, p)); for (let y = p | 0; y < h; y++) g.put(x, y, c); } };
  ridge(h * .6, 9, A4, 3); ridge(h * .7, 7, A3, 2.4);
  // 탑: 층마다 조금씩 비틀린 단
  const n = 10, top = Math.round(h * .07); let wy = base;
  for (let i = 0; i < n; i++) { const t = i / n, hh = (base - top) / n, hw = mix(w * .15, w * .035, t), ox = Math.sin(i * 1.7) * 3, y = base - i * hh; g.poly([[cx + ox - hw, y], [cx + ox + hw, y], [cx + ox + hw * .9, y - hh], [cx + ox - hw * .9, y - hh]], RAMP.ash); g.poly([[cx + ox - hw * 1.12, y], [cx + ox + hw * 1.12, y], [cx + ox + hw, y - 4], [cx + ox - hw, y - 4]], RAMP.dark); if (i < 9) for (let j = -1; j < 2; j += 2) { if (R() < .75) { const wx = Math.round(cx + ox + j * hw * .42); g.poly([[wx - 2, y - 8], [wx + 3, y - 8], [wx + 3, y - 14], [wx, y - 17], [wx - 2, y - 14]], R() < .35 ? [E3, E4] : [A1, A2]); } } }
  g.poly([[cx - 8, top + 6], [cx + 2, top - 14], [cx + 9, top + 6]], RAMP.dark); g.ell(cx + 1, top + 7, 4, 5, [E3, E4, E5]);
  for (const [s, y0, l] of [[1, .42, 22], [-1, .55, 26], [1, .72, 20]]) { const y = h * y0, x = cx + s * w * mix(.05, .14, y0); g.poly([[x, y], [x + s * l, y - 14], [x + s * (l + 3), y - 26], [x + s * (l - 5), y - 14], [x, y - 10]], RAMP.dark); }
  ridge(h * .86, 5, A2, 2); return g;
}

/* ---------- 그리기 ---------- */
const BUF = document.createElement('canvas'), BC = BUF.getContext('2d', { willReadFrequently: true });
function toCanvas(s, o = {}) {
  const im = new ImageData(s.w, s.h), d = im.data;
  for (let i = 0; i < s.c.length; i++) { let c = s.c[i]; if (!c) continue; if (o.flash) c = c === A1 ? A8 : A9; else if (o.glow && s.p[i] === PART_ID[o.glow]) c = c === A1 ? E4 : Math.min(c <= 9 ? c + 1 : c, c <= 9 ? 9 : 20); if (o.fade && ((i * 7919) % 97) / 97 < o.fade) continue; const q = RGB[c]; d[i * 4] = q[0]; d[i * 4 + 1] = q[1]; d[i * 4 + 2] = q[2]; d[i * 4 + 3] = 255; }
  const c = o.to || document.createElement('canvas'); c.width = s.w; c.height = s.h; c.getContext('2d').putImageData(im, 0, 0); return c;
}

/* ---------- 작은 기호 24x24 ---------- 스킬·소모품·유물. 나중에 도트 이미지로 바꿀 때는 GLYPH의 같은 이름만 바꾸면 된다
   스킬은 갈래마다 윤곽이 다르다: 공격은 날과 자루, 수비는 방패 꼴, 방해는 밖으로 뻗는 선, 정비는 둥근 꼴. 색을 못 알아봐도 갈린다 */
const shieldG = (g, c = [V1, V1, V2]) => g.poly([[4, 3], [20, 3], [20, 12], [12, 21], [4, 12]], c), flaskG = (g, c) => { g.limb([12, 4], [12, 9], 2.2, 2.2, RAMP.bone); g.ell(12, 15, 7, 6.6, c); g.limb([9, 3], [15, 3], 1.2, 1.2, RAMP.hide); g.put(9, 12, A9); g.put(9, 13, A9); }, crossG = (g, x, y, c) => { g.limb([x, y - 4], [x, y + 4], 1.3, 1.3, c); g.limb([x - 4, y], [x + 4, y], 1.3, 1.3, c); }, raysG = (g, L) => L.forEach(([a, b, c, d]) => { g.line([a, b], [c, d], E4); g.line([a, b + 1], [c, d + 1], E3); });
const GLYPH = {
  // 공격
  strike(g) { g.blade([7, 17], [21, 3], 2); g.limb([5, 14], [10, 19], 1.2, 1.2, RAMP.hide); g.limb([3, 21], [6, 18], 1.5, 1.5, RAMP.hide); },
  smash(g) { g.limb([5, 20], [14, 9], 1.6, 1.6, RAMP.hide); g.poly([[9, 5], [14, 1], [22, 9], [18, 14]], RAMP.steel); },
  flurry(g) { for (const o of [0, 6, 12]) g.poly([[3 + o, 19], [8 + o, 3], [9 + o, 5], [5 + o, 20]], [A8, A9]); },
  sweep(g) { for (let i = 0; i < 60; i++) { const a = 3.0 + i / 60 * 3.0, w = .6 + 1.5 * Math.sin(i / 60 * 3.14); for (let r = 0; r < w * 2; r++) g.put(11 + Math.cos(a) * (10 - r), 14 + Math.sin(a) * (11 - r), r ? A7 : A9); } g.blade([8, 20], [21, 11], 1.7); g.limb([7, 17], [10, 22], 1.1, 1.1, RAMP.hide); g.limb([3, 22], [6, 21], 1.3, 1.3, RAMP.hide); },
  mace(g) { g.limb([4, 20], [13, 11], 1.6, 1.4, RAMP.hide); g.ell(16, 8, 5, 5, RAMP.iron); for (const [a, b] of [[16, 1], [23, 8], [21, 14], [10, 4]]) g.limb([16, 8], [a, b], 1.2, .8, RAMP.steel); },
  execute(g) { g.blade([12, 8], [12, 23], 2.6); g.limb([5, 7], [19, 7], 1.3, 1.3, RAMP.hide); g.limb([12, 1], [12, 5], 1.4, 1.4, RAMP.hide); },
  helm(g) { g.poly([[2, 13], [6, 8], [12, 9], [15, 14], [14, 22], [3, 22]], RAMP.iron); g.line([3, 15], [11, 15], A1); g.line([3, 16], [11, 16], A1); g.line([7, 17], [7, 21], A1); g.blade([22, 1], [11, 12], 2.2); g.limb([18, 1], [22, 6], 1.1, 1.1, RAMP.hide); g.spot(10, 11, [[0, 0, E5], [-1, 1, E4], [-2, 3, E4], [-1, 2, E5]]); },
  collar(g) { g.limb([2, 21], [8, 15], 1.6, 1.6, RAMP.hide); g.poly([[7, 12], [17, 2], [22, 7], [21, 11], [11, 17]], RAMP.steel); g.put(18, 6, A1); g.put(19, 6, A1); g.put(18, 7, A1); g.put(19, 7, A1); },
  verdict(g) { g.limb([6, 21], [15, 4], 1.5, 1.5, RAMP.hide); g.poly([[12, 3], [18, 2], [23, 8], [21, 15], [16, 11], [11, 9]], RAMP.steel); g.line([20, 5], [21, 12], A9); },
  // 수비
  guard(g) { shieldG(g); g.line([12, 5], [12, 18], A2); g.line([6, 9], [18, 9], A2); },
  wall(g) { for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const x = 1 + c * 7 - (r % 2) * 3, y = 4 + r * 6, a = Math.max(1, x), b = Math.min(22, x + 6); if (b - a > 1) g.poly([[a, y], [b, y], [b, y + 5], [a, y + 5]], [V1, V1, V2]); } },
  tower(g) { g.poly([[6, 2], [18, 2], [18, 18], [12, 22], [6, 18]], [V1, V1, V2]); g.line([8, 7], [16, 7], A2); g.line([8, 14], [16, 14], A2); for (const y of [4, 10, 17]) { g.put(9, y, A9); g.put(15, y, A9); } },
  block(g) { shieldG(g); g.ell(12, 10, 3.4, 3.4, RAMP.bone); },
  steady(g) { g.limb([2, 20], [22, 20], 1.6, 1.6, RAMP.iron); g.poly([[6, 2], [18, 2], [18, 13], [12, 20], [6, 13]], [V1, V1, V2]); g.line([3, 14], [3, 18], A8); g.line([21, 14], [21, 18], A8); g.line([12, 5], [12, 16], A2); },
  // 방해
  shove(g) { g.poly([[3, 5], [11, 5], [11, 19], [3, 19]], RAMP.iron); raysG(g, [[14, 6, 20, 4], [14, 11, 22, 11], [14, 16, 20, 19]]); },
  kick(g) { g.limb([6, 3], [6, 13], 3, 2.8, RAMP.hide); g.limb([6, 16], [14, 17], 2.8, 2.2, RAMP.hide); raysG(g, [[17, 11, 21, 7], [19, 15, 23, 14], [18, 19, 22, 21]]); },
  sand(g) { g.limb([3, 18], [8, 14], 2.8, 3.2, RAMP.hide); for (const [x, y] of [[13, 11], [16, 8], [19, 5], [14, 15], [18, 11], [21, 8], [17, 16], [21, 13]]) { g.put(x, y, E4); g.put(x + 1, y, E4); g.put(x, y + 1, E3); g.put(x + 1, y + 1, E3); } },
  threat(g) { g.limb([12, 6], [12, 13], 2, 1.4, [E3, E4, E5]); g.ell(12, 18, 1.8, 1.8, [E3, E4]); raysG(g, [[2, 5, 6, 8], [1, 12, 5, 12], [2, 19, 6, 16], [22, 5, 18, 8], [23, 12, 19, 12], [22, 19, 18, 16]]); },
  // 정비
  endure(g) { g.ell(12, 12, 9.4, 9.4, [V1, V1, V2]); crossG(g, 12, 12, [A9]); },
  firstaid(g) { g.ell(12, 12, 9.4, 7.4, RAMP.bone); crossG(g, 12, 12, [B2, B3]); },
  focus(g) { g.ell(12, 12, 10, 6, RAMP.bone); g.ell(12, 12, 4, 4.4, [E3, E4]); g.ell(12, 12, 1.4, 2, [A1]); },
  // 소모품: 약은 같은 병, 안의 표시가 다르다
  potion(g) { flaskG(g, [B2, B2, B3]); for (let i = -2; i < 4; i++) { g.put(12 + i, 15, A9); g.put(12 + i, 16, A9); g.put(12, 13 + i + 2, A9); g.put(13, 13 + i + 2, A9); } },
  acid(g) { flaskG(g, [V1, V2, V2]); for (const [x, y] of [[9, 15], [14, 13], [12, 18]]) { g.put(x, y, A1); g.put(x + 1, y, A1); g.put(x, y + 1, A1); g.put(x + 1, y + 1, A1); } },
  bandage(g) { g.ell(10, 12, 7, 7, RAMP.bone); g.ell(10, 12, 2.4, 2.4, [A4, A5]); g.poly([[14, 16], [22, 17], [22, 20], [12, 19]], RAMP.bone); },
  bomb(g) { g.ell(11, 14, 7.4, 7.4, [A3, A5, A6]); g.limb([15, 7], [18, 4], 1.4, 1.2, RAMP.hide); g.spot(20, 3, [[0, 0, E5], [1, 0, E4], [0, 1, E4], [-1, -1, E3], [1, -1, E4]]); },
  kit(g) { g.poly([[3, 8], [21, 8], [21, 20], [3, 20]], RAMP.hide); g.limb([9, 6], [15, 6], 1.2, 1.2, RAMP.iron); crossG(g, 12, 14, [A9]); },
  // 증강: 테두리가 등급이다(회색 바탕 보통, 노란 테두리 상급)
  flesh(g) { g.poly([[2, 5], [8, 3], [10, 6], [14, 6], [16, 3], [22, 5], [20, 12], [17, 13], [17, 21], [7, 21], [7, 13], [4, 12]], RAMP.hide); g.line([12, 7], [12, 19], A1); g.line([8, 11], [16, 11], A1); g.line([9, 15], [15, 15], A1); },
  whet(g) { g.poly([[2, 16], [18, 16], [22, 21], [5, 21]], RAMP.iron); g.blade([5, 14], [21, 4], 2.2); g.spot(9, 6, [[0, 0, E5], [-2, 1, E4], [1, -3, E4], [-3, -2, E5]]); },
  stance(g) { g.limb([8, 9], [5, 20], 2.4, 2, RAMP.iron); g.limb([16, 9], [19, 20], 2.4, 2, RAMP.iron); g.poly([[6, 2], [18, 2], [17, 10], [7, 10]], [V1, V1, V2]); g.line([1, 22], [22, 22], A8); },
  eye(g) { g.ell(12, 12, 10, 6, RAMP.bone); g.ell(12, 12, 4, 4.6, [V1, V2]); g.line([12, 1], [12, 5], E4); g.line([12, 19], [12, 22], E4); g.line([12, 9], [12, 15], A1); g.line([9, 12], [15, 12], A1); },
  anatomy(g) { g.ell(12, 5, 4, 4, RAMP.bone); g.limb([12, 10], [12, 21], 1.2, 1.2, RAMP.bone); for (const [y, w] of [[11, 7], [14, 6], [17, 4]]) g.limb([12 - w, y + 1], [12 + w, y + 1], 1, 1, RAMP.bone); g.put(10, 5, A1); g.put(13, 5, A1); },
  loot(g) { g.poly([[7, 9], [17, 9], [22, 18], [18, 22], [6, 22], [2, 18]], RAMP.hide); g.limb([8, 7], [16, 7], 1.2, 1.2, [E3, E4]); g.poly([[8, 1], [16, 1], [14, 6], [10, 6]], RAMP.hide); g.ell(12, 16, 3.2, 3.2, [E3, E4, E5]); },
  ready(g) { g.poly([[2, 4], [14, 4], [14, 12], [8, 19], [2, 12]], [V1, V1, V2]); g.poly([[16, 2], [22, 2], [19, 9], [23, 9], [15, 21], [17, 12], [13, 12]], [E3, E4, E5]); },
  camp(g) { g.limb([4, 20], [20, 22], 1.6, 1.6, RAMP.hide); g.limb([20, 20], [4, 22], 1.6, 1.6, RAMP.hide); g.poly([[12, 1], [17, 9], [18, 15], [14, 18], [9, 18], [6, 14], [8, 9]], [E2, E3, E4]); g.poly([[12, 8], [14, 13], [12, 17], [10, 13]], [E5]); },
  quick(g) { g.poly([[8, 9], [19, 9], [20, 18], [16, 22], [9, 21], [7, 16]], RAMP.hide); for (const x of [10, 13, 16]) g.limb([x, 3], [x, 10], 1.3, 1.3, RAMP.hide); g.limb([20, 8], [20, 13], 1.2, 1.2, RAMP.hide); for (const [y, x] of [[6, 1], [12, 0], [18, 2]]) g.line([x, y], [5, y], E4); },
  counter(g) { g.poly([[2, 3], [13, 3], [13, 12], [7, 19], [2, 12]], [V1, V1, V2]); g.blade([10, 20], [22, 6], 2); g.limb([7, 18], [12, 22], 1.1, 1.1, RAMP.hide); },
  edge(g) { const h = [[9, 21], [1, 12], [1, 6], [4, 3], [7, 3], [9, 6], [11, 3], [14, 3], [17, 6], [17, 12]]; g.poly(h, RAMP.iron); g.poly([[9, 21], [2, 13], [16, 13]], [B2, B3]); g.line([2, 12], [16, 12], A1); g.poly([[19, 8], [23, 13], [15, 13]], [E4, E5]); g.limb([19, 13], [19, 21], 1.6, 1.6, [E3, E4]); }, // 거의 빈 심장과 오르는 화살
  hunter(g) { g.poly([[5, 9], [12, 6], [19, 9], [18, 16], [14, 22], [10, 22], [6, 16]], RAMP.bone); g.poly([[6, 10], [1, 6], [2, 1], [8, 7]], RAMP.hide); g.poly([[18, 10], [23, 6], [22, 1], [16, 7]], RAMP.hide); g.ell(9.5, 13, 1.6, 1.8, [B2, B3]); g.ell(14.5, 13, 1.6, 1.8, [B2, B3]); g.line([11, 19], [13, 19], A1); },
  foresight(g) { g.poly([[1, 4], [13, 4], [13, 17], [8, 17], [5, 21], [5, 17], [1, 17]], RAMP.bone); g.limb([7, 7], [7, 11], 1.2, 1, [B2, B3]); g.limb([7, 14], [7, 14], 1.1, 1.1, [B2, B3]); for (const x of [15, 19]) for (let i = 0; i < 5; i++) for (const y of [6 + i, 14 - i]) { g.put(x + i - 1, y, E4); g.put(x + i, y, E4); } }, // 적의 예고 칸과 다음 화살
  ward(g) { g.limb([8, 2], [9, 21], 4, 3, RAMP.hide); g.poly([[4, 7], [14, 6], [14, 17], [5, 18]], [V1, V1, V2]); g.line([5, 10], [13, 9], A2); g.line([5, 14], [13, 13], A2); raysG(g, [[17, 8, 22, 5], [17, 12, 23, 12], [17, 16, 22, 19]]); },
  tough(g) { g.poly([[2, 6], [6, 2], [11, 5], [16, 2], [22, 6], [21, 13], [12, 22], [3, 13]], [B2, B3]); for (const [a, b] of [[7, 8], [10, 11], [13, 14]]) { g.line([a, b], [a + 4, b - 2], A9); g.line([a, b + 1], [a + 4, b - 1], A1); } },
  thorn(g) { for (const [a, b] of [[12, 0], [1, 5], [23, 5], [1, 14], [23, 14], [12, 23]]) g.limb([12, 10], [a, b], 2, .8, RAMP.steel); g.poly([[6, 4], [18, 4], [18, 12], [12, 19], [6, 12]], [V1, V1, V2]); },
  brand(g) { g.limb([2, 22], [11, 13], 1.4, 1.4, RAMP.iron); g.ell(15, 9, 6.4, 6.4, [E2, E3, E4]); g.line([11, 5], [19, 13], A1); g.line([12, 5], [19, 12], A1); g.line([19, 5], [11, 13], A1); g.line([18, 5], [11, 12], A1); },
  // 유물
  gaunt(g) { g.poly([[7, 14], [17, 14], [19, 22], [5, 22]], RAMP.iron); g.poly([[5, 5], [18, 5], [19, 13], [6, 14]], RAMP.steel); for (const x of [8, 11, 14]) g.line([x, 6], [x, 10], A1); g.limb([4, 9], [6, 13], 1.6, 1.6, RAMP.steel); },
  ashblade(g) { g.poly([[8, 17], [6, 15], [18, 2], [22, 1], [21, 6]], [A3, A4, A5]); g.line([9, 14], [18, 5], E4); g.line([10, 14], [19, 5], E3); g.limb([4, 14], [10, 20], 1.2, 1.2, RAMP.iron); g.limb([2, 22], [5, 19], 1.5, 1.5, RAMP.hide); },
  heart(g) { g.poly([[3, 4], [8, 3], [12, 6], [16, 3], [21, 4], [19, 13], [17, 21], [7, 21], [5, 13]], RAMP.iron); g.ell(12, 12, 3, 3.4, [E3, E4, E5]); },
  boots(g) { g.limb([9, 4], [9, 15], 3.4, 3, RAMP.hide); g.limb([9, 18], [18, 19], 2.8, 2.4, RAMP.hide); g.line([6, 7], [12, 7], E4); g.line([6, 8], [12, 8], E3); },
  crown(g) { g.poly([[12, 1], [18, 2], [21, 8], [19, 11], [14, 7]], RAMP.red); g.poly([[4, 10], [9, 5], [15, 6], [18, 12], [17, 21], [5, 21]], RAMP.steel); g.line([5, 13], [14, 13], A1); g.line([5, 14], [14, 14], A1); g.line([9, 15], [9, 20], A1); },
  lantern(g) { g.limb([8, 4], [16, 4], 1.1, 1.1, RAMP.iron); g.ell(12, 13, 6, 7, [E2, E3, E4, E5]); g.limb([8, 21], [16, 21], 1.3, 1.3, RAMP.iron); g.line([6, 8], [6, 18], A7); g.line([18, 8], [18, 18], A7); },
  scale(g) { g.limb([12, 3], [12, 20], 1.2, 1.2, RAMP.iron); g.limb([7, 21], [17, 21], 1.3, 1.3, RAMP.iron); g.line([3, 6], [21, 4], A8); g.line([3, 7], [21, 5], A7); g.line([4, 7], [4, 12], A6); g.line([20, 5], [20, 10], A6); g.ell(4.5, 14, 3.4, 2, [E3, E4]); g.ell(19.5, 12, 3.4, 2, [V1, V2]); },
  fang(g) { g.poly([[7, 3], [17, 3], [15, 12], [10, 21], [9, 12]], RAMP.bone); g.limb([10, 18], [11, 20], 1.2, 1, [B2, B3]); }
};
const glyphs = {}, glyph = (id, px = 24, c = '') => { // 기호를 글자처럼 끼울 수 있는 svg로. 24의 배수로 키워야 도트가 고르다
  if (!GLYPH[id]) return ''; if (!glyphs[id]) { const g = new Spr(24, 24), P = {}; GLYPH[id](g); for (let y = 0; y < 24; y++) for (let x = 0; x < 24;) { const c = g.c[y * 24 + x]; let n = 1; while (x + n < 24 && g.c[y * 24 + x + n] === c) n++; if (c) P[c] = (P[c] || '') + `M${x} ${y}h${n}v1h-${n}z`; x += n; } glyphs[id] = Object.entries(P).map(([c, d]) => `<path fill="${PAL[c]}" d="${d}"/>`).join(''); }
  return `<svg class="gl ${c}" width="${px}" height="${px}" viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true">${glyphs[id]}</svg>`;
};
