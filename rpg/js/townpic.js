/* ── 그림 바탕 마을 지도: 그림 위에 이름표와 짚는 자리만 ─────
   서양풍 마을은 village-base.jpg 한 장을 마을마다 색만 달리하고,
   동양풍 다섯 마을은 동방 그림 두 장(사찰 마을·대나무 누각 마을)을
   쓴다. 이 안에는 서양풍 사람이 살지 않는다. */
(function () {
  'use strict';
  var BASE = 'img/map/village-base.jpg';
  var ORIENT_TEMPLE = 'img/bg/orient-temple.jpg';
  var ORIENT_BAMBOO = 'img/bg/orient-bamboo.jpg';
  var FILT = {
    village: 'saturate(1.02)', domain: 'saturate(.96) brightness(.98)',
    plains: 'saturate(1.05) brightness(1.03)', forest: 'saturate(.9) hue-rotate(-8deg) brightness(.9)',
    port: 'saturate(.95) hue-rotate(8deg) brightness(1.02)', coast: 'saturate(.92) hue-rotate(6deg)',
    canyon: 'saturate(.8) sepia(.18) brightness(.94)', peaks: 'saturate(.62) brightness(1.12)',
    capital: 'saturate(1.04) brightness(1.02)', fortress: 'saturate(.6) sepia(.22) brightness(.82)',
    temple: 'saturate(.95) sepia(.08)', ruins: 'saturate(.55) sepia(.2) brightness(.9)',
    lake: 'saturate(.98) brightness(.98)'
  };
  var B = function (k, n, x, y, w, h, opt) { var b = { k: k, n: n, x: x, y: y, w: w, h: h }; if (opt) for (var q in opt) b[q] = opt[q]; return b; };
  function west() {
    var m = { b: [], d: [], road: [], water: null, wall: [], spots: {}, pic: BASE };
    m.b = [
      B('gate', '마을 어귀', 148, 306, 44, 30, { go: 'map', roles: ['gate'] }),
      B('inn', '여관', 118, 18, 60, 48, { fac: 'inn', roles: ['inn', 'tavern', 'home'] }),
      B('smithy', '대장간', 28, 24, 56, 44, { fac: 'smithy', roles: ['smithy'] }),
      B('shop', '잡화 상점', 14, 92, 48, 42, { fac: 'shop', roles: ['shop'] }),
      B('market', '장터', 198, 28, 62, 44, { fac: 'market', roles: ['market'] }),
      B('guild', '길드', 296, 60, 48, 40, { fac: 'guild', roles: ['work'] }),
      B('temple', '신전', 200, 136, 56, 46, { fac: 'temple', roles: ['temple'] }),
      B('well', '우물', 114, 126, 32, 30, { roles: ['well'] }),
      B('plaza', '광장', 140, 92, 46, 36, { roles: ['plaza'] }),
      B('field', '밭', 286, 240, 60, 54, { act: 'gather', arg: 'food', roles: ['field'] }),
      B('field', '약초밭', 20, 196, 46, 34, { act: 'gather', arg: 'herb', roles: ['field'] }),
      B('dock', '부두', 6, 286, 34, 44, { act: 'fish', roles: ['dock'] }),
      B('house', '집', 96, 196, 52, 44, { roles: ['home'] }),
      B('house', '집', 172, 210, 50, 42, { roles: ['home'] }),
      B('house', '집', 232, 262, 46, 38, { roles: ['home'] }),
      B('house', '집', 66, 250, 44, 36, { roles: ['home'] })
    ];
    m.water = 'M0,268 C18,262 34,272 46,286 L46,340 L0,340 Z';
    return m;
  }
  /* 사찰 마을: 기와 대웅전·누각·석등·계단식 논 */
  function templeTown(id) {
    var m = { b: [], d: [], road: [], water: null, wall: [], spots: {}, pic: ORIENT_TEMPLE };
    m.b = [
      B('temple', '대웅전', 24, 104, 122, 74, { fac: 'temple', roles: ['temple'] }),
      B('shrine', '산신각', 62, 40, 66, 50, { fac: 'shrine', roles: ['temple'] }),
      B('stall', '향 노점', 150, 128, 40, 30, { act: 'goFaith', roles: ['market'] }),
      B('inn', '주막', 214, 118, 54, 38, { fac: 'inn', roles: ['inn', 'home'] }),
      B('shop', '객주', 268, 76, 48, 34, { fac: 'shop', roles: ['shop'] }),
      B('smithy', '야장간', 236, 166, 50, 32, { fac: 'smithy', roles: ['smithy'] }),
      B('market', '저자', 158, 196, 56, 30, { fac: 'market', roles: ['market'] }),
      B('plaza', '마당', 150, 156, 42, 28, { roles: ['plaza'] }),
      B('well', '샘', 122, 214, 24, 20, { roles: ['well'] }),
      B('gate', '고갯길', 166, 254, 52, 28, { go: 'map', roles: ['gate'] }),
      B('field', '논밭', 296, 128, 52, 52, { act: 'gather', arg: 'food', roles: ['field'] }),
      B('field', '약초밭', 24, 206, 46, 32, { act: 'gather', arg: 'herb', roles: ['field'] }),
      B('house', '기와집', 30, 264, 46, 34, { roles: ['home'] }),
      B('house', '기와집', 84, 274, 44, 32, { roles: ['home'] }),
      B('house', '기와집', 244, 246, 46, 34, { roles: ['home'] }),
      B('house', '기와집', 300, 218, 44, 32, { roles: ['home'] })
    ];
    m.d = [
      { k: 'brazier', n: '', x: 98, y: 226, w: 20, h: 18 }, { k: 'brazier', n: '', x: 210, y: 214, w: 18, h: 16 },
      { k: 'tree', n: '', x: 8, y: 170, w: 22, h: 30 }, { k: 'pine', n: '', x: 322, y: 168, w: 22, h: 34 },
      { k: 'rock', n: '', x: 200, y: 240, w: 16, h: 10 }
    ];
    m.water = 'M296,40 C316,48 318,66 306,76 L332,76 L332,40 Z';
    return m;
  }
  /* 대나무 누각 마을: 다리·누각·논·배 */
  function bambooTown(id) {
    var m = { b: [], d: [], road: [], water: null, wall: [], spots: {}, pic: ORIENT_BAMBOO };
    m.b = [
      B('bridge', '돌다리', 60, 168, 104, 30, { roles: ['work'] }),
      B('plaza', '누각 마당', 196, 166, 64, 40, { roles: ['plaza'] }),
      B('inn', '주막', 222, 96, 52, 36, { fac: 'inn', roles: ['inn', 'home'] }),
      B('shop', '객주', 172, 92, 44, 32, { fac: 'shop', roles: ['shop'] }),
      B('smithy', '야장간', 280, 128, 48, 32, { fac: 'smithy', roles: ['smithy'] }),
      B('market', '저자', 238, 204, 54, 30, { fac: 'market', roles: ['market'] }),
      B('temple', '사찰', 292, 168, 46, 34, { fac: 'temple', roles: ['temple'] }),
      B('well', '샘', 182, 128, 24, 20, { roles: ['well'] }),
      B('gate', '나루길', 92, 200, 50, 28, { go: 'map', roles: ['gate'] }),
      B('field', '논밭', 24, 58, 100, 84, { act: 'gather', arg: 'food', roles: ['field'] }),
      B('field', '약초밭', 24, 150, 34, 26, { act: 'gather', arg: 'herb', roles: ['field'] }),
      B('dock', '나루', 306, 268, 40, 40, { act: 'fish', roles: ['dock'] }),
      B('house', '기와집', 128, 64, 40, 30, { roles: ['home'] }),
      B('house', '기와집', 268, 78, 44, 30, { roles: ['home'] }),
      B('house', '기와집', 130, 240, 44, 30, { roles: ['home'] }),
      B('house', '기와집', 180, 246, 44, 30, { roles: ['home'] })
    ];
    m.d = [
      { k: 'tree', n: '', x: 8, y: 40, w: 22, h: 34 }, { k: 'pine', n: '', x: 322, y: 40, w: 22, h: 34 },
      { k: 'net', n: '', x: 300, y: 244, w: 34, h: 14 }, { k: 'crates', n: '', x: 214, y: 232, w: 16, h: 12 }
    ];
    m.water = 'M62,300 C110,272 220,274 300,300 L300,340 L62,340 Z';
    m.road = [];
    return m;
  }
  function layout(id) {
    var m;
    if (id === 'peaks' || id === 'temple') m = templeTown(id);
    else if (id === 'forest' || id === 'coast' || id === 'lake') m = bambooTown(id);
    else m = west();
    m.picFilter = FILT[id] || 'saturate(1)';
    if (id === 'lake') { m.pic = ORIENT_BAMBOO; m.picFilter = 'saturate(.95) brightness(.94)'; }
    if (id === 'forest') { m.picFilter = 'saturate(1.05) brightness(.92)'; }
    if (id === 'coast') { m.picFilter = 'saturate(.98) brightness(1.02)'; }
    m.east = !!(window.NAT && window.NAT.eastPlace && window.NAT.eastPlace(id));
    return m;
  }
  window.tmPicLayout = layout;
  window.tmPicEast = function (id) { return !!(window.NAT && window.NAT.eastPlace && window.NAT.eastPlace(id)); };
})();
