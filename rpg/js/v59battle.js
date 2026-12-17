/* ── v59 전장: 적 전술 · 후반 균형 · 이름표 자리 다시 짜기 ────────
   ① 적도 전술을 쓴다 — 방패를 든 적은 체력이 줄거나 틈이 보이면
      방패를 올리고(다음 일격을 막아 낸다), 몹시 몰리면 차례를 미뤄
      다음 일격의 명중·피해를 올린다. '방패 올림'·'차례 미룸' 딱지가
      몸에 붙고, 도끼로 방패를 부수면 방패 올림도 함께 무너진다.
   ② 7단계 이후 적의 체력·방어구·공격력과 승리 보상(경험·금화)을
      단계에 맞춰 올린다. 1~6단계는 손대지 않는다.
   ③ 이름표는 유닛 중심 거리 안에서 빈자리를 찾고, 다섯 마리가 몰려도
      제 몸 위에 최대한 붙게 자리를 다시 짠다. */
(function () {
  'use strict';
  var V59B = window.V59B = window.V59B || {};
  function D() { return window.V59D || {}; }
  function V58() { return window.V58 || null; }
  function V58B() { return window.V58B || null; }
  function B() { return window.UI ? UI.battle : null; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function log(t, c) { try { if (window.pushLog && UI.battle) pushLog(t, c || 'sys'); } catch (e) { } }
  function rectOf(el) { var r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, cx: r.x + r.width / 2, cy: r.y + r.height / 2 }; }
  function hit(a, b) { return a.w > 0 && b.w > 0 && !(a.x + a.w + 1 <= b.x || b.x + b.w + 1 <= a.x || a.y + a.h + 1 <= b.y || b.y + b.h + 1 <= a.y); }
  function area(a, b) {
    var w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
    var h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
    return (w > 0 && h > 0) ? w * h : 0;
  }

  /* ══ 1. 후반 균형 — 7단계부터 단계에 맞춰 적을 손본다 ═══════ */
  V59B.tuneFoe = function (f, monId, base, opt, lv) {
    if (!f) return f;
    var Q = D().BAL || {};
    if (!Q.on) return f;
    var L = (lv | 0) || (f.lv | 0) || 1;
    if (L < (Q.fromLv || 7)) return f;
    var span = Math.max(1, (Q.fullLv || 16) - (Q.fromLv || 7) + 1);   /* 10 */
    var lin = clamp((L - ((Q.fromLv || 7) - 1)) / span, 0, 1);
    /* 낮은 중반(7~10단계)도 조금 더 빨리 올라가게 — 단, 1~6단계는 배수 1 그대로 */
    var t = Math.pow(lin, Q.curve || .78);
    var hpK = 1 + (Q.hp || 0) * t;
    var armK = 1 + (Q.armor || 0) * t;
    var atkK = 1 + (Q.atk || 0) * t;
    var expK = 1 + (Q.exp || 0) * t;
    var goldK = 1 + (Q.gold || 0) * t;
    f.maxHp = Math.max(6, Math.round((f.maxHp || 6) * hpK));
    f.hp = f.maxHp;
    f.atk = Math.max(2, Math.round((f.atk || 2) * atkK));
    f.armorMax = Math.max(4, Math.round((f.armorMax || 4) * armK));
    f.armor = f.armorMax;
    f.exp = Math.max(1, Math.round((f.exp || 1) * expK));
    f.gold = Math.max(1, Math.round((f.gold || 1) * goldK));
    f.v59bal = { lv: L, t: Math.round(t * 100) / 100, hpK: +hpK.toFixed(3), armK: +armK.toFixed(3),
      atkK: +atkK.toFixed(3), expK: +expK.toFixed(3), goldK: +goldK.toFixed(3) };
    return f;
  };
  if (window.makeFoe && !window.makeFoe.__v59) {
    var _mf = window.makeFoe;
    window.makeFoe = function (monId, base, opt, lvScale, lv, idx, count) {
      var f = _mf.apply(this, arguments);
      try { V59B.tuneFoe(f, monId, base, opt, lv); } catch (e) { }
      return f;
    };
    window.makeFoe.__v59 = 1;
  }

  /* ══ 2. 적 전술 — 방패 올리기 · 차례 미루기 ═════════════════ */
  V59B.ensureFoe = function (f) {
    if (!f) return null;
    if (!f.v59) f.v59 = { guard: 0, wait: 0, pendingWait: 0, guardLock: 0, waitLock: 0 };
    var s = f.v59;
    if (s.guard == null) s.guard = 0;
    if (s.wait == null) s.wait = 0;
    if (s.pendingWait == null) s.pendingWait = 0;
    if (s.guardLock == null) s.guardLock = 0;
    if (s.waitLock == null) s.waitLock = 0;
    return s;
  };
  function offensive(mv) {
    var t = String((mv && mv.t) || '');
    return !(t === 'def' || t === 'heal' || t === 'summon' || t === 'fear');
  }
  /* 이번 적 차례에 어떤 자세를 쓸지 — 검사도 그대로 부른다 */
  V59B.stanceFor = function (f, b, far) {
    b = b || B();
    var Q = D().TAC || {};
    if (!f || !b) return 'attack';
    if (f.boss || f.panic) return 'attack';
    var s = V59B.ensureFoe(f);
    var ratio = f.maxHp ? (f.hp / f.maxHp) : 1;
    if (far) return 'wait';
    if (s.wait) return 'attack';                          /* 미뤄 둔 차례 — 이제 노려 친다 */
    if (ratio <= (Q.waitHp || .30) && !s.waitLock && (b.round || 1) >= (Q.minRound || 2)) return 'wait';
    var livingN = 0;
    (b.foes || []).forEach(function (o) { if (o && o.hp > 0) livingN++; });
    var ghp = livingN >= 2 ? (Q.guardHp || .85) : (Q.guardSoloHp || .42);
    var frontWall = 0;
    /* v59: 방패 든 앞열 적은 여럿이 싸우면 내 앞을 막고 방패 벽을 번걸음으로 세운다 */
    try {
      var fi = (b.foes || []).indexOf(f);
      var fo = b.tac && b.tac.foes[fi], h = b.tac && b.tac.hero;
      if (livingN >= 2 && fo && h && Math.abs(fo.x - h.x) + Math.abs(fo.y - h.y) === 1) {
        for (var q = 0; q < (b.foes || []).length; q++) {
          if (q === fi) continue;
          var o = b.foes[q];
          if (o && o.hp > 0 && !o.panic) { frontWall = 1; break; }
        }
      }
    } catch (e) { }
    if ((f.shieldHp || 0) > 0 && !s.guardLock && (ratio <= ghp || (frontWall && (b.round || 1) >= 2))) return 'guard';
    return 'attack';
  };
  V59B.enemyAct = function (f, mv, far) {
    if (!f || !mv) return false;
    if (f.boss || f.panic) return false;
    var t = String(mv.t || '');
    if (t.indexOf('v44') === 0) return false;            /* 우두머리 기술은 원래대로 */
    var b = B(); if (!b) return false;
    /* v59: 적 차례 — 그 적에게 시야를 옮기고 몸을 돌려 세운다 */
    try {
      var fi = (b.foes || []).indexOf(f), fo = b.tac && b.tac.foes[fi], h = b.tac && b.tac.hero;
      if (fo && h) {
        fo.face = (h.x >= fo.x) ? 1 : -1;
        if (window.V59F) {
          V59F.focusEnemy(b, f);
          V59F.faceUnit(document.getElementById('screen'), 'foe', fi, fo.face);
        }
      }
    } catch (e0) { }
    var s = V59B.ensureFoe(f);
    var hadWait = s.wait;
    s.wait = 0;
    s.guard = 0;
    /* 닿지 않는 자리 — 다음 수를 노려 차례를 미룬다 */
    if (far) {
      s.wait = 1; s.waitLock = 1; s.pendingWait = 0;
      if (!hadWait) log('『' + f.name + '』' + (window.jp ? jp(f.name, '이') : '이') + ' 차례를 미뤘다 · 틈을 엿본다', 'foe');
      return true;
    }
    if (!offensive(mv)) { s.guardLock = 0; return false; }
    if (hadWait) {
      /* 직전 수에 미뤄 둔 공격 — 이번 일격에 명중·피해가 붙는다 */
      s.waitLock = 0; s.pendingWait = 1;
      return false;
    }
    var st = V59B.stanceFor(f, b, false);
    if (st === 'wait') {
      s.wait = 1; s.waitLock = 1;
      log('『' + f.name + '』' + (window.jp ? jp(f.name, '이') : '이') + ' 차례를 미뤘다 · 틈을 엿본다', 'foe');
      try { if (window.sfx) sfx('block', { gain: .25 }); } catch (e) { }
      return true;
    }
    if (st === 'guard') {
      s.guard = 1; s.guardLock = 1;
      log('『' + f.name + '』' + (window.jp ? jp(f.name, '이') : '이') + ' 방패를 얼굴 앞으로 올렸다 · 다음 일격을 막아 낸다', 'foe');
      try { if (window.sfx) sfx('block', { gain: .4 }); } catch (e2) { }
      return true;
    }
    s.guardLock = 0; s.waitLock = 0;
    return false;
  };
  /* V44.foeSpecial 앞에 붙인다 — 원래 우두머리 기술이 아니면 우리가 먼저 본다 */
  if (window.V44 && V44.foeSpecial && !V44.foeSpecial.__v59) {
    var _fs = V44.foeSpecial;
    V44.foeSpecial = function (f, mv, far) {
      try { if (V59B.enemyAct(f, mv, far)) return true; } catch (e) { }
      return _fs.apply(this, arguments);
    };
    V44.foeSpecial.__v59 = 1;
  }
  /* 차례를 미뤄 둔 적의 일격 — V58B.enemyHit 안에서 부른다 */
  V59B.foeHitMod = function (f, mv, target) {
    var s = f && V59B.ensureFoe(f);
    if (!s || !s.pendingWait) return null;
    s.pendingWait = 0;
    var Q = D().TAC || {};
    log('『' + f.name + '』' + (Q.waitHitLine || '미뤄 둔 틈을 노렸다 · 겨룸 +12'), 'foe');
    return { acc: Q.waitAcc || 12, dmgK: 1 + (Q.waitDmg || .10), hitOnly: true };
  };
  /* 방패 올림 — 내 명중을 떨어뜨리고(accOf), 받는 피해를 덜어 낸다(hurtFoe) */
  if (window.V58B && window.V58B.accOf && !window.V58B.accOf.__v59) {
    var _acc = window.V58B.accOf;
    window.V58B.accOf = function (b, fi) {
      var r = _acc.apply(this, arguments);
      try {
        b = b || B();
        if (b && b.foes && b.tac) {
          var f = b.foes[fi];
          if (f && f.v59 && f.v59.guard && (f.shieldHp || 0) > 0) {
            var ga = (D().TAC || {}).guardAcc || -14;
            r.acc = clamp(Math.round(r.acc + ga), (window.V58D && V58D.ACC ? V58D.ACC.min : 25) || 25,
              (window.V58D && V58D.ACC ? V58D.ACC.max : 97) || 97);
            r.parts['방패 올림'] = ga;
          }
          /* 빠른 적응 — 같은 적을 두 번째부터 칠 때 명중도 오른다 */
          if (window.V58 && V58() && V58().sum) {
            var st = window.V58B.ensure ? window.V58B.ensure(b) : null;
            var hits = st && st.hits ? (st.hits[f.uid || f.name] | 0) : 0;
            var ad = V58().sum('hero', 'adapt');
            if (hits >= 1 && ad) {
              var ab = Math.round(ad * 100);
              r.acc = clamp(r.acc + ab, (window.V58D && V58D.ACC ? V58D.ACC.min : 25) || 25,
                (window.V58D && V58D.ACC ? V58D.ACC.max : 97) || 97);
              r.parts['빠른 적응'] = ab;
            }
          }
        }
      } catch (e) { }
      return r;
    };
    window.V58B.accOf.__v59 = 1;
  }
  if (window.hurtFoe && !window.hurtFoe.__v59) {
    var _hf = window.hurtFoe;
    window.hurtFoe = function (d) {
      var b = B();
      try {
        var f = b && b.foes ? b.foes[b.target || 0] : null;
        if (f) {
          var s = V59B.ensureFoe(f);
          if ((f.shieldHp || 0) <= 0 && s.guard) s.guard = 0;      /* 방패가 부서지면 자세도 무너진다 */
          if (s.guard && (f.shieldHp || 0) > 0) {
            d = Math.max(1, Math.round(d * (1 - ((D().TAC || {}).guardCut || .32))));
          }
        }
        /* 동료의 일격의 손 — 방어구를 15%×단수 더 깎는다 */
        var pa = window.V59 && V59.pending ? V59.pending.ally : null;
        if (pa && pa.armorK > 1 && f && (f.armor || 0) > 0) {
          var we = Math.min(f.armor, Math.max(0, Math.round(d * (pa.armorK - 1))));
          if (we > 0) f.armor -= we;
        }
        if (window.V59 && V59.pending) V59.pending.ally = null;
      } catch (e2) { }
      return _hf.call(this, d);
    };
    window.hurtFoe.__v59 = 1;
  }
  /* 구사일생 — 동료가 쓰러질 만한 일격을 버틴다 (battle.js·V44.hurtOne 에서 부른다) */
  V59B.allyLastStand = function (a) {
    try { return (window.V59 && V59.allyLastStand) ? V59.allyLastStand(a) : 0; } catch (e) { return 0; }
  };

  /* ══ 3. 적 자세 딱지 ══════════════════════════════════════ */
  V59B.updateChips = function (sc, b) {
    sc = sc || document.getElementById('screen'); if (!sc || !b || !b.foes) return 0;
    var units = sc.querySelectorAll('.btl2 .bunits .unit.foe');
    var n = 0, Q = D().TAC || {};
    for (var i = 0; i < units.length; i++) {
      var u = units[i], f = b.foes[i];
      var old = u.querySelector('.v59est');
      if (!f || f.hp <= 0 || b.done) { if (old) old.parentNode.removeChild(old); u.classList.remove('v59guard'); u.classList.remove('v59wait'); continue; }
      var s = f.v59 || {};
      /* 큰 딱지는 숨기고, 막대 옆 작은 빛점으로만 자세를 알린다 */
      u.classList.toggle('v59guard', !!(s.guard && (f.shieldHp || 0) > 0));
      u.classList.toggle('v59wait', !!(s.wait || s.pendingWait));
      var txt = '', cls = '';
      if (s.guard && (f.shieldHp || 0) > 0) { txt = Q.guardChip || '방패 올림'; cls = 'guard'; }
      else if (s.wait || s.pendingWait) { txt = Q.waitChip || '차례 미룸'; cls = 'wait'; }
      if (!txt) { if (old) old.parentNode.removeChild(old); continue; }
      if (!old) {
        old = document.createElement('i');
        old.className = 'v59est';
        u.appendChild(old);
      }
      if (old.textContent !== txt) old.textContent = txt;
      old.className = 'v59est ' + cls;
      n++;
    }
    return n;
  };

  /* ══ 4. 이름표 자리 — 유닛 중심 거리 안에서 먼저, 모자라면 바깥 ══
     v58: 다섯 마리가 오른쪽 세 줄에 몰리면 이름표가 서로·막대·몸을 피해
     멀리 밀려나 몸에서 떨어졌다. 이제는 ①제 몸 바로 위(가장 가까운 자리)를
     먼저 찾고 ②거기 다 놓은 뒤에야 바깥을 본다. 거리는 유닛 중심에서
     일정 상한을 넘지 않는다. */
  function layoutPlates59(sc) {
    sc = sc || document.getElementById('screen'); if (!sc) return 0;
    var L = sc.querySelector('.btl2 .btlnames'); if (!L) return 0;
    var fld = sc.querySelector('.btl2 .btlfieldin'); if (!fld) return 0;
    var fb = fld.getBoundingClientRect();
    var stt = sc.querySelector('.btl2 .tacstat');
    var lowEdge = fb.bottom;
    if (stt) { var sb = stt.getBoundingClientRect(); if (sb.top > fb.top + 20) lowEdge = Math.min(lowEdge, sb.top); }
    var units = sc.querySelectorAll('.btl2 .bunits .unit.foe');
    var plates = Array.prototype.slice.call(L.children).filter(function (p) { return p.style.display !== 'none'; });
    if (!plates.length) return 0;

    var P = [];
    plates.forEach(function (p) {
      p.style.setProperty('--nmx', '0px'); p.style.setProperty('--nmy', '0px');
      var r = rectOf(p); if (!r.w) return;
      var fi = +p.getAttribute('data-fi');
      var u = units[fi]; var ur = u ? u.getBoundingClientRect() : null;
      var bx = 0, by = 0, ucx = r.cx, ucy = r.cy;
      if (ur && ur.width) {
        bx = Math.round((ur.left + ur.width / 2) - r.cx);
        by = Math.round((ur.top - 3 - r.h) - r.y);
        ucx = ur.left + ur.width / 2; ucy = ur.top + ur.height / 2;
      }
      P.push({ p: p, base: r, fi: fi, u: u, ur: ur, bx: bx, by: by, ucx: ucx, ucy: ucy });
    });
    if (!P.length) return 0;

    /* 피해야 할 것 — 보이는 막대·딱지·작은 이름 */
    var O = [];
    function add(sel) {
      Array.prototype.forEach.call(sc.querySelectorAll(sel), function (e) {
        var cs = getComputedStyle(e);
        if (cs.display === 'none' || cs.opacity === '0' || cs.visibility === 'hidden') return;
        var q = rectOf(e); if (q.w && q.h) O.push(q);
      });
    }
    add('.btl2 .bunits .unit .ubars');
    add('.btl2 .unit .untop, .btl2 .unit .utag, .btl2 .unit .tgtmark, .btl2 .unit .tacmark, .btl2 .unit .stagchip, .btl2 .unit .panicmark, .btl2 .unit .v59est');
    /* 다른 유닛의 몸은 '부드러운' 감점만 — 막대보다 우선하지 않는다 */
    var bodies = [];
    Array.prototype.forEach.call(sc.querySelectorAll('.btl2 .bunits .unit'), function (u) {
      var q = rectOf(u); if (q.w > 4 && q.h > 4) bodies.push({ r: q, u: u });
    });

    function inside(r) {
      return r.x >= fb.left + 1 && r.x + r.w <= fb.right - 1 && r.y >= fb.top + 1 && r.y + r.h <= lowEdge - 1;
    }
    function scoreAt(o, tx, ty, placed) {
      var r = { x: o.base.x + tx, y: o.base.y + ty, w: o.base.w, h: o.base.h };
      if (!inside(r)) return null;
      var s = 0;
      for (var i = 0; i < O.length; i++) if (hit(r, O[i])) s += 1400 + area(r, O[i]);
      for (var j = 0; j < placed.length; j++) if (hit(r, placed[j])) s += 1200 + area(r, placed[j]) * 1.15;
      for (var k = 0; k < bodies.length; k++) {
        if (bodies[k].u === o.u) continue;
        if (hit(r, bodies[k].r)) s += 32 + area(r, bodies[k].r) * .16;
      }
      return { s: s, r: r };
    }
    var placedAll = [];
    var deferred = [];

    /* ① 제 몸 위 — 허용되는 가까운 자리 안에서 가장 나은 곳 */
    P.sort(function (a, b) {
      if (a.ur && b.ur) return a.ur.top - b.ur.top;
      return a.fi - b.fi;
    });
    P.forEach(function (o) {
      var maxDx = o.ur && o.ur.width ? Math.max(8, Math.round(o.ur.width) - 1) : 44;
      var dxs = [0];
      for (var d = 6; d < maxDx; d += 6) { dxs.push(d); dxs.push(-d); }
      dxs.push(maxDx); dxs.push(-maxDx);
      /* 검사·눈으로 보는 기준: 몸 위 dy 가 −2 와 14 사이(둘 다 열지 않음) */
      var dys = [0, 2, 4, -2, -4, -6, -8, -10];
      var best = null;
      /* 가까운 순으로 훑는다 — 수평 이동과 수직 이동에 같은 무게를 두지 않는다 */
      for (var i = 0; i < dxs.length; i++) {
        for (var j = 0; j < dys.length; j++) {
          var dx = dxs[i], dy = dys[j];
          var tx = o.bx + dx, ty = o.by + dy;
          var q = scoreAt(o, tx, ty, placedAll);
          if (!q) continue;
          if (q.s >= 900) continue;                         /* 막대·다른 이름과 겹침 */
          /* 몸 위에 붙는 만큼 좋다 — 이름표 높이의 중앙을 제 몸 위에 가깝게 */
          var sc0 = q.s + Math.abs(dx) * 1.35 + Math.abs(dy) * 1.6;
          if (!best || sc0 < best.sc) best = { tx: tx, ty: ty, sc: sc0, r: q.r };
        }
      }
      if (best) {
        o.p.style.setProperty('--nmx', best.tx + 'px');
        o.p.style.setProperty('--nmy', best.ty + 'px');
        placedAll.push(best.r);
      } else deferred.push(o);
    });

    /* ② 그래도 자리가 없는 이름표 — 유닛 중심에서 정해진 거리 안쪽의 빈 곳 */
    deferred.forEach(function (o) {
      var cap = Math.max(92, Math.min(140, (o.ur && o.ur.width ? o.ur.width : 44) * 2.4));
      var best = null;
      for (var dx = -cap; dx <= cap; dx += 6) {
        for (var dy = -Math.round(cap * .72); dy <= cap; dy += 6) {
          var tx = o.bx + dx, ty = o.by + dy;
          var r = { x: o.base.x + tx, y: o.base.y + ty, w: o.base.w, h: o.base.h };
          if (!inside(r)) continue;
          /* 유닛 중심에서 이름표 가운데까지의 거리 상한 */
          var ddx = (r.x + r.w / 2) - o.ucx, ddy = (r.y + r.h / 2) - o.ucy;
          if (Math.sqrt(ddx * ddx + ddy * ddy) > cap + 30) continue;
          var q = scoreAt(o, tx, ty, placedAll);
          if (!q) continue;
          var sc0 = q.s + Math.abs(dx) * 1.15 + Math.abs(dy) * 1.0;
          if (!best || sc0 < best.sc) best = { tx: tx, ty: ty, sc: sc0, r: q.r };
        }
      }
      if (best) {
        o.p.style.setProperty('--nmx', best.tx + 'px');
        o.p.style.setProperty('--nmy', best.ty + 'px');
        placedAll.push(best.r);
      } else {
        o.p.style.setProperty('--nmx', o.bx + 'px');
        o.p.style.setProperty('--nmy', o.by + 'px');
        placedAll.push(rectOf(o.p));
      }
    });
    return placedAll.length;
  }
  V59B.layoutPlates = layoutPlates59;

  /* 이름표는 TAC.plates 로 읽는다 (검사·화면 모두) */
  TAC.plates = function () {
    var sc = document.getElementById('screen'); if (sc) layoutPlates59(sc);
    return Array.prototype.map.call(Array.prototype.filter.call(document.querySelectorAll('.btl2 .btlnames .unm'), function (e) { return e.style.display !== 'none'; }), function (p) {
      var r = p.getBoundingClientRect(); return { t: p.textContent, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), fi: +p.getAttribute('data-fi') };
    });
  };

  /* ══ 5. 화면 갈고리 — V58 뒤에 한 번 더 정리 ═══════════════ */
  V59B.lay = function (sc, b) {
    if (!sc || !b) return;
    try { V59B.updateChips(sc, b); } catch (e0) { }
    try { if (window.V58B && window.V58B.layoutMarks) window.V58B.layoutMarks(sc); } catch (e1) { }
    try { layoutPlates59(sc); } catch (e2) { }
    try {
      if (sc.__v59t) clearTimeout(sc.__v59t);
      sc.__v59t = setTimeout(function () {
        try { var s = document.getElementById('screen'); if (s && UI.battle && !UI.battle.done) {
          if (window.V58B && window.V58B.layoutMarks) window.V58B.layoutMarks(s);
          layoutPlates59(s);
        } } catch (e) { }
      }, 440);
    } catch (e3) { }
  };
  if (window.TAC && TAC.afterLayout && !TAC.afterLayout.__v59) {
    var _al = TAC.afterLayout;
    TAC.afterLayout = function (sc, b) {
      try { _al.apply(null, arguments); } catch (e) { }
      try { V59B.lay(sc, b); } catch (e2) { }
    };
    TAC.afterLayout.__v59 = 1;
  }

  /* ══ 6. 검사에 답한다 ═════════════════════════════════════ */
  V59B.foeFacts = function (i) {
    var b = B(); if (!b || !b.foes) return null;
    var f = b.foes[i == null ? (b.target || 0) : i];
    if (!f) return null;
    var s = V59B.ensureFoe(f);
    return {
      name: f.name, lv: f.lv, hp: f.hp, maxHp: f.maxHp, atk: f.atk, armor: f.armor, armorMax: f.armorMax,
      exp: f.exp, gold: f.gold, shieldHp: f.shieldHp | 0, shieldMax: f.shieldMax | 0,
      guard: s.guard | 0, wait: s.wait | 0, pendingWait: s.pendingWait | 0,
      chip: (function () { var sc = document.getElementById('screen'); var u = sc && sc.querySelectorAll('.btl2 .bunits .unit.foe')[i == null ? (b.target || 0) : i]; var e = u && u.querySelector('.v59est'); return e ? e.textContent : ''; })(),
      bal: f.v59bal || null
    };
  };
  V59B.layoutFacts = function () {
    var sc = document.getElementById('screen'); if (!sc) return null;
    var pl = document.querySelectorAll('.btl2 .btlnames .unm');
    var us = document.querySelectorAll('.btl2 .bunits .unit.foe');
    var out = { n: 0, near: 0, plates: [] };
    for (var i = 0; i < pl.length; i++) {
      if (pl[i].style.display === 'none') continue;
      var fi = +pl[i].getAttribute('data-fi'); var u = us[fi]; if (!u) continue;
      var pr = pl[i].getBoundingClientRect(), ur = u.getBoundingClientRect();
      var dx = Math.abs((pr.left + pr.width / 2) - (ur.left + ur.width / 2));
      var dy = ur.top - pr.bottom;
      var ok = (dx < ur.width && dy > -2 && dy < 14);
      out.n++; if (ok) out.near++;
      out.plates.push({ fi: fi, dx: Math.round(dx), dy: Math.round(dy), ok: ok,
        x: Math.round(pr.left), y: Math.round(pr.top), w: Math.round(pr.width), h: Math.round(pr.height) });
    }
    return out;
  };
  window.V59B = V59B;
})();
