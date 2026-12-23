// 잿빛 첨탑 원샷판 - 공격 움직임. 스킬마다 자세(PP), 순서와 세기(MV), 맞는 순간의 그림(MFX)을 여기 모았다.
// 규칙은 하나도 없다. ui.js의 blow, impact가 이 표를 읽어 돌린다. 숫자만 바꾸면 손맛이 바뀐다.
// 때리는 자리는 적 부위의 좌표에서 그때그때 계산한다(ui.js solve). 화면 배치나 적 그림이 바뀌어도 고칠 것이 없다.

/* ---------- 자세 ---------- art.js의 PP와 같은 좌표. 발 가운데가 (0,0), 위가 +
   e, h, tip 무기 팔꿈치·손·무기 끝 / se, sh 방패 팔꿈치·손 / fr, fl 오른발·왼발 / lean 기울기, sit 앉는 정도, x 앞뒤 */
const mvPose = (lean, sit, x, e, h, tip, se, sh, fr = [9, 4], fl = [-9, 4]) => ({ lean, sit, x, e, h, tip, se, sh, fr, fl });
Object.assign(PP, {
  // 방패 치기: 몸을 틀었다가 방패 모서리로 짧게 친다
  strike0: mvPose(-7, 6, -5, [15, 30], [21, 21], [38, 35], [-18, 36], [-17, 29], [10, 4], [-13, 4]),
  strike1: mvPose(15, 4, 8, [10, 30], [4, 24], [-16, 12], [8, 49], [29, 54], [19, 4], [-13, 4]),
  // 방패 밀치기: 낮게 웅크렸다가 온몸으로 밀고 나간다
  shove0: mvPose(4, 13, -7, [14, 28], [12, 18], [-8, 6], [2, 40], [13, 37], [6, 4], [-15, 4]),
  shove1: mvPose(19, 6, 10, [13, 38], [18, 36], [-2, 20], [15, 47], [32, 48], [21, 4], [-17, 7]),
  shove2: mvPose(23, 8, 10, [14, 38], [20, 38], [0, 20], [16, 46], [35, 47], [23, 4], [-19, 9]),
  // 발목 걷어차기: 다리를 접었다가 뻗는다
  kick0: mvPose(6, 7, -3, [16, 32], [18, 22], [32, 10], [-10, 40], [-4, 34], [2, 13], [-8, 4]),
  kick1: mvPose(-15, 1, 6, [17, 34], [26, 26], [40, 12], [-18, 38], [-26, 34], [37, 21], [-7, 4]),
  // 강타: 두 손으로 어깨 뒤까지 넘겼다가 비스듬히 끝까지 내려친다
  smash0: mvPose(-13, 5, -5, [9, 58], [-5, 67], [-28, 56], [-9, 52], [-4, 58], [10, 4], [-13, 4]),
  smash1: mvPose(14, 5, 8, [24, 47], [35, 46], [62, 42], [0, 44], [12, 40], [21, 4], [-13, 4]),
  smash2: mvPose(21, 10, 8, [22, 34], [30, 21], [42, -3], [-14, 36], [-19, 27], [22, 4], [-13, 4]),
  // 연속 베기: 내려 베고, 올려 베고, 찌른다
  flurry0: mvPose(-4, 3, -3, [20, 50], [15, 62], [0, 84], [-15, 34], [-15, 25]),
  flurry1: mvPose(8, 3, 6, [23, 45], [32, 45], [58, 52], [-15, 34], [-17, 26], [15, 4], [-10, 4]),
  flurry2: mvPose(9, 5, 6, [12, 33], [5, 27], [-20, 12], [-17, 34], [-20, 28], [15, 4], [-10, 4]),
  flurry3: mvPose(10, 3, 7, [23, 41], [33, 40], [59, 45], [-16, 34], [-19, 27], [17, 4], [-10, 4]),
  flurry4: mvPose(0, 1, 4, [22, 51], [24, 65], [30, 92], [-16, 34], [-18, 26], [15, 4], [-10, 4]),
  flurry5: mvPose(-3, 7, -2, [8, 37], [0, 38], [27, 42], [-14, 38], [-8, 34], [12, 4], [-14, 4]),
  flurry6: mvPose(17, 6, 12, [27, 45], [42, 45], [70, 47], [-18, 34], [-26, 28], [26, 4], [-16, 4]),
  // 휩쓸기: 낮게 돌면서 크게 두른다
  sweep0: mvPose(-9, 10, -4, [4, 41], [-13, 39], [-40, 28], [-17, 34], [-21, 27], [10, 4], [-14, 4]),
  sweep1: mvPose(9, 9, 6, [24, 42], [35, 38], [62, 38], [-17, 36], [-24, 34], [17, 4], [-15, 4]),
  sweep2: mvPose(3, 4, 4, [22, 47], [30, 57], [47, 78], [-17, 36], [-24, 34], [15, 4], [-13, 4]),
  // 철퇴 반격: 방패로 받아 낸 자세에서 아래로 뺀 철퇴를 퍼 올린다
  mace0: mvPose(-5, 13, -5, [12, 28], [3, 15], [-22, 4], [2, 43], [15, 44], [9, 4], [-14, 4]),
  mace1: mvPose(9, 1, 8, [24, 42], [35, 50], [55, 67], [-16, 36], [-21, 28], [19, 4], [-12, 4]),
  mace2: mvPose(-6, 0, 6, [18, 55], [19, 69], [10, 95], [-18, 36], [-24, 30], [16, 4], [-11, 4]),
  // 투구 깨기: 뛰어올라 정수리에 내리꽂는다
  helm0: mvPose(8, 16, -4, [15, 29], [13, 18], [-8, 4], [-12, 36], [-10, 28], [9, 4], [-12, 4]),
  helm1: mvPose(-12, 0, 0, [13, 59], [8, 72], [-10, 92], [-16, 44], [-24, 48], [14, 17], [-5, 13]),
  helm2: mvPose(17, 2, 8, [25, 47], [35, 46], [60, 36], [-15, 38], [-24, 40], [17, 15], [-13, 11]),
  helm3: mvPose(22, 15, 6, [22, 33], [30, 20], [50, 1], [-15, 34], [-22, 32], [17, 4], [-14, 4]),
  // 쇄골 강타: 방패로 팔을 걷어 올리고, 돌아서 위에서 찍는다
  collar0: mvPose(4, 5, 4, [17, 34], [20, 24], [38, 18], [9, 50], [25, 57], [14, 4], [-11, 4]),
  collar1: mvPose(-8, 2, 0, [18, 57], [22, 68], [44, 84], [-14, 40], [-18, 36], [11, 4], [-10, 4]),
  collar2: mvPose(13, 5, 7, [24, 44], [33, 42], [57, 30], [-14, 38], [-20, 32], [19, 4], [-12, 4]),
  collar3: mvPose(16, 12, 7, [15, 31], [10, 19], [-13, 5], [-15, 36], [-21, 30], [20, 4], [-13, 4]),
  // 처형: 큰 칼을 뒤로 길게 빼고 멈췄다가 목 높이로 한 번에 긋는다
  execute0: mvPose(-8, 9, -7, [2, 43], [-15, 42], [-52, 40], [-8, 42], [-10, 40], [9, 4], [-16, 4]),
  execute1: mvPose(12, 4, 9, [25, 50], [35, 52], [72, 53], [-14, 40], [-20, 34], [22, 4], [-15, 4]),
  execute2: mvPose(15, 9, 10, [26, 42], [38, 38], [72, 22], [-15, 38], [-22, 34], [24, 4], [-17, 4]),
  // 심판: 큰 칼을 하늘로 세우고 높이 떠서 땅까지 가른다
  verdict0: mvPose(0, 14, -4, [14, 38], [10, 32], [6, 70], [-6, 40], [2, 34], [9, 4], [-12, 4]),
  verdict1: mvPose(-15, 0, -2, [11, 60], [3, 75], [-12, 109], [-8, 54], [-5, 65], [13, 19], [-6, 15]),
  verdict2: mvPose(19, 2, 8, [25, 45], [35, 42], [70, 29], [-6, 44], [6, 42], [18, 16], [-13, 12]),
  verdict3: mvPose(25, 17, 7, [22, 28], [31, 14], [66, 2], [-13, 32], [-18, 26], [20, 4], [-16, 4]),
  // 모래 뿌리기: 칼끝으로 바닥의 재를 퍼 올린다
  sand0: mvPose(13, 16, -2, [16, 26], [18, 13], [36, 2], [-14, 34], [-15, 26], [10, 4], [-13, 4]),
  sand1: mvPose(3, 1, 6, [24, 46], [35, 53], [52, 74], [-16, 34], [-20, 26], [18, 4], [-11, 4]),
  // 위협: 발을 구르며 칼끝을 겨눈다
  threat0: mvPose(-8, 1, -3, [16, 57], [13, 70], [12, 97], [-15, 36], [-17, 30], [12, 16], [-9, 4]),
  threat1: mvPose(9, 6, 6, [25, 46], [38, 47], [65, 51], [-17, 36], [-24, 32], [21, 4], [-14, 4])
});

