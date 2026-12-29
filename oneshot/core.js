// 잿빛 첨탑 원샷판 - 규칙. 화면과 분리되어 있어 자동 플레이로 밸런스를 잴 수 있다.
const PN = { head: '머리', body: '몸통', arm: '팔', leg: '다리', wing: '날개', pack: '등짐', core: '핵', headA: '늑대머리', headB: '뱀머리' };
const MYP = ['head', 'body', 'arm', 'leg'], HITB = { head: 70, body: 100, arm: 90, leg: 90, wing: 80, pack: 85, core: 60, headA: 75, headB: 75 };
const DMG = 1.42; // 적 피해 보정
const MAIM = 30, maimed = e => EN[e.id].rank === 1 && !!e.parts.arm && e.parts.arm.broken; /* 몸통과 팔이 부서져 늘어난 스킬 피해(%). 둘은 곱한다 */ const CRUSH = 30, crushed = e => !!e.parts.body && e.parts.body.broken, hurtX = e => (crushed(e) ? 1 + CRUSH / 100 : 1) * (maimed(e) ? 1 + MAIM / 100 : 1), hurtUp = e => Math.round((hurtX(e) - 1) * 100); // MAIM: 팔이 부서진 정예가 더 받는 피해(%). 센 공격을 잃은 싸움이 늘어지지 않게 한다. 보스와 팔이 없는 쌍두 키메라에는 없다. 몸통 파괴처럼 내 스킬에만 붙고, 글도 이 숫자를 쓴다

/* ---------- 스킬 ---------- m 계수, cd 재사용, aim: true 부위 지정 / 'leg' 고정 / 'all' 전체 */
const SK = {
  strike: { n: '방패 밀치기', c: '공격', m: 1, cd: 0, aim: true, pose: 'hit', d: '방패로 부위 하나를 밀친다.' },
  guard: { n: '방패 들기', c: '수비', blk: 1, cd: 0, d: '방어력만큼 보호막. 연달아 쓰면 약해진다.' },
  wall: { n: '성벽 세우기', c: '수비', blk: 2, cd: 4, w: 'iron', rampart: 1, d: '큰 보호막. 턴이 끝날 때 남은 보호막의 절반만큼 적을 친다.' },
  execute: { n: '처형', c: '공격', m: 3.3, cd: 4, w: 'exec', aim: 'head', sure: 1, need: '적 체력 60% 이하', nd: '체력 60%↓', ok: (R, B, e) => e.hp <= e.max * .6, pose: 'hit', d: '적의 머리를 반드시 맞힌다. 머리가 없으면 몸통을 친다.' },
  shove: { n: '방패 치기', c: '방해', m: .5, cd: 4, aim: true, stun: 1, pose: 'bash', d: '맞히면 1턴 기절. 예고한 행동을 끊는다.' },
  endure: { n: '견디기', c: '정비', blk: 1.2, heal: .07, cd: 3, d: '방어력보다 조금 두꺼운 보호막, 체력 7% 회복.' },
  smash: { n: '강타', c: '공격', m: 1.8, cd: 2, aim: true, pose: 'hit', d: '부위 하나를 세게 친다.' },
  flurry: { n: '연속 베기', c: '공격', m: .6, hits: 3, cd: 2, aim: true, pose: 'hit', d: '같은 부위를 세 번 벤다.' },
  kick: { n: '발목 걷어차기', c: '방해', m: 1.3, cd: 2, aim: 'leg', weak: 2, pose: 'bash', d: '다리를 찬다. 맞히면 2턴 약화. 다리가 없으면 몸통을 찬다.' },
  sand: { n: '모래 뿌리기', c: '방해', weak: 3, cd: 2, foe: 1, blk: .8, d: '적이 3턴 동안 주는 피해 -30%. 작은 보호막.' },
  threat: { n: '위협', c: '방해', cd: 4, foe: 1, cancel: 1, need: '적이 힘을 모을 때', nd: '힘 모을 때', ok: (R, B, e) => e.intent && e.intent.k === 'prep', d: '힘을 모으는 적을 끊어 처음 행동으로 되돌린다.' },
  block: { n: '방패 막기', c: '수비', blk: 1.8, cd: 1, d: '든든한 보호막.' },
  firstaid: { n: '응급 지혈', c: '정비', heal: .2, cd: 4, clean: 1, d: '체력 20% 회복. 출혈, 중독, 화상을 없앤다.' },
  focus: { n: '집중', c: '정비', cd: 3, focus: 1, blk: 1.2, d: '방어력보다 조금 두꺼운 보호막. 다음 공격의 첫 타격은 반드시 치명타.' },
  sweep: { n: '휩쓸기', c: '공격', m: 1.9, cd: 2, aim: 'all', pose: 'hit', d: '모든 적의 몸통을 벤다. 명중 95%.' },
  tower: { n: '방패 벽', c: '수비', blk: 2.5, cd: 3, w: 'iron', d: '아주 두꺼운 보호막.' },
  mace: { n: '철퇴 반격', c: '공격', m: 2, cd: 2, aim: true, w: 'iron', need: '내 보호막이 있을 때만', nd: '보호막 필요', ok: (R, B) => B.blk > 0, pose: 'bash', d: '방패째 밀어 친다. 쳐도 보호막은 줄지 않는다.' },
  steady: { n: '굳건함', c: '수비', cd: 4, steady: 2, blk: 1, w: 'iron', d: '방어력만큼 보호막, 2턴 동안 받는 피해 -40%.' },
  helm: { n: '투구 깨기', c: '공격', m: 1.7, cd: 2, aim: 'head', acc: 15, w: 'exec', pose: 'hit', d: '머리를 친다. 머리 명중 불이익 절반. 머리가 없으면 몸통을 친다.' },
  collar: { n: '쇄골 강타', c: '공격', m: 1.5, cd: 3, aim: 'arm', weak: 2, w: 'exec', pose: 'hit', d: '팔을 세게 친다. 맞히면 2턴 약화. 팔이 없으면 몸통을 친다.' },
  verdict: { n: '심판', c: '공격', m: 3.2, cd: 4, aim: true, w: 'exec', need: '부서진 부위가 있는 적', nd: '부서진 적만', ok: (R, B, e) => Object.values(e.parts).some(p => p.broken), pose: 'hit', d: '있는 힘껏 내리친다.' }
};
const START = ['strike', 'guard'], POOL = Object.keys(SK).filter(k => !START.includes(k)); // 원정을 시작할 때 가진 스킬. 나머지는 모두 보상과 상인에게서 배운다
const ENG = {
  iron: { n: '철벽', sig: 'wall', s: '맞으면서 이긴다', d: '보호막으로 피해를 막을 때마다 방어력 +1 (전투마다 최대 +5).', t: ['보호막 +15%', '보호막이 있으면 상태이상 면역', '턴이 끝날 때 남은 보호막의 20%만큼 적에게 피해'], cape: [15, 15, 16, 16], mark: 19 },
  exec: { n: '집행자', sig: 'execute', s: '부수고 끝낸다', d: '부위를 부수면 모든 스킬의 재사용 대기 -1, 보호막 +7.', t: ['머리 내구도에 주는 피해 +25%', '기절한 적에게 피해 +40%', '체력 25% 이하 정예도 머리가 부서지면 즉사'], cape: [2, 3, 4, 5], mark: 17 }
};
const FATE = {
  calm: { n: '평온한 하늘', g: '아무 일도 없다', b: '' },
  hungry: { n: '굶주린 원정', g: '증강 선택지 4장', b: '휴식처 회복 절반' },
  rich: { n: '부유한 후원자', g: '잿불 조각 100개로 시작', b: '전투 잿불 -30%' },
  cursed: { n: '저주받은 길', g: '정예가 증강과 유물을 모두 준다', b: '정예가 두 배로 나온다' },
  blood: { n: '피의 서약', g: '상급 증강 하나로 시작', b: '무작위 부위가 다친 채 시작' },
  rush: { n: '무모한 돌격', g: '스킬 보상 선택지 +1', b: '전투마다 적이 먼저 한 번 친다' }
};
const AUG = {
  flesh: { n: '단련된 육체', r: 0, d: '최대 체력 +15%', on: R => grow(R, .15) }, whet: { n: '숫돌', r: 0, d: '공격력 +1', on: R => { R.atk++; } }, stance: { n: '견고한 자세', r: 0, d: '방어력 +2', on: R => { R.def += 2; } },
  eye: { n: '예리한 눈', r: 0, d: '치명타율 +20%', on: R => { R.crit += 20; } }, anatomy: { n: '해부학 지식', r: 0, d: '모든 부위 내구도에 주는 피해 +20%' }, loot: { n: '약탈자', r: 0, d: '전투 잿불 +50%' }, ready: { n: '선제 준비', r: 0, d: '전투 첫 턴에 방어력만큼 보호막' }, camp: { n: '휴식의 달인', r: 0, d: '휴식처에서 쉴 때 최대 체력의 15%만큼 더 회복' },
  quick: { n: '빠른 손', r: 1, d: '모든 스킬 재사용 대기 -1 (최소 1)' }, counter: { n: '반격 태세', r: 1, d: '수비 스킬을 쓴 턴에 적이 때리면 공격력의 70%로 반격(주술 제외)' }, edge: { n: '벼랑 끝', r: 1, d: '체력 40% 이하에서 피해 +35%' }, hunter: { n: '보스 사냥꾼', r: 1, d: '정예와 보스에게 피해 +20%' }, foresight: { n: '의도 읽기', r: 1, d: '적의 다음 행동까지 보인다' }, ward: { n: '부위 보호대', r: 1, d: '적이 노린 내 부위가 받는 피해 -25%' }, tough: { n: '질긴 목숨', r: 1, d: '부상 불이익이 절반' },
  thorn: { n: '가시 방패', r: 1, w: 'iron', d: '보호막이 막은 피해의 40%를 되돌린다' }, brand: { n: '처형인의 낙인', r: 1, w: 'exec', d: '부위를 부수면 다음 공격 피해 +50%' },
  /* 12/23에 더한 것. 빠진 장비 6칸이 하던 일을 나눠 맡는다 */
  opening: { n: '빈틈 찌르기', r: 0, d: '막거나, 힘을 모으거나, 회복하거나, 기절한 적에게 피해 +25%' }, brew: { n: '연금 손재주', r: 0, d: '소모품 효과 +50%' },
  ashmail: { n: '재의 갑옷', r: 1, d: '한 턴에 잃은 체력의 절반만큼 다음 턴 보호막' }, awaken: { n: '각인 각성', r: 1, d: '대표 스킬(성벽 세우기, 처형)의 재사용 대기 -2 (최소 1)' }, leak: { n: '새는 상처', r: 1, d: '턴이 끝날 때 적은 부서진 부위마다 피해 7을 입는다' },
  ram: { n: '방패째로', r: 1, w: 'iron', d: '공격할 때 지금 보호막의 25%만큼 피해를 더한다' }, shatter: { n: '번지는 금', r: 1, w: 'exec', d: '부위를 부수면 그 적의 다른 부위 내구도도 최대치의 절반만큼 깎인다. 부수지는 못한다' }
};
const REL = {
  gaunt: { n: '처형인의 건틀릿', d: '전투마다 처음 부위를 부수면 그 적은 1턴 기절' }, ashblade: { n: '재를 먹는 검', d: '적 셋을 쓰러뜨릴 때마다 공격력 +1' }, heart: { n: '잿불 흉갑', d: '나를 때린 적은 피해 3을 입는다' }, boots: { n: '순례자의 장화', d: '층을 오를 때마다 체력 4% 회복' }, crown: { n: '단장의 투구', d: '머리 체력이 1 밑으로 내려가지 않는다' }, lantern: { n: '정화 등불', d: '전투가 시작될 때 보호막 6. 중독에 걸리지 않는다' }, scale: { n: '연금 저울', d: '상점 가격 -25%' }, fang: { n: '피 묻은 이빨', d: '치명타를 치면 체력 3 회복' },
  wedge: { n: '벌어진 쐐기', d: '전투가 시작될 때 적의 모든 부위 내구도 -20%' }, tags: { n: '인식표 꾸러미', d: '부위를 부술 때마다 체력 4 회복' }, stiletto: { n: '숨긴 단검', d: '전투마다 첫 공격의 첫 타격은 반드시 치명타' }, scout: { n: '척후의 망토', d: '다리가 성할 때 회피율 +12%. 거미줄에 걸리면 못 피한다', on: R => { R.eva = (R.eva || 0) + 12; } },
  robe: { n: '교단의 연금 갑주', d: '적의 행동으로 상태이상에 걸릴 때마다 다음 턴 보호막 +10' }, charm: { n: '잿불 부적', d: '전투마다 한 번, 죽을 피해를 체력 1로 버틴다' }, tools: { n: '의수 장인의 공구함', d: '의수(기계 팔다리) 하나마다 공격력 +2, 방어력 +3. 모닥불에서 성한 팔다리에도 달 수 있다. 팔에 달면 붕대와 회복약을 못 쓴다', on: R => R.pros.forEach(() => limbUp(R)) }
};
const limbUp = R => { R.atk += 2; R.def += 3; }; // 공구함이 있을 때 의수 하나의 몫
const ITEM = {
  bandage: { n: '붕대', p: 25, d: '가장 다친 부위를 40% 채우고 출혈을 멈춘다' }, potion: { n: '회복약', p: 32, d: '전체 체력 25% 회복' }, bomb: { n: '연금 폭탄', p: 35, d: '모든 적에게 피해 12', b: 1 }, acid: { n: '산성 병', p: 35, d: '적이 지금 쓰려는 부위의 내구도 -50%', b: 1 }, kit: { n: '수술 키트', p: 60, d: '잘린 팔이나 다리를 절반 체력으로 되살린다. 그 부위의 최대 체력 -20%' }
};
const PROS = { arm: { n: '연금 화염 의수', g: '팔을 다시 쓰고, 칠 때마다 불타는 피해 2', b: '붕대와 회복약을 쓸 수 없다' }, leg: { n: '태엽 의족', g: '층을 오를 때 피를 흘리지 않고, 보호막도 줄지 않는다', b: '' }, head: { n: '연금 의안', g: '머리 부상이 낫고 다음 행동까지 보인다', b: '머리가 받는 피해 +20%' } };

