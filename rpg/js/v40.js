/* ── v40: 넓아진 전장(11×7) · 자동 전투 · 전투 화면 보기 · 대표 종족 ─────────
   1) 전장을 11×7로 넓혔다(btl31). 그에 맞춰 공성 성문 자리·세울 자리를 다시 잡는다.
   2) 전장에 「자동 전투」 켜기/끄기를 두고, 켜면 내 차례마다 스스로 표적을 골라
      다가가고 때린다. 다시 누르면 곧바로 수동으로 돌아온다.
   3) 설정에 「전투 화면 보기」를 둔다. 꺼 두면 전장을 띄우지 않고
      안에서 싸움을 계산해 결과(승패·전리품·경험·체력)만 창으로 보여 준다.
   4) 새로하기에서 고르는 종족을 개성 뚜렷한 대표 종족만 남긴다.
      (저장에 남은 옛 종족 id는 그대로 읽힌다 — 정의는 지우지 않는다) */
(function () {
  'use strict';
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(n) { return Math.round(n || 0).toLocaleString('ko-KR'); }
  var V40 = window.V40 = window.V40 || {};
  function BT() { return window.UI && UI.battle; }

  /* ══ 1. 공성전 성문 자리를 넓은 전장 가운데로 ═════════════════ */
  try {
    if (window.V37 && V37.applySiege && !V37.applySiege.__v40) {
      var _ap = V37.applySiege;
      V37.applySiege = function () {
        var ctx = V37.ctx, B = window.UI && UI.battle;
        if (ctx && !ctx.applied && ctx.gate && ctx.gate.x === 4) ctx.gate.x = 5;
        var r = _ap.apply(this, arguments);
        try {
          var sg = B && B.v37siege;
          if (sg && sg.wallRow > 0 && B.tac && B.tac.hero && B.tac.hero.y >= sg.wallRow) {
            /* 넓은 전장에서 성문 앞에 선 자리를 다시 잡는다 */
            B.tac.hero.y = Math.min((B.tac.h || 7) - 1, sg.wallRow + 2);
            B.tac.hero.x = Math.max(0, Math.min((B.tac.w || 11) - 1, sg.gate.x));
          }
        } catch (e) { }
        return r;
      };
      V37.applySiege.__v40 = 1;
    }
  } catch (e) { }

  /* ══ 2. 자동 전투 ════════════════════════════════════════════ */
  V40.auto = 0;
  V40.autoLog = [];
  function retry(ms) {
    try { clearTimeout(V40._t); } catch (e) { }
    V40._t = setTimeout(function () { try { autoStep(); } catch (e) { V40._err = String(e && e.message || e); } }, ms || 620);
  }
  function heroSpot(B) { return B && B.tac ? B.tac.hero : null; }
  function liveFoes(B) {
    var out = [];
    (B.foes || []).forEach(function (f, i) {
      var fo = B.tac && B.tac.foes ? B.tac.foes[i] : null;
      if (f && f.hp > 0 && fo) out.push({ i: i, f: f, fo: fo });
    });
    return out;
  }
  function pickTarget(B) {
    var h = heroSpot(B), list = liveFoes(B);
    if (!h || !list.length) return null;
    /* v42: 아무데나 가장 가까운 적이 아니라 · 이번 수에 닿는 적 · 약한 적 ·
       사기가 무너진(달아나는) 적 순으로 노린다 */
    var R = 1;
    try { R = window.TAC && TAC.heroRange ? TAC.heroRange() : 1; } catch (e) { R = 1; }
    list.forEach(function (o) {
      var d = Math.abs(o.fo.x - h.x) + Math.abs(o.fo.y - h.y);
      o.sc = 0;
      if (d <= Math.max(1, R)) o.sc += 60;                       /* 이번 수에 칠 수 있는 적 */
      o.sc -= (o.f.hp / Math.max(1, o.f.maxHp)) * 24;            /* 약한 것부터 */
      if (o.f.panic) o.sc += 18;                                 /* 달아나기 전에 마무리 */
      if ((o.f.hp || 0) <= 0) o.sc -= 999;
      o.d = d;
    });
    list.sort(function (a, b) {
      if (a.sc !== b.sc) return b.sc - a.sc;
      return a.d - b.d || (a.f.hp || 0) - (b.f.hp || 0);
    });
    return list[0];
  }
  /* v42: 자동 전투가 스스로 하는 판단 — 물약·비술·옆·뒤 잡기까지 */
  V40.autoStats = V40.autoStats || { potions: 0, cures: 0, spells: 0, flanks: 0, attacks: 0, moves: 0 };
  function bagEdibles() {
    var out = [];
    try {
      bagList(function (it) { return it.heal || it.mana || it.cure; }).forEach(function (x) { out.push(x); });
    } catch (e) { }
    return out;
  }
  function autoHeal(B) {
    var mx = hpMax(), hp = G.hp;
    var st = B && B.status;
    var bad = st && (st.poison || st.burn);
    if (hp > mx * 0.45 && !bad) return false;
    var list = bagEdibles();
    if (!list.length) return false;
    var miss = mx - hp;
    var it = null;
    /* 모자란 만큼을 채우는 것 중 가장 작은 약 — 큰 약은 아낀다 */
    list.sort(function (a, b) { return (a.it.heal || 0) - (b.it.heal || 0); });
    for (var i = 0; i < list.length; i++) {
      var x = list[i].it;
      if (bad && x.cure) { it = list[i]; break; }
      if (!it && x.heal && x.heal >= miss * 0.6) it = list[i];
      if (!it && !bad && x.heal) it = list[i];
    }
    if (!it && bad) {
      for (var j = 0; j < list.length; j++) if (list[j].it.cure) { it = list[j]; break; }
    }
    if (!it) return false;
    try { pushLog('손이 떨린다 · ' + it.it.name + '을(를) 꺼낸다', 'sys'); } catch (e) { }
    if (it.it.cure && !(it.it.heal > 0)) V40.autoStats.cures++; else V40.autoStats.potions++;
    try { ACT.bUseItem(it.id); } catch (e) { }
    return true;
  }
  function autoSpell(B) {
    if (!window.castSpell || !window.knownSpells) return false;
    var list = knownSpells().filter(function (s) {
      return s.kind === 'attack' && G.mp >= s.mp + 6;            /* 마력은 조금 남겨 둔다 */
    });
    if (!list.length) return false;
    var t = B.target != null ? (B.foes || [])[B.target] : null;
    var strong = t && t.maxHp >= 55;
    var many = liveFoes(B).length > 1;
    /* 여유가 될 때, 적이 강하거나 여럿일 때 마법을 쓴다 */
    if (!(strong || many || G.mp >= mpMax() * 0.7)) return false;
    list.sort(function (a, b) { return (b.power || 0) - (a.power || 0); });
    V40.autoStats.spells++;
    try { ACT.castInBattle(list[0].id); } catch (e) { }
    return true;
  }
  /* 한 수: 표적을 고르고, 닿으면 치고, 닿지 않으면 가까이 간다 */
  function tr(x) { try { (V40.trace = V40.trace || []).push(x); if (V40.trace.length > 40) V40.trace.shift(); } catch (e) { } }
  function autoStep() {
    var B = BT();
    if (!V40.auto) { tr('off'); return; }
    if (!B || B.done || !B.tac) { V40.stopAuto(); return; }
    if (B._pendingEnemy || B._pendingFoe || B._tacWalk || B._tacAnim) { retry(500); return; }
    if (B.waiting) {
      /* v57: 자동 전투가 동료 차례에서 멈춰 서 있던 것을 고친다 —
         동료가 있으면 그 동료를 움직이고, 없으면 한 수를 넘긴다. */
      var ai = -1;
      (B.allies || []).forEach(function (a, i) {
        if (ai >= 0) return;
        if (a.hp <= 0 || a.acted || a.kind === 'guest' || a.retreated) return;
        ai = i;
      });
      if (ai >= 0) { try { ACT.allyAct(ai); } catch (e) { tr('allyErr ' + e); } }
      else { try { ACT.btlWait(); } catch (e) { } }
      retry(900);
      return;
    }
    var t = pickTarget(B);
    if (!t) { retry(700); return; }
    B.target = t.i;
    /* 전투 전 배치: 넓은 전장 왼쪽 네 줄에서 적과 가장 가까운 자리에 선 뒤 시작한다 */
    if (!B.deployed) {
      var h0 = heroSpot(B);
      var cell = null, cd = 999;
      for (var yy = 0; yy < (B.tac.h || 7); yy++) {
        for (var xx = 0; xx < 5; xx++) {
          if (!(window.TAC && TAC.pass ? TAC.pass(xx, yy) : true)) continue;
          var dd2 = Math.abs(xx - t.fo.x) + Math.abs(yy - t.fo.y);
          if (dd2 < cd) { cd = dd2; cell = { x: xx, y: yy }; }
        }
      }
      tr('deploy cell=' + (cell ? cell.x + ',' + cell.y : '-') + ' hero=' + (h0 ? h0.x + ',' + h0.y : '-'));
      V40._depMoves = V40._depMoves || 0;
      if (V40._depMoves < 1 && cell && (!h0 || cell.x !== h0.x || cell.y !== h0.y)) {
        V40._depMoves++;
        try { ACT.tacMove(cell.x, cell.y); } catch (e) { tr('mvErr ' + e); }
        retry(600);
        return;
      }
      try { ACT.btlStart && ACT.btlStart(); tr('started'); } catch (e) { tr('startErr ' + e); }
      V40._depMoves = 0;
      retry(500);
      return;
    }
    var h = heroSpot(B);
    var d = Math.abs(t.fo.x - h.x) + Math.abs(t.fo.y - h.y);
    var R = 1;
    try { R = window.TAC && TAC.heroRange ? TAC.heroRange() : 1; } catch (e) { R = 1; }
    tr('act d=' + d + ' R=' + R + ' mv=' + (B.tac.mv || 0));
    /* 몸이 흔들리면 먼저 약을 고른다 */
    if (autoHeal(B)) { retry(950); return; }
    if (d <= Math.max(1, R)) {
      /* 쥐었으면 좋은 자리: 닿는다면 마법 여유를 먼저 본다 */
      if (autoSpell(B)) { retry(950); return; }
      var fl = null;
      try { fl = window.TAC && TAC.flank ? TAC.flank() : null; } catch (e) { fl = null; }
      var alreadyBack = fl && fl.back, alreadySide = fl && fl.side;
      /* 옆·등 뒤가 비었고 이번 수에 걸을 수 있으면 비술보다 자리를 본다 */
      if (!alreadyBack && !alreadySide && (B.tac.mv || 0) < 1) {
        var better = autoFlankSpot(B, t);
        if (better) {
          V40.autoStats.flanks++;
          try { ACT.tacMove(better.x, better.y); } catch (e) { tr('flErr ' + e); }
          retry(700);
          return;
        }
      }
      V40.autoStats.attacks++;
      try { ACT.bAttack(); } catch (e) { tr('atkErr ' + e); }
      retry(900);
      return;
    }
    /* 닿지 않는다: 갈 수 있는 칸 가운데 가장 좋은 자리로 —
       가까움 + 엄폐물 + 불 곁 피하기까지 본다 */
    if ((B.tac.mv || 0) >= 1) {
      /* v57: 이번 수에 더 걸을 수 없는데 닿는 적도 없으면 한 수를 넘긴다.
         예전에는 여기서 되풀이만 해 자동 전투가 그 자리에 멈춰 섰다. */
      try { ACT.btlWait(); } catch (e) { tr('waitErr ' + e); }
      retry(900);
      return;
    }
    var best = null, bestScore = -1e9, reach = null;
    try { reach = window.TAC && TAC.reach ? TAC.reach() : null; } catch (e) { reach = null; }
    if (reach) {
      Object.keys(reach).forEach(function (k) {
        if (!reach[k]) return;
        var p = k.split(','), x = +p[0], y = +p[1];
        if (x === h.x && y === h.y) return;
        var dd = Math.abs(x - t.fo.x) + Math.abs(y - t.fo.y);
        var s = -dd * 10;
        try {
          if (window.TAC && TAC.ter) {
            var t1 = TAC.ter(x, y);
            if (t1 && t1.cover) s += 5;                            /* 몸을 가릴 곁 */
            if (t1 && t1.burn) s -= 40;                            /* 모닥불 곁은 피한다 */
          }
        } catch (e) { }
        if (s > bestScore) { bestScore = s; best = { x: x, y: y }; }
      });
    }
    tr('move best=' + (best ? best.x + ',' + best.y : '-'));
    if (best) {
      V40.autoStats.moves++;
      try { ACT.tacMove(best.x, best.y); } catch (e) { tr('mv2Err ' + e); }
      retry(700);
      return;
    }
    retry(700);
  }
  /* 옆 · 되면 등 뒤로 붙을 칸 (걸어 갈 수 있는 곳 가운데) */
  function autoFlankSpot(B, t) {
    var fo = t.fo, h = B.tac.hero;
    var spots = [
      { x: fo.x - (fo.face || -1), y: fo.y },                    /* 등 뒤 */
      { x: fo.x, y: fo.y + 1 }, { x: fo.x, y: fo.y - 1 }         /* 옆 둘 */
    ];
    var reach = null;
    try { reach = window.TAC && TAC.reach ? TAC.reach() : null; } catch (e) { reach = null; }
    if (!reach) return null;
    for (var i = 0; i < spots.length; i++) {
      var s = spots[i];
      var k = s.x + ',' + s.y;
      var gw = (B.tac && B.tac.w) ? B.tac.w - 1 : 14, gh = (B.tac && B.tac.h) ? B.tac.h - 1 : 8;
      if (s.x < 0 || s.y < 0 || s.x > gw || s.y > gh) continue;
      if (!reach[k]) continue;
      try { if (window.TAC && TAC.pass && !TAC.pass(s.x, s.y)) continue; } catch (e) { }
      return s;
    }
    return null;
  }
  V40.toggleAuto = function () {
    var B = BT();
    if (!B || B.done) { try { toast('지금은 싸우는 중이 아니다'); } catch (e) { } return; }
    V40.auto = V40.auto ? 0 : 1;
    try { if (window.sfx) sfx('ui'); } catch (e) { }
    try { toast(V40.auto ? '자동 전투를 켰다 · 내 차례를 스스로 싸운다' : '자동 전투를 껐다 · 다시 내가 조작한다'); } catch (e) { }
    if (V40.auto) retry(380);
    else { try { clearTimeout(V40._t); } catch (e) { } }
    try { render(); } catch (e) { }
  };
  V40.stopAuto = function () {
    V40.auto = 0;
    try { clearTimeout(V40._t); } catch (e) { }
  };
  /* 전장 화면: 격자 위에 자동 전투 줄 */
  function autoBar(sc) {
    var B = BT();
    var old = sc.querySelector('.v40autobar');
    if (!B || B.done) { if (old && old.parentNode) old.parentNode.removeChild(old); return; }
    var host = sc.querySelector('.btl2 .btlpanel') || sc.querySelector('.btlpanel');
    if (!host) return;
    var hg = host.querySelector('.hgrid');
    if (!old) {
      old = document.createElement('div');
      old.className = 'v40autobar';
      if (hg && hg.parentNode === host) host.insertBefore(old, hg);
      else host.appendChild(old);
    }
    old.innerHTML = '<button class="v40auto' + (V40.auto ? ' on' : '') + '" onclick="V40.toggleAuto()">' +
      '<i>' + (V40.auto ? '■' : '▶') + '</i><b>자동 전투 ' + (V40.auto ? '켜짐' : '꺼짐') + '</b>' +
      '<s>' + (V40.auto ? '누르면 내가 다시 조작한다' : '누르면 내 차례를 스스로 싸운다') + '</s></button>';
  }
  try {
    if (window.VIEWS && VIEWS.battle && !VIEWS.battle.__v40auto) {
      var _vb = VIEWS.battle;
      VIEWS.battle = function (sc) {
        var r = _vb.apply(this, arguments);
        try { autoBar(sc); } catch (e) { window.__v40ui = String(e && e.message || e); }
        return r;
      };
      VIEWS.battle.__v40auto = 1;
    }
  } catch (e) { }
  /* 전투가 끝나면 자동도 멈춘다 */
  try {
    if (window.ACT && ACT.bEnd && !ACT.bEnd.__v40auto) {
      var _be = ACT.bEnd;
      ACT.bEnd = function () {
        V40.stopAuto();
        var r = _be.apply(this, arguments);
        /* 싸움이 끝나면 다음 싸움에 묻어 가지 않게 표를 지운다 */
        try {
          if (window.UI) UI.v39deck = null;
          if (window.V37) V37.ctx = null;
        } catch (e) { }
        return r;
      };
      ACT.bEnd.__v40auto = 1;
    }
  } catch (e) { }
  V40.autoFacts = function () {
    var B = BT();
    return {
      on: !!V40.auto, bar: !!document.querySelector('.v40autobar'),
      label: (function () { var e = document.querySelector('.v40autobar .v40auto'); return e ? e.textContent : ''; })(),
      round: B ? B.round : 0, alive: B ? (B.foes || []).filter(function (f) { return f.hp > 0; }).length : 0,
      stats: V40.autoStats
    };
  };

  /* ══ 3. 전투 화면 보기 (결과만 바로) ═════════════════════════ */
  function viewOn() {
    try { return !(window.G && G.settings && G.settings.btlView === 0); } catch (e) { return true; }
  }
  V40.viewOn = viewOn;
  ACT.v40SetView = function (on) {
    if (!window.G) return;
    if (!G.settings) G.settings = {};
    G.settings.btlView = on ? 1 : 0;
    try { toast(on ? '전투 화면 보기 · 켜짐 (전장이 열린다)' : '전투 화면 보기 · 꺼짐 (결과만 바로 본다)'); } catch (e) { }
    try { autoSave(); } catch (e) { }
    try { render(); } catch (e) { }
  };
  /* 전장을 띄워야 하는 싸움인가 (공성 직접 지휘·갑판 백병전은 늘 전장에서) */
  function needField(opt) {
    if (window.UI && UI.v36sortie) return true;
    if (window.UI && UI.v39deck) return true;
    if (opt && (opt.boss || opt.tower || opt.floor)) return true;
    return false;
  }
  /* 안에서 싸움을 계산한다: 진짜 함수(playerDmg·hurtFoe)로 주고받아
     보상·부상·기록이 평소 전투와 같게 남는다. */
  function fightOut(B) {
    var rounds = 0;
    try {
      /* 방어구가 먼저 맞아 준다 (평소 전투와 같은 셈) */
      try {
        var e0 = window.eff ? eff() : { def: 4 };
        B.armorMax = Math.max(6, Math.round((e0.def || 0) * 2 + 4));
        B.armor = B.armorMax;
      } catch (e) { B.armor = 6; }
      while (rounds++ < 40) {
        if (!B.foes || !B.foes.some(function (f) { return f.hp > 0; })) break;
        if (G.hp <= 0) break;
        /* 내 한 수 */
        var alive = liveFoes(B);
        if (!alive.length) break;
        B.target = alive[0].i;
        try {
          var r = window.playerDmg ? playerDmg() : { d: Math.max(1, Math.round((window.eff ? eff().atk : 10) * .8)) };
          if (window.hurtFoe) hurtFoe(Math.max(1, r.d));
        } catch (e) { }
        if (!B.foes.some(function (f) { return f.hp > 0; })) break;
        /* 적의 한 수 — 첫 수는 서로 다가오느라 치지 못한다.
           방어구가 먼저 받아 내고 남은 것이 몸에 닿는다. */
        if (rounds <= 1) { B.round = (B.round || 1) + 1; continue; }
        var inc = 0;
        liveFoes(B).forEach(function (o) {
          inc += Math.max(1, Math.round((o.f.atk || 5) * (0.9 + Math.random() * .2) - (window.pDef ? pDef() : 4) * .55));
        });
        if (inc > 0) {
          var ab = Math.min(B.armor || 0, inc);
          B.armor = Math.max(0, (B.armor || 0) - ab);
          inc -= ab;
        }
        if (inc > 0) G.hp = Math.max(0, G.hp - inc);
        B.round = (B.round || 1) + 1;
      }
    } catch (e) { window.__v40fight = String(e && e.message || e); }
  }
  V40.quickBattle = function (monId, opt) {
    opt = opt || {};
    var before = { hp: (window.G ? G.hp : 0), gold: (window.G ? G.gold : 0) };
    var back = opt.back || (window.G && G.place) || 'region';
    var goSaved = window.go;
    var base = V40.baseStart || window.startBattle;
    try {
      window.go = function () { return null; };          /* 전장 화면으로 넘어가지 않는다 */
      base(monId, opt);
    } catch (e) { window.__v40sb = String(e && e.message || e); }
    finally { window.go = goSaved; }
    var B = BT();
    if (!B) { try { toast('싸움을 열지 못했다'); } catch (e) { } return; }
    /* 공성 직접 지휘·갑판 백병전은 결산하지 않고 전장을 연다 */
    var special = false;
    try {
      if (B.v39deck) special = true;
      if (window.V37 && V37.ctx && !V37.ctx.applied) special = true;
      if (opt.boss || opt.tower || opt.floor) special = true;
    } catch (e) { }
    if (special) {
      try { go(goSaved ? 'battle' : 'battle'); } catch (e) { }
      try { if (window.autoSave) autoSave(); } catch (e) { }
      try { toast('이 싸움은 전장에서 직접 지휘한다'); } catch (e) { }
      return;
    }
    /* 전장을 띄우지 않았으므로 격자를 여기서 세운다 (자리만 있으면 된다) */
    try {
      if (!B.tac) {
        var W = 11, H = 7, tac = { w: W, h: H, ter: [], hero: { x: 1, y: 3, face: 1 }, allies: [], foes: [], mv: 0, moved0: 0, seen: {} };
        for (var y = 0; y < H; y++) { tac.ter[y] = []; for (var x = 0; x < W; x++) tac.ter[y][x] = 'plain'; }
        (B.foes || []).forEach(function (f, i) {
          tac.foes.push({ x: Math.min(W - 2, 8 + (i % 2)), y: i % H, face: -1 });
        });
        (B.allies || []).forEach(function (a, i) {
          tac.allies.push({ x: 0, y: Math.min(H - 1, 1 + i), face: 1 });
        });
        B.tac = tac;
      }
    } catch (e) { }
    fightOut(B);
    var won = !(B.foes || []).some(function (f) { return f.hp > 0; });
    try { if (won) window.winBattle(); else window.loseBattle(); } catch (e) { window.__v40end = String(e && e.message || e); }
    var rw = B.reward || { exp: 0, gold: 0, items: [] };
    var bags = {};
    (rw.items || []).forEach(function (it) { bags[it[0]] = (bags[it[0]] || 0) + (it[1] || 1); });
    var names = Object.keys(bags).map(function (k) { var it = window.ITEMS && ITEMS[k]; return (it ? it.name : k) + ' ×' + bags[k]; });
    var hpNow = window.G ? G.hp : 0;
    var lines = [];
    lines.push('<div class="v40rb ' + (won ? 'win' : 'lose') + '">' + (won ? '이겼다' : '쓰러졌다') + '</div>');
    lines.push('<div class="small">' + (won ? '적 ' + (B.foes || []).length + '을 쓰러뜨렸다' : '적에게 밀려 물러났다') + ' · ' + Math.max(1, (B.round || 1) - 1) + '번의 주고받음</div>');
    if (won) {
      lines.push('<div class="v40rrow"><span>경험</span><b>+' + num(rw.exp) + '</b></div>');
      lines.push('<div class="v40rrow"><span>금화</span><b>+' + num(rw.gold) + '</b></div>');
      if (names.length) lines.push('<div class="v40rrow"><span>전리품</span><b>' + es(names.join(', ')) + '</b></div>');
    } else if (B.penalty) {
      lines.push('<div class="v40rrow"><span>잃은 금화</span><b>' + num(B.penalty.gold) + '</b></div>');
      if ((B.penalty.items || []).length) lines.push('<div class="v40rrow"><span>떨어뜨린 짐</span><b>' + es(B.penalty.items.join(', ')) + '</b></div>');
    }
    lines.push('<div class="v40rrow"><span>체력</span><b>' + num(before.hp) + ' → ' + num(hpNow) + '</b></div>');
    try {
      var inj = (window.V34 && V34.injFacts) ? V34.injFacts() : null;
      if (inj && inj.list && inj.list.length) lines.push('<div class="v40rrow"><span>부상</span><b>' + es(inj.list.map(function (x) { return x.n || x.name || ''; }).join(', ')) + '</b></div>');
    } catch (e) { }
    UI.battle = null;
    try { V40.stopAuto(); } catch (e) { }
    try {
      modal('<h3>싸움 결과</h3>' + lines.join('') +
        '<div class="small mt6">설정의 「전투 화면 보기」가 꺼져 있어 전장을 열지 않고 결과만 보여 주었다.</div>' +
        '<button class="btn gold wide mt10" onclick="closeModal();go(\'' + es(back) + '\')">계속한다</button>');
    } catch (e) {
      try { render(); go(back); } catch (e2) { }
    }
  };
  try {
    var _sb = window.startBattle;
    V40.baseStart = _sb;
    if (_sb && !_sb.__v40) {
      window.startBattle = function (monId, opt) {
        try {
          if (!viewOn()) { V40.quickBattle(monId, opt || {}); return; }
        } catch (e) { }
        V40.stopAuto();
        return _sb.apply(this, arguments);
      };
      window.startBattle.__v40 = 1;
    }
  } catch (e) { }

  /* 설정 화면: 전투 화면 보기 */
  try {
    if (window.VIEWS && VIEWS.settings && !VIEWS.settings.__v40) {
      var _set = VIEWS.settings;
      VIEWS.settings = function (sc) {
        var r = _set.apply(this, arguments);
        try {
          var pad = sc.querySelector('.pad') || sc;
          var d = document.createElement('div');
          d.className = 'card v40setcard';
          d.innerHTML = '<h3>전투 화면 보기</h3>' +
            '<div class="grid2">' +
            '<button class="btn ' + (viewOn() ? 'gold' : '') + '" onclick="ACT.v40SetView(1)">켜짐</button>' +
            '<button class="btn ' + (!viewOn() ? 'gold' : '') + '" onclick="ACT.v40SetView(0)">꺼짐</button>' +
            '</div><div class="small mt4">' + (viewOn()
              ? '켜짐 · 싸우면 전장이 열린다. 격자 위에서 내가 걸어가고 때린다.'
              : '꺼짐 · 전장을 열지 않고 결과(승패·전리품·경험·체력)만 바로 보여 준다.') +
            '</div><div class="small">공성전 직접 지휘와 갑판 백병전은 꺼 두어도 전장이 열린다.</div>';
          var first = pad.querySelector('.card');
          if (first && first.parentNode === pad) pad.insertBefore(d, first);
          else pad.appendChild(d);
        } catch (e) { }
        return r;
      };
      VIEWS.settings.__v40 = 1;
    }
  } catch (e) { }

  /* ══ 4. 대표 종족만 남긴다 ═══════════════════════════════════ */
  var KEEP = {
    human: ['human'],
    elf: ['forestelf', 'moonelf'],
    dwarf: ['hilldwarf', 'firedwarf'],
    beastkin: ['beastwolf', 'beastbear', 'beastfox'],
    dragonkin: ['dragonred', 'dragonblue'],
    merfolk: ['merfolk'],
    automaton: ['automaton'],
    demonkin: ['demonkin']
  };
  var KEEP_MON = ['goblin2', 'orc_boy', 'skel2', 'slime', 'wyvern'];
  var KEEP_BEAST = ['wolf', 'bear2', 'boar2', 'falcon2'];
  try {
    (window.RACE_CAT || []).forEach(function (c) {
      if (KEEP[c.id]) {
        c.races = c.races.filter(function (r) { return KEEP[c.id].indexOf(r) >= 0; });
        if (!c.races.length) c.races = KEEP[c.id].slice(0, 1);
        c.racesAll = KEEP[c.id];
      }
    });
    if (window.SF_PICK) {
      SF_PICK.monster = KEEP_MON.slice();
      SF_PICK.beast = KEEP_BEAST.slice();
    }
  } catch (e) { }
  V40.racesFacts = function () {
    var out = [];
    (window.RACE_CAT || []).forEach(function (c) { out.push({ id: c.id, n: c.name, races: (c.races || []).length, list: c.races }); });
    return { cats: out, monster: (window.SF_PICK || {}).monster || [], beast: (window.SF_PICK || {}).beast || [] };
  };

  /* ══ 5. 마물·오크 부락 화면 다듬기 ═══════════════════════════
     부락의 화면은 사람 마을과 달리 어둡고 뼈·가죽의 결이다. 작은 지도와
     화면 빛도 그 결에 맞춰, 사람 마을의 밝은 지도가 섞여 보이지 않게 한다. */
  var DARKTOWN = { monstertown: 1, orccamp: 1 };
  function townSkin() {
    try {
      var on = UI.view === 'region' && window.tmIsTown && tmIsTown(G.place);
      var wrap = document.querySelector('.isowrap');
      if (!wrap) return;
      var dark = !!(on && DARKTOWN[G.place]);
      if (dark) wrap.classList.add('v40darktown');
      else wrap.classList.remove('v40darktown');
    } catch (e) { }
  }
  try {
    if (window.render && !window.render.__v40town) {
      var _r = window.render;
      window.render = function () {
        var r = _r.apply(this, arguments);
        try { townSkin(); } catch (e) { }
        return r;
      };
      window.render.__v40town = 1;
    }
  } catch (e) { }
  V40.townSkin = townSkin;
  V40.townFacts = function () {
    var wrap = document.querySelector('.isowrap');
    return {
      place: (window.G && G.place) || '', dark: !!(wrap && wrap.classList.contains('v40darktown')),
      mini: !!document.querySelector('.isomini'), wrap: !!wrap
    };
  };
  window.V40 = V40;
})();
