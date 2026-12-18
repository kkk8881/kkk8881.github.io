/* ── v63: 적의 방패 막기 · 방패 올림 연출 ───────────────────────
   ?v=62의 연출은 '받아 냈다'는 **아군** 기록에만 붙었다. 적이 방패로 내
   일격을 막아 내는 장면은 기록도 연출도 없어, 방패 든 산적을 치면 숫자만
   줄어들 뿐 왜 덜 아픈지 화면에 없었다. 이제

   ① 적이 방패로 막아 내면 전투 기록에 한 줄이 남고, **그 적 앞**에 푸른
      방패 호·번지는 빛·튕긴 불티가 뜬다(쏜/친 쪽을 향해 볼록하게).
   ② 적이 「방패를 얼굴 앞으로 올렸다」를 쓰면 그 적 앞에 올림 빛이 번진다.
      (내가 방패를 올렸을 때도 같은 빛이 내 앞에 뜬다.)

   막았다고 치는 때:
   · 적에게 방패가 없으면 없다.
   · 적이 방패 올림 자세면 받는 피해가 실제로 깎이므로 막은 것으로 친다.
   · 스친 일격(명중 실패)이면 **방패 몫을 빼고도 맞았을 때만** 방패 탓으로
     돌린다 — 방패와 무관하게 빗나간 일격에 방패 연출을 붙이지 않는다.
*/
(function () {
  'use strict';
  var V63 = window.V63 = window.V63 || {};
  V63.VER = 63;
  function D() { return window.V63D || {}; }
  function V62() { return window.V62 || null; }
  function B() { return window.UI ? UI.battle : null; }
  function scr() { return document.getElementById('screen'); }
  function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }
  function josa(n) { try { return window.jp ? jp(n, '이') : '이'; } catch (e) { return '이'; } }

  var COUNT = { block: 0, guard: 0, graze: 0, allyBlock: 0, line: 0 };
  var LAST = null, LINES = [], ROLLN = 0;
  var LOCK = 0;                       /* 기록을 쓰는 동안 v62 자동 연출을 막는다 */

  /* ══ 1. 자리 — v62의 점 계산을 그대로 쓴다 ═══════════════ */
  function ptOf(kind, i) {
    var V = V62(); if (!V) return null;
    try {
      if (kind === 'me') return V.heroPt ? V.heroPt(.46) : null;
      if (kind === 'foe') return V.foePt ? V.foePt(i, .46) : null;
      if (kind === 'ally') return V.allyPt ? V.allyPt(i, .46) : null;
    } catch (e) { }
    return null;
  }
  /* 칸 자리로 계산한 몸통 한가운데 — 연출이 도는 동안 사람 그림이 걷거나
     흔들려도 흔들리지 않는다(v62의 DOM 자리는 그 순간의 그림을 따라가
     연출이 한 칸 옆에 뜰 수 있었다). */
  function cellPt(kind, i, at) {
    var b = B(); if (!b || !b.tac) return null;
    var sc = scr(); if (!sc) return null;
    var box = sc.querySelector('.btl2 .btlfieldin'); if (!box) return null;
    var c = kind === 'me' ? b.tac.hero : (kind === 'ally' ? (b.tac.allies || [])[i] : (b.tac.foes || [])[i]);
    if (!c) return null;
    if (!window.TAC || !TAC.pt) return null;
    /* 전장 천의 실제 크기 — __ww 가 옛 크기로 남아 있으면 칸 자리가 어긋난다 */
    var cam = box.querySelector('.btlcam');
    var fw = parseFloat(cam && cam.style.width) || box.__ww || box.clientWidth;
    var fh = parseFloat(cam && cam.style.height) || box.__wh || box.clientHeight;
    if (!(fw > 60 && fh > 60)) return null;
    var p = null;
    try { p = TAC.pt(c.x + .5, c.y + .5, fw, fh); } catch (e) { return null; }
    var el = V62() && V62().unitEl ? V62().unitEl(kind, i) : null;
    var fwEl = el ? (el.querySelector('.figwrap') || el) : null;
    var hh = fwEl ? fwEl.getBoundingClientRect().height : 0;
    if (!(hh > 10)) hh = fh * .11;
    /* ?v=64: 자리를 칸으로 잡을 때도 같은 '가슴·방패 몫'을 쓴다 */
    var f = (window.V64 && V64.anchorY && el) ? V64.anchorY(el) : (at == null ? .46 : at);
    return { x: p.x, y: p.y - hh * f, h: hh, w: hh * .48, at: f };
  }
  function bodyPt(kind, i, at) {
    /* 화면에 실제로 서 있는 자리(DOM)를 먼저 — 칸 계산은 그림이 아직
       자리를 잡지 못했을 때의 물러섬이다. */
    var p = ptOf(kind, i);
    return p || cellPt(kind, i, at);
  }
  function raf(fn) {
    try {
      if (window.requestAnimationFrame) requestAnimationFrame(fn);
      else setTimeout(fn, 16);
    } catch (e) { setTimeout(fn, 16); }
  }
  /* 그림이 제자리에 설 때까지 조금 기다렸다가 그린다 — 일격·차례 바뀜에
     판이 다시 짜이면 유닛이 200ms쯤 미끄러져 새 자리로 가는데, 그 사이에
     그린 방패 호는 한 칸 옆에 남는다. 60ms마다 재어 두 번 같은 자리면
     섰다고 본다(최대 300ms). */
  function settlePt(kind, i, cb) {
    var n = 0, prev = null;
    function tick() {
      var b = B();
      if (!b || !b.tac || b.done) return;
      var p = bodyPt(kind, i);
      if (!p) { if (cb) cb(null); return; }
      if (prev && Math.abs(p.x - prev.x) < 2 && Math.abs(p.y - prev.y) < 2) { if (cb) cb(p); return; }
      prev = p;
      if (n++ >= 5) { if (cb) cb(p); return; }
      setTimeout(tick, 60);
    }
    raf(tick);
  }
  function toward(from, at) {
    if (!from || !at) return { x: 1, y: -.1 };
    var d = { x: from.x - at.x, y: from.y - at.y };
    if (Math.abs(d.x) + Math.abs(d.y) < 2) return { x: 1, y: -.1 };
    return d;
  }
  function guardOf(f) {
    return !!(f && (f.shieldHp || 0) > 0 && f.v59 && f.v59.guard);
  }
  function line(kind, n, a) {
    var L = (D().LINE || {})[kind] || '';
    return String(L).replace('{n}', n || '적').replace('{j}', josa(n || '적')).replace('{a}', a || '동료');
  }
  function pushLine(t) {
    if (!window.pushLog) return;
    COUNT.line++;
    LOCK = 1; V63.lock = 1;
    try { pushLog(t, 'foe'); } catch (e) { } finally { LOCK = 0; V63.lock = 0; }
  }

  /* ══ 2. 적의 방패로 막기 ═════════════════════════════════ */
  V63.blockFoe = function (fi, fromPt, opt) {
    opt = opt || {};
    var b = B(); if (!b || !b.tac || b.done) return 0;
    var f = (b.foes || [])[fi]; if (!f || f.hp <= 0) return 0;
    var p0 = bodyPt('foe', fi); if (!p0) return 0;
    var nm = f.name || '적';
    var t = opt.ally ? line('ally', nm, opt.ally) : (opt.guard ? line('guard', nm) : line('block', nm));
    COUNT.block++;
    if (opt.ally) COUNT.allyBlock++;
    LAST = { kind: 'block', i: fi, name: nm, p: { x: Math.round(p0.x), y: Math.round(p0.y) },
      guard: !!opt.guard, ally: opt.ally || '', line: t, t: Math.round(now()) };
    LINES.push(t); if (LINES.length > 40) LINES.shift();
    /* 한 프레임 뒤에 그린다 — 일격이 판을 다시 짜는(framePlayerv61) 사이에
       자리가 바뀌면 방패 호가 한 칸 옆에 뜨기 때문이다. */
    settlePt('foe', fi, function (pp) {
      var b2 = B();
      if (!b2 || !b2.tac || b2.done) return;
      var f2 = (b2.foes || [])[fi]; if (!f2 || f2.hp <= 0) return;
      var p = pp || p0;
      var V = V62();
      if (V && V.shield) { try { V.shield(p, toward(fromPt, p), { blue: 1, foe: 1, text: opt.ally || '' }); } catch (e) { } }
      if (LAST && LAST.i === fi && LAST.kind === 'block') LAST.p = { x: Math.round(p.x), y: Math.round(p.y) };
    });
    pushLine(t);
    return 1;
  };

  /* ══ 3. 방패 올림 빛 ═════════════════════════════════════ */
  V63.guardFoe = function (fi, opt) {
    opt = opt || {};
    var b = B(); if (!b || !b.tac || b.done) return 0;
    var f = (b.foes || [])[fi]; if (!f || f.hp <= 0) return 0;
    var p0 = bodyPt('foe', fi); if (!p0) return 0;
    var V = V62(); if (!V || !V.guard) return 0;
    COUNT.guard++;
    LAST = { kind: 'guard', i: fi, name: f.name || '적', p: { x: Math.round(p0.x), y: Math.round(p0.y) },
      t: Math.round(now()) };
    settlePt('foe', fi, function (pp) {
      var b2 = B(); if (!b2 || !b2.tac || b2.done) return;
      var p = pp || p0;
      try { V62().guard(p, { dir: toward(bodyPt('me'), p), blue: 1, foe: 1 }); } catch (e) { }
      if (LAST && LAST.kind === 'guard' && LAST.i === fi) LAST.p = { x: Math.round(p.x), y: Math.round(p.y) };
    });
    return 1;
  };
  V63.guardMe = function () {
    var b = B(); if (!b || !b.tac || b.done) return 0;
    var p0 = bodyPt('me'); if (!p0) return 0;
    var V = V62(); if (!V || !V.guard) return 0;
    LAST = { kind: 'guardMe', p: { x: Math.round(p0.x), y: Math.round(p0.y) }, t: Math.round(now()) };
    settlePt('me', 0, function (pp) {
      var b2 = B(); if (!b2 || !b2.tac || b2.done) return;
      var p = pp || p0;
      try { V62().guard(p, { dir: { x: 1, y: -.1 } }); } catch (e) { }
      if (LAST && LAST.kind === 'guardMe') LAST.p = { x: Math.round(p.x), y: Math.round(p.y) };
    });
    return 1;
  };

  /* ══ 4. 내 일격이 막혔는가 — 명중 판정의 방패 몫 ═════════ */
  function shieldPen(parts) {
    var pen = 0;
    if (parts) {
      if (parts['적 방패']) pen += Math.abs(parts['적 방패']);
      if (parts['방패 올림']) pen += Math.abs(parts['방패 올림']);
    }
    return pen;
  }
  function strikeCtx() {
    var b = B();
    if (!b || !b.tac || b.done) return null;
    var fi = b.target || 0, f = (b.foes || [])[fi];
    if (!f) return null;
    return {
      b: b, fi: fi, f: f, shield: f.shieldHp || 0, guard: guardOf(f),
      last: b.v58 ? b.v58.last : null, n: (b.log || []).length, rn: ROLLN,
      from: bodyPt('me')
    };
  }
  function afterStrike(k) {
    if (!k) return;
    var b = B();
    if (!b || b.done || !b.tac) return;
    if (k.shield <= 0) return;                       /* 방패가 없으면 막을 것도 없다 */
    var f = (b.foes || [])[k.fi];
    if (!f || f.hp <= 0) return;
    /* 이번 수에 실제로 피해가 적힌 기록이 있어야 한다
       (창벽·차례 미루기 같은 자세 기록에 방패 연출이 붙지 않게) */
    var added = (b.log || []).slice(k.n).map(function (x) { return x && x.t || ''; }).join(' | ');
    if (!/피해/.test(added)) return;
    var guard = guardOf(f) || k.guard;
    var last = b.v58 ? b.v58.last : null;
    var fresh = (last && last !== k.last) ? last : null;
    var roll = (ROLLN > k.rn) ? V63.lastRoll : null;
    var graze = !!(fresh && fresh.graze);
    var decisive = false;
    if (graze) {
      COUNT.graze++;
      if (roll && roll.parts) {
        var pen = shieldPen(roll.parts);
        decisive = pen >= ((D().DECISIVE || {}).min || 4) && roll.roll <= roll.acc + pen;
      } else {
        decisive = true;                             /* 판정 자료가 없으면 방패 몫으로 본다 */
      }
    }
    if (guard) { V63.blockFoe(k.fi, k.from, { guard: 1 }); return; }
    if (graze && decisive) V63.blockFoe(k.fi, k.from, {});
  }
  function hookStrike(name) {
    var A = window.ACT;
    if (!A || !A[name] || A[name].__v63) return;
    var _f = A[name];
    A[name] = function () {
      var k = strikeCtx();
      var r = _f.apply(this, arguments);
      try { afterStrike(k); } catch (e) { }
      return r;
    };
    A[name].__v63 = 1;
  }
  hookStrike('bAttack');
  hookStrike('v58Weapon');

  /* 명중 판정의 주사위 — 방패 때문에 빗나갔는지 가리려면 값이 필요하다 */
  if (window.V58B && V58B.roll && !V58B.roll.__v63) {
    var _roll = V58B.roll;
    V58B.roll = function () {
      var r = _roll.apply(this, arguments);
      ROLLN++;
      V63.lastRoll = r;
      return r;
    };
    V58B.roll.__v63 = 1;
  }

  /* ══ 5. 기록을 읽어 붙이는 두 가지 ═══════════════════════
     ① 적이 방패를 올렸다 ② 동료의 일격을 적이 방패로 막았다 */
  function onLog(t) {
    var b = B(); if (!b || !b.tac || b.done) return;
    var V = V62(); if (!V || !V.foeByName) return;
    /* ① 방패 올림 */
    if (t.indexOf('방패를 얼굴 앞으로 올렸다') >= 0) {
      var fi0 = -1;
      try { fi0 = V.foeByName(t); } catch (e) { fi0 = -1; }
      if (fi0 >= 0) V63.guardFoe(fi0);
      else V63.guardMe();
      return;
    }
    /* ② 동료의 일격 — 적 방패가 올라 있으면 막아 낸다 */
    var m = /^(.+?)의 공격! (.+?)에게 ([\d,]+) 피해/.exec(t);
    if (!m || !V.allyByName) return;
    var ai = -1, fi = -1;
    try { ai = V.allyByName(m[1]); } catch (e2) { ai = -1; }
    if (ai < 0) return;
    try { fi = V.foeByName(m[2]); } catch (e3) { fi = -1; }
    if (fi < 0) return;
    var f = b.foes[fi];
    if (!guardOf(f)) return;
    V63.blockFoe(fi, bodyPt('ally', ai), { ally: m[1], guard: 1 });
  }
  if (window.pushLog && !window.pushLog.__v63) {
    var _pl = window.pushLog;
    window.pushLog = function (t, c) {
      var b = B(), n0 = (b && b.log) ? b.log.length : 0;
      var r = _pl.apply(this, arguments);
      try {
        if (LOCK || V63.lock) return r;
        var txt = String(t || '');
        var n1 = (b && b.log) ? b.log.length : 0;
        if (n1 > n0) onLog(txt);
        else if (/의 공격!|의 일격|방패를 얼굴 앞으로/.test(txt)) {
          setTimeout(function () { try { onLog(txt); } catch (e) { } }, 340);
        }
      } catch (e4) { }
      return r;
    };
    window.pushLog.__v63 = 1;
  }

  /* ══ 6. 검사·캡처용 ═════════════════════════════════════ */
  V63.facts = function () {
    var b = B(), FX = null;
    try { FX = (V62() && V62().facts) ? V62().facts() : null; } catch (e) { }
    return {
      ver: 63,
      inBattle: !!(b && b.tac && !b.done),
      count: COUNT, last: LAST, lines: LINES.slice(-6),
      fx: FX, rolls: ROLLN
    };
  };
  V63.reset = function () {
    COUNT = { block: 0, guard: 0, graze: 0, allyBlock: 0, line: 0 };
    LAST = null; LINES = []; ROLLN = 0;
    try { if (V62() && V62().reset) V62().reset(); } catch (e) { }
  };
  V63.demo = function (what) {
    var b = B(); if (!b || !b.tac) return 0;
    var hp = bodyPt('me');
    if (what === 'guard') return V63.guardFoe(0);
    if (what === 'ally') return V63.blockFoe(0, bodyPt('ally', 0) || hp, { ally: '카일', guard: 1 });
    if (what === 'graze') return V63.blockFoe(0, hp, {});
    return V63.blockFoe(0, hp, { guard: 1 });
  };
})();