/* ---------- 순서와 세기 ----------
   tr 자국을 남기는 것: blade 날, shield 방패, foot 발 / wp 손에 드는 것(없으면 칼) / dark 배경을 어둡게(1~3)
   wind 준비 동작: [자세, 밀리초, { k 적에게 다가간 정도 0~1, lift 뛰어오른 높이, hop 이동 중 튀는 높이, ez 빠르기, spin 돌아선 모습, glint 칼끝 빛 }]
   hits 타격마다: pre 앞 동작 / p 닿는 자세, ms 닿기까지 / hs 맞는 순간 멈추는 시간 / pow 적이 밀리는 세기 / lift 적이 뜨는 높이
                  fx 맞는 그림(MFX), a 방향(라디안), snd 소리 / after 닿은 뒤 끝까지 휘두르는 동작 / rest 그다음 숨 / still 긋고 나서 맞기까지 멈춤
   타격이 표보다 많으면 마지막 줄을 되풀이한다. 새 공격 스킬을 더하면 여기에 한 줄 적는다. 없으면 강타의 움직임을 쓴다 */
const MV = {
  strike: { tr: 'shield', wind: [['strike0', 110, { k: .1, ez: 'out' }]], hits: [{ p: 'strike1', ms: 75, hs: 55, pow: 1.1, fx: 'bash', a: -.5, snd: 'clang', rest: 90 }], home: 190 },
  shove: { tr: 'shield', wind: [['shove0', 170, { k: 0, ez: 'out', dust: 1 }]], hits: [{ p: 'shove1', ms: 120, hs: 90, pow: 3.6, fx: 'push', a: -.15, snd: 'push', after: [['shove2', 120, { k: 1, dx: 12, ez: 'out' }]], rest: 90 }], home: 230 },
  kick: { tr: 'foot', wind: [['kick0', 110, { k: .55, ez: 'out', hop: 8 }]], hits: [{ p: 'kick1', ms: 70, hs: 60, pow: 1.7, fx: 'kick', a: -.1, snd: 'kick', rest: 100 }], home: 200 },
  smash: { tr: 'blade', wind: [['smash0', 200, { k: .15, ez: 'out' }]], hits: [{ p: 'smash1', ms: 80, hs: 95, pow: 2.6, fx: 'cleave', a: .85, snd: 'heavy', after: [['smash2', 80, { k: 1, ez: 'out', tr: 1 }]], rest: 120 }], home: 220 },
  flurry: { tr: 'blade', wind: [['flurry0', 90, { k: .5, ez: 'out' }]], hits: [
    { p: 'flurry1', ms: 55, hs: 35, pow: .9, fx: 'cut', a: .9, snd: 'cut', after: [['flurry2', 60, { k: 1, tr: 1 }]], rest: 25 },
    { p: 'flurry3', ms: 55, hs: 35, pow: .9, fx: 'cut', a: -.9, snd: 'cut', after: [['flurry4', 60, { k: 1, tr: 1 }]], rest: 25 },
    { pre: [['flurry5', 90, { k: .7, ez: 'out' }]], p: 'flurry6', ms: 60, hs: 80, pow: 2, fx: 'stab', a: -.05, snd: 'stab', rest: 110 }], home: 200 },
  sweep: { tr: 'blade', all: 1, wind: [['sweep0', 160, { k: .4, ez: 'out' }], ['sweep0', 60, { k: .8, spin: 1 }]], hits: [{ p: 'sweep1', ms: 90, hs: 60, pow: 2, fx: 'cross', a: .05, snd: 'cut', whoosh: 'sweep', after: [['sweep2', 90, { k: 1, tr: 1 }]], rest: 90 }], home: 220 },
  mace: { tr: 'blade', wp: 'mace', wind: [['mace0', 180, { k: .2, ez: 'out', forge: 1 }]], hits: [{ p: 'mace1', ms: 85, hs: 105, pow: 2.8, lift: 14, fx: 'mace', a: -1.1, snd: 'mace', after: [['mace2', 100, { k: 1, ez: 'out', tr: 1 }]], rest: 110 }], home: 230 },
  helm: { tr: 'blade', wind: [['helm0', 120, { k: .1, ez: 'out', dust: 1 }], ['helm1', 170, { k: .75, lift: 34, ez: 'out' }]], hits: [{ p: 'helm2', ms: 75, hs: 90, pow: 2.2, down: 1, fx: 'helm', a: 1.3, snd: 'helm', after: [['helm3', 90, { k: 1, land: 1, ez: 'in', tr: 1, dust: 1 }]], rest: 110 }], home: 230 },
  collar: { tr: 'blade', wind: [['collar0', 110, { k: .9, ez: 'in', tap: 1 }], ['collar1', 90, { k: .85, spin: 1 }], ['collar1', 60, { k: .9 }]], hits: [{ p: 'collar2', ms: 70, hs: 90, pow: 2.3, down: 1, fx: 'cross', a: 1.15, snd: 'heavy', after: [['collar3', 80, { k: 1, tr: 1 }]], rest: 110 }], home: 220 },
  execute: { tr: 'blade', wp: 'great', dark: 2, wind: [['execute0', 190, { k: 0, ez: 'out', forge: 1 }], ['execute0', 170, { k: .08, glint: 1 }]], hits: [{ p: 'execute1', ms: 70, still: 170, hs: 130, pow: 3.4, fx: 'execute', a: -.04, snd: 'exec', after: [['execute2', 70, { k: 1, dx: 8, tr: 1 }]], rest: 170 }], home: 260 },
  verdict: { tr: 'blade', wp: 'great', dark: 2, wind: [['verdict0', 170, { k: 0, ez: 'out', forge: 1, dust: 1 }], ['verdict1', 210, { k: .7, lift: 46, ez: 'out', glint: 1 }]], hits: [{ p: 'verdict2', ms: 85, hs: 130, pow: 3.4, down: 1, fx: 'verdict', a: 1.5, snd: 'judge', after: [['verdict3', 85, { k: 1, land: 1, ez: 'in', tr: 1, dust: 1 }]], rest: 190 }], home: 260 },
  // 피해가 없는 방해 스킬
  sand: { cast: 1, tr: 'blade', wind: [['sand0', 150, { k: .15, ez: 'out' }]], hits: [{ p: 'sand1', ms: 80, k: .35, pow: 1, fx: 'sand', a: -.6, snd: 'sand', rest: 200 }], home: 200 },
  threat: { cast: 1, wind: [['threat0', 150, { k: 0, ez: 'out' }]], hits: [{ p: 'threat1', ms: 80, k: .3, pow: 1.6, fx: 'threat', a: 0, snd: 'roar', rest: 240 }], home: 220 }
};
const mvOf = id => MV[id] || (SK[id] && SK[id].m ? MV.smash : null);

