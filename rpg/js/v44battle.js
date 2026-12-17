/* ── v44 · 1: 전장의 결 — 칸 그림 정합 · 아군 이름표 · 진형의 이득 · 적의 눈 · 우두머리
   · 칸 그림이 단추 줄이 붙은 뒤의 전장 크기와 어긋나 빈 상자처럼 떠 보이던 것을 바로잡는다
   · 아군끼리 붙어 서면 서로 겹치던 이름표·체력 막대를 밀어 낸다
   · 진형(앞줄·뒷줄·넓게)이 실제 전술 이득을 준다 (방패·저지 / 사격·마법 / 분산)
   · 적이 누구를 노리는지 붉은 선과 화살로 전장에 드러나고, 그대로 그 사람을 친다
   · 들판 우두머리는 포효·강타·부하 소환·연계로 일반 무리와 다른 긴장을 만든다
   · 명작의 특성(날카로움·방어 관통·기력 절감)이 전투 수치에 붙는다 */
(function () {
  'use strict';
  var V44 = window.V44 = window.V44 || {};
  function B() { return (window.UI && UI.battle) || null; }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function J(n, k) { try { return window.josa ? josa(n, k) : (n + k); } catch (e) { return n + k; } }
  function log(t, c) { try { if (window.pushLog && UI.battle) pushLog(t, c || 'sys'); } catch (e) { } }
  function fld(sc) { return (sc || document.getElementById('screen')).querySelector('.btl2 .btlfieldin'); }
  function living(b) { return (b && b.foes ? b.foes : []).filter(function (f) { return f && f.hp > 0; }); }
  function form() { return (window.V43 && V43.formation) || 'front'; }
  function pos(B2, i) { return (B2.tac && B2.tac.allies) ? B2.tac.allies[i] : null; }
  function heroPos(B2) { return (B2.tac && B2.tac.hero) || { x: 1, y: 3 }; }

  /* ══ 1. 칸 그림과 전장 크기 맞추기 ══════════════════════════
     전장 그림은 그릴 때의 크기로 칸을 놓는다. 그 뒤 단추 줄이 붙어 전장이 줄면
     그림만 옛 크기로 남아 사람 발과 격자가 어긋나고, 내 칸 표시가 빈 상자처럼 떠 보였다. */
  V44.gridSync = function () {
    try {
      var t = window.TAC && TAC.painted ? TAC.painted() : null;
      if (!t || !t.bw || !t.bh) return false;
      if (Math.abs(t.fw - t.bw) <= 1 && Math.abs(t.fh - t.bh) <= 1) return false;
      if (window.TAC && TAC.repaint) { TAC.repaint(); return true; }
    } catch (e) { }
    return false;
  };
  /* 그림뿐 아니라 사람 자리까지 다시 놓아야 하면 화면을 한 번 다시 그린다 */
  V44.relayout = function () {
    var b = B(); if (!b || b.done || !b.tac) return false;
    var t = window.TAC && TAC.painted ? TAC.painted() : null;
    if (!t || !t.bw) return false;
    if (Math.abs(t.fw - t.bw) <= 1 && Math.abs(t.fh - t.bh) <= 1) return false;
    var now = Date.now();
    if (V44._rl && now - V44._rl < 420) return false;
    if ((V44._rln || 0) > 8) return false;
    V44._rl = now; V44._rln = (V44._rln || 0) + 1;
    try { render(); } catch (e) { }
    return true;
  };
  try {
    setInterval(function () {
      var b = B();
      if (!b || b.done) { V44._rln = 0; return; }
      try { if (!V44.relayout()) V44.gridSync(); } catch (e) { }
    }, 330);
  } catch (e) { }
  try {
    if (window.VIEWS && VIEWS.battle && !VIEWS.battle.__v44grid) {
      var _vb = VIEWS.battle;
      VIEWS.battle = function () {
        var r = _vb.apply(this, arguments);
        try { V44._rln = 0; } catch (e) { }
        [90, 420, 900].forEach(function (ms) {
          setTimeout(function () {
            try { V44.relayout(); } catch (e) { }
            try { V44.postLayout(); } catch (e) { }
          }, ms);
        });
        return r;
      };
      VIEWS.battle.__v44grid = 1;
    }
  } catch (e) { }

  /* ══ 2. 아군끼리 붙어 설 때 이름표·막대 밀어 내기 ═══════════ */
  function rect(el) { var r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }
  function ov(a, b2) {
    var w = Math.min(a.x + a.w, b2.x + b2.w) - Math.max(a.x, b2.x);
    var h = Math.min(a.y + a.h, b2.y + b2.h) - Math.max(a.y, b2.y);
    return (w > 0.8 && h > 0.8) ? { w: w, h: h } : null;
  }
  function setT(el, dx, dy) {
    if (!dx && !dy) { el.style.transform = ''; return; }
    el.style.transform = 'translate(' + Math.round(dx) + 'px,' + Math.round(dy) + 'px)';
  }
  V44.allyTags = function (sc, b) {
    b = b || B();
    sc = sc || document.getElementById('screen');
    if (!b || !sc || b.done) return { bars: 0, names: 0 };
    var box = fld(sc); if (!box) return { bars: 0, names: 0 };
    var fb = box.getBoundingClientRect();
    var units = Array.prototype.slice.call(sc.querySelectorAll('.btl2 .bunits .unit.ally'));
    var bars = [], names = [];
    units.forEach(function (u) {
      var bar = u.querySelector('.ubars');
      if (bar) { bar.style.transform = ''; bars.push(bar); }
      /* 이름은 발밑(.unm)과 머리 위(.untop) 두 자리에 그려진다 — 둘 다 겹치지 않게 */
      Array.prototype.forEach.call(u.querySelectorAll('.unm, .untop'), function (nm) {
        if (getComputedStyle(nm).display === 'none') return;
        nm.style.transform = '';
        names.push(nm);
      });
    });
    if (!bars.length) return { bars: 0, names: 0 };
    /* ① 막대: 왼쪽 사람부터 놓고, 겹치면 한 층씩 위·아래로 비켜 세운다 */
    var placed = [];
    bars.map(function (el) { return { el: el, r: rect(el) }; })
      .sort(function (a2, b3) { return a2.r.x - b3.r.x || a2.r.y - b3.r.y; })
      .forEach(function (o) {
        var r = o.r, step = r.h + 3, cands = [0];
        for (var k = 1; k <= 4; k++) { cands.push(-k * step); cands.push(k * step); }
        var best = null;
        for (var i = 0; i < cands.length; i++) {
          var dy = cands[i], here = { x: r.x, y: r.y + dy, w: r.w, h: r.h };
          if (here.y < fb.top + 1) continue;
          var hit = false;
          for (var j = 0; j < placed.length; j++) if (ov(here, placed[j])) { hit = true; break; }
          if (!hit) { best = dy; break; }
        }
        if (best === null) best = -r.h - 3;
        setT(o.el, 0, best);
        placed.push({ x: r.x, y: r.y + best, w: r.w, h: r.h });
      });
    /* ② 이름: 막대와 다른 이름 모두를 피해 옆·아래로 비켜 세운다 */
    var pn = [];
    names.forEach(function (nm) {
      var r = rect(nm); if (!r.w) return;
      var step = Math.round(r.w * .5), vstep = Math.round(r.h + 2);
      var cands = [[0, 0]];
      [1, -1, 2, -2].forEach(function (k) { cands.push([k * step, 0]); });
      [1, 2, 3].forEach(function (v) { [0, 1, -1].forEach(function (k) { cands.push([k * step, v * vstep]); }); });
      var best = null;
      for (var i = 0; i < cands.length; i++) {
        var dx = cands[i][0], dy = cands[i][1];
        var here = { x: r.x + dx, y: r.y + dy, w: r.w, h: r.h };
        if (here.x < fb.left + 1 || here.x + here.w > fb.right - 1) continue;
        if (here.y < fb.top + 1 || here.y + here.h > fb.bottom - 1) continue;
        var hit = false;
        for (var j = 0; j < pn.length; j++) if (ov(here, pn[j])) { hit = true; break; }
        if (!hit) for (var k2 = 0; k2 < placed.length; k2++) if (ov(here, placed[k2])) { hit = true; break; }
        if (!hit) { best = [dx, dy]; break; }
      }
      if (!best) best = [0, 0];
      setT(nm, best[0], best[1]);
      pn.push({ x: r.x + best[0], y: r.y + best[1], w: r.w, h: r.h });
    });
    return { bars: bars.length, names: names.length };
  };
  /* 적이 붙어 서면 몸집을 조금 줄여 서로 가리지 않게 한다 */
  V44.foeSpread = function (sc, b) {
    b = b || B(); sc = sc || document.getElementById('screen');
    if (!b || !b.tac || !b.tac.foes || !sc) return 0;
    var els = sc.querySelectorAll('.btl2 .bunits .unit.foe');
    var L = b.tac.foes, n = 0;
    for (var i = 0; i < els.length; i++) {
      var p = L[i], q = b.foes[i];
      if (!p || !q || q.hp <= 0) continue;
      var nb = 0;
      for (var j = 0; j < L.length; j++) {
        if (j === i || !L[j] || !b.foes[j] || b.foes[j].hp <= 0) continue;
        if (Math.abs(L[j].x - p.x) <= 1 && Math.abs(L[j].y - p.y) <= 1) nb++;
      }
      /* v60: 제 크기(--h)를 읽어 거기서 또 곱하던 때는 자리 배치가 돌 때마다
         (90·420·900ms, 다시 그릴 때마다) 0.82·0.9가 겹겹이 붙어 오른쪽 적이
         점처럼 쪼그라들었다. 원래 크기(data-hk)를 기준으로 한 번만 줄인다. */
      var base = parseFloat(els[i].getAttribute('data-hk'));
      if (!(base > 0)) {
        var h0 = els[i].style.getPropertyValue('--h');
        var m0 = /\*\s*([0-9.]+)\s*\)/.exec(h0);
        if (!m0) continue;
        base = parseFloat(m0[1]);
        try { els[i].setAttribute('data-hk', base.toFixed(3)); } catch (e00) { }
      }
      if (!base || nb === 0) continue;
      var SP = (window.V60D && V60D.SPREAD) || { near: .9, dense: .82 };
      var nk = (base * (nb >= 2 ? SP.dense : SP.near)).toFixed(3);
      els[i].style.setProperty('--h', 'calc(var(--hF) * ' + nk + ')');
      n++;
    }
    return n;
  };
  /* 그림이 다 선 뒤 한 번 더: 막대·이름을 다시 비켜 세우고 적 이름표도 그 위에 앉힌다 */
  V44.postLayout = function () {
    var b = B(), sc = document.getElementById('screen');
    if (!b || !sc || b.done) return false;
    try { V44.foeSpread(sc, b); } catch (e) { }
    try { V44.allyTags(sc, b); } catch (e) { return false; }
    try { if (window.V43 && V43.pushPlates) V43.pushPlates(sc); } catch (e) { }
    return true;
  };
  /* 검사용: 아군 막대·이름표가 서로 겹치는 쌍 */
  V44.allyFacts = function () {
    var b = B(), sc = document.getElementById('screen');
    if (!b || !sc) return { barHits: 0, nameHits: 0, bars: 0, names: 0, adj: 0 };
    var bars = [], names = [];
    Array.prototype.forEach.call(sc.querySelectorAll('.btl2 .bunits .unit.ally .ubars'), function (e) {
      var r = rect(e); if (r.w) bars.push(r);
    });
    Array.prototype.forEach.call(sc.querySelectorAll('.btl2 .bunits .unit.ally .unm, .btl2 .bunits .unit.ally .untop'), function (e) {
      if (getComputedStyle(e).display === 'none') return;
      var r = rect(e); if (r.w) names.push(r);
    });
    function pairs(arr) {
      var n = 0;
      for (var i = 0; i < arr.length; i++) for (var j = i + 1; j < arr.length; j++) if (ov(arr[i], arr[j])) n++;
      return n;
    }
    var adj = 0;
    if (b.tac && b.tac.allies) {
      var L = b.tac.allies.filter(Boolean);
      for (var i = 0; i < L.length; i++) for (var j = i + 1; j < L.length; j++) {
        if (Math.abs(L[i].x - L[j].x) <= 1 && Math.abs(L[i].y - L[j].y) <= 1) adj++;
      }
    }
    return { barHits: pairs(bars), nameHits: pairs(names), nameBar: cross(names, bars), bars: bars.length, names: names.length, adj: adj };
  };
  function cross(a2, b2) {
    var n = 0;
    a2.forEach(function (x) { b2.forEach(function (y) { if (ov(x, y)) n++; }); });
    return n;
  }
  /* 아군 막대와 적 이름표가 서로 덮는 쌍 (v43 검사와 같은 잣대) */
  V44.plateFacts = function () {
    var b = B(), sc = document.getElementById('screen');
    if (!b || !sc) return { allyBarHits: 0 };
    var bars = [];
    Array.prototype.forEach.call(sc.querySelectorAll('.btl2 .bunits .unit.ally .ubars'), function (e) {
      var r = rect(e); if (r.w) bars.push(r);
    });
    var hits = 0;
    Array.prototype.forEach.call(sc.querySelectorAll('.btl2 .btlnames .unm'), function (p) {
      if (p.style.display === 'none') return;
      var r = rect(p); if (!r.w) return;
      bars.forEach(function (b2) { if (ov(r, b2)) hits++; });
    });
    return { allyBarHits: hits };
  };

  /* ══ 3. 진형의 이득 ════════════════════════════════════════
     앞줄:  방패 벽 — 앞에 선 동료가 덜 다치고, 뒤로 가는 적을 막아선다
     뒷줄:  받침 — 뒤에서 쏘고 부리는 손의 위력이 오른다
     넓게:  분산 — 휩쓸기·다중 타격·우두머리 강타에 덜 쓸린다 */
  var FORM = {
    front: { n: '앞줄', hitK: .82, heroDef: 2, blockK: .85, dmgK: 1.0 },
    back: { n: '뒷줄', hitK: 1.0, heroDef: 0, blockK: 1.0, dmgK: 1.18 },
    wide: { n: '넓게', hitK: .9, heroDef: 1, blockK: 1.0, dmgK: 1.04 }
  };
  V44.FORM = FORM;
  function isFront(B2, i) { var p = pos(B2, i); return p ? p.x > heroPos(B2).x : false; }
  function isBack(B2, i) { var p = pos(B2, i); return p ? p.x < heroPos(B2).x : false; }
  function spread(B2) {
    var L = (B2.tac && B2.tac.allies) ? B2.tac.allies.filter(Boolean) : [];
    if (L.length < 2) return 0;
    var ys = L.map(function (p) { return p.y; });
    return Math.max.apply(null, ys) - Math.min.apply(null, ys);
  }
  V44.aoeMove = function (mv) {
    var n = String((mv && mv.n) || ''), t = String((mv && mv.t) || '');
    return (mv && mv.hits > 1) || /휩쓸|쓸어|연계|강타|포효|폭발|숨결|파도/.test(n) || t === 'v44slam' || t === 'v44combo';
  };
  /* 동료가 받는 피해 배수 */
  V44.allyHitK = function (a, mv, B2) {
    B2 = B2 || B(); if (!B2 || !B2.tac) return 1;
    var i = (B2.allies || []).indexOf(a); if (i < 0) return 1;
    var k = 1, kind = form(), F = FORM[kind] || FORM.front;
    if (kind === 'front' && isFront(B2, i)) k *= F.hitK;
    if (kind === 'wide') k *= spread(B2) >= 2 ? F.hitK : 1;
    if (V44.aoeMove(mv) && kind === 'wide' && spread(B2) >= 2) k *= .78;
    /* 저지: 앞줄이 막아서면 뒤로 새는 칼이 약해진다 */
    if (kind === 'front' && isBack(B2, i)) {
      var ap = pos(B2, i), act = B2.tac.foes[(B2.target || 0)];
      var blocker = false;
      (B2.tac.allies || []).forEach(function (p, j) {
        if (!p || !isFront(B2, j)) return;
        if (!act) return;
        if (Math.abs(p.x - act.x) <= 1 && Math.abs(p.y - act.y) <= 1) blocker = true;
      });
      if (blocker) k *= F.blockK;
    }
    return k;
  };
  /* 내가 받는 피해 배수 */
  V44.heroHitK = function (mv, B2) {
    B2 = B2 || B(); if (!B2 || !B2.tac) return 1;
    var k = 1, kind = form(), F = FORM[kind] || FORM.front;
    if (kind === 'front') {
      var hp = heroPos(B2), wall = false;
      (B2.tac.allies || []).forEach(function (p, j) {
        if (!p || !isFront(B2, j)) return;
        if (Math.abs(p.x - hp.x) <= 1 && Math.abs(p.y - hp.y) <= 1) wall = true;
      });
      if (wall) k *= .9;
    }
    if (kind === 'wide' && spread(B2) >= 2) k *= .92;
    return k;
  };
  /* 동료가 주는 피해 배수 */
  V44.allyDmgK = function (a, B2) {
    B2 = B2 || B(); if (!B2 || !B2.tac) return 1;
    var i = (B2.allies || []).indexOf(a); if (i < 0) return 1;
    var kind = form(), F = FORM[kind] || FORM.front;
    if (kind === 'back' && isBack(B2, i)) return F.dmgK;
    if (kind === 'wide' && spread(B2) >= 2) return F.dmgK;
    return 1;
  };
  V44.heroAtkK = function (B2) {
    B2 = B2 || B(); var kind = form();
    if (kind === 'back') return 1.06;
    if (kind === 'wide' && spread(B2) >= 2) return 1.03;
    return 1;
  };

  /* ── 훅: 받는 피해 ─────────────────────────── */
  try {
    if (window.TAC && TAC.foeHit && !TAC.foeHit.__v44) {
      var _fh = TAC.foeHit;
      TAC.foeHit = function (f, mv, dmg, target) {
        var d = _fh.apply(this, arguments);
        try {
          var b = B(); if (!b || !b.tac) return d;
          if (target && target.kind === 'ally') {
            var k = V44.allyHitK(target.a, mv, b);
            if (k !== 1) d = Math.max(1, Math.round(d * k));
          } else if (target && target.kind === 'player') {
            var kh = V44.heroHitK(mv, b) * V44.specGuardK();
            if (kh !== 1) d = Math.max(1, Math.round(d * kh));
          }
        } catch (e) { }
        return d;
      };
      TAC.foeHit.__v44 = 1;
    }
  } catch (e) { }
  /* ── 훅: 내 방어 ───────────────────────────── */
  try {
    if (window.pDef && !pDef.__v44) {
      var _pd2 = window.pDef;
      window.pDef = function () {
        var v = _pd2.apply(this, arguments);
        try {
          var b = B(); if (!b || !b.tac) return v;
          if (form() === 'front') {
            var hp = heroPos(b), wall = false;
            (b.tac.allies || []).forEach(function (p, j) {
              if (!p || !isFront(b, j)) return;
              if (Math.abs(p.x - hp.x) <= 1 && Math.abs(p.y - hp.y) <= 1) wall = true;
            });
            if (wall) v += FORM.front.heroDef;
          } else if (form() === 'wide') v += FORM.wide.heroDef;
          v += V44.specDefAdd();
        } catch (e) { }
        return v;
      };
      window.pDef.__v44 = 1;
    }
  } catch (e) { }
  /* ── 훅: 동료의 손끝 ───────────────────────── */
  try {
    if (window.V33 && V33.allyK && !V33.allyK.__v44) {
      var _ak = V33.allyK;
      V33.allyK = function (a) {
        var v = _ak.apply(this, arguments);
        try { v *= V44.allyDmgK(a); } catch (e) { }
        return v;
      };
      V33.allyK.__v44 = 1;
    }
  } catch (e) { }

  /* ══ 4. 명작 특성 (날카로움 · 방어 관통 · 기력 절감) ════════ */
  function equipped() {
    var out = [];
    try {
      ['weapon', 'armor', 'charm'].forEach(function (k) {
        var id = G.equip && G.equip[k]; if (id) out.push(id);
      });
    } catch (e) { }
    return out;
  }
  function specOf(id) {
    try { return (G.v44forge && G.v44forge.spec && G.v44forge.spec[id]) || ''; } catch (e) { return ''; }
  }
  V44.hasSpec = function (s) { return equipped().some(function (id) { return specOf(id) === s; }); };
  V44.specDefAdd = function () { return V44.hasSpec('guard') ? 1 : 0; };
  V44.specGuardK = function () { return V44.hasSpec('guard') ? .94 : 1; };
  try {
    if (window.playerDmg && !playerDmg.__v44) {
      var _pdm = window.playerDmg;
      window.playerDmg = function () {
        var r = _pdm.apply(this, arguments);
        try {
          var b = B();
          if (V44.hasSpec('crit') && Math.random() < .08 && !r.crit) { r.crit = true; }
          if (r.crit && V44.hasSpec('crit')) r.d = Math.round(r.d / 1.7 * 1.85);
          if (V44.hasSpec('pen')) {
            var f = window.foeNow ? foeNow() : (b && b.foes ? b.foes[b.target || 0] : null);
            if (f) r.d += Math.max(1, Math.round((f.armor || 0) * .25 + (f.def || 0) * .2));
          }
          if (b && b.tac) r.d = Math.round(r.d * V44.heroAtkK(b));
          /* 기력 절감: 지친 몸에서도 손이 덜 떨린다 */
          if (V44.hasSpec('guard') && G.fatigue > 70) r.d = Math.round(r.d * 1.08);
        } catch (e) { }
        return r;
      };
      window.playerDmg.__v44 = 1;
    }
  } catch (e) { }
  try {
    if (window.battleSpeed && !battleSpeed.__v44) {
      var _bs = window.battleSpeed;
      window.battleSpeed = function (u) {
        var v = _bs.apply(this, arguments);
        try {
          if (u && u.kind === 'player') {
            if (V44.hasSpec('guard')) v += 2;
            if (V44.hasSpec('crit')) v += 1;
          }
        } catch (e) { }
        return v;
      };
      window.battleSpeed.__v44 = 1;
    }
  } catch (e) { }

  /* ══ 5. 적의 눈 — 누구를 노리는가 ═══════════════════════════ */
  function table() {
    try { return (window.V43 && V43.targetTable) ? V43.targetTable() : []; } catch (e) { return []; }
  }
  V44.rollIntent = function (b) {
    b = b || B();
    if (!b || !b.tac || b.done) return null;
    var T = table();
    if (!T.length) return null;
    var list = living(b).map(function (f) {
      var fi = b.foes.indexOf(f);
      var sum = 0, i;
      var w = T.map(function (t) {
        var v = Math.max(1, t.score) * (.72 + Math.random() * .56);
        sum += v; return v;
      });
      var r = Math.random() * sum, pickT = T[0];
      for (i = 0; i < T.length; i++) { r -= w[i]; if (r <= 0) { pickT = T[i]; break; } }
      return { fi: fi, kind: pickT.kind, i: pickT.i, who: pickT.who };
    });
    b.v44intent = list;
    list.forEach(function (o) {
      var f = b.foes[o.fi]; if (!f) return;
      f.v44tgt = o.kind === 'player' ? { kind: 'player' } : { kind: 'ally', i: o.i };
    });
    try { if (window.TAC && TAC.repaint) setTimeout(function () { try { TAC.repaint(); } catch (e) { } }, 30); } catch (e) { }
    return list;
  };
  V44.intentOf = function (f, b) {
    b = b || B();
    if (!f || !b) return null;
    var t = f.v44tgt;
    if (!t) return null;
    if (t.kind === 'player') return { kind: 'player' };
    var a = (b.allies || [])[t.i];
    if (a && a.hp > 0 && !a.retreated) return { kind: 'ally', a: a, i: t.i };
    return null;
  };
  /* 노린 사람이 쓰러지면 다시 고른다 */
  V44.refreshIntent = function (b) {
    b = b || B(); if (!b || !b.tac || b.done) return;
    var need = false;
    living(b).forEach(function (f) { if (!V44.intentOf(f, b)) need = true; });
    if (!b.v44intent || !b.v44intent.length || need) V44.rollIntent(b);
  };
  try {
    if (window.pickTarget && !pickTarget.__v44) {
      var _pt = window.pickTarget;
      window.pickTarget = function () {
        try {
          var b = B();
          if (b && b.tac && b.foes) {
            var f = b.foes[b.target | 0];
            var t = V44.intentOf(f, b);
            if (t) return t;
          }
        } catch (e) { }
        return _pt.apply(this, arguments);
      };
      window.pickTarget.__v44 = 1;
    }
  } catch (e) { }
  /* 붉은 선과 화살: 전장 그림 위에 얹는다 */
  V44.drawIntent = function (c, b, fw, fh) {
    if (!b || !b.tac || b.done || !window.TAC || !TAC.pt) return 0;
    var n = 0, t0 = Date.now();
    var pulse = .55 + .45 * Math.abs(Math.sin(t0 / 620));
    living(b).forEach(function (f) {
      var fi = b.foes.indexOf(f);
      var p = b.tac.foes[fi]; if (!p) return;
      var t = V44.intentOf(f, b); if (!t) return;
      var from = TAC.pt(p.x + .5, p.y + .5, fw, fh);
      var to;
      if (t.kind === 'player') to = TAC.pt(b.tac.hero.x + .5, b.tac.hero.y + .5, fw, fh);
      else { var ap = b.tac.allies[t.i]; if (!ap) return; to = TAC.pt(ap.x + .5, ap.y + .5, fw, fh); }
      var y0 = from.y - Math.max(34, fh * .07), y1 = to.y - Math.max(30, fh * .06);
      c.save();
      c.setLineDash([5, 4]);
      /* v57: 전장이 넓어져 적 넷이 저마다 실을 뻗으면 시끄럽다 — 여럿일 때는 옅게 */
      var many = living(b).length >= 3;
      c.lineWidth = many ? 1.2 : 1.8;
      c.strokeStyle = 'rgba(236,90,62,' + ((many ? 0.14 : 0.38) + (many ? 0.14 : 0.34) * pulse).toFixed(3) + ')';
      c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(from.x, y0);
      c.quadraticCurveTo((from.x + to.x) / 2, Math.min(y0, y1) - 16, to.x, y1);
      c.stroke();
      c.setLineDash([]);
      /* 촉: 목표 쪽으로 향한 작은 화살 */
      var dx = to.x - from.x, dy = y1 - y0, len = Math.max(1, Math.sqrt(dx * dx + dy * dy));
      var ux = dx / len, uy = dy / len;
      var hx = to.x - ux * 9 + (dx === 0 ? 0 : 0), hy = y1 - uy * 9;
      c.fillStyle = 'rgba(238,92,62,' + ((many ? 0.3 : 0.55) + (many ? 0.2 : 0.35) * pulse).toFixed(3) + ')';
      c.beginPath();
      c.moveTo(to.x, y1);
      c.lineTo(hx - uy * 5, hy + ux * 5);
      c.lineTo(hx + uy * 5, hy - ux * 5);
      c.closePath(); c.fill();
      /* 노린 사람 발밑에 붉은 고리 */
      c.strokeStyle = 'rgba(232,84,56,' + (0.34 + 0.3 * pulse).toFixed(3) + ')';
      c.lineWidth = 1.6;
      c.beginPath(); c.ellipse(to.x, to.y + 2, 15 + 2 * pulse, 5.6 + pulse, 0, 0, 6.2832); c.stroke();
      c.restore();
      n++;
    });
    V44._drawn = n;
    return n;
  };
  try {
    if (window.TAC && TAC.__paint && !TAC.__paint.__v44) {
      var _tp = TAC.__paint;
      TAC.__paint = function (c, b, fw, fh) {
        var r = _tp.apply(this, arguments);
        try { V44.drawIntent(c, b, fw, fh); } catch (e) { }
        return r;
      };
      TAC.__paint.__v44 = 1;
    }
  } catch (e) { }

  /* ══ 6. 우두머리 — 포효 · 강타 · 부하 소환 · 연계 ═══════════ */
  function bossOf(b) {
    if (!b || !b.foes) return null;
    var best = null;
    b.foes.forEach(function (f) { if (!best || (f.maxHp || 0) > (best.maxHp || 0)) best = f; });
    return best;
  }
  V44.bossSetup = function (b) {
    b = b || B(); if (!b || !b.foes) return false;
    var isBoss = !!(b.boss || b.v43 === 'boss' || b.mode === 'boss');
    if (!isBoss) return false;
    var f = bossOf(b); if (!f) return false;
    f.boss = 1; f.rank = '우두머리';
    f.v44 = { roar: 0, slam: 0, summon: 0, combo: 0 };
    f.moves = [ATK('할퀴기', 1.15), HVY('몸통 박치기', 1.5)];
    b.v44boss = { name: f.name, lv: f.lv };
    f.next = V44.bossMove(f, b);
    return true;
  };
  V44.bossMove = function (f, b) {
    b = b || B();
    var S = (window.V44D && V44D.BOSSMOVES) || null;
    if (!S) return ATK('공격', 1.2);
    function cp(m) { return { n: m.n, t: m.t, m: m.m }; }
    f.v44 = f.v44 || { roar: 0, slam: 0, summon: 0, combo: 0 };
    var hpR = f.maxHp ? f.hp / f.maxHp : 1;
    var minions = living(b).filter(function (x) { return x !== f; }).length;
    if (!f.v44.roar) { f.v44.roar = 1; return cp(S.roar); }
    if (hpR < .68 && !f.v44.summon) { f.v44.summon = 1; return cp(S.summon); }
    if (minions > 0 && Math.random() < .42) { f.v44.combo = 1; return cp(S.combo); }
    if (Math.random() < .55) { f.v44.slam = 1; return cp(S.slam); }
    return ATK('할퀴기', 1.15);
  };
  try {
    if (window.startBattle && !startBattle.__v44boss) {
      var _sb = window.startBattle;
      window.startBattle = function () {
        var r = _sb.apply(this, arguments);
        try { V44.bossSetup(); V44.rollIntent(); } catch (e) { }
        return r;
      };
      window.startBattle.__v44boss = 1;
    }
  } catch (e) { }
  try {
    if (window.chooseMove && !chooseMove.__v44) {
      var _cm = window.chooseMove;
      window.chooseMove = function (foe) {
        try { if (foe && foe.boss) return V44.bossMove(foe, B()); } catch (e) { }
        return _cm.apply(this, arguments);
      };
      chooseMove.__v44 = 1;
    }
  } catch (e) { }
  function hurtOne(dmg, t, why, penK) {
    var b = B();
    if (t.kind === 'player') {
      var d = Math.max(1, Math.round(dmg * V44.heroHitK(null, b)));
      if (b.guard) d = Math.round(d * .45);
      if (b.armorMax === undefined) { b.armorMax = Math.max(6, Math.round(pDef() * 2 + 4)); b.armor = b.armorMax; }
      /* 강타 같은 큰 몸짓은 방어구를 뚫고 들어간다 */
      var byp = penK ? Math.round(d * penK) : 0, rest = d - byp;
      var ab = Math.min(b.armor, rest); b.armor -= ab; d = (rest - ab) + byp;
      if (ab > 0 && window.V33 && V33.armorLine) log(V33.armorLine('', ab, b.armor), 'sys');
      G.hp = Math.max(0, G.hp - d);
      if (d > 0) log(why + ' · ' + d + ' 피해를 입었다.', 'foe');
      else log(why + ' · 방어구가 막아냈다.', 'sys');
      if (G.hp <= 0) { try { loseBattle(); } catch (e) { } }
      return d;
    }
    var a = t.a;
    var ad = Math.max(1, Math.round(dmg * V44.allyHitK(a, null, b) * (a.def ? .6 : .8)));
    a.hp = Math.max(0, a.hp - ad);
    log(why + ' · ' + J(a.name, '이') + ' ' + ad + ' 피해를 입었다.', 'foe');
    /* v59: 동료의 구사일생 — 우두머리 강타·연계에도 한 번 버틴다 */
    if (a.hp <= 0) { try { if (window.V59B && V59B.allyLastStand) V59B.allyLastStand(a); } catch (e59) { } }
    if (a.hp <= 0) {
      log(J(a.name, '이') + ' 쓰러졌다.', 'sys');
      if (window.V33 && V33.moraleAlly) {
        V33.moraleAlly(a, -40);
        (b.allies || []).forEach(function (o) { if (o !== a && o.hp > 0) V33.moraleAlly(o, -9); });
      }
    }
    return ad;
  }
  V44.foeSpecial = function (f, mv, far) {
    if (!f || !mv || !mv.t) return false;
    var t = String(mv.t);
    if (t.indexOf('v44') !== 0) return false;
    var b = B(); if (!b) return false;
    /* 닿지 않는 자리에서는 몸을 쓰는 기술(강타·연계)을 쓰지 못한다 */
    if (far && (t === 'v44slam' || t === 'v44combo')) return false;
    var TX = (window.V44D && V44D.BOSSTEXT) || {};
    function pick2(k) { var L = TX[k] || ['']; return L[rnd(L.length)]; }
    var nm = f.shortName || f.name;
    var target = V44.intentOf(f, b) || { kind: 'player' };
    if (t === 'v44roar') {
      log(J(nm, '이') + ' 목을 젖혀 포효했다. 땅이 울리고 손끝이 저린다.', 'foe');
      b.morale = cl((b.morale == null ? 62 : b.morale) - 10, 0, 100);
      (b.allies || []).forEach(function (a) {
        if (a.hp <= 0) return;
        if (window.V33 && V33.moraleAlly) V33.moraleAlly(a, -12);
        else a.morale = cl((a.morale == null ? 70 : a.morale) - 12, 0, 100);
      });
      f.morale = cl((f.morale == null ? 60 : f.morale) + 8, 0, 100);
      try { if (window.sfx) sfx('roar', { gain: .8 }); } catch (e) { }
      try { toast('우두머리의 포효 · 아군의 사기가 흔들린다'); } catch (e) { }
      try { render(); } catch (e) { }
      return true;
    }
    if (t === 'v44slam') {
      log(J(nm, '이') + ' 앞발을 크게 들어 내리찍었다!', 'foe');
      var raw = f.atk * (mv.m || 1.9) * (b.enraged ? 1.2 : 1) * (0.9 + Math.random() * .2) - pDef() * .45;
      var dmg = Math.max(1, Math.round(raw));
      /* 강타 같은 큰 몸짓은 방어구를 뚫고 들어간다 — 갑옷의 결(막는 결 등)이 그 뚫림을 덜어 낸다 */
      hurtOne(dmg, target, '우두머리의 강타', (window.V46 && V46.pierceK) ? V46.pierceK(.45) : .45);
      try { if (window.V44 && V44.shake) V44.shake('big'); } catch (e) { }
      if (target.kind === 'ally' && target.a.hp > 0 && window.V33) V33.moraleAlly(target.a, -7);
      try { if (window.sfx) sfx('block', { gain: 1 }); } catch (e) { }
      try { render(); } catch (e) { }
      return true;
    }
    if (t === 'v44summon') {
      var pool = [];
      try {
        var reg = window.REG && G && REG[G.place];
        if (reg && reg.mobs) pool = reg.mobs.filter(function (id) { return window.MON && MON[id]; });
      } catch (e) { }
      if (!pool.length) pool = (window.V44D && V44D.MINION_FALLBACK) || ['wolf'];
      var n = Math.min(2, 1 + rnd(2));
      var added = 0;
      for (var i = 0; i < n; i++) {
        var id = pool[rnd(pool.length)];
        var base = MON[id]; if (!base) continue;
        try {
          var mf = makeFoe(id, base, { count: 1 }, Math.max(.55, (window.G.level || 1) / Math.max(1, base.lv)) * .8, Math.max(1, (f.lv || 1) - 2), b.foes.length, 1);
          mf.name = '부하 ' + base.name;
          mf.shortName = '부하 ' + base.name;
          mf.morale = 64;
          mf.next = chooseMove(mf);
          b.foes.push(mf); added++;
        } catch (e) { }
      }
      log(J(nm, '이') + ' 울부짖자 풀숲에서 부하 ' + (added ? added + '마리' : '') + '가 기어 나왔다!', 'foe');
      try { if (window.sfx) sfx('block', { gain: .9 }); } catch (e) { }
      try { render(); } catch (e) { }
      return true;
    }
    if (t === 'v44combo') {
      var minions = living(b).filter(function (x) { return x !== f; });
      var hits = 1 + Math.min(2, minions.length);
      log(J(nm, '이') + ' 부하와 눈을 맞추고 한꺼번에 덮쳤다!', 'foe');
      for (var h = 0; h < hits; h++) {
        if (G.hp <= 0 || b.done) break;
        var tt = V44.intentOf(f, b) || { kind: 'player' };
        var raw2 = f.atk * (mv.m || 1.15) * (b.enraged ? 1.2 : 1) * (0.85 + Math.random() * .25) - pDef() * .4;
        hurtOne(Math.max(1, Math.round(raw2)), tt, (h ? '부하의 뒤이은 일격' : '우두머리의 연계'),
          (window.V47 && V47.enemyPen) ? V47.enemyPen(f, { t: 'v44combo' }) : 0);
      }
      try { render(); } catch (e) { }
      return true;
    }
    return false;
  };

  /* ══ 6.5 달아난 적도 '이긴 싸움'으로 센다 ═══════════════════
     겁에 질려 전장 밖으로 달아난 적은 hp 0·escaped 로 남아 보상에서 빠졌다.
     그래서 둘 다 달아나면 「적 0명 · 경험 0 · 금화 0」이 찍혀 이긴 판이 헛일이 됐다.
     달아난 적은 경험·금화 40%로 세고(전리품은 없다), 기록에 몇이 달아났는지 남긴다. */
  try {
    if (window.winBattle && !winBattle.__v44fled) {
      var _wb = window.winBattle;
      window.winBattle = function () {
        var b = B(), fled = 0;
        try {
          if (b && b.foes) b.foes.forEach(function (f) {
            if (!f || !f.escaped) return;
            fled++;
            f.exp = Math.round((f.exp || 0) * .4);
            f.gold = Math.round((f.gold || 0) * .4);
            f.drops = [];
            f.escaped = 0; f.hp = 0; f.down = 1; f.fled = 1;
          });
        } catch (e) { }
        var r = _wb.apply(this, arguments);
        try {
          if (fled && b) {
            var B2 = UI.battle;
            var l = document.getElementById('blog');
            if (B2 && B2.log) B2.log.push({ t: '달아난 적 ' + fled + '마리 · 경험과 금화는 그만큼 적다', c: 'sys' });
            if (l && B2) l.innerHTML = B2.log.map(function (x) { return '<p class="' + x.c + '">' + x.t + '</p>'; }).join('');
          }
        } catch (e) { }
        return r;
      };
      winBattle.__v44fled = 1;
    }
  } catch (e) { }

  /* ══ 7. 화면에 이번 판의 결을 적어 둔다 ═════════════════════ */
  try {
    if (window.TAC && TAC.afterLayout && !TAC.afterLayout.__v44tags) {
      var _al = TAC.afterLayout;
      TAC.afterLayout = function (sc, b) {
        try { V44.allyTags(sc, b); } catch (e) { }
        var r = _al.apply(this, arguments);
        try { V44.formChips(sc, b); } catch (e) { }
        try { V44.refreshIntent(b); } catch (e) { }
        return r;
      };
      TAC.afterLayout.__v44tags = 1;
    }
  } catch (e) { }
  V44.formChips = function (sc, b) {
    b = b || B(); sc = sc || document.getElementById('screen');
    if (!b || !b.tac || !sc) return '';
    var st = sc.querySelector('.btl2 .tacstat'); if (!st) return '';
    var old = st.querySelector('.v44fchip'); if (old) old.parentNode.removeChild(old);
    var kind = form(), out = [];
    if (kind === 'front') {
      var front = 0;
      (b.tac.allies || []).forEach(function (p, j) { if (p && isFront(b, j)) front++; });
      out.push('<i class="on v44fchip">앞줄 방패 · 받는 피해 −18%' + (front ? ' · 막아서는 손 ' + front : '') + '</i>');
    } else if (kind === 'back') {
      var back = 0;
      (b.tac.allies || []).forEach(function (p, j) { if (p && isBack(b, j)) back++; });
      out.push('<i class="on v44fchip">뒷줄 받침 · 동료 위력 +18%' + (back ? ' · 받치는 손 ' + back : '') + '</i>');
    } else {
      var sp = spread(b);
      out.push('<i class="on v44fchip">넓게 분산 · 휩쓸기 피해 −22%' + (sp >= 2 ? ' · 벌어진 폭 ' + sp : ' · 아직 좁다') + '</i>');
    }
    var aims = living(b).filter(function (f) { return V44.intentOf(f, b); }).length;
    if (aims) out.push('<i class="on v44fchip aim">붉은 선 · 적 ' + aims + '이(가) 노리는 자리</i>');
    if (b.v44boss) out.push('<i class="on v44fchip boss">우두머리 · 포효·강타·부하 소환</i>');
    var box = document.createElement('span');
    box.className = 'v44fchips';
    box.innerHTML = out.join('');
    st.appendChild(box);
    st.classList.add('v44has');
    return out.join('');
  };

  /* 검사용 */
  V44.battleFacts = function () {
    var b = B();
    if (!b) return { on: false };
    var f = form();
    var allyK = (b.allies || []).map(function (a, i) {
      return { name: a.name, x: (b.tac.allies[i] || {}).x, y: (b.tac.allies[i] || {}).y, hitK: +V44.allyHitK(a, null, b).toFixed(3), dmgK: +V44.allyDmgK(a, b).toFixed(3) };
    });
    return {
      on: true, form: f,
      heroHitK: +V44.heroHitK(null, b).toFixed(3), heroAtkK: +V44.heroAtkK(b).toFixed(3),
      heroDef: (function () { try { return pDef(); } catch (e) { return 0; } })(),
      spread: spread(b), allies: allyK,
      chip: !!document.querySelector('.v44fchip'),
      intent: (b.v44intent || []).map(function (o) { return { foe: o.fi, who: o.who, kind: o.kind }; }),
      arrows: (function () { try { return V44._drawn || 0; } catch (e) { return 0; } })(),
      boss: b.v44boss || null,
      grid: (function () { try { return TAC.painted(); } catch (e) { return null; } })()
    };
  };
  window.V44 = V44;
})();
