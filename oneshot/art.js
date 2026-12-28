// 잿빛 첨탑 원샷판 - 도트 그림. 모든 그림은 여기서 코드로 찍는다. 내 캐릭터만 도트 조각(suit_hero.js)을 관절에 덮는다.
// 20색 고정(도트 옷은 제 색을 따로 가진다). 관절 좌표(포즈)를 섞어 매 프레임 다시 그리므로 팔·허리·무기가 실제로 움직인다.
const PAL = ['', '#0e0d0c', '#1d1c1a', '#2b2926', '#3b3833', '#4f4a43', '#6a645a', '#8c857a', '#b3ab9d', '#ebe4d6',
  '#3a1f12', '#6e3418', '#a8541f', '#e3a64a', '#f6d88a', '#4a1a17', '#8f2f27', '#cf5d4c', '#3e5a52', '#86ad9f', '#5c6670'];
const A1 = 1, A2 = 2, A3 = 3, A4 = 4, A5 = 5, A6 = 6, A7 = 7, A8 = 8, A9 = 9, E1 = 10, E2 = 11, E3 = 12, E4 = 13, E5 = 14, B1 = 15, B2 = 16, B3 = 17, V1 = 18, V2 = 19, S1 = 20;
const RGB = PAL.map(h => h ? [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) : [0, 0, 0]);
const R32 = RGB.map(q => (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0);
const RAMP = {
  iron: [A3, A5, A6, A7, A8], dark: [A2, A3, A4, A5], ash: [A3, A4, A5, A6, A7], cloth: [A2, A3, A4], red: [B1, B1, B2, B2],
  hide: [E1, E1, E2], bone: [A5, A7, A8, A9], steel: [S1, A7, A8, A9], verd: [V1, V1, V2], fur: [A2, A3, A4, A5], pale: [A4, A6, A7, A8]
};
const PART_ID = { head: 1, body: 2, arm: 3, leg: 4, wing: 5, pack: 6 };

let MASK = new Int8Array(65536);
class Spr {
  constructor(w, h) { this.w = w; this.h = h; this.c = new Uint8Array(w * h); this.p = new Uint8Array(w * h); this.at = {}; }
  put(x, y, c, p) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = y * this.w + x, q = this.box; if (q) { if (x < q[0]) q[0] = x; if (y < q[1]) q[1] = y; if (x > q[2]) q[2] = x; if (y > q[3]) q[3] = y; } this.c[i] = c; if (p !== undefined) this.p[i] = PART_ID[p] || 0; }
  // 모양 하나를 칠한다: 왼쪽 위에서 오는 빛 + 1도트 외곽선
  fill(x0, y0, x1, y1, inside, ramp, part) {
    x0 = Math.floor(x0) - 1; y0 = Math.floor(y0) - 1; x1 = Math.ceil(x1) + 1; y1 = Math.ceil(y1) + 1;
    const w = x1 - x0 + 1, h = y1 - y0 + 1, n = ramp.length; if (MASK.length < w * h) MASK = new Int8Array(w * h * 2); const m = MASK; m.fill(-1, 0, w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const s = inside(x + x0 + .5, y + y0 + .5);
      if (s !== null) m[y * w + x] = Math.max(0, Math.min(n - 1, Math.floor(s * n)));
    }
    const W = this.w, H = this.h, C = this.c, Q = this.p, id = part !== undefined ? PART_ID[part] || 0 : -1; let bx0 = W, by0 = H, bx1 = -1, by1 = -1;
    for (let y = Math.max(0, -y0); y < h && y + y0 < H; y++) for (let x = Math.max(0, -x0), k = y * w + x; x < w && x + x0 < W; x++, k++) {
      const v = m[k]; if (v < 0 && !((x > 0 && m[k - 1] >= 0) || (x < w - 1 && m[k + 1] >= 0) || (y > 0 && m[k - w] >= 0) || (y < h - 1 && m[k + w] >= 0))) continue;
      const X = x + x0, Y = y + y0, i = Y * W + X; C[i] = v < 0 ? A1 : ramp[v]; if (id >= 0) Q[i] = id; if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
    }
    const q = this.box; if (q && bx1 >= 0) { if (bx0 < q[0]) q[0] = bx0; if (by0 < q[1]) q[1] = by0; if (bx1 > q[2]) q[2] = bx1; if (by1 > q[3]) q[3] = by1; }
  }
  ell(cx, cy, rx, ry, ramp, part) {
    this.fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => { const a = (x - cx) / rx, b = (y - cy) / ry, d = a * a + b * b; return d > 1 ? null : .5 - .36 * a - .42 * b; }, ramp, part);
  }
  limb(a, b, r1, r2, ramp, part) {
    const [x1, y1] = a, [x2, y2] = b, dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy || 1, R = Math.max(r1, r2), far = (R + 1) * Math.sqrt(L); // far: 뼈대에서 먼 점은 바로 거른다
    this.fill(Math.min(x1, x2) - R, Math.min(y1, y2) - R, Math.max(x1, x2) + R, Math.max(y1, y2) + R, (x, y) => {
      if (L > 1 && Math.abs((x - x1) * dy - (y - y1) * dx) > far) return null; const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / L)), r = r1 + (r2 - r1) * t, u = (x - x1 - dx * t) / r, v = (y - y1 - dy * t) / r;
      return u * u + v * v > 1 ? null : .5 - .4 * u - .36 * v;
    }, ramp, part);
  }
  poly(pts, ramp, part) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), ax = Math.min(...xs), bx = Math.max(...xs), ay = Math.min(...ys), by = Math.max(...ys);
    let row = NaN, X = []; // 한 줄에서 변과 만나는 자리는 한 번만 구한다
    this.fill(ax, ay, bx, by, (x, y) => {
      if (y !== row) { row = y; X = []; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y)) X.push((xj - xi) * (y - yi) / (yj - yi) + xi); } }
      let c = false; for (let i = 0; i < X.length; i++) if (x < X[i]) c = !c;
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
  const k = o.k || 1, W = Math.round(136 * k), H = Math.round(116 * k), g = new Spr(W, H), cx = W * .55, by = H - 6, P = o.shield ? { ...ps, oe: o._up ? [20, 50] : [23, 52], oh: o._up ? [2, 54] : ps.oh[1] > 58 ? [21, 46] : [ps.oh[0] - 2, ps.oh[1] + 4] } : ps;
  const sit = P.sit + (br.leg ? 9 : 0), U = (x, y) => [cx + (x + P.step + P.lean * y / 80) * k, by - (y - sit) * k + bob], G = (x, y) => [cx + (x + P.step * .5) * k, by - y * k];
  const A = o.armor, L = o.limb, hip = [U(-6, 37), U(6, 37)], t = o.thin || 1, wr = (n, a, b, part, code) => wear(g, o._who, n, a, b, k, part, code); // wr: 덮을 그림이 있으면 그림, 없으면 코드. 부서진 부위는 늘 코드로 그린다
  if (o.cape) wr('cape', U(2, 70), G(8, 8), 'body', () => g.poly([U(-10, 70), U(14, 70), U(22 + P.lean * -.4, 26), G(24, 6), G(6, 10), U(-6, 34)], o.cape, 'body'));
  // 다리
  const boot = (x, y) => g.limb([x + 2 * k, y], [x - 4 * k, y + k], 3.2 * k, 2.4 * k, o.boot || L, 'leg');
  if (br.leg) { const kn = G(13, 18); g.limb(hip[1], kn, 5 * k * t, 4 * k * t, L, 'leg'); g.stump(kn[0], kn[1] + 2, 'leg'); const k2 = G(-16, 9); g.limb(hip[0], k2, 5 * k * t, 4 * k * t, L, 'leg'); const f2 = G(0, 3); g.limb(k2, f2, 4 * k * t, 3 * k * t, L, 'leg'); }
  else {
    const k1 = G(12, 19 - sit * .3), f1 = G(15, 4); wr('thigh_L', hip[1], k1, 'leg', () => g.limb(hip[1], k1, 5 * k * t, 3.8 * k * t, L, 'leg')); wr('shin_L', k1, f1, 'leg', () => { g.limb(k1, f1, 4 * k * t, 3 * k * t, o.shin || L, 'leg'); boot(f1[0], f1[1]); });
    const k2 = G(-13 + P.step * .4, 20 - sit * .3), f2 = G(-13 + P.step * .6, 3); wr('thigh_R', hip[0], k2, 'leg', () => g.limb(hip[0], k2, 5.4 * k * t, 4 * k * t, L, 'leg')); wr('shin_R', k2, f2, 'leg', () => { g.limb(k2, f2, 4.2 * k * t, 3.2 * k * t, o.shin || L, 'leg'); boot(f2[0], f2[1]); if (o.knee) g.ell(k2[0], k2[1], 3.6 * k, 3.6 * k, o.knee, 'leg'); });
  }
  // 반대 팔
  const os = U(14, 64), oe = U(...P.oe), oh = U(...P.oh);
  wr('armU_L', os, oe, 'arm', () => g.limb(os, oe, 4.6 * k * t, 3.6 * k * t, L, 'arm')); wr('armL_L', oe, oh, 'arm', () => { g.limb(oe, oh, 3.8 * k * t, 3 * k * t, o.fore || L, 'arm'); g.ell(oh[0], oh[1], 3 * k, 3 * k, o.hand || L, 'arm'); });
  // 몸통
  wr('torso', U(0, 69), U(0, 39), 'body', () => {
  if (o.skirt) g.poly([U(-11, 42), U(11, 42), U(15, 24), U(5, 27), U(-3, 22), U(-15, 26)], o.skirt, 'body');
  g.poly([U(-15, 69), U(15, 69), U(12, 52), U(10, 39), U(-10, 39), U(-12, 52)], A, 'body');
  if (o.plate) { const c = U(-3, 58); g.ell(c[0], c[1], 10 * k, 9 * k, A, 'body'); }
  if (o.tabard) g.poly([U(-6, 56), U(4, 56), U(5, 22), U(-1, 26), U(-7, 21)], o.tabard, 'body');
  if (o.ribs) for (let i = 0; i < 4; i++) g.line(U(-8, 62 - i * 5), U(6, 60 - i * 5), A2, 'body');
  if (o.ember) { const c = U(-4, 57); g.crack(c[0], c[1], 'body'); }
  g.poly([U(-11, 42), U(11, 42), U(11, 38), U(-11, 38)], RAMP.hide, 'body');
  const bk = U(-3, 40); g.spot(bk[0], bk[1], [[0, 0, A8], [1, 0, A7], [0, 1, A6], [1, 1, A6]], 'body');
  });
  if (br.body) { const c = U(1, 56); g.crack(c[0], c[1], 'body', 2); }
  if (!o.bare) { const s1 = U(15, 66); wr('pad_L', U(15, 70), U(15, 61), 'arm', () => g.ell(s1[0], s1[1], 6 * k, 5 * k, A, 'arm')); }
  // 머리
  const hd = U(-3 + P.lean * -.15, 80), hx = hd[0], hy = hd[1], q = k;
  const face = () => {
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
  }; if (br.head) face(); else wr('head', [hx, hy - 9 * q], U(-1.5, 70), 'head', face);
  // 방패는 반대 팔에
  const shieldArm = () => { if (o.shield && !br.arm) { const s = [oh[0] - 2 * k, oh[1] - 4 * k]; wr('shield', [s[0], s[1] - 14 * k], [s[0], s[1] + 14 * k], 'arm', () => { g.ell(s[0], s[1], 12 * k, 14 * k, [E1, A4, E2, A6, A7], 'arm'); g.ell(s[0], s[1], 8.6 * k, 10.4 * k, [E1, E2, A5, A6], 'arm'); g.ell(s[0], s[1], 3 * k, 3 * k, RAMP.iron, 'arm'); }); } }; if (!o._up) shieldArm();
  // 무기 팔 (앞쪽)
  const ws = U(-14, 64), we = U(...P.we), wh = U(...P.wh), tp = U(...P.tip);
  if (br.arm) { const m = [mix(ws[0], we[0], .6), mix(ws[1], we[1], .6)]; g.limb(ws, m, 4.6 * k * t, 4 * k * t, L, 'arm'); g.stump(m[0], m[1], 'arm'); }
  else {
    const wp = o.weapon, wv = [tp[0] - wh[0], tp[1] - wh[1]], wl = Math.hypot(...wv) || 1, dir = [wv[0] / wl, wv[1] / wl];
    const along = d => [wh[0] + dir[0] * d * k, wh[1] + dir[1] * d * k];
    const ak = o.armk || 1; wr('weapon', wh, along(28), 'arm', () => {
    if (wp === 'great') { g.limb(along(-9), along(6), 1.3 * k, 1.3 * k, RAMP.hide, 'arm'); g.blade(along(8), along(44), 3 * k, 'arm'); const c = along(7), n = [-dir[1] * 7 * k, dir[0] * 7 * k]; g.limb([c[0] - n[0], c[1] - n[1]], [c[0] + n[0], c[1] + n[1]], 1.4 * k, 1.4 * k, RAMP.iron, 'arm'); }
    if (wp === 'sword') { g.blade(along(3), along(28), 1.9 * k, 'arm'); const c = along(3), n = [-dir[1] * 5 * k, dir[0] * 5 * k]; g.limb([c[0] - n[0], c[1] - n[1]], [c[0] + n[0], c[1] + n[1]], 1.1, 1.1, RAMP.hide, 'arm'); }
    if (wp === 'bow') { const n = [-dir[1], dir[0]], a = along(4), s = 20 * k, pt = (u, v) => [a[0] + n[0] * u + dir[0] * v, a[1] + n[1] * u + dir[1] * v], q1 = pt(-s, -7 * k), q2 = pt(s, -7 * k), pull = o._pull ? oh : pt(0, -7 * k); g.line(q1, pull, A7, 'arm'); g.line(q2, pull, A7, 'arm'); g.limb(q1, pt(-s * .45, 0), 1, 1.8, RAMP.hide, 'arm'); g.limb(pt(-s * .45, 0), pt(s * .45, 0), 1.8, 1.8, RAMP.hide, 'arm'); g.limb(pt(s * .45, 0), q2, 1.8, 1, RAMP.hide, 'arm'); if (o._pull) { const e = along(15); g.line(pull, e, A9, 'arm'); g.spot(e[0], e[1], [[0, 0, E4], [-1, 0, E5], [0, 1, E3]], 'arm'); } }
    if (WPN[wp]) WPN[wp](g, along, k, dir);
    });
    wr('armU_R', ws, we, 'arm', () => g.limb(ws, we, 5 * k * t * (ak > 1 ? 1.3 : 1), 3.8 * k * t * ak, L, 'arm')); wr('armL_R', we, wh, 'arm', () => { g.limb(we, wh, 4 * k * t * ak, 3 * k * t * ak, o.fore || L, 'arm'); g.ell(wh[0], wh[1], 3.2 * k * ak, 3.2 * k * ak, o.hand || L, 'arm'); });
    if (wp === 'claw') for (let i = -1; i < 2; i++) { const e = along(9), n = [-dir[1] * i * 3 * k, dir[0] * i * 3 * k]; g.line([wh[0] + n[0] * .6, wh[1] + n[1] * .6], [e[0] + n[0], e[1] + n[1]], A9, 'arm'); g.line([wh[0] + n[0] * .6 + 1, wh[1] + n[1] * .6], [e[0] + n[0] + 1, e[1] + n[1]], A6, 'arm'); }
  }
  if (!o.bare) wr('pad_R', [ws[0], ws[1] - 7 * k], [ws[0], ws[1] + 4 * k], 'arm', () => g.ell(ws[0], ws[1] - 2 * k, 7 * k, 5.6 * k, A, 'arm'));
  if (o._up) shieldArm(); // 막을 때는 방패가 맨 앞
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
  if (KIND[kind]) { const o = { ...KIND[kind], _who: kind, k: (KIND[kind].k || 1) * artK, _pull: kind === 'archer' && tag === 'wind', _up: tag === 'guard' }; return human(o, pose, br, bob); }
  return MON[kind](pose, br, bob, T);
}
const poseOf = (kind, name) => (KIND[kind] ? HP : MP)[name];
// 활은 겨누는 자세가 다르다
const ARCHER = { wind: { lean: 4, sit: 2, we: [-26, 64], wh: [-36, 64], tip: [-60, 58], oe: [12, 72], oh: [-6, 66], step: 0 }, hit: { lean: -2, sit: 1, we: [-27, 64], wh: [-38, 62], tip: [-60, 56], oe: [24, 66], oh: [22, 76], step: 0 } };

