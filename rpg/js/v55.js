/* ── v55: 나머지 일반 고장 열 곳의 채집물 · 작던 채집물 키우기 · 나무·사람 그림 굽기 캐시 ──
   v54가 일반 고장 여섯의 채집물을 그 땅의 것으로 바꿨다면, 이 판은 남은 열 곳
   (마을·무덤·성탑 터·협곡·호수·유적·성채·왕도·신전·영지)을 마저 채운다.
   이제 열여섯 고장 모두 그 땅의 채집물이 서고, 거둘 것도 그 땅의 것이다.

   ① 채집물: V55D.GATHER 를 V53D.GATHER 에 합친다(v54와 같은 문). 들판·곁지도·
      지도 자리표는 이미 V53의 문을 지나므로 huntfield·dungeonmap 을 손대지 않는다.
   ② 크기 보강: V55D.PROPFIX 로 조개더미·해초·유목·설원 약초의 키를 한 뼘 키운다
      (v54의 자료를 고치지 않고 이 판에서 덮어쓴다).
   ③ 그림 굽기 캐시: isofield.js 의 sprBake — 나무·사람·몬스터를 기기 픽셀 크기로
      한 번 구워 두고 다음부터 1:1로 붙인다. 예산(V55D.SPRITE)은 여기서 정한다. */
(function () {
  'use strict';
  function D55() { return window.V55D || {}; }
  function D53() { return window.V53D || {}; }
  var V55 = window.V55 = window.V55 || {};
  V55.VER = 55;
  V55.quiet = 0;

  /* ══ 1. 남은 일반 고장 열 곳의 채집물을 v53의 문에 합친다 ═════ */
  (function mergeGather() {
    var g53 = D53().GATHER;
    var g55 = D55().GATHER || {};
    if (!g53) return;
    for (var rid in g55) {
      var src = g55[rid];
      if (!src) continue;
      if (g53[rid]) {
        for (var pk in (src.props || {})) g53[rid].props[pk] = src.props[pk];
        if (src.mix) g53[rid].mix = src.mix;
        if (src.n) g53[rid].n = src.n;
      } else {
        g53[rid] = src;
      }
    }
  })();

  /* ══ 2. ?v=54에서 작던 채집물의 키를 키운다 ═══════════════════ */
  V55.fixProps = function () {
    var g53 = D53().GATHER || {}, fx = D55().PROPFIX || {}, n = 0;
    for (var rid in fx) {
      var G = g53[rid]; if (!G || !G.props) continue;
      for (var k in fx[rid]) {
        if (!G.props[k]) continue;
        var f = fx[rid][k];
        if (f.h != null) { G.props[k].h = f.h; n++; }
      }
    }
    return n;
  };
  V55.fixProps();
  /* 자료가 늦게 실려도 한 번 더 */
  setTimeout(function () { try { V55.fixProps(); } catch (e) { } }, 0);

  /* ══ 3. v53의 문을 그대로 이어 쓴다 ═════════════════════════ */
  V55.gatherOf = function (region) {
    return (window.V53 && V53.gatherOf) ? V53.gatherOf(region) : null;
  };
  V55.propOf = function (region, kind) {
    return (window.V53 && V53.propOf) ? V53.propOf(region, kind) : null;
  };
  V55.yieldOf = function (region, kind) {
    return (window.V53 && V53.yieldOf) ? V53.yieldOf(region, kind) : null;
  };
  V55.gatherSpots = function (region, W, H, roadX) {
    return (window.V53 && V53.gatherSpots) ? V53.gatherSpots(region, W, H, roadX) : [];
  };
  V55.isBare = function (region) {
    return (window.V54 && V54.isBare) ? V54.isBare(region) : false;
  };
  /* 그림 굽기 캐시 설정 — isofield 가 읽어 간다 */
  V55.spriteCfg = function () { return D55().SPRITE || {}; };
  V55.spriteStats = function () {
    return (window.ISO && ISO.sprBakeStats) ? ISO.sprBakeStats() : null;
  };

  /* ══ 4. 검사에 답한다 ═══════════════════════════════════════ */
  V55.REGIONS = function () { return Object.keys(D55().GATHER || {}); };
  V55.facts = function () {
    var out = { on: !!(window.V55D && V55D.GATHER), ver: V55.VER, regions: V55.REGIONS(), gather: {}, fix: {} };
    V55.REGIONS().forEach(function (rid) {
      var G = V55.gatherOf(rid), props = {};
      if (!G) return;
      Object.keys(G.props).forEach(function (k) {
        var p = G.props[k];
        props[k] = { n: p.n, src: p.src, get: p.get, act: p.act, h: p.h };
      });
      out.gather[rid] = { n: G.n, props: props, mix: G.mix };
    });
    var fx = D55().PROPFIX || {};
    Object.keys(fx).forEach(function (rid) {
      out.fix[rid] = {};
      Object.keys(fx[rid]).forEach(function (k) {
        var p = V55.propOf(rid, k);
        out.fix[rid][k] = p ? p.h : null;
      });
    });
    return out;
  };
  /* 그 땅 들판에 실제로 서는 채집물 이름 (검사용) */
  V55.spotNames = function (region) {
    var G = V55.gatherOf(region);
    if (!G) return [];
    var out = {};
    Object.keys(G.props).forEach(function (k) { out[G.props[k].n] = 1; });
    return Object.keys(out).sort();
  };
  /* 열여섯 고장이 모두 제 채집물을 가지는가 */
  V55.allCovered = function () {
    var want = ['village', 'forest', 'tomb', 'tower', 'port', 'canyon', 'peaks', 'lake',
      'swamp', 'coast', 'ruins', 'fortress', 'capital', 'plains', 'temple', 'domain',
      'hell', 'underworld', 'abyss', 'dream', 'skyisle', 'otherworld'];
    var miss = [];
    want.forEach(function (r) { if (!V55.gatherOf(r)) miss.push(r); });
    return { want: want.length, miss: miss };
  };
  window.V55 = V55;
})();
