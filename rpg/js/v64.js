/* ── v64: 연출 높이 보정 · 재렌더 시 연출 깜빡임 방지 ──────────────
   ?v=63 검수에서 남은 두 가지를 끝낸다.

   ① **높이**: 방패 호·화살 착탄·치명타 파열이 허리께에 떴다. 까닭은 연출 자리를
      '.figwrap 상자의 0.42/0.46'으로 고정했기 때문이다 — 그림마다 머리끝·발끝이
      차지하는 몫이 달라(사람은 발끝까지 꽉 차고, 짐승은 등이 더 아래다) 한 값으로는
      어느 그림에도 맞지 않는다. 이제 **그 그림의 알파(그림이 실제로 있는 자리)를
      한 번 재어** 머리끝에서 발끝까지를 0..1로 보고 가슴·방패 자리를 잡는다.
      그림마다 한 번만 재고 들고 있는다(그림 한 장 24x180px, 한 번의 캔버스 읽기).

   ② **깜빡임**: 판이 다시 짜이면(render) 카메라 층이 새로 만들어져 연출 조각이
      한 프레임 비었다. render()가 끝난 그 자리에서 곧바로 다시 붙인다(같은 작업
      안이라 화면에 그려지기 전에 끝난다). 불티의 무작위 값도 연출마다 한 번만
      뽑아 두어, 다시 붙어도 공중에서 자리를 바꾸지 않는다(v62의 rv).

   ③ 검사용: V64.anchorFacts() — 그림별로 잰 자리 · V64.blinkStart/Stop() —
      판을 다시 짜는 동안 조각이 한 프레임도 비지 않았는지 세는 자.
*/
(function () {
  'use strict';
  var V64 = window.V64 = window.V64 || {};
  V64.VER = 64;
  function D() { return window.V64D || {}; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }

  /* ══ 1. 그림에서 '가슴·방패 높이' 재기 ═══════════════════════ */
  var ANCH = {}, ANCH_N = 0, MEAS = 0, FAIL = 0, LAST = null;

  function hash(s) {
    var x = 2166136261; s = String(s || '');
    for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = (x * 16777619) >>> 0; }
    return x >>> 0;
  }
  function srcOf(img) {
    if (!img) return '';
    try { return img.currentSrc || img.getAttribute('src') || ''; } catch (e) { return ''; }
  }
  function srcName(src) {
    var s = String(src || '');
    if (/^data:/.test(s)) return '';
    s = s.replace(/[?#].*$/, '').replace(/^.*\//, '').replace(/\.png$/i, '');
    return s;
  }
  /* 그림이 실제로 있는 세로 범위(0..1)를 잰다. 잴 수 없으면 null(다른 출처). */
  function measure(img) {
    var nw = (img && img.naturalWidth) | 0, nh = (img && img.naturalHeight) | 0;
    if (!(nw > 4 && nh > 8)) return null;
    var w = 24, h = Math.round(nh * w / nw);
    if (h < 16) h = 16;
    if (h > 180) { h = 180; w = Math.max(12, Math.round(nw * h / nh)); }
    var cv = null, c = null;
    try {
      cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      c = cv.getContext('2d', { willReadFrequently: true });
      if (!c) return null;
      c.clearRect(0, 0, w, h);
      c.drawImage(img, 0, 0, w, h);
      var d = c.getImageData(0, 0, w, h).data;
      var top = -1, bot = -1, y, x, n;
      for (y = 0; y < h; y++) {
        n = 0;
        for (x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 32) n++;
        if (n / w >= 0.05) { if (top < 0) top = y; bot = y; }
      }
      if (top < 0 || bot <= top) return null;
      MEAS++;
      return { top: top / h, bot: (bot + 1) / h, w: w, h: h };
    } catch (e) {
      return null;                     /* 캔버스가 더러워졌거나(다른 출처) 너무 큰 그림 */
    }
  }
  function anchorFor(img) {
    var A = D().ANCHOR || {};
    var s = srcName(srcOf(img));
    var spr = (D().SPR || {})[s];
    var f = (spr == null ? (A.at == null ? .30 : A.at) : spr);
    var key = (img && img.naturalWidth ? img.naturalWidth : 0) + 'x' +
      (img && img.naturalHeight ? img.naturalHeight : 0) + ':' + hash(srcOf(img));
    var got = ANCH[key];
    if (got) { LAST = got; return got; }
    var m = measure(img);
    if (!m) {
      FAIL++;
      got = { aInc: null, f: f, top: null, bot: null, name: s };
      ANCH[key] = got; ANCH_N++;
      return got;
    }
    var a = m.top + f * (m.bot - m.top);          /* 그림 전체 높이에서의 몫 */
    var aInc = clamp(a, A.min == null ? .15 : A.min, A.max == null ? .58 : A.max);
    got = { aInc: Math.round(aInc * 1000) / 1000, f: f, top: Math.round(m.top * 1000) / 1000,
      bot: Math.round(m.bot * 1000) / 1000, raw: Math.round(a * 1000) / 1000, name: s, n: m.h };
    ANCH[key] = got; ANCH_N++;
    if (ANCH_N > ((D().CACHE || 160) + 40)) { ANCH = {}; ANCH_N = 1; ANCH[key] = got; }
    LAST = got;
    return got;
  }
  /* 연출이 설 높이 — el(유닛) 또는 그림에서. 잴 수 없으면 기본 몫 */
  V64.anchorY = function (el, def) {
    var A = D().ANCHOR || {};
    if (!el) return def == null ? (A.at == null ? .30 : A.at) : def;
    var fw = null, img = null;
    try {
      fw = el.querySelector ? (el.querySelector('.figwrap') || el) : el;
      img = fw && fw.querySelector ? fw.querySelector('img.fig') : null;
    } catch (e) { fw = null; }
    if (!img) return def == null ? (A.at == null ? .30 : A.at) : def;
    var g = anchorFor(img);
    if (g.aInc == null) return g.f;
    return g.aInc;
  };
  V64.anchorFacts = function () {
    var out = [];
    for (var k in ANCH) out.push(ANCH[k]);
    return { n: ANCH_N, measured: MEAS, fail: FAIL, last: LAST, items: out };
  };
  V64.anchorReset = function () { ANCH = {}; ANCH_N = 0; MEAS = 0; FAIL = 0; LAST = null; };

  /* ══ 2. 판을 다시 짜도 연출 조각이 비지 않게 ════════════════ */
  var SYNCED = 0, SYNC_ELS = 0, IN_R = 0;
  V64.sync = function () {
    if (window.V64_SYNC_OFF) return { n: 0, off: 1 };   /* 견줌용(고치기 전과 같은 상태) */
    var V = window.V62;
    if (!V || !V.reattach) return { n: 0 };
    var r = null;
    try { r = V.reattach(); } catch (e) { return { n: 0 }; }
    if (r && r.active) { SYNCED++; SYNC_ELS += r.n; }
    return r || { n: 0 };
  };
  if (window.render && !window.render.__v64) {
    var _r = window.render;
    window.render = function () {
      var out = _r.apply(this, arguments);
      /* render() 안에서 또 render()가 불릴 수 있다 — 그때는 안쪽이 이미 붙였다 */
      if (!IN_R) { IN_R = 1; try { V64.sync(); } catch (e) { } finally { IN_R = 0; } }
      return out;
    };
    window.render.__v64 = 1;
  }
  V64.syncFacts = function () { return { synced: SYNCED, els: SYNC_ELS }; };

  /* ══ 3. 검사용 — 깜빡인 프레임 세기 ═════════════════════════ */
  var BL = null;
  V64.blinkStart = function () {
    V64.blinkStop();
    BL = { on: 1, frames: 0, actFrames: 0, emptyFrames: 0, partialFrames: 0, minAtt: 999, renders: 0, t0: now() };
    try { requestAnimationFrame(blinkTick); } catch (e) { }
    return 1;
  };
  function blinkTick() {
    if (!BL || !BL.on) return;
    BL.frames++;
    var V = window.V62;
    var s = (V && V.fxCheck) ? V.fxCheck() : null;
    if (s && s.active > 0) {
      BL.actFrames++;
      if (s.attached < BL.minAtt) BL.minAtt = s.attached;
      if (s.attached === 0) BL.emptyFrames++;
      else if (s.attached < s.els) BL.partialFrames++;
    } else if (BL.minAtt === 999 && s && s.active === 0) {
      /* 아직 아무 연출도 없다 */
    }
    try { requestAnimationFrame(blinkTick); } catch (e) { }
  }
  V64.blinkStop = function () {
    var r = BL;
    if (BL) BL.on = 0;
    BL = null;
    if (!r) return { frames: 0 };
    r.ms = Math.round(now() - r.t0);
    delete r.on; delete r.t0;
    return r;
  };
  V64.blinkNow = function () { return BL ? { frames: BL.frames, actFrames: BL.actFrames, emptyFrames: BL.emptyFrames } : null; };
})();