/* ---------- 관절에 덮는 그림(스킨) ---------- 나중에 도트 그림을 관절마다 옷처럼 덮는 자리
   loadSkin('hero', 'armU_R', { src: 'data:image/png;base64,...', a: [x, y], b: [x, y], k: 2 }) 처럼 넣으면 그 부위만 그림으로 바뀐다. 없는 부위는 코드 그림 그대로다.
   a, b: 그림 안에서 두 관절의 자리(위팔이면 어깨와 팔꿈치). k: 그림을 몇 배 크기로 그렸는지. 색은 불러올 때 20색 가운데 가장 가까운 것으로 바뀐다
   움직일 때 a와 b를 실제 관절에 맞춰 돌리고, 관절 사이가 늘거나 줄면 그 방향으로만 같이 늘고 준다 */
const SKIN = {}; // { hero: { armU_R: {...} }, knight: { head: {...} } }
function loadSkin(who, name, o) { return new Promise((ok, no) => { const im = new Image(); im.onerror = no; im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, im.width, im.height).data, px = new Uint8Array(im.width * im.height), memo = {};
  for (let i = 0; i < px.length; i++) { if (d[i * 4 + 3] < 128) continue; const key = d[i * 4] << 16 | d[i * 4 + 1] << 8 | d[i * 4 + 2]; px[i] = memo[key] ??= (() => { let m = 1, b = 1e9; for (let j = 1; j < RGB.length; j++) { const q = RGB[j], e = (q[0] - d[i * 4]) ** 2 * .9 + (q[1] - d[i * 4 + 1]) ** 2 * 1.6 + (q[2] - d[i * 4 + 2]) ** 2 * .7; if (e < b) { b = e; m = j; } } return m; })(); }
  (SKIN[who] ??= {})[name] = { px, w: im.width, h: im.height, a: o.a, b: o.b, k: o.k || 1 }; ok(); }; im.src = o.src; }); }
function stamp(g, s, A, B, K, part) { // 그림 하나를 관절 A에서 B로 돌려 찍는다
  const l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, L = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) || 1, ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l, vx = (s.b[0] - s.a[0]) / L, vy = (s.b[1] - s.a[1]) / L, al = l / L, cr = K / s.k;
  const to = (x, y) => { const p = ((x - s.a[0]) * vx + (y - s.a[1]) * vy) * al, q = (-(x - s.a[0]) * vy + (y - s.a[1]) * vx) * cr; return [A[0] + ux * p - uy * q, A[1] + uy * p + ux * q]; }, C = [to(0, 0), to(s.w, 0), to(0, s.h), to(s.w, s.h)], X = C.map(c => c[0]), Y = C.map(c => c[1]);
  for (let y = Math.floor(Math.min(...Y)); y <= Math.max(...Y); y++) for (let x = Math.floor(Math.min(...X)); x <= Math.max(...X); x++) { const dx = x + .5 - A[0], dy = y + .5 - A[1], p = (dx * ux + dy * uy) / al, q = (-dx * uy + dy * ux) / cr, i = Math.floor(s.a[0] + vx * p - vy * q), j = Math.floor(s.a[1] + vy * p + vx * q); if (i < 0 || j < 0 || i >= s.w || j >= s.h) continue; const c = s.px[j * s.w + i]; if (c) g.put(x, y, c, part); }
}
/* ---------- 도트 옷 ---------- 옷 한 벌이 파일 하나다(suit_hero.js). addSuit('이름', o)로 넣고 useSuit('이름')으로 갈아입는다
   o.parts: { 부위: [너비, 높이, ax, ay, bx, by, k, 글자로 적은 그림] }, o.pal: 색(1번부터). 뒤 대각선 그림은 부위 이름 그대로, 앞 대각선 그림은 뒤에 '@110'
   어느 그림을 쓰는지는 그 부위가 실제로 향한 각으로 정한다(보는 각 + 가슴이나 골반이 돈 각. 88도부터 앞 그림). 방패는 shield_in 비스듬히, shield_wide 활짝, shield 앞면
   o.dot 뼈대 1에 도트 몇 개, o.order와 order110 앞뒤 순서, o.idle 서 있는 자세, o.lamp 등불 자리, o.top 정수리, o.rim 테두리 빛, o.glow 등불 빛, o.wood 의수 색, o.hot 달아오른 무기 색
   부위: head(얼굴까지) collar cape torso hip pad_ armU_ armL_ thigh_ shin_ foot_ (_R, _L) lamp sword mace shield_in shield_wide shield */