/* ---------- 적 ---------- k 종류, d 피해, n 횟수, by 쓰는 부위, at 노리는 내 부위, t 예고 글
   예고에는 종류 딱지도 위력 칸도 없다. 글만 읽어도 알 수 있게 쓴다. *붉은 글*: 센 공격(노리는 부위를 꼭 넣고 '힘껏') / _노란 글_: 연타('연달아'), 상태를 거는 주술, 힘 모으기 / ~초록 글~: 막기, 회복 / 색 없음: 약한 공격(힘없이, 툭, 얕게, 가볍게) */
const EN = {
  husk: { n: '재의 형상', hp: 32, parts: { head: .4, body: .5, arm: .25, leg: .35 }, pat: [{ k: 'light', d: 5, by: 'arm', t: '갈라진 손을 힘없이 휘두르려 한다' }, { k: 'light', d: 5, by: 'arm', t: '재를 흘리며 다가와 툭 치려 한다' }, { k: 'heavy', d: 14, by: 'arm', at: 'body', t: '두 팔을 치켜들고 당신의 *몸통을 힘껏* 내려치려 한다' }], tip: '팔을 먼저 부수면 센 공격이 사라진다.' },
  rat: { n: '잿가루 쥐', hp: 19, small: 1, parts: { body: 1 }, pat: [{ k: 'multi', d: 2, n: 3, by: 'body', t: '이빨을 갈며 _연달아_ 물어뜯으려 한다' }], tip: '한 마리씩 빨리 줄여야 한다. 휩쓸기가 잘 듣는다.' },
  starving: { n: '굶주린 원정대원', hp: 36, parts: { head: .55, body: .5, arm: .3, leg: .35 }, pat: [{ k: 'light', d: 5, by: 'head', bleed: 1, t: '이를 딱딱거리며 당신을 얕게 물려 한다' }, { k: 'light', d: 6, by: 'arm', t: '떨리는 손톱으로 얕게 할퀴려 한다' }], low: [{ k: 'prep', by: 'arm', t: '바닥을 짚고 웅크려 _힘을 모은다_' }, { k: 'heavy', d: 15, by: 'arm', at: 'body', t: '두 손으로 당신의 *몸통을 힘껏* 찢으려 한다' }], tip: '체력이 절반이 되면 난폭해진다. 그 전에 팔을 부숴야 한다.' },
  archer: { n: '재의 궁수', hp: 29, parts: { head: .4, body: .5, arm: .5, leg: .25 }, pat: [{ k: 'prep', by: 'arm', draw: 1, t: '화살을 메기고 시위를 당기며 _힘을 모은다_' }, { k: 'heavy', d: 14, by: 'arm', at: 'head', t: '힘껏 당긴 화살로 당신의 *머리를 꿰뚫으려* 한다', shot: 1 }], tip: "시위를 당기는 턴이 기회다. 팔을 부수면 화살이 날아오지 않는다. 기절시켜도 끊긴다." },
  shieldman: { n: '녹슨 방패병', hp: 42, parts: { head: .4, body: .5, arm: .5, leg: .25 }, pat: [{ k: 'guard', b: 9, by: 'arm', t: '녹슨 방패 뒤에 숨어 ~막으려 한다~' }, { k: 'light', d: 6, by: 'arm', t: '방패 너머로 칼을 툭 내밀려 한다' }, { k: 'guard', b: 9, by: 'arm', t: '방패를 바닥에 박고 ~막으려 한다~' }, { k: 'heavy', d: 15, by: 'arm', at: 'arm', t: '칼을 뒤로 빼며 당신의 *팔을 힘껏* 베려 한다' }], tip: "막으려 하는 턴에 쳐야 한다. 그다음 턴에는 보호막에 막힌다. 팔을 부수면 방패도 센 공격도 사라진다." },
  crow: { n: '잿빛 까마귀', hp: 20, small: 1, eva: 15, parts: { body: 1, wing: .5 }, pat: [{ k: 'multi', d: 3, n: 2, by: 'body', t: '허공을 맴돌며 부리로 _연달아_ 쪼려 한다' }], tip: '날개를 부수면 더는 피하지 못한다.' },
  spider: { n: '잿가루 거미', hp: 33, parts: { body: 1, leg: .45 }, pat: [{ k: 'hex', fx: 'web', by: 'leg', t: '끈끈한 재 _거미줄을 뽑아_ 당신을 옭아매려 한다' }, { k: 'heavy', d: 14, by: 'leg', at: 'leg', t: '앞다리를 쳐들고 당신의 *다리를 힘껏* 찍으려 한다' }], tip: '다리를 부수면 거미줄도 센 공격도 사라진다.' },
  maggot: { n: '재 구더기 덩어리', hp: 38, parts: { body: 1 }, burst: 5, pat: [{ k: 'guard', b: 7, by: 'body', t: '몸을 둥글게 말아 ~막으려 한다~' }, { k: 'hex', fx: 'poison', v: 3, by: 'body', t: '배를 부풀려 _독을 뿜으려_ 한다' }, { k: 'light', d: 6, by: 'body', t: '물컹한 몸으로 툭 부딪치려 한다' }], tip: '죽을 때 터진다. 마지막 일격 전에 보호막을 남겨 둬야 한다.' },
  knight: { n: '재에 먹힌 기사', hp: 82, rank: 1, helm: 15, parts: { head: .4, body: .5, arm: .42, leg: .25 }, pat: [{ k: 'prep', by: 'arm', t: '대검을 어깨에 걸치고 _힘을 모은다_' }, { k: 'heavy', d: 17, by: 'arm', at: 'body', t: '대검으로 당신의 *몸통을 힘껏* 내려치려 한다' }, { k: 'guard', b: 12, by: 'arm', t: '대검을 세워 ~막으려 한다~' }, { k: 'multi', d: 6, n: 2, by: 'arm', t: '대검을 좌우로 _연달아_ 휘두를 태세다' }], tip: `팔을 부수면 센 공격과 연타가 사라지고, 적이 받는 스킬 피해가 ${MAIM}% 는다. 투구 때문에 머리는 잘 안 맞고, 다리는 약하다.` },
  porter: { n: '시체 짐꾼', hp: 76, rank: 1, parts: { body: .6, arm: .3, pack: .3 }, pat: [{ k: 'light', d: 6, by: 'body', t: '짐을 추스르며 배로 툭 밀치려 한다' }, { k: 'heavy', d: 15, by: 'arm', at: 'leg', t: '굵은 팔로 당신의 *다리를 힘껏* 내려치려 한다' }], tip: `팔을 부수면 센 공격이 사라지고, 적이 받는 스킬 피해가 ${MAIM}% 는다. 팔은 생각보다 약하다. 등짐을 부수면 잿불이 쏟아진다.` },
  captain: { n: '망령 원정대장', hp: 165, rank: 2, parts: { head: .3, body: .45, arm: .3, leg: .25 }, pat: [{ k: 'light', d: 8, by: 'arm', t: '대검 끝으로 가볍게 찌르며 거리를 재려 한다' }, { k: 'heavy', d: 17, by: 'arm', at: 'body', t: '대검을 양손으로 치켜들고 당신의 *몸통을 힘껏* 베려 한다' }, { k: 'guard', b: 14, by: 'arm', t: '망토를 두르고 칼을 세워 ~막으려 한다~' }], p2: [{ k: 'prep', by: 'arm', t: '드러난 얼굴로 당신을 보며 _힘을 모은다_' }, { k: 'multi', d: 7, n: 3, by: 'arm', t: '대검을 *세 번 연달아 힘껏* 휘두를 태세다' }, { k: 'heavy', d: 18, by: 'arm', at: 'head', t: '대검을 치켜들고 당신의 *머리를 힘껏* 내려치려 한다' }, { k: 'guard', b: 14, by: 'arm', t: '비틀거리며 칼 뒤에서 ~막으려 한다~' }], tip: "절반까지는 머리가 부서지지 않는다. 부순 부위는 3턴 뒤 되살아난다. 팔을 미리 깎아 두었다가 센 공격을 하려는 턴에 부숴야 한다." }
};
const WEAK = { k: 'light', d: 5, by: 'body', t: '부서진 몸으로 들이받으려 한다' };
const INT = { heavy: '센 공격', light: '약한 공격', multi: '연타', guard: '막기', prep: '힘 모으기', hex: '주술', mend: '회복', stun: '기절' };
const isHead = p => p === 'head' || p === 'headA' || p === 'headB', ints = e => e.int2 ? [e.intent, e.int2] : e.intent ? [e.intent] : [];

