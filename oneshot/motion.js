// 잿빛 첨탑 원샷판 - 공격 움직임. 스킬마다 자세(PP), 순서와 세기(MV), 맞는 순간의 그림(MFX)을 여기 모았다.
// 규칙은 하나도 없다. ui.js의 blow, key가 이 표를 읽어 돌린다. 숫자만 바꾸면 손맛이 바뀐다.
// 때리는 자리는 확대된 적의 부위 좌표에서 그때그때 계산한다(ui.js solve). 화면 배치나 적 그림이 바뀌어도 고칠 것이 없다.

/* ---------- 자세 ---------- 적는 법은 art.js의 '내 캐릭터' 위에 있다. 적지 않은 것은 서 있는 자세(STAND) 그대로다. 각도는 이어서 적는다: R의 위가 110에서 5면 머리 위로 내려치고, -130에서 5면 아래로 퍼 올린다 */
const AIR = { FR: [8, -15, 25], FL: [-6, 13, 20] }; // 뛰어올랐을 때의 두 발
const VP0 = { vw: 80, hy: 10, L: [-40, -14, 28], N: [-40, 4, 0] }; // 준비 동작: 앞쪽 대각선에서 본다. 가슴과 얼굴이 보인다
const LOW = { L: [16, -60, 33], N: [-36, -10, 0] }; // 칼을 뻗을 때 방패는 배 앞에 낮게 든다. 왼손이 방패를 쥔 것이 보이고, 방패가 머리 뒤에 붙어 보이지 않는다
const VP1 = { vw: 110, yaw: 4, tw: -6, hy: 0, hd: -5, ...LOW, FL: [4, 33, 5] }; // 닿는 순간: 오른 어깨가 나간다
const VP2 = { vw: 114, yaw: -4, tw: -24, hy: 6, L: [6, -20, 31], N: [-44, 0, 0], FL: [4, 34, 5] }; // 끝까지 휘두른 뒤. 칼이 아래로 내려갔으니 방패를 가슴 앞으로 올린다
Object.assign(PP, {
  // 방패 밀치기(strike, 기본 공격): 뒷발에 무게를 실었다가 몸째로 방패를 곧게 내민다
  strike0: pose({ ...VP0, vw: 96, z: -5, sit: 16, yaw: 2, tw: -16, lean: 5, L: [-46, -14, 21], N: [-30, 4, 0], R: [128, -36, 29], W: [-20, 112] }),
  strike1: pose({ vw: 88, z: 14, sit: 14, yaw: 32, tw: 44, lean: 21, hd: -4, hy: 4, L: [-4, 5, 39], N: [-14, 2, -10], R: [150, -34, 30], W: [0, 132], FR: [7, -31, 9], FL: [4, 36, 5] }),
  // 방패 치기(shove, 기절): 방패를 오른쪽 허리 아래로 감았다가, 일어서며 왼쪽 머리 위까지 올려 휘두른다
  shove0: pose({ vw: 74, hy: 8, z: -4, sit: 19, yaw: 32, tw: 50, lean: 14, hd: -2, L: [40, -36, 30], N: [8, -6, 24], R: [150, -34, 28], W: [-10, 112], FL: [-4, 26, 5] }),
  shove1: pose({ vw: 86, hy: 2, z: 12, sit: 9, yaw: 14, tw: 14, lean: 7, hd: -4, L: [-6, 12, 38], N: [-22, 18, -20], R: [150, -30, 30], W: [0, 124], FR: [7, -30, 9], FL: [4, 34, 5] }),
  shove2: pose({ vw: 100, hy: 0, z: 14, sit: 3, yaw: -6, tw: -22, lean: -3, hd: 2, L: [-46, 44, 38], N: [-54, 32, -34], R: [124, -40, 30], W: [0, 118], FR: [7, -30, 10], FL: [4, 36, 5] }),
  // 발목 걷어차기: 무릎을 당겼다가 발바닥으로 뻗는다
  kick0: pose({ ...VP0, sit: 5, yaw: 6, tw: 14, lean: -2, L: [-30, 0, 26], R: [120, -30, 29], W: [0, 106], FR: [7, 16, 34], FL: [-2, 0, 5] }),
  kick1: pose({ vw: 100, z: -4, sit: 3, yaw: -10, tw: 24, lean: -10, hd: 10, hy: 8, L: [-10, -14, 30], N: [-30, 6, 0], R: [150, -14, 34], W: [0, 142], FR: [2, 46, 22], FL: [-3, 2, 5] }), // 딛는 발은 골반 바로 아래에 붙이고 다리를 편다. 차는 발을 높여야 몸이 저절로 내려온다
  kickL: pose({ vw: 100, z: -4, sit: 5, yaw: -10, tw: 24, lean: -8, hd: 8, hy: 8, L: [-10, -14, 30], N: [-30, 6, 0], R: [150, -14, 34], W: [0, 142], FR: [2, 47, 48], FL: [-3, 2, 5] }), // 낮은 화면에서 머리가 글 상자에 닿을 때만, 차는 발을 이만큼까지 더 높인다
  // 강타: 어깨 뒤까지 넘겼다가 비스듬히 끝까지 내려친다
  smash0: pose({ ...VP0, z: -5, sit: 13, yaw: 26, tw: 34, lean: 2, R: [140, 58, 29], W: [-10, 128] }),
  smash1: pose({ ...VP1, z: 12, sit: 14, lean: 18, R: [-34, -24, 38], W: [-54, 4] }),
  smash2: pose({ ...VP2, z: 14, sit: 22, lean: 26, hd: -4, R: [-36, -48, 41], W: [-42, -36] }),
  // 연속 베기: 내려 베고, 올려 베고, 찌른다
  flurry0: pose({ ...VP0, sit: 10, yaw: 22, tw: 30, lean: 6, R: [112, 42, 28], W: [-6, 112] }),
  flurry1: pose({ ...VP1, z: 7, sit: 11, lean: 14, tw: 4, R: [4, -12, 36], W: [-16, 34], vw: 98 }),
  flurry2: pose({ ...VP2, z: 9, sit: 16, lean: 21, R: [-46, -58, 38], W: [-66, -42], vw: 100 }),
  flurry3: pose({ ...VP1, z: 9, sit: 11, lean: 11, R: [6, -14, 39], W: [-10, 16], vw: 100 }),
  flurry4: pose({ ...VP1, vw: 102, z: 9, sit: 6, yaw: 16, tw: 16, lean: 4, R: [30, 14, 36], W: [10, 62] }),
  flurry5: pose({ ...VP0, vw: 102, z: 0, sit: 15, yaw: 26, tw: 30, lean: 10, R: [116, -20, 25], W: [-8, 25] }),
  flurry6: pose({ ...VP1, z: 18, sit: 20, tw: -18, lean: 18, R: [0, 2, 39], W: [-4, 10], FR: [7, -30, 8], FL: [4, 42, 5] }),
  // 휩쓸기: 한 바퀴 돌면서 허리 높이로 크게 두른다
  sweep0: pose({ ...VP0, sit: 20, yaw: 36, tw: 50, lean: 9, R: [150, -14, 30], W: [128, 24] }),
  sweep1: pose({ ...VP1, z: 9, sit: 19, tw: 0, lean: 14, hd: -4, R: [6, -20, 39], W: [-34, -2], FL: [-2, 35, 5] }),
  sweep2: pose({ ...VP2, ...LOW, z: 9, sit: 18, tw: -14, lean: 15, R: [-50, -10, 38], W: [-78, 12], FL: [-2, 35, 5], yaw: 2 }),
  // 철퇴 반격: 방패로 받아 낸 자세에서 뒤로 뺀 철퇴를 아래에서 퍼 올린다
  mace0: pose({ ...VP0, z: -3, sit: 22, yaw: 34, tw: 46, lean: 14, hd: 6, L: [-36, -4, 29], N: [-34, 8, 0], R: [150, -34, 30], W: [150, 24] }),
  mace1: pose({ ...VP1, z: 11, sit: 10, lean: 8, R: [-36, -14, 35], W: [-20, 40] }),
  mace2: pose({ ...VP2, ...LOW, z: 11, sit: 9, lean: -2, hd: -4, R: [-10, 14, 38], W: [-14, 62] }), // 철퇴 머리가 예고 칸 뒤로 들어가지 않는 높이까지만
  // 투구 깨기: 뛰어올라 정수리에 내리꽂는다
  helm0: pose({ ...VP0, sit: 28, yaw: 18, tw: 20, lean: 26, hd: -8, L: [-40, -40, 28], N: [-34, 14, 0], R: [60, -70, 33], W: [0, 60] }),
  helm1: pose({ ...VP0, sit: -2, yaw: 16, tw: 20, lean: -8, hd: 14, L: [-10, 0, 36], N: [-18, 0, 0], R: [14, 98, 34], W: [4, 138], ...AIR }),
  helm2: pose({ ...VP1, z: 9, sit: 4, lean: 30, hd: 6, R: [-24, -26, 39], W: [-46, -4], ...AIR }),
  helm3: pose({ ...VP2, z: 14, sit: 28, lean: 28, hd: -8, R: [-10, -50, 41], W: [-14, -39] }),
  // 쇄골 강타: 방패로 팔을 걷어 올리고, 돌아서 위에서 찍는다
  collar0: pose({ vw: 88, z: 7, sit: 9, yaw: 30, tw: 40, lean: 10, hy: 4, L: [2, 36, 36], N: [-10, 26, 14], R: [140, 40, 29], W: [0, 110], FL: [4, 30, 5] }),
  collar1: pose({ ...VP0, z: 6, sit: 8, yaw: 22, tw: 30, lean: 2, L: [-16, -10, 34], R: [150, 74, 32], W: [-6, 128] }),
  collar2: pose({ ...VP1, z: 11, sit: 5, lean: 12, R: [-32, -20, 38], W: [-54, 8], side: 0 }),
  collar3: pose({ ...VP2, z: 12, sit: 21, lean: 24, R: [-30, -48, 41], W: [-36, -37] }),
  // 처형: 큰 칼을 뒤로 길게 빼고 멈췄다가 목 높이로 한 번에 긋는다
  execute0: pose({ ...VP0, z: -4, sit: 20, yaw: 38, tw: 52, lean: 9, hd: 6, R: [150, -8, 30], W: [118, 26] }),
  execute1: pose({ ...VP1, z: 20, sit: -3, tw: -10, lean: 2, side: -7, R: [-30, 14, 38], W: [-26, 37], FR: [7, -31, 8], FL: [4, 45, 5] }),
  execute2: pose({ ...VP2, ...LOW, z: 20, sit: 0, tw: -24, lean: 6, side: -7, R: [-46, 10, 40], W: [-62, 21], FR: [7, -31, 8], FL: [4, 45, 5], vw: 128 }),
  // 심판: 큰 칼을 하늘로 세우고 높이 떠서 땅까지 가른다
  verdict0: pose({ ...VP0, sit: 26, yaw: 14, tw: 14, lean: 14, hd: 8, R: [10, -14, 30], W: [0, 84] }),
  verdict1: pose({ ...VP0, sit: -3, yaw: 10, tw: 14, lean: -12, hd: 18, L: [-8, 6, 38], N: [-16, 0, 0], R: [10, 100, 37], W: [4, 138], ...AIR }),
  verdict2: pose({ ...VP1, z: 9, sit: 6, lean: 33, hd: 2, R: [-18, -30, 41], W: [-30, -18], ...AIR }),
  verdict3: pose({ ...VP2, z: 14, sit: 31, lean: 26, hd: -24, R: [-6, -46, 41], W: [-8, -37], vw: 128, N: [-66, 0, 0] }),
  // 모래 뿌리기: 칼끝으로 바닥의 재를 퍼 올린다
  sand0: pose({ ...VP0, sit: 27, yaw: 30, tw: 40, lean: 26, hd: -4, L: [-24, -24, 30], R: [70, -70, 35], W: [0, -40] }),
  sand1: pose({ ...VP1, vw: 98, z: 9, sit: 10, tw: 4, lean: 10, R: [4, 10, 38], W: [-6, 48] }),
  // 위협: 발을 구르며 칼끝을 겨눈다
  threat0: pose({ ...VP0, z: -3, sit: 4, yaw: 22, tw: 30, lean: -5, R: [120, 58, 32], W: [-6, 112], FL: [0, 18, 24] }),
  threat1: pose({ ...VP1, vw: 92, z: 10, sit: 17, yaw: 10, tw: 0, lean: 15, R: [10, 6, 33], W: [-46, 36], FL: [2, 34, 5] })
});
/* ---------- 몸이 도는 폭 ---------- 자세마다 [가슴, 골반]이 화면에서 향하는 각. 60이면 등과 오른 어깨가, 90이면 바로 옆, 120이면 가슴이 보인다
   칼은 가슴을 열고 감았다가(120~132) 오른 어깨를 밀어 넣으며 등이 보일 때까지(60~66) 돈다. 닿는 순간은 그 사이(78~84)다. 골반이 먼저 돈다. 88에서 몸통 그림이 바뀌는데, 가장 빠른 칸에 두어 눈에 안 띈다. 얼굴은 suit.gz를 따라 늘 적을 본다 */
