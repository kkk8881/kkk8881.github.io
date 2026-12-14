/* ── v37: 성 공성전 ─────────────────────────────────────────────
   《삼국지》 성 공략의 결을 전장에 옮긴다.
   · 성 출진(직접 지휘) 때 성벽 수치만큼 성벽이 서고, 가운데에 성문이 있다.
   · 성문을 부수기 전에는 성 안으로 걸어 들어갈 수 없고, 성벽 위 궁병이
     아래로 화살을 쏜다. 성문을 부수면 길이 열리고 수비대의 사기가 꺾인다.
   · 성주(수성·성벽 짓기·병기 벼림 …)와 성을 지키는 군사관(방어·궁병 지휘 …)의
     특기가 성벽 높이·성문 두께·궁병 수·수비대의 힘에 실제로 붙는다.
   성 공략은 v36의 출진 흐름(직접 지휘 / 병력 위임)을 그대로 잇는다. */
(function () {
  'use strict';

  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function J(n, k) { try { return window.josa ? josa(n, k) : n + (k || ''); } catch (e) { return n + (k || ''); } }
  function hash(s) { var x = 2166136261; s = String(s || ''); for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = (x * 16777619) >>> 0; } return x >>> 0; }
  function R35() { return window.V35R || null; }
  var V37 = window.V37 = window.V37 || {};
  function S() { if (!window.G) return null; if (!G.v37) G.v37 = {}; return G.v37; }
  V37.state = S;

  /* ══ 1. 성을 지키는 사람들 ══════════════════════════════════
     성마다 성주와 군사관이 정해져 있고, 그 재주가 성벽과 수비대에 붙는다. */
  var ROLE_T = {
    '성주': { n: '수성', wall: 20, arc: 1, def: .12, line: '성문을 지키고 성벽 위에 병을 올린다' },
    '목수': { n: '성벽 짓기', wall: 15, def: .04, line: '무너진 성벽을 다시 세운다' },
    '대장장이': { n: '병기 벼림', wall: 7, war: .10, line: '수비대의 병기를 벼린다' },
    '검객': { n: '검술', war: .13, line: '앞에 서서 수비대를 이끈다' },
    '비술사': { n: '계략', arc: 1, def: .05, line: '성을 지키는 꾀를 낸다' },
    '사제': { n: '설법', def: .06, arc: 0, line: '수비대의 마음을 다독인다' },
    '정보상': { n: '첩보', def: .05, line: '치는 자들의 움직임을 먼저 안다' },
    '항만 두목': { n: '뱃길', wall: 6, def: .04, line: '물길로 오는 이를 먼저 본다' },
    '상단 주인': { n: '상술', wall: 5, def: .03, line: '성을 세우는 데 돈을 댄다' },
    '연금술사': { n: '화약', wall: 8, war: .06, line: '성벽에 화약을 묻어 둔다' }
  };
  var CMDR_E = {
    '방어': { n: '성벽 진지', def: .16, gate: 10, line: '성을 지키기만 한다 · 수비대가 단단하다' },
    '궁병 지휘': { n: '언덕 진형', arc: 1, line: '성벽 위에 궁병을 한 줄 더 올린다' },
    '정면 돌격': { n: '방패벽', war: .12, line: '수비대가 앞으로 나와 맞선다' },
    '공성': { n: '공성 진형', gate: 12, war: .07, line: '성문을 공성병기로 틀어막았다' },
    '기동': { n: '날개 진형', war: .08, def: .05, line: '성문 양옆을 돌아 나온다' },
    '매복': { n: '숨은 진형', def: .07, arc: 1, line: '성벽 그늘에 병을 숨겼다' },
    '유격': { n: '흩어진 진형', war: .05, line: '티 없이 성벽을 오르내린다' },
    '수전': { n: '배 진형', def: .05, line: '해본 싸움이라 흔들리지 않는다' }
  };

  function lordOf(cid) {
    var pool = window.OFFICER_POOL || {}, keys = Object.keys(pool).sort();
    if (!keys.length) return null;
    return pool[keys[hash(cid + '|lord') % keys.length]];
  }
  function cmdrOf(cid) {
    var CM = window.COMMANDERS || [];
    if (!CM.length) return null;
    return CM[hash(cid + '|cmdr') % CM.length];
  }
  /* 이 성의 공성전 수치 */
  V37.siegeOf = function (cid) {
    var R = R35(); if (!R || !R.cityOf) return null;
    var c = R.cityOf(cid); if (!c) return null;
    var sz = c.size || 1;
    var lord = lordOf(cid), lt = ROLE_T[lord && lord.role] || { n: '', wall: 0, arc: 0, def: 0, war: 0, line: '' };
    var cm = cmdrOf(cid), ce = CMDR_E[cm && cm.type] || { n: '', def: 0, arc: 0, war: 0, gate: 0, line: '' };
    var wall = cl(Math.round(16 + sz * 9 + (lt.wall || 0) * .7 + (ce.gate || 0) * .4), 12, 100);
    var gateHp = cl(Math.round(16 + wall * .85 + (ce.gate || 0) * .5), 24, 110);
    var archers = cl((wall >= 46 ? 2 : 1) + (lt.arc || 0) + (ce.arc || 0), 1, 3);
    return {
      cid: cid, city: c, wall: wall, gateHp: gateHp, archers: archers,
      defK: 1 + (lt.def || 0) + (ce.def || 0), atkK: 1 + (lt.war || 0) + (ce.war || 0),
      lord: lord ? { name: lord.name, role: lord.role, wu: lord.wu, ji: lord.ji } : null,
      lordT: lt, cmdr: cm ? { name: cm.name, type: cm.type } : null, cmdrE: ce
    };
  };
  V37.siegeLine = function (sg) {
    if (!sg) return '';
    var a = sg.lord ? ('성주 ' + sg.lord.name + ' · ' + sg.lord.role + (sg.lordT.n ? ' 「' + sg.lordT.n + '」' : '')) : '성주 없음';
    var b = sg.cmdr ? ('군사관 ' + sg.cmdr.name + ' · ' + sg.cmdr.type + (sg.cmdrE.n ? ' 「' + sg.cmdrE.n + '」' : '')) : '군사관 없음';
    return a + ' · ' + b;
  };

  /* 출진 창: 성벽·성주·군사관을 함께 보여 준다 */
  try {
    var _sortie = ACT.v35Sortie;
    ACT.v35Sortie = function (cid) {
      var R = R35(); if (!R) { if (_sortie) _sortie.apply(this, arguments); return; }
      var V36 = window.V36; if (!V36) { if (_sortie) _sortie.apply(this, arguments); return; }
      var rec = null;
      try {
        var l = R.mine() || [];
        for (var i = 0; i < l.length; i++) if (l[i].id === ((window.UI && UI.v35Town) || '')) rec = l[i].rec;
        if (!rec && l.length) rec = l[0].rec;
      } catch (e) { rec = null; }
      var c = R.cityOf(cid); if (!c) return;
      if (!rec || !R.menOf(rec)) { toast('출진할 병이 없다 · 먼저 모병하라'); return; }
      var fid = ''; try { fid = (window.factionOf && factionOf(cid)) ? factionOf(cid).id : ''; } catch (e) { fid = ''; }
      if (fid && R.relationOf(fid) === '동맹') { toast('동맹의 성은 칠 수 없다 · 먼저 선전포고하라'); return; }
      var def = R.defOfCity(c), pow = R.townPower(rec), men = R.menOf(rec);
      var sg = V37.siegeOf(cid);
      var hd = R.hurtDays ? R.hurtDays(cid) : 0;
      var rn = (window.REG && REG[c.region]) ? REG[c.region].name : '';
      var h = '<h3>출진 · ' + es(c.name) + '</h3>' +
        '<p class="lead">' + es(rn) + ' · 내 병력 ' + men + '명 · 전력 ' + pow + '<br>성 방어 ' + def + (hd ? ' · 수비대 부상 ' + hd + '일' : '') + '</p>';
      if (sg) {
        h += '<div class="v37sg"><div class="v37sgrow"><span>성벽</span><b>' + sg.wall + '</b><s>성문 ' + sg.gateHp + ' · 성벽 위 궁병 ' + sg.archers + '명</s></div>' +
          '<div class="small">' + es(V37.siegeLine(sg)) + '</div>' +
          '<div class="small">' + es((sg.lordT.line || '') + (sg.cmdrE.line ? ' · ' + sg.cmdrE.line : '')) + '</div></div>';
      }
      h += '<div class="small">어떻게 칠 것인가.</div>' +
        '<button class="btn gold wide mt8" onclick="closeModal();A(\'v36SortieGo\',\'' + esc(cid) + '\',\'direct\')"><b>직접 지휘한다</b><br><span class="small">성벽과 성문을 앞에 두고 수비대와 싸운다 · 성문을 열면 내 땅</span></button>' +
        '<button class="btn wide mt6" onclick="closeModal();A(\'v36SortieGo\',\'' + esc(cid) + '\',\'delegate\')"><b>병력을 위임한다</b><br><span class="small">전력과 방어를 견주어 판정한다 · 빠르다</span></button>' +
        '<button class="btn ghost wide mt6" onclick="closeModal()">그만둔다</button>';
      modal(h);
    };
    ACT.v35Sortie.__v37 = 1;
  } catch (e) { }

  /* ══ 2. 직접 지휘: 성벽이 선 전장 ═══════════════════════════ */
  V37.ctx = null;    /* 출진 한 번의 문맥 */
  var _go = ACT.v36SortieGo;
  ACT.v36SortieGo = function (cid, how) {
    if (how !== 'direct' || !window.V36) { if (_go) return _go.apply(this, arguments); return; }
    var R = R35(); if (!R) return;
    var rec = null;
    try {
      var l = R.mine() || [];
      for (var i = 0; i < l.length; i++) if (l[i].id === ((window.UI && UI.v35Town) || '')) rec = l[i];
      if (!rec && l.length) rec = l[0];
    } catch (e) { rec = null; }
    if (!rec) { toast('다스리는 땅이 없다'); return; }
    if (!R.menOf(rec.rec)) { toast('출진할 병이 없다'); return; }
    var c = R.cityOf(cid); if (!c) return;
    var sg = V37.siegeOf(cid) || { wall: 24, gateHp: 34, archers: 1, defK: 1, atkK: 1 };
    var def = R.defOfCity(c);
    var lv = cl(Math.round(def / 55), 2, 34);
    var cnt = cl(Math.round(def / 90), 2, 5);
    var hp = 26 + Math.round(def * .055);
    var atk = 5 + Math.round(def * .022);
    var dfn = 2 + Math.round(def * .012);
    var monId = 'v36def_' + cid;
    var fid = ''; try { fid = (window.factionOf && factionOf(cid)) ? factionOf(cid).id : ''; } catch (e) { fid = ''; }
    var fname = (fid && R.factions) ? ((R.factions().filter(function (f) { return f.id === fid; })[0] || {}).name || '') : '';
    window.MON[monId] = {
      id: monId, name: (fname ? fname + ' ' : '') + '수비대', lv: lv,
      hp: Math.round(hp * (sg.defK || 1)), atk: Math.round(atk * (sg.atkK || 1)), def: Math.round(dfn * (sg.defK || 1)),
      agi: 5 + Math.round(lv * .4),
      exp: 6 + lv * 2, gold: 3 + lv,
      moves: [{ n: '창을 내지른다', t: 'atk', m: 1.05 }, { n: '방패로 받아낸다', t: 'def', m: 1 }, { n: '칼을 내리친다', t: 'atk', m: 1.18 }],
      drops: [], capturable: true, rank: '일반', art: 'img/btl/ally-guard.png',
      family: '인간', desc: '성을 지키는 병사.'
    };
    UI.v36sortie = { cid: cid, att: rec.id, def: def, monId: monId, name: c.name, fac: fid, guests: 0 };
    V37.ctx = { cid: cid, sg: sg, lv: lv, gate: { x: 4, y: 2 }, applied: 0 };
    startBattle(monId, { back: 'realmrule', count: cnt, keepLv: 1 });
    try {
      var B = UI.battle;
      if (B) {
        var gN = cl(Math.round(R.menOf(rec.rec) / 22), 1, 2);
        for (var g = 0; g < gN; g++) {
          var gh = 24 + lv * 3, ga = 5 + Math.round(lv * .8);
          B.allies.push({ kind: 'guest', id: 'v36g' + g, name: '내 병사 ' + (g + 1), hp: gh, maxHp: gh, atk: ga, def: 2 + Math.round(lv * .3), morale: 60 });
        }
        UI.v36sortie.guests = gN;
        if (window.battleOrder) B.order = battleOrder();
      }
      render();
      applySiege();
      render();
    } catch (e) { window.__v37err = String(e && e.message || e); }
    try { toast('성벽 앞에 섰다 · 성문을 부수거나 성벽 위 궁병을 노려라'); } catch (e) { }
  };
  ACT.v36SortieGo.__v37 = 1;

  /* 전장에 성벽·성문·궁병을 세운다 */
  function k(x, y) { return x + ',' + y; }
  function applySiege() {
    var B = UI.battle, ctx = V37.ctx;
    if (!B || !B.tac || !ctx || ctx.applied) return;
    var t = B.tac, W2 = t.w || 7, H2 = t.h || 5;
    ctx.applied = 1;
    var WY = 2, GX = 3;
    /* 성벽: 가로로 한 줄, 가운데가 성문 */
    for (var x = 0; x < W2; x++) t.ter[WY][x] = (x === GX ? 'gate' : 'wall');
    /* 성문 앞자리는 비워 둔다 */
    t.ter[WY + 1] && (t.ter[WY + 1][GX] = 'plain');
    /* 나와 아군은 성벽 앞(아래)에 선다 */
    var used = {};
    t.hero.x = GX; t.hero.y = Math.min(H2 - 1, WY + 1); t.hero.face = 1;
    used[k(t.hero.x, t.hero.y)] = 1;
    var allySpots = [[GX - 1, WY + 1], [GX + 1, WY + 1], [GX - 2, WY + 2], [GX + 2, WY + 2], [GX - 1, WY + 2], [GX + 1, WY + 2], [0, WY + 2], [W2 - 1, WY + 2]];
    (t.allies || []).forEach(function (a, i) {
      var cell = null;
      for (var s2 = 0; s2 < allySpots.length; s2++) {
        var sp = allySpots[s2];
        if (sp[0] < 0 || sp[1] >= H2) continue;
        if (used[k(sp[0], sp[1])]) continue;
        if (t.ter[sp[1]][sp[0]] === 'wall' || t.ter[sp[1]][sp[0]] === 'gate') continue;
        cell = sp; break;
      }
      if (!cell) return;
      used[k(cell[0], cell[1])] = 1;
      a.x = cell[0]; a.y = cell[1]; a.face = 1;
    });
    /* 수비대는 성벽 뒤(위)에 선다 */
    var foeSpots = [[1, 0], [3, 0], [5, 0], [2, 1], [4, 1], [0, 0], [6, 0], [0, 1], [6, 1], [2, 0], [4, 0]];
    (B.foes || []).forEach(function (f, i) {
      if (!t.foes[i] || f.hp <= 0) return;
      var cell = null;
      for (var s = 0; s < foeSpots.length; s++) {
        var sp = foeSpots[s];
        if (used[k(sp[0], sp[1])]) continue;
        cell = sp; break;
      }
      if (!cell) return;
      used[k(cell[0], cell[1])] = 1;
      t.foes[i].x = cell[0]; t.foes[i].y = cell[1]; t.foes[i].face = 1;
    });
    /* 성벽 위 궁병 */
    var arcCells = [[1, WY], [5, WY], [0, WY]].filter(function (p) { return !used[k(p[0], p[1])]; });
    var n = cl(ctx.sg.archers || 1, 1, 3);
    var idxs = [];
    for (var a2 = 0; a2 < n && a2 < arcCells.length; a2++) {
      var cell2 = arcCells[a2];
      var fo = mkArcher(ctx.lv, a2, n, ctx.sg);
      B.foes.push(fo);
      t.foes.push({ x: cell2[0], y: cell2[1], face: 1 });
      idxs.push(B.foes.length - 1);
      used[k(cell2[0], cell2[1])] = 1;
      try { fo.next = window.chooseMove ? chooseMove(fo) : (fo.moves[0]); } catch (e) { fo.next = fo.moves[0]; }
    }
    B.v37siege = {
      gate: { x: GX, y: WY }, gateHp: ctx.sg.gateHp, gateMax: ctx.sg.gateHp, wallRow: WY,
      wall: ctx.sg.wall, archers: idxs, broken: 0, name: ctx.name || '', sg: ctx.sg
    };
    try { pushLog('『성벽』이 앞을 막는다 · 성문 ' + ctx.sg.gateHp + ' · 성벽 위 궁병 ' + idxs.length + '명', 'sys'); } catch (e) { }
    try { if (window.battleOrder) B.order = battleOrder(); } catch (e) { }
  }
  V37.applySiege = applySiege;
  /* 아군 자리: 뒤늦게 늘어난 동료·내 병사도 성벽 앞자리로 모은다 */
  function placeAllies(B) {
    var sg = B && B.v37siege, t = B && B.tac;
    if (!sg || !t) return;
    var W2 = t.w || 7, H2 = t.h || 5, WY = sg.wallRow;
    var used = {};
    used[k(t.hero.x, t.hero.y)] = 1;
    (B.foes || []).forEach(function (f, i) { var fo = t.foes[i]; if (fo) used[k(fo.x, fo.y)] = 1; });
    var spots = [[3, WY + 1], [2, WY + 1], [4, WY + 1], [2, WY + 2], [4, WY + 2], [1, WY + 2], [5, WY + 2], [0, WY + 2], [6, WY + 2]];
    var need = [];
    (t.allies || []).forEach(function (a, i) {
      if (!a) return;
      if (a.y >= WY + 1 && !used[k(a.x, a.y)]) { used[k(a.x, a.y)] = 1; return; }
      need.push(i);
    });
    need.forEach(function (i) {
      for (var s2 = 0; s2 < spots.length; s2++) {
        var sp = spots[s2];
        if (sp[1] >= H2) continue;
        if (used[k(sp[0], sp[1])]) continue;
        if (t.ter[sp[1]][sp[0]] === 'wall' || t.ter[sp[1]][sp[0]] === 'gate') continue;
        used[k(sp[0], sp[1])] = 1;
        t.allies[i].x = sp[0]; t.allies[i].y = sp[1]; t.allies[i].face = 1;
        return;
      }
    });
  }
  V37.placeAllies = placeAllies;

  function mkArcher(lv, i, n, sg) {
    var hp = 16 + Math.round((sg.wall || 30) * .38) + lv * 2;
    var atk = 4 + Math.round((sg.wall || 30) * .11) + Math.round(lv * .4);
    return {
      id: 'v37archer', uid: 'v37arc' + i, name: '성벽 궁병' + (n > 1 ? ' ' + (i + 1) : ''), baseName: '성벽 궁병',
      shortName: '성벽 궁병', lv: lv, hp: hp, maxHp: hp, atk: atk, def: 1, agi: 9,
      moves: [{ n: '활을 쏜다', t: 'atk', m: .95 }, { n: '살을 겨눈다', t: 'atk', m: 1.06 }],
      rank: '일반', capturable: true, art: 'img/btl/ally-archer.png', drops: [], exp: 4 + lv, gold: 2,
      family: '인간', armor: 0, armorMax: 0, stagger: 0, defending: 0, status: {},
      next: null, captured: false, down: false, wallG: 1
    };
  }

  /* ══ 3. 성문 부수기 ════════════════════════════════════════ */
  V37.gateAdjacent = function () {
    var B = UI.battle, sg = B && B.v37siege; if (!sg || !B.tac) return false;
    return Math.abs(B.tac.hero.x - sg.gate.x) + Math.abs(B.tac.hero.y - sg.gate.y) === 1;
  };
  ACT.v37Gate = function () {
    var B = UI.battle, sg = B && B.v37siege;
    if (!B || !sg || B.done) { toast('성을 치는 중이 아니다'); return; }
    if (sg.gateHp <= 0) { toast('성문은 이미 부서졌다'); return; }
    if (window.TAC && TAC.arrive) { }
    if (!V37.gateAdjacent()) {
      /* 성문 앞까지 걸어간다 */
      if (B.tac.mv >= 1) { toast('이번 수에는 이미 움직였다 · 다음 수에 성문을 부순다'); return; }
      try { ACT.tacMove(sg.gate.x, sg.gate.y + 1); } catch (e) { }
      return;
    }
    var e = window.eff ? eff() : { atk: 10 };
    var d = Math.max(3, Math.round((e.atk || 10) * (0.9 + Math.random() * .25)));
    sg.gateHp = Math.max(0, sg.gateHp - d);
    try { if (window.sfx) sfx('anvil', { gain: .5 }); } catch (e2) { }
    if (sg.gateHp > 0) {
      pushLog('성문을 내리쳤다 · 성문 ' + sg.gateHp + ' / ' + sg.gateMax + ' 남았다', 'me');
      try { if (window.TAC && TAC.scare) { var ix = 0; } } catch (e3) { }
      render();
      try { turnEnd(); } catch (e4) { }
      return;
    }
    /* 성문이 부서졌다: 길이 열리고 수비대 사기가 꺾인다 */
    sg.broken = 1;
    var t = B.tac;
    t.ter[sg.gate.y][sg.gate.x] = 'plain';
    pushLog('성문이 부서졌다! 성 안으로 길이 열린다', 'me');
    try {
      (B.foes || []).forEach(function (f, i) {
        if (f.hp <= 0 || f.wallG) return;
        if (window.TAC && TAC.scare) TAC.scare(i, -26);
      });
    } catch (e5) { }
    toast('성문이 부서졌다 · 성 안으로 걸어 들어갈 수 있다');
    render();
    try { turnEnd(); } catch (e6) { }
  };

  /* 전투 화면: 성문 단추와 성벽 칩 */
  try {
    var _view = VIEWS.battle;
    VIEWS.battle = function (sc) {
      _view.apply(this, arguments);
      var B = UI.battle;
      try { if (V37.ctx && !V37.ctx.applied && B && B.tac) { applySiege(); render(); return; } } catch (e) { }
      /* 성벽·성문은 캔버스에 그린다 → 소품 층의 돌 그림은 걷어낸다 */
      try {
        if (B && B.v37siege) Array.prototype.forEach.call(sc.querySelectorAll('.btlprops .pr.wall, .btlprops .pr.gate'), function (e) {
          if (e.parentNode) e.parentNode.removeChild(e);
        });
      } catch (e) { }
      try { siegeUi(sc, B); } catch (e) { window.__v37ui = String(e && e.message || e); }
    };
    VIEWS.battle.__v37 = 1;
  } catch (e) { }

  function siegeUi(sc, B) {
    var sg = B && B.v37siege; if (!sg || !sc) return;
    try { placeAllies(B); } catch (e) { }
    var hg = sc.querySelector('.hgrid');
    if (hg && !B.done && !hg.querySelector('.tile.gate')) {
      var adj = V37.gateAdjacent(), broken = sg.gateHp <= 0;
      var b = document.createElement('button');
      b.className = 'tile gate' + (broken ? ' done' : (adj ? ' ember' : ''));
      b.setAttribute('data-k', '9');
      b.setAttribute('data-d', broken ? '성문이 부서졌다 · 성 안으로 걸어 들어가라'
        : (adj ? '성문을 내리친다 · 부수면 성 안으로 길이 열린다' : '성문 앞으로 걸어간다'));
      b.setAttribute('onclick', "A('v37Gate')");
      b.innerHTML = '<i class="tic"><svg viewBox="0 0 24 24"><path d="M4 21V9a8 8 0 0116 0v12"/><path d="M4 21h16"/><path d="M12 21v-6"/></svg></i><b>' +
        (broken ? '문<br>열림' : '성문<br>부수기') + '</b><s>9</s>';
      hg.appendChild(b);
    }
    var st = sc.querySelector('.btl2 .tacstat');
    if (st && !st.querySelector('.v37sgchip')) {
      var i = document.createElement('i');
      i.className = 'v37sgchip' + (sg.gateHp > 0 ? '' : ' open');
      i.textContent = sg.gateHp > 0 ? ('성벽 ' + sg.wall + ' · 성문 ' + sg.gateHp) : '성문 부서짐';
      st.insertBefore(i, st.firstChild);
      if ((sg.archers || []).length) {
        var a = document.createElement('i');
        a.className = 'v37sgchip arch';
        a.textContent = '성벽 위 궁병 ' + sg.archers.filter(function (x) { return (B.foes[x] || {}).hp > 0; }).length + '명';
        st.insertBefore(a, i.nextSibling);
      }
    }
  }

  /* ══ 4. 성벽·성문 그리기 ════════════════════════════════════ */
  V37.paint = function (c, B, fw, fh) {
    if (!B || !B.v37siege || !B.tac || !window.TAC || !TAC.pt) return;
    var t = B.tac, sg = B.v37siege;
    if (!t.ter) return;
    for (var y = 0; y < (t.h || 5); y++) {
      for (var x = 0; x < (t.w || 7); x++) {
        var kk = t.ter[y][x];
        if (kk !== 'wall' && kk !== 'gate') continue;
        if (kk === 'gate' && sg.gateHp <= 0) continue;
        var gate = (kk === 'gate');
        var Wp = TAC.pt(x, y, fw, fh), Np = TAC.pt(x + 1, y, fw, fh);
        var Sp = TAC.pt(x, y + 1, fw, fh), Ep = TAC.pt(x + 1, y + 1, fw, fh);
        var hgt = Math.round((fh || 560) * 0.20);
        var dw = Ep.x - Sp.x;
        c.save();
        /* 성벽 그늘 (발치) */
        c.beginPath();
        c.moveTo(Sp.x, Sp.y); c.lineTo(Ep.x, Ep.y);
        c.lineTo(Ep.x + 4, Ep.y + 7); c.lineTo(Sp.x + 4, Sp.y + 7);
        c.closePath();
        c.fillStyle = 'rgba(8,6,4,.32)'; c.fill();
        /* 맨 왼쪽 옆면 */
        if (x === 0) {
          c.beginPath();
          c.moveTo(Wp.x, Wp.y); c.lineTo(Sp.x, Sp.y);
          c.lineTo(Sp.x, Sp.y - hgt); c.lineTo(Wp.x, Wp.y - hgt);
          c.closePath();
          c.fillStyle = gate ? '#3f2b16' : '#43403a';
          c.fill();
          c.strokeStyle = 'rgba(12,9,7,.85)'; c.lineWidth = 1; c.stroke();
        }
        /* 앞면 */
        c.beginPath();
        c.moveTo(Sp.x, Sp.y); c.lineTo(Ep.x, Ep.y);
        c.lineTo(Ep.x, Ep.y - hgt); c.lineTo(Sp.x, Sp.y - hgt);
        c.closePath();
        if (gate) {
          var pg = null;
          try { pg = c.createLinearGradient(0, Sp.y, 0, Sp.y - hgt); pg.addColorStop(0, '#2c1c0c'); pg.addColorStop(.42, '#6b4a2a'); pg.addColorStop(1, '#4a331d'); } catch (e) { pg = '#5b4126'; }
          c.fillStyle = pg; c.fill();
          c.strokeStyle = 'rgba(16,10,6,.9)'; c.lineWidth = 1.4; c.stroke();
          /* 세로 판자 */
          c.strokeStyle = 'rgba(28,18,9,.6)'; c.lineWidth = 1;
          for (var pl = 1; pl <= 4; pl++) {
            var px2 = Sp.x + dw * pl / 5;
            c.beginPath(); c.moveTo(px2, Sp.y); c.lineTo(px2, Sp.y - hgt); c.stroke();
          }
          /* 쇠테 세 줄 */
          c.strokeStyle = 'rgba(214,186,136,.6)'; c.lineWidth = 2.6;
          [.3, .58, .84].forEach(function (f0) {
            c.beginPath();
            c.moveTo(Sp.x + 1, Sp.y - hgt * f0); c.lineTo(Ep.x - 1, Ep.y - hgt * f0);
            c.stroke();
          });
          /* 아치 */
          c.beginPath();
          c.moveTo(Sp.x + dw * .08, Sp.y);
          c.quadraticCurveTo(Sp.x + dw * .5, Sp.y - hgt * 1.1, Sp.x + dw * .92, Sp.y);
          c.closePath();
          c.fillStyle = 'rgba(8,5,3,.4)'; c.fill();
          c.strokeStyle = 'rgba(18,12,7,.85)'; c.lineWidth = 1.4; c.stroke();
        } else {
          var wg = null;
          try {
            wg = c.createLinearGradient(0, Sp.y, 0, Sp.y - hgt);
            wg.addColorStop(0, '#332f28'); wg.addColorStop(.5, '#565045'); wg.addColorStop(1, '#665f52');
          } catch (e) { wg = '#585349'; }
          c.fillStyle = wg; c.fill();
          c.strokeStyle = 'rgba(14,11,8,.8)'; c.lineWidth = 1; c.stroke();
          /* 돌 줄눈 */
          c.strokeStyle = 'rgba(10,8,6,.5)'; c.lineWidth = .9;
          var rows = 6;
          for (var r = 1; r < rows; r++) {
            var hh = hgt * r / rows;
            c.beginPath(); c.moveTo(Sp.x, Sp.y - hh); c.lineTo(Ep.x, Ep.y - hh); c.stroke();
          }
          for (var r2 = 0; r2 < rows; r2++) {
            var h0 = hgt * r2 / rows, h1 = hgt * (r2 + 1) / rows;
            for (var j2 = 0; j2 < 3; j2++) {
              var tt2 = (j2 + (r2 % 2 ? .5 : .1)) / 3;
              if (tt2 <= .06 || tt2 >= .94) continue;
              c.beginPath();
              c.moveTo(Sp.x + dw * tt2, Sp.y - h0);
              c.lineTo(Sp.x + dw * tt2, Sp.y - h1);
              c.stroke();
            }
          }
        }
        /* 위쪽 면 (성벽 위 길) */
        c.beginPath();
        c.moveTo(Wp.x, Wp.y - hgt); c.lineTo(Np.x, Np.y - hgt);
        c.lineTo(Ep.x, Ep.y - hgt); c.lineTo(Sp.x, Sp.y - hgt);
        c.closePath();
        c.fillStyle = gate ? '#4a3319' : '#5c574c';
        c.fill();
        c.strokeStyle = 'rgba(14,11,8,.7)'; c.lineWidth = 1; c.stroke();
        /* 성가퀴: 앞면 위에 두 개 */
        if (!gate) {
          var mh = Math.round(hgt * .3), mw = dw * .34;
          for (var m = 0; m < 2; m++) {
            var g0 = (m + .16) / 2, g1 = (m + .68) / 2;
            var x0 = Sp.x + dw * g0, y0 = Sp.y - hgt + (Ep.y - Sp.y) * g0;
            var x1 = Sp.x + dw * g1, y1 = Sp.y - hgt + (Ep.y - Sp.y) * g1;
            c.beginPath();
            c.moveTo(x0, y0); c.lineTo(x1, y1);
            c.lineTo(x1, y1 - mh); c.lineTo(x0, y0 - mh);
            c.closePath();
            c.fillStyle = '#6b6558'; c.fill();
            c.strokeStyle = 'rgba(14,11,8,.65)'; c.lineWidth = .9; c.stroke();
            /* 위쪽 면 */
            c.beginPath();
            c.moveTo(x0, y0 - mh); c.lineTo(x1, y1 - mh);
            c.lineTo(x1 + (Np.x - Wp.x) * .3, y1 - mh - (Np.y - Wp.y) * .3);
            c.lineTo(x0 + (Np.x - Wp.x) * .3, y0 - mh - (Np.y - Wp.y) * .3);
            c.closePath();
            c.fillStyle = '#726c5f'; c.fill();
            c.strokeStyle = 'rgba(14,11,8,.6)'; c.lineWidth = .9; c.stroke();
          }
        }
        c.restore();
      }
    }
  };

  try {
    var _p = window.TAC.__paint;
    if (_p && !_p.__v37) {
      window.TAC.__paint = function (c, B, fw, fh) {
        _p.apply(this, arguments);
        try { V37.paint(c, B, fw, fh); } catch (e) { window.__v37paint = String(e && e.message || e); }
      };
      window.TAC.__paint.__v37 = 1;
    }
  } catch (e) { }

  /* ══ 5. 확인용 ══════════════════════════════════════════════ */
  V37.battleFacts = function () {
    var B = UI.battle, sg = B && B.v37siege;
    return {
      siege: !!sg, wall: sg ? sg.wall : 0, gateHp: sg ? sg.gateHp : 0,
      gateCell: sg ? (B.tac ? B.tac.ter[sg.gate.y][sg.gate.x] : '') : '',
      archers: sg ? sg.archers.length : 0,
      archersAlive: sg ? sg.archers.filter(function (i) { return (B.foes[i] || {}).hp > 0; }).length : 0,
      broken: sg ? !!sg.broken : false,
      foes: B && B.foes ? B.foes.length : 0,
      tile: !!(document.querySelector('.hgrid .tile.gate')),
      chip: (function () { var e = document.querySelector('.v37sgchip'); return e ? e.textContent : ''; })()
    };
  };
  window.V37 = V37;
})();