/* ---------- 도구 ---------- */
function rnd(R) { R.rs = (R.rs + 0x6D2B79F5) | 0; let t = Math.imul(R.rs ^ R.rs >>> 15, 1 | R.rs); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const pick = (R, a) => a[Math.floor(rnd(R) * a.length)], chance = (R, p) => rnd(R) * 100 < p;
function sample(R, a, n) { a = [...a]; const o = []; while (a.length && o.length < n) o.push(a.splice(Math.floor(rnd(R) * a.length), 1)[0]); return o; }
const sum = o => Object.values(o).reduce((a, b) => a + b, 0), clone = o => JSON.parse(JSON.stringify(o));
const has = (R, a) => R.augs.includes(a), rel = (R, a) => R.rels.includes(a), pros = (R, a) => R.pros.includes(a);
const trait = (R, n) => R.lvl >= [3, 5, 7][n - 1];
const partSt = (R, p) => R.hp[p] <= 0 ? 2 : R.hp[p] < R.max[p] / 2 ? 1 : 0;

function newRun(eng, fate, hard, seed) {
  const R = { v: 1, rs: seed | 0, eng, fate, hard: !!hard, floor: 0, atk: 8, def: 12, crit: 5, eva: 0, luck: 5, lvl: 1, exp: 0, gold: fate === 'rich' ? 100 : 20, max: { head: 24, body: 48, arm: 24, leg: 24 }, hp: { head: 24, body: 48, arm: 24, leg: 24 }, sk: START.map(id => ({ id, cd: 0, up: 0 })), augs: [], rels: [], pros: [], bag: { bandage: 1, bomb: 1, ...(hard ? { potion: 1 } : {}) }, fg: 0, seen: [], revive: 1, st: { kill: 0, brk: 0, seal: 0, block: 0, dealt: 0, turns: 0, graze: 0, head: 0, picks: [] }, cause: '' };
  if (fate === 'blood') { addAug(R, pick(R, Object.keys(AUG).filter(a => AUG[a].r === 1 && a !== 'awaken' && (!AUG[a].w || AUG[a].w === eng)))); injure(R, pick(R, MYP)); }
  return R;
}
function grow(R, f) { MYP.forEach(p => { const a = Math.round(R.max[p] * f); R.max[p] += a; if (R.hp[p] > 0) R.hp[p] += a; }); }
function injure(R, p) { R.hp[p] = Math.min(R.hp[p], Math.floor(R.max[p] * .4)); }
function addRel(R, k) { R.rels.push(k); REL[k].on && REL[k].on(R); } // 유물을 얻는 길은 모두 여기로
function addPros(R, p) { R.pros.push(p); if (rel(R, 'tools')) limbUp(R); } // 의수를 다는 길은 모두 여기로
function addAug(R, a) { R.augs.push(a); AUG[a].on && AUG[a].on(R); }
function heal(R, n, B) { // 가장 많이 다친 부위부터. 화상이 있으면 절반
  if (B && B.st && B.st.burn) n *= .5;
  const half = partSt(R, 'body') === 1 && !has(R, 'tough'); if (half) n *= .7; n = Math.round(n); let got = 0;
  while (n > 0) { const p = MYP.filter(q => R.hp[q] > 0 && R.hp[q] < R.max[q]).sort((a, b) => R.hp[a] / R.max[a] - R.hp[b] / R.max[b])[0]; if (!p) break; R.hp[p]++; n--; got++; } return got;
}
const noWound = R => ['arm', 'leg'].some(p => R.hp[p] <= 0 && !pros(R, p)) ? '채울 곳이 없다. 잘린 곳은 수술 키트나 휴식으로 되살린다.' : '다친 곳이 없다.'; // 회복할 데가 없는 까닭
function healDry(R, n, B) { const hp = { ...R.hp }, g = heal(R, n, B); Object.assign(R.hp, hp); return g; } // 실제로 찰 양만 잰다
const healBase = (R, s) => sum(R.max) * SK[s.id].heal * (s.up === 1 ? 1.3 : 1);
const cdOf = (R, s) => { const c = SK[s.id].cd; return c ? Math.max(1, c - (has(R, 'quick') ? 1 : 0) - (has(R, 'awaken') && s.id === ENG[R.eng].sig ? 2 : 0) - (s.up === 2 ? 1 : 0)) : 0; }; // 빠른 손, 각인 각성, 강화를 넣은 재사용 대기
function revive(R) { const p = ['arm', 'leg'].find(q => R.hp[q] <= 0 && !pros(R, q)); if (p) { R.max[p] = Math.round(R.max[p] * .8); R.hp[p] = Math.round(R.max[p] / 2); } return p; } // 되살린 부위는 최대 체력이 80%
const upTxt = (R, up) => { const a = up.filter(l => l % 2 === 0).length; return `레벨 ${R.lvl}(최대 체력 +${up.length * 5}${a ? `, 공격력 +${a}` : ''})`; }; // gainExp에서 는 것
function gainExp(R, n) { const up = []; R.exp += n; while (R.lvl < 7 && R.exp >= R.lvl * 7) { R.exp -= R.lvl * 7; R.lvl++; R.max.head++; R.max.body += 2; R.max.arm++; R.max.leg++; MYP.forEach(p => { if (R.hp[p] > 0) R.hp[p] += p === 'body' ? 2 : 1; }); if (R.lvl % 2 === 0) R.atk++; up.push(R.lvl); } return up; }

/* ---------- 전투 ---------- */
const FLOOR2 = { hp: 1, dmg: 1, eliteHp: .9, eliteDmg: .9, bossHp: .92, bossDmg: .88, duo: .58, late: 1.12, dmgLate: 1.08, lateAt: 17, norm: 1.2 }; // 2구역 보정: 원샷판에는 장비 6칸이 없어 기획서 수치를 조금 낮춘다. duo는 적이 둘일 때 체력, late는 17층부터, norm은 노말에서만 일반 적과 정예의 체력(오르벤과 하드는 그대로)
/* 구역별 난이도. 자동 원정으로 재서 맞춘 값이다(몇 판 해 본 실력, 노말: 1구역 돌파 70%, 그 뒤 2구역 돌파 60%쯤)
   d 적의 피해, h 적의 체력. [일반, 정예, 보스]. 1: 3~10층, 2: 12~20층. ds: 1구역의 쥐와 까마귀 피해(떼로 나와서 조금만), d11, h11: 2구역 첫 적. 1~2층은 배우는 층이라 그대로 둔다
   n 노말, x 하드. 하드는 여기에 체력 1.25배, 피해 1.08배가 더 붙는다. 그렇게 곱한 값이 노말보다 작아지지 않게 할 것 */
const PUSH = {
  n: { d1: [1.65, 1.55, 1.3], h1: [1.25, .94, 1], ds: 1.2, d11: 1.25, h11: 1.15, d2: [1.68, 1.62, 1.85], h2: [1.58, 1.12, 1.38] },
  x: { d1: [1.68, 1.58, 1.35], h1: [1.02, .86, .91], ds: 1.15, d11: 1.2, h11: 1.15, d2: [1.65, 1.6, 1.8], h2: [1.55, 1.1, 1.15] }
};
function push(R, k, id) { const P = PUSH[R.hard ? 'x' : 'n'], E = EN[id], F = R.floor; return F <= 2 ? 1 : F === 11 ? P[k + 11] : F < 11 && E.small ? k === 'd' ? P.ds : 1 : P[k + (F > 10 ? 2 : 1)][E.rank || 0]; }
function mkEnemy(R, id, duo) { const E = EN[id], hp = Math.round(E.hp * push(R, 'h', id) * (R.hard ? 1.25 : 1) * (R.floor > 10 ? [FLOOR2.hp, FLOOR2.eliteHp, FLOOR2.bossHp][E.rank || 0] * (duo ? FLOOR2.duo : 1) * (R.floor >= FLOOR2.lateAt && !E.rank ? FLOOR2.late : 1) * (!R.hard && E.rank !== 2 ? FLOOR2.norm : 1) * (id === 'orben' && R.orb ? .9 : 1) : R.floor <= 2 && !E.rank ? .9 : R.floor >= 7 && !E.rank ? 1.25 : 1)), parts = {}; for (const p in E.parts) { const d = Math.round(hp * E.parts[p]); parts[p] = { d, max: d, broken: false, back: 0 }; } const seq = E.rand ? Array.from({ length: 12 }, () => Math.floor(rnd(R) * E.pat.length)) : null; return { id, n: E.n, seq, hp, max: hp, parts, blk: 0, st: { poison: 0, weak: 0, stun: 0 }, i: 0, intent: null, next: null, phase: 1, dead: false }; }
const newSt = () => ({ bleed: 0, poison: 0, web: 0, weak: 0, burn: 0, vuln: 0, haze: 0 });
function newBattle(R, ids) { const B = { en: ids.map(i => mkEnemy(R, i, ids.length > 1)), blk: 0, turn: 1, st: newSt(), fat: 0, graze: 0, focus: 0, brand: 0, steady: 0, iron: 0, ramp: 0, defd: 0, firstBrk: 0, sealed: 0, loot: 0 }; R.sk.forEach(s => s.cd = 0); if (ids.length > 1 && ids[0] === ids[1]) { B.en[0].n += ' (왼쪽)'; B.en[1].n += ' (오른쪽)'; } if (rel(R, 'lantern')) B.blk += 6; if (has(R, 'ready')) B.blk += R.def; if (rel(R, 'stiletto')) B.focus = 1; if (rel(R, 'wedge')) for (const e of B.en) for (const p in e.parts) e.parts[p].d = Math.max(1, Math.round(e.parts[p].max * .8)); B.en.forEach((e, i) => { if (i) e.i = i; setIntent(R, e); }); return B; }
function patOf(e) { const E = EN[e.id]; if (e.phase === 2) return E.p2; if (E.low && e.hp <= e.max * (E.lowAt || .5)) return E.low; return e.seq ? e.seq.map(i => E.pat[i]) : E.pat; }
const strikes = m => m.k === 'heavy' || m.k === 'multi' || m.k === 'light';
const dmgBase = (R, d, id, rank = EN[id].rank || 0) => d * DMG * push(R, 'd', id) * (R.hard ? 1.08 : 1) * (R.floor > 10 ? [FLOOR2.dmg, FLOOR2.eliteDmg, FLOOR2.bossDmg][rank] * (R.floor >= FLOOR2.lateAt && !rank ? FLOOR2.dmgLate : 1) : R.floor >= 7 && R.floor !== 10 ? 1.15 : 1);
const guardMul = (R, B, at) => (B && B.st && B.st.vuln ? 1.3 : 1) * (B && B.steady ? .6 : 1) * (at && has(R, 'ward') ? .75 : 1); // 맞을 때 붙는 배율. 예고와 실제가 같이 쓴다
const foeDmg = (R, B, e, m) => { // 예고 숫자. 뜻은 하나다: 내 보호막이 이만큼 있으면 이 한 방에 체력이 닳지 않는다. 막지 않으면 이만큼 맞고, 잘린 팔다리 몫만 덜 맞는다(cutTxt)
  const d = Math.max(1, Math.round(dmgBase(R, m.d, e.id) * (e.st.weak ? .7 : 1) * (m.wound && partSt(R, m.at) ? m.wound : 1) * guardMul(R, B, m.at))); return m.at === 'head' && pros(R, 'head') ? Math.round(d * 1.2) : d;
};
const cutTxt = (hp, m) => m.at ? hp[m.at] <= 0 ? '피해의 70%만 몸통이 대신 받는다' : '' : hp.arm <= 0 || hp.leg <= 0 ? '잘린 곳 몫은 70%만 몸통이 받는다' : ''; // 막지 않았을 때 예고보다 덜 맞는 까닭
const weakOf = e => ({ ...WEAK, d: EN[e.id].z === 2 ? 7 : 5 });
function legal(e, m) { return !(e.parts[m.by] && e.parts[m.by].broken); }
function moveAt(e, i) { const P = patOf(e); for (let j = 0; j < P.length; j++) { const m = P[(i + j) % P.length]; if (legal(e, m)) return m; if (m.gap) return weakOf(e); } return e.parts.arm || e.parts.leg ? weakOf(e) : P[i % P.length]; }
function moves(e, i) { const E = EN[e.id]; if (!E.pat2) return [moveAt(e, i)]; const a = [E.pat[i % E.pat.length], E.pat2[i % E.pat2.length]].filter(m => legal(e, m)); return a.length ? a : [weakOf(e)]; } // 머리가 둘이면 의도도 둘
function setIntent(R, e) { const E = EN[e.id]; if (E.lowAt) { const m = e.hp <= e.max * E.lowAt; if (m && !e.mad) e.i = 0; e.mad = m; } [e.intent, e.int2] = moves(e, e.i); e.int2 ??= null; e.next = moves(e, e.i + 1)[0]; }
const alive = B => B.en.filter(e => !e.dead);
const leakOf = e => 7 * Object.values(e.parts).filter(P => P.broken).length; // 새는 상처가 턴 끝에 줄 피해
function nextMoves(e, B, R) { // B를 주면 동료의 회복까지 센다. 내가 아무것도 바꾸지 않으면 다음 턴에 뜰 예고. enemyAct와 endTurn의 순서를 복사본에 그대로 따른다. 터져 죽을 적은 없다
  if (ints(e).some(m => m.boom)) return []; const q = clone(e), L = (B ? alive(B) : [e]).map(x => ({ x, hp: x.hp })), me = L.find(o => o.x === e);
  for (const o of L) { // 적이 움직이는 차례대로. 앞선 동료의 회복은 내 차례 전에, 뒤의 회복은 그다음에 든다
    if (o === me) { q.hp = me.hp; if (q.st.stun) { q.st.stun--; if (q.i >= 0 && moveAt(q, q.i).draw) q.i--; } }
    if (!o.x.st.stun) for (const m of ints(o.x)) if (m.k === 'mend') { const t = [...L].sort((a, b) => a.hp / a.x.max - b.hp / b.x.max)[0]; t.hp = Math.min(t.x.max, t.hp + m.v); }
  }
  q.hp = me.hp; if (R && has(R, 'leak') && leakOf(q)) { const r = clone(R), b = { en: [q], loot: 0, st: {} }; hurtEnemy(r, b, q, leakOf(q), Stepper(r, b, true), { raw: 1 }); if (q.dead) return []; } for (const p in q.parts) { const P = q.parts[p]; if (P.back && --P.back === 0) P.broken = false; } q.i++; setIntent(null, q); return q.st.stun ? [{ k: 'stun' }] : ints(q);
}
const tipOf = (e, alone) => alone && EN[e.id].tip1 || EN[e.id].tip, moveTxt = (m, alone) => alone && m.t1 || m.t; // alone: 곁에 다른 적이 없을 때의 글

function atkOf(R, B) { const a = partSt(R, 'arm'), soft = has(R, 'tough') ? .5 : 1; let x = R.atk; if (a === 1) x *= 1 - .3 * soft; if (a === 2 && !pros(R, 'arm')) x *= 1 - .5 * soft; if (has(R, 'edge') && sum(R.hp) <= sum(R.max) * .4) x *= 1.35; return x; }
function blkOf(R, B, s) { const K = SK[s.id], leg = partSt(R, 'leg'); let x = (R.def + B.iron) * K.blk * (s.up === 1 ? 1.3 : 1); if (R.eng === 'iron' && trait(R, 1)) x *= 1.15; if (leg && !pros(R, 'leg')) x *= 1 - .2 * (has(R, 'tough') ? .5 : 1); x *= [1, .75, .55, .4][Math.min(3, B.fat)]; return Math.round(x); }
function aimPart(K, e, part) { if (K.aim === 'all') return 'body'; const w = K.aim === true ? part : K.aim === 'head' && !e.parts.head ? ['headA', 'headB'].find(p => e.parts[p] && !e.parts[p].broken) : K.aim; return e.parts[w] && !e.parts[w].broken ? w : 'body'; }
function targets(s, e) { // 스킬 s로 적 e에게서 누를 수 있는 부위. 성한 부위가 없으면 부서진 몸통이라도 칠 수 있다
  const K = SK[s.id]; if (!K.m || e.dead) return []; if (K.aim !== true) return [aimPart(K, e)]; const a = Object.keys(e.parts).filter(p => !e.parts[p].broken); return a.length ? a : ['body'];
}
function preview(R, B, s, e, part) { // 카드 s로 적 e의 part를 치면
  const K = SK[s.id], p = aimPart(K, e, part), E = EN[e.id]; let hit = K.aim === 'all' ? 95 : HITB[p] || 100;
  const still = e.st.stun || (e.parts.leg && e.parts.leg.broken) || (e.parts.wing && e.parts.wing.broken);
  if (K.aim !== 'all' && !still) hit -= E.eva || 0; if (isHead(p)) { if (E.helm) hit -= E.helm; if (partSt(R, 'head') === 1) hit -= 10; } hit += K.acc || 0;
  if (B.st.web) hit -= 20; hit -= 5 * (B.st.haze || 0); if (K.sure || B.graze >= 3) hit = 100; hit = Math.max(5, Math.min(100, hit));
  let d = atkOf(R, B) * K.m * (s.up === 1 ? 1.3 : 1); if (B.st.weak) d *= .7; if (B.brand & 1) d *= 1.5; d *= hurtX(e); if (has(R, 'hunter') && E.rank) d *= 1.2; if (R.eng === 'exec' && trait(R, 2) && e.st.stun) d *= 1.4; if (has(R, 'opening') && ints(e).every(m => ['guard', 'prep', 'mend', 'stun'].includes(m.k))) d *= 1.25; if (has(R, 'ram')) d += B.blk * .25 / (K.hits || 1); /* 여러 번 치면 나눠 더한다 */ if (pros(R, 'arm')) d += 2; if (E.res && E.res[p]) d *= E.res[p];
  d = Math.max(1, Math.round(d)); const crit = B.focus ? 100 : Math.min(75, R.crit), n = K.hits || 1; let pd = d; if (has(R, 'anatomy')) pd *= 1.2; if (isHead(p) && R.eng === 'exec' && trait(R, 1)) pd *= 1.25; pd = Math.round(pd);
  const P = e.parts[p], armor = p === 'head' && e.id === 'captain' && e.phase === 1;
  let turns = false; if (E.renew && e.phase === 1) { let h = e.hp, k = e.blk; for (let i = 0; i < n && !turns; i++) { h -= Math.max(0, d - k); k = Math.max(0, k - d); turns = h > 0 && h <= e.max / 2; } } // 이 공격으로 변신하면 부위가 되살아난다
  return { part: p, hit, dmg: d, net: Math.max(0, d * n - e.blk), n, graze: Math.max(1, Math.round(d / 2)), gpd: Math.max(1, Math.round(pd / 2)), crit, pd, armor, turns, breaks: !turns && !armor && P && !P.broken && pd * n >= P.d, seals: !turns && !armor && P && pd * n >= P.d && ints(e).some(m => m.by === p && m.k !== 'stun') && !e.st.stun, kill: d * n >= e.hp + e.blk };
}
const usable = (R, B, s, e) => s.cd === 0 && (!SK[s.id].ok || alive(B).some(x => (!e || x === e) && SK[s.id].ok(R, B, x)));

function Stepper(R, B, quiet) { const ev = []; const say = (t, o = {}) => { if (!quiet) ev.push({ t, ...o, v: { B: clone(B), hp: { ...R.hp }, max: { ...R.max } } }); }; say.ev = ev; return say; }
function hurtEnemy(R, B, e, d, say, o = {}) {
  if (e.dead) return; const E = EN[e.id]; let b = 0; if (!o.raw && e.blk) { b = Math.min(e.blk, d); e.blk -= b; d -= b; } e.hp = Math.max(0, e.hp - d); R.st.dealt += d; say('hit', { e: B.en.indexOf(e), dmg: d, ab: b, ...o });
  if (E.p2 && e.phase === 1 && e.hp <= e.max / 2 && e.hp > 0) { e.phase = 2; e.i = 0; e.blk = 0; if (E.renew) for (const p in e.parts) Object.assign(e.parts[p], { d: e.parts[p].max, broken: false, back: 0 }); setIntent(R, e); if (E.turn) { e.next = e.intent; e.intent = { k: 'prep', turn: 1, t: E.turn }; e.i = -1; } /* 변하는 턴에는 때리지 않고, 첫 공격은 다음 턴 예고에 먼저 보인다 */ say('phase', { e: B.en.indexOf(e), txt: E.p2t || '부러진 투구가 떨어진다' }); if (E.renew) say('note', { txt: `${e.n}의 부위가 모두 새로 돋았다` }); if (e.st.stun) e.intent = { k: 'stun', t: '비틀거리느라 움직이지 못한다' }; }
  if (e.hp <= 0) killEnemy(R, B, e, say);
}
function killEnemy(R, B, e, say) { if (e.dead) return; e.dead = true; e.hp = 0; R.st.kill++; if (rel(R, 'ashblade') && R.st.kill % 3 === 0) R.atk++; say('die', { e: B.en.indexOf(e) }); B.en.forEach(x => { if (x !== e) x.n = EN[x.id].n; }); if (EN[e.id].burst) { say('note', { txt: '구더기 덩어리가 터진다' }); hurtMe(R, B, EN[e.id].burst, null, say, e, '구더기의 폭발'); } }
function breakPart(R, B, e, p, say) {
  const P = e.parts[p], E = EN[e.id], i = B.en.indexOf(e); P.broken = true; P.d = 0; R.st.brk++; if (isHead(p)) R.st.head++; if (E.rank === 2) P.back = 3; if (has(R, 'brand')) B.brand |= 2; if (R.eng === 'exec') { R.sk.forEach(s => { if (s.cd > 0) s.cd--; }); B.blk += 7; }
  if (has(R, 'shatter')) for (const q in e.parts) { const Q = e.parts[q]; if (q !== p && !Q.broken && !(q === 'head' && e.id === 'captain' && e.phase === 1)) Q.d = Math.max(1, Q.d - Math.round(Q.max * .5)); }
  say('break', { e: i, part: p }); if (rel(R, 'tags')) { const g = heal(R, 4, B); if (g) say('heal', { n: g }); } if (p === 'pack') { B.loot += 30; say('note', { txt: '등짐이 터지며 잿불 조각이 쏟아진다' }); }
  if (p === 'core') { killEnemy(R, B, e, say); return; }
  if (isHead(p)) { if (!E.rank || (E.rank === 1 && R.eng === 'exec' && trait(R, 3) && e.hp <= e.max * .25)) { killEnemy(R, B, e, say); return; } if (p === 'head') e.st.stun = Math.max(e.st.stun, E.rank === 2 ? 1 : 2); }
  if (rel(R, 'gaunt') && !B.firstBrk) { B.firstBrk = 1; e.st.stun = Math.max(e.st.stun, 1); }
  if (!e.dead && ints(e).some(m => m.by === p)) sealIntent(R, B, e, say, `${PN[p]} 파괴`, p);
  if (p === 'arm' && !e.dead && maimed(e)) say('note', { txt: `이제 적이 받는 스킬 피해 +${hurtUp(e)}%` });
}
function sealIntent(R, B, e, say, why, p) { // p가 있으면 그 부위가 맡은 의도만 끊는다. 막은 피해는 남는 약공을 뺀 값
  const L = ints(e), cut = L.filter(m => m.k !== 'stun' && (!p || m.by === p)); if (!cut.length) return; const left = L.filter(m => !cut.includes(m));
  const hurt = x => x.d && (strikes(x) || x.k === 'hex') ? Math.round(foeDmg(R, B, e, x)) * (x.n || 1) : 0, n = Math.max(0, cut.reduce((a, m) => a + hurt(m), 0) - (e.st.stun || why === '기절' || left.length ? 0 : hurt(weakOf(e))));
  B.sealed += n; R.st.seal += n; say('seal', { e: B.en.indexOf(e), k: INT[cut[0].k], n, why, stun: !!e.st.stun, w: cut.map(m => L.indexOf(m)), left: left.length > 0 }); e.int2 = null; e.intent = e.st.stun ? { k: 'stun', t: '비틀거리느라 움직이지 못한다' } : left[0] || { ...weakOf(e), sealed: 1 };
}
const roll = R => q => chance(R, q.hit) ? chance(R, q.crit) ? 2 : 1 : 0; // 타격 하나의 결과: 0 스침, 1 맞음, 2 치명타
function swing(R, B, s, ei, part, say, out = roll(R)) { // 스킬 하나의 모든 타격. 실제 공격, 화면의 노란 칸(ui.js rollOut), 확률(odds)이 모두 이것을 쓴다. out만 바꿔 끼운다
  const K = SK[s.id]; for (const x of K.aim === 'all' ? alive(B) : [B.en[ei]]) for (let h = 0; h < (K.hits || 1) && !x.dead; h++) {
    const q = preview(R, B, s, x, part); if (h) say('swing', {}); const o = out(q, x);
    const c = o > 1, mul = c ? 1.5 : 1, P = x.parts[q.part]; if (o) B.graze = 0; else { B.graze++; R.st.graze++; }
    if (!q.armor && P && !P.broken) P.d = Math.max(0, P.d - (o ? Math.round(q.pd * mul) : q.gpd)); /* 스치면 체력도 부위 내구도도 절반(반올림, 적어도 1). 그래서 스쳐서 부서질 수도 있다 */ hurtEnemy(R, B, x, o ? Math.round(q.dmg * mul) : q.graze, say, o ? { part: q.part, crit: c } : { part: q.part, graze: 1 }); if (c && rel(R, 'fang')) heal(R, 3, B); if (!x.dead && !q.armor && P && !P.broken && P.d <= 0) breakPart(R, B, x, q.part, say);
    if (o) { /* 기절과 약화는 제대로 맞아야 걸린다 */ if (!x.dead && K.stun) { x.st.stun = Math.max(x.st.stun, 1); sealIntent(R, B, x, say, '기절'); x.intent = { k: 'stun', t: '비틀거리느라 움직이지 못한다' }; x.int2 = null; } if (!x.dead && K.weak) x.st.weak = Math.max(x.st.weak, K.weak); }
    B.focus = 0;
  }
}
function odds(R, B, s, ei, part, ok) { // 이 스킬을 쓰면 ok(적, 부위 상태)가 될 확률(%). 타격마다 스침·맞음·치명타를 모두 갈라 swing에 돌려 더한다. 스쳐서 쓰러지거나 부서지는 것, 세 번 스친 뒤 반드시 맞는 것도 들어간다
  let sum = 0; const at = aimPart(SK[s.id], B.en[ei], part), todo = [[]];
  while (todo.length) { const way = todo.pop(), r = clone(R), b = clone(B); let i = 0, p = 1; const did = [];
    swing(r, b, s, ei, part, Stepper(r, b, true), q => { const h = q.hit / 100, c = q.crit / 100, P = [1 - h, h * (1 - c), h * c]; let k = way[i++]; if (k === undefined) { const L = [0, 1, 2].filter(o => P[o] > 0); k = L[0]; for (const o of L.slice(1)) todo.push([...did, o]); } did.push(k); p *= P[k]; return k; });
    if (ok(b.en[ei], b.en[ei].parts[at] || {})) sum += p; }
  const n = Math.round(sum * 100); return sum > .9999999 ? 100 : Math.max(1, Math.min(99, n));
}
function useSkill(R, B, si, ei, part, quiet) {
  const s = R.sk[si], K = SK[s.id], say = Stepper(R, B, quiet), e = B.en[ei] && !B.en[ei].dead ? B.en[ei] : alive(B)[0]; R.st.turns++; // 스킬 하나가 한 턴이다. 쓰러뜨린 턴도 센다
  say('card', { id: s.id, pose: K.pose || (K.blk ? 'guard' : 'idle') });
  if (K.m) { swing(R, B, s, B.en.indexOf(e), part, say); B.brand >>= 1; B.fat = 0; } /* 낙인: 1은 이번 공격에 쓸 것, 2는 이번 공격에서 새로 켜진 것. 쓴 것은 지우고 새것은 다음 공격으로 넘긴다 */
  if (K.blk) { const b = blkOf(R, B, s); B.blk += b; if (K.c === '수비') { B.fat++; B.defd = 1; } say('block', { n: b }); }
  if (K.rampart) B.ramp = 1; if (K.steady) B.steady = K.steady; if (K.focus) B.focus = 1; if (K.clean) { B.st.bleed = 0; B.st.poison = 0; B.st.burn = 0; } if (K.heal) { const g = heal(R, healBase(R, s), B); say('heal', { n: g }); }
  if (K.foe) { if (K.weak) { e.st.weak = K.weak; say('note', { txt: `${e.n}의 눈에 재가 들어갔다. 약화 ${K.weak}턴` }); } if (K.cancel) { sealIntent(R, B, e, say, '위협', e.intent.by); e.i = -1; } }
  if (K.cd) s.cd = cdOf(R, s) + 1;
  if (alive(B).length && !dead(R)) endTurn(R, B, say); return say.ev;
}
const dead = R => R.hp.head <= 0 || R.hp.body <= 0;
function hurtPart(R, B, p, d, say, src, from) { // from: 잘린 곳이 맞을 몫이 몸통으로 넘어온 것이면 그 부위
  if (d <= 0) return; if (p === 'head' && pros(R, 'head')) d = Math.round(d * 1.2);
  if ((p === 'arm' || p === 'leg') && R.hp[p] <= 0) { hurtPart(R, B, 'body', Math.round(d * .7), say, src, p); return; }
  const vital = p === 'head' || p === 'body', was = R.hp[p]; let now = was - d; if (now <= 0 && vital && (B.keep ? B.keep.includes(p) : was >= R.max[p] / 2)) now = 1; if (now <= 0 && vital && rel(R, 'charm') && !B.charm && !(p === 'head' && rel(R, 'crown'))) { B.charm = 1; now = 1; if (B.keep) B.keep.push(p); say('note', { txt: '잿불 부적이 죽음을 대신 받았다' }); } if (p === 'head' && rel(R, 'crown')) now = Math.max(1, now); R.hp[p] = Math.max(0, now); if (from && was > 0) { B.over = B.over || {}; B.over[from] = (B.over[from] || 0) + (now <= 0 ? d : was - now); } if (vital && was > 0 && now <= 0) B.past = -now; /* over: 이 싸움에서 넘어온 몫, past: 쓰러뜨린 타격이 남긴 피해. cutLoss가 쓴다 */ B.lost = (B.lost || 0) + was - R.hp[p]; say('phit', { part: p, dmg: was - R.hp[p], dot: src === '출혈' || src === '중독' ? src : '', crit: vital && R.hp[p] === 1 && was > 1 }); if (R.hp[p] === 0) { say('pbreak', { part: p }); if (vital && !R.cause) { R.cause = src; R.by = B && B.by || ''; } }
}
const cutLoss = (R, B) => { const o = B && B.over || {}, L = ['arm', 'leg'].filter(p => o[p] && !pros(R, p)); return R.hp.body <= 0 && R.cause !== '출혈' && R.cause !== '중독' && L.reduce((a, p) => a + o[p], 0) > (B.past || 0) ? L : []; }; // 잘린 팔다리의 몫을 몸통이 대신 받지 않았으면 이번에 안 쓰러졌을 때, 그 부위들. 진 화면의 도움말이 쓴다
function hurtMe(R, B, d, at, say, e, src) {
  B.by = e ? e.id : ''; /* 지금 나를 다치게 하는 적. 쓰러지면 R.by에 남아 진 화면의 도움말이 된다 */ d = Math.max(1, Math.round(d * guardMul(R, B, at))); const b = Math.min(B.blk, d); B.blk -= b; d -= b; R.st.block += b;
  if (b) { say('soak', { n: b, all: d === 0 }); if (R.eng === 'iron' && B.iron < 5) B.iron++; if (has(R, 'thorn') && e && !e.dead) hurtEnemy(R, B, e, Math.max(1, Math.round(b * .4)), say, { raw: 1, thorn: 1 }); }
  B.keep = ['head', 'body'].filter(q => R.hp[q] >= R.max[q] / 2); /* 이 타격 하나가 끝날 때까지 1은 남는 곳. 몫이 나뉘어 들어오고 잘린 팔다리 몫이 몸통으로 넘어와도 한 방이다 */
  if (d > 0) { if (at) hurtPart(R, B, at, d, say, src); else { const a = Math.round(d * .25), c = Math.round(d * .25); hurtPart(R, B, 'body', d - a - c, say, src); hurtPart(R, B, 'arm', a, say, src); hurtPart(R, B, 'leg', c, say, src); } } B.keep = null;
  if (e && !e.dead && rel(R, 'heart')) hurtEnemy(R, B, e, 3, say, { raw: 1, thorn: 1 }); return d;
}
function enemyAct(R, B, e, say) {
  if (e.st.stun) { e.st.stun--; if (e.i >= 0 && moveAt(e, e.i).draw) e.i--; /* 힘을 모으던 중이면 처음부터 다시 모은다 */ say('note', { txt: `${e.n}은(는) 움직이지 못한다`, e: B.en.indexOf(e), stun: 1 }); return; }
  for (const m of ints(e)) if (m.k !== 'stun' && !e.dead && !dead(R)) enemyMove(R, B, e, m, say);
}
const STN = { burn: v => `화상 ${v}턴. 회복 절반`, weak: v => `약화 ${v}턴. 주는 피해 -30%`, vuln: v => `취약 ${v}턴. 내가 받는 피해 +30%` };
function hexMe(R, B, m, imm, say, id) { // 나에게 거는 나쁜 상태
  if (imm) return say('note', { txt: '보호막이 주술을 막았다' });
  if (!(m.fx === 'poison' && rel(R, 'lantern'))) B.ill = 1; if (m.fx === 'web') { B.st.web = 2; return say('status', { txt: '거미줄에 걸렸다. 명중 -20%' }); }
  if (m.fx === 'poison') { if (rel(R, 'lantern')) return say('note', { txt: '정화 등불이 독을 태운다' }); B.from = { ...B.from, poison: id }; B.st.poison = Math.min(6, B.st.poison + m.v); return say('status', { txt: `중독 ${B.st.poison}. 턴 끝마다 몸통 피해` }); }
  B.st[m.fx] = Math.max(B.st[m.fx] || 0, m.v); say('status', { txt: STN[m.fx](m.v - 1) }); // 이번 턴이 끝나며 1 줄어든다
}
function enemyMove(R, B, e, m, say) {
  const i = B.en.indexOf(e), E = EN[e.id]; say('eact', { e: i, k: m.k, txt: m.t, shot: m.shot, toss: m.toss, fx: m.fx }); const src = `${e.n}의 ${INT[m.k]}${m.at ? ` (${PN[m.at]})` : ''}`, imm = R.eng === 'iron' && trait(R, 2) && B.blk > 0, w = (e.st.weak ? .7 : 1) * (m.wound && partSt(R, m.at) ? m.wound : 1);
  if (strikes(m)) for (let h = 0; h < (m.n || 1) && !dead(R) && !e.dead; h++) { if (h) say('eswing', { e: i }); if (R.eva && !pros(R, 'leg') && partSt(R, 'leg') === 0 && !B.st.web && chance(R, R.eva)) { say('dodge', {}); continue; } const got = hurtMe(R, B, dmgBase(R, m.d, e.id) * w, m.at, say, e, src); if (got && m.bleed && !imm) B.ill = 1, B.from = { ...B.from, bleed: e.id }, B.st.bleed = Math.min(5, B.st.bleed + m.bleed); if (got && m.haze && !imm) B.ill = 1, B.st.haze = Math.min(4, (B.st.haze || 0) + 1); }
  if (m.k === 'guard') for (const x of m.all ? alive(B) : [e]) { x.blk = m.b; say('eblock', { e: B.en.indexOf(x), n: m.b }); }
  if (m.k === 'mend') { const x = alive(B).sort((a, b) => a.hp / a.max - b.hp / b.max)[0], n = Math.min(m.v, x.max - x.hp); x.hp += n; say('emend', { e: B.en.indexOf(x), n }); }
  if (m.k === 'hex') { if (m.d) hurtMe(R, B, dmgBase(R, m.d, e.id) * w, null, say, e, src); if (!dead(R)) hexMe(R, B, m, imm, say, e.id); }
  if (E.aura && e.phase === 2 && !m.turn && !imm && !dead(R)) { const on = B.st[E.aura]; B.st[E.aura] = Math.max(on, 2); if (!on) B.ill = 1, say('status', { txt: '몸에서 번진 불길이 옮겨붙는다. 화상' }); }
  if (B.ill) { B.ill = 0; if (rel(R, 'robe')) B.next = (B.next || 0) + 10; }
  if (B.defd && strikes(m) && has(R, 'counter') && !e.dead && !dead(R)) hurtEnemy(R, B, e, Math.round(atkOf(R, B) * .7), say, { raw: 1, thorn: 1 });
  if (m.boom && !e.dead && !dead(R)) { say('note', { txt: `${e.n}이(가) 약병과 함께 터진다` }); killEnemy(R, B, e, say); }
}
function endTurn(R, B, say) {
  for (const e of alive(B)) if (!e.st.stun) e.blk = 0;
  for (const e of [...B.en]) { if (dead(R)) break; if (!e.dead) enemyAct(R, B, e, say); } if (dead(R)) return;
  if (B.ramp) { B.ramp = 0; const d = Math.round(B.blk / 2); if (d) for (const e of alive(B)) hurtEnemy(R, B, e, d, say, { raw: 1, thorn: 1 }); }
  if (R.eng === 'iron' && trait(R, 3) && B.blk > 4) for (const e of alive(B)) hurtEnemy(R, B, e, Math.round(B.blk * .2), say, { raw: 1, thorn: 1 });
  if (has(R, 'leak')) for (const e of alive(B)) { const n = leakOf(e); if (n) hurtEnemy(R, B, e, n, say, { raw: 1, thorn: 1 }); }
  if (B.st.bleed) { B.by = B.from && B.from.bleed; hurtPart(R, B, 'body', B.st.bleed, say, '출혈'); B.st.bleed--; } if (B.st.poison && !dead(R)) { B.by = B.from && B.from.poison; hurtPart(R, B, 'body', B.st.poison, say, '중독'); B.st.poison--; } if (dead(R)) return;
  if (B.st.web) B.st.web--; for (const k of ['weak', 'burn', 'vuln']) if (B.st[k]) B.st[k]--; if (B.steady) B.steady--;
  for (const e of alive(B)) { if (e.st.weak) e.st.weak--; for (const p in e.parts) { const P = e.parts[p]; if (P.back && --P.back === 0) { P.broken = false; P.d = Math.round(P.max * .7); say('note', { txt: `재가 모여 ${e.n}의 ${PN[p]}이(가) 되살아난다` }); } } e.i++; setIntent(R, e); if (e.st.stun) { e.intent = { k: 'stun', t: '아직 정신을 못 차려 움직이지 못한다' }; e.int2 = null; } }
  B.blk = Math.floor(B.blk / 2); const more = (B.next || 0) + (has(R, 'ashmail') ? Math.round((B.lost || 0) / 2) : 0); B.next = B.lost = 0; if (more) { B.blk += more; say('gain', { n: more }); } B.defd = 0; R.sk.forEach(s => { if (s.cd > 0) s.cd--; }); B.turn++; say('turn', {});
}
const brew = R => has(R, 'brew') ? 1.5 : 1; // 연금 손재주
const itemTxt = (R, k) => brew(R) === 1 ? ITEM[k].d : { bandage: '가장 다친 부위를 60% 채우고 출혈을 멈춘다', potion: '전체 체력 38% 회복', bomb: '모든 적에게 피해 18', acid: '적이 지금 쓰려는 부위의 내구도 -75%', kit: '잘린 팔이나 다리를 체력 4분의 3으로 되살린다. 그 부위의 최대 체력 -20%' }[k];
function useItem(R, B, id) { const say = Stepper(R, B || { en: [] }); if (!R.bag[id]) return null; const no = (id === 'bandage' || id === 'potion') && pros(R, 'arm'); if (no) return '화염 의수를 단 몸은 붕대와 회복약을 받지 않는다.'; if (ITEM[id].b && !B) return '전투에서만 쓸 수 있다.';
  if (id === 'kit') { const p = revive(R); if (!p) return '되살릴 부위가 없다.'; R.hp[p] = Math.round(R.max[p] * .5 * brew(R)); say('heal', { n: R.hp[p] }); }
  if (id === 'bandage') { const p = MYP.filter(q => R.hp[q] > 0).sort((a, b) => R.hp[a] / R.max[a] - R.hp[b] / R.max[b])[0]; if (R.hp[p] >= R.max[p] && !(B && B.st.bleed)) return noWound(R); const g = Math.min(R.max[p] - R.hp[p], Math.round(R.max[p] * (B && B.st.burn ? .2 : .4) * brew(R))); R.hp[p] += g; if (B) B.st.bleed = 0; say('heal', { n: g }); }
  if (id === 'potion') { const g = heal(R, sum(R.max) * .25 * brew(R), B); if (!g) return noWound(R); say('heal', { n: g }); }
  if (id === 'bomb') for (const e of alive(B)) hurtEnemy(R, B, e, 12 * brew(R), say, { part: 'body', toss: 1 });
  if (id === 'acid') { const e = alive(B)[0], by = e.intent && e.parts[e.intent.by] && !e.parts[e.intent.by].broken ? e.intent.by : Object.keys(e.parts).find(p => !e.parts[p].broken); if (!by) return '녹일 부위가 없다.'; const P = e.parts[by]; P.d = Math.max(0, P.d - Math.ceil(P.max * .5 * brew(R))); say('note', { txt: `산이 ${PN[by]}을(를) 녹인다` }); if (P.d <= 0) { if (by === 'head' && e.id === 'captain' && e.phase === 1) P.d = 1; else { breakPart(R, B, e, by, say); if (B.brand) B.brand = 1; } } }
  if (--R.bag[id] <= 0) delete R.bag[id]; return say.ev; }

/* ---------- 원정 진행 ---------- */
const MIX = [['rat', 'rat'], ['crow', 'rat'], ['crow', 'crow'], ['maggot', 'rat']];
const zone = R => R.floor > 10 ? 2 : 1, eliteId = R => R.lastE = pick(R, (zone(R) === 2 ? Z2.elite : ['knight', 'porter']).filter(k => k !== R.lastE)), /* 바로 앞에 만난 정예는 뺀다. 옛 저장에는 lastE가 없어 처음 한 번은 아무나 나온다 */ bossId = R => zone(R) === 2 ? 'orben' : 'captain';
function rollFight2(R) { const f = R.floor; if (f === 11) return ['subject']; let a; for (let i = 0; i < 6; i++) { a = chance(R, f < 14 ? 25 : 38) ? pick(R, Z2.duo) : [pick(R, Z2.solo)]; if (String(a) !== String(R.lastF)) break; } R.lastF = a; return a; }
function rollFight(R) { const f = R.floor; if (f > 10) return rollFight2(R); if (f === 1) return ['husk']; if (f === 2) return ['archer']; const solo = f < 6 ? ['husk', 'starving', 'archer', 'shieldman', 'spider', 'maggot'] : ['starving', 'archer', 'shieldman', 'spider', 'maggot']; let a; for (let i = 0; i < 6; i++) { a = chance(R, f < 4 ? 30 : 38) ? pick(R, f < 5 ? MIX.slice(0, 2) : MIX) : [pick(R, solo)]; if (String(a) !== String(R.lastF)) break; } R.lastF = a; return a; }
function rollDoors(R) { // 다음 층의 문
  const F = R.floor + 1, f = F > 10 ? F - 10 : F; if (f === 10) return ['boss']; if (F <= 2 || F === 11) return ['fight']; const W = { fight: 40, event: 25, shop: 11, rest: 10, elite: F < 4 ? 0 : R.fate === 'cursed' ? 24 : 12, chest: 6 }, out = []; const n = f === 9 ? 2 : 3; if (f === 9) out.push('rest'); if (F === 3) out.push('fight'); if (f === 5 || f === 7) out.push(chance(R, 60) ? 'elite' : 'fight');
  while (out.length < n) { const pool = Object.keys(W).filter(k => W[k] && !(out.includes(k)) && !(k === R.lastD && (k === 'shop' || k === 'rest' || k === 'event'))); let r = rnd(R) * pool.reduce((a, k) => a + W[k], 0); for (const k of pool) { r -= W[k]; if (r <= 0) { out.push(k); break; } } } return sample(R, out, out.length);
}
function climb(R, k) { R.floor++; R.lastD = k; const L = []; if (partSt(R, 'leg') === 2 && !pros(R, 'leg')) { const d = Math.min(R.hp.body - 1, Math.round(sum(R.max) * .05)); if (d > 0) { R.hp.body -= d; L.push(`잘린 다리에서 피가 흐른다. 몸통 -${d}`); } } if (rel(R, 'boots')) heal(R, sum(R.max) * .04); return L; }
const hasSig = R => R.sk.some(s => s.id === ENG[R.eng].sig), locked = (R, id) => START.includes(id) || id === ENG[R.eng].sig; // 기본 스킬과 배운 대표 스킬은 잊을 수 없다. 그래서 칠 것과 막을 것이 하나씩은 늘 남는다
const twice = R => R.floor === 1 && R.sk.length <= START.length + 1; // 첫 전투를 이기면 스킬을 두 번 고른다. 다섯 개로 시작한 옛 저장은 한 번
const SLOTS = 6, DUP = 50, canUp = (R, s) => !s.up && !!(SK[s.id].m || SK[s.id].blk || SK[s.id].heal || cdOf(R, { id: s.id, up: 2 }) < cdOf(R, s)); // 강화는 스킬마다 한 번. 모닥불, 교관, 스킬 보상이 같은 한 번을 나눠 쓴다
function offerSkills(R, dup) { // dup: 전투 보상이면 참. 칸이 다 찼으면 DUP% 확률로 맨 위 한 장이 가진 스킬의 강화다. 칸이 남았거나 모두 강화했으면 새 스킬만 나온다. 상인은 늘 새 스킬만 판다. 1층에서는 맨 위 한 장이 정해져 있다: 첫 번째(dup 1)는 각인의 대표 스킬, 두 번째(dup 2)는 방패 치기. 다시 뽑아도 남는다
  const own = R.sk.map(s => s.id), P = POOL.filter(k => !own.includes(k) && (!SK[k].w || SK[k].w === R.eng)), w = P.flatMap(k => SK[k].w ? [k, k] : [k]), must = dup && R.floor === 1 && (dup === 2 ? 'shove' : ENG[R.eng].sig); const o = must && !own.includes(must) ? [must] : []; const n = 3 + (R.fate === 'rush' ? 1 : 0); for (let i = 0; i < 60 && o.length < Math.min(n, P.length); i++) { const k = pick(R, w); if (!o.includes(k)) o.push(k); } const mine = dup && R.sk.length >= SLOTS && chance(R, DUP) ? R.sk.filter(s => canUp(R, s)) : []; return mine.length ? [pick(R, mine).id, ...o.slice(0, n - 1)] : o; }
const LATE = ['loot', 'camp', 'scale', 'ashblade', 'tools'], late = (R, a) => R.floor >= 19 && LATE.includes(a); // 19층부터는 뒤에 오르벤뿐이라 잿불, 휴식, 상점, '셋마다', 의수 달기를 쓸 곳이 없다
function offerAugs(R, gold) { const P = Object.keys(AUG).filter(a => !has(R, a) && !late(R, a) && (!AUG[a].w || AUG[a].w === R.eng) && !(a === 'foresight' && pros(R, 'head')) && !(a === 'awaken' && !hasSig(R))), o = []; for (let i = 0; i < 80 && o.length < (R.fate === 'hungry' ? 4 : 3); i++) { const g = gold || chance(R, 25) ? 1 : 0, k = pick(R, P.filter(a => AUG[a].r === g)); if (k && !o.includes(k)) o.push(k); } return o; }
const relPool = R => Object.keys(REL).filter(a => !rel(R, a) && !late(R, a)), offerRels = (R, n) => sample(R, relPool(R), n), relTxt = (R, gold) => relPool(R).length ? '유물 하나' : `잿불 조각 ${gold}(남은 유물이 없다)`; // 줄 유물이 있는지는 relPool 한 곳에서만 본다. 유물을 주는 곳의 글도 여기서 가져온다
function crossZone(R) { const L = []; for (const p of ['arm', 'leg']) if (R.hp[p] <= 0 && !pros(R, p)) { R.max[p] = Math.round(R.max[p] * .8); R.hp[p] = Math.round(R.max[p] / 2); L.push(p); } return { back: L, heal: heal(R, sum(R.max) * (R.hard ? .3 : .4)) }; } // 1구역 보스를 넘고 2구역으로
const RELF = [8]; // 층을 넘을 때 유물 셋 중 하나를 고르는 층
const AUGF = [3, 6, 13, 16], augGold = f => f === 6 || f === 16;
function winBattle(R, B, kind) { const z = zone(R); let g = (kind === 'boss' ? 60 : kind === 'elite' ? 35 : 16) * (z === 2 ? 1.4 : 1); g = Math.round((g + Math.floor(rnd(R) * 9)) * (has(R, 'loot') ? 1.5 : 1) * (R.fate === 'rich' ? .7 : 1)) + B.loot; R.gold += g; const up = gainExp(R, Math.round((kind === 'boss' ? 16 : kind === 'elite' ? 18 : 8))), it = chance(R, kind === 'elite' ? 60 : 28) ? pick(R, Object.keys(ITEM)) : null; if (it) R.bag[it] = (R.bag[it] || 0) + 1; return { gold: g, up, item: it }; }
const restHeal = R => sum(R.max) * (R.hard ? .25 : .3) * (R.fate === 'hungry' ? .5 : 1) + sum(R.max) * (has(R, 'camp') ? .15 : 0);
const restGain = R => { const q = clone(R); revive(q); return heal(q, restHeal(q)); }; // 쉬면 실제로 찰 양
const TEMPER = { at: 40, up: 15, atk: 1 }, temperCost = R => TEMPER.at + TEMPER.up * (R.fg || 0); // 무기 벼리기: 휴식처 모닥불에서 잿불을 내고 공격력을 올린다. 처음 값 at, 할 때마다 up씩 비싸지고, 한 번에 atk만큼 오른다. 화면의 글도 이 숫자를 쓴다
function temper(R) { const p = temperCost(R); if (R.gold < p) return 0; R.gold -= p; R.fg = (R.fg || 0) + 1; R.atk += TEMPER.atk; return p; } // fg: 이번 원정에서 벼린 횟수. 옛 저장에는 없다
const price = (R, p) => Math.round(p * (rel(R, 'scale') ? .75 : 1));
function giveItem(R, k) { R.bag[k] = (R.bag[k] || 0) + 1; return ITEM[k].n; }

/* ---------- 이벤트 ---------- r: 내 몸 상태에 반응하는 문장, s: 고르기 전에 보이는 글(함수면 지금 상태로 계산) */
const evP = (R, a, k) => Math.min(100, a + R.luck * k), goneTxt = (R, p) => `${PN[p]}은(는) ${pros(R, p) ? { arm: '의수라', leg: '의족이라' }[p] || '' : '이미 잘려'} 더 다치지 않는다`, woundTxt = (R, p) => { const n = Math.floor(R.max[p] * .4); return R.hp[p] > n ? `${PN[p]} ${R.hp[p]} → ${n}` : R.hp[p] > 0 ? `${PN[p]}이(가) 다친다(이미 다쳐 그대로)` : goneTxt(R, p); }, wound = (R, p) => { const h = R.hp[p]; injure(R, p); return h > R.hp[p] ? `${PN[p]} ${h} → ${R.hp[p]}` : h > 0 ? `${PN[p]}은(는) 이미 다쳐 그대로다` : goneTxt(R, p); }, cutOff = (R, p) => partSt(R, p) === 2 && !pros(R, p), /* 의수를 단 팔다리는 잘린 것으로 말하지 않는다 */ healTxt = (R, f) => { const n = healDry(R, sum(R.max) * f); return n ? `체력 ${n} 회복` : noWound(R); }, biteN = (R, n) => Math.min(n, R.hp.arm), biteTxt = (R, n) => { const d = biteN(R, n); return d ? `팔 -${d}${d === R.hp.arm && !pros(R, 'arm') ? '(잘린다)' : ''}` : goneTxt(R, 'arm'); }; // 성공 확률과 injure의 결과. 글과 실제가 같이 쓴다
const nickN = (R, p, n) => Math.min(n, Math.max(0, R.hp[p] - 1)), nickTxt = (R, p, n) => { const d = nickN(R, p, n); return d ? `${PN[p]} -${d}` : R.hp[p] > 0 ? `${PN[p]}은(는) 더 다치지 않는다` : goneTxt(R, p); }, nick = (R, p, n) => { const d = nickN(R, p, n); R.hp[p] -= d; return d ? ` ${PN[p]} -${d}` : ''; }; // 사건에서 조금 다치는 값. 1 밑으로는 안 내려가 여기서 쓰러지거나 잘리지 않는다. 글과 실제가 같이 쓴다
const canDrill = R => R.sk.filter(k => !k.up && (SK[k.id].m || SK[k.id].blk)); // 교관이 가르칠 수 있는 스킬
const EVT = [
  { id: 'bag', t: '쓰러진 원정대원', p: 'body', x: '벽에 기댄 원정대원은 이미 재가 되어 간다. 손은 아직 가방끈을 쥐고 있다.', r: R => cutOff(R, 'arm') ? '당신은 남은 한 손으로 가방끈을 더듬는다.' : '', o: [{ n: '가방을 뒤진다', s: R => `${evP(R, 60, 1)}%로 붕대와 소모품 하나 · 아니면 ${biteTxt(R, 8)}`, f: R => { if (chance(R, evP(R, 60, 1))) return `${giveItem(R, 'bandage')}와 ${giveItem(R, pick(R, ['potion', 'bomb', 'acid']))}을(를) 찾았다.`; const t = biteTxt(R, 8).replace('(잘린다)', '. 팔이 잘렸다'); R.hp.arm -= biteN(R, 8); return `죽은 줄 알았던 손이 당신을 문다. ${t}`; } }, { n: '눈을 감겨 주고 떠난다', s: '행운 +1', f: R => { R.luck++; return '등불이 잠깐 밝아진 것 같다. 행운 +1'; } }] },
  { id: 'altar', t: '재의 교단 제단', p: 'altar', x: '붉은 돌이 제단 위에서 심장처럼 뛴다. 피를 바치라는 글귀가 닳아 있다.', r: R => R.eng === 'exec' ? '수많은 목을 벤 칼이 돌 쪽으로 기운다.' : '방패에 새긴 기사단 문장이 뜨거워진다.', o: [{ n: '피를 바친다', s: R => `${woundTxt(R, 'body')} · 상급 증강 하나`, f: R => { injure(R, 'body'); const a = pick(R, offerAugs(R, true)); if (!a) return '돌은 대답이 없다.'; addAug(R, a); return `돌이 피를 마신다. 「${AUG[a].n}」을(를) 얻었다. ${AUG[a].d}.`; } }, { n: '제단을 부순다', s: '잿불 조각 +35', f: R => { R.gold += 35; return '돌이 깨지며 잿불 조각이 흩어진다. +35'; } }, { n: '물러난다', s: '아무 일도 없다', f: () => '등 뒤에서 고동 소리가 한참 따라온다.' }] },
  { id: 'gate', t: '창살 너머의 목소리', p: 'gate', x: '"기사님, 여기 좀 열어 주세요." 창살 너머에서 두 눈이 빛난다. 목소리가 너무 또렷하다.', r: R => partSt(R, 'head') ? '머리의 상처가 욱신거려 목소리가 둘로 들린다.' : '', o: [{ n: '창살을 연다', s: R => `${evP(R, 45, 3)}%로 ${relTxt(R, 40)} · 아니면 ${woundTxt(R, 'leg')}`, f: R => { if (chance(R, evP(R, 45, 3))) { const k = offerRels(R, 1)[0]; if (!k) { R.gold += 40; return '살아남은 상인이 잿불 조각 40개를 쥐여 준다.'; } addRel(R, k); return `정말 사람이었다. 사례로 「${REL[k].n}」을(를) 받았다. ${REL[k].d}.`; } return `재의 형상이 창살 밑으로 손을 뻗어 발목을 할퀸다. ${wound(R, 'leg')}`; } }, { n: '붕대를 밀어 넣어 준다', s: '붕대 -1 · 최대 체력 +6%', q: R => R.bag.bandage, f: R => { if (--R.bag.bandage <= 0) delete R.bag.bandage; grow(R, .06); return '"고맙습니다." 온기가 돌아온다. 최대 체력이 늘었다.'; } }, { n: '지나친다', s: '아무 일도 없다', f: () => '목소리는 곧 웃음소리로 바뀐다.' }] },
  { id: 'forge', t: '꺼지지 않은 화덕', p: 'fire', x: '원정대가 버린 화덕에 불씨가 살아 있다. 칼을 달굴 수도, 몸을 녹일 수도 있다.', o: [{ n: '칼을 달군다', s: R => `공격력 +1 · ${nickTxt(R, 'arm', 6)}`, f: R => { R.atk++; const d = nick(R, 'arm', 6); return `${d ? '손바닥이 타들어 가지만' : '달군 칼을 두드리자'} 날이 섰다. 공격력 +1${d ? `.${d}` : ''}`; } }, { n: '방패를 두드린다', s: '방어력 +2 · 잿불 -20', q: R => R.gold >= 20, f: R => { R.gold -= 20; R.def += 2; return '우그러진 방패가 펴졌다. 방어력 +2'; } }, { n: '몸을 녹인다', s: R => healTxt(R, .12), f: R => { const n = heal(R, sum(R.max) * .12); return `불가에 앉아 손을 녹인다. ${n ? `체력 ${n} 회복` : noWound(R)}`; } }] },
  { id: 'drill', t: '늙은 훈련 교관', p: 'drill', x: '반쯤 재가 된 교관이 당신을 알아본다. "아직도 그렇게 어깨에 힘을 주나."', o: [{ n: '한 수 배운다', s: R => canDrill(R).length ? '무작위 스킬 하나 위력 +30%' : '더 배울 것이 없다', q: R => canDrill(R).length, f: R => { const s = canDrill(R); if (!s.length) return '"더 가르칠 게 없군."'; const k = pick(R, s); k.up = 1; return `「${SK[k.id].n}」의 위력이 30% 올랐다.`; } }, { n: '편히 보내 준다', s: '경험치 +10', f: R => { const u = gainExp(R, 10); return u.length ? `교관은 웃으며 흩어진다. ${upTxt(R, u)}` : '교관은 웃으며 흩어진다. 경험치 +10'; } }] },
  { id: 'well', t: '재가 고인 우물', p: 'well', x: '우물 속에서 무언가 반짝인다. 물 대신 고운 재가 가득하다.', r: R => cutOff(R, 'arm') ? '남은 팔로는 깊이 닿지 않을지도 모른다.' : '', o: [{ n: '팔을 깊이 넣는다', s: R => relPool(R).length ? `55%로 유물 하나 · 아니면 ${woundTxt(R, 'arm')}` : '건질 유물이 남지 않았다', q: R => relPool(R).length, f: R => { if (chance(R, 55)) { const k = offerRels(R, 1)[0]; if (k) { addRel(R, k); return `「${REL[k].n}」을(를) 건졌다. ${REL[k].d}.`; } } return `무언가 팔을 물고 놓지 않는다. ${wound(R, 'arm')}`; } }, { n: '잿불 조각을 던진다', s: R => `잿불 -25 · ${healTxt(R, .22)}`, q: R => R.gold >= 25 && healDry(R, sum(R.max) * .22), f: R => { R.gold -= 25; return `재가 따뜻해진다. 체력 ${heal(R, sum(R.max) * .22)} 회복`; } }, { n: '떠난다', s: '아무 일도 없다', f: () => '우물은 조용하다.' }] },
  { id: 'lintel', t: '내려앉은 문', p: 'lintel', x: '문틀이 내려앉아 반쯤 막혔다. 돌 틈으로 나온 손이 바닥을 천천히 긁는다.', r: R => cutOff(R, 'arm') ? '당신에게는 돌을 밀 팔이 하나뿐이다.' : cutOff(R, 'leg') ? '한 다리로는 오래 버티기 어렵다.' : '', o: [{ n: '돌을 밀어 올린다', s: R => `경험치 +14 · ${nickTxt(R, 'arm', 6)}`, f: R => { const d = nick(R, 'arm', 6), u = gainExp(R, 14); return `빠져나온 원정대원이 고개를 숙이고 재가 된다. ${u.length ? upTxt(R, u) : '경험치 +14'}${d ? `.${d}` : ''}`; } }, { n: '무너진 틈을 기어 지난다', s: R => `${evP(R, 55, 2)}%로 소모품 둘 · 아니면 ${woundTxt(R, 'leg')}`, f: R => { if (chance(R, evP(R, 55, 2))) return `틈 너머에 짐이 남아 있다. ${giveItem(R, pick(R, ['bandage', 'potion', 'bomb', 'acid']))}, ${giveItem(R, pick(R, ['bandage', 'potion', 'bomb', 'acid']))}.`; return `돌이 한 번 더 내려앉는다. ${wound(R, 'leg')}`; } }, { n: '다른 길로 돌아간다', s: '아무 일도 없다', f: () => '긁는 소리가 뒤에서 오래 이어지다 멎는다.' }] },
  { id: 'armor', t: '무릎 꿇은 갑옷', p: 'armor', x: '주인 없는 갑옷이 무릎을 꿇은 채 식어 있다. 안에는 재만 고여 있다.', r: R => partSt(R, 'body') === 1 ? '가슴판이 갈라진 자리가 당신의 상처와 같다.' : '', o: [{ n: '투구를 눌러쓴다', s: R => `치명타율 +5% · ${nickTxt(R, 'head', 5)}`, f: R => { R.crit += 5; return `안쪽의 가시가 파고들지만 틈새로 급소가 또렷이 보인다. 치명타율 +5%${(d => d && `.${d}`)(nick(R, 'head', 5))}`; } }, { n: '팔 보호대를 벗겨 찬다', s: '방어력 +1', f: R => { R.def++; return '가죽끈이 아직 질기다. 방어력 +1'; } }, { n: '재를 쏟아 낸다', s: '잿불 조각 +25', f: R => { R.gold += 25; return '재 속에서 잿불 조각이 굴러 나온다. +25'; } }] },
  { id: 'nest', t: '까마귀 둥지', p: 'nest', x: '까마귀들이 죽은 기사의 어깨에 둥지를 틀었다. 마른 가지 사이로 잿불이 깜빡인다.', r: R => partSt(R, 'head') === 1 ? '피 냄새를 맡은 한 마리가 당신의 이마를 본다.' : '', o: [{ n: '둥지를 턴다', s: R => `${evP(R, 50, 3)}%로 잿불 조각 +55 · 아니면 ${nickTxt(R, 'head', 5)}`, f: R => { if (chance(R, evP(R, 50, 3))) { R.gold += 55; return '까마귀들이 돌아보기 전에 한 줌을 움켜쥔다. 잿불 조각 +55'; } return `부리가 한꺼번에 쏟아진다.${nick(R, 'head', 5) || ' 간신히 뿌리친다.'}`; } }, { n: '기사를 눕혀 준다', s: R => healTxt(R, .15), f: R => { const n = heal(R, sum(R.max) * .15); return `까마귀들이 말없이 자리를 비킨다. 곁에서 숨을 고른다. ${n ? `체력 ${n} 회복` : noWound(R)}`; } }, { n: '깃털 하나만 줍는다', s: '행운 +1', f: R => { R.luck++; return '재가 묻지 않은 깃털이다. 행운 +1'; } }] }
];
function rollEvent(R) { const Z = EVT.filter(e => (e.z || 1) === zone(R)), l = Z.filter(e => !R.seen.includes(e.id)), e = pick(R, l.length ? l : Z); R.seen.push(e.id); return e; }

/* ---------- 상자 ---------- 유물을 얻거나, 못 얻고 팔을 다치거나 둘 중 하나다. 화면과 자동 플레이가 같이 쓴다 */
const chestOk = R => evP(R, 62, 3), chestHurt = R => biteN(R, 8), chestTxt = R => `${chestOk(R)}%로 ${relTxt(R, 50)}${chestOk(R) >= 100 ? '' : ` · 아니면 ${chestHurt(R) ? biteTxt(R, 8) : `빈손(${pros(R, 'arm') ? '의수라 다치지 않는다' : '팔은 이미 잘렸다'})`}`}`;
function openChest(R) { // ok: 상자를 열어 냈는지. 줄 유물이 남지 않았으면 유물 대신 잿불 조각을 준다
  if (chance(R, chestOk(R))) { const k = offerRels(R, 1)[0]; if (k) { addRel(R, k); return { ok: true, t: `「${REL[k].n}」을(를) 얻었다. ${REL[k].d}.` }; } R.gold += 50; return { ok: true, t: '쓸 만한 유물은 이미 다 가졌다. 대신 잿불 조각 50개를 챙긴다.' }; }
  const d = chestHurt(R); R.hp.arm -= d; return { ok: false, t: `바늘이 튀어나오고 뚜껑이 도로 닫힌다. ${relPool(R).length ? '유물은' : '잿불 조각은'} 얻지 못했다. ${d ? `팔 -${d}${cutOff(R, 'arm') ? '. 팔이 잘렸다' : ''}` : pros(R, 'arm') ? '의수라 다치지는 않았다.' : '더 다칠 팔은 없다.'}` };
}

/* ---------- 자동 플레이 (밸런스 측정용) ---------- */
function botTurn(R, B) {
  const es = alive(B), hitOf = e => e.st.stun ? 0 : ints(e).reduce((a, m) => a + (m.d && (strikes(m) || m.k === 'hex') ? Math.round(foeDmg(R, B, e, m)) * (m.n || 1) : 0), 0), cutV = (e, p) => ints(e).reduce((a, m) => a + ((!p || m.by === p) && m.d && (strikes(m) || m.k === 'hex') ? dmgBase(R, m.d, e.id) * (m.n || 1) : 0), 0), inc = es.reduce((a, e) => a + hitOf(e), 0); let best = null, bs = -1e9; const low = sum(R.hp) / sum(R.max);
  R.sk.forEach((s, si) => { if (!usable(R, B, s)) return; const K = SK[s.id]; const T = K.aim || K.foe ? es : [es[0]]; T.forEach(e => { if (K.ok && !K.ok(R, B, e)) return; const parts = targets(s, e); (parts.length ? parts : ['body']).forEach(p => { let v = 0; if (K.m) { const q = preview(R, B, s, e, p), h = q.hit / 100, ex = (h * q.dmg + (1 - h) * q.graze) * q.n; v += Math.min(ex, e.hp) * (K.aim === 'all' ? es.length : 1) - Math.min(e.blk, ex); if (q.kill) v += 14 + inc; if (q.breaks) v += h * ((q.part === 'head' && !EN[e.id].rank) || q.part === 'core' ? 25 : 5); if (e.id === 'priest') v += 5; if (q.part === 'core') v += 4; if (q.seals) v += h * cutV(e, q.part) * 1.1; if (K.stun) v += h * cutV(e); if (K.stun && e.intent.k === 'prep') v += 6; } if (K.blk) { const b = blkOf(R, B, s); v += Math.min(Math.max(0, inc - B.blk), b) * (1.05 + (1 - low) * .6) + (K.rampart ? Math.max(0, b - inc) * .5 : 0); } if (K.heal) v += (1 - low) * sum(R.max) * K.heal * .8; if (K.foe && K.weak && strikes(e.intent)) v += inc * .5; if (K.cd) v -= 1; if (v > bs) { bs = v; best = [si, B.en.indexOf(e), p]; } }); }); });
  return best;
}
function simRun(eng, fate, hard, seed, noise = 0, top = 20) {
  const R = newRun(eng, fate, hard, seed); const takeA = g => { const o = offerAugs(R, g); if (o.length) addAug(R, pick(R, o)); }, takeR = () => { if (!RELF.includes(R.floor)) return; const o = offerRels(R, 3); if (o.length) addRel(R, pick(R, o)); };
  while (R.floor < top) { const D = rollDoors(R), low = sum(R.hp) / sum(R.max); let k = low < .55 && D.includes('rest') ? 'rest' : low > .75 && D.includes('elite') ? 'elite' : pick(R, D.filter(x => x !== 'elite').length ? D.filter(x => x !== 'elite') : D); climb(R, k);
    if (k === 'fight' || k === 'elite' || k === 'boss') { const B = newBattle(R, k === 'fight' ? rollFight(R) : k === 'elite' ? [eliteId(R)] : [bossId(R)]); if (R.fate === 'rush') { const s = Stepper(R, B, 1); hurtMe(R, B, 5, null, s, B.en[0], '기습'); }
      let g = 0; while (alive(B).length && !dead(R) && g++ < 80) { if (sum(R.hp) < sum(R.max) * .5) { if (R.bag.potion) useItem(R, B, 'potion'); if (R.bag.bandage) useItem(R, B, 'bandage'); } if (k !== 'fight' && R.bag.bomb) useItem(R, B, 'bomb'); if (!alive(B).length) break; let c = botTurn(R, B); if (noise && rnd(R) < noise) { const u = R.sk.map((s, i) => i).filter(i => usable(R, B, R.sk[i])); c = [pick(R, u), B.en.indexOf(alive(B)[0]), pick(R, Object.keys(alive(B)[0].parts))]; } useSkill(R, B, ...c, true); }
      if (dead(R) || g >= 80) return { win: false, floor: R.floor, cause: R.cause || 'timeout', lvl: R.lvl, turns: R.st.turns }; winBattle(R, B, k); if (k === 'boss') { if (R.floor >= top) break; crossZone(R); takeA(true); continue; } if (k === 'fight') for (let j = 1; j < 3 && (j < 2 || twice(R)); j++) { const o = offerSkills(R, j), h = R.sk.find(q => q.id === o[0]); if (h) h.up = SK[h.id].m || SK[h.id].blk || SK[h.id].heal ? 1 : 2; else { const s = pick(R, o); if (s && R.sk.length < SLOTS) R.sk.push({ id: s, cd: 0, up: 0 }); } } else if (chance(R, 50)) takeA(); else { const r = offerRels(R, 1)[0]; r && addRel(R, r); } if (AUGF.includes(R.floor)) takeA(augGold(R.floor)); takeR(); }
    else { if (k === 'rest') { heal(R, restHeal(R)); while (temper(R)); } if (k === 'event') { const e = rollEvent(R), o = pick(R, e.o.filter(x => !x.q || x.q(R))); o.f(R); } if (k === 'chest') openChest(R); if (k === 'shop' && R.gold > 32) { R.gold -= 32; giveItem(R, 'potion'); } if (AUGF.includes(R.floor)) takeA(augGold(R.floor)); takeR(); } }
  return { win: true, floor: R.floor, lvl: R.lvl, turns: R.st.turns, hp: sum(R.hp) / sum(R.max) };
}