const FACE = {
  smash0: [126, 112], smash1: [80, 74], smash2: [62, 70],
  flurry0: [122, 108], flurry1: [82, 78], flurry2: [66, 72], flurry3: [84, 86], flurry4: [114, 104], flurry5: [124, 110], flurry6: [70, 76],
  sweep0: [130, 116], sweep1: [82, 76], sweep2: [62, 70],
  mace0: [126, 114], mace1: [80, 76], mace2: [64, 72],
  helm0: [104, 100], helm1: [118, 106], helm2: [80, 78], helm3: [64, 70],
  collar1: [122, 108], collar2: [80, 76], collar3: [64, 70],
  execute0: [132, 118], execute1: [78, 74], execute2: [64, 70],
  verdict0: [100, 98], verdict1: [116, 104], verdict2: [80, 78], verdict3: [64, 70],
  sand0: [120, 110], sand1: [80, 80], threat0: [116, 106], threat1: [74, 80]
};
for (const k of ['smash2', 'flurry2', 'helm3', 'collar3', 'verdict3']) { PP[k].L = [24, -58, 30]; PP[k].N = [-30, -8, 0]; } // 몸이 다 돌아간 뒤의 방패는 배 앞에 숨는다. 가슴 높이에 두면 머리 뒤에 붙어 보인다
PP.flurry6.R = [0, 0, 37]; PP.flurry6.W = [-6, 14]; PP.execute1.sit = 1; PP.execute2.sit = 3; PP.execute2.R[1] = 14; PP.execute2.R[0] = -56; PP.execute2.W = [-70, 24];
for (const k in FACE) { PP[k].tw = FACE[k][0] - PP[k].vw; PP[k].yaw = FACE[k][1] - PP[k].vw; }
/* ---------- 날 세우기 ---------- 칼은 벨 때 날이 나가는 쪽으로 기운다(ro). 치켜들 때는 0이라 넓은 면이 보이고, 휘두르기 시작하면 기울어 닿을 때 가장 좁다. 끝까지 휘두르고 거둘 때 0으로 돌아온다. 철퇴는 둔기, 모래 뿌리기는 면으로 퍼 올리고, 위협은 겨누기만 하니 안 기울인다 */
const CUT = { smash1: 1, smash2: .9, flurry1: 1, flurry2: .9, flurry3: -1, flurry4: -.8, flurry6: .55, sweep1: 1, sweep2: .8, helm2: 1, helm3: .85, collar2: 1, collar3: .85, execute1: 1, execute2: 1, verdict2: 1, verdict3: .85 };
for (const k in CUT) PP[k].ro = CUT[k];
/* ---------- 순서와 세기 ----------
   tr 자국을 남기는 것: blade 날, shield 방패, foot 발 / wp 손에 드는 것(없으면 칼) / dark 배경을 어둡게(1~3)
   zoom 적을 확대하는 배율 / k 적에게 닿을 때 내 크기(서 있을 때가 1. 다가가면 카메라도 따라가므로 줄지 않는다) / slow 치명타가 닿는 순간 느려지는 시간(밀리초). 치명타가 아니면 안 느려진다
   wind 준비 동작: [자세, 밀리초, { k 적에게 다가간 정도 0~1, lift 뛰어오른 높이, hop 이동 중 튀는 높이, ez 빠르기(없으면 모으기 gather), spin 한 바퀴 돌기, glint 칼끝 빛, coil 같은 자세에서 더 감기, wait 다음 동작까지 기다리는 시간(없으면 밀리초와 같다) }]
   hits 타격마다: pre 앞 동작 / p 닿는 자세, ms 닿기까지 / hs 맞는 순간 멈추는 시간 / pow 적이 밀리는 세기 / lift 적이 뜨는 높이
                  n 무기의 어디로 닿나(0 손잡이, 1 끝, 없으면 .7), at 'neck' 머리 대신 목, 'ankle' 다리의 발목, point 칼끝으로 겨눔, up 몸을 이만큼 올림(방해 스킬만), gap 닿기 전 남기는 틈, edge 방패 한가운데가 아니라 적 쪽 가장자리로 닿음(칠 곳과 숫자가 방패 밖에 보인다), reel 맞은 뒤 비틀거림 / fx 맞는 그림(MFX), a 방향(라디안), snd 소리 / after 닿은 뒤 끝까지 휘두르는 동작 / rest 그다음 숨 / still 긋고 나서 맞기까지 멈춤
   타격이 표보다 많으면 마지막 줄을 되풀이한다. 새 공격 스킬을 더하면 여기에 한 줄 적는다. 없으면 강타의 움직임을 쓴다 */
