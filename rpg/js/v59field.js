/* ══ v59: 22×14 넓은 전장 · 카메라 추적/끌기 · 깔끔한 전투 띠 · ZOC · 높낮이 ══
   - 전장 판은 카메라(.btlcam) 안에서 넓게 놓이고, 화면은 그 일부를 비춘다.
   - 현재 차례·걷는 사람을 부드럽게 따라가고, 손가락/마우스로 끌어 훑는다.
   - 평소 전장에는 간결한 체력·방어구 막대만 두고, 적을 누르면 위쪽 띠에 자세히 적는다.
   - 근접한 적 곁을 벗어나면 한 번 베어 넘긴다(ZOC). 높은 자리에서는 사격이 조금 낫다. */
(function () {
  'use strict';
  var F = window.V59F = window.V59F || {};
  var lastDrag = 0, drag = null;


  function B() { return window.UI && UI.battle; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function adj(a, b) { return Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1; }
  function boxOf(sc) { return sc && sc.querySelector('.btl2 .btlfieldin'); }
  function wsOf(box) {
    if (!box) return null;
    var vw = box.clientWidth || 360, vh = box.clientHeight || 420;
    var big = (vw >= 700 || window.innerWidth >= 1000);
    var ww = box.__ww || Math.round(vw * (big ? 1.60 : 1.90));
    var wh = box.__wh || Math.round(vh * 1.55);
    return { w: ww, h: wh, vw: vw, vh: vh };
  }
  function camState(b) { if (!b.__cam59) b.__cam59 = { x: null, y: null, userUntil: 0 }; return b.__cam59; }
  function stOfXY(sc) {
    var b = B(); if (!b || !b.tac) return null;
    var box = boxOf(sc); if (!box) return null;
    return { b: b, box: box, ws: wsOf(box), cam: box.querySelector('.btlcam') };
  }
  function applyCam(sc, x, y, instant) {
    var s = stOfXY(sc); if (!s || !s.cam) return;
    var st = camState(s.b);
    st.x = clamp(x, 0, Math.max(0, s.ws.w - s.ws.vw));
    st.y = clamp(y, 0, Math.max(0, s.ws.h - s.ws.vh));
    if (instant) s.cam.classList.add('jump');
    s.cam.style.transform = 'translate3d(' + (-Math.round(st.x)) + 'px,' + (-Math.round(st.y)) + 'px,0)';
    if (instant) { try { s.cam.getBoundingClientRect(); } catch (e) { } s.cam.classList.remove('jump'); }
  }
  F.applyCam = applyCam;
  function focusAt(sc, gx, gy, kind) {
    var s = stOfXY(sc); if (!s || !s.cam) return;
    var pt = TAC.pt(gx + .5, gy + .5, s.ws.w, s.ws.h);
    /* 걷는 사람을 화면 가운데 조금 아래에 둔다 — 앞뒤 시야를 함께 본다 */
    var tx = pt.x - s.ws.vw * .5, ty = pt.y - s.ws.vh * .56;
    var st = camState(s.b); st.userUntil = 0;
    applyCam(sc, tx, ty, false);
  }
  F.followCell = function (gx, gy, sc, kind) { focusAt(sc || document.getElementById('screen'), gx, gy, kind); };
  F.focusEnemy = function (b, f) {
    if (!b || !b.tac || !f) return;
    var i = (b.foes || []).indexOf(f); if (i < 0) return;
    var fo = b.tac.foes[i]; if (!fo) return;
    focusAt(document.getElementById('screen'), fo.x, fo.y, 'foe');
  };
  F.focusHero = function (b) {
    if (!b || !b.tac || !b.tac.hero) return;
    focusAt(document.getElementById('screen'), b.tac.hero.x, b.tac.hero.y, 'hero');
  };
  /* 내 차례 — 나와 노린 적이 함께 보이도록 둘 사이를 비춘다 */
  F.framePlayer = function (b) {
    if (!b || !b.tac) return;
    var sc = document.getElementById('screen'), s = stOfXY(sc); if (!s || !s.cam) return;
    var h = b.tac.hero, fi = b.target || 0, fo = b.tac.foes[fi];
    if (!fo || !b.foes || !b.foes[fi] || b.foes[fi].hp <= 0) {
      var best = 999; fo = null;
      (b.foes || []).forEach(function (f, i) { if (f.hp > 0 && b.tac.foes[i]) { var d = Math.abs(b.tac.foes[i].x - h.x) + Math.abs(b.tac.foes[i].y - h.y); if (d < best) { best = d; fo = b.tac.foes[i]; } } });
    }
    var hp = TAC.pt(h.x + .5, h.y + .5, s.ws.w, s.ws.h);
    var tp = fo ? TAC.pt(fo.x + .5, fo.y + .5, s.ws.w, s.ws.h) : hp;
    var mx = hp.x * .45 + tp.x * .55, my = hp.y * .55 + tp.y * .45;
    var st = camState(b); st.userUntil = 0;
    applyCam(sc, mx - s.ws.vw * .5, my - s.ws.vh * .55, false);
  };
  /* 몸을 든 상대 쪽으로 돌려 세운다 (적은 원래 왼쪽을 보고 서므로 오른쪽을 보면 뒤집는다) */
  F.faceUnit = function (sc, kind, idx, face) {
    try {
      var u;
      if (kind === 'foe') u = sc.querySelectorAll('.btl2 .bunits .unit.foe')[idx];
      else if (kind === 'hero') u = sc.querySelector('.btl2 .bunits .unit.me');
      else u = sc.querySelectorAll('.btl2 .bunits .unit.ally:not(.me)')[idx];
      if (!u) return;
      var flip = (kind === 'foe') ? (face > 0) : (face < 0);
      u.classList.toggle('v59flip', !!flip);
      u.classList.remove('walking');
    } catch (e) { }
  };
  F.endWalk = function (sc, b, kind, idx) {
    try {
      var u;
      if (kind === 'foe') u = sc.querySelectorAll('.btl2 .bunits .unit.foe')[idx];
      else if (kind === 'hero') u = sc.querySelector('.btl2 .bunits .unit.me');
      else u = sc.querySelectorAll('.btl2 .bunits .unit.ally:not(.me)')[idx];
      if (u) u.classList.remove('walking');
    } catch (e) { }
  };
  F.tick = function () { try { paintInfo(); } catch (e) { } };

  /* ══ 1. 화면에 붙는 정보 띠 ═══════════════════════════════ */
  function enemyStateText(b, i) {
    var f = b.foes && b.foes[i]; if (!f) return '';
    var s = f.v59 || {};
    if (f.hp <= 0) return '쓰러짐';
    if (f.panic) return '도주';
    if (s.guard) return '방패 올림';
    if (s.wait) return '차례 미룸';
    if (s.pendingWait) return '노림';
    if (f.stagger > 0) return '기진맥진';
    if (f.morale != null && f.morale <= 22) return '흔들림';
    return '';
  }
  function infoHtml(b) {
    if (!b || !b.tac) return '';
    var i = b.target || 0, f = b.foes && b.foes[i];
    var h = b.tac.hero;
    var left = '';
    if (f && f.hp > 0) {
      var fo = b.tac.foes[i];
      var bits = [];
      bits.push('<b class="nm">' + esc(f.shortName || f.name) + '</b><em>' + f.lv + '단계</em>');
      if (f.variant && window.VARIANT_NAME && VARIANT_NAME[f.variant]) bits.push('<span class="st">' + esc(VARIANT_NAME[f.variant]) + '</span>');
      bits.push('<span>체력 <b>' + Math.max(0, Math.round(f.hp)) + '</b>/' + Math.round(f.maxHp) + '</span>');
      bits.push('<span>방어구 <b>' + Math.max(0, Math.round(f.armor || 0)) + '</b></span>');
      if (f.shieldMax > 0) bits.push('<span>방패 <b>' + Math.max(0, Math.round(f.shieldHp || 0)) + '</b></span>');
      var st = enemyStateText(b, i);
      if (st) bits.push('<span class="st">' + st + '</span>');
      var fl = window.TAC && TAC.flank ? TAC.flank() : null;
      if (fl && fl.back) bits.push('<span class="st">등 뒤</span>');
      else if (fl && fl.side) bits.push('<span class="st">옆</span>');
      if (fl && fl.pincer) bits.push('<span class="st">협공</span>');
      if (f.next && f.next.n) bits.push('<span>다음 수 <b>' + esc(f.next.n) + '</b></span>');
      left = '<div class="tline">' + bits.join('') + '</div>';
      /* 높낮이: 쏘는 적과의 사이가 높고 낮음을 짧게 알린다 */
      if (window.V57 && V57.isShot && f.next && V59F.isFoeShot && V59F.isFoeShot(f, f.next) && fo) {
        var el = V59F.elev(b.tac.hero, fo);
        if (el) left += '<div class="tsub">' + (el > 0 ? '내가 높은 자리 · 사격이 조금 낫다' : '내가 낮은 자리 · 사격이 조금 흔들린다') + '</div>';
      }
    } else {
      left = '<div class="tline"><b class="nm">적이 없다</b></div>';
    }
    var mv = (b.tac.mv >= 1) ? 0 : 1;
    var act = b.done ? 0 : (b.waiting ? 1 : 1);
    var ap = '<div class="apwrap"><span class="aplab">행동력</span><i class="pip' + (mv ? ' on' : '') + '"></i><span>이동</span>' +
      '<i class="pip' + (act ? ' on' : '') + '"></i><span>행동</span></div>';
    return '<div class="v59tleft">' + left + '</div>' + ap;
  }
  function paintInfo() {
    var b = B(); if (!b || !b.tac) return;
    var sc = document.getElementById('screen'); if (!sc) return;
    var box = boxOf(sc); if (!box) return;
    var fld = sc.querySelector('.btl2 .btlfield'); if (!fld) return;
    var el = fld.querySelector('.v59tinfo');
    if (!el) { el = document.createElement('div'); el.className = 'v59tinfo'; fld.appendChild(el); }
    el.innerHTML = infoHtml(b);
    var tip = fld.querySelector('.v59camhint');
    if (!tip && !b.__camHinted) {
      b.__camHinted = 1;
      tip = document.createElement('div'); tip.className = 'v59camhint';
      tip.textContent = '전장을 끌어서 둘러본다';
      fld.appendChild(tip);
      setTimeout(function () { try { if (tip && tip.parentNode) tip.parentNode.removeChild(tip); } catch (e) { } }, 4200);
    }
  }

  /* 높낮이 — 화면 위쪽(먼 쪽)이 조금 높은 땅이다. 사거리·명중에 작게 반영한다 */
  F.elev = function (from, to) {
    if (!from || !to) return 0;
    /* 화면 위쪽(먼 쪽)이 높은 땅 — 적이 아래(가까운 쪽)에 서면 내가 높다 */
    var d = to.y - from.y;
    if (d >= 2) return 1;
    if (d <= -2) return -1;
    return 0;
  };
  F.isFoeShot = function (f, mv) {
    try { return !!(window.V57 && V57.foeShoots && V57.foeShoots(f, mv)); } catch (e) { return /활|화살|쏜다|던진다|석궁/.test(String(mv && mv.n || '')); }
  };

  /* ══ 2. 레이아웃에 붙일 때 — 카메라 위치·입력 연결 ═══════ */
  F.onLayout = function (sc, b, ws) {
    if (!sc || !b) return;
    var box = boxOf(sc); if (!box) return;
    ws = ws || wsOf(box);
    var cam = box.querySelector('.btlcam'); if (!cam) return;
    cam.style.width = ws.w + 'px'; cam.style.height = ws.h + 'px';
    var st = camState(b);
    if (st.x == null) {
      st.x = 0; st.y = 0;
      try { var tst = document.getElementById('toast'); if (tst) tst.innerHTML = ''; } catch (et) { }
      cam.classList.add('jump');
      F.framePlayer(b);
      cam = box.querySelector('.btlcam');
    } else {
      st.x = clamp(st.x, 0, Math.max(0, ws.w - ws.vw));
      st.y = clamp(st.y, 0, Math.max(0, ws.h - ws.vh));
    }
    if (cam.classList.contains('jump')) { /* initial frame uses jump */ }
    cam.classList.add('jump');
    cam.style.transform = 'translate3d(' + (-Math.round(st.x)) + 'px,' + (-Math.round(st.y)) + 'px,0)';
    try { cam.getBoundingClientRect(); } catch (e) { }
    cam.classList.remove('jump');
    try { paintInfo(); } catch (e) { }
  };

  /* ══ 3. 손가락·마우스로 전장 끌기 ═══════════════════════ */
  function bindDrag() {
    if (bindDrag.__on) return; bindDrag.__on = 1;
    document.addEventListener('pointerdown', function (e) {
      if (e.button != null && e.button !== 0) return;
      var t = e.target;
      var fld = t && t.closest ? t.closest('.btl2 .btlfieldin') : null;
      if (!fld) return;
      var b = B(); if (!b || !b.__cam59) return;
      var ws = wsOf(fld), st = b.__cam59;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: st.x, y0: st.y, fld: fld, ws: ws, b: b, moved: 0 };
    }, true);
    document.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 7) return;
      drag.moved = 1;
      if (e.cancelable) e.preventDefault();
      var cam = drag.fld.querySelector('.btlcam'); if (!cam) return;
      cam.classList.add('dragging');
      var st = drag.b.__cam59; st.userUntil = Date.now() + 6000;
      st.x = clamp(drag.x0 - dx, 0, Math.max(0, drag.ws.w - drag.ws.vw));
      st.y = clamp(drag.y0 - dy, 0, Math.max(0, drag.ws.h - drag.ws.vh));
      cam.style.transform = 'translate3d(' + (-Math.round(st.x)) + 'px,' + (-Math.round(st.y)) + 'px,0)';
      cam.style.transition = 'none';
    }, true);
    function up(e) {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      var cam = drag.fld.querySelector('.btlcam');
      if (cam) { cam.classList.remove('dragging'); cam.style.transition = ''; }
      if (drag.moved) lastDrag = Date.now();
      drag = null;
    }
    document.addEventListener('pointerup', up, true);
    document.addEventListener('pointercancel', up, true);
    document.addEventListener('click', function (e) {
      if (Date.now() - lastDrag < 220 && e.target && e.target.closest && e.target.closest('.btl2 .btlfieldin')) {
        e.stopPropagation(); e.preventDefault();
      }
    }, true);
  }

  /* ══ 4. 근접 붙잡힘(ZOC) — 붙은 적 곁을 빠져나가면 한 번 베인다 ═══ */
  function liveFoes(b) { return (b.foes || []).filter(function (f) { return f.hp > 0; }); }
  function foeStrikeOnMover(b, gi, kind, idx) {
    var f = b.foes[gi], fo = b.tac.foes[gi]; if (!f || !fo || f.hp <= 0) return 1;
    var mv = f.next || (f.next = chooseMove(f));
    if (F.focusEnemy) F.focusEnemy(b, f);
    if (/활|화살|쏜다|던진다|석궁/.test(String(mv.n || ''))) mv = { n: (f.moves && f.moves[0] && f.moves[0].t && f.moves[0].t !== 'shot') ? f.moves[0].n : '칼', t: 'atk', m: 1 };
    var raw = Math.max(1, Math.round(f.atk * (mv.m || 1) * (0.9 + Math.random() * .2) - pDef() * .55));
    var target = kind === 'hero' ? { kind: 'player' } : { kind: 'ally', a: b.allies[idx] };
    var dmg = raw;
    try { if (TAC.foeHit) dmg = TAC.foeHit(f, mv, dmg, target); } catch (e) { }
    if (window.V58B && V58B.enemyHit) {
      var hr = V58B.enemyHit(f, mv, dmg, target);
      if (hr && hr.miss) { pushLog('『' + f.name + '』' + (hr.line || '의 붙잡는 칼을 비켜 냈다'), 'sys'); return 1; }
      if (hr && hr.dmg != null) dmg = hr.dmg;
    }
    if (kind === 'hero') {
      if (b.guard) dmg = Math.round(dmg * .45);
      if (b.shield > 0) dmg = Math.round(dmg * .6);
      var take = (typeof armorTake === 'function') ? armorTake(dmg, 0) : { ab: 0 };
      dmg = Math.max(0, dmg - (take.ab || 0));
      G.hp = Math.max(0, G.hp - dmg);
      pushLog('『' + f.name + '』' + (window.jp ? jp(f.name, '이') : '이') + ' 등을 노리고 베었다 · ' + dmg + ' 피해', 'foe');
      if (G.hp <= 0) {
        var stood = 0; try { stood = window.V58B && V58B.lastStand ? V58B.lastStand() : 0; } catch (e) { }
        if (!stood) { try { loseBattle(); } catch (e) { } return 0; }
      }
    } else {
      var a = b.allies[idx]; var ad = Math.max(1, Math.round(dmg * (a.def ? .6 : .8)));
      a.hp = Math.max(0, a.hp - ad);
      pushLog('『' + f.name + '』' + (window.jp ? jp(f.name, '이') : '이') + ' 지나가는 ' + josa(a.name, '을') + ' 베었다 · ' + ad + ' 피해', 'foe');
      if (a.hp <= 0) { try { if (window.V59B && V59B.allyLastStand) V59B.allyLastStand(a); } catch (e) { } }
      if (a.hp <= 0) { pushLog(josa(a.name, '이') + ' 쓰러졌다', 'sys'); return 0; }
    }
    return 1;
  }
  /* 내가(동료가) 걷기 전에 부른다 — 붙은 적 곁을 떠나면 한 번 맞고, 살아야 걷는다 */
  F.zocGuardMove = function (b, path, kind, idx) {
    if (!b || !b.tac || !path || !path.length) return true;
    var mov = kind === 'hero' ? b.tac.hero : b.tac.allies[idx];
    if (!mov) return true;
    var guards = [];
    (b.foes || []).forEach(function (f, i) {
      if (f.hp > 0 && b.tac.foes[i] && adj(mov, b.tac.foes[i])) guards.push(i);
    });
    if (!guards.length) return true;
    var first = path[0];
    var leaving = guards.filter(function (i) { return !adj(first, b.tac.foes[i]); });
    if (!leaving.length) return true;
    pushLog('붙잡힌 틈을 뚫고 빠져나간다', 'sys');
    for (var k = 0; k < leaving.length; k++) {
      if (!foeStrikeOnMover(b, leaving[k], kind, idx)) return false;
    }
    return true;
  };
  /* 적이 내 곁을 빠져나가면 내가 한 번 벤다 */
  F.foeOpportunity = function (b, fo, fi, path) {
    if (!b || !b.tac || !f0ok(b, fi) || !fo || !path || !path.length) return true;
    var hero = b.tac.hero;
    if (!adj(fo, hero) || adj(path[0], hero)) return true;
    var f = b.foes[fi]; if (!f || f.hp <= 0) return true;
    var keep = b.target || 0; b.target = fi;
    var r = playerDmg(), d = Math.max(1, Math.round((r.d || 4) * .7));
    try { hurtFoe(d); } catch (e) { }
    b.target = keep;
    pushLog('『' + f.name + '』' + (window.jp ? jp(f.name, '이') : '이') + ' 등을 보이며 빠져나가다 베였다 · ' + d + ' 피해', 'me');
    return f.hp > 0;
  };
  function f0ok(b, i) { return !!(b.foes && b.foes[i]); }

  /* ══ 5. 수정·덧붙임 훅 ═══════════════════════════════ */
  /* 거미줄처럼 번지던 붉은 예고선은 그리지 않는다. 노린 적은 위 띠와 고리로만 알린다. */
  try {
    if (window.V44) {
      var _di = V44.drawIntent;
      V44.drawIntent = function (c, b, fw, fh) {
        if (!b || !b.tac || b.done || !window.V44 || !V44.intentOf) return 0;
        var n = 0;
        (b.foes || []).forEach(function (f) { if (f.hp > 0 && V44.intentOf(f, b)) n++; });
        try { V44._drawn = n; } catch (e) { }
        return n;
      };
    }
  } catch (e) { }

  /* 적을 누르면 그 적에게 카메라가 가고 위 띠에 자세히 뜬다 */
  try {
    if (window.ACT && ACT.btlTarget) {
      var _bt = ACT.btlTarget;
      ACT.btlTarget = function (i) {
        var r = _bt.apply(this, arguments);
        var b = B();
        if (b && b.foes && b.foes[i] && b.foes[i].hp > 0) F.focusEnemy(b, b.foes[i]);
        try { render(); } catch (e) { }
        return r;
      };
      ACT.btlTarget.__v59f = 1;
    }
  } catch (e) { }

  /* 내가 때리려 할 때 그 적 쪽으로 시야를 옮긴다 */
  try {
    if (window.ACT && ACT.bAttack && !ACT.bAttack.__v59f) {
      var _ba = ACT.bAttack;
      ACT.bAttack = function () {
        var b = B();
        if (b && b.foes && b.foes[b.target || 0] && b.foes[b.target || 0].hp > 0) F.focusEnemy(b, b.foes[b.target || 0]);
        return _ba.apply(this, arguments);
      };
      ACT.bAttack.__v59f = 1;
    }
  } catch (e) { }

  /* 새 수가 돌아오면 내 자리로 시야를 돌린다 */
  try {
    if (window.endRound && !window.endRound.__v59f) {
      var _er = window.endRound;
      window.endRound = function () {
        var r = _er.apply(this, arguments);
        var b = B(); if (b && b.tac && !b.done) { F.framePlayer(b); }
        return r;
      };
      window.endRound.__v59f = 1;
    }
  } catch (e) { }

  /* 높낮이 사격 보정: 내가 높은 자리면 명중 +5, 낮으면 -4 (적 사격도 반대로) */
  try {
    if (window.V58B && V58B.accOf && !V58B.accOf.__v59h) {
      var _acc = V58B.accOf;
      V58B.accOf = function (b, i) {
        var o = _acc.apply(this, arguments);
        try {
          var f = b && b.foes && b.foes[i]; var fo = b && b.tac && b.tac.foes[i];
          if (o && f && fo && window.V57 && V57.isShot && V57.isShot(b)) {
            var el = F.elev(b.tac.hero, fo);
            if (el > 0) { o.acc += 5; if (o.parts) o.parts['높은 자리'] = (o.parts['높은 자리'] || 0) + 5; }
            else if (el < 0) { o.acc -= 4; if (o.parts) o.parts['낮은 자리'] = (o.parts['낮은 자리'] || 0) - 4; }
          }
        } catch (e) { }
        return o;
      };
      V58B.accOf.__v59h = 1;
    }
  } catch (e) { }
  try {
    if (window.V58B && V58B.enemyHit && !V58B.enemyHit.__v59h) {
      var _eh = V58B.enemyHit;
      V58B.enemyHit = function (f, mv, dmg, target) {
        var out = _eh.apply(this, arguments);
        try {
          var b = B();
          if (out && b && b.tac && target && target.kind === 'player' && F.isFoeShot(f, mv)) {
            var i = (b.foes || []).indexOf(f), fo = b.tac.foes[i];
            var el = fo ? F.elev(fo, b.tac.hero) : 0;
            if (el > 0) { /* 적이 높은 자리 — 조금 더 맞는다 */ if (!out.miss) out.dmg = Math.round(out.dmg * 1.06); }
            else if (el < 0 && !out.miss) out.dmg = Math.round(out.dmg * .95);
          }
        } catch (e) { }
        return out;
      };
      V58B.enemyHit.__v59h = 1;
    }
  } catch (e) { }

  bindDrag();
  try { setInterval(function () { try { paintInfo(); } catch (e) { } }, 700); } catch (e) { }
  window.V59F.ready = 1;
})();
