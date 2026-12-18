/* ── v66: 타격 타이밍·적 방패 올림 자세·장기전 검사 안정화 ──────────
   ?v=65의 타격감과 이실장 패치 1~4는 그대로 두고,

   ① 원거리 탄도 — 화살이 실제로 닿는 그 프레임에 착탄 불꽃·기록·움찔이
      함께 온다(v62.shoot 의 onHit). 예전에는 기록이 도착 30ms 전에 먼저
      떠, 화살이 닿기 전에 맞은 이가 움찔했다.
   ② 근접 일격 — 칼날 호가 몸에 닿을 무렵(무기 호 수명의 약 38%)에
      움찔과 번쩍이가 시작한다. class 는 곧바로 붙어 검사·재렌더에서 잃지 않는다.
   ③ 적 '방패 올림' — 가슴 앞에 선 푸른 방패 면이 들어 올려지는 동작으로
      나타나고, 방패 면·테·가운데 철못이 또렷한 방패 꼴로 숨쉰다.
      방패를 올리는 순간의 빛도 적 것은 더 푸르고 크게 번진다.
   ④ 장기전 안정화 — 돌바닥 결 정규화(isofield)와 함께, 적이 방패를 올린
      때를 놓치지 않도록 자세 전환을 기록한다.

   검사용: V66.facts(), V66.guardFacts(), V66.hits(), V66.reset() */