const MV = {
  strike: { tr: 'shield', zoom: 1.75, k: 1.04, slow: 150, wind: [['strike0', 165, { k: .04 }]], hits: [{ p: 'strike1', n: .8, edge: 1, ms: 68, hs: 40, pow: 1.5, fx: 'bash', a: -.1, snd: 'clang', rest: 80 }], home: 220 },
  shove: { tr: 'shield', zoom: 1.8, k: 1.06, slow: 170, wind: [['shove0', 230, { k: .06, dust: 1 }]], hits: [{ p: 'shove1', n: .9, ms: 88, hs: 55, pow: 2.6, lift: 7, reel: 1, fx: 'upper', a: -1.05, snd: 'push', after: [['shove2', 125, { k: 1, tr: 1 }]], rest: 110 }], home: 260 },
  kick: { tr: 'foot', zoom: 1.6, k: 1, slow: 150, wind: [['kick0', 190, { k: .45, hop: 8 }]], hits: [{ p: 'kick1', at: 'ankle', ms: 52, hs: 40, pow: 1.7, fx: 'kick', a: -.1, snd: 'kick', rest: 75 }], home: 230 },
  smash: { tr: 'blade', zoom: 1.95, k: 1.06, slow: 190, wind: [['smash0', 265, { k: .05 }]], hits: [{ p: 'smash1', n: .4, ms: 80, hs: 60, pow: 2.6, fx: 'cleave', a: 0.62, snd: 'heavy', after: [['smash2', 90, { k: 1, tr: 1 }]], rest: 95 }], home: 260 },
  flurry: { tr: 'blade', zoom: 1.8, k: 1.05, slow: 150, wind: [['flurry0', 160, { k: .4 }]], hits: [
    { p: 'flurry1', n: .5, ms: 54, hs: 25, pow: .9, fx: 'cut', a: 0.5, snd: 'cut', after: [['flurry2', 72, { k: 1, tr: 1 }]], rest: 0 },
    { p: 'flurry3', n: .5, ms: 56, hs: 25, pow: .9, fx: 'cut', a: -0.74, snd: 'cut', after: [['flurry4', 72, { k: 1, tr: 1 }]], rest: 0 },
    { pre: [['flurry5', 125, { k: .72 }]], p: 'flurry6', n: .44, ms: 56, hs: 50, pow: 2, fx: 'stab', a: -0.35, snd: 'stab', rest: 75 }], home: 230 },
  sweep: { tr: 'blade', all: 1, zoom: 1.6, k: 1.02, slow: 170, wind: [['sweep0', 185, { k: .3 }], ['sweep0', 165, { k: .8, spin: 1, ez: 'even' }]], hits: [{ p: 'sweep1', n: .5, ms: 70, hs: 40, pow: 2, fx: 'cross', a: 0.15, snd: 'cut', whoosh: 'sweep', after: [['sweep2', 85, { k: 1, tr: 1 }]], rest: 85 }], home: 250 },
  mace: { tr: 'blade', wp: 'mace', zoom: 1.95, k: 1.06, slow: 190, wind: [['mace0', 245, { k: .14, forge: 1 }]], hits: [{ p: 'mace1', ms: 82, hs: 65, pow: 2.8, lift: 14, fx: 'mace', a: -1.1, snd: 'mace', after: [['mace2', 105, { k: 1, tr: 1 }]], rest: 95 }], home: 270 },
  helm: { tr: 'blade', zoom: 1.95, k: 1.04, slow: 190, wind: [['helm0', 165, { k: .08, dust: 1 }], ['helm1', 215, { k: .72, lift: 40, ez: 'hang' }]], hits: [{ p: 'helm2', aim: 0, n: .38, ms: 72, hs: 55, pow: 2.2, down: 1, fx: 'helm', a: 1.09, snd: 'helm', after: [['helm3', 95, { k: 1, land: 1, tr: 1, dust: 1 }]], rest: 95 }], home: 270 },
  collar: { tr: 'blade', zoom: 1.9, k: 1.06, slow: 190, wind: [['collar0', 135, { k: .8, tap: 1, ez: 'even' }], ['collar1', 195, { k: .78 }]], hits: [{ p: 'collar2', n: .4, ms: 66, hs: 90, pow: 2.3, down: 1, fx: 'cross', a: 0.66, snd: 'heavy', after: [['collar3', 110, { k: 1, tr: 1 }]], rest: 70 }], home: 260 },
  execute: { tr: 'blade', dark: 2, zoom: 1.95, k: 1.08, slow: 220, wind: [['execute0', 260, { k: 0, forge: 1 }], ['execute0', 130, { k: .05, coil: 1, glint: 1 }]], hits: [{ p: 'execute1', aim: 0, n: .34, at: 'neck', ms: 70, still: 150, hs: 75, pow: 2.8, fx: 'execute', a: -0.33, snd: 'exec', after: [['execute2', 230, { k: 1, hold: .18, tr: 1, ez: 'glide', wait: 80 }]], rest: 90 }], home: 300 },
  verdict: { tr: 'blade', dark: 2, zoom: 2.0, k: 1.04, slow: 220, wind: [['verdict0', 210, { k: 0, forge: 1, dust: 1 }], ['verdict1', 260, { k: .68, lift: 52, ez: 'hang', glint: 1 }]], hits: [{ p: 'verdict2', aim: 0, n: .36, ms: 76, hs: 75, pow: 3.4, down: 1, fx: 'verdict', a: 1.16, snd: 'judge', after: [['verdict3', 95, { k: 1, land: 1, tr: 1, dust: 1 }]], rest: 110 }], home: 310 },
  // 피해가 없는 방해 스킬
  sand: { cast: 1, tr: 'blade', zoom: 1.55, k: 1.02, slow: 0, wind: [['sand0', 200, { k: .1 }]], hits: [{ p: 'sand1', up: 13, ms: 62, k: .9, pow: 1, fx: 'sand', a: -.6, snd: 'sand', rest: 185 }], home: 230 },
  threat: { cast: 1, zoom: 1.4, k: 1.05, slow: 0, wind: [['threat0', 205, { k: 0 }]], hits: [{ p: 'threat1', n: 1, gap: 13, point: 1, ms: 66, k: 1, pow: 1.6, fx: 'threat', a: 0, snd: 'roar', rest: 235 }], home: 250 }
};
const mvOf = id => suit.mv[id] || MV[id] || (SK[id] && SK[id].m ? MV.smash : null);