/* ---------- 닿는 자리 ---------- 자세에서 무기 끝, 방패 앞, 발끝이 발 가운데로부터 얼마나 떨어졌는지. [오른쪽, 위] */
const mvAt = (P, x, y) => [P.x + x + P.lean * y / 60, y - P.sit];
function mvTip(P, tr, wp, n = 1) { // n: 날의 어디쯤(0 손잡이, 1 끝)
  if (tr === 'foot') return [P.x * .6 + P.fr[0] + 3, P.fr[1]]; if (tr === 'shield') return mvAt(P, P.sh[0] + 8 * n, P.sh[1] + 2 - 10 * (1 - n));
  const h = mvAt(P, ...P.h), t = mvAt(P, ...P.tip), d = [t[0] - h[0], t[1] - h[1]], l = Math.hypot(...d) || 1, L = 6 + (WLEN[wp || 'sword'] - 6) * n; return [h[0] + d[0] / l * L, h[1] + d[1] / l * L];
}
// 칼 든 팔을 잃으면 같은 길을 방패로 친다
const mvShield = P => ({ ...P, se: [P.e[0] - 9, P.e[1]], sh: [mix(P.h[0], P.tip[0], .2) - 2, mix(P.h[1], P.tip[1], .2)], e: [18, 34], h: [21, 24], tip: [38, 44] });
// 오른 다리를 잃으면 왼발로 찬다
const mvLeft = P => ({ ...P, fl: P.fr, fr: [9, 4] });
// 맞은 부위마다 적이 다르게 꺾인다. p: 'head' 등, down: 위에서 찍혔을 때
function mvHurt(P, p, down, pw) {
  if (P.lean === undefined) return { ...P, r: down ? -.3 : -.8 - Math.min(.4, pw * .12), w: down ? -.8 : .4 }; const k = Math.min(1.3, .6 + pw * .22);
  if (down) return { ...P, lean: -9 * k, sit: 12 * k, step: 2, we: [-22, 46], wh: [-29, 32], tip: [-44, 18], oe: [22, 46], oh: [28, 34] };
  if (p === 'head' || p === 'headA' || p === 'headB') return { ...P, lean: 20 * k, sit: 2 }; if (p === 'leg') return { ...P, lean: -8 * k, sit: 13 * k, step: 6 };
  if (p === 'arm') return { ...P, lean: 12 * k, sit: 5, we: [-6, 52], wh: [6, 40], tip: [16, 22] }; return { ...P, lean: -6 * k, sit: 7 * k, step: 6 * k };
}

