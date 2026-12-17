/* ── v60: 전장 적 크기 보정 · 마을 이름표 정리 ─────────────────────
   ① 전장 22×14의 어느 칸에 서든 아군·적·들늑대·짐승이 체력 막대와 어울리는
      제 크기로 보인다. 원근은 아주 미세하게만 주고, 겹침 보정은 한 번만.
   ② 마을·들판의 이름표는 사람 몸 높이에 맞춰 머리 위에, 막히면 머리 옆이나
      발밑으로 비켜 서고 다른 사람·좌판을 덮지 않는다. */
(function () {
  'use strict';
  var V60 = window.V60 = window.V60 || {};
  V60.VER = 60;

  function D() { return window.V60D || {}; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /* 이 칸에 선 사람·짐승의 크기 비(pt.s × 그림 갈래 비)를 검사에 답한다 */
  V60.unitK = function (gx, gy, art, fw, fh) {
    if (!window.TAC || !TAC.pt) return null;
    fw = fw || 700; fh = fh || 900;
    var p = TAC.pt(gx + .5, gy + .5, fw, fh);
    var k = p.s;
    try {
      var box = document.querySelector('.btl2 .btlfieldin');
      if (box && box.__ww) { p = TAC.pt(gx + .5, gy + .5, box.__ww, box.__wh); k = p.s; }
    } catch (e) { }
    var WIDE = { wolf: .80, bear: .8, boar: .78, deer: .78, rabbit: .68, bird: .72, falcon: .72, hare: .68,
      slime: .7, spider: .74, crab: .74, snake: .8, dragon: .94, treant: .96, fish: .7, frog: .78, lizard: .82 };
    var a = (art && WIDE[art]) || 1;
    return { t: p.t, s: k, art: a, k: k * a };
  };

  /* 22×14 모든 칸의 크기 비 — 가장 작은 곳과 가장 큰 곳의 차이를 잰다 */
  V60.scaleSpread = function (art) {
    var lo = 9, hi = 0, at = null;
    for (var y = 0; y < 14; y++) for (var x = 0; x < 22; x++) {
      var u = V60.unitK(x, y, art);
      if (!u) return null;
      if (u.k < lo) { lo = u.k; at = [x, y]; }
      if (u.k > hi) hi = u.k;
    }
    return { min: lo, max: hi, ratio: lo ? hi / lo : 0, at: at };
  };

  V60.facts = function () {
    return {
      ver: V60.VER,
      unit: D().UNIT || null,
      spread: D().SPREAD || null,
      label: D().LABEL || null,
      v59: (window.V59 && V59.VER) || 0
    };
  };

  window.V60 = V60;
})();