PP.bash = PP.strike1;

/* ---------- 속도와 탄력 ---------- 자세 사이를 고르게 잇지 않는다. 칸마다 자리뿐 아니라 빠르기도 이어받아서, 앞 동작의 힘이 다음 동작으로 넘어간다(빠르기가 툭 꺾이지 않는다)
   gather 모으기: 느리게 시작해 모으고, 끝에서 아주 조금 더 당기며 버틴다 / whip 휘두르기: 갈수록 빨라져 닿는 순간이 가장 빠르다. 골반, 가슴, 팔, 무기 차례로 늦게 터진다
   back 되돌아오기: 천천히 출발해 끝에서 조금 지나쳤다가 제자리 / hang 뛰어오르기: 솟았다가 꼭대기에서 머문다 / spring 풀기(적지 않으면 이것): 받은 힘만큼 지나쳤다가 용수철처럼 한두 번 되돌아와 멈춘다. 먼 관절일수록 늦고 더 출렁인다 */
let BOUNCE = 1; // 움직임 줄이기를 켜면 0. 지나침과 늘어남이 없어진다
const S5 = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * t * (10 - 15 * t + 6 * t * t);
// 관절마다 [휘두를 때(1보다 작으면 길의 그만큼에서 먼저 도착, 크면 갈수록 빨라지는 가파름), 모을 때 늦게 시작하는 정도, 용수철이 가라앉는 정도(1이면 안 출렁임), 용수철의 빠르기, 되돌아올 때 지나치는 정도]
const JOINT = { ro: [.6, 0, 1, 1.1, 0], yaw: [.76, 0, .74, 1.3, .035], x: [.8, 0, .85, 1.1, .02], z: [.84, 0, .8, 1.1, .03], sit: [.84, 0, .6, 1.15, .05], FR: [.85, 0, .9, 1.2, 0], FL: [.8, 0, .9, 1.2, 0], tw: [.84, .03, .7, 1.2, .045], lean: [.86, .03, .68, 1.15, .05], side: [.86, .03, .74, 1.1, .03], hd: [.95, .08, .66, .95, .06], hy: [.9, .05, .8, 1, .03], vw: [.9, 0, .95, 1.1, 0], dx: [.84, 0, .9, 1, .02], dy: [.84, 0, .8, 1, .03], ks: [.84, 0, 1, 1, 0], R: [3.4, .12, .63, 1, .07], L: [2.8, .1, .64, .98, .065], N: [2.9, .14, .6, .9, .08], W: [5.2, .2, .57, .86, .1],
  // 적의 평면 뼈대
  dash: [.9, 0, .7, 1, .05], gy: [.9, 0, .8, 1, .03], z2: [.9, 0, 1, 1, 0], air: [2, 0, .8, 1, 0], step: [.85, 0, .8, 1.1, .03], we: [2.5, .05, .64, 1.05, .06], oe: [2.3, .05, .64, 1.05, .06], wh: [3, .08, .6, .98, .07], oh: [2.6, .08, .6, .98, .07], tip: [3.6, .13, .55, .86, .1], r: [2.8, .05, .58, 1, .08], w: [2.8, .08, .58, 1, .08] }, JOINT0 = [2.6, .05, .66, 1, .05];
