/* ── v54: 일반 고장의 채집물 · 새로 그린 호수의 눈·재의 기사 ──
   v53이 특수 고장과 남은 적 다섯을 정리했다면, 이 판은 남아 있던 **일반
   고장**의 채집물을 그 땅에 어울리게 바꾸고, 호수의 눈·재의 기사를 새
   붓그림으로 세우며, 마을 건물 굽기 캐시로 큰 화면(1440@2배)의 결을 올린다.

   ① 그림: V51D 그림표에 호수의 눈·재의 기사의 새 그림을 다시 잇는다.
   ② 채집물: V54D.GATHER 를 V53D.GATHER 에 합쳐, 들판이 부르는 문
      (V53.gatherOf / V53.propOf / V53.yieldOf / V53.gatherSpots)이 그대로
      일반 고장까지 답하게 한다. 그래서 huntfield·dungeonmap 은 손대지 않고도
      그 땅의 채집물을 세운다 — 다만 '덤불이 자라지 않는 땅' 판정만 V54.isBare
      (특수 고장)로 바꿔, 일반 고장에서 덤불·지도 자리가 사라지지 않게 했다.
   ③ 바닥 이음새: 길게 이어 붙이던 바닥 천 조각을 겹쳐 그려 이음매를 없앴다
      (isofield.js 의 tileBleed).
   ④ 마을 건물 굽기 캐시: isobuild.js 의 townBaked. */
(function () {
  'use strict';
  function D54() { return window.V54D || {}; }
  function D53() { return window.V53D || {}; }
  var V54 = window.V54 = window.V54 || {};
  V54.VER = 54;
  V54.quiet = 0;

  /* ══ 1. 그림표에 새 그림을 다시 잇는다 ══════════════════════ */
  function wireFig() {
    var D0 = window.V51D;
    if (!D0) return false;
    var F = D54().FIG || {}, A = D54().ART || {};
    for (var k in F) D0.FIG[k] = F[k];
    for (var id in A) D0.ART[id] = A[id];
    try { if (window.V51 && V51.applyArt) V51.applyArt(); } catch (e) { }
    return true;
  }
  try { wireFig(); } catch (e) { }
  /* 그림 파일이 늦게 와도 한 번 더 (v51의 그림 준비가 끝난 뒤) */
  setTimeout(function () { try { wireFig(); } catch (e) { } }, 0);

  /* ══ 2. 일반 고장의 채집물을 v53의 문에 합친다 ══════════════ */
  (function mergeGather() {
    var g53 = D53().GATHER;
    var g54 = D54().GATHER || {};
    if (!g53) return;
    for (var rid in g54) {
      var src = g54[rid];
      if (!src) continue;
      if (g53[rid]) {                      /* 이미 있는 땅이면 prop·mix만 보탠다 */
        for (var pk in (src.props || {})) g53[rid].props[pk] = src.props[pk];
        if (src.mix) g53[rid].mix = src.mix;
        if (src.n) g53[rid].n = src.n;
      } else {
        g53[rid] = src;
      }
    }
  })();

  V54.gatherOf = function (region) {
    return (window.V53 && V53.gatherOf) ? V53.gatherOf(region) : null;
  };
  V54.propOf = function (region, kind) {
    return (window.V53 && V53.propOf) ? V53.propOf(region, kind) : null;
  };
  V54.yieldOf = function (region, kind) {
    return (window.V53 && V53.yieldOf) ? V53.yieldOf(region, kind) : null;
  };
  V54.gatherSpots = function (region, W, H, roadX) {
    return (window.V53 && V53.gatherSpots) ? V53.gatherSpots(region, W, H, roadX) : [];
  };

  /* ══ 3. 덤불·나무가 자라지 않는 땅 (특수 고장만) ═════════════ */
  var BARE = {};
  (D54().BARE || []).forEach(function (r) { BARE[r] = 1; });
  V54.isBare = function (region) { return !!BARE[region]; };
  V54.bareList = function () { return (D54().BARE || []).slice(); };

  /* ══ 4. 검사에 답한다 ═══════════════════════════════════════ */
  V54.facts = function () {
    var out = { on: !!(window.V54D && V54D.GATHER && V54D.FIG), ver: V54.VER, gather: {}, art: {}, bare: V54.bareList() };
    Object.keys(D54().GATHER || {}).forEach(function (rid) {
      var G = V54.gatherOf(rid), props = {};
      if (!G) return;
      Object.keys(G.props).forEach(function (k) {
        var p = G.props[k];
        props[k] = { n: p.n, src: p.src, get: p.get, act: p.act, h: p.h };
      });
      out.gather[rid] = { n: G.n, props: props, mix: G.mix };
    });
    if (window.MON && window.V51 && V51.fig) {
      Object.keys(D54().ART || {}).forEach(function (id) {
        var m = MON[id];
        out.art[id] = m ? { name: m.name, art: m.art, fig: V51.fig(m.art) } : null;
      });
    }
    return out;
  };
  /* 그 땅 들판에 실제로 서는 채집물 이름 (검사용) */
  V54.spotNames = function (region) {
    var G = V54.gatherOf(region);
    if (!G) return [];
    var out = {};
    Object.keys(G.props).forEach(function (k) { out[G.props[k].n] = 1; });
    return Object.keys(out).sort();
  };
  window.V54 = V54;
})();