const HUE = {}, hue = h => HUE[h] ??= (() => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); R32.push((255 << 24 | v[2] << 16 | v[1] << 8 | v[0]) >>> 0); LUM[R32.length - 1] = v[0] * .3 + v[1] * .59 + v[2] * .11; return R32.length - 1; })(), LUM = [];
const byLum = (P, C) => { const t = new Uint8Array(256).map((_, i) => i), top = Math.max(...P.map(c => LUM[c])); for (const c of P) if (LUM[c] > 20) t[c] = C[Math.min(C.length - 1, Math.floor(LUM[c] / (top + 1) * C.length))]; return t; }; // 밝기 차례로 다른 색에 옮기는 표
function addSuit(id, o) {
  const P = o.pal.map(hue), S = SKIN[id] = {}, n = c => c > 96 ? c - 71 : c - 65; for (const k in o.parts) { const [w, h, ax, ay, bx, by, kk, s] = o.parts[k], px = new Uint8Array(w * h); let i = 0; for (const m of s.matchAll(/([A-Za-z])(\d*)/g)) { const c = n(m[1].charCodeAt(0)), l = +(m[2] || 1); if (c) px.fill(P[c - 1], i, i + l); i += l; } S[k] = { px, w, h, a: [ax, ay], b: [bx, by], k: kk }; }
  const { parts, pal, ...cfg } = o; SUIT[id] = { ...cfg, dark: new Set(P.filter(c => LUM[c] < 20)), rimC: (o.rim || []).map(hue), gloveR: (o.glove || ['#1c1622', '#33293b', '#4a3f52']).map(hue), strapR: (o.strap || ['#38141c', '#662f34', '#8a4038', '#b04b39']).map(hue), trapR: (o.trap || ['#1a0c24', '#2a1730', '#392a42', '#513a54']).map(hue), woodR: (o.wood || ['#6a645a']).map(hue), woodT: byLum(P, (o.wood || ['#6a645a']).map(hue)), hotT: byLum(P, (o.hot || ['#ebe4d6']).map(hue)), glowT: byLum(P, (o.glow || ['#a8541f']).map(hue)) }; if (id === suitId) useSuit(id);
}
function stampH(g, s, A, B, K, o = {}) { // 도트 조각을 관절 A에서 B로 돌려 찍는다(stamp와 같은 식, 더 빠르게). o.lut 색 바꾸기, o.cut 관절 사이의 어디까지만, o.bend [흔들림, 때, 밀림] 천처럼 휘기, o.id 그림판에 남길 번호, o.wx 폭만 줄이기(옆으로 돌아간 칼날)
  const l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, L = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) || 1, ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l, vx = (s.b[0] - s.a[0]) / L, vy = (s.b[1] - s.a[1]) / L, al = l / L, cr = K / s.k * (o.wx || 1), bd = o.bend, pad = bd ? (Math.abs(bd[0]) + Math.abs(bd[2])) * 2.9 * Math.abs(cr) : 0;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of [[0, 0], [s.w, 0], [0, s.h], [s.w, s.h]]) { const p = ((x - s.a[0]) * vx + (y - s.a[1]) * vy) * al, q = (-(x - s.a[0]) * vy + (y - s.a[1]) * vx) * cr, X = A[0] + ux * p - uy * q, Y = A[1] + uy * p + ux * q; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; }
  x0 = Math.max(0, Math.floor(x0 - pad)); y0 = Math.max(0, Math.floor(y0 - pad)); x1 = Math.min(g.w - 1, Math.ceil(x1 + pad)); y1 = Math.min(g.h - 1, Math.ceil(y1 + pad)); if (x1 < x0 || y1 < y0) return;
  const G = g.box; if (x0 < G[0]) G[0] = x0; if (y0 < G[1]) G[1] = y0; if (x1 > G[2]) G[2] = x1; if (y1 > G[3]) G[3] = y1;
  const px = s.px, w = s.w, h = s.h, C = g.c, Q = g.p, id = o.id || 2, T = o.lut, pMax = o.cut ? L * o.cut : 1e9, px1 = ux / al, py1 = uy / al, qx1 = -uy / cr, qy1 = ux / cr; let off = null;
  if (bd) { off = new Int8Array(Math.ceil(L * 2) + 2); for (let i = 0; i < off.length; i++) { const t = i / L, e = t ** 1.5; off[i] = Math.round(bd[0] * e * Math.sin(bd[1] - t * 2.6) + bd[2] * e); } }
  const ix = vx * px1 - vy * qx1, jx = vy * px1 + vx * qx1; // 화면에서 한 칸 오른쪽으로 가면 그림에서 가는 만큼
  for (let y = y0; y <= y1; y++) {
    const dy = y + .5 - A[1], dx = x0 + .5 - A[0]; let p = dx * px1 + dy * py1, q = dx * qx1 + dy * qy1, e = y * g.w + x0, a = x0, b = x1;
    if (!off) { let i = s.a[0] + vx * p - vy * q, j = s.a[1] + vy * p + vx * q, lo = 0, hi = x1 - x0; // 그림 안에 드는 칸만
      if (ix > 1e-6) { lo = Math.max(lo, -i / ix); hi = Math.min(hi, (w - i) / ix); } else if (ix < -1e-6) { lo = Math.max(lo, (w - i) / ix); hi = Math.min(hi, -i / ix); } else if (i < 0 || i >= w) continue;
      if (jx > 1e-6) { lo = Math.max(lo, -j / jx); hi = Math.min(hi, (h - j) / jx); } else if (jx < -1e-6) { lo = Math.max(lo, (h - j) / jx); hi = Math.min(hi, -j / jx); } else if (j < 0 || j >= h) continue;
      lo = Math.max(0, Math.ceil(lo - 1e-9)); hi = Math.floor(hi); for (let n = lo; n <= hi; n++) { const u = Math.floor(i + ix * n), v = Math.floor(j + jx * n); if (u < 0 || v < 0 || u >= w || v >= h || p + px1 * n > pMax) continue; const c = px[v * w + u]; if (c) { C[e + n] = T ? T[c] : c; Q[e + n] = id; } } continue; }
    for (; a <= b; a++, e++, p += px1, q += qx1) { const z = q + (p > 0 ? off[Math.min(off.length - 1, p | 0)] : 0), u = Math.floor(s.a[0] + vx * p - vy * z), v = Math.floor(s.a[1] + vy * p + vx * z); if (u < 0 || v < 0 || u >= w || v >= h) continue; const c = px[v * w + u]; if (c) { C[e] = T ? T[c] : c; Q[e] = id; } }
  }
}
function lightH(g, K, lamp, T) { // 다 그린 뒤 얹는 빛: 왼쪽 가장자리에 찬 빛 한 줄, 등불 둘레에 더운 빛
  const [x0, y0, x1, y1] = g.box, C = g.c, Q = g.p, w = g.w, [r1, r2] = suit.rimC, dk = suit.dark, r2k = suit.glowT;
  if (r1) for (let y = Math.max(1, y0); y <= y1; y++) { let gap = 9; for (let x = x0, i = y * w + x0; x <= x1; x++, i++) { if (!C[i]) { gap++; continue; } if (gap > 5 && Q[i] === 1) { const k = dk.has(C[i]) ? i + 1 : i; if (C[k] && Q[k] === 1) C[k] = (y >> 1) % 7 === 0 ? r2 : r1; if (C[k + 1] && Q[k + 1] === 1 && C[k + 1 - w] === r1 && ((x + y) & 1)) C[k + 1] = r1; } gap = 0; } }
  if (lamp) { const R = 6 * K + Math.sin(T * .21) * .8, X = Math.round(lamp[0]), Y = Math.round(lamp[1]), n = Math.ceil(R); for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) { const d = Math.hypot(x, y * .9), i = (Y + y) * w + X + x; if (d > R || Q[i] !== 1 && Q[i] !== 3 || !C[i]) continue; if (d < R * .62 ? ((x + y) & 1) : (x & 1) + (y & 1) === 0) C[i] = r2k[C[i]]; } }
}

const wear = (g, who, name, A, B, K, part, code) => { const s = SKIN[who] && SKIN[who][name]; s ? stamp(g, s, A, B, K, part) : code(); };

/* ---------- 내 캐릭터 (뒷모습) ---------- 뼈대는 입체다. 사람의 비율 그대로 7.5등신, 자세를 입체로 잡고 어깨 뒤의 눈에서 본 대로 옮긴다
   그래서 앞으로 뻗은 팔은 짧아 보이고, 가까운 쪽이 크고, 앞에 있는 것이 뒤의 것을 가린다. 방패는 앞면이 적을 향하면 우리에게 안쪽이 보인다
   자리는 [오른쪽, 위, 적 쪽]. 키 120, 머리 16, 어깨 관절 97(좌우 13), 골반 62(좌우 7), 무릎 33, 발목 5 / 위팔 22, 아래팔과 쥔 손 18, 허벅지 29, 정강이 28
   자세(pose)의 각도는 [옆, 위]. 옆 0은 적 쪽, + 오른쪽, - 왼쪽. 위 0은 수평, 90은 하늘. 위가 90을 넘으면 머리 뒤로 넘어간다(110이면 등 뒤로 젖힌 칼)
   x, z 골반을 옆과 앞으로 / sit 앉는 정도 / yaw 골반, tw 가슴이 도는 각(+면 왼 어깨가 앞) / vw 보는 각(0 바로 뒤, 90 바로 옆, 적지 않으면 EYE.yaw. 자세마다 달라도 되고 사이는 부드럽게 돈다) / lean 적 쪽으로 숙임, side 오른쪽으로 기움, hd 고개 숙임, hy 고개를 옆으로(없으면 14. 적이 화면 오른쪽에 있다)
   R 무기 손 [옆, 위, 어깨에서의 거리(최대 40)], W 무기 방향 [옆, 위] / L 방패 손, N 방패 앞면의 방향 [옆, 위, 돌림] / FR, FL 발 [옆, 앞, 발목 높이]
   ro 칼을 긴 축으로 돌린 정도 -1~1. 0이면 넓은 면이 보이고, 1이면 날이 나가는 쪽으로 기울어 폭이 절반으로 보인다. +는 화면에서 시계 방향으로 벨 때, -는 그 반대 */
/* 옷(캐릭터) 한 벌에 정하는 것. 움직임(PP, MV)은 함께 쓰고, 옷마다 아래만 다르다. 두 번째 옷은 여기에 한 묶음을 더하고 useSuit('이름')을 부르면 된다
   sh 어깨 관절 [좌우, 높이], hip 골반 [좌우, 높이], arm [위팔, 아래팔과 쥔 손], leg [허벅지, 정강이], head 머리 크기(1이 기사) / wp 무기마다 손에서 끝까지의 길이
   order 부위마다 앞뒤를 당기고 미는 값(-면 우리 쪽. 예: { cape: 6, head: -3 }) / trail 따라 흔들리는 조각: { name, at: 'head'나 'torso'나 'hip', p: [오른쪽, 위, 앞], len 길이, sway 흔들림 }. 그림이 있을 때만 보인다
   mv, fx 이 캐릭터만의 스킬 움직임과 이펙트. 비어 있으면 함께 쓰는 MV와 MFX를 쓴다
   그림은 loadSkin(옷 이름, 부위, ...)으로 넣는다. 부위 뒤에 '@110'을 붙이면 앞쪽에서 볼 때(85도부터) 쓰는 그림이 된다. 뼈 길이가 달라도 닿는 자리와 발 자리는 heroRig가 다시 구한다 */
const SUIT = {
  hero: { sh: [13, 97], hip: [7, 62], arm: [22, 18], leg: [29, 28], head: 1, wp: { sword: 48, mace: 44 }, order: {}, trail: [], mv: {}, fx: {} } // 재의 파수꾼. 방독면을 쓴 기사. 실제 값과 그림은 suit_hero.js가 덮어쓴다
};
let suitId = 'hero', suit = SUIT.hero;
const EYE = { yaw: 60, pitch: 12, D: 300, near: 34, c: 92 }; // EYE: 어깨 뒤에서 보는 눈. yaw 내 캐릭터를 얼마나 오른쪽에서 보나(0이면 바로 뒤, 90이면 바로 옆. 가슴은 tw만큼 더 우리 쪽으로 열린다. 이 숫자 하나만 바꾸면 된다), D 가까울수록 원근이 세다, near 우리 쪽으로 나온 것이 커지는 한계(작을수록 덜 커진다. 34면 13%까지. 멀어질 때는 그 두 배에서 멈춘다. 휘두를 때 칼과 손만 갑자기 커 보이지 않게)
const VW = Math.max(-1, Math.min(1, (EYE.yaw - 60) / 20)), vw = (a, b) => a + (b - a) * VW; // 서 있는 각이 달라지면 두 손도 그만큼 돌려, 칼과 방패가 얼굴과 적을 가리지 않게 한다. 60도와 80도에서 맞췄다
const STAND = { ro: 0, eo: 0, x: -2, z: 0, sit: 12, yaw: 19, tw: 20, lean: 9, side: 0, hd: 3, hy: 12, vw: EYE.yaw, R: [vw(60, 24), vw(-26, -34), 28], W: [vw(50, 2), vw(98, 80)], L: [vw(-8, -26), -18, vw(33, 31)], N: [vw(-12, -30), 4, 0], FR: [8, -26, 6], FL: [-4, 26, 5] }; // 왼발, 왼 어깨, 방패를 적 쪽으로. 방패는 턱 아래에 내밀어 눈을 가리지 않고, 칼은 가슴 높이에서 세워 적을 가리지 않는다
const pose = o => ({ ...STAND, ...o });
const PP = {
  idle: pose({}), // 옷에 idle이 있으면 useSuit가 그것으로 바꾼다
  wind: pose({ sit: 14, lean: 5, tw: 48, R: [120, 50, 28], W: [150, 66] }),
  hit: pose({ z: 9, sit: 8, tw: -18, lean: 20, R: [0, 4, 39], W: [-4, 8], FL: [4, 29, 5] }),
  guard: pose({ vw: 74, sit: 19, tw: 9, yaw: 12, lean: 14, hd: 4, L: [-6, -12, 33], N: [-10, 8, 0], R: [120, -42, 30], W: [30, 32] }),
  hurt: pose({ vw: 76, z: -13, sit: 14, tw: -6, lean: -13, side: -7, hd: 14, R: [70, -30, 31], W: [46, 62], L: [-40, -26, 28], N: [-30, 10, -14], FR: [7, -28, 5] }),
  down: pose({ z: -4, sit: 33, tw: 6, lean: 26, hd: 26, R: [40, -62, 34], W: [24, -24], L: [-34, -50, 32], N: [-30, 20, -20], FR: [7, -26, 5], FL: [2, 17, 5] })
};
const V3 = { ry: (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c + v[2] * s, v[1], v[2] * c - v[0] * s]; }, rx: (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c]; }, rz: (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c + v[1] * s, v[1] * c - v[0] * s, v[2]]; }, add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], x: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], n: a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); } };
const DEG = Math.PI / 180, aim3 = (az, el) => [Math.cos(el * DEG) * Math.sin(az * DEG), Math.sin(el * DEG), Math.cos(el * DEG) * Math.cos(az * DEG)];
function bone2(a, t, l1, l2, pole, max) { // 두 마디 관절. 길이는 늘 같고, 닿지 않을 때만 max배까지 늘어난다. pole: 팔꿈치나 무릎이 향하는 쪽
  const D = V3.add(t, a, -1); let d = Math.hypot(...D) || .01; const u = D.map(v => v / d), s = Math.max(1, Math.min(max, d / (l1 + l2 - .3))); l1 *= s; l2 *= s; d = Math.max(Math.abs(l1 - l2) + 1, Math.min(l1 + l2 - .2, d));
  const p = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - p * p)), q = V3.n(V3.add(pole, u, -V3.dot(pole, u))); return [V3.add(V3.add(a, u, p), q, h), V3.add(a, u, d)];
}
/* 손목: 바로 쥔 칼은 엄지 쪽으로만 꺾인다. 칼날은 팔뚝과 일직선(0도)에서 엄지 쪽 100도까지이고, 팔뚝보다 아래(새끼손가락 쪽)로는 내려가지 않는다. 자세가 이 한계를 넘으면 뼈대가 한계에서 멈춘다
   엄지 쪽은 팔뚝에서 위쪽이다. 팔뚝이 거의 곧게 서거나 늘어지면 팔꿈치가 접히는 쪽(머리 위로 든 칼이 등 뒤로 넘어가는 쪽)으로 본다. 돌려주는 값은 [칼 방향, 넘은 각도] */