const FAST = { shield: { L: [3.9, .26, .6, .95, .07] }, foot: { FR: [4, .2, .8, 1, .04] }, footL: { FL: [4, .18, .8, 1, .04] } }; // 방패로 치거나 발로 찰 때는 그 팔다리가 마지막에 터진다
const END = { spring: 3.2, back: 1.45 }; // 용수철은 적힌 시간에 거의 닿고, 이만큼 곱한 때까지 가라앉는다
function ease1(ez, c, t, ms, a, b, v) { // 한 관절의 자리. t: 지난 시간, v: 물려받은 빠르기(1ms에)
  if (ez === 'spring') { const z = BOUNCE ? c[2] : 1, w = 2.9 * c[3] / ms, e = Math.exp(-z * w * t), d = a - b; if (z >= .999) return b + e * (d + (v + w * d) * t); const k = w * Math.sqrt(1 - z * z); return b + e * (d * Math.cos(k * t) + (v + z * w * d) / k * Math.sin(k * t)); }
  const T = ez === 'back' ? ms * END.back : ms, u = t / T; if (u >= 1) return b; const D = b - a, carry = v * T * u * (1 - u) ** 2;
  if (ez === 'whip') return a + D * (c[0] < 1 ? S5(u / c[0]) : u ** c[0]) + carry;
  if (ez === 'back') { const p = .6 + c[1] * .7, o = BOUNCE * c[4]; return a + D * (u < p ? (1 + o) * S5(u / p) : 1 + o * (1 - S5((u - p) / (1 - p)))) + carry; } // 천천히 출발해 조금 지나쳤다가 제자리
  if (ez === 'glide') return a + D * (1 - (1 - u) ** 2.4); // 긋고 지나가며 스르르 멈춘다
  if (ez === 'even') return a + D * S5(u) + carry; const g = Math.max(0, (u - c[1] * .6) / (.84 - c[1] * .6)); if (ez === 'hang') return a + D * S5(g ** .8) + carry; return a + D * (.94 * S5(g ** 1.06) + .06 * S5((u - .3) / .7)) + carry; // gather
}
function flowPose(A, t) { // A: { from, to, vel, ms, ez }
  const o = {}, ez = A.ez || 'spring', C = k => JOINT[k] && !(k === 'z' && A.to.we) ? JOINT[k] : k === 'z' && A.to.we ? JOINT.z2 : JOINT0; for (const k in A.to) { const b = A.to[k], a = A.from[k] ?? b, v = A.vel && A.vel[k], c = ez !== 'back' && FAST[A.tr] && FAST[A.tr][k] || C(k); o[k] = Array.isArray(b) ? b.map((q, i) => ease1(ez, c, t, A.ms, a[i] ?? q, q, v ? v[i] || 0 : 0)) : typeof b === 'number' ? ease1(ez, c, t, A.ms, a, b, v || 0) : b; } return o;
}
function poseAt(A, now) { // 지금 자세. 다 멈췄으면 목표 자세 그대로
  const t = Math.max(0, now - A.t0), ez = A.ez || 'spring'; if (t >= A.ms * (END[ez] || 1)) return A.to; const P = flowPose(A, t); if (A.hop) { const h = A.hop * Math.sin(Math.min(1, t / A.ms) * 3.1416) ** 2; if (P.dy === undefined) P.air = (P.air || 0) - h; else P.dy -= h; }
  if (ez === 'whip' && A.tr && BOUNCE) { const u = t / A.ms; P.st = 18.2 * u ** 6 * (1 - u); P.stw = A.tr; } return P; // st: 닿기 바로 앞, 가장 빠른 칸에서 때리는 팔이나 다리가 조금 늘어난다(닿을 때는 제 길이). 머리와 무기는 안 늘인다
}
function velAt(A, now, to, ms) { // 지금 빠르기. 휘둘러 닿은 바로 뒤에는 남은 힘을 조금 물려준다(맞히면서 많이 줄었다). 용수철이 간 거리의 10%쯤만 지나치게 묶는다
  const t = now - A.t0, end = A.ez === 'whip' && t >= A.ms - .01; if (end && t > A.ms + 60) return null; const e = end ? A.t0 + A.ms - .02 : now, p = poseAt(A, e - 1), q = poseAt(A, e), k = end ? .3 : 1, o = {}; let any = 0; const cap = (n, s, a0, a1, b1) => { if (!end || !to) return s; const c = FAST[A.tr] && FAST[A.tr][n] || JOINT[n] || JOINT0, m = 2.9 * c[3] / ms * (c[4] * 3 * Math.abs(a1 - a0) + 1.1 * Math.abs(b1 - a1)); return Math.max(-m, Math.min(m, s)); };
  for (const n in q) { const b = q[n], a = p[n]; if (Array.isArray(b)) { o[n] = b.map((v, i) => { const s = cap(n, (v - a[i]) * k, (A.from[n] || b)[i], A.to[n][i], ((to && to[n]) || A.to[n])[i]); if (s) any = 1; return s; }); } else if (typeof b === 'number') { o[n] = cap(n, (b - a) * k, A.from[n] ?? b, A.to[n] ?? b, (to && to[n]) ?? A.to[n] ?? b); if (o[n]) any = 1; } } return any ? o : null;
}

