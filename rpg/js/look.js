/* ── 내 모습 꾸미기 │ 얼굴·머리·몸·옷·장비 ─────────────────
   고른 모습은 캐릭터 창(앞·뒤·옆), 마을 지도 위, 전투 화면에
   똑같이 나타난다. 값은 저장되고 처음 모습으로 되돌릴 수 있다. */
(function () {
  'use strict';

  var SKIN = [['살구', '#e8c9a0'], ['밀', '#dcbb92'], ['구릿빛', '#c99a6a'], ['잿빛', '#b9a894'], ['창백', '#f0dcc4']];
  var HAIR = [['검정', '#241c18'], ['진갈색', '#3a2a20'], ['밤색', '#5a3a24'], ['붉은밤', '#7a3a24'], ['잿빛', '#8a8478'], ['백발', '#d8d2c4'], ['금빛', '#c9a45a']];
  var CLOTH = [['남색', '#3f5070'], ['자주', '#6a3a52'], ['초록', '#46603f'], ['갈색', '#6a4a30'], ['잿빛', '#5a5a62'], ['붉은', '#7a3a32'], ['크림', '#c9b48a']];
  var CAPEC = [['검은', '#2c2622'], ['붉은', '#7a3a32'], ['남색', '#3a4a68'], ['초록', '#3f5840'], ['잿빛', '#6a6a70']];
  var OPT = {
    face: [['둥근', '둥근'], ['긴', '긴'], ['각진', '각진']],
    eye: [['보통', '보통'], ['큰', '큰'], ['가는', '가는'], ['날카로운', '날카']],
    brow: [['보통', '보통'], ['짙은', '짙은'], ['가는', '가는'], ['치켜올린', '치켜']],
    nose: [['보통', '보통'], ['오뚝', '오뚝'], ['낮은', '낮은']],
    mouth: [['보통', '보통'], ['웃음', '웃음'], ['다문', '다문']],
    beard: [['없음', '없음'], ['콧수염', '콧'], ['턱수염', '턱'], ['온수염', '온']],
    hairStyle: [['짧은', '짧은'], ['긴', '긴'], ['묶은', '묶은'], ['상투', '상투'], ['민머리', '민머리']],
    build: [['보통', '보통'], ['마른', '마른'], ['넓은', '넓은']],
    height: [['작은', '작은'], ['보통', '보통'], ['큰', '큰']],
    cloth: [['평민복', '평민복'], ['가죽', '가죽'], ['사슬', '사슬'], ['판금', '판금'], ['비단', '비단']],
    cape: [['없음', '없음'], ['짧은', '짧은'], ['긴', '긴']],
    helm: [['없음', '없음'], ['가죽모자', '가죽모자'], ['투구', '투구'], ['뚜껑', '뚜껑']],
    weapon: [['검', '검'], ['장검', '장검'], ['창', '창'], ['활', '활'], ['지팡이', '지팡이'], ['도끼', '도끼'], ['없음', '없음']],
    shield: [['없음', '없음'], ['나무 방패', '나무'], ['강철 방패', '강철']],
    jewelry: [['없음', '없음'], ['목걸이', '목걸이'], ['반지', '반지'], ['둘 다', '둘다']]
  };
  function def() {
    return {
      skin: '#e8c9a0', hair: '#3a2a20', hairStyle: '짧은', face: '둥근', eye: '보통', brow: '보통',
      nose: '보통', mouth: '보통', beard: '없음', build: '보통', height: '보통',
      cloth: '평민복', clothColor: '#3f5070', cape: '없음', capeColor: '#7a3a32',
      helm: '없음', weapon: '검', shield: '없음', jewelry: '없음'
    };
  }
  window.LOOK_OPT = OPT; window.LOOK_SKIN = SKIN; window.LOOK_HAIR = HAIR; window.LOOK_CLOTH = CLOTH; window.LOOK_CAPE = CAPEC;
  window.lookDef = def;
  window.lookGet = function () {
    if (!G) return def();
    if (!G.look) G.look = def();
    var d = def();
    for (var k in d) if (G.look[k] === undefined) G.look[k] = d[k];
    return G.look;
  };

  function k() { return window.TMK; }
  function sh(c, v) { return k() ? k().shade(c, v) : c; }
  function r1(n) { return Math.round(n * 10) / 10; }
  function P(a) { var s = []; for (var i = 0; i < a.length; i += 2) s.push(r1(a[i]) + ',' + r1(a[i + 1])); return s.join(' '); }
  function R(x, y, w, h, f, o, rx) { return '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '"' + (rx ? ' rx="' + rx + '"' : '') + ' fill="' + f + '"' + (o ? ' ' + o : '') + '/>'; }
  function C(cx, cy, r, f, o) { return '<circle cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="' + r1(r) + '" fill="' + f + '"' + (o ? ' ' + o : '') + '/>'; }
  function E(cx, cy, rx, ry, f, o) { return '<ellipse cx="' + r1(cx) + '" cy="' + r1(cy) + '" rx="' + r1(rx) + '" ry="' + r1(ry) + '" fill="' + f + '"' + (o ? ' ' + o : '') + '/>'; }
  function PG(a, f, o) { return '<polygon points="' + P(a) + '" fill="' + f + '"' + (o ? ' ' + o : '') + '/>'; }
  function PL(d, f, st, sw, o) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (st ? ' stroke="' + st + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round"' : '') + (o ? ' ' + o : '') + '/>'; }
  function LN(x1, y1, x2, y2, st, sw, o) { return '<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" stroke="' + st + '" stroke-width="' + sw + '" stroke-linecap="round"' + (o ? ' ' + o : '') + '/>'; }

  /* ── 몸 그리기: 발밑 (0,0), 키 150 ─────────── */
  function figure(L, dir, opt) {
    opt = opt || {};
    var bw = L.build === '넓은' ? 1.12 : L.build === '마른' ? .9 : 1;
    var hs = L.height === '큰' ? 1.05 : L.height === '작은' ? .95 : 1;
    var skin = L.skin, hair = L.hair, cloth = L.clothColor;
    var dirBack = dir === 2, side = dir === 1 || dir === 3;
    var sw = 15.5 * bw, hw = 10.5 * bw;
    var s = '';
    function pf(d, f, st, swd, o) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (st ? ' stroke="' + st + '" stroke-width="' + swd + '" stroke-linejoin="round"' : '') + (o ? ' ' + o : '') + '/>'; }
    function rr(x, y, w, h, f, o) { return '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '" fill="' + f + '"' + (o ? ' ' + o : '') + '/>'; }
    function cc(x, y, r, f, o) { return '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(r) + '" fill="' + f + '"' + (o ? ' ' + o : '') + '/>'; }
    function ee(x, y, rx, ry, f, o) { return '<ellipse cx="' + r1(x) + '" cy="' + r1(y) + '" rx="' + r1(rx) + '" ry="' + r1(ry) + '" fill="' + f + '"' + (o ? ' ' + o : '') + '/>'; }
    var g = function (y) { return y * hs; };
    var topY = g(-118), hipY = g(-86), kneeY = g(-44);

    // ── 망토 ──
    if (L.cape !== '없음') {
      var cl = L.cape === '긴' ? 1.14 : .96;
      s += pf('M' + r1(-sw) + ',' + r1(g(-120)) + ' C' + r1(-sw - 10) + ',' + r1(g(-96)) + ' ' + r1(-sw - 8) + ',' + r1(g(-58)) + ' ' + r1(-sw - 3) + ',' + r1(g(-10) * cl) +
        ' Q0,' + r1(g(-6) * cl) + ' ' + r1(sw + 3) + ',' + r1(g(-10) * cl) + ' C' + r1(sw + 8) + ',' + r1(g(-58)) + ' ' + r1(sw + 10) + ',' + r1(g(-96)) + ' ' + r1(sw) + ',' + r1(g(-120)) + ' Z',
        L.capeColor, 'rgba(16,9,4,.55)', .9);
      s += pf('M' + r1(-sw + 3) + ',' + r1(g(-112)) + ' C' + r1(-sw - 4) + ',' + r1(g(-84)) + ' ' + r1(-sw - 2) + ',' + r1(g(-50)) + ' ' + r1(-sw + 2) + ',' + r1(g(-16) * cl), 'none', sh(L.capeColor, .72), 1.1, 'opacity=".8"');
      s += pf('M' + r1(sw - 4) + ',' + r1(g(-112)) + ' C' + r1(sw + 4) + ',' + r1(g(-84)) + ' ' + r1(sw + 2) + ',' + r1(g(-50)) + ' ' + r1(sw - 2) + ',' + r1(g(-16) * cl), 'none', sh(L.capeColor, 1.26), 1, 'opacity=".5"');
      s += pf('M' + r1(-sw + 2) + ',' + r1(g(-118)) + ' Q0,' + r1(g(-112)) + ' ' + r1(sw - 2) + ',' + r1(g(-118)), 'none', '#d9b168', 1.4, 'opacity=".65"');
    }
    // ── 다리 ──
    function leg(x0, x1, col) {
      return pf('M' + r1(x0) + ',' + r1(hipY) + ' C' + r1(x0 - 1) + ',' + r1(kneeY + 16) + ' ' + r1(x0 + 1) + ',' + r1(kneeY) + ' ' + r1(x0 + 1.4) + ',' + r1(g(-6)) +
        ' L' + r1(x1 - 1.6) + ',' + r1(g(-6)) + ' C' + r1(x1 - 1.4) + ',' + r1(kneeY) + ' ' + r1(x1 + 1) + ',' + r1(kneeY + 16) + ' ' + r1(x1) + ',' + r1(hipY) + ' Z', col, 'rgba(14,8,4,.4)', .6);
    }
    s += leg(-hw + .6, -1.2, '#3f3429') + leg(1.2, hw - .6, '#372d24');
    s += pf('M' + r1(-hw + 1) + ',' + r1(kneeY) + ' q3,1 6,0', 'none', 'rgba(255,244,225,.14)', .8);
    s += pf('M' + r1(1.4) + ',' + r1(kneeY) + ' q3,1 6,0', 'none', 'rgba(255,244,225,.10)', .8);
    // 부츠
    function boot(x, w2) {
      return pf('M' + r1(x) + ',' + r1(g(-13)) + ' L' + r1(x + w2) + ',' + r1(g(-13)) + ' L' + r1(x + w2 + 1.2) + ',' + r1(g(-2.4)) +
        ' Q' + r1(x + w2 - 1) + ',' + r1(g(0)) + ' ' + r1(x + w2 - 3.4) + ',' + r1(g(-1)) + ' L' + r1(x + .6) + ',' + r1(g(-1.6)) +
        ' Q' + r1(x - 1.6) + ',' + r1(g(-3)) + ' ' + r1(x) + ',' + r1(g(-6)) + ' Z', '#2b231c', 'rgba(10,6,2,.5)', .6);
    }
    s += boot(-hw - 1, 8.6) + boot(1.6, 8.6);
    s += pf('M' + r1(-hw) + ',' + r1(g(-12)) + ' q4,-1.6 8,0', 'none', 'rgba(255,240,210,.16)', .9);
    // ── 몸통 ──
    s += pf('M' + r1(-sw) + ',' + r1(topY) + ' C' + r1(-sw - 2.4) + ',' + r1(g(-108)) + ' ' + r1(-hw - 2) + ',' + r1(g(-96)) + ' ' + r1(-hw) + ',' + r1(hipY) +
      ' Q0,' + r1(hipY + 2) + ' ' + r1(hw) + ',' + r1(hipY) + ' C' + r1(hw + 2) + ',' + r1(g(-96)) + ' ' + r1(sw + 2.4) + ',' + r1(g(-108)) + ' ' + r1(sw) + ',' + r1(topY) +
      ' Q0,' + r1(topY - 5) + ' ' + r1(-sw) + ',' + r1(topY) + ' Z', cloth, 'rgba(14,8,4,.45)', .75);
    // 옷자락
    s += pf('M' + r1(-hw - 1) + ',' + r1(hipY - 2) + ' Q0,' + r1(hipY - 4) + ' ' + r1(hw + 1) + ',' + r1(hipY - 2) + ' L' + r1(hw + 3.4) + ',' + r1(g(-70)) + ' Q0,' + r1(g(-66)) + ' ' + r1(-hw - 3.4) + ',' + r1(g(-70)) + ' Z', sh(cloth, .96), 'rgba(14,8,4,.4)', .6);
    s += pf('M' + r1(-hw) + ',' + r1(g(-70)) + ' q4,3 8,1 M' + r1(1) + ',' + r1(g(-69)) + ' q4,3 8,0', 'none', sh(cloth, 1.3), .8, 'opacity=".4"');
    // 음영·주름
    s += pf('M' + r1(-sw + 3) + ',' + r1(topY + 3) + ' C' + r1(-sw + 1) + ',' + r1(g(-102)) + ' ' + r1(-hw + 2) + ',' + r1(g(-92)) + ' ' + r1(-hw + 3) + ',' + r1(hipY - 3), 'none', sh(cloth, 1.22), 1.2, 'opacity=".45"');
    s += pf('M' + r1(sw - 4) + ',' + r1(topY + 3) + ' C' + r1(sw - 2) + ',' + r1(g(-102)) + ' ' + r1(hw - 3) + ',' + r1(g(-92)) + ' ' + r1(hw - 4) + ',' + r1(hipY - 3), 'none', sh(cloth, .68), 1.4, 'opacity=".55"');
    s += pf('M0,' + r1(topY + 2) + ' L0,' + r1(hipY - 2), 'none', sh(cloth, .78), .8, 'opacity=".5"');
    s += pf('M' + r1(-8) + ',' + r1(g(-96)) + ' q4,6 0,' + r1(g(-88) - g(-96)), 'none', sh(cloth, 1.18), .9, 'opacity=".35"');
    // 옷 종류별 결
    if (L.cloth === '사슬') {
      for (var r0 = 0; r0 < 6; r0++) s += pf('M' + r1(-sw + 2) + ',' + r1(topY + 6 + r0 * 6) + ' Q0,' + r1(topY + 8 + r0 * 6) + ' ' + r1(sw - 2) + ',' + r1(topY + 6 + r0 * 6), 'none', sh(cloth, r0 % 2 ? .6 : 1.3), .9, 'opacity=".55"');
      s += pf('M' + r1(-sw + 2) + ',' + r1(topY + 2) + ' Q0,' + r1(topY - 2) + ' ' + r1(sw - 2) + ',' + r1(topY + 2), 'none', sh(cloth, 1.35), 1.6);
    } else if (L.cloth === '판금') {
      s += pf('M' + r1(-sw + 2) + ',' + r1(topY + 8) + ' Q0,' + r1(topY + 1) + ' ' + r1(sw - 2) + ',' + r1(topY + 8), 'none', sh(cloth, 1.34), 2);
      s += pf('M' + r1(-hw + 1) + ',' + r1(hipY - 4) + ' Q0,' + r1(hipY - 10) + ' ' + r1(hw - 1) + ',' + r1(hipY - 4), 'none', sh(cloth, .62), 1.6);
      s += cc(0, topY + 13, 2.6, sh(cloth, 1.4));
      s += pf('M0,' + r1(topY + 6) + ' L0,' + r1(hipY - 5), 'none', sh(cloth, .66), .9);
      s += ee(-sw + 1, topY + 5, 6.4 * bw, 4.4, sh(cloth, 1.14), 'stroke="rgba(14,8,4,.45)" stroke-width=".5"');
      s += ee(sw - 1, topY + 5, 6.4 * bw, 4.4, sh(cloth, 1.04), 'stroke="rgba(14,8,4,.45)" stroke-width=".5"');
    } else if (L.cloth === '가죽') {
      s += pf('M' + r1(-sw + 4) + ',' + r1(topY + 6) + ' L' + r1(sw - 4) + ',' + r1(g(-96)), 'none', sh(cloth, .62), 3.2, 'opacity=".75"');
      s += pf('M' + r1(-sw + 6) + ',' + r1(g(-104)) + ' L' + r1(hw - 2) + ',' + r1(g(-92)), 'none', sh(cloth, .58), 2.4, 'opacity=".6"');
      s += cc(-sw + 8, topY + 10, 1.5, sh(cloth, 1.5)) + cc(sw - 9, topY + 14, 1.5, sh(cloth, 1.5));
      s += pf('M' + r1(-hw) + ',' + r1(g(-84)) + ' Q0,' + r1(g(-80)) + ' ' + r1(hw) + ',' + r1(g(-84)), 'none', sh(cloth, .55), 2);
    } else if (L.cloth === '비단') {
      s += pf('M0,' + r1(topY + 2) + ' L0,' + r1(g(-68)), 'none', sh(cloth, 1.32), 1.2, 'opacity=".6"');
      s += pf('M' + r1(-10) + ',' + r1(g(-88)) + ' q5,4 10,0 M' + r1(-10) + ',' + r1(g(-80)) + ' q5,4 10,0', 'none', '#d9b168', 1, 'opacity=".75"');
      s += pf('M' + r1(-sw + 1) + ',' + r1(topY + 2) + ' Q0,' + r1(topY + 8) + ' ' + r1(sw - 1) + ',' + r1(topY + 2), 'none', '#e8cf94', 1.6, 'opacity=".8"');
    } else {
      s += pf('M' + r1(-6) + ',' + r1(topY + 10) + ' q3,8 0,16', 'none', sh(cloth, .8), .9, 'opacity=".4"');
      s += pf('M' + r1(6) + ',' + r1(topY + 14) + ' q-3,8 0,16', 'none', sh(cloth, .8), .9, 'opacity=".35"');
    }
    // 허리띠
    s += rr(-hw - .6, hipY - 3.4, (hw + .6) * 2, 6, '#4a3524', 'rx="1"');
    s += rr(-hw - .6, hipY - 3.4, (hw + .6) * 2, 1.6, '#7a5a36');
    s += rr(-2.6, hipY - 4.2, 5.2, 7, '#c9a45a', 'rx=".8" stroke="rgba(60,42,12,.6)" stroke-width=".5"');
    s += rr(-1.4, hipY - 3.2, 2.8, 5, '#e8d08a');

    // ── 팔 ──
    var armOut = 2.5 * bw;
    s += pf('M' + r1(-sw + 1) + ',' + r1(topY + 2) + ' C' + r1(-sw - 5 - armOut) + ',' + r1(g(-106)) + ' ' + r1(-sw - 4 - armOut) + ',' + r1(g(-90)) + ' ' + r1(-sw - 2 - armOut) + ',' + r1(g(-78)) +
      ' L' + r1(-sw + 2) + ',' + r1(g(-76)) + ' C' + r1(-sw + 1) + ',' + r1(g(-90)) + ' ' + r1(-sw + 1) + ',' + r1(g(-106)) + ' ' + r1(-sw + 3) + ',' + r1(topY + 2) + ' Z', sh(cloth, .9), 'rgba(14,8,4,.4)', .6);
    s += pf('M' + r1(sw - 1) + ',' + r1(topY + 2) + ' C' + r1(sw + 5 + armOut) + ',' + r1(g(-106)) + ' ' + r1(sw + 4 + armOut) + ',' + r1(g(-90)) + ' ' + r1(sw + 2 + armOut) + ',' + r1(g(-78)) +
      ' L' + r1(sw - 2) + ',' + r1(g(-76)) + ' C' + r1(sw - 1) + ',' + r1(g(-90)) + ' ' + r1(sw - 1) + ',' + r1(g(-106)) + ' ' + r1(sw - 3) + ',' + r1(topY + 2) + ' Z', sh(cloth, .8), 'rgba(14,8,4,.4)', .6);
    s += pf('M' + r1(-sw - 2 - armOut) + ',' + r1(g(-82)) + ' q3,2 5,0', 'none', sh(cloth, 1.2), 1.2, 'opacity=".5"');
    // 손
    var handL = -sw - 2 - armOut + 1, handR = sw + 2 + armOut - 1, handY = g(-75);
    s += ee(handL, handY, 3.4, 4.4, skin, 'stroke="rgba(70,44,26,.35)" stroke-width=".5"');
    s += ee(handR, handY, 3.4, 4.4, sh(skin, .95), 'stroke="rgba(70,44,26,.35)" stroke-width=".5"');
    s += pf('M' + r1(handL - 2) + ',' + r1(handY + .6) + ' q2,2 4,.6', 'none', sh(skin, .82), .7);
    // ── 목·머리 ──
    s += pf('M-4.4,' + r1(g(-128)) + ' L4.4,' + r1(g(-128)) + ' L4.8,' + r1(topY - 2) + ' Q0,' + r1(topY + 2) + ' -4.8,' + r1(topY - 2) + ' Z', sh(skin, .88));
    s += pf('M-4.4,' + r1(g(-124)) + ' q4.4,3 8.8,0', 'none', sh(skin, .72), .9, 'opacity=".7"');
    var hy = g(-137), hw2 = 9.4 * (L.face === '긴' ? 1.02 : 1), hh2 = 10.8 * (L.face === '긴' ? 1.06 : 1);
    // 귀
    s += ee(-hw2 - .6, hy + 1.4, 2, 2.9, sh(skin, .92)) + ee(hw2 + .6, hy + 1.4, 2, 2.9, sh(skin, .86));
    // 얼굴
    s += ee(0, hy, hw2, hh2, skin, 'stroke="rgba(88,56,32,.3)" stroke-width=".5"');
    s += ee(0, hy + 3.4, hw2 * .82, hh2 * .62, sh(skin, .95), 'opacity=".55"');
    s += ee(-hw2 * .5, hy - 1.4, hw2 * .34, hh2 * .3, sh(skin, 1.12), 'opacity=".5"');
    if (dirBack) {
      s += ee(0, hy - .6, hw2, hh2 * .96, hair);
      if (L.hairStyle === '긴') s += pf('M' + r1(-hw2) + ',' + r1(hy - 1) + ' C' + r1(-hw2 - 3) + ',' + r1(hy + 18) + ' ' + r1(-hw2 + 1) + ',' + r1(hy + 30) + ' ' + r1(-hw2 + 5) + ',' + r1(hy + 33) + ' L' + r1(hw2 - 5) + ',' + r1(hy + 33) + ' C' + r1(hw2 - 1) + ',' + r1(hy + 30) + ' ' + r1(hw2 + 3) + ',' + r1(hy + 18) + ' ' + r1(hw2) + ',' + r1(hy - 1) + ' Z', hair);
      if (L.hairStyle === '묶은' || L.hairStyle === '상투') s += ee(0, hy - hh2 * .9, L.hairStyle === '상투' ? 4 : 5.6, L.hairStyle === '상투' ? 5 : 8.4, hair);
      s += pf('M' + r1(-hw2 + 2) + ',' + r1(hy + 4) + ' q' + r1(hw2) + ',3 ' + r1(hw2 * 2 - 4) + ',0', 'none', sh(hair, 1.24), 1, 'opacity=".4"');
    } else {
      // 눈·코·입
      var ey = hy - 1.2;
      var er = L.eye === '큰' ? 1.5 : L.eye === '가는' ? .85 : 1.15;
      if (side) {
        s += ee(3.4, ey, er + .6, er, '#f4ecda') + cc(4.1, ey, er * .68, '#2a2018');
        s += pf('M2.8,' + r1(ey - er - 1.6) + ' q2.4,-.8 4.4,.2', 'none', L.brow === '가는' ? sh(hair, 1.2) : hair, L.brow === '짙은' ? 1.5 : 1);
        s += pf('M' + r1(hw2 - 0.4) + ',' + r1(hy - 1.4) + ' q3.4,1.4 1,3.4', 'none', sh(skin, .76), 1);
      } else {
        s += ee(-3.6, ey, er + .7, er, '#f4ecda') + cc(-3.2, ey, er * .68, '#2a2018');
        s += ee(3.6, ey, er + .7, er, '#f4ecda') + cc(4.0, ey, er * .68, '#2a2018');
        s += pf('M' + r1(-5.4) + ',' + r1(ey - er - 1.8) + ' q2,-.9 3.8,-.2', 'none', L.brow === '가는' ? sh(hair, 1.2) : hair, L.brow === '짙은' ? 1.6 : 1.05);
        s += pf('M' + r1(1.6) + ',' + r1(ey - er - 2) + ' q2,-.7 3.8,.2', 'none', L.brow === '가는' ? sh(hair, 1.2) : hair, L.brow === '짙은' ? 1.6 : 1.05);
        // 코
        if (L.nose === '오뚝') s += pf('M0,' + r1(hy - .6) + ' q1.6,2.4 .4,4.2 q-1.4,1 -2.4,0', 'none', sh(skin, .74), .9);
        else if (L.nose === '낮은') s += pf('M-1,' + r1(hy + 2.6) + ' q1,1 2,0', 'none', sh(skin, .74), .8);
        else s += pf('M0,' + r1(hy - .2) + ' q1.2,2.4 0,3.8', 'none', sh(skin, .74), .9);
        // 입
        if (L.mouth === '웃음') s += pf('M-2.4,' + r1(hy + 6) + ' q2.4,2.2 4.8,0', 'none', '#8a4a44', 1.1);
        else if (L.mouth === '다문') s += pf('M-2,' + r1(hy + 6.2) + ' L2,' + r1(hy + 6.2), 'none', '#8a4a44', 1);
        else s += pf('M-2.2,' + r1(hy + 6) + ' q2.2,1 4.4,0', 'none', '#8a4a44', 1);
        s += pf('M-2.6,' + r1(hy + 8.6) + ' q2.6,1 5.2,0', 'none', sh(skin, .8), .7, 'opacity=".5"');
      }
      // 수염
      if (L.beard === '콧') s += pf('M-3.4,' + r1(hy + 4.4) + ' q3.4,2.6 6.8,0', 'none', hair, 2.2, 'opacity=".95"');
      else if (L.beard === '턱') s += pf('M-4.6,' + r1(hy + 7.4) + ' q4.6,7 9.2,0', 'none', hair, 2.8, 'opacity=".95"');
      else if (L.beard === '온') s += pf('M-8,' + r1(hy + 2) + ' q1.6,11 8,12.4 q6.4,-1.4 8,-12.4 q-3.4,2.6 -8,2.6 q-4.6,0 -8,-2.6 z', hair, 'rgba(20,12,6,.25)', .4, 'opacity=".95"');
      // 앞머리
      if (L.hairStyle !== '민머리') {
        var cap = 'M' + r1(-hw2 - .4) + ',' + r1(hy - 2.2) + ' C' + r1(-hw2 - .8) + ',' + r1(hy - 10.4) + ' ' + r1(-hw2 * .4) + ',' + r1(hy - 13) + ' 0,' + r1(hy - 13) +
          ' C' + r1(hw2 * .4) + ',' + r1(hy - 13) + ' ' + r1(hw2 + .8) + ',' + r1(hy - 10.4) + ' ' + r1(hw2 + .4) + ',' + r1(hy - 2.2);
        if (L.hairStyle === '긴') cap += ' C' + r1(hw2 * .6) + ',' + r1(hy - 6) + ' ' + r1(hw2 * .2) + ',' + r1(hy - 7.4) + ' 0,' + r1(hy - 5.6) + ' C' + r1(-hw2 * .3) + ',' + r1(hy - 6.6) + ' ' + r1(-hw2 * .5) + ',' + r1(hy - 5) + ' ' + r1(-hw2 - .4) + ',' + r1(hy - 2.2);
        else if (L.hairStyle === '묶은' || L.hairStyle === '상투') cap += ' C' + r1(hw2 * .7) + ',' + r1(hy - 5) + ' ' + r1(hw2 * .3) + ',' + r1(hy - 7.6) + ' ' + r1(hw2 * .1) + ',' + r1(hy - 5.2) + ' C' + r1(-hw2 * .4) + ',' + r1(hy - 7) + ' ' + r1(-hw2 * .6) + ',' + r1(hy - 4.6) + ' ' + r1(-hw2 - .4) + ',' + r1(hy - 2.2);
        else cap += ' C' + r1(hw2 * .8) + ',' + r1(hy - 4) + ' ' + r1(hw2 * .4) + ',' + r1(hy - 6.4) + ' ' + r1(hw2 * .1) + ',' + r1(hy - 5) + ' C' + r1(-hw2 * .5) + ',' + r1(hy - 6.6) + ' ' + r1(-hw2 * .7) + ',' + r1(hy - 3.6) + ' ' + r1(-hw2 - .4) + ',' + r1(hy - 2.2);
        s += pf(cap + ' Z', hair);
        s += pf('M' + r1(-hw2 * .8) + ',' + r1(hy - 9) + ' q' + r1(hw2 * .7) + ',-2.4 ' + r1(hw2 * 1.4) + ',-.4', 'none', sh(hair, 1.3), .9, 'opacity=".45"');
        // 옆머리
        s += pf('M' + r1(-hw2 - .2) + ',' + r1(hy - 3) + ' q-1.4,4.6 .6,6.6', 'none', sh(hair, .95), 1.8);
        s += pf('M' + r1(hw2 + .2) + ',' + r1(hy - 3) + ' q1.4,4.6 -.6,6.6', 'none', sh(hair, .9), 1.8);
      }
      // 투구
      if (L.helm === '투구') {
        s += pf('M' + r1(-hw2 - 2) + ',' + r1(hy - 3) + ' C' + r1(-hw2 - 3) + ',' + r1(hy - 16) + ' ' + r1(hw2 + 3) + ',' + r1(hy - 16) + ' ' + r1(hw2 + 2) + ',' + r1(hy - 3) + ' L' + r1(hw2 + 1) + ',' + r1(hy) + ' L' + r1(-hw2 - 1) + ',' + r1(hy) + ' Z', '#8a94a2', 'rgba(24,28,34,.6)', .7);
        s += pf('M' + r1(-hw2 - 3) + ',' + r1(hy - 4) + ' L' + r1(hw2 + 3) + ',' + r1(hy - 4) + ' L' + r1(hw2 + 2) + ',' + r1(hy - 1.4) + ' L' + r1(-hw2 - 2) + ',' + r1(hy - 1.4) + ' Z', '#b0b8c4');
        s += pf('M-2,' + r1(hy - 2) + ' L2,' + r1(hy - 2) + ' L1.4,' + r1(hy + 9) + ' L-1.4,' + r1(hy + 9) + ' Z', '#7a8492', 'opacity=".9"');
        s += pf('M-1,' + r1(hy - 14) + ' q1,-4 2,0', 'none', '#c9d2dc', 1.2);
      } else if (L.helm === '가죽모자') {
        s += pf('M' + r1(-hw2 - 1) + ',' + r1(hy - 3) + ' C' + r1(-hw2 - 2) + ',' + r1(hy - 14) + ' ' + r1(hw2 + 2) + ',' + r1(hy - 14) + ' ' + r1(hw2 + 1) + ',' + r1(hy - 3) + ' Z', '#6a4a30', 'rgba(24,14,6,.5)', .6);
        s += pf('M' + r1(-hw2 - 4) + ',' + r1(hy - 3.4) + ' q' + r1(hw2 + 4) + ',-2.6 ' + r1(hw2 * 2 + 8) + ',0 L' + r1(hw2 + 4) + ',' + r1(hy - .6) + ' L' + r1(-hw2 - 4) + ',' + r1(hy - .6) + ' Z', '#5a3e28');
      } else if (L.helm === '뚜껑') {
        s += ee(0, hy - 4, hw2 + 4, 3.4, '#c9b48a', 'stroke="rgba(40,28,12,.4)" stroke-width=".5"');
        s += pf('M' + r1(-hw2 * .8) + ',' + r1(hy - 5) + ' C' + r1(-hw2 * .6) + ',' + r1(hy - 14) + ' ' + r1(hw2 * .6) + ',' + r1(hy - 14) + ' ' + r1(hw2 * .8) + ',' + r1(hy - 5) + ' Z', '#d8c49a');
      }
    }
    // 장신구
    if (L.jewelry === '목걸이' || L.jewelry === '둘다') {
      s += pf('M-6,' + r1(g(-124)) + ' q6,8 12,0', 'none', '#d9b168', 1.2);
      s += cc(0, g(-117), 2.6, '#c9a45a', 'stroke="rgba(80,58,20,.6)" stroke-width=".5"');
      s += cc(-.7, g(-118), .8, '#f0dca8', 'opacity=".8"');
    }
    if (L.jewelry === '반지' || L.jewelry === '둘다') s += cc(handL, handY + 1, 1.4, '#e8d08a', 'stroke="rgba(90,66,24,.7)" stroke-width=".4"');
    // 무기
    var wx = handR + 1.4;
    if (L.weapon === '검' || L.weapon === '장검') {
      var bl = L.weapon === '장검' ? 62 : 46, by2 = handY + 4;
      s += rr(wx - 1.4, by2 - bl, 3.4, bl - 6, 'linear' ? '#c9d2dc' : '#c9d2dc', 'stroke="rgba(40,50,60,.6)" stroke-width=".5"');
      s += pf('M' + r1(wx - 1.4) + ',' + r1(by2 - bl) + ' L' + r1(wx + .3) + ',' + r1(by2 - bl - 5) + ' L' + r1(wx + 2) + ',' + r1(by2 - bl) + ' Z', '#e6eef6');
      s += rr(wx - 4.4, by2 - 4, 9.4, 2, '#b8892f', 'rx=".6"');
      s += rr(wx - .8, by2 - 2, 2.2, 7, '#4a3320', 'rx=".6"');
      s += pf('M' + r1(wx) + ',' + r1(by2 - bl + 3) + ' L' + r1(wx) + ',' + r1(by2 - 6), 'none', '#fff', .7, 'opacity=".45"');
    } else if (L.weapon === '창') {
      s += rr(wx - .8, handY - 86, 2.4, 92, '#6a4a2c', 'rx=".5"');
      s += pf('M' + r1(wx - 2.6) + ',' + r1(handY - 86) + ' L' + r1(wx + .4) + ',' + r1(handY - 104) + ' L' + r1(wx + 3.4) + ',' + r1(handY - 86) + ' Z', '#cfd8e0', 'stroke="rgba(40,50,60,.5)" stroke-width=".5"');
      s += pf('M' + r1(wx + .4) + ',' + r1(handY - 100) + ' L' + r1(wx + .4) + ',' + r1(handY - 88), 'none', '#fff', .6, 'opacity=".5"');
    } else if (L.weapon === '활') {
      s += pf('M' + r1(wx) + ',' + r1(handY - 46) + ' C' + r1(wx + 18) + ',' + r1(handY - 22) + ' ' + r1(wx + 18) + ',' + r1(handY + 2) + ' ' + r1(wx) + ',' + r1(handY + 16), 'none', '#7a5a34', 2.6);
      s += pf('M' + r1(wx) + ',' + r1(handY - 46) + ' L' + r1(wx) + ',' + r1(handY + 16), 'none', '#e8dcc0', .6);
      s += pf('M' + r1(wx - 3) + ',' + r1(handY - 22) + ' L' + r1(wx + 16) + ',' + r1(handY - 15), 'none', '#b8a06a', .8, 'opacity=".55"');
    } else if (L.weapon === '지팡이') {
      s += rr(wx - .6, handY - 70, 2.6, 78, '#4a3524', 'rx="1"');
      s += cc(wx + .7, handY - 76, 5.4, '#7a5ac8', 'opacity=".9"');
      s += cc(wx + .7, handY - 76, 8.4, '#a98ae8', 'opacity=".2"');
      s += cc(wx - .6, handY - 78, 1.8, '#e8dcff', 'opacity=".85"');
    } else if (L.weapon === '도끼') {
      s += rr(wx - .4, handY - 30, 2.6, 36, '#6a4a2c', 'rx=".5"');
      s += pf('M' + r1(wx) + ',' + r1(handY - 30) + ' C' + r1(wx + 14) + ',' + r1(handY - 36) + ' ' + r1(wx + 14) + ',' + r1(handY - 18) + ' ' + r1(wx) + ',' + r1(handY - 18) + ' Z', '#b0b8c2', 'stroke="rgba(40,50,60,.55)" stroke-width=".5"');
      s += pf('M' + r1(wx + 11) + ',' + r1(handY - 33) + ' q2,7 0,13', 'none', '#e6eef6', .7, 'opacity=".6"');
    }
    // 방패
    if (L.shield !== '없음') {
      var sc2 = L.shield === '강철' ? '#8a94a2' : '#7a5a38';
      s += pf('M' + r1(handL - 1) + ',' + r1(handY - 20) + ' L' + r1(handL - 13) + ',' + r1(handY - 15) + ' L' + r1(handL - 13) + ',' + r1(handY + 6) + ' C' + r1(handL - 8) + ',' + r1(handY + 16) + ' ' + r1(handL - 1) + ',' + r1(handY + 8) + ' ' + r1(handL + 1) + ',' + r1(handY + 2) + ' Z', sc2, 'rgba(20,14,8,.55)', .8);
      s += pf('M' + r1(handL - 2.4) + ',' + r1(handY - 16) + ' L' + r1(handL - 11) + ',' + r1(handY - 12) + ' L' + r1(handL - 11) + ',' + r1(handY + 2) + ' L' + r1(handL - 2.4) + ',' + r1(handY + 6) + ' Z', sh(sc2, 1.22), 'opacity=".5"');
      s += cc(handL - 6, handY - 5, 2.6, '#b8892f', 'stroke="rgba(70,48,12,.6)" stroke-width=".5"');
    }
    return s;
  }
  window.lookFigure = figure;

  /* 지도 위·전투용 작은 모습 (위에서 본 모습) */
  function mini(L) {
    var body = L.clothColor, dark = sh(body, .74), light = sh(body, 1.24), skin = L.skin, hair = L.hair;
    var w = L.weapon === '활' ? '#8a6a3a' : L.weapon === '지팡이' ? '#7a5aa8' : L.weapon === '없음' ? '' : '#cfd6dc';
    var s = '';
    if (L.cape !== '없음') s += PL('M-6.4,-2 Q-8.4,-10 -2.4,-13 Q0,-14 2.4,-13 Q8.4,-10 6.4,-2 Q0,1 -6.4,-2 Z', L.capeColor, 'rgba(14,8,4,.4)', .5);
    s += PL('M-4.6,-1 Q-5.2,-9.6 -1.8,-12 Q0,-13.2 1.8,-12 Q5.2,-9.6 4.6,-1 Q0,1.4 -4.6,-1 Z', body, 'rgba(14,8,4,.4)', .5);
    s += PL('M-3.2,-11.4 Q0,-9.4 3.2,-11.4', 'none', dark, 1);
    s += '<ellipse cx="0" cy="-15.4" rx="3.5" ry="3.9" fill="' + skin + '"/>';
    if (L.helm === '투구') s += PL('M-3.8,-15 Q0,-22 3.8,-15 Q0,-13.4 -3.8,-15 Z', '#8a94a2', 'rgba(20,24,30,.5)', .5);
    else s += PL('M-3.8,-15.4 Q-4,-19.6 0,-19.8 Q4,-19.6 3.8,-15.4 Q2,-17.2 0,-17 Q-2,-17.2 -3.8,-15.4 Z', hair);
    s += '<circle cx="-1.2" cy="-15.2" r=".55" fill="#2b211a"/><circle cx="1.2" cy="-15.2" r=".55" fill="#2b211a"/>';
    if (w) s += '<line x1="5.2" y1="-4" x2="7" y2="-16" stroke="' + w + '" stroke-width="1.5" stroke-linecap="round"/>';
    if (L.shield !== '없음') s += '<ellipse cx="-5.6" cy="-7" rx="2.4" ry="3.4" fill="' + (L.shield === '강철' ? '#8a94a2' : '#7a5a38') + '"/>';
    return s;
  }
  window.lookMini = mini;

  /* 마을 지도 위 걷는 모습을 꾸민 모습으로 */
  var walkArt = function (x, y) {
    var L = window.lookGet ? lookGet() : null;
    if (!L) return '';
    var T = G.tw || {}, dir = T.dir || 's';
    var s = '<g id="tmMeG" class="twsprite" data-dir="' + dir + '" transform="translate(' + r1(x) + ',' + r1(y) + ')">';
    s += '<ellipse class="twsh" cx="0" cy="1.4" rx="7.4" ry="2.6" fill="rgba(0,0,0,.46)"/>';
    s += '<g class="twbody">' + mini(L) + '</g>';
    s += '</g>';
    return s;
  };
  window.tmWalkFigure = walkArt;

  /* ── 꾸미기 화면 ──────────────────────────── */
  var TAB = '얼굴';
  function swatch(list, cur, act, label) {
    return '<div class="swrow">' + list.map(function (c) {
      var on = c[1] === cur;
      return '<button class="sw' + (on ? ' on' : '') + '" onclick="' + act + '(\'' + c[1] + '\')" aria-label="' + esc(c[0]) + '"><i style="background:' + c[1] + '"></i><span>' + c[0] + '</span></button>';
    }).join('') + '</div>';
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function opts(list, cur, act, cols) {
    return '<div class="optrow' + (cols ? ' c' + cols : '') + '">' + list.map(function (o) {
      return '<button class="opt' + (o[1] === cur ? ' on' : '') + '" onclick="' + act + '(\'' + o[1] + '\')">' + o[0] + '</button>';
    }).join('') + '</div>';
  }
  function renderLook(sc) {
    if (!G) { go('title'); return; }
    var L = lookGet(), dir = UI.lkDir || 0;
    var DIRN = ['앞', '오른쪽', '뒤', '왼쪽'];
    var h = '<div class="pad" style="padding-bottom:4px"><div class="actline">내 모습 꾸미기</div>' +
      '<h2 style="font-size:21px;color:var(--gold3);margin-top:2px">' + esc(G.name) + '</h2>' +
      '<div class="small">고른 모습은 캐릭터 창·마을 지도·전투에 그대로 나타난다.</div></div>' +
      '<div class="lkwrap"><svg class="lksvg" viewBox="55 145 190 235" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><radialGradient id="lkbg" cx="50%" cy="28%" r="82%"><stop offset="0" stop-color="#2b2118"/><stop offset="1" stop-color="#0d0a08"/></radialGradient>' +
      '<linearGradient id="lkfl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2f24"/><stop offset="1" stop-color="#141010"/></linearGradient></defs>' +
      '<rect width="300" height="400" fill="url(#lkbg)"/>' +
      '<ellipse cx="150" cy="366" rx="96" ry="17" fill="url(#lkfl)"/>' +
      '<ellipse cx="150" cy="364" rx="64" ry="9" fill="#000" opacity=".4"/>' +
      '<g transform="translate(150,364) scale(1.32)">' + figure(L, dir) + '</g>' +
      '</svg>' +
      '<div class="cvbtns"><button onclick="A(\'lkTurn\',-1)">◀ 돌리기</button><button onclick="A(\'lkTurn\',1)">돌리기 ▶</button></div>' +
      '<div class="small" style="text-align:center">' + DIRN[dir] + '에서 본 모습</div></div>' +
      '<div class="pad">' +
      '<div class="tabrow">' + ['얼굴', '머리', '몸', '옷', '장비'].map(function (t) {
        return '<button class="pill ' + (TAB === t ? 'gold' : '') + '" onclick="UI.lkTab=\'' + t + '\';render()">' + t + '</button>';
      }).join('') + '</div>';
    var T = UI.lkTab || TAB;
    if (T === '얼굴') {
      h += sect('얼굴형', opts(OPT.face, L.face, 'A(\'lkSet\',\'face\''));
      h += sect('눈', opts(OPT.eye, L.eye, 'A(\'lkSet\',\'eye\''));
      h += sect('눈썹', opts(OPT.brow, L.brow, 'A(\'lkSet\',\'brow\''));
      h += sect('코', opts(OPT.nose, L.nose, 'A(\'lkSet\',\'nose\''));
      h += sect('입', opts(OPT.mouth, L.mouth, 'A(\'lkSet\',\'mouth\''));
      h += sect('수염', opts(OPT.beard, L.beard, 'A(\'lkSet\',\'beard\''));
      h += sect('피부색', swatch(SKIN, L.skin, 'ACT.lkSkin'));
    } else if (T === '머리') {
      h += sect('머리 모양', opts(OPT.hairStyle, L.hairStyle, 'A(\'lkSet\',\'hairStyle\''));
      h += sect('머리색', swatch(HAIR, L.hair, 'ACT.lkHair'));
    } else if (T === '몸') {
      h += sect('몸집', opts(OPT.build, L.build, 'A(\'lkSet\',\'build\''));
      h += sect('키', opts(OPT.height, L.height, 'A(\'lkSet\',\'height\''));
    } else if (T === '옷') {
      h += sect('옷', opts(OPT.cloth, L.cloth, 'A(\'lkSet\',\'cloth\''));
      h += sect('옷색', swatch(CLOTH, L.clothColor, 'ACT.lkCloth'));
      h += sect('망토', opts(OPT.cape, L.cape, 'A(\'lkSet\',\'cape\''));
      h += sect('망토색', swatch(CAPEC, L.capeColor, 'ACT.lkCape'));
    } else {
      h += sect('머리에', opts(OPT.helm, L.helm, 'A(\'lkSet\',\'helm\''));
      h += sect('무기', opts(OPT.weapon, L.weapon, 'A(\'lkSet\',\'weapon\''));
      h += sect('방패', opts(OPT.shield, L.shield, 'A(\'lkSet\',\'shield\''));
      h += sect('장신구', opts(OPT.jewelry, L.jewelry, 'A(\'lkSet\',\'jewelry\''));
    }
    h += '<div class="grid2 mt10"><button class="btn" onclick="go(\'hero\')">캐릭터 창으로</button>' +
      '<button class="btn ghost" onclick="A(\'lkReset\')">처음 모습으로</button></div>' +
      '<button class="btn ghost wide mt6" onclick="A(\'lkSave\')">이 모습으로 정한다</button></div>';
    sc.innerHTML = h;
    TAB = T;
  }
  function sect(t, body) { return '<div class="sechead"><span>' + t + '</span></div>' + body; }
  VIEWS.look = renderLook;
  ACT.lkSet = function (k, v) { lookGet()[k] = v; render(); };
  ACT.lkSkin = function (v) { lookGet().skin = v; render(); };
  ACT.lkHair = function (v) { lookGet().hair = v; render(); };
  ACT.lkCloth = function (v) { lookGet().clothColor = v; render(); };
  ACT.lkCape = function (v) { lookGet().capeColor = v; render(); };
  ACT.lkTurn = function (d) { UI.lkDir = ((UI.lkDir || 0) + d + 4) % 4; render(); };
  ACT.lkReset = function () {
    G.look = def(); autoSave();
    toast('처음 모습으로 되돌렸다'); render();
  };
  ACT.lkSave = function () { autoSave(); toast('이 모습으로 정했다'); };
})();