const WRIST = 100, GRIP = 20; // GRIP: 주먹으로 쥔 자루는 팔뚝과 이보다 더 펴지지 않는다. 더 펴면 칼이 아니라 창처럼 보인다
function wristAxis(s, e, h) { const f = V3.n(V3.add(h, e, -1)), perp = v => V3.add(v, f, -V3.dot(v, f)), a = perp([0, 1, 0]), b = V3.n(perp(V3.n(V3.add(s, e, -1)))), m = Math.max(0, Math.min(1, (Math.abs(f[1]) - .55) / .25)); return [f, V3.n(V3.add(V3.n(a).map(v => v * (1 - m)), b, m))]; }
function wrist(s, e, h, w) { const [f, t] = wristAxis(s, e, h), lo = V3.dot(w, t); let over = 0, d = w; if (lo < 0) { over = Math.asin(Math.min(1, -lo)) / DEG; d = V3.add(w, t, -lo); d = Math.hypot(...d) < .05 ? f : V3.n(d); }
  const c = V3.dot(d, f), g = Math.acos(Math.max(-1, Math.min(1, c))) / DEG; if (g > WRIST) { over = Math.max(over, g - WRIST); const sd = V3.n(V3.add(d, f, -c)), k = WRIST * DEG; d = V3.add(f.map(v => v * Math.cos(k)), sd, Math.sin(k)); }
  const ef = Math.asin(Math.max(-1, Math.min(1, f[1]))), ed = Math.asin(Math.max(-1, Math.min(1, d[1]))), up = (ef - ed) * Math.max(0, Math.min(1, (.8 - Math.abs(f[1])) / .25)); // 칼이 옆으로 누웠을 때도 바닥에서 잰 각도가 팔뚝보다 낮지 않게 한다(팔뚝이 거의 곧게 서면 뺀다)
  if (up > 0) { const h2 = Math.hypot(d[0], d[2]) || 1, y = ed + up, c2 = Math.cos(y) / h2; over = Math.max(over, up / DEG); d = [d[0] * c2, Math.sin(y), d[2] * c2]; const l = V3.dot(d, t); if (l < 0) d = V3.n(V3.add(d, t, -l)); } { const a = V3.dot(d, f); if (a > Math.cos(GRIP * DEG)) { const sd = V3.add(d, f, -a), m = V3.n(V3.add(sd, t, .8 * (1 - Math.hypot(...sd) / Math.sin(GRIP * DEG)))); /* 한계에 닿는 자리에서는 그대로, 안쪽일수록 엄지 쪽으로. 그래야 칼이 한 칸 튀지 않는다 */ d = V3.n(V3.add(f.map(v => v * Math.cos(GRIP * DEG)), V3.n(V3.add(m, f, -V3.dot(m, f))), Math.sin(GRIP * DEG))); } } return [d, over]; }
/* 한 바퀴 돌기. t는 0~1. 몸은 고르게 빨라졌다 느려지고, 머리는 적을 보며 버티다가(목이 다 돌아갈 때까지) 몸보다 빨리 돌아 먼저 적을 다시 본다. 무용수가 어지럽지 않게 도는 법과 같다
   spin 몸이 돈 각, hs 머리가 몸보다 앞서거나(-) 뒤진(+) 각, sv 도는 빠르기 0~1(머리카락과 천이 한 박자 늦게 따라온다) */
const spinP = t => { const c = x => x <= 0 ? 0 : x >= 1 ? 1 : x, s5 = x => { x = c(x); return x * x * x * (10 - 15 * x + 6 * x * x); }, b = 360 * s5(t * .9) / s5(.9), x = c((b - 45) / 285), h = 360 * x * x * (3 - 2 * x), l = c(t - .09), v = 16 * l * l * (1 - l) * (1 - l); return { spin: -b, hs: b - h, sv: Math.max(v, 0) }; };
const gaze = P => (P.hs || 0) + (suit.gz === undefined || P.look === 0 ? P.tw * .18 + (P.hy ?? 14) : (P.gz ?? suit.gz) - (P.vw ?? EYE.yaw)); // 고개가 앞에서 옆으로 돌아간 각. 옷에 gz(적이 보이는 쪽, 보는 각으로 잰 값)가 있으면 몸이 어디로 돌든 얼굴은 늘 그쪽을 본다
function heroRig(P, bob = 0) { // 자세에서 입체 관절 자리를 얻고 화면 자리로 옮긴다. 닿는 자리와 그림이 이것 하나를 쓴다. 화면 자리는 [오른쪽, 위, 크기, 깊이]
  const A = v => v * DEG, ak = (suit.arm[0] + suit.arm[1]) / 40, lk = (suit.leg[0] + suit.leg[1]) / 57, bk = [suit.sh[0] / 13, (suit.sh[1] - suit.hip[1]) / 35], pc = [P.x, suit.hip[1] - P.sit * lk, P.z], tilt = (v, k) => V3.rz(V3.rx(v, A(P.lean) * k), A(P.side) * k);
  const T = (x, y, z) => { const q = y - 62, t = Math.max(0, Math.min(1, q / 30)), k = .25 + .75 * t; return V3.add(pc, V3.add(tilt(V3.ry([x * bk[0], q * bk[1], z * bk[0]], A(mix(P.yaw, P.tw, t))), q < 0 ? .3 : k), [0, q > 20 ? bob : 0, 0])); }; // 몸통 안의 자리
  const sh0 = (sx, a) => { const r = Math.max(0, a[2] - 33) * (suit.dot ? 0 : .6), d = aim3(a[0], a[1]), up = suit.dot ? 0 : Math.max(0, d[1]) * 4, back = suit.dot && sx > 0 ? Math.max(0, 80 - (P.vw ?? EYE.yaw) - P.tw) * .66 : 0, w = [sx * 13 * bk[0], 0, 0]; let s = T(sx * 13, 97, 0); if (back) s = V3.add(V3.add(s, V3.ry(w, A(P.tw + back))), V3.ry(w, A(P.tw)), -1), s = V3.add(s, [0, back * .14, 0]); return V3.add(V3.add(s, d, r), [0, up, 0]); };
  /* 날개뼈와 빗장뼈. 사람은 팔을 30도쯤 넘겨 들면 날개뼈가 팔의 3분의 1쯤 따라 돌고(다 들면 50도), 어깨가 위로 올라가며 끝에서 뒤로 당겨진다(McClure 2001). 앞으로 길게 뻗으면 앞으로 밀려 나간다. 옮기는 길이는 뼈대에 맞춰 정했다 */
  const scap = (sx, s, e) => { if (!suit.dot) return s; const u = V3.n(V3.add(e, s, -1)), E = Math.acos(Math.max(-1, Math.min(1, -u[1]))) / DEG, f = V3.n(V3.ry([0, 0, 1], A(P.tw))), S3 = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }; return V3.add(V3.add(s, [0, 1, 0], 3.4 * S3((E - 35) / 100)), f, 2.6 * S3((V3.dot(u, f) - .6) / .4) - 2.6 * S3((E - 80) / 60) * Math.max(0, -V3.dot(u, f) + .5)); }; // 멀리 뻗으면 어깨가 따라 나간다
  const arm = (sx, a) => { const sk = 1 + (P.stw === (sx > 0 ? 'blade' : 'shield') ? .075 * (P.st || 0) : 0), s0 = sh0(sx, a), d = aim3(a[0], a[1]), hi = Math.max(sx > 0 ? P.eo || 0 : 0, Math.min(1, (a[1] - 20) / 60)) /* eo: 오른 팔꿈치를 옆으로 든다. 옆으로 긋는 칼이 눕는다 */, back = Math.cos(a[1] * DEG) < 0 ? 1 : 0, pole = V3.ry(Math.cos(a[1] * DEG) < 0 && a[1] < 0 ? [sx, .3, -.2] : [sx * mix(.55, 1, hi), mix(-1, -.15, hi), mix(-.75, .4, hi) + back * .3], A(P.tw) * .9), jt = s => bone2(s, V3.add(s, d, a[2] * ak * sk), suit.arm[0] * sk, suit.arm[1] * sk, pole, 1.15), s = scap(sx, s0, jt(s0)[0]); return [s, ...jt(s)]; };
  const out = f => f[2] > 12 ? 0 : Math.max(0, Math.min(1, (P.z * .65 - f[1] - 6) / 14)); // 뒷발은 발끝과 무릎을 바깥으로 연다
  const leg = (sx, f) => { const h = V3.add(pc, V3.ry([sx * suit.hip[0], 0, 0], A(P.yaw))), t = [P.x * .35 + f[0], (f[2] > 12 ? f[2] * lk : f[2]) + (suit.heel || 0), P.z * .35 + f[1] * lk]; const sk = 1 + (P.stw === (sx > 0 ? 'foot' : 'footL') ? .075 * (P.st || 0) : 0); return [h, ...bone2(h, V3.add(h, V3.add(t, h, -1), sk), suit.leg[0] * sk, suit.leg[1] * sk, V3.ry([sx * .32 + (sx > 0 ? 1 : -1) * out(f) * .9, .15, 1], A(P.yaw * .5)), 1.08)]; };
  const [sR, eR, hR] = arm(1, P.R), [sL, eL, hL] = arm(-1, P.L), lR = leg(1, P.FR), lL = leg(-1, P.FL), wri = wrist(sR, eR, hR, aim3(P.W[0], P.W[1])), dir = wri[0];
  const nrm = aim3(P.N[0], P.N[1]), su0 = V3.n(V3.x(nrm, V3.x([0, 1, 0], nrm))), ss0 = V3.x(su0, nrm), ro = P.N[2] * DEG, su = V3.add(su0.map(v => v * Math.cos(ro)), ss0, Math.sin(ro)), ss = V3.add(ss0.map(v => v * Math.cos(ro)), su0, -Math.sin(ro)), sc = V3.add(hL, nrm, 3.4);
  const nk = T(0, 101, 1), hu = V3.n(tilt([0, 1, 0], .1)), hf = V3.rx([0, 0, 1], A(P.hd)), H = (x, y, z) => { const hk = suit.head; x *= hk; y *= hk; z *= hk; const v = V3.ry(V3.rx([x, 0, z], A(P.hd)), A(gaze(P))); return V3.add(V3.add(V3.add(nk, hu, 11 * suit.head + y), v), [0, 0, 2.5]); }; // 고개는 늘 적을 본다. (0,0,0)이 머리 가운데
  const ya = ((P.vw ?? EYE.yaw) + (P.spin || 0)) * DEG, cp = Math.cos(EYE.pitch * DEG), sp = Math.sin(EYE.pitch * DEG), turn = v => V3.ry(v, ya), pr = v => { const [x, y, z] = turn(v), h = y - EYE.c, d = z * cp - h * sp, s = EYE.D / (EYE.D + (d < 0 ? -EYE.near * (1 - Math.exp(d / EYE.near)) : EYE.near * 2 * (1 - Math.exp(-d / EYE.near / 2)))); return [x * s, EYE.c + (h * cp + z * sp) * s, s, d]; }, see = n => { const q = turn(n); return -(q[2] * cp - q[1] * sp); }; // see > 0: 그 면이 우리 쪽을 본다
  return { bent: wri[1], oR: out(P.FR), oL: out(P.FL), T, H, pr, see, sR, eR, hR, sL, eL, hL, lR, lL, dir, nrm, su, ss, sc, nk, pc };
}
const hull = p => { p = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const f = L => { const o = []; for (const q of L) { while (o.length > 1) { const a = o[o.length - 2], b = o[o.length - 1]; if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) <= 0) o.pop(); else break; } o.push(q); } o.pop(); return o; }; return [...f(p), ...f([...p].reverse())]; };
let HBUF = null; // 큰 그림판 하나를 계속 쓴다
const FRONT = { head: 2, hip: 1, thigh_R: 1, thigh_L: 1, shin_R: 1, shin_L: 1, foot_R: 1, foot_L: 1 }, GEAR = { sword: 2, mace: 2, shield: 2, shield_in: 2, lamp: 4, cape: 3, collar: 3 }; // FRONT: 어느 각을 보나(없으면 가슴, 1 골반, 2 머리). GEAR: 그림판에 남기는 번호(없으면 1 몸)
const EDGE = [['', 1], ['@e1', .8], ['@e2', .64], ['@e3', .5]]; // 기운 칼 그림과 그 폭
const blade = (g, L) => { const w = Math.min(Math.max(.72, Math.min(1, .3 + Math.abs(g.grip[0]))), 1 - .5 * Math.abs(g.ro)); let k = EDGE[0]; for (const q of EDGE) if (L['sword' + q[0]] && Math.abs(q[1] - w) < Math.abs(k[1] - w)) k = q; return [L['sword' + k[0]], w / k[1] * (k[0] && g.ro < 0 ? -1 : 1)]; }; // 지금 폭에 가장 가까운 그림을 골라 조금만 늘이거나 줄인다. 폭은 부드럽게 변하고 길이는 그대로다
const TURN = { torso: 0, hip: 1, head: 2, face: 2, collar: 0, cape: 0, mantle: 0, ponytail: 2, sash: 1, thigh_R: 1, thigh_L: 1, shin_R: 1, shin_L: 1, foot_R: 1, foot_L: 1 }; // 한 바퀴 돌 때 왼쪽을 보면 좌우로 뒤집는 그림. 숫자는 어느 각을 보나
const headAt = (L, a, m) => L['head@' + (a < 20 ? 0 : a < 60 ? 40 : a >= 165 ? 180 : a >= 130 ? 150 : 'x')] || (a < 88 || suit.none && suit.none.includes('collar') && !m ? L['head@78'] || L.head : L['head@112'] || L['head@110']) || L.head; // 돌 때 머리 그림: 뒤통수, 뒤 대각선, 옆, 앞 대각선, 앞
const wearH = (g, name, view, A, B, K, code) => { if (g.ang) { const L = SKIN[suitId], tn = g.spin && name in TURN, a0 = g.ang[tn ? TURN[name] : FRONT[name] || 0] + (FRONT[name] === 1 && g.up > 12 ? suit.up || 0 : 0), fl = tn && a0 > 180 && a0 < 360, a = fl ? 360 - a0 : a0; let s = tn && name === 'head' ? headAt(L, a, fl) : name === 'shield_in' && g.flat >= .66 && L.shield_wide || a >= 88 && a < 272 && L[name + '@110'] || L[name]; if (!s) return name === 'face' && L.head || suit.none && suit.none.includes(name) ? 0 : code(); let wx = fl ? -1 : 1; if (name === 'sword') [s, wx] = blade(g, L); const k = fl ? { ...g.lk, cp: -(g.lk.cp || 0) } : g.lk, wood = name === 'armU_R' || name === 'armL_R' ? k.arm === 2 : 0; if (k.arm === 2 && !k.pArm && wood) return name === 'armU_R' && stampH(g, s, A, B, K, { id: 1, cut: .72 }); return stampH(g, s, A, B, K, { id: GEAR[name] || 1, wx, lut: wood ? suit.woodT : k.hot > 1 && (name === 'sword' || name === 'mace') ? suit.hotT : 0, bend: name === 'cape' ? [2.6 + Math.abs(k.cp || 0) * .35, (k.T || 0) * .075, -(k.cp || 0) * 1.1] : (t => t ? [(1.6 + Math.abs(k.cp || 0) * .3) * t, (k.T || 0) * .075 + t * 3, -(k.cp || 0) * t] : 0)(suit.flow && suit.flow[name]) }); }
  const L = SKIN[suitId], s = L && ((view >= 85 && L[name + '@110']) || L[name]); s ? stamp(g, s, A, B, K, 'body') : code(); };