/* ---------- 닿는 자리 ---------- 자세에서 무기 끝, 방패 앞, 발바닥이 발 가운데로부터 화면에서 얼마나 떨어져 보이는지. [오른쪽, 위] */
function mvTip(P, tr, wp, n = 1) { // n: 날의 어디쯤(0 손잡이, 1 끝)
  const J = heroRig(P), q = tr === 'foot' || tr === 'footL' ? V3.add((tr === 'foot' ? J.lR : J.lL)[2], [0, 1, 9]) : tr === 'shield' ? V3.add(V3.add(J.sc, J.nrm, 2), J.su, Math.max(-14, (n - .8) * 70)) : V3.add(J.hR, J.dir, 5 + (suit.wp[wp || 'sword'] - 5) * n); return J.pr(q).slice(0, 2);
}
// 칼 든 팔을 잃으면 같은 길을 방패로 친다
const mvShield = P => ({ ...P, tw: -P.tw, yaw: -P.yaw * .4 + 14, L: [-P.R[0] * .5, Math.max(-60, Math.min(100, P.R[1])), Math.min(38, P.R[2])], N: [-P.R[0] * .3, Math.max(-30, Math.min(60, P.W[1])), 0] });
// 오른 다리를 잃으면 왼발로 찬다
const mvLeft = P => ({ ...P, yaw: -P.yaw, FL: [-P.FR[0], P.FR[1], P.FR[2]], FR: [-P.FL[0], P.FL[1], P.FL[2]] });
// 맞은 부위마다 적이 다르게 꺾인다. p: 'head' 등, down: 위에서 찍혔을 때
function mvHurt(P, p, down, pw) {
  if (P.lean === undefined) return { ...P, r: down ? -.3 : -.8 - Math.min(.4, pw * .12), w: down ? -.8 : .4 }; const k = Math.min(1.3, .6 + pw * .22);
  if (down) return { ...P, lean: -9 * k, sit: 12 * k, step: 2, we: [-22, 46], wh: [-29, 32], tip: [-44, 18], oe: [22, 46], oh: [28, 34] };
  if (p === 'head' || p === 'headA' || p === 'headB') return { ...P, lean: 13 * k, sit: 2 }; if (p === 'leg') return { ...P, lean: -8 * k, sit: 13 * k, step: 6 };
  if (p === 'arm') return { ...P, lean: 12 * k, sit: 5, we: [-6, 52], wh: [6, 40], tip: [16, 22] }; return { ...P, lean: -6 * k, sit: 7 * k, step: 6 * k };
}

