'use strict';
/* 적마다 자세표. 숫자는 서 있는 그림에서 달라지는 만큼(각도는 도, 옮김은 점). lean 몸, sit 앉기, px 앞뒤(-가 앞), a1 a2 앞팔, w1 무기, b1 b2 뒷팔, hd 머리, x_f1 발을 옮긴 만큼, z_팔 부풀기, s_팔 1이면 그 팔에 휘두른 자국 없음, grip 뒷손도 무기를 잡기, pull 시위 당기기
   idle 서 있기, prep 힘을 모으는 턴, wind 센 공격 예고, hit 센 공격, jab 약한 공격과 연달아 치기, guard 막기, cast 주술, hurt 맞기, stun 기절, fall 쓰러지기. 이름 끝의 2는 연달아 칠 때 두 번째 손
   mv: 예고 글(core.js, zone2.js의 t)에 그 낱말이 있으면 쓰는 그 행동만의 자세. 글과 몸짓이 어긋나지 않게 한다. at: 맞은 부위마다 더 꺾이는 만큼 */
const FOE_POSE = {
  _man: { wind: { lean: 8, sit: 4, px: 3, hd: -6, a1: 90, a2: 60 }, jab: { lean: -11, sit: 4, px: -6, hd: 6, a1: 58, a2: 14, x_f1: -6 }, hit: { lean: -16, sit: 8, px: -8, hd: 10, a1: 60, a2: 6, x_f1: -9 }, guard: { lean: 3, sit: 6, hd: -6 }, cast: { lean: 5, sit: 1, hd: 6, a1: 40, a2: 40 },
    hurt: { lean: 11, sit: 4, px: 3, hd: 9, a1: -10, a2: -14, b1: -18, b2: 10 }, stun: { lean: -10, sit: 9, hd: -14, a1: 14, a2: -14, b1: 12 }, fall: { lean: -24, sit: 27, hd: -20, a1: 26, a2: -14, b1: 26, b2: 8 },
    at: { head: { lean: 10, hd: 17 }, arm: { lean: 9, a1: -28, a2: -16 }, leg: { lean: -14, sit: 10, x_f1: 6 }, body: { lean: -14, sit: 6, hd: -8, a1: 10, b1: 14 }, down: { lean: -18, sit: 12, hd: -12 } } },
  husk: {
    wind: { lean: 9, sit: 5, px: 3, hd: -8, a1: 112, a2: 74, b1: -28, b2: 30 }, jab: { lean: -13, sit: 5, px: -7, hd: 8, a1: 62, a2: 8, b1: 12, x_f1: -6 },
    guard: { lean: 3, sit: 7, hd: -8, a1: 34, a2: 66, b1: 30, b2: 74 }, cast: { lean: 6, sit: 1, hd: 10, a1: 50, a2: 60, b1: -46, b2: -30 }, hurt: { lean: 12, sit: 4, px: 3, hd: 9, a1: -10, a2: -20, b1: -22, b2: 14 }, stun: { lean: -11, sit: 9, hd: -14, a1: 14, a2: -22, b1: 14 }, fall: { lean: -26, sit: 27, hd: -22, a1: 24, a2: -24, b1: 30, b2: 10 },
    at: { head: { lean: 11, hd: 18 }, arm: { lean: 9, a1: -34, a2: -20 }, leg: { lean: -15, sit: 11, x_f1: 7 }, body: { lean: -15, sit: 6, hd: -8, a1: 12, b1: 16 }, down: { lean: -20, sit: 13, hd: -14 } },
    mv: { '두 팔을': { wind: { lean: 11, sit: 3, px: 4, hd: 6, a1: 148, a2: 26, b1: 172, b2: -8 }, hit: { lean: -24, sit: 11, px: -11, hd: 14, a1: 60, a2: 6, b1: 74, b2: 4, x_f1: -11 } }, '툭 치려': { wind: { lean: 5, sit: 3, hd: -6, a1: 20, a2: 60 }, jab: { lean: -12, sit: 4, px: -8, hd: 4, a1: 74, a2: -2, x_f1: -6 } } } },
  rat: {
    breath: { lean: .5, sit: .8, hd: 1.6 },
    wind: { lean: 7, sit: 7, px: 10, hd: 16 }, hit: { lean: 13, sit: -10, px: -17, hd: 10, x_g2: -20, y_g2: -15, x_l3: -19, y_l3: -17, x_h2: -2, x_l4: 0, y_l4: -4 }, jab: { lean: 3, sit: -2, px: -14, hd: 6, x_g2: -10, y_g2: -7, x_l3: -11, y_l3: -10, hop: 8 }, wind2: { lean: 9, sit: 4, px: 0, hd: 24, x_g2: -3, y_g2: -4 }, jab2: { lean: -1, sit: 0, px: -15, hd: 12, x_g2: -9, y_g2: -6, x_l3: -9, y_l3: -5, hop: 7 },
    guard: { lean: -4, sit: 4, px: 5, hd: -12, x_g2: 3 }, cast: { lean: 8, sit: 0, px: 2, hd: 22 }, hurt: { lean: 5, sit: 1, px: 6, hd: 16 }, stun: { lean: -5, sit: 5, hd: -13, x_g2: -5, x_h2: 4 }, fall: { lean: -3, sit: 14, hd: -4, x_g2: -17, x_l3: -14, x_h2: 15, x_l4: 13 },
    at: { head: { hd: 22, lean: 5 }, body: { sit: 4, lean: -5, hd: 8 }, down: { sit: 6, lean: -7, hd: -8 } }, ram: { wind: { lean: 6, sit: 4, px: 9, hd: 12 }, jab: { lean: -3, px: -12, hd: 6, x_g2: -9, x_l3: -10 } } },
  starving: {
    breath: { lean: 1, sit: .8, a1: 1.4, a2: 2.2, b1: -1.6, b2: 1.8, hd: -1, jw: 5 },
    wind: { lean: 11, sit: 2, px: 4, hd: 4, jw: -12, a1: 66, a2: -58, b1: 178, b2: 14, ba: 1 }, hit: { lean: -22, sit: 9, px: -14, hd: 12, jw: 10, a1: 40, a2: -66, b1: 72, b2: 22, x_f1: -10 }, prep: { lean: -30, sit: 19, px: 2, hd: 22, jw: 8, a1: -14, a2: -118, b1: 40, b2: 4 },
    guard: { lean: -6, sit: 9, hd: -8, a1: 12, a2: 14, b1: 40, b2: 40 }, hurt: { lean: 12, sit: 4, px: 3, hd: 10, jw: -14, a1: -14, a2: 10, b1: -20 }, stun: { lean: -12, sit: 9, hd: -14, a1: 6, a2: -50, b1: 14 }, fall: { lean: -26, sit: 24, hd: -20, a1: 14, a2: -96, b1: 30 },
    mv: { '얕게 물려': { wind: { lean: 8, sit: 4, px: 5, hd: 14, jw: -16, a1: -8, b1: -20 }, jab: { lean: -22, sit: 6, px: -16, hd: 2, jw: 18, a1: 34, a2: -40, b1: 74, b2: 10, x_f1: -9, hop: 4 } }, '할퀴려': { wind: { lean: 8, sit: 3, px: 3, hd: -4, a1: 130, a2: -78, b1: -14, ba: 1 }, jab: { lean: -14, sit: 5, px: -9, hd: 6, a1: 42, a2: -72, b1: 8, x_f1: -7 } } } },
  archer: {
    breath: { lean: .8, sit: .8, b1: -1.2, hd: -.6 },
    wind: { lean: 4, sit: 3, px: 2, hd: -4, a1: 30, a2: 4, w1: -38, b1: -72, b2: 176, pull: 1 }, hit: { lean: 7, sit: 4, px: 3, hd: -3, a1: 40, a2: 4, w1: -44, b1: -118, b2: 62, nock: 1 }, prep: { lean: 1, sit: 3, hd: -8, a1: 18, a2: 4, w1: -20, b1: -30, b2: 112, pull: .72 },
    guard: { lean: 4, sit: 6, a1: 10, a2: 10, w1: -12, b1: 20, b2: 40 }, hurt: { lean: 11, sit: 4, px: 3, hd: 9, a1: -14, a2: -10, w1: 16, b1: -20 }, stun: { lean: -10, sit: 9, hd: -14, a1: 6, w1: 14, b1: 12 }, fall: { lean: -22, sit: 27, hd: -20, a1: 20, a2: -10, w1: 40, b1: 24 } },
  shieldman: { // c1, c2: 방패가 떨어진 뒤에 보이는 왼팔
    breath: { lean: .8, sit: .8, b1: -1.6, b2: -1, c1: 1.4, hd: -.6 },
    wind: { lean: 9, sit: 5, px: 3, hd: -8, b1: 172, b2: 26, w1: 4, a1: 14 }, hit: { lean: -19, sit: 8, px: -13, hd: 12, b1: 100, b2: 14, w1: 4, a1: -22, x_a1: 8, x_f1: -11 },
    guard: { lean: -5, sit: 8, px: -3, hd: -2, a1: 2, b1: -14, b2: 16 }, hurt: { lean: 11, sit: 4, px: 3, hd: 9, a1: -12, b1: -18 }, stun: { lean: -10, sit: 9, hd: -14, a1: 10, b1: 12 }, fall: { lean: -22, sit: 25, hd: -20, a1: 34, b1: 26, b2: 8 },
    at: { head: { lean: 10, hd: 17 }, arm: { lean: 8, b1: -34, b2: -14 }, leg: { lean: -13, sit: 10 }, body: { lean: -13, sit: 6, hd: -8, b1: 12 }, down: { lean: -17, sit: 12, hd: -12 } },
    mv: { '방패 너머로': { wind: { lean: 4, sit: 4, hd: -4, b1: -30, b2: 74, w1: 60 }, jab: { lean: -13, sit: 5, px: -8, hd: 6, a1: 10, b1: 118, b2: 2, w1: 8, x_f1: -6 } }, '바닥에 박고': { guard: { lean: -10, sit: 12, px: -4, hd: 2, a1: 0, b1: 8, b2: 30 } } }, ram: { wind: { lean: 7, sit: 4, px: 4, c1: -24, c2: 30 }, jab: { lean: -14, sit: 6, px: -15, hd: 6, a1: 9, b1: -20, c1: 30, c2: 46, x_f1: -8 } } },
  crow: {
    breath: { lean: 1, hd: -1.5 },
    wind: { lean: 9, sit: -8, px: 7, hd: 14, jw: -16, r1: 12, l1: -10 }, jab: { lean: -14, sit: 12, px: -20, hd: 30, jw: 4, r1: -6, r2: -10, l1: -12, l2: -10, c1: -14, c2: -20 }, hit: { lean: -20, sit: 14, px: -17, hd: 12, r1: 26, l1: -20 }, wind2: { lean: 9, sit: 0, px: -4, hd: 26, jw: -14, r1: 16, l1: -10 }, jab2: { lean: -12, sit: 16, px: -20, hd: 24, jw: 4, r1: -10, r2: -10, l1: -8, c1: -14, c2: -20 },
    guard: { lean: 6, sit: -2, hd: -14, r1: -20, l1: 20 }, hurt: { lean: 13, sit: 5, px: 5, hd: 16, r1: 22, r2: 16, l1: -26 }, stun: { lean: -8, sit: 14, hd: -20, r1: 24, r2: 12, l1: -24, l2: -12 }, fall: { lean: -16, sit: 22, hd: -24, r1: 44, r2: 20, l1: -40, l2: -20, c1: 20, c2: 20 },
    at: { wing: { lean: 12, r1: 34, r2: 26 }, body: { sit: 7, lean: 6, hd: -10 }, down: { sit: 14, lean: -8, hd: -12 } }, ram: { wind: { lean: 8, sit: -4, px: 6, hd: 8 }, jab: { lean: -14, sit: 10, px: -14, r1: 16, l1: -12 } } },
  spider: {
    breath: { sit: 1, ab: 1.1, A1: 2, B1: -2, A2: 2 },
    wind: { lean: 13, sit: -3, px: 5, A1: 34, A2: 34, B1: 28, B2: 36, ab: -4, y_g1: -5, x_g1: -2 }, hit: { lean: -10, sit: 4, px: -13, A1: -26, A2: -2, B1: -40, B2: 0, ab: 5, x_g1: -7, x_g2: -6 }, jab: { lean: -5, sit: 3, px: -9, A1: -20, A2: -20, B1: -26 },
    guard: { sit: 6, A1: 30, A2: -50, B1: 20, B2: -40 }, cast: { lean: -9, sit: -3, px: 3, ab: -24, A1: -14, A2: -36, B1: 6, B2: -6 }, spit: { lean: 5, sit: 1, px: -7, ab: -34, A1: 14, A2: 10, B1: 10 }, hurt: { lean: 7, sit: 3, px: 6, ab: 6, A1: 20, B1: 16 }, stun: { lean: -4, sit: 9, ab: 6, A1: -30, B1: -30, A2: -30 }, fall: { lean: -4, sit: 15, ab: 8, A1: -46, A2: -50, B1: -54, B2: -60, x_g1: -6, x_g3: -6, x_g5: 6, x_g6: 8 },
    at: { leg: { lean: -8, sit: 7, A1: -20, B1: -14 }, body: { sit: 6, lean: 4, ab: 8 }, down: { sit: 9, lean: -4, ab: 6 } }, ram: { wind: { lean: 5, px: 5 }, jab: { lean: -5, sit: 3, px: -12, x_g1: -6 } } },
  maggot: {
    breath: { n1: 2, n2: 1.5, z_bo: .012 },
    jab: { lean: -9, sit: 0, px: -14, n1: -18, n2: -16 }, wind: { lean: 8, px: 6, n1: 14, n2: 14 }, hit: { lean: -9, px: -14, n1: -18, n2: -16 }, guard: { sit: 2, n1: -58, n2: -44, m1: 20, m2: 10, m4: 26, m3: -20, z_bo: -.05 }, cast: { lean: 5, n1: 24, n2: 12, z_bo: .13 }, spit: { lean: -5, px: -5, n1: -16, n2: -22, z_bo: -.07 },
    hurt: { lean: 6, px: 5, n1: 20, n2: 16, z_bo: -.05 }, stun: { n1: -34, n2: -26, sit: 1 }, fall: { n1: -40, n2: -60, sit: 6, z_bo: -.22 }, at: { body: { z_bo: -.08, n1: -14, n2: -8 }, down: { sit: 3, z_bo: -.1, n2: -20 } }, ram: { wind: { lean: 8, px: 6, n1: 14 }, jab: { lean: -9, px: -14, n1: -18 } } },
  knight: {
    coil: { w1: -14 },
    breath: { lean: .7, sit: .8, b1: -1.2, hd: -.5 }, idle: { a2: -52, w1: 80 },
    prep: { lean: 6, sit: 6, px: 1, hd: -6, a1: -12, a2: 104, w1: 146, b1: 10, bk: 1 }, wind: { lean: 6, sit: 5, px: 0, hd: -6, a1: 150, a2: 10, w1: 38, grip: 1, bk: 1, ba: 1, b2: 0 }, hit: { lean: -19, sit: 11, px: -9, hd: 14, a1: 48, a2: -26, w1: 84, b1: 26, b2: 14, grip: 1, x_f1: -11 },
    jab: { lean: -11, sit: 7, px: -7, hd: 7, a1: 48, a2: -22, w1: 86, b1: -16, x_f1: -7 }, wind2: { lean: -7, sit: 7, px: -2, hd: 6, a1: 10, a2: -40, w1: 72, b1: -10 }, jab2: { lean: -4, sit: 5, px: -7, hd: 4, a1: 74, a2: 14, w1: 74, b1: -24, x_f1: -7 },
    guard: { lean: 3, sit: 7, hd: -6, a1: 18, a2: 20, w1: 142, b1: 34, b2: 40 }, hurt: { lean: 9, sit: 3, px: 3, hd: 8, a1: -12, w1: 10, b1: -14 }, stun: { lean: -9, sit: 10, hd: -12, a1: 8, a2: -20, w1: 12, b1: 10 }, fall: { lean: -22, sit: 29, hd: -18, a1: 26, a2: -30, w1: 40, b1: 20 },
    mv: { '연달아': { wind: { lean: 7, sit: 5, px: 3, hd: -5, a1: 142, a2: 14, w1: 66, b1: -18, bk: 1, ba: 1 } } } },
  porter: {
    breath: { lean: .7, sit: .7, a1: 1.2, b1: -1.2, hd: -.8, z_to: .008 },
    wind: { lean: 9, sit: 2, px: 4, hd: -5, a1: 142, a2: 26, b1: -14 }, hit: { lean: -17, sit: 4, px: -9, hd: 10, a1: 40, a2: 4, b1: 12, x_s1: -10, x_s2: -5 },
    guard: { lean: -5, sit: 4, a1: 30, a2: 50, b1: 24, b2: 30 }, hurt: { lean: 7, sit: 2, px: 4, hd: 9, a1: -12, b1: -10 }, stun: { lean: -8, sit: 5, hd: -14, a1: 10, b1: 8 }, fall: { lean: -20, sit: 9, hd: -18, a1: 22, b1: 22, pk: -10, x_s1: -4, x_s2: 4 },
    at: { arm: { lean: 6, a1: -26, a2: -14 }, pack: { lean: 8, pk: 8, hd: -6 }, body: { lean: -8, sit: 4, hd: -8 }, down: { lean: -11, sit: 6, hd: -8 } },
    mv: { '배로 툭': { wind: { lean: -13, sit: 5, px: 9, hd: 6, a1: 6, b1: 8 }, jab: { lean: 15, sit: 0, px: -22, hd: -10, a1: -34, a2: -8, b1: -30, z_to: .09, x_s1: -17, x_s2: -12 } } }, ram: { wind: { lean: -7, sit: 4, px: 6 }, jab: { lean: 8, px: -14, b1: -22, z_to: .06, x_s1: -14, x_s2: -9 } } },
  captain: {
    breath: { lean: .6, sit: .8, a1: 1, b1: -1.2, hd: -.5 },
    wind: { lean: 8, sit: 5, px: 3, hd: -6, a1: 146, a2: 84, w1: 26, grip: 1 }, hit: { lean: -17, sit: 12, px: -10, hd: 13, a1: 64, a2: 4, w1: 2, b1: 20, b2: 18, grip: 1, x_f1: -11 },
    jab: { lean: -10, sit: 7, px: -7, hd: 7, a1: 62, a2: 8, w1: 10, b1: -14, x_f1: -7 }, wind2: { lean: -6, sit: 8, px: -2, hd: 6, a1: 14, a2: 6, w1: 12, b1: -10 }, jab2: { lean: -3, sit: 6, px: -8, hd: 4, a1: 92, a2: 34, w1: 40, b1: -26, x_f1: -8 },
    prep: { lean: -8, sit: 10, px: 2, hd: 10, a1: -24, a2: -6, w1: -14, b1: 22, b2: 20 }, guard: { lean: 3, sit: 6, hd: -4, a1: 2, a2: 104, w1: 76, b1: 40, b2: 60, cp: 18 }, cast: { lean: 5, sit: 1, hd: 6, a1: 8, b1: 88, b2: 42 }, hurt: { lean: 9, sit: 3, px: 3, hd: 7, a1: -12, b1: -16 }, stun: { lean: -9, sit: 11, hd: -12, a1: 20, a2: -8, b1: 12 }, fall: { lean: -22, sit: 30, hd: -18, a1: 36, a2: -8, w1: -10, b1: 20 },
    at: { head: { lean: 9, hd: 15 }, arm: { lean: 8, a1: -22, a2: -14 }, leg: { lean: -12, sit: 10, x_f1: 6 }, body: { lean: -11, sit: 5, hd: -6, a1: 8 }, down: { lean: -14, sit: 12, hd: -10 } },
    mv: { '몸통을': { wind: { lean: 11, sit: 7, px: 4, hd: -8, a1: 74, a2: 104, w1: 74, grip: 1 }, hit: { lean: -20, sit: 13, px: -11, hd: 14, a1: 64, a2: -2, w1: 8, grip: 1, x_f1: -12 } }, '머리를': { wind: { lean: 5, sit: 2, px: 2, hd: -4, a1: 168, a2: 30, w1: 0, grip: 1 }, hit: { lean: -15, sit: 9, px: -10, hd: 11, a1: 88, a2: 8, w1: 4, grip: 1, x_f1: -11 } }, '망토를': { guard: { lean: -5, sit: 9, px: 3, hd: -9, a1: -16, a2: 116, w1: 82, b1: 40, b2: 60, cp: 26, wrap: 1 } }, '찌르며': { wind: { lean: 10, sit: 7, px: 8, hd: -7, a1: -62, a2: 96, w1: 98, b1: -10 }, jab: { lean: -15, sit: 8, px: -12, hd: 12, a1: 84, a2: 6, w1: 12, b1: -30, b2: 10, x_f1: -13 } }, '세 번 연달아': { wind: { lean: 7, sit: 6, px: 3, hd: -5, a1: 104, a2: 60, w1: 68, b1: -16 } } } },
  alchemist: {
    breath: { lean: .9, sit: .8, a1: 1.4, b1: -1.6, hd: -.6 },
    wind: { lean: 8, sit: 3, px: 3, hd: -5, a1: 66, a2: 34 }, jab: { lean: -14, sit: 5, px: -7, hd: 7, a1: 62, a2: -34, b1: -16, nock: 1, x_f1: -6 }, cast: { lean: 9, sit: 2, px: 4, hd: -4, a1: 132, a2: -74, b1: 14, ba: 1 },
    guard: { lean: -7, sit: 8, hd: -8, a1: 20, a2: -6, b1: 40, b2: 70 }, hurt: { lean: 11, sit: 4, px: 3, hd: 9, a1: -14, a2: 12, b1: -18, b2: 10 }, fall: { lean: -24, sit: 26, hd: -20, a1: 20, a2: -50, b1: 26 },
    mv: { '병 조각으로': { idle: { shard: 1, a1: 6, a2: 6 }, wind: { lean: 9, sit: 3, px: 3, a1: 128, a2: -70, b1: -14, shard: 1, ba: 1 }, jab: { lean: -17, sit: 6, px: -11, hd: 8, a1: 64, a2: -24, b1: -26, shard: 1, x_f1: -8 } } } },
  subject: {
    coil: { b1: 4, px: -1 },
    breath: { lean: .8, sit: .8, a1: 1.4, b1: -1, z_b2: .015, hd: -.6 },
    prep: { lean: 4, sit: 6, hd: -10, a1: 26, a2: 40, b1: 8, z_b1: .16, z_b2: .24 }, wind: { lean: 10, sit: 5, px: 4, hd: -6, a1: 20, b1: 146, b2: 30, z_b1: .1, z_b2: .22 }, hit: { lean: -20, sit: 11, px: -9, hd: 12, a1: -20, b1: 78, b2: 4, z_b1: .1, z_b2: .26, x_f1: -9 },
    guard: { lean: -4, sit: 6, b1: 40, b2: 40 }, fall: { lean: -22, sit: 25, hd: -20, a1: 26, b1: 22, b2: 6 }, at: { head: { lean: 10, hd: 17 }, arm: { lean: 8, b1: -26, b2: -12 }, body: { lean: -14, sit: 6, hd: -8, a1: 12 }, down: { lean: -17, sit: 11, hd: -12 } }, ram: { wind: { lean: 8, sit: 3, px: 4 }, jab: { lean: -19, sit: 6, px: -13, hd: 6, a1: -24, x_f1: -6 } } },
  zealot: {
    breath: { lean: 1, sit: .8, a1: 1.6, b1: -2, hd: -1.2 },
    prep: { lean: -9, sit: 8, hd: -12, a1: 30, a2: -112, w1: -30, b1: 14, b2: 104 }, wind: { lean: -14, sit: 11, px: 5, hd: -8, a1: 34, a2: -118, w1: -30, b1: 18, b2: 108 }, hit: { lean: -30, sit: -4, px: -22, hd: 22, a1: 34, a2: -110, w1: -30, b1: 20, b2: 104, x_f1: -16, y_f1: -9, x_f2: 12, y_f2: -12, hop: 12 },
    jab: { lean: -13, sit: 5, px: -8, hd: 7, a1: 54, a2: 6, w1: 16, x_f1: -7 },
    mv: { '얕게 찌르려': { wind: { lean: 9, sit: 5, px: 6, hd: -5, a1: -74, a2: 92, w1: 24 }, jab: { lean: -17, sit: 7, px: -11, hd: 12, a1: 88, a2: 6, w1: 26, b1: -28, x_f1: -10 } }, '얕게 베려': { wind: { lean: 9, sit: 3, px: 3, hd: 8, a1: 108, a2: 66, w1: 30, b1: -20 }, jab: { lean: -15, sit: 6, px: -10, hd: 6, a1: 50, a2: -10, w1: 28, x_f1: -8 } } } },
  guardian: { // b1, b2: 방패가 떨어진 뒤에 보이는 왼팔
    breath: { lean: .7, sit: .8, a1: 1.2, b1: -1.4, hd: -.5 }, ram: { wind: { lean: 8, sit: 4, px: 4, hd: 4, b1: -26, b2: 30 }, jab: { lean: -19, sit: 6, px: -13, hd: 6, a1: -14, b1: 34, b2: 50, x_f1: -6 } },
    guard: { lean: -4, sit: 7, px: -2, hd: -3, a1: 22, a2: 16, x_sh: -21, y_sh: 0, z_sh: .16 }, wind: { lean: 9, sit: 7, px: 6, hd: -7, a1: -62, a2: 98, w1: 6, x_sh: -17, z_sh: .08, fr: 1 }, hit: { lean: -17, sit: 9, px: -11, hd: 13, a1: 92, a2: -2, w1: -12, x_sh: 2, x_f1: -11 },
    jab: { lean: -11, sit: 6, px: -9, hd: 8, a1: 80, a2: 0, w1: -8, x_sh: 0, x_f1: -8 }, wind2: { lean: 2, sit: 6, px: 0, a1: -58, a2: 90, w1: 4 }, jab2: { lean: -13, sit: 7, px: -11, hd: 9, a1: 96, a2: 4, w1: -12, x_f1: -9 }, mv: { '연달아': { wind: { lean: 6, sit: 6, px: 4, hd: -5, a1: -66, a2: 92, w1: 6, x_sh: -4 } } },
    hurt: { lean: 10, sit: 4, px: 3, hd: 8, a1: -14, a2: -8, sh: -8 }, fall: { lean: -22, sit: 27, hd: -20, a1: 26, sh: 22 } },
  flask: {
    breath: { bo: 2, ck: 2 },
    cast: { lean: 15, sit: -3, px: 4, z_bo: .1, c1: 16, c2: 10, c3: -16 }, jab: { lean: -26, sit: 0, px: -11, z_bo: -.05, c1: -20, c3: 20, ck: 20 }, spit: { lean: -44, sit: -4, px: -12, z_bo: -.06, c1: -24, c3: 24, ck: 24 }, wind: { lean: 12, px: 4, z_bo: .08 }, hit: { lean: -24, px: -11 }, guard: { z_bo: -.04, sit: 3 },
    hurt: { lean: 15, sit: 2, px: 5, z_bo: -.04, c1: 20, c3: -14 }, stun: { lean: -12, sit: 9 }, fall: { lean: -38, sit: 16, c1: 20, c3: -20 }, at: { body: { lean: 8, z_bo: -.05 }, down: { sit: 9, z_bo: -.08 } }, ram: { wind: { lean: 12, px: 5 }, jab: { lean: -22, px: -14 } } },
  golem: {
    breath: { lean: .8, sit: 0, a1: 2, a2: 1.6, b2: -2, z_to: .01, hd: 2 },
    wind: { lean: 10, px: 4, z_pe: .16, z_to: .08, a1: 104, a2: 24, b2: -44, z_a2: .1, z_b2: .1, hd: 6 }, hit: { lean: -38, px: -15, a1: 62, a2: -10, b2: 72, z_a2: .24, z_b2: .22, z_pe: -.2, z_to: .06, hd: 10 }, jab: { lean: -16, px: -6, z_pe: -.05, a1: 40, b2: 20 },
    guard: { lean: -5, z_pe: -.06, a1: 10, a2: -74, b2: 78, hd: -6 }, hurt: { lean: 9, px: 4, a1: -14, b2: -14, z_to: -.03, hd: 14 }, stun: { lean: -9, z_pe: -.12, a1: 10, b2: 8, z_to: -.04, hd: -14 }, fall: { lean: -12, z_to: -.14, a1: 26, b2: -14, z_pe: -.6 },
    at: { core: { lean: -12, z_pe: -.05, a2: -30, b2: 24, hd: -10 }, body: { lean: 8, z_to: -.05, hd: 12 }, down: { z_pe: -.16, z_to: -.07 } }, ram: { wind: { lean: 8, px: 3 }, jab: { lean: -20, px: -12, a1: 30, b2: 20 } },
    mv: { '거울처럼': { guard: { lean: -14, z_pe: -.2, a1: 22, a2: -34, b2: 40, z_to: .08, z_a2: -.06, z_b2: -.06, hd: -10 } } } },
  wraith: {
    breath: { lean: 1.4, a1: 2.4, a2: 2, b1: -2.4, b2: 2, hd: -1.6 },
    wind: { lean: 10, sit: -4, px: 5, hd: 4, a1: 130, a2: -84, b1: -10, ba: 1 }, jab: { lean: -18, sit: 3, px: -14, hd: 8, a1: 46, a2: -74, b1: -16 }, wind2: { lean: 4, sit: -2, px: -3, hd: 4, a1: -20, b1: 150, b2: 8, bb: 1, s_a2: 1 }, jab2: { lean: -16, sit: 4, px: -13, hd: 6, a1: -26, b1: 112, b2: -122, bb: 1, s_a2: 1 }, hit: { lean: -18, sit: 3, px: -13, a1: 46, a2: -74 },
    guard: { lean: -4, sit: 4, a1: 20, a2: -30, b1: 20 }, hurt: { lean: 15, sit: 2, px: 6, hd: 14, a1: -18, b1: -24 }, stun: { lean: -12, sit: 10, hd: -16, a2: -60 }, fall: { lean: -26, sit: 14, hd: -24, a1: 14, a2: -90, b1: 20, z_pe: -.1 }, at: { body: { lean: 6, sit: 3, hd: 8 }, down: { sit: 10, lean: -18 } }, ram: { wind: { lean: 10, px: 5 }, jab: { lean: -20, px: -15 } } },
  priest: {
    breath: { lean: .7, sit: .5, a1: 1, hd: -.6, b1: -1 },
    cast: { lean: 6, sit: 0, hd: 9, a1: 58, a2: 28, b1: 34, hl: 24 }, wind: { lean: 7, sit: 2, px: 2, hd: -4, a1: 16, a2: 10, w1: -58 }, jab: { lean: -12, sit: 4, px: -7, hd: 8, a1: 46, a2: 12, w1: 74, b1: -14 }, hit: { lean: -12, sit: 4, px: -7, a1: 46, a2: 12, w1: 74 }, guard: { lean: 2, sit: 4, hd: -8, a1: 20 },
    hurt: { lean: 10, sit: 2, px: 3, hd: 10, a1: -10, b1: -12, hl: 10 }, stun: { lean: -9, sit: 6, hd: -14, a1: 10, hl: -10 }, fall: { lean: -24, sit: 20, hd: -22, a1: 24, b1: 16, hl: -20 }, at: { head: { lean: 9, hd: 14, hl: 12 }, arm: { lean: 8, a1: -20 }, leg: { lean: -12, sit: 8 }, body: { lean: -12, sit: 4, hd: -8 }, down: { lean: -15, sit: 9, hd: -12 } } },
  chimera: {
    breath: { lean: .5, sit: .8, hA: 1.4, n1: 1.6, n2: 2.4, hB: -2 },
    prep: { lean: 3, sit: 6, px: 6, hA: -9, jA: -8, n1: 6 }, wind: { lean: 5, sit: 9, px: 9, hA: 11, jA: -24, n1: 8, n2: 6 }, hit: { lean: 2, sit: -3, px: -19, hA: -4, jA: 10, n1: -10, x_l1: -14, y_l1: -12, x_l2: -10, y_l2: -7, hop: 9 }, jab: { lean: 1, sit: -1, px: -14, hA: 3, jA: 9, x_l1: -10, y_l1: -8, x_l2: -6, y_l2: -4, hop: 6 },
    cast: { lean: 2, sit: 0, n1: 16, n2: 14, hB: 6, jB: -20, hA: -4 }, spit: { lean: -1, px: -5, n1: -16, n2: -14, hB: 20, jB: -24, hA: 4, x_l1: -3 }, guard: { sit: 6, hA: -8 }, hurt: { lean: 3, sit: 2, px: 6, hA: 12, n1: 10, n2: 10 }, stun: { lean: -2, sit: 8, hA: -12, n1: -18, n2: -20, hB: -20 }, fall: { lean: -3, sit: 18, hA: -10, n1: -34, n2: -40, hB: -20, x_l1: -10, x_l2: -10, x_h2: 6 },
    at: { headA: { hA: 20, jA: -10, lean: 4 }, headB: { n1: 18, n2: 24, hB: 16 }, leg: { lean: -4, sit: 7 }, body: { sit: 5, lean: 2, hA: 8 }, down: { sit: 8, lean: -3, hA: -8, n1: -10 } }, ram: { wind: { px: 7, sit: 4 }, jab: { lean: -3, px: -14, x_l1: -10, x_l2: -6 } },
    mv: { '얕게 물려': { wind: { lean: 4, sit: 7, px: 7, hA: 10, jA: -22, n1: 6, n2: 4 } }, '고개를 빼고': { wind: { lean: 1, px: 3, n1: 14, n2: 14, hB: 8, jB: -16 }, jab: { lean: -2, px: -7, n1: -34, n2: -26, hB: 34, jB: 14, x_l1: -5 } } } },
  inquisitor: {
    breath: { lean: .6, sit: .7, a1: 1, b1: -1.2, hd: -.5 },
    wind: { lean: 8, sit: 4, px: 3, hd: -6, a1: 6, b1: 150, b2: 34, w1: 30 }, hit: { lean: -16, sit: 9, px: -9, hd: 12, a1: -10, b1: 66, b2: 8, w1: 26, x_f1: -9 }, cast: { lean: -5, sit: 2, px: -3, hd: 5, a1: 14, a2: 26, b1: 62, b2: 10, w1: -30 }, spit: { lean: -13, sit: 4, px: -8, hd: 9, a1: 6, a2: 20, b1: 90, b2: 6, w1: 14, x_f1: -7 }, jab: { lean: -11, sit: 5, px: -9, hd: 6, b1: 84, b2: 6, w1: 10, x_f1: -6 },
    guard: { lean: 2, sit: 6, b1: 30, b2: 50 }, hurt: { lean: 9, sit: 3, px: 3, hd: 8, a1: -8, b1: -16 }, stun: { lean: -9, sit: 9, hd: -12, a1: 8, b1: 12 }, fall: { lean: -22, sit: 27, hd: -18, a1: 20, b1: 24 }, at: { head: { lean: 9, hd: 15 }, arm: { lean: 8, b1: -26, b2: -12 }, leg: { lean: -12, sit: 9 }, body: { lean: -12, sit: 5, hd: -7 }, down: { lean: -15, sit: 11, hd: -11 } } },
  orben: {
    breath: { lean: .7, sit: .6, a1: 1.2, a2: 1, b1: -1.4, hd: -.6 },
    cast: { lean: 9, sit: 1, px: 4, hd: -4, a1: 96, a2: 34, b1: 16 }, jab: { lean: -13, sit: 5, px: -8, hd: 7, a1: 72, a2: -24, b1: -18, nock: 1, x_f1: -6 }, wind: { lean: 10, sit: 3, px: 4, hd: -6, a1: 96, a2: 62, b1: 20, z_w1: .5 }, hit: { lean: -18, sit: 8, px: -10, hd: 10, a1: 78, a2: -20, b1: -20, nock: 1, x_f1: -8 },
    guard: { lean: -4, sit: 6, a1: 10, b1: 40, b2: 70 }, hurt: { lean: 10, sit: 3, px: 3, hd: 9, a1: -12, b1: -16 }, stun: { lean: -9, sit: 9, hd: -13, a1: 6, b1: 12 }, fall: { lean: -22, sit: 27, hd: -20, a1: 20, b1: 24 } },
  orben2: {
    breath: { lean: .8, sit: .8, a1: 1.6, b1: -1.6, z_to: .012, hd: -1 },
    prep: { lean: -9, sit: 7, px: -3, hd: 10, a1: -10, b1: -8, z_to: .05, z_a2: .08, z_b2: .08 }, wind: { lean: 9, sit: 4, px: 4, hd: -6, a1: 122, a2: 36, b1: -30 }, jab: { lean: -14, sit: 7, px: -9, hd: 8, a1: 58, a2: 4, b1: -20, x_f1: -8 }, wind2: { lean: 4, sit: 6, px: -3, a1: -20, b1: 112, b2: 34 }, jab2: { lean: -16, sit: 8, px: -10, hd: 8, a1: -24, b1: 62, b2: 6, x_f1: -8 }, hit: { lean: -19, sit: 11, px: -10, hd: 12, a1: 60, a2: 4, b1: 62, b2: 6, z_a2: .12, z_b2: .12, x_f1: -10 },
    guard: { lean: -7, sit: 8, hd: -8, a1: 20, a2: -76, b1: 26, b2: 66, z_to: .03 }, cast: { lean: 7, sit: 0, hd: 14, a1: -40, b1: -44, z_to: .08 }, hurt: { lean: 9, sit: 3, px: 3, hd: 9, a1: -12, b1: -14 }, stun: { lean: -9, sit: 10, hd: -13, a1: 10, b1: 10 }, fall: { lean: -20, sit: 28, hd: -18, a1: 22, b1: 24 },
    mv: { '부푼 두 팔로': { wind: { lean: 10, sit: 3, px: 4, hd: 4, a1: 142, a2: 22, b1: 158, b2: 8, z_a2: .1, z_b2: .1 } }, '커다란 손으로': { wind: { lean: 8, sit: 5, px: 3, hd: -4, a1: -10, b1: 148, b2: 26, z_b2: .2, s_a2: 1 }, hit: { lean: -18, sit: 9, px: -10, hd: 10, a1: -20, b1: 86, b2: 4, z_b2: .3, x_f1: -9, s_a2: 1 } } } }
};
