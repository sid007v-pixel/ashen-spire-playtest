/* 배경과 방 물건의 도트. 그림은 scene_art.js, 여기는 놓는 자리와 움직이는 불꽃
   그림판 bd는 점 하나가 도트 하나(기사, 적과 같은 굵기)이고 맨 뒤에 깔린다. 카메라가 움직이면 판째 옮기고 키운다. 안의 그림은 초당 12번만 다시 그린다
   배경을 바꾸려면: SCENE_ART.bg에 그림을 넣고 아래 PICK에서 부를 이름을 바꾼다. p는 그림 안의 기준점, at는 그 점이 놓일 화면 자리(0~1), fire는 기준점에서 잰 불꽃 자리와 크기
   방 물건은 SCENE_ART.prop에 있으면 그것을, 없으면 옛 그림(art.js, zone2.js의 PROP)을 쓴다 */
const SCENE = (() => {
  const HALL = { p: [224, 302], at: [.66, .54] }, BG = { hall: { ...HALL, fire: [[-137, 14, 1.25], [65, 9, .88]] }, hall2: { ...HALL, fire: [[-137, 14, 1.25]] }, breach: { ...HALL, fire: [[-129, 17, 1.5]] }, boss1: { ...HALL, fire: [[-129, 17, 1.5]] }, sanct: { ...HALL, fire: [[-137, 14, 1.25]] }, boss2: { ...HALL, fire: [] }, rest: { ...HALL, fire: [] }, title: { p: [170, 0], at: [.5, 0], fire: [[0, 42, .8]] } };
  // 어느 방에 어느 배경인가. mode: title, rest, shop, altar, stair(다음 문 고르기), hall(싸움과 그 밖)
  const PICK = (mode, floor) => mode === 'title' ? 'title' : mode === 'rest' || mode === 'shop' ? 'rest' : floor > 10 || floor === 10 && mode === 'stair' ? (floor >= 20 ? 'boss2' : 'sanct') : floor === 10 ? 'boss1' : floor > 4 ? 'hall2' : 'hall';
  const dpr = () => Math.max(1, window.devicePixelRatio || 1), dot = () => Math.max(1, Math.round(5 / 3 * dpr())) / dpr(), img = {}, load = (k, src) => img[k] ??= Object.assign(new Image(), { src });
  for (const k in SCENE_ART.bg) load('b:' + k, SCENE_ART.bg[k]); for (const k in SCENE_ART.prop) load('p:' + k, SCENE_ART.prop[k][0]);
  const bd = document.createElement('canvas'), bx = bd.getContext('2d'), veil = document.createElement('div'); bd.style.transformOrigin = '0 0'; veil.className = 'veil';
  const hash = (a, b) => { let s = Math.imul(a * 374761393 + b * 668265263, 1274126177); s ^= s >>> 13; return (Math.imul(s, 1103515245) >>> 16 & 1023) / 1023; }, C = ['#743029', '#c45a2c', '#f0752c', '#ffa040', '#ffcf74', '#fff2cc'];
  function flame(cx, cy, k, t) { // 불꽃 한 송이와 오르는 불티
    const w = Math.max(2, Math.round(9 * k)), f = Math.floor(t / 83), n = (i, q) => { const a = (i + 40) / 3.1, u = a | 0, v = a - u; return hash(u, q) * (1 - v) + hash(u + 1, q) * v; };
    for (let i = -w; i <= w; i++) { const e = 1 - Math.abs(i / w) ** 1.7, h = Math.round((9 + 15 * n(i, f) + 6 * n(i * 2, f + 99)) * k * e) + 1; for (let y = 0; y < h; y++) { const q = (1 - y / h) * .75 + e * .45; bx.fillStyle = C[Math.max(0, Math.min(5, Math.floor(q * 5.4 - .6)))]; bx.fillRect(cx + i + Math.round(Math.sin(y * .35 + f * .9) * y / 14), cy - y, 1, 1); } }
    for (let i = 0; i < 9; i++) { const a = t / 1500 + hash(i, 5), p = a % 1, x = cx + (hash(i, Math.floor(a)) - .5) * w * 2.6 + Math.sin(p * 7 + i) * 4 * k, y = cy - 14 * k - p * 70 * k; bx.fillStyle = p < .35 ? C[4] : p < .7 ? C[2] : '#99412c'; bx.fillRect(x | 0, y | 0, 1, 1); }
  }
  const signs = {}, sign = k => signs[k] ??= (() => { const g = new Spr(28, 28); ICON[k](g, 14, 15); return toCanvas(g); })(); // 문 위의 표시
  const name = p => p.k === 'chest' && p.i ? 'chest1' : p.k === 'door' && p.i === 'boss' ? 'doorboss' : p.k, own = p => !!SCENE_ART.prop[name(p)];
  let key = '';
  function draw(s) { // s: { W, H 게임 칸, c 카메라, sx, sy 흔들림, mode, floor, props, dark, t, calm }
    const d = dot(), w = Math.ceil(s.W * 2 / d) + 1, h = Math.ceil(s.H * 2 / d) + 1, id = PICK(s.mode, s.floor), b = BG[id], im = img['b:' + id], k = [id, w, h, s.calm ? 0 : Math.floor(s.t / 83), im.complete, ...s.props.map(p => p.k + (p.i ?? '') + p.x)].join();
    if (k !== key) {
      key = k; if (bd.width !== w || bd.height !== h) { bd.width = w; bd.height = h; bd.style.width = w * d + 'px'; bd.style.height = h * d + 'px'; }
      const x = Math.round(w * b.at[0]), y = Math.round(h * b.at[1]), t = s.calm ? 0 : Math.floor(s.t / 83) * 83; bx.fillStyle = '#0d0613'; bx.fillRect(0, 0, w, h); if (im.complete) bx.drawImage(im, x - b.p[0], y - b.p[1]); for (const [a, c, z] of b.fire) flame(x + a, y + c, z, t);
      for (const p of s.props) if (own(p)) { const n = name(p), [, ax, ay] = SCENE_ART.prop[n], X = Math.round(w * p.x), V = n === 'shop' ? Math.floor(bd.parentNode.clientHeight / d) : 0, Y = V ? Math.max(ay - 14, Math.min(Math.round(h * p.y), Math.round(V * .9))) : Math.round(h * p.y), m = img['p:' + n]; // 상점은 무대가 납작해져도 상인의 얼굴이 보이게
        bx.fillStyle = 'rgba(13,6,19,.45)'; for (let j = -3; j <= 3; j++) { const q = Math.round((m.width / 2 + 3) * Math.sqrt(1 - j * j / 14)); bx.fillRect(X - ax + (m.width >> 1) - q, Y - 2 + j, q * 2, 1); } if (m.complete) bx.drawImage(m, X - ax, Y - ay); if (n === 'fire') flame(X, Y - 5, 1.5, t); if (n === 'door' && ICON[p.i]) { bx.fillStyle = 'rgba(13,6,19,.7)'; for (let j = -13; j <= 13; j++) { const q = Math.round(Math.sqrt(182 - j * j)); bx.fillRect(X - q, Y - ay - 11 + j, q * 2, 1); } bx.drawImage(sign(p.i), X - 14, Y - ay - 24); } // 어두운 둥근 판을 깔아 뒤의 불꽃에 안 묻히게
        }
    }
    bd.style.transform = `translate(${2 * (s.c.x + s.sx)}px,${2 * (s.c.y + s.sy)}px) scale(${s.c.z})`; const o = String(s.dark * .22); if (veil.style.opacity !== o) veil.style.opacity = o;
  }
  // 바닥 그림자와 떠다니는 재. 배경 도트와 같은 굵기로 cv에 그린다(x는 cv의 붓, 자리는 게임 칸)
  function shadow(x, X, Y, r) { const d = dot() / 2, a = Math.round(X / d), b = Math.round(Y / d), q = r / d; for (const k of [1, .72]) { x.fillStyle = 'rgba(13,6,19,.4)'; for (let j = -4; j <= 4; j++) { const w = Math.round(q * k * Math.sqrt(Math.max(0, 1 - j * j / 20 / k))); if (w > 0) x.fillRect((a - w) * d, (b + j) * d, 2 * w * d, d); } } }
  function ash(x, a, T) { const d = dot() / 2, X = Math.round(a.x / d) * d, Y = Math.round(a.y / d) * d, v = Math.sin(T * .16 + a.v * 90); x.fillStyle = a.e ? ['#99412c', '#f0752c', '#ffcf74', '#fff2cc'][Math.min(3, Math.floor(2 + 2 * v))] : a.s > 1 ? '#736084' : '#5c4a6e'; x.fillRect(X, Y, d, d); if (a.e && v > .85) { x.fillRect(X - d, Y, d * 3, d); x.fillRect(X, Y - d, d, d * 3); } }
  // 화면 틀(theme.css)이 쓰는 크기. 글씨는 폰의 진짜 점에 딱 맞는 크기만 쓴다. 9칸 글씨가 너무 작아지는 화면은 11칸 글씨로
  function sizes() { const r = dpr(), q = 4 / 3 * r, a = Math.round(q) / r, thin = innerWidth >= 350 && a <= 1.38 && a >= 1.24, up = Math.ceil(r - .02) / r, e = thin ? a : Math.max(up > (innerWidth < 340 ? 1 : innerWidth < 350 ? 1.15 : 1.35) ? 1 : up, Math.floor(innerWidth < 350 ? r : q) / r) /* 글씨는 어디서나 12픽셀 이상 */, S = (k, v) => document.documentElement.style.setProperty(k, v); S('--d', dot() + 'px'); S('--e', e + 'px'); S('--f', Math.max(1, Math.round(q)) / r + 'px'); S('--sf', thin ? 'Galmuri9' : 'Galmuri11'); S('--sm', (thin ? 10 : 12) * e + 'px'); S('--md', 12 * e + 'px'); }
  sizes(); addEventListener('resize', sizes);
  return { put(stage, cv) { stage.insertBefore(veil, cv); stage.insertBefore(bd, veil); }, draw, own, shadow, ash, dot, PICK };
})();