(function () {
  'use strict';
  var V66 = window.V66 = window.V66 || {};
  V66.VER = 66;
  function D() { return window.V66D || {}; }
  function B() { return window.UI ? UI.battle : null; }
  function scr() { return document.getElementById('screen'); }
  function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }

  var CNT = { painted: 0, guardSeen: 0, guardIn: 0, hits: 0 };
  var HITS = [];
  var GUARD_STATE = null;

  function stateFor(b) {
    if (!GUARD_STATE || GUARD_STATE.b !== b) GUARD_STATE = { b: b, seen: {}, at: {} };
    return GUARD_STATE;
  }

  /* ══ 1. 적 방패 올림 — 새로 선 순간을 기억해 '들어 올리는' 동작을 붙인다 ══ */
  V66.paint = function (sc, b) {
    b = b || B(); sc = sc || scr();
    if (!sc || !b || !b.tac || b.done) return 0;
    var st = stateFor(b), t = now(), n = 0;
    var units = sc.querySelectorAll('.btl2 .bunits .unit.foe');
    var inMs = D().GUARD_IN_MS || 380;
    for (var i = 0; i < units.length; i++) {
      var u = units[i], f = b.foes && b.foes[i], fo = b.tac.foes && b.tac.foes[i];
      if (!u || !f) continue;
      var h = b.tac.hero;
      if (fo && h) u.style.setProperty('--v65gx', (h.x < fo.x ? '-1' : '1'));
      var g = !!(f.hp > 0 && f.v59 && f.v59.guard && (f.shieldHp || 0) > 0);
      var id = f.uid || ('i' + i);
      if (g) {
        if (!st.seen[id]) {
          st.seen[id] = 1; st.at[id] = t; CNT.guardSeen++;
        }
        var age = t - (st.at[id] || 0);
        var fresh = age < inMs;
        if (u.classList.contains('v66guardIn') !== fresh) u.classList.toggle('v66guardIn', fresh);
        u.setAttribute('data-v66guard', '1');
        if (fresh) CNT.guardIn++;
        n++;
      } else {
        if (st.seen[id]) { delete st.seen[id]; delete st.at[id]; }
        u.classList.remove('v66guardIn');
        u.removeAttribute('data-v66guard');
      }
    }
    CNT.painted++;
    return n;
  };

  /* render·전장 배치 뒤에 — v65 가 만든 자세 위에 v66 class 를 얹는다 */
  if (window.render && !window.render.__v66) {
    var _r = window.render;
    window.render = function () {
      var out = _r.apply(this, arguments);
      try { V66.paint(); } catch (e) { }
      return out;
    };
    window.render.__v66 = 1;
  }
  if (window.TAC && TAC.afterLayout && !TAC.afterLayout.__v66) {
    var _al = TAC.afterLayout;
    TAC.afterLayout = function (sc, b) {
      var r = _al.apply(this, arguments);
      try { V66.paint(sc, b); } catch (e) { }
      return r;
    };
    TAC.afterLayout.__v66 = 1;
  }

  /* ══ 2. 착탄 순간 기록 — 탄도와 기록이 같은 프레임인지 재는 데 쓴다 ══ */
  if (window.V62 && V62.hit && !V62.hit.__v66) {
    var _hit = V62.hit;
    V62.hit = function (p, opt) {
      var r = _hit.apply(this, arguments);
      try {
        CNT.hits++;
        HITS.push({ t: Math.round(now()), x: p ? Math.round(p.x) : 0, y: p ? Math.round(p.y) : 0,
          crit: !!(opt && opt.crit), kind: (opt && opt.kind) || 'hit' });
        if (HITS.length > 40) HITS.shift();
      } catch (e) { }
      return r;
    };
    V62.hit.__v66 = 1;
  }

  /* ══ 3. 검사·캡처용 ═══════════════════════════════════════ */
  V66.guardFacts = function () {
    var b = B(), sc = scr();
    var out = { n: 0, foes: [], state: !!(GUARD_STATE && GUARD_STATE.b === b) };
    if (!b || !sc || !b.tac || !b.foes) return out;
    var us = sc.querySelectorAll('.btl2 .bunits .unit.foe');
    for (var i = 0; i < b.foes.length; i++) {
      var f = b.foes[i], u = us[i]; if (!f || !u) continue;
      var g = !!(f.hp > 0 && f.v59 && f.v59.guard && (f.shieldHp || 0) > 0);
      if (!g) continue;
      var fw = u.querySelector('.figwrap');
      var cs = fw ? getComputedStyle(fw, '::before') : null;
      var at = GUARD_STATE && GUARD_STATE.at ? (GUARD_STATE.at[f.uid || ('i' + i)] || 0) : 0;
      out.foes.push({
        i: i, name: f.shortName || f.name || '', guard: true,
        cls: String(u.className), dataGuard: u.getAttribute('data-v66guard') || '',
        freshCls: u.classList.contains('v66guardIn'),
        age: at ? Math.round(now() - at) : -1,
        before: cs ? cs.content : '', w: cs ? cs.width : '', h: cs ? cs.height : '',
        anim: cs ? cs.animationName : '', dur: cs ? cs.animationDuration : '',
        transform: cs ? cs.transform : '', bg: cs ? cs.backgroundImage : '',
        border: cs ? cs.borderTopColor : '', radius: cs ? cs.borderTopLeftRadius : '',
        gx: u.style.getPropertyValue('--v65gx')
      });
      out.n++;
    }
    return out;
  };
  V66.hits = function () { return HITS.slice(); };
  V66.facts = function () {
    var b = B();
    var gf = V66.guardFacts();
    var last = HITS.length ? HITS[HITS.length - 1] : null;
    return {
      ver: 66, on: !!window.V66D,
      count: CNT, guardN: gf.n,
      guarding: gf.foes.map(function (x) { return { i: x.i, fresh: x.freshCls, age: x.age, anim: x.anim, w: x.w, h: x.h }; }),
      lastHit: last, hits: HITS.length,
      battle: !!(b && b.tac && !b.done)
    };
  };
  V66.reset = function () {
    CNT = { painted: 0, guardSeen: 0, guardIn: 0, hits: 0 };
    HITS = [];
    if (GUARD_STATE) GUARD_STATE = { b: GUARD_STATE.b, seen: {}, at: {} };
    try {
      var sc = scr();
      if (sc) Array.prototype.forEach.call(sc.querySelectorAll('.unit.v66guardIn'), function (u) { u.classList.remove('v66guardIn'); });
    } catch (e) { }
  };
  window.V66 = V66;
})();