/* 어깨 갑옷(견갑). 판 세 장이 어깨 관절을 가운데 두고 차례로 돈다. 맨 위 판은 날개뼈에 얹혀 팔의 3분의 1쯤만 따라가고, 아래 판일수록 위팔에 묶여 더 따라간다. 판이 벌어지는 쪽에는 밑에 숨어 있던 판이 나온다
   PADCUT: 그림마다 [첫째와 둘째 판을 가르는 선의 높이, 기울기, 둘째와 셋째 판의 선 높이, 기울기]. 없으면 한 장으로 돈다 */
const PADCUT = { hero: { 'pad_R': [27, -.38, 32.6, -.27], 'pad_R@110': [17.4, .3, 26.6, .18], 'pad_L': [24.8, -.45, 32.5, -.39], 'pad_L@110': [14.2, .39, 22.2, .27] } }, PADS = [.6, .71, .82], PAD0 = 16 * DEG;
const padCut = (s, q) => s.cut3 ??= [0, 1, 2].map(n => { const px = new Uint8Array(s.w * s.h), y0 = x => n ? q[n * 2 - 2] + q[n * 2 - 1] * x : -9, y1 = x => n < 2 ? q[n * 2] + q[n * 2 + 1] * x : 99; for (let x = 0; x < s.w; x++) { let top = -1; for (let y = 0; y < s.h; y++) if (y >= y0(x) && y < y1(x) && s.px[y * s.w + x]) { px[y * s.w + x] = s.px[y * s.w + x]; if (top < 0) top = y; } if (n && top > 0) for (let y = top - 1; y >= Math.max(0, top - 9); y--) if (s.px[y * s.w + x]) px[y * s.w + x] = s.px[top * s.w + x]; } return { ...s, px, cut3: 0 }; });
function padH(g, n, o, a, b, p, q, fold) { // o 갑옷 가운데, a b 갑옷 축, p 어깨 관절, q 팔꿈치(모두 화면 자리), fold 팔을 어깨 위로 든 정도(아래 판이 맨 위 판 밑으로 접혀 들어간다)
  const L = SKIN[suitId], nm = 'pad_' + n, sg = n === 'R' ? 1 : -1, k = (suit.arm[0] * p[2]) || 1, W = .22, vx = (q[0] - p[0]) / k + W * Math.sin(PAD0), vy = (q[1] - p[1]) / k + W * Math.cos(PAD0), rel = Math.atan2(vx, vy) - PAD0, al = Math.atan2(Math.sin(rel), Math.cos(rel)) * Math.min(1, Math.hypot(vx, vy) / .45), rot = (v, t) => { const C = Math.cos(-t), D = Math.sin(-t); return [p[0] + (v[0] - p[0]) * C - (v[1] - p[1]) * D, p[1] + (v[0] - p[0]) * D + (v[1] - p[1]) * C, v[2]]; }, an = g.ang[0], key = an >= 88 && an < 272 && L[nm + '@110'] ? nm + '@110' : nm, s = L[key], cut = PADCUT[suitId] && PADCUT[suitId][key];
  if (!s || suit.none && suit.none.includes(nm)) return; if (typeof window !== 'undefined' && window.PADLOG && sg > 0) window.PADLOG = [al, ...PADS.map((v, i) => al * mix(v, .32 + .03 * i, fold))];
  if (!cut) return stampH(g, s, rot(a, al * .6), rot(b, al * .6), o[2], { id: 1 }); const C = padCut(s, cut); for (const i of [2, 1, 0]) { const t = al * mix(PADS[i], .32 + .03 * i, fold), A = rot(a, t), B = rot(b, t), l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, m = fold * i * 2.9 * o[2], x = (A[0] - B[0]) / l * m, y = (A[1] - B[1]) / l * m; stampH(g, C[i], [A[0] + x, A[1] + y], [B[0] + x, B[1] + y], o[2], { id: 1 }); }
}
function drawHero(P, bob, look, K = 1) { // K: 화면에 그리는 배율. 내 캐릭터가 앞에 있으면 크다. 도트 옷은 늘 제 도트 크기(suit.dot)로 그리고 화면에 옮길 때 맞춘다(g.k: 그린 배율)
  const dots = suit.dot && SKIN[suitId]; if (dots) K = suit.dot;
  const w = 640, h = 660, g = HBUF ??= new Spr(w, h); if (g.box) for (let y = g.box[1]; y <= g.box[3]; y++) { g.c.fill(0, y * w + g.box[0], y * w + g.box[2] + 1); g.p.fill(0, y * w + g.box[0], y * w + g.box[2] + 1); } g.box = [w, h, 0, 0]; g.k = K; g.spin = dots && P.spin ? 1 : 0; if (g.spin) look = { ...look, cp: Math.cos(((P.vw ?? EYE.yaw) + P.tw + P.spin + 30) * DEG) * 17 * P.sv }; /* 돌 때 천은 도는 반대쪽으로 끌린다 */ { const v = (P.vw ?? EYE.yaw) + (P.spin || 0), n = a => (a % 360 + 360) % 360; g.ang = dots ? [n(v + P.tw), n(v + P.yaw), n(v + gaze(P))] : 0; g.lk = look; }
  const fx = 260, by = 530, /* 발 자리. 위로는 무기를 끝까지 치켜들어도 남게 */ J = heroRig(P, bob), S = v => { const q = J.pr(v); return [fx + q[0] * K, by - q[1] * K, q[2] * K, q[3]]; }, at = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)], L = RAMP.fur, I = RAMP.iron, D = RAMP.dark, wp = look.wp || 'sword', Q = [];
  const od0 = g.ang && g.ang[0] >= 88 && g.ang[0] < 272 && suit.order110 || suit.order, od = g.spin && !(g.ang[1] > 30 && g.ang[1] < 166) ? { ...od0, lamp: 6 } : od0, /* 돌 때 등불은 오른쪽 골반에 달린 자리대로 몸 뒤로 숨는다 */ view = P.vw ?? EYE.yaw, add = (d, f, n) => Q.push([d + (od[n] || 0), f]), lim = (a, b, r1, r2, ramp) => { a = S(a); b = S(b); g.limb(a, b, r1 * a[2], r2 * b[2], ramp); }, skin = (n, a, b, code) => { const s = S(a), e = S(b); wearH(g, n, view, s, e, (s[2] + e[2]) / 2, code); }, dep = v => J.pr(v)[3], bar = (n, a, b, bias, code) => add((dep(a) + dep(b)) / 2 + bias, () => skin(n, a, b, code), n), band = (a, b, t, r, c) => { const s = S(a), e = S(b), m = at(s, e, t), l = Math.hypot(e[0] - s[0], e[1] - s[1]) || 1, nx = -(e[1] - s[1]) / l * r * m[2], ny = (e[0] - s[0]) / l * r * m[2]; if (l > 6) g.line([m[0] - nx, m[1] - ny], [m[0] + nx, m[1] + ny], c); };
  const bar0 = (n, a, b, d, code) => add(d, () => g.ang ? skin(n, a, b, code) : code(), n); // 옷에만 그림 자리가 있는 부위
  g.ro = P.ro || 0; g.up = P.FR[2] - P.FL[2];
  const fist = (S, L, n, q, d, e, lut) => { // 자루를 감싼 주먹. 자루(d)를 따라 돌고, 손목은 장갑 색으로 팔뚝 끝까지 잇는다
    const s = g.ro > .5 && L[n + '@roll'] || L[n] || L[n.split('@')[0]]; if (!s) return; const c = S(q), t = S(V3.add(q, d, 8)), w = S(at3(e, q, .74)); let ux = t[0] - c[0], uy = t[1] - c[1]; const l = Math.hypot(ux, uy) || 1, h = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) / 2 * c[2] / s.k; ux /= l; uy /= l;
    g.limb(w, at(w, c, .6), 3.5 * c[2] * (suit.wrist || 1), 3.7 * c[2] * (suit.wrist || 1), lut ? suit.woodR : suit.gloveR); stampH(g, s, [c[0] - ux * h, c[1] - uy * h], [c[0] + ux * h, c[1] + uy * h], c[2], { id: 1, lut }); }, at3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
  // 다리
  for (const [n, G] of [['L', J.lL], ['R', J.lR]]) { const [a, b, c] = G, toe = V3.add(c, V3.ry([n === 'R' ? 3 + J.oR * 7 : -3 - J.oL * 7, -2.4, 11 - J['o' + n] * 3.5], P.yaw * .6 * DEG)), cut = n === 'R' && look.leg === 2; if (cut) { bar('thigh_R', a, b, 0, () => lim(a, b, 7, 5.2, L)); add(dep(b) - 3, () => { const q = S(b); look.pLeg ? (lim(b, c, g.ang ? 3 : 2.2, 2, g.ang ? suit.woodR : [E2, E3, E4]), g.ang && lim(V3.add(b, [0, 3, 0]), b, 4.6, 3.6, suit.woodR)) : g.stump(q[0], q[1]); }); continue; }
    bar('thigh_' + n, a, b, 2, () => { lim(a, b, 7.8, 5.6, L); lim(at(a, b, .3), at(a, b, .74), 6.6, 5.4, I); }); bar('shin_' + n, b, c, 0, () => { lim(b, c, 5.2, 3.6, I); lim(b, b, 5, 5, I); band(b, c, .55, 3.6, A4); }); bar('foot_' + n, c, toe, 1, () => lim(V3.add(c, [0, -1.4, 0]), toe, 3.8, 2.7, D)); }
  // 골반과 가슴
  const ring = (y, a, b) => [0, 1, 2, 3, 4, 5, 6, 7].map(i => J.T(a * Math.cos(i * .785), y, b * Math.sin(i * .785))), td = dep(J.T(0, 82, 0));
  bar0('hip', J.T(0, 68, 0), J.T(0, 51, 0), dep(J.T(0, 60, 0)) + 1, () => { g.poly(hull([...ring(67, 9.6, 7.2), ...ring(58, 11, 8)].map(S)), D); g.poly(hull([...ring(60, 11.4, 8.4), ...ring(51, 12.4, 9)].map(S)), I); g.poly(hull([...ring(68.5, 10, 7.6), ...ring(64.5, 10.4, 7.8)].map(S)), RAMP.hide); });
  bar('torso', J.T(0, 101, 0), J.T(0, 64, 0), 0, () => { g.poly(hull([...ring(100, 8, 5), ...ring(96, 13, 7), ...ring(88, 13.6, 8.8), ...ring(78, 11.4, 7.8), ...ring(68, 9.6, 7)].map(S)), I); const b = (x, y) => S(J.T(x, y, -8.6)); if (J.see(V3.add(J.T(0, 85, -1), J.T(0, 85, 0), -1)) > .1) { g.line(b(0, 99), b(0, 70), A4); g.line(b(-9, 91), b(-2, 83), A5); g.line(b(9, 91), b(2, 83), A5); g.line(b(-10, 76), b(10, 76), A5); } });
  // 망토: 목 뒤에서 내려와 엉덩이 위까지. 아래는 무게로 처진다
  { const top = J.T(0, 99, -7), bk = V3.n(V3.add(J.T(0, 85, -1), J.T(0, 85, 0), -1)), rt = V3.n(V3.add(J.T(1, 95, 0), J.T(0, 95, 0), -1)), sw = Math.sin((look.T || 0) * .045) * 1.3, cp = (look.cp || 0) * .8, C = (x, y, z) => V3.add(V3.add([top[0], top[1] - y, top[2]], rt, x), bk, z + Math.abs(cp) * y * .012), pt = (x, y, z) => { const q = S(C(x, y, z)); return [q[0] + (cp + sw) * y / 44 * K, q[1] - Math.abs(cp) * y * .012 * K]; }, see = J.see(bk);
    add(dep(C(0, 20, 5)) + (od.cape || 0) + (see > 0 ? -3 : 14), () => wearH(g, 'cape', view, pt(0, 0, 0), pt(0, 44, 7), K, () => { if (see < .4) { g.poly(hull([-1, 1].flatMap(s => [pt(s * 8, 0, 0), pt(s * 10, 18, 2), pt(s * 11, 40, 3), pt(s * 10, 18, 7), pt(s * 9, 34, 13), pt(s * 6, 46, 17)])), look.cape); g.line(pt(0, 8, 2), pt(0, 42, 10), look.cape[0]); return; } // 옆에서 보면 등 뒤로 나부낀다
      g.poly([pt(-9, 0, 0), pt(9, 0, 0), pt(11, 18, 4), pt(12.5, 42, 7), pt(7, 47, 8), pt(2, 43, 8), pt(-4, 48, 8), pt(-9, 43, 8), pt(-12, 46, 7), pt(-10.5, 18, 4)], look.cape); for (const x of [-6, -1, 5]) g.line(pt(x * .8, 7, 2), pt(x * 1.15, 41, 8), x > 0 ? look.cape[0] : look.cape[look.cape.length - 1]); }));
    bar0('collar', J.T(0, 101, -1), J.T(0, 91, -1), dep(J.T(0, 99, -6)) - 6, () => { if (see > .3) { g.poly([pt(-13, 0, 1), pt(-8, -3.2, 0), pt(0, -4, 1), pt(8, -3.2, 0), pt(13, 0, 1), pt(11.5, 3.4, 3), pt(5, 4.6, 3.4), pt(-5, 4.6, 3.4), pt(-11.5, 3.4, 3)], look.cape); g.line(pt(-11, 3.2, 3.2), pt(11, 3.2, 3.2), look.cape[0]); } }); } // 두 어깨에 걸친 깃
  // 머리: 투구. 적을 보므로 뒤통수와 오른쪽 뺨이 보인다
  { const T3 = (...L) => L.map(v => S(J.H(...v))), back = J.see(J.H(0, 0, 1).map((v, i) => v - J.H(0, 0, 0)[i])) < 0, hz = (dep(J.H(0, 9, 0)) + dep(J.H(0, -7, 0))) / 2 - 4;
    // 얼굴: 방독면. 이 묶음만 바꾸면 다른 얼굴이 된다. 뒤에서 보면 투구 너머로 옆얼굴이 나오고, 앞에서 보면 투구 위에 얹힌다
    add(hz + (od.face || 0) + (back ? 1 : -1), () => skin('face', J.H(0, 2, 6), J.H(0, -7, 6), () => { g.poly(hull(T3([-5.6, 2, 4.8], [5.6, 2, 4.8], [0, 2, 7.8], [6.4, 1, .5], [-6.4, 1, .5], [5.4, -6.4, 1], [-5.4, -6.4, 1], [4, -7.4, 5], [-4, -7.4, 5], [0, -7, 7])), RAMP.hide); lim(J.H(0, -4.4, 6.5), J.H(0, -6.2, 12), 2.9, 2.7, RAMP.iron); lim(J.H(0, -6, 11.4), J.H(0, -6.5, 13), 3.3, 3.2, D);
      for (const s of [-1, 1]) { const n = V3.n(V3.add(J.H(s * 4.6, 0, 6.8), J.H(0, 0, 0), -1)), v = J.see(n); if (v < -.5) continue; const c = S(J.H(s * 4.3, -.9, 6.1)), k = c[2], w = Math.max(.34, Math.min(1, v + .62)); g.ell(c[0], c[1], 3.3 * w * k, 3.3 * k, [A5, A6, A7, A8]); g.ell(c[0], c[1], 2.2 * w * k, 2.2 * k, [V1, V1, V2]); if (w * k > .8) g.spot(c[0] - w * k * .6, c[1] - k * .8, [[0, 0, A9]]); } }));
    add(hz + (od.head || 0), () => skin('head', J.H(0, 9, 0), J.H(0, -7, 0), () => { const c = S(J.H(0, 0, 0)), k = c[2]; lim(J.nk, J.H(0, -5, -1), 4.4, 4.6, D); g.poly(hull(T3([-8.4, -8.6, -7], [8.4, -8.6, -7], [8, -4, -5], [-8, -4, -5], [-8.2, -8.2, 1], [8.2, -8.2, 1])), [A4, A5, A6, A7]);
      g.poly(hull(T3([-7, 2, -1], [7, 2, -1], [-6.6, -6, -1.5], [6.6, -6, -1.5], [0, -6, -7.4], [0, 2, -7.8], [5.2, 2, -5.6], [-5.2, 2, -5.6], [5, -6, -5.2], [-5, -6, -5.2])), I); // 목 가리개와 뺨
      g.poly(hull(T3([0, 9.2, 0], [-5, 7.4, 0], [5, 7.4, 0], [0, 7.6, 5], [0, 7.6, -5.4], [-7.2, 2.4, 0], [7.2, 2.4, 0], [0, 2.4, 8.8], [0, 1, -7.9], [5.4, 2.4, 6], [5.3, 1, -5.7], [-5.3, 1, -5.7], [-5.4, 2.4, 6], [7.2, 1, -1], [-7.2, 1, -1])), I);
      const ln = (L, col, dx = 0) => { for (let i = 1; i < L.length; i++) { const n = V3.n(V3.add(J.H(L[i][0], 0, L[i][2]), J.H(0, 0, 0), -1)); if (J.see(n) < -.12 && L[i][1] < 8) continue; const a = S(J.H(...L[i - 1])), b = S(J.H(...L[i])); g.line([a[0] + dx, a[1]], [b[0] + dx, b[1]], col); } }, arc = (a0, a1, y, r = 7.9) => Array.from({ length: 9 }, (_, i) => { const a = mix(a0, a1, i / 8) * DEG; return [Math.sin(a) * r, y, Math.cos(a) * r]; });
      const rg = [[0, 7.6, 5], [0, 8.8, 1], [0, 7.6, -4.4], [0, 4.4, -7.4], [0, 0, -8], [0, -6, -7.6]]; ln(rg, A8); ln(rg, A5, 1); ln(arc(0, 360, 2.2), A4); if (look.head) g.crack(c[0] - 3 * k, c[1] + 1 * k, undefined, 2); })); if (g.ang && look.head) add(hz + (od.head || 0) - .1, () => { const c = S(J.H(-1, -3, 1)); g.crack(c[0], c[1], undefined, 3); }); } // 다친 머리의 금
  // 방패 팔
  { const { sL: s, eL: e, hL: q } = J, N = J.see(J.nrm) > 0, sd = dep(J.sc), fd = (dep(e) + dep(q)) / 2; if (!g.ang || g.ang[0] >= 74) bar('armU_L', s, e, 1, () => { lim(s, e, 4.9, 4, L); lim(at(s, e, .45), at(s, e, .72), 4.7, 4.3, I); }); bar('armL_L', e, q, 0, () => { lim(e, q, 4.4, 3.3, I); lim(e, e, 4, 4, I); band(e, q, .6, 3, A4); lim(q, at(e, q, 1.08), 3.6, 3.4, D); });
    if (g.ang) { const p = v => J.pr(v), a = p(V3.add(J.sc, J.ss, 14.4)), b = p(V3.add(J.sc, J.ss, -14.4)), t = p(V3.add(J.sc, J.su, 21.5)), d = p(V3.add(J.sc, J.su, -24)), lx = t[0] - d[0], ly = t[1] - d[1]; g.flat = Math.abs((a[0] - b[0]) * ly - (a[1] - b[1]) * lx) / (Math.hypot(lx, ly) || 1) / 28.8; } // 방패가 얼마나 활짝 보이나
    const R = (x, y, z = 0) => S(V3.add(V3.add(V3.add(J.sc, J.ss, x), J.su, y), J.nrm, z)), O = [[-14, 17], [-7, 20.5], [0, 21.5], [7, 20.5], [14, 17], [14.4, 4], [12, -8], [7, -17], [0, -24], [-7, -17], [-12, -8], [-14.4, 4]], curve = x => -(x * x) / 46; // 살짝 휜 방패
    add((od.shield || 0) + (N ? Math.min(sd, fd) - 5 : Math.max(sd, fd) + 3), () => wearH(g, N ? 'shield' : 'shield_in', view, R(0, 21.5), R(0, -24), S(J.sc)[2], () => { const o = (k, z) => O.map(([x, y]) => R(x * k, y * k, z + curve(x * k)));
      if (N) { g.poly(hull([...o(1, 0), ...o(1, 1.6)]), I); g.poly(o(.8, 2), [A4, A5, A6, A7]); g.line(R(0, 17, 2.4), R(0, -19, 2.4), A4); g.line(R(-11, 4, .4), R(11, 4, .4), A4); const m = R(0, 4, 2.6), k = m[2] * .8; for (const [x, y] of [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2], [0, 4], [0, -4], [4, 0], [-4, 0]]) { const p = R(x, 4 + y, 2.6); g.limb(p, p, .8 * k, .8 * k, [look.mark, look.mark]); } }
      else { g.poly(hull([...o(1, 0), ...o(1, 1.8)]), I); g.poly(o(.84, -.6), [E1, E1, E2, E2]); for (const x of [-6, 0, 6]) g.line(R(x, 15.5 - Math.abs(x) * .2, -.8), R(x, -17 + Math.abs(x) * 1.1, -.8), A2); g.line(R(-11.6, 9, -.6), R(11.6, 9, -.6), A6); g.line(R(-10.4, -6, -.6), R(10.4, -6, -.6), A6); for (const [x, y] of [[-11, 9], [11, 9], [-9.6, -6], [9.6, -6]]) { const p = R(x, y, -1); g.spot(p[0], p[1], [[0, 0, A8]]); } } })); }
  if (g.ang) { const { eL: e, hL: q, su, sc } = J, u = su[1] < 0 ? su.map(v => -v) : su, f = V3.n(V3.add(q, e, -1)), v = J.see(V3.n(V3.x(f, u))), d = (dep(e) + dep(q)) / 2 + (od.armL_L || 0), k = suit.strapR; // 두 가죽 띠를 잇는 손잡이를 쥔다
    if (J.see(J.nrm) <= 0) add(d + .6, () => { const a = V3.add(sc, u, 7.5), b = V3.add(sc, u, -7.5), m = V3.add(q, u, 4.5), n = V3.add(q, u, -4.5); lim(a, m, 1.1, 1.2, k); lim(n, b, 1.2, 1.1, k); lim(m, n, 1.2, 1.2, k); });
    add(d + .3, () => fist(S, SKIN[suitId], v > .2 ? 'hand_L@back' : 'hand_L', q, u, e, 0)); }
  // 무기 팔
  { const { sR: s, eR: e, hR: q } = J, gone = look.arm === 2 && !look.pArm, fk = look.arm === 2, F = fk ? [E1, E2, E3, E4] : L; if (gone) { const m = at(s, e, .7); add(dep(m) + (g.ang ? od.armU_R || 0 : 0), () => { if (g.ang) skin('armU_R', s, e); else lim(s, m, 4.8, 4.2, L); const c = S(m); g.stump(c[0], c[1]); }); } else {
    const A = n => V3.add(q, J.dir, n), tip = A(suit.wp[wp]), wd = dep(A(suit.wp[wp] * .3)) + (od.weapon || 0) + (dep(tip) > dep(q) ? 2 : -3); /* 손은 늘 자루 앞에 온다 */ bar('armU_R', s, e, -1, () => { lim(s, e, 4.9, 4, F); if (!fk) lim(at(s, e, .45), at(s, e, .72), 4.7, 4.3, I); }); bar('armL_R', e, q, g.ang ? Math.min(-1.5, wd - .5 - (dep(e) + dep(q)) / 2 - (od.armL_R || 0)) : -1.5, () => { lim(e, q, 4.4, 3.3, fk ? F : I); lim(e, e, 4, 4, fk ? [E2, E3, E4] : I); band(e, q, .6, 3, A3); lim(q, at(e, q, 1.08), 3.8, 3.5, fk ? [E3, E4, E5] : D); });
    if (g.ang) { const f = V3.n(V3.add(q, e, -1)), n = V3.x(J.dir, f), v = J.see(V3.n(n)), a = Math.acos(Math.max(-1, Math.min(1, V3.dot(J.dir, f)))) / DEG; g.grip = [v, a]; // 손등이 우리 쪽이면 +. 칼날의 넓은 면도 손등과 같은 쪽을 본다
      add(wd - .3, () => fist(S, SKIN[suitId], v < -.2 ? 'hand_R@palm' : a < 35 ? 'hand_R@in' : 'hand_R', q, J.dir, e, fk ? suit.woodT : 0)); }
    add(wd, () => skin(wp, q, tip, () => { const a = S(q), b = S(tip), vx = b[0] - a[0], vy = b[1] - a[1], l = Math.hypot(vx, vy) || 1, z = 6.8 * a[2], hot = look.hot || 0, ST = hot > 1 ? [E3, E4, E5, A9] : RAMP.steel, c = S(A(4.5)); // 칼날은 손에서 멀수록 가늘다
      if (wp === 'mace') { lim(A(-8), A(32), 1.7, 1.6, RAMP.hide); const m = S(A(38)), k = m[2]; for (let i = 0; i < 8; i++) g.limb(m, [m[0] + Math.cos(i * .785) * 9 * k, m[1] + Math.sin(i * .785) * 9 * k], 1.7 * k, .5, ST); g.limb(m, m, 6.2 * k, 6.2 * k, I); g.spot(m[0], m[1], [[0, 0, E5], [1, 0, E4], [0, 1, E4], [-1, 0, E3], [0, -1, E3], [1, 1, E3]]); return; }
      lim(A(-9), A(5), 1.7, 1.5, RAMP.hide); lim(A(-10), A(-10), 2.3, 2.3, I); const W0 = 3 * c[2], W1 = 2.3 * b[2], nx = -vy / l, ny = vx / l, t = S(A(suit.wp[wp] * .86)); if (l > 7 * a[2]) { g.poly([[c[0] + nx * W0, c[1] + ny * W0], [t[0] + nx * W1, t[1] + ny * W1], b, [t[0] - nx * W1, t[1] - ny * W1], [c[0] - nx * W0, c[1] - ny * W0]], ST); const m = S(A(suit.wp[wp] * .74)); g.line(c, m, hot ? E4 : A6); if (hot) g.line([c[0], c[1] + 1], [m[0], m[1] + 1], E3); } else g.limb(c, b, W0, W1, ST);
      g.limb([c[0] - nx * z, c[1] - ny * z], [c[0] + nx * z, c[1] + ny * z], 1.5 * a[2], 1.5 * a[2], I); })); } }
  // 어깨 갑옷
  for (const [n, s, x] of [['L', J.sL, -1], ['R', J.sR, 1]]) { if (x < 0 && g.ang && g.ang[0] < 74) continue; /* 등이 보이면 왼 어깨는 망토 밑이다 */ const o = V3.add(s, V3.add(J.T(x * 17, 99, 0), J.T(x * 13, 97, 0), -1), .7), lo = V3.add(o, [x * 2, -8, 0]); const el = x > 0 ? J.eR : J.eL; if (g.ang) { const u0 = J.T(x * 3, 96, 0), u1 = V3.add(s, [0, -1, 0]), lo2 = J.T(x * 8, 82, 0); if (!(suit.none && suit.none.includes('cape'))) add((dep(J.T(0, 101, 0)) + dep(J.T(0, 64, 0))) / 2 + .5, () => { lim(u1, lo2, 5.4, 6, suit.trapR); lim(u0, u1, 5.4, 5.8, suit.trapR); }); } /* 목에서 어깨까지 이어 주는 살. 어깨가 앞으로 나가도 몸통과 떨어져 보이지 않는다 */
    add(dep(o) + (od['pad_' + n] || 0) - (dep(o) < td ? 7 : 1), () => { if (g.ang) { padH(g, n, S(o), S(V3.add(o, [0, 6, 0])), S(lo), S(s), S(el), Math.max(0, Math.min(1, (Math.asin((el[1] - s[1]) / Math.hypot(...V3.add(el, s, -1))) / DEG - 10) / 34))); return; } skin('pad_' + n, V3.add(o, [0, 6, 0]), lo, () => { const m = x > 0 ? .88 : .76; lim(V3.add(o, [x * 1.4, -3.4, 0]), V3.add(o, [x * 1.6, -3.8, 0]), 5.7 * m, 5.7 * m, [A3, A4, A5, A6]); lim(o, V3.add(o, [x * .6, 0, 0]), 6.6 * m, 6.4 * m, I); }); }); }
  // 허리 등불
  { const l = J.T(...(g.ang && suit.lamp || [-11.5, 60, -4])); if (g.ang) { const q = S(l); g.lamp = [q[0], q[1] + 7 * q[2]]; } bar0('lamp', l, V3.add(l, [0, -11, 0]), dep(l) - 6, () => { const q = S(l), k = q[2]; g.line(q, [q[0], q[1] + 3 * k], A7); g.ell(q[0], q[1] + 7 * k, 3 * k, 3.6 * k, [E2, E3, E4, E5]); g.lamp = [q[0], q[1] + 7 * k]; }); }
  // 따라 흔들리는 조각(머리카락, 치마, 리본). 그림을 넣은 옷에만 있다
  for (const t of suit.trail) { if (!SKIN[suitId] || !(SKIN[suitId][t.name] || SKIN[suitId][t.name + '@110'])) continue; const a = t.at === 'head' ? J.H(...t.p) : J.T(...t.p), sw = ((look.cp || 0) * 1.2 + Math.sin((look.T || 0) * .045 + t.p[0]) * 1.5) * (t.sway ?? 1), b = V3.add(a, [0, -t.len, 0]); if (g.spin && P.sv > .01) { /* 원심력: 매달린 끝이 바깥으로 들리고, 도는 반대쪽으로 뒤처진다 */ const c0 = t.at === 'head' ? J.H(0, t.p[1], 0) : J.T(0, t.p[1], 0), r = V3.n(V3.add([a[0], 0, a[2]], [c0[0], 0, c0[2]], -1)), q = V3.ry(r, 38 * P.sv * DEG), up = 62 * P.sv * DEG * (t.at === 'head' ? 1 : .6); b.splice(0, 3, ...V3.add(V3.add(a, q, Math.sin(up) * t.len), [0, -1, 0], Math.cos(up) * t.len)); } add(dep(a) + (t.d || 0) * (g.spin ? .3 : 1), () => { const s = S(a), e = S(b); if (!g.spin) e[0] += sw * t.len / 30 * K; wearH(g, t.name, view, s, e, s[2], () => { }); }, t.name); }
  Q.sort((a, b) => b[0] - a[0]).forEach(q => q[1]()); if (g.ang) lightH(g, K, suit.none && suit.none.includes('lamp') || g.spin && !(g.ang[1] > 30 && g.ang[1] < 230) ? 0 : g.lamp, look.T || 0); g.foot = [fx, by]; const m = S(J.T(0, 86, 0)); g.mid = [m[0], m[1]]; return g;
}
const HTOP = [0, 0], heroTop = () => { const J = heroRig(PP.idle), t = J.pr(J.H(0, 9, 0)), c = J.pr(J.H(0, 0, 0)); HTOP[0] = c[0]; HTOP[1] = t[1] - (suit.top || 0); }; heroTop(); // 서 있을 때 머리 가운데의 가로 자리와 정수리 높이
const useSuit = id => { suitId = SUIT[id] ? id : 'hero'; suit = SUIT[suitId]; PP.idle = pose(suit.idle || {}); heroTop(); }; // 옷 바꾸기. 바꾼 뒤 전투 화면을 다시 놓으면(layout) 새 키에 맞는다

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
  if (s.box) { // 큰 그림판은 그림이 있는 자리만 옮긴다
    const c = o.to, x = c.getContext('2d'); if (c.width !== s.w || c.height !== s.h) { c.width = s.w; c.height = s.h; c.pb = null; } if (c.pb) x.clearRect(...c.pb); const [x0, y0, x1, y1] = s.box; c.pb = null; if (x1 < x0) return c; c.pb = [x0, y0, x1 - x0 + 1, y1 - y0 + 1]; const im = s.im ??= new ImageData(s.w, s.h), d = s.d32 ??= new Uint32Array(im.data.buffer);
    for (let y = y0; y <= y1; y++) for (let i = y * s.w + x0, e = y * s.w + x1; i <= e; i++) { const v = s.c[i]; d[i] = v ? R32[o.flash ? v === A1 || s.ang && suit.dark.has(v) ? A8 : A9 : v] : 0; } x.putImageData(im, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1); return c;
  }
  const im = new ImageData(s.w, s.h), d = im.data;
  for (let i = 0; i < s.c.length; i++) { let c = s.c[i]; if (!c) continue; if (o.flash) c = c === A1 ? A8 : A9; else if (o.glow && s.p[i] === PART_ID[o.glow]) c = c === A1 ? E4 : Math.min(c <= 9 ? c + 1 : c, c <= 9 ? 9 : 20); if (o.fade && ((i * 7919) % 97) / 97 < o.fade) continue; const q = RGB[c]; d[i * 4] = q[0]; d[i * 4 + 1] = q[1]; d[i * 4 + 2] = q[2]; d[i * 4 + 3] = 255; }
  const c = o.to || document.createElement('canvas'); c.width = s.w; c.height = s.h; c.getContext('2d').putImageData(im, 0, 0); return c;
}