/* ---------- 맞는 순간의 그림 ---------- 색은 20색 그대로. fx로 그림을, spray로 튀는 도트를 넣는다. u: 세기(치명타면 커진다), s: 1 오른쪽, -1 왼쪽으로 침 */
const MFX = {
  bash(A, x, y, S, u, s) { A.fx('star', x, y, { r: 15 * u, c: V2, ms: 190 }); A.spray(x, y, 10 * u, S.a, 1.1, 3, [A9, V2, A7], s); },
  push(A, x, y, S, u, s, f) { A.fx('shock', x, y, { r: 22 * u, a: S.a, s, c: V2, ms: 300 }); A.fx('star', x, y, { r: 13 * u, c: A8, ms: 170 }); A.spray(x, y, 12 * u, S.a, .8, 3.6, [A9, V2, A8], s); A.dust(f.x, f.y, 14, s); },
  kick(A, x, y, S, u, s, f) { A.fx('star', x, y, { r: 11 * u, c: E4, ms: 170 }); A.dust(x, f.y, 16, s); A.spray(x, y, 7 * u, S.a - .4, .8, 2.6, [A8, A7, E4], s); },
  cleave(A, x, y, S, u, s) { A.fx('cut', x, y, { r: 34 * u, w: 6 * u, a: S.a, s, c: E4, ms: 260 }); A.fx('star', x, y, { r: 14 * u, c: E5, ms: 180 }); A.spray(x, y, 18 * u, S.a, .7, 4, [E5, E4, A8, B3], s); },
  cut(A, x, y, S, u, s) { A.fx('cut', x, y, { r: 24 * u, w: 3 * u, a: S.a, s, c: E5, ms: 190 }); A.spray(x, y, 7 * u, S.a, .5, 3.4, [A9, E4, B3], s); },
  stab(A, x, y, S, u, s) { A.fx('cut', x + 8 * s, y, { r: 40 * u, w: 4 * u, a: S.a, s, c: E5, ms: 200 }); A.fx('ring', x, y, { r: 14 * u, q: 1.5, c: E4, ms: 220 }); A.spray(x, y, 16 * u, S.a, .35, 5, [E5, A9, B3], s); },
  cross(A, x, y, S, u, s) { A.fx('cut', x, y, { r: 30 * u, w: 5 * u, a: S.a, s, c: E4, ms: 230 }); A.fx('star', x, y, { r: 11 * u, c: A9, ms: 150 }); A.spray(x, y, 13 * u, S.a, .6, 3.8, [E5, E4, A8], s); },
  mace(A, x, y, S, u, s) { A.fx('star', x, y, { r: 24 * u, c: V2, ms: 260 }); A.fx('ring', x, y, { r: 30 * u, q: 1, c: V2, ms: 320 }); A.spray(x, y, 22 * u, S.a, .8, 4.4, [A9, V2, E4, A7], s); },
  helm(A, x, y, S, u, s) { A.fx('star', x, y, { r: 19 * u, c: E4, ms: 220 }); A.fx('ring', x, y, { r: 22 * u, q: .4, c: A8, ms: 280 }); A.spray(x, y, 16 * u, -1.57, 1.5, 3.4, [A8, A7, A6, E4], s); },
  execute(A, x, y, S, u, s) { A.fx('cut', x, y, { r: 95, w: 5 * u, a: S.a, s, c: B3, ms: 420 }); A.fx('star', x, y, { r: 20 * u, c: B3, ms: 260 }); A.spray(x, y, 30 * u, S.a - .5, .7, 5, [B3, B2, E4, A9], s); A.spray(x, y, 14 * u, -1.57, .5, 4, [B3, E5], s); },
  verdict(A, x, y, S, u, s, f) { A.fx('col', x, y, { w: 13 * u, y1: f.y, c: E4, ms: 380 }); A.fx('crack', x, f.y + 3, { r: 46 * u, ms: 900 }); A.fx('ring', x, f.y + 2, { r: 52 * u, q: .28, c: E4, ms: 380 }); A.spray(x, f.y, 34 * u, -1.57, 1.1, 4.6, [E5, E4, E3, A7], s); A.dust(x, f.y, 20, s); },
  sand(A, x, y, S, u, s, f, tip) { A.stream(tip[0], tip[1], x, y, 46, [A8, A7, A6, E3]); },
  threat(A, x, y, S, u, s, f, tip, me) { A.fx('ring', me[0], me[1], { r: 78, q: .8, c: E4, ms: 420 }); A.fx('ring', me[0], me[1], { r: 52, q: .8, c: B3, ms: 420 }); A.fx('glint', tip[0], tip[1], { r: 8, ms: 260 }); A.dust(me[0], me[1] + 30, 14, s); },
  graze(A, x, y, S, u, s) { A.fx('cut', x, y, { r: 11, w: 2, a: S.a, s, c: A7, ms: 130 }); A.spray(x, y, 4, S.a, .5, 2, [A7, A8], s); },
  guard(A, x, y, S, u, s) { A.fx('ring', x, y, { r: 20, q: 1.2, c: V2, ms: 240 }); A.fx('star', x, y, { r: 10, c: V2, ms: 150 }); A.spray(x, y, 12, Math.PI + S.a, .9, 3, [V2, A9, V1], s); }
};
/* 그림 하나를 그리는 법. t: 0에서 1. dot(x, y, 색, 크기) */
const MDRAW = {
  cut(e, t, dot) { const ext = Math.min(1, .35 + t * 4), fade = 1 - t * t, C = Math.cos(e.a) * e.s, D = Math.sin(e.a); for (let i = -e.r; i <= e.r; i++) { const u = Math.abs(i) / e.r; if (u > ext || (t > .55 && (i & 1))) continue; const w = e.w * (1 - u ** 1.4) * fade; if (w > .3) { const n = Math.max(1, Math.round(w)); dot(e.x + C * i - n / 2, e.y + D * i - n / 2, w > e.w * .4 && t < .6 ? A9 : e.c, n); } } },
  star(e, t, dot) { const n = 10; for (let k = 0; k < n; k++) { const a = k / n * 6.28 + e.rot, L = e.r * (k % 2 ? .62 : 1), r0 = L * t * .9, r1 = L * (.55 + .6 * t); for (let d = r0; d < r1; d += 1) { const w = Math.round(3.4 * (1 - (d - r0) / (r1 - r0)) * (1 - t)); if (w > 0 || (d | 0) % 2) dot(e.x + Math.cos(a) * d - w / 2, e.y + Math.sin(a) * d - w / 2, t < .45 ? A9 : e.c, Math.max(1, w)); } } if (t < .4) { const q = Math.round(e.r * .36 * (1 - t * 2)); for (let j = -q; j <= q; j++) for (let i = Math.abs(j) - q; i <= q - Math.abs(j); i++) dot(e.x + i, e.y + j, A9); } },
  ring(e, t, dot) { const r = e.r * (1 - (1 - t) ** 3), n = Math.round(r * 5) + 8, w = t < .45 ? 2 : 1; for (let i = 0; i < n; i++) { if (t > .4 && i % 3 === 0 || t > .7 && i % 2) continue; const a = i / n * 6.28; dot(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * e.q, t < .25 ? A9 : e.c, w); } },
  shock(e, t, dot) { for (let j = 0; j < 3; j++) { const r = e.r * (.35 + t) + j * 6, w = Math.max(1, Math.round((3 - j) * (1 - t))); if (t * 3 < j * .5) continue; for (let i = -12; i <= 12; i++) { if (t > .55 && (i & 1)) continue; const a = i / 12 * .85; dot(e.x + (Math.cos(a + e.a) * r - e.r * .5) * e.s, e.y + Math.sin(a + e.a) * r * 1.25, t < .4 && !j ? A9 : e.c, w); } } },
  col(e, t, dot) { const w = e.w * (t < .12 ? .5 + t * 4 : 1 - t) * (t > .5 ? .7 : 1); for (let y = 0; y < e.y1; y += 2) { const b = w * (.75 + .25 * y / e.y1); for (let i = -Math.ceil(b); i <= b; i += 2) { const k = Math.abs(i) / b; if (k > .72 && ((i >> 1) + (y >> 1)) & 1) continue; if (t > .55 && ((i >> 1) + (y >> 1)) & 1) continue; dot(e.x + i, y, k < .7 ? E5 : e.c, 2); } } },
  crack(e, t, dot) { const L = Math.min(1, .3 + t * 5), c = t < .2 ? E5 : t < .45 ? E4 : t < .7 ? E3 : E2; e.b ??= [-1, -.62, -.25, .2, .55, 1].map(k => { let y = 0; return Array.from({ length: 14 }, (_, i) => { y += (Math.random() - .5) * 2.4 + Math.abs(1 - Math.abs(k)) * .9 * (k < 0 ? 1 : .8); return [k * e.r * (i + 1) / 14 * (.8 + .2 * Math.random()), y]; }); }); for (const b of e.b) { let p = [0, 0]; b.slice(0, Math.ceil(14 * L)).forEach((q, i) => { const n = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1) | 0; for (let j = 0; j <= n; j++) dot(e.x + mix(p[0], q[0], j / n), e.y + mix(p[1], q[1], j / n), i > 9 && t < .7 ? E3 : c, i < 5 && t < .4 ? 2 : 1); p = q; }); } },
  glint(e, t, dot) { const r = Math.round(e.r * Math.sin(Math.min(1, .3 + t) * 3.14)); for (let i = -r; i <= r; i++) { const c = Math.abs(i) < r * .5 ? A9 : E5; dot(e.x + i, e.y, c); dot(e.x, e.y + i, c); } if (r > 2) dot(e.x - 1, e.y - 1, A9, 3); }
};
