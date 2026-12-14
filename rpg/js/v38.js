/* ── v38: 공성전 깊이 — 충차 · 화공 · 성벽 오르기 · 문이 열린 뒤 방어진 ─────
   v37은 성문 하나를 맨손으로 두드리는 것만 할 수 있었다. v38은 《삼국지》의
   공성 결을 더 붙인다.
   · 충차: 성문 앞에서 끌어다 세우면 다음 수부터 성문을 크게 흔든다.
     오래 밀면 충차가 부서진다.
   · 화공: 기름·재의 가루를 붙여 성문에 불을 지른다. 세 수 동안 타들어 간다.
   · 성벽 오르기: 성문을 돌아 성벽을 타고 성 안으로 넘어간다(떨어질 수 있다).
   · 성문이 부서지면 수비대가 성문 안쪽으로 모여 방패벽을 세우고
     수비대의 방어가 실제로 올라간다. */
(function () {
  'use strict';
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var V38 = window.V38 = window.V38 || {};
  function B() { return window.UI && UI.battle; }
  function SG() { var b = B(); return b && b.v37siege; }
  function isWallT(t) { return t === 'wall' || t === 'gate'; }
  function k(x, y) { return x + ',' + y; }

  /* ── 성문을 부수는 한 곳: v37Gate도 이 문을 지난다 ── */
  function breach(sg, b, why) {
    if (!sg || sg.broken) return;
    sg.broken = 1;
    sg.gateHp = 0;
    var t = b.tac;
    if (t && t.ter && t.ter[sg.gate.y]) t.ter[sg.gate.y][sg.gate.x] = 'plain';
    try { pushLog(why || '성문이 부서졌다! 성 안으로 길이 열린다', 'me'); } catch (e) { }
    try {
      (b.foes || []).forEach(function (f, i) {
        if (f.hp <= 0 || f.wallG) return;
        if (window.TAC && TAC.scare) TAC.scare(i, -26);
      });
    } catch (e) { }
    regroup(sg, b);
  }
  V38.breach = breach;

  /* ── 문이 열린 뒤: 수비대가 성문 안쪽에 모여 방어진을 세운다 ── */
  function regroup(sg, b) {
    if (!sg || sg.regroup) return;
    sg.regroup = 1;
    var t = b && b.tac; if (!t) return;
    var spots = [[sg.gate.x, sg.gate.y - 1], [sg.gate.x - 1, sg.gate.y - 1], [sg.gate.x + 1, sg.gate.y - 1], [sg.gate.x, sg.gate.y - 2], [sg.gate.x - 1, sg.gate.y - 2], [sg.gate.x + 1, sg.gate.y - 2]];
    var used = {};
    used[k(t.hero.x, t.hero.y)] = 1;
    (t.allies || []).forEach(function (a) { if (a) used[k(a.x, a.y)] = 1; });
    /* 성벽 위 궁병은 성벽에 그대로 선다 */
    (sg.archers || []).forEach(function (i) { var fo = (t.foes || [])[i]; if (fo) used[k(fo.x, fo.y)] = 1; });
    var moved = 0;
    (b.foes || []).forEach(function (f, i) {
      var fo = (t.foes || [])[i];
      if (!fo || f.hp <= 0 || f.wallG) return;
      var cell = null;
      for (var s = 0; s < spots.length; s++) {
        var sp = spots[s];
        if (sp[0] < 0 || sp[1] < 0 || sp[0] >= (t.w || 7) || sp[1] >= (t.h || 5)) continue;
        if (used[k(sp[0], sp[1])]) continue;
        if (isWallT((t.ter[sp[1]] || [])[sp[0]])) continue;
        cell = sp; break;
      }
      if (!cell) return;
      used[k(cell[0], cell[1])] = 1;
      fo.x = cell[0]; fo.y = cell[1];
      fo.face = 0;
      moved++;
      /* 방패벽: 한 번은 절반만 맞고, 방어가 실제로 올라간다 */
      f.defending = 1;
      f.def = Math.round((f.def || 1) * 1.35);
      f.regrouped = 1;
      try { f.next = { n: '방패로 받아낸다', t: 'def', m: 1 }; } catch (e) { }
      try { if (window.TAC && TAC.scare) TAC.scare(i, 8); } catch (e) { }
    });
    sg.defenders = moved;
    try { pushLog('수비대가 성문 안쪽으로 모여 방패벽을 세웠다 · 수비대 방어가 올랐다', 'foe'); } catch (e) { }
    V38.lastRegroup = moved;
  }
  V38.regroup = regroup;

  /* v37의 맨손 성문 부수기도 같은 문을 지나게 한다 */
  try {
    var _gate = window.ACT && ACT.v37Gate;
    if (_gate && !_gate.__v38) {
      ACT.v37Gate = function () {
        var b = B(), sg = SG();
        var was = sg ? sg.broken : 0;
        var r = _gate.apply(this, arguments);
        try { if (sg && !was && sg.broken && !sg.regroup) regroup(sg, b || B()); } catch (e) { }
        return r;
      };
      ACT.v37Gate.__v38 = 1;
    }
  } catch (e) { }

  /* ── 성문 앞까지 걸어간다 (v37Gate와 같은 길 쓰임) ── */
  function walkToGate() {
    var b = B(), sg = SG();
    if (!b || !sg) return false;
    if ((b.tac.mv || 0) >= 1) { toast('이번 수에는 이미 움직였다 · 다음 수에 다시'); return false; }
    try { ACT.tacMove(sg.gate.x, sg.gate.y + 1); } catch (e) { }
    return false;
  }
  function nearGate() {
    var b = B(), sg = SG();
    if (!b || !sg) return false;
    return Math.abs(b.tac.hero.x - sg.gate.x) + Math.abs(b.tac.hero.y - sg.gate.y) <= 1;
  }

  /* ── 1. 충차 ─────────────────────────────────────────── */
  ACT.v38Ram = function () {
    var b = B(), sg = SG();
    if (!b || !sg || b.done) { toast('성을 치는 중이 아니다'); return; }
    if (sg.gateHp <= 0) { toast('성문은 이미 부서졌다'); return; }
    sg.ram = sg.ram || { ready: 0, hits: 0, broken: 0 };
    if (sg.ram.broken) { toast('충차가 부서졌다 · 맨손으로 성문을 쳐야 한다'); return; }
    if (!nearGate()) { walkToGate(); return; }
    if (!sg.ram.ready) {
      sg.ram.ready = 1;
      try { pushLog('충차를 끌어와 성문 앞에 세웠다 · 다음 수부터 밀어붙일 수 있다', 'me'); } catch (e) { }
      toast('충차를 세웠다 · 다음 수에 성문을 들이받는다');
      try { render(); } catch (e) { }
      try { turnEnd(); } catch (e) { }
      return;
    }
    var e = window.eff ? eff() : { atk: 10 };
    var d = Math.max(6, Math.round((e.atk || 10) * 2.0 * (0.9 + Math.random() * .2)));
    sg.gateHp = Math.max(0, sg.gateHp - d);
    sg.ram.hits++;
    try { if (window.sfx) sfx('anvil', { gain: .65 }); } catch (e2) { }
    try { pushLog('충차가 성문을 들이받았다 · 성문 ' + sg.gateHp + ' / ' + sg.gateMax + ' 남았다', 'me'); } catch (e3) { }
    /* 오래 밀면 충차가 부서진다 */
    if (sg.gateHp > 0 && Math.random() < .14) {
      sg.ram.broken = 1;
      try { pushLog('충차가 부서졌다 · 이제 맨손으로 성문을 쳐야 한다', 'sys'); } catch (e4) { }
    }
    if (sg.gateHp <= 0) {
      breach(sg, b, '충차가 성문을 부쉈다! 성 안으로 길이 열린다');
      toast('성문이 부서졌다 · 성 안으로 걸어 들어갈 수 있다');
    }
    render();
    try { turnEnd(); } catch (e5) { }
  };

  /* ── 2. 화공 ─────────────────────────────────────────── */
  function fireItem() {
    if (window.hasItem && hasItem('ashdust', 1)) return 'ashdust';
    if (window.hasItem && hasItem('oil', 1)) return 'oil';
    return '';
  }
  ACT.v38Fire = function () {
    var b = B(), sg = SG();
    if (!b || !sg || b.done) { toast('성을 치는 중이 아니다'); return; }
    if (sg.gateHp <= 0) { toast('성문은 이미 부서졌다'); return; }
    if (sg.fireLeft > 0) { toast('이미 성문에 불이 붙었다 · 타들어 갈 때까지 기다려라'); return; }
    var it = fireItem();
    if (!it) { toast('불을 붙일 기름이나 재의 가루가 없다'); return; }
    if (!nearGate()) { walkToGate(); return; }
    if (window.takeItem) takeItem(it, 1);
    sg.fireLeft = 3;
    var d = 7 + Math.round((sg.wall || 30) * .06);
    sg.gateHp = Math.max(0, sg.gateHp - d);
    try { if (window.sfx) sfx('fire', { gain: .5 }); } catch (e) { }
    try { pushLog('성문에 불을 붙였다 · 세 수 동안 타들어 간다', 'me'); } catch (e2) { }
    if (sg.gateHp <= 0) {
      breach(sg, b, '불이 성문을 태워 무너뜨렸다! 성 안으로 길이 열린다');
    }
    toast('성문에 불이 붙었다 · 수비대가 물을 길러 움직인다');
    render();
    try { turnEnd(); } catch (e3) { }
  };
  /* 한 수마다 성문이 탄다 (적 차례가 돌 때 한 번) */
  function burnTick() {
    var b = B(), sg = SG();
    if (!b || !sg || b.done || !(sg.fireLeft > 0)) return;
    if (sg.gateHp <= 0) { sg.fireLeft = 0; return; }
    var d = 5 + Math.round((sg.wall || 30) * .07);
    sg.gateHp = Math.max(0, sg.gateHp - d);
    sg.fireLeft--;
    try { pushLog('성문이 타들어 간다 · 성문 ' + sg.gateHp + ' 남았다', 'sys'); } catch (e) { }
    if (sg.gateHp <= 0) breach(sg, b, '성문이 불에 타 무너졌다! 성 안으로 길이 열린다');
  }
  V38.burnTick = burnTick;

  /* ── 3. 성벽 오르기 ──────────────────────────────────── */
  function wallNear() {
    var b = B(), sg = SG();
    if (!b || !sg) return null;
    var t = b.tac, h = t.hero, WY = sg.wallRow;
    if (!t.ter[WY]) return null;
    var x = cl(h.x, 0, (t.w || 7) - 1);
    if (h.y !== WY + 1) return null;
    if (!isWallT(t.ter[WY][x]) || t.ter[WY][x] === 'gate') return null;
    return x;
  }
  ACT.v38Climb = function () {
    var b = B(), sg = SG();
    if (!b || !sg || b.done) { toast('성을 치는 중이 아니다'); return; }
    var t = b.tac, WY = sg.wallRow;
    var x = wallNear();
    if (x == null) {
      /* 성벽 바로 앞까지 걸어간다 */
      if ((t.mv || 0) >= 1) { toast('이번 수에는 이미 움직였다 · 성벽 앞으로 걸어가야 한다'); return; }
      var cell = null, best = 99;
      for (var xx = 0; xx < (t.w || 7); xx++) {
        if (!isWallT(t.ter[WY][xx]) || t.ter[WY][xx] === 'gate') continue;
        var ny = WY + 1, d2 = Math.abs(t.hero.x - xx) + Math.abs(t.hero.y - ny);
        if (d2 < best && !isWallT((t.ter[ny] || [])[xx])) { best = d2; cell = [xx, ny]; }
      }
      if (!cell) { toast('성벽 앞에 설 자리가 없다'); return; }
      try { ACT.tacMove(cell[0], cell[1]); } catch (e) { }
      return;
    }
    if (t.mv >= 1) { toast('이번 수에는 이미 움직였다 · 다음 수에 성벽을 오른다'); return; }
    sg.ladder = { x: x, y: WY };
    var inX = x, inY = WY - 1;
    var free = false;
    try { free = !isWallT((t.ter[inY] || [])[inX]); } catch (e) { }
    if (!free) { toast('성벽 위가 막혀 있다 · 다른 자리에서 올라라'); return; }
    var occupied = false;
    (t.foes || []).forEach(function (fo, i) { var f = (b.foes || [])[i]; if (f && f.hp > 0 && fo.x === inX && fo.y === inY) occupied = true; });
    if (occupied) { toast('성벽 위에 적이 서 있다 · 먼저 쳐내야 한다'); return; }
    if (Math.random() < .22) {
      var hd = 4 + Math.round((sg.wall || 30) * .07);
      G.hp = Math.max(1, G.hp - hd);
      try { pushLog('성벽을 오르다 손이 미끄러져 ' + hd + '만큼 다쳤다', 'sys'); } catch (e) { }
      toast('성벽을 오르다 떨어졌다 · 체력 ' + hd + '만큼 잃었다');
      render();
      try { turnEnd(); } catch (e2) { }
      return;
    }
    t.hero.x = inX; t.hero.y = inY;
    sg.climbed = (sg.climbed || 0) + 1;
    try { pushLog('성벽을 타고 넘어 성 안으로 들어갔다', 'me'); } catch (e3) { }
    toast('성벽을 넘었다 · 이제 성 안에서 수비대와 맞선다');
    render();
    try { turnEnd(); } catch (e4) { }
  };

  /* ── 성문 앞 단추·칩을 v38 공성 단추로 ───────────────── */
  try {
    var _view = VIEWS.battle;
    if (_view && !_view.__v38) {
      VIEWS.battle = function (sc) {
        var r = _view.apply(this, arguments);
        try { siegeTiles(sc); } catch (e) { window.__v38ui = String(e && e.message || e); }
        return r;
      };
      VIEWS.battle.__v38 = 1;
    }
  } catch (e) { }

  var TILES = [
    { k: 10, n: '충차<br>민다', cls: 'ram', fn: "A('v38Ram')", d: '충차를 세우고 성문을 들이받는다 · 성문을 크게 흔든다' },
    { k: 11, n: '화공', cls: 'fire', fn: "A('v38Fire')", d: '기름·재의 가루로 성문에 불을 지른다 · 세 수 동안 탄다' },
    { k: 12, n: '성벽<br>오르기', cls: 'climb', fn: "A('v38Climb')", d: '성문을 돌아 성벽을 타고 성 안으로 넘어간다' }
  ];
  var ICON = {
    ram: '<svg viewBox="0 0 24 24"><path d="M3 16h12v4H3z"/><path d="M6 16V9h6v7"/><path d="M12 11h6l3 3-3 3"/><circle cx="5" cy="20" r="1.6"/><circle cx="13" cy="20" r="1.6"/></svg>',
    fire: '<svg viewBox="0 0 24 24"><path d="M12 3c3 4 5 5 5 8a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-7z"/></svg>',
    climb: '<svg viewBox="0 0 24 24"><path d="M8 21V3M16 21V3"/><path d="M8 7h8M8 12h8M8 17h8"/></svg>'
  };
  function siegeTiles(sc) {
    var b = B(), sg = SG();
    if (!b || !sg || b.done) return;
    var hg = sc && sc.querySelector('.hgrid');
    if (!hg) return;
    TILES.forEach(function (t) {
      if (hg.querySelector('.tile[data-k="' + t.k + '"]')) return;
      var el = document.createElement('button');
      el.className = 'tile sg ' + t.cls;
      el.setAttribute('data-k', t.k);
      el.setAttribute('data-d', t.d);
      el.setAttribute('onclick', t.fn);
      el.innerHTML = '<i class="tic">' + ICON[t.cls] + '</i><b>' + t.n + '</b><s>' + t.k + '</s>';
      hg.appendChild(el);
    });
    var chip = sc.querySelector('.btl2 .tacstat .v38sgchip');
    if (!chip) {
      var st = sc.querySelector('.btl2 .tacstat');
      if (st) {
        chip = document.createElement('i');
        chip.className = 'v38sgchip';
        st.insertBefore(chip, st.firstChild);
      }
    }
    if (chip) {
      var bits = [];
      if (sg.regroup) bits.push('방어진' + (sg.defenders ? ' ' + sg.defenders : ''));
      if (sg.ram && sg.ram.ready && sg.gateHp > 0) bits.push(sg.ram.broken ? '충차 부서짐' : '충차');
      if (sg.fireLeft > 0) bits.push('불 ' + sg.fireLeft);
      if (sg.climbed) bits.push('성벽 넘음 ' + sg.climbed);
      chip.textContent = bits.join(' · ');
      chip.style.display = bits.length ? '' : 'none';
    }
  }

  /* 성벽에 댄 사다리도 캔버스에 그린다 */
  try {
    var _p = window.TAC && TAC.__paint;
    if (_p && !_p.__v38) {
      window.TAC.__paint = function (c, b, fw, fh) {
        _p.apply(this, arguments);
        try { ladder(c, b, fw, fh); } catch (e) { window.__v38paint = String(e && e.message || e); }
      };
      window.TAC.__paint.__v38 = 1;
    }
  } catch (e) { }
  function ladder(c, b, fw, fh) {
    var sg = b && b.v37siege; if (!sg || !sg.ladder || !window.TAC || !TAC.pt) return;
    var x = sg.ladder.x, WY = sg.wallRow;
    var A = TAC.pt(x + .5, WY + 1, fw, fh), Bp = TAC.pt(x + .5, WY, fw, fh);
    var hgt = Math.round((fh || 560) * .20);
    var topY = Bp.y - hgt - 4, botY = A.y + 2;
    var half = Math.max(3, (Bp.x - A.x) * .12);
    c.save();
    c.strokeStyle = '#6d5330'; c.lineWidth = Math.max(1.6, (Bp.x - A.x) * .045);
    c.beginPath(); c.moveTo(A.x - half, botY); c.lineTo(Bp.x - half * .8, topY); c.stroke();
    c.beginPath(); c.moveTo(A.x + half, botY); c.lineTo(Bp.x + half * .8, topY); c.stroke();
    c.strokeStyle = '#8a6a3c'; c.lineWidth = Math.max(1.2, (Bp.x - A.x) * .03);
    for (var i = 1; i <= 4; i++) {
      var t = i / 5, yy = botY + (topY - botY) * t, xx = A.x + (Bp.x - A.x) * t;
      c.beginPath(); c.moveTo(xx - half, yy); c.lineTo(xx + half, yy); c.stroke();
    }
    c.restore();
  }

  /* 화공이 한 수마다 타들어 가게: 적 차례가 돌 때 한 번 */
  try {
    var _en = window.enemyTurn;
    if (_en && !_en.__v38) {
      window.enemyTurn = function () {
        try { burnTick(); } catch (e) { }
        return _en.apply(this, arguments);
      };
      window.enemyTurn.__v38 = 1;
    }
  } catch (e) { }

  /* ── 꾸미기 요약: 고른 무기·방패가 그 줄에도 그대로 ──────
     (직업 옷차림 줄이 그대로 남아 그림과 말이 어긋나던 것을 바로잡는다) */
  try {
    var _look = VIEWS.look;
    if (_look && !_look.__v38cap) {
      VIEWS.look = function (sc) {
        var r = _look.apply(this, arguments);
        try {
          if (G && !G.monster && window.lookGet) {
            var cap = sc.querySelector('.cvwear');
            if (cap) cap.textContent = V38.lookCaption(lookGet());
          }
        } catch (e) { }
        return r;
      };
      VIEWS.look.__v38cap = 1;
    }
  } catch (e) { }
  V38.lookCaption = function (L) {
    L = L || {};
    var bits = [];
    try { var j = window.JOBS && G && G.job ? JOBS[G.job.main] : null; if (j && j.name) bits.push(j.name); } catch (e) { }
    if (L.cloth && L.cloth !== '없음') bits.push(L.cloth + ' 옷');
    bits.push(L.weapon && L.weapon !== '없음' ? L.weapon : '맨손');
    if (L.shield && L.shield !== '없음') bits.push(L.shield + ' 방패');
    if (L.helm && L.helm !== '없음') bits.push(L.helm);
    return bits.join(' · ');
  };

  /* ── 확인용 ──────────────────────────────────────────── */
  V38.siegeFacts = function () {
    var b = B(), sg = SG();
    if (!sg) return { siege: false };
    return {
      siege: true, gateHp: sg.gateHp, gateMax: sg.gateMax, broken: !!sg.broken, regroup: !!sg.regroup,
      defenders: sg.defenders || 0, ram: sg.ram || null, fireLeft: sg.fireLeft || 0,
      ladder: sg.ladder || null, climbed: sg.climbed || 0,
      tiles: Array.prototype.map.call(document.querySelectorAll('.hgrid .tile.sg'), function (e) { return e.className; }),
      chip: (function () { var e = document.querySelector('.v38sgchip'); return e ? e.textContent : ''; })(),
      foeDefs: (b.foes || []).map(function (f) { return { n: f.name, def: f.def, defg: !!f.defending, rg: !!f.regrouped }; })
    };
  };
  window.V38 = V38;
})();
