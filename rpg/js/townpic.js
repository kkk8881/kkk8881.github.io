/* ── 그림 바탕 마을 지도: 그림 위에 이름표와 짚는 자리만 ───── */
(function () {
  'use strict';
  var BASE = 'img/map/village-base.jpg';
  var FILT = {
    village: 'saturate(1.02)', domain: 'saturate(.96) brightness(.98)',
    plains: 'saturate(1.05) brightness(1.03)', forest: 'saturate(.9) hue-rotate(-8deg) brightness(.9)',
    port: 'saturate(.95) hue-rotate(8deg) brightness(1.02)', coast: 'saturate(.92) hue-rotate(6deg)',
    canyon: 'saturate(.8) sepia(.18) brightness(.94)', peaks: 'saturate(.62) brightness(1.12)',
    capital: 'saturate(1.04) brightness(1.02)', fortress: 'saturate(.6) sepia(.22) brightness(.82)',
    temple: 'saturate(.95) sepia(.08)', ruins: 'saturate(.55) sepia(.2) brightness(.9)'
  };
  var B = function (k, n, x, y, w, h, opt) { var b = { k: k, n: n, x: x, y: y, w: w, h: h }; if (opt) for (var q in opt) b[q] = opt[q]; return b; };
  function layout(id) {
    var m = { b: [], d: [], road: [], water: null, wall: [], spots: {}, pic: BASE, picFilter: FILT[id] || 'saturate(1)' };
    // 그림 속 실제 자리: 우물 (130,140) · 사당 (228,159) · 천막 시장 (218,46) · 밭 (330,265) · 물가 (10,300)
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
  window.tmPicLayout = layout;
})();