/* ---------- 작은 기호 24x24 ---------- 스킬·소모품·유물. 나중에 도트 이미지로 바꿀 때는 GLYPH의 같은 이름만 바꾸면 된다
   스킬은 갈래마다 윤곽이 다르다: 공격은 날과 자루, 수비는 방패 꼴, 방해는 밖으로 뻗는 선, 정비는 둥근 꼴. 색을 못 알아봐도 갈린다 */
const shieldG = (g, c = [V1, V1, V2]) => g.poly([[4, 3], [20, 3], [20, 12], [12, 21], [4, 12]], c), flaskG = (g, c) => { g.limb([12, 4], [12, 9], 2.2, 2.2, RAMP.bone); g.ell(12, 15, 7, 6.6, c); g.limb([9, 3], [15, 3], 1.2, 1.2, RAMP.hide); g.put(9, 12, A9); g.put(9, 13, A9); }, crossG = (g, x, y, c) => { g.limb([x, y - 4], [x, y + 4], 1.3, 1.3, c); g.limb([x - 4, y], [x + 4, y], 1.3, 1.3, c); }, raysG = (g, L) => L.forEach(([a, b, c, d]) => { g.line([a, b], [c, d], E4); g.line([a, b + 1], [c, d + 1], E3); });
const GLYPH = {
  // 공격
  strike(g) { g.limb([1, 13], [7, 13], 2, 2.6, RAMP.hide); g.poly([[8, 5], [12, 3], [15, 4], [15, 14], [12, 22], [8, 16]], RAMP.iron); g.line([11, 5], [11, 18], A2); for (const [y, l] of [[8, 3], [13, 5], [18, 3]]) g.line([18, y], [18 + l, y], E4); },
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
  shove(g) { const L = [[2, 20], [6, 21], [10, 20], [14, 17], [17, 13]]; for (let i = 1; i < 5; i++) { g.line(L[i - 1], L[i], E4); g.line([L[i - 1][0], L[i - 1][1] - 1], [L[i][0], L[i][1] - 1], E4); } g.poly([[4, 4], [11, 1], [18, 4], [18, 9], [12, 15], [5, 11]], RAMP.iron); g.line([9, 4], [13, 12], A2); g.line([7, 9], [16, 6], A2); g.spot(21, 3, [[0, 0, E5], [1, 0, E4], [-1, 0, E4], [0, 1, E4], [0, -1, E4]]); g.spot(21, 10, [[0, 0, E4], [1, 1, E4]]); },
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
  opening(g) { shieldG(g, RAMP.iron); g.line([12, 3], [10, 9], A1); g.line([10, 9], [14, 13], A1); g.line([14, 13], [11, 20], A1); g.blade([1, 22], [13, 10], 2); g.spot(14, 9, [[0, 0, E5], [1, -1, E4], [2, -2, E4], [2, 0, E3]]); },
  brew(g) { g.poly([[3, 9], [21, 9], [18, 17], [6, 17]], RAMP.bone); g.limb([12, 18], [12, 20], 1.6, 1.6, RAMP.bone); g.limb([7, 22], [17, 22], 1.2, 1.2, RAMP.bone); g.limb([13, 9], [20, 1], 1.6, 1.3, RAMP.iron); for (const [x, y] of [[6, 6], [9, 4], [8, 7]]) { g.put(x, y, V2); g.put(x + 1, y, V2); g.put(x, y + 1, V1); g.put(x + 1, y + 1, V1); } },
  ashmail(g) { g.poly([[3, 4], [8, 2], [12, 5], [16, 2], [21, 4], [19, 13], [17, 21], [7, 21], [5, 13]], [A3, A5, A6]); for (const y of [9, 13, 17]) g.line([7, y], [17, y], A2); for (const [x, y] of [[4, 1], [12, 1], [20, 0], [1, 9], [22, 10]]) { g.put(x, y, V2); g.put(x, y + 1, V2); g.put(x + 1, y, V2); } },
  awaken(g) { g.ell(12, 12, 9.6, 9.6, [E2, E3, E4]); g.ell(12, 12, 6.6, 6.6, [A2, A3]); g.poly([[12, 5], [15, 12], [12, 19], [9, 12]], [E4, E5]); for (const [x, y] of [[12, 0], [12, 22], [0, 12], [22, 12]]) { g.put(x, y, E5); g.put(x + 1, y, E5); g.put(x, y + 1, E4); } },
  leak(g) { g.limb([5, 3], [19, 9], 3, 3, RAMP.iron); g.line([10, 3], [13, 9], A1); g.line([11, 3], [14, 9], A1); for (const [x, y, r] of [[8, 14, 2], [13, 18, 2.6], [18, 14, 1.8]]) { g.ell(x, y, r, r + .6, [B2, B3]); g.limb([x, y - r - 2], [x, y - r], .6, 1, [B3]); } },
  ram(g) { g.poly([[9, 3], [21, 3], [21, 14], [15, 21], [9, 14]], [V1, V1, V2]); g.ell(15, 10, 3, 3, RAMP.steel); for (const y of [6, 11, 16]) g.line([1, y], [6, y], E4); g.line([3, 7], [6, 7], E3); g.line([3, 12], [6, 12], E3); },
  shatter(g) { g.poly([[4, 3], [20, 3], [21, 20], [3, 20]], RAMP.iron); for (const [a, b] of [[[12, 11], [5, 4]], [[12, 11], [20, 6]], [[12, 11], [18, 19]], [[12, 11], [6, 18]], [[12, 11], [13, 3]]]) { g.line(a, b, A1); g.line([a[0] + 1, a[1]], [b[0] + 1, b[1]], A1); } g.ell(12, 11, 2.4, 2.4, [E4, E5]); },
  // 유물
  wedge(g) { g.poly([[7, 1], [17, 1], [13, 15], [11, 15]], RAMP.steel); g.poly([[2, 14], [9, 14], [12, 22], [3, 22]], RAMP.fur); g.poly([[15, 14], [22, 14], [21, 22], [12, 22]], RAMP.fur); g.line([12, 16], [12, 22], E4); g.line([8, 3], [15, 3], A9); },
  tags(g) { g.line([4, 1], [11, 8], A7); g.line([20, 1], [13, 8], A7); g.line([5, 1], [12, 8], A6); g.poly([[3, 10], [11, 7], [14, 18], [6, 21]], RAMP.iron); g.poly([[12, 8], [20, 9], [19, 21], [11, 20]], RAMP.steel); g.line([14, 12], [17, 12], A1); g.line([14, 15], [17, 15], A1); g.put(16, 10, E4); },
  stiletto(g) { g.poly([[2, 2], [12, 2], [12, 10], [5, 14], [2, 12]], RAMP.dark); g.blade([8, 8], [22, 22], 1.6); g.limb([5, 11], [11, 5], 1.2, 1.2, RAMP.iron); g.limb([3, 3], [7, 7], 1.5, 1.5, RAMP.hide); g.put(3, 3, E5); },
  scout(g) { g.poly([[8, 3], [16, 3], [18, 9], [22, 21], [14, 19], [10, 22], [2, 20], [6, 9]], RAMP.verd); g.ell(12, 6, 3.4, 3.4, [A1, A2]); g.limb([8, 10], [16, 10], 1.1, 1.1, [E3, E4]); g.line([9, 13], [7, 19], A2); g.line([15, 13], [17, 18], A2); },
  robe(g) { g.poly([[4, 3], [9, 2], [12, 5], [15, 2], [20, 3], [18, 12], [20, 22], [4, 22], [6, 12]], [V1, V1, V2]); g.line([12, 6], [12, 21], A2); g.ell(12, 12, 3.2, 3.2, RAMP.bone); g.put(12, 11, B3); g.put(12, 12, B3); g.put(11, 12, B3); g.put(12, 13, B3); },
  charm(g) { g.line([12, 0], [7, 6], A7); g.line([12, 0], [17, 6], A7); g.poly([[6, 6], [18, 6], [18, 22], [6, 22]], RAMP.bone); g.poly([[12, 9], [15, 14], [14, 18], [10, 18], [9, 14]], [E2, E3, E4]); g.put(12, 14, E5); g.put(12, 15, E5); g.line([8, 20], [16, 20], A3); },
  tools(g) { g.poly([[2, 13], [22, 13], [21, 22], [3, 22]], RAMP.hide); g.limb([7, 17], [17, 17], 1, 1, RAMP.iron); g.limb([6, 12], [6, 4], 1.4, 1.4, RAMP.iron); g.limb([3, 3], [9, 3], 1.6, 1.6, RAMP.steel); g.limb([14, 12], [14, 6], 2, 1.8, RAMP.bone); for (const x of [11, 14, 17]) g.limb([x, 5], [x, 2], .9, .8, RAMP.bone); },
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