/* ---------- 맞는 순간의 그림 ---------- 색은 20색 그대로. fx로 그림을, spray로 튀는 도트를 넣는다. u: 세기(치명타면 커진다), s: 1 오른쪽, -1 왼쪽으로 침 */
const MFX = {
  bash(A, x, y, S, u, s) { A.fx('star', x, y, { r: 15 * u, c: V2, ms: 190 }); A.spray(x, y, 10 * u, S.a, 1.1, 3, [A9, V2, A7], s); },
  push(A, x, y, S, u, s, f) { A.fx('shock', x, y, { r: 22 * u, a: S.a, s, c: V2, ms: 300 }); A.fx('star', x, y, { r: 13 * u, c: A8, ms: 170 }); A.spray(x, y, 12 * u, S.a, .8, 3.6, [A9, V2, A8], s); A.dust(f.x, f.y, 14, s); },
  crit(A, x, y, S, s) { A.fx('star', x, y, { r: 34, c: E5, ms: 210 }); A.fx('star', x, y, { r: 20, c: A9, ms: 150 }); A.fx('cut', x, y, { r: 58, w: 3.4, a: S.a + .5, s, c: E5, ms: 230 }); A.fx('cut', x, y, { r: 58, w: 3.4, a: S.a - 1.07, s, c: E4, ms: 230 }); A.fx('ring', x, y, { r: 30, q: 1, c: E5, ms: 260 }); A.fx('ring', x, y, { r: 48, q: 1, c: E4, ms: 330 }); A.spray(x, y, 34, S.a, 1.5, 6, [E5, E4, E5, A9, E3], s); }, // 치명타: 보통 그림 위에 금빛으로 크게 한 번 더 터진다
  upper(A, x, y, S, u, s, f) { A.fx('cut', x, y, { r: 26 * u, w: 5 * u, a: S.a, s, c: V2, ms: 260 }); A.fx('star', x, y, { r: 16 * u, c: A9, ms: 200 }); A.fx('ring', x, y, { r: 24 * u, q: .7, c: V2, ms: 300 }); A.spray(x, y, 16 * u, S.a, .6, 4, [A9, V2, A8], s); A.dust(f.x, f.y, 8, s); }, // 아래에서 위로 쳐올림
  kick(A, x, y, S, u, s, f) { A.fx('star', x, y, { r: 11 * u, c: E4, ms: 170 }); A.dust(x, f.y, 16, s); A.spray(x, y, 7 * u, S.a - .4, .8, 2.6, [A8, A7, E4], s); },
  cleave(A, x, y, S, u, s) { A.fx('cut', x, y, { r: 34 * u, w: 6 * u, a: S.a, s, c: E4, ms: 260 }); A.fx('star', x, y, { r: 14 * u, c: E5, ms: 180 }); A.spray(x, y, 18 * u, S.a, .7, 4, [E5, E4, A8, B3], s); },
  cut(A, x, y, S, u, s) { A.fx('cut', x, y, { r: 24 * u, w: 3 * u, a: S.a, s, c: E5, ms: 190 }); A.spray(x, y, 7 * u, S.a, .5, 3.4, [A9, E4, B3], s); },
  stab(A, x, y, S, u, s) { A.fx('cut', x + 8 * s, y, { r: 40 * u, w: 4 * u, a: S.a, s, c: E5, ms: 200 }); A.fx('ring', x, y, { r: 14 * u, q: 1.5, c: E4, ms: 220 }); A.spray(x, y, 16 * u, S.a, .35, 5, [E5, A9, B3], s); },
  cross(A, x, y, S, u, s) { A.fx('cut', x, y, { r: 30 * u, w: 5 * u, a: S.a, s, c: E4, ms: 230 }); A.fx('star', x, y, { r: 11 * u, c: A9, ms: 150 }); A.spray(x, y, 13 * u, S.a, .6, 3.8, [E5, E4, A8], s); },
  mace(A, x, y, S, u, s) { A.fx('star', x, y, { r: 24 * u, c: V2, ms: 260 }); A.fx('ring', x, y, { r: 30 * u, q: 1, c: V2, ms: 320 }); A.spray(x, y, 22 * u, S.a, .8, 4.4, [A9, V2, E4, A7], s); },
  helm(A, x, y, S, u, s) { A.fx('star', x, y, { r: 19 * u, c: E4, ms: 220 }); A.fx('ring', x, y, { r: 22 * u, q: .4, c: A8, ms: 280 }); A.spray(x, y, 16 * u, -1.57, 1.5, 3.4, [A8, A7, A6, E4], s); },
  execute(A, x, y, S, u, s) { A.fx('cut', x, y, { r: 95, w: 5 * u, a: S.a, s, c: B3, ms: 420 }); A.fx('star', x, y, { r: 20 * u, c: B3, ms: 260 }); A.spray(x, y, 30 * u, S.a - .5, .7, 5, [B3, B2, E4, A9], s); A.spray(x, y, 14 * u, -1.57, .5, 4, [B3, E5], s); },
  verdict(A, x, y, S, u, s, f) { A.fx('col', x, y, { w: 7 * u, y1: f.y, c: E4, ms: 380 }); A.fx('crack', x, f.y + 3, { r: 46 * u, ms: 900 }); A.fx('ring', x, f.y + 2, { r: 52 * u, q: .28, c: E4, ms: 380 }); A.spray(x, f.y, 34 * u, -1.57, 1.1, 4.6, [E5, E4, E3, A7], s); A.dust(x, f.y, 20, s); },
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
  rays(e, t, dot) { e.L ??= Array.from({ length: 22 }, (_, i) => [i / 22 * 6.28 + Math.random() * .2, .62 + Math.random() * .3]); for (const [a, q] of e.L) { const r0 = e.r * (q + t * .5), r1 = r0 + e.r * .4 * (1 - t); for (let r = r0; r < r1; r += 2) dot(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r, t < .5 ? e.c : A5, r > r0 + (r1 - r0) * .5 && t < .4 ? 2 : 1); } }, // 화면 가장자리에서 맞은 곳으로 모이는 줄
  glint(e, t, dot) { const r = Math.round(e.r * Math.sin(Math.min(1, .3 + t) * 3.14)); for (let i = -r; i <= r; i++) { const c = Math.abs(i) < r * .5 ? A9 : E5; dot(e.x + i, e.y, c); dot(e.x, e.y + i, c); } if (r > 2) dot(e.x - 1, e.y - 1, A9, 3); }
};
