/* ── v53: 남은 적 다섯의 그림 · 그 땅의 채집물 · 지옥의 입체 소품 ──
   v52가 영혼·사람을 빛깔로 갈라 세웠다면, 이 판은 그 위에 남은 다섯을 마저
   갈라 세우고(v53의 FIG·ART), 그 땅에 어울리는 채집물과 지옥 들판의 입체
   소품을 세운다(data-v53.js).

   ① 그림표(V51D)에 새 그림 다섯을 이어 붙인다 — 전장·들판·모험 목록·노예가
      모두 같은 문(V51.fig)을 지나므로 한 번 이으면 어디서나 제 그림으로 선다.
   ② 채집물: 들판은 V53D.GATHER[지역]을 보고 그 땅의 것만 세운다. 거둘 것도
      그 땅의 것(잿불 광석 → 불씨돌, 망혼 버섯 → 버섯…)으로 바뀐다.
   ③ 지옥 들판: 화산 바위·뾰족바위·불타는 균열을 땅에 세운다. 불티는 균열
      가까이 있을 때만, 몇 개만 튄다(프레임 값이 늘지 않게). */
(function () {
  'use strict';
  function D() { return window.V53D || {}; }
  var V53 = window.V53 = window.V53 || {};
  V53.VER = 53;
  V53.quiet = 0;

  /* ══ 1. 그림표에 새 그림을 잇는다 ═══════════════════════════ */
  function wireFig() {
    var D0 = window.V51D;
    if (!D0) return false;
    var F = D().FIG || {}, A = D().ART || {};
    for (var k in F) D0.FIG[k] = F[k];
    for (var id in A) D0.ART[id] = A[id];
    try { if (window.V51 && V51.applyArt) V51.applyArt(); } catch (e) { }
    return true;
  }
  try { wireFig(); } catch (e) { }
  try { if (window.V51 && V51.applyArt) V51.applyArt(); } catch (e) { }

  /* ══ 2. 그 땅의 채집물 ═════════════════════════════════════ */
  V53.gatherOf = function (region) { return (D().GATHER || {})[region] || null; };
  /* 채집물 이름 → { src, n, act, h, get } */
  V53.propOf = function (region, kind) {
    var G = V53.gatherOf(region);
    return G && G.props ? (G.props[kind] || null) : null;
  };
  /* 그 자리에서 거둘 것 — [첫 것, 둘째 것, 확률] */
  V53.yieldOf = function (region, kind) {
    var p = V53.propOf(region, kind);
    return p && p.get ? p.get : null;
  };
  /* 그 땅이 쓰는 채집물 갈래 (무게로 고른다) */
  function pickMix(mix, r) {
    var s = 0, i;
    for (i = 0; i < mix.length; i++) s += mix[i][1];
    var t = r * s, acc = 0;
    for (i = 0; i < mix.length; i++) { acc += mix[i][1]; if (t <= acc) return mix[i][0]; }
    return mix[0][0];
  }
  V53.pickGather = function (region, r) {
    var G = V53.gatherOf(region);
    return G && G.mix ? pickMix(G.mix, r) : null;
  };
  /* 들판에 세울 채집물 자리 — 늘 같은 자리에 서도록 해시로 정한다 */
  V53.gatherSpots = function (region, W, H, roadX) {
    var G = V53.gatherOf(region);
    if (!G) return [];
    var out = [], n = G.n || 8, seed = 5300 + (region.length * 31);
    function h(i, k) {
      var x = (i * 374761393 + k * 668265263 + seed * 1442695041) | 0;
      x = (x ^ (x >>> 13)) | 0; x = (x * 1274126177) | 0;
      return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
    }
    for (var i = 0; i < n; i++) {
      var x = 3 + h(i, 1) * (W - 6), y = 4 + h(i, 2) * (H - 8);
      /* 길 위에는 세우지 않는다 */
      if (roadX && Math.abs(x - roadX(y)) < 1.6) x = 3 + (x + 3.2) % (W - 6);
      out.push({ kind: V53.pickGather(region, h(i, 3)), x: x, y: y });
    }
    return out;
  };

  /* ══ 3. 지옥 들판의 입체 소품 ═══════════════════════════════ */
  V53.hellProps = function () { return D().HELLPROP || null; };
  V53.hellSpots = function (region, W, H) {
    var P = D().HELLPROP;
    if (!P || region !== 'hell') return [];
    var out = [], seed = 5317;
    function h(i, k) {
      var x = (i * 2654435761 + k * 40503 + seed * 1442695041) | 0;
      x = (x ^ (x >>> 15)) | 0; x = (x * 2246822519) | 0;
      return ((x ^ (x >>> 13)) >>> 0) / 4294967296;
    }
    var types = ['rock', 'spire', 'vent'];
    for (var ti = 0; ti < types.length; ti++) {
      var t = types[ti], S = P[t];
      for (var i = 0; i < (S.n || 0); i++) {
        var x = 3 + h(i, ti * 7 + 1) * (W - 6), y = 4 + h(i, ti * 7 + 2) * (H - 8);
        var hh = S.h[0] + h(i, ti * 7 + 3) * (S.h[1] - S.h[0]);
        out.push({ kind: t, src: S.src, x: x, y: y, h: hh, solid: S.solid, solidR: S.solidR,
          vent: S.vent || 0, miniCol: S.mini });
      }
    }
    /* 처음 선 자리 곁에 한 무리 — 들판에 들어서자마자 소품이 보이게 */
    out.push({ kind: 'rock', src: P.rock.src, x: W * .5 - 4.2, y: 12.5, h: 1.7,
      solid: 1, solidR: P.rock.solidR, vent: 0, miniCol: P.rock.mini });
    out.push({ kind: 'vent', src: P.vent.src, x: W * .5 + 5.6, y: 14.2, h: 1.0,
      solid: 0, solidR: 0, vent: 1, miniCol: P.vent.mini });
    out.push({ kind: 'spire', src: P.spire.src, x: W * .5 + 10.5, y: 8.6, h: 3.4,
      solid: 1, solidR: P.spire.solidR, vent: 0, miniCol: P.spire.mini });
    out.push({ kind: 'rock', src: P.rock.src, x: W * .5 - 9.5, y: 17.5, h: 1.3,
      solid: 1, solidR: P.rock.solidR, vent: 0, miniCol: P.rock.mini });
    return out;
  };

  /* ══ 4. 검사에 답한다 ═══════════════════════════════════════ */
  V53.facts = function () {
    var out = { on: !!(window.V53D && V53D.FIG && V53D.ART && V53D.GATHER), ver: V53.VER, art: {}, gather: {}, hell: null };
    if (window.MON) {
      Object.keys(D().ART || {}).forEach(function (id) {
        var m = MON[id];
        out.art[id] = m ? { on: 1, name: m.name, art: m.art,
          fig: (window.V51 && V51.fig) ? V51.fig(m.art) : null } : { on: 0, name: null, fig: null };
      });
    }
    Object.keys(D().GATHER || {}).forEach(function (rid) {
      var G = V53.gatherOf(rid), props = {};
      Object.keys(G.props).forEach(function (k) {
        var p = G.props[k];
        props[k] = { n: p.n, src: p.src, get: p.get };
      });
      out.gather[rid] = { n: G.n, props: props, mix: G.mix };
    });
    if (D().HELLPROP) {
      out.hell = {};
      Object.keys(D().HELLPROP).forEach(function (k) {
        var p = D().HELLPROP[k];
        out.hell[k] = { n: p.n, src: p.src, h: p.h, vent: p.vent || 0 };
      });
    }
    return out;
  };
  window.V53 = V53;
})();
