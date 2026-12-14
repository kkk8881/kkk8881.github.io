/* ── v37: 벼림 품질 · 자루(개체)별 강화와 손질 ─────────────────
   《워테일즈》·《배틀 브라더스》처럼 대장간 일이 사람 손끝을 탄다.
   · 대장장이 숙련이 오르면 벼림에서 예리·명품이 나올 확률이 오른다.
   · 같은 이름의 무기라도 자루마다 품질·벼림 단계·손질 상태가 따로 남는다.
     (예전에는 아이템 이름 하나에 다 같이 붙어, 한 자루를 벼리면
      같은 이름의 모든 자루가 함께 벼려진 것으로 셈해졌다.)
   v36의 벼림 값·힘 반영은 그대로 잇는다. */
(function () {
  'use strict';
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var V37 = window.V37 = window.V37 || {};
  function S() {
    if (!window.G) return null;
    if (!G.v37) G.v37 = {};
    var s = G.v37;
    if (!s.pieces) s.pieces = {};
    if (!s.worn) s.worn = {};
    if (s.smith == null) s.smith = 0;
    if (s.uid == null) s.uid = 1;
    return s;
  }
  V37.state = S;

  /* 품질: 하급 · 일반 · 예리 · 명품 */
  var QS = ['하급', '일반', '예리', '명품'];
  var QP = { '하급': '조잡한 ', '일반': '', '예리': '예리한 ', '명품': '명품 ' };
  var QMAP = { '하급': '하급', '일반': '보통', '예리': '상급', '명품': '명품' };   /* 기존 품질 눈금 */
  var QBACK = { '하급': '하급', '보통': '일반', '상급': '예리', '명품': '명품', '전설': '명품' };
  var QN = { '하급': 0, '일반': 1, '예리': 2, '명품': 3 };
  var QCLS = { '하급': 'q1', '일반': 'q1', '예리': 'q2', '명품': 'q3' };
  V37.qualities = QS;
  V37.QUAL = QN;

  function isGear(id) {
    var it = window.ITEMS && ITEMS[id];
    return !!(it && (it.kind === '무기' || it.kind === '방어구' || it.kind === '장신구'));
  }
  function baseName(it) {
    if (!it) return '';
    if (!it.__v37base) it.__v37base = String(it.name || '').replace(/^(조잡한 |예리한 |명품 )/, '').replace(/^벼려진 /, '').replace(/ \+\d+$/, '');
    return it.__v37base;
  }
  V37.baseName = baseName;

  /* ── 자루(개체) ─────────────────────────────── */
  function newPiece(id, from) {
    var s = S(), it = window.ITEMS && ITEMS[id];
    var p = { u: 'g' + (s.uid++), b: id, q: '일반', lv: 0, cond: 100 };
    if (from) { p.q = from.q || '일반'; p.lv = from.lv || 0; p.cond = from.cond == null ? 100 : from.cond; }
    return p;
  }
  function countOf(id) {
    var n = 0;
    try { n += (G.bag && G.bag[id]) || 0; } catch (e) { }
    ['weapon', 'armor', 'charm'].forEach(function (k) { if (G.equip && G.equip[k] === id) n++; });
    return n;
  }
  /* 가진 만큼 자루를 맞춘다 (사고 팔면 저절로 늘고 준다) */
  function ensure() {
    var s = S(); if (!s) return;
    var seen = {};
    Object.keys(window.ITEMS || {}).forEach(function (id) {
      if (!isGear(id)) return;
      var n = countOf(id);
      var arr = s.pieces[id] || (s.pieces[id] = []);
      if (!n) { if (arr.length) { var keep = []; arr.forEach(function (p) { if (isWorn(p.u)) keep.push(p); }); s.pieces[id] = keep; } return; }
      seen[id] = 1;
      while (arr.length < n) {
        var p = newPiece(id);
        /* v36 벼림·옛 품질·손질 값을 첫 자루에 물려받는다 */
        if (arr.length === 0) {
          try { p.lv = cl(V36lv(id), 0, 5); } catch (e) { }
          try { p.q = QBACK[G.qual && G.qual[id]] || '일반'; } catch (e) { }
          try { p.cond = V34cond(id); } catch (e) { }
        }
        arr.push(p);
      }
      while (arr.length > n) {
        var idx = -1;
        for (var i = arr.length - 1; i >= 0; i--) { if (!isWorn(arr[i].u)) { idx = i; break; } }
        if (idx < 0) break;
        arr.splice(idx, 1);
      }
    });
    Object.keys(s.pieces).forEach(function (id) { if (!seen[id] && !s.pieces[id].length) delete s.pieces[id]; });
    /* 착용 자루 정하기 */
    ['weapon', 'armor', 'charm'].forEach(function (slot) { pickWorn(slot, false); });
  }
  function V36lv(id) { try { return window.V36 && V36.lv ? V36.lv(id) : 0; } catch (e) { return 0; } }
  function V34cond(id) { try { return window.V34 && V34.cond ? V34.cond(id) : 100; } catch (e) { return 100; } }
  function piecesOf(id) { var s = S(); return (s && s.pieces[id]) || []; }
  function allPieces() {
    var s = S(), out = [];
    Object.keys((s && s.pieces) || {}).forEach(function (id) {
      (s.pieces[id] || []).forEach(function (p) { out.push(p); });
    });
    return out;
  }
  function byUid(u) {
    var s = S(); if (!s) return null;
    var found = null;
    Object.keys(s.pieces).forEach(function (id) {
      (s.pieces[id] || []).forEach(function (p) { if (p.u === u) found = p; });
    });
    return found;
  }
  function isWorn(u) { var s = S(); if (!s || !s.worn) return false; return s.worn.weapon === u || s.worn.armor === u || s.worn.charm === u; }
  function score(p) { return (p.lv || 0) * 10 + (QN[p.q] || 1) * 6 + (p.cond || 100) * .1; }
  function pickWorn(slot, force) {
    var s = S(); if (!s) return null;
    var id = G.equip && G.equip[slot];
    if (!id || !isGear(id)) { delete s.worn[slot]; return null; }
    var arr = piecesOf(id); if (!arr.length) return null;
    var cur = s.worn[slot] ? byUid(s.worn[slot]) : null;
    if (cur && cur.b === id && !force) return cur;
    var best = arr[0];
    arr.forEach(function (p) { if (score(p) > score(best)) best = p; });
    s.worn[slot] = best.u;
    return best;
  }
  function wornOf(slot) {
    var s = S(); if (!s) return null;
    var id = G.equip && G.equip[slot];
    if (!id) return null;
    var u = s.worn[slot], p = u ? byUid(u) : null;
    if (p && p.b === id) return p;
    return pickWorn(slot, true);
  }
  function pieceForId(id) {
    /* 그 아이템을 입고 있으면 입은 자루, 아니면 가장 좋은 자루 */
    var s = S(); if (!s) return null;
    var slots = ['weapon', 'armor', 'charm'];
    for (var i = 0; i < slots.length; i++) {
      if (G.equip && G.equip[slots[i]] === id) return wornOf(slots[i]);
    }
    var arr = piecesOf(id); if (!arr.length) return null;
    var best = arr[0];
    arr.forEach(function (p) { if (score(p) > score(best)) best = p; });
    return best;
  }
  V37.piecesOf = piecesOf;
  V37.pieceForId = pieceForId;
  V37.wornOf = wornOf;
  V37.pieceLabel = function (p) {
    if (!p) return '';
    var it = window.ITEMS && ITEMS[p.b];
    var nm = baseName(it);
    var pre = QP[p.q] || '';
    /* 일반 품질은 v36의 이름 그대로: 벼린 만큼만 '벼려진 … +n' */
    if (!pre && (p.lv || 0) > 0) pre = '벼려진 ';
    var s = pre + nm;
    if (p.lv > 0) s += ' +' + p.lv;
    if (p.nick) s += ' 「' + p.nick + '」';
    return s;
  };

  /* ── 이름·힘을 자루에 맞춘다 ─────────────────── */
  function applyAll() {
    var s = S(); if (!s) return;
    Object.keys(s.pieces).forEach(function (id) {
      var it = window.ITEMS && ITEMS[id]; if (!it) return;
      var p = pieceForId(id);
      if (!p) { it.name = baseName(it); return; }
      it.name = V37.pieceLabel(p);
      /* v36 쪽 값도 자루에 맞춰 둔다 (공격·방어 힘 반영) */
      if (G.v36 && G.v36.forge) G.v36.forge[id] = p.lv || 0;
      if (G.qual) G.qual[id] = QMAP[p.q] || '보통';
    });
  }
  V37.refresh = function () {
    try { ensure(); } catch (e) { }
    try { applyAll(); } catch (e) { }
  };

  /* ── 대장장이 숙련 ─────────────────────────── */
  function smithXp() { var s = S(); return (s && s.smith) || 0; }
  function smithLv() { return cl(1 + Math.floor(smithXp() / 3), 1, 10); }
  function odds(lv) {
    var L = lv == null ? smithLv() : lv;
    var master = .02 + L * .012;                  /* 명품 3.2% ~ 14% */
    var keen = .12 + L * .025;                    /* 예리 14.5% ~ 37% */
    var rough = Math.max(.02, .14 - L * .014);    /* 하급 12.6% ~ 2% */
    return { master: cl(master, 0, .2), keen: cl(keen, 0, .45), rough: cl(rough, .02, .16) };
  }
  V37.smithLv = smithLv;
  V37.smithXp = smithXp;
  V37.odds = odds;
  function rollQuality(cur) {
    var o = odds(), r = Math.random();
    var q = '일반';
    if (r < o.master) q = '명품';
    else if (r < o.master + o.keen) q = '예리';
    else if (r > 1 - o.rough) q = '하급';
    if ((QN[q] || 1) < (QN[cur] || 1)) return cur;   /* 이미 좋은 품질이면 내려가지 않는다 */
    return q;
  }

  /* ── 벼림 ─────────────────────────────────── */
  function forgeCost(p) {
    var lv = p ? p.lv || 0 : 0;
    return { ore: 2 + lv * 2, gold: 60 + lv * 80 };
  }
  function hasForge() { try { return !!(REG[G.place] && REG[G.place].forge); } catch (e) { return false; } }
  V37.hasForge = hasForge;
  V37.cost = forgeCost;
  ACT.v37Temper = function (uid) {
    ensure();
    var p = byUid(uid);
    if (!p) { toast('그 자루가 없다'); return false; }
    if (!hasForge()) { toast('여기엔 대장간이 없다 · 대장간이 있는 마을로 가라'); return false; }
    if (!isGear(p.b)) { toast('벼릴 수 있는 장비가 아니다'); return false; }
    if ((p.lv || 0) >= 5) { toast('더 벼릴 수 없다 · +5가 끝이다'); return false; }
    var c = forgeCost(p);
    if ((G.bag.ore || 0) < c.ore) { toast('철광석 ' + c.ore + '개가 필요하다 · 가진 철광석 ' + (G.bag.ore || 0)); return false; }
    if ((G.gold || 0) < c.gold) { toast('금화 ' + c.gold + '이 필요하다'); return false; }
    takeItem('ore', c.ore); gold(-c.gold);
    p.lv = (p.lv || 0) + 1;
    var before = p.q;
    p.q = rollQuality(p.q);
    var s = S();
    s.smith += (p.q === '명품' ? 2 : p.q === '예리' ? 1 : 1);
    try { advance(1); } catch (e) { }
    try { if (window.sfx) sfx('anvil', { gain: .55 }); } catch (e) { }
    V37.refresh();
    var up = (QN[p.q] || 1) > (QN[before] || 1);
    toast(es(V37.pieceLabel(p)) + ' · ' + (up ? p.q + '이 나왔다! · ' : '') + '숙련 ' + smithLv() + '단계');
    if (up) { try { if (window.deed) deed('good', 2); } catch (e) { } }
    try { render(); } catch (e) { }
    return true;
  };
  /* 이 자루를 쓴다 */
  ACT.v37Wear = function (uid) {
    ensure();
    var p = byUid(uid); if (!p) return;
    var it = ITEMS[p.b] || {};
    var slot = it.kind === '무기' ? 'weapon' : it.kind === '방어구' ? 'armor' : 'charm';
    G.equip[slot] = p.b;
    S().worn[slot] = p.u;
    V37.refresh();
    toast(es(V37.pieceLabel(p)) + '을 쥐었다');
    try { render(); } catch (e) { }
  };
  /* 자루 손질 */
  ACT.v37Care = function (uid) {
    ensure();
    var p = byUid(uid); if (!p) return false;
    if (!hasForge()) { toast('여기엔 대장간이 없다 · 대장간이 있는 마을로 가라'); return false; }
    if ((p.cond || 100) >= 100) { toast('이미 좋은 상태다'); return false; }
    var cost = Math.round((100 - (p.cond || 0)) * .7) + 5;
    if ((G.gold || 0) < cost) { toast('손질값 ' + cost + '금화가 모자란다'); return false; }
    gold(-cost); p.cond = 100;
    try { advance(1); } catch (e) { }
    try { if (window.sfx) sfx('anvil', { gain: .45 }); } catch (e) { }
    toast(es(V37.pieceLabel(p)) + '을 손질했다 · 상태 100% · ' + cost + '금화');
    try { render(); } catch (e) { }
    return true;
  };
  V37.careCost = function (p) { return Math.round((100 - ((p && p.cond) || 0)) * .7) + 5; };

  /* ── v34 손질을 자루 기준으로 ───────────────── */
  try {
    if (window.V34) {
      var _cond = V34.cond;
      V34.cond = function (id) {
        var p = pieceForId(id);
        return p ? Math.round(p.cond == null ? 100 : p.cond) : _cond.apply(this, arguments);
      };
      var _setCond = V34.setCond;
      V34.setCond = function (id, v) {
        var p = pieceForId(id);
        if (p) { p.cond = cl(Math.round(v), 0, 100); return Math.round(p.cond); }
        return _setCond.apply(this, arguments);
      };
      V34.gearK = function (slot) {
        var id = G && G.equip ? G.equip[slot] : null; if (!id) return 1;
        var c = V34.cond(id);
        if (c >= 80) return 1;
        if (c >= 60) return .97;
        if (c >= 40) return .92;
        if (c >= 20) return .86;
        return .78;
      };
      V34.repairCost = function (id) { return Math.round((100 - V34.cond(id)) * .7) + 5; };
      V34.wearTick = function (n) {
        var out = [];
        ['weapon', 'armor'].forEach(function (k) {
          var id = G.equip[k]; if (!id || !ITEMS[id]) return;
          var p = wornOf(k); if (!p) return;
          var before = Math.round(p.cond == null ? 100 : p.cond);
          var drop = n || 1;
          if (k === 'weapon') drop = 1 + (chance(.35) ? 1 : 0);
          else drop = 1 + (chance(.5) ? 1 : 0) + (chance(.2) ? 1 : 0);
          p.cond = cl(before - drop, 0, 100);
          var now = Math.round(p.cond);
          if (before >= 40 && now < 40) out.push(ITEMS[id].name + '이(가) 무뎌졌다 · 상태 ' + now + '%');
          else if (before >= 70 && now < 70) out.push(ITEMS[id].name + '이(가) 닳기 시작했다 · 상태 ' + now + '%');
        });
        try {
          if (window.UI && UI.view === 'battle') {
            var sc = document.getElementById('screen');
            if (sc && sc.querySelector('.btl2')) battleChips(sc);
          }
        } catch (e) { }
        return out;
      };
      /* 숫돌·대장간 손질도 자루 기준으로 (v34의 옛 장부를 거치지 않는다) */
      V34.whet = function (id) {
        id = id || G.equip.weapon;
        var p = pieceForId(id);
        if (!p) { toast('갈 장비가 없다'); return false; }
        if ((G.bag['whetstone'] || 0) < 1) { toast('숫돌이 없다 · 상점에서 살 수 있다'); return false; }
        if ((p.cond || 100) >= 100) { toast(ITEMS[id].name + '은 이미 좋은 상태다'); return false; }
        takeItem('whetstone', 1);
        p.cond = cl((p.cond || 0) + 25, 0, 100);
        try { advance(1); } catch (e) { }
        toast('숫돌로 ' + ITEMS[id].name + '을 갈았다 · 상태 ' + Math.round(p.cond) + '%');
        try { render(); } catch (e) { }
        return true;
      };
      V34.repair = function (id) {
        id = id || G.equip.weapon;
        var p = pieceForId(id);
        if (!p || !ITEMS[id]) { toast('손질할 장비가 없다'); return false; }
        if (!hasForge()) { toast('여기엔 대장간이 없다 · 대장간이 있는 마을로 가라'); return false; }
        if ((p.cond || 100) >= 100) { toast(ITEMS[id].name + '은 이미 좋은 상태다'); return false; }
        var cost = V37.careCost(p);
        if ((G.gold || 0) < cost) { toast('손질값 ' + cost + '금화가 모자란다'); return false; }
        gold(-cost); p.cond = 100;
        try { advance(1); } catch (e) { }
        toast(ITEMS[id].name + '을 손질했다 · 상태 100% · ' + cost + '금화');
        try { if (window.sfx) sfx('anvil', { gain: .5 }); } catch (e) { }
        try { render(); } catch (e) { }
        return true;
      };
      V34.wearFacts = function () {
        var out = [];
        ['weapon', 'armor', 'charm'].forEach(function (k) {
          var id = G.equip[k]; if (!id || !ITEMS[id]) return;
          var p = wornOf(k);
          out.push({ slot: k, id: id, name: ITEMS[id].name, cond: p ? Math.round(p.cond) : 100, k: k === 'charm' ? 1 : V34.gearK(k), uid: p ? p.u : '' });
        });
        return out;
      };
    }
  } catch (e) { window.__v37v34 = String(e && e.message || e); }

  /* ── 대장간 벼림 탭 ─────────────────────────── */
  V37.forgeHtml = function () {
    ensure();
    var s = S();
    var forge = hasForge();
    var o = odds(), L = smithLv();
    var h = '<div class="card v37forgeCard v36forge"><h3>장비 벼림</h3>' +
      '<div class="v37smith"><div class="v37sline"><b>대장장이 숙련 ' + L + '단계</b><span>벼림 ' + smithXp() + '번</span></div>' +
      '<div class="v37sbar"><i style="width:' + Math.round(cl(smithXp() % 3 / 3 * 100, 0, 100)) + '%"></i></div>' +
      '<div class="v37odds"><span class="q1">하급 ' + Math.round(o.rough * 100) + '%</span><span>일반</span>' +
      '<span class="q2">예리 ' + Math.round(o.keen * 100) + '%</span><span class="q3">명품 ' + Math.round(o.master * 100) + '%</span></div>' +
      '<div class="small">숙련이 오를수록 좋은 품질이 나온다 · 품질은 자루마다 따로 남는다.</div></div>';
    h += '<div class="small">가진 철광석 ' + (G.bag.ore || 0) + ' · 금화 ' + (G.gold || 0) + (forge ? '' : ' · 대장간이 있는 마을에서 벼릴 수 있다') + '</div>';
    /* 장비별 자루 */
    var ids = Object.keys(s.pieces || {}).filter(function (id) { return (s.pieces[id] || []).length && ITEMS[id]; });
    ids.sort(function (a, b) {
      var A = ITEMS[a], B2 = ITEMS[b];
      var av = (G.equip.weapon === a || G.equip.armor === a || G.equip.charm === a) ? 1 : 0;
      var bv = (G.equip.weapon === b || G.equip.armor === b || G.equip.charm === b) ? 1 : 0;
      return (bv - av) || (A.kind === B2.kind ? 0 : A.kind === '무기' ? -1 : 1);
    });
    if (!ids.length) h += '<div class="small mt6">벼릴 장비가 없다 · 상점에서 사거나 대장간에서 만들라.</div>';
    var shown = 0;
    ids.forEach(function (id) {
      if (shown >= 8) return;
      (s.pieces[id] || []).forEach(function (p) {
        if (shown >= 8) return;
        shown++;
        var it = ITEMS[id], c = forgeCost(p), worn = isWorn(p.u);
        var can = forge && (p.lv || 0) < 5 && (G.bag.ore || 0) >= c.ore && (G.gold || 0) >= c.gold;
        var cond = Math.round(p.cond == null ? 100 : p.cond);
        var ccol = cond >= 70 ? '#7fbf6a' : cond >= 40 ? '#d8b054' : '#cf5a42';
        h += '<div class="v37piece' + (worn ? ' worn' : '') + '">' +
          '<div class="v37ptop"><b>' + es(V37.pieceLabel(p)) + '</b><span>' + (worn ? '쥐고 있다' : '가방') + '</span></div>' +
          '<div class="v37pmeta"><span class="' + (QCLS[p.q] || 'q1') + '">' + p.q + '</span>' +
          '<span>벼림 ' + (p.lv || 0) + ' / 5</span>' +
          '<span>손질 <i class="v37cond"><i style="width:' + cond + '%;background:' + ccol + '"></i></i> ' + cond + '%</span>' +
          '<span>' + (it.kind === '무기' ? '공격 ' + (it.atk || 0) : '방어 ' + (it.def || 0)) + '</span></div>' +
          '<div class="v37pacts">' +
          ((p.lv || 0) < 5
            ? '<button class="btn sm ' + (can ? 'gold' : 'ghost') + '" onclick="A(\'v37Temper\',\'' + p.u + '\')">+ ' + ((p.lv || 0) + 1) + '로 벼린다 · ' + c.ore + '철 · ' + c.gold + '금화</button>'
            : '<span class="small">+5 · 더 벼릴 수 없다</span>') +
          (worn ? '' : '<button class="btn sm" onclick="A(\'v37Wear\',\'' + p.u + '\')">이 자루를 쓴다</button>') +
          (cond < 100 ? '<button class="btn sm ' + (forge && G.gold >= V37.careCost(p) ? '' : 'ghost') + '" onclick="A(\'v37Care\',\'' + p.u + '\')">손질 · ' + V37.careCost(p) + '금화</button>' : '') +
          '</div></div>';
      });
    });
    h += '</div>';
    return h;
  };

  /* v36의 벼림 단추(A('v36Temper', id))도 쥔 자루를 벼리게 한다 */
  try {
    var _t36 = ACT.v36Temper;
    ACT.v36Temper = function (id) {
      try {
        ensure();
        var slot = null;
        if (G.equip) ['weapon', 'armor', 'charm'].forEach(function (k) { if (G.equip[k] === id) slot = k; });
        var p = slot ? wornOf(slot) : pieceForId(id);
        if (p) return ACT.v37Temper(p.u);
      } catch (e) { }
      return _t36 ? _t36.apply(this, arguments) : false;
    };
    ACT.v36Temper.__v37 = 1;
  } catch (e) { }

  /* 대장간 화면: v36 벼림 판을 v37 판으로 바꾼다 */
  try {
    var _forge = VIEWS.forge;
    if (_forge && !_forge.__v37) {
      VIEWS.forge = function (sc) {
        var r = _forge.apply(this, arguments);
        try {
          if (UI.forgeTab !== '벼림') return r;
          var pad = sc.querySelector('.pad'); if (!pad) return r;
          var old = pad.querySelector('.v36forgehost, .v36forge');
          var host = document.createElement('div');
          host.className = 'v37forgehost';
          host.innerHTML = V37.forgeHtml();
          if (old && old.parentNode) old.parentNode.replaceChild(host, old);
          else {
            var row = null;
            Array.prototype.forEach.call(pad.querySelectorAll('.row'), function (rr) { if (!row && rr.querySelector('button.pill')) row = rr; });
            if (row && row.nextSibling) pad.insertBefore(host, row.nextSibling); else pad.appendChild(host);
          }
        } catch (e) { window.__v37forgeErr = String(e && e.message || e); }
        return r;
      };
      VIEWS.forge.__v37 = 1;
    }
  } catch (e) { }

  /* 상태 화면 장비 줄에도 자루 이름이 그대로 (ITEMS 이름을 자루에 맞추므로 자동) */

  /* 저장을 불러오거나 새로 시작하면 자루를 다시 맞춘다 */
  try {
    if (window.render && !window.render.__v37p) {
      var _rd = window.render;
      window.render = function () {
        try { if (G && G.v37 && G.v37.pieces) V37.refresh(); } catch (e) { }
        return _rd.apply(this, arguments);
      };
      window.render.__v37p = 1;
    }
    if (window.load && !window.load.__v37p) {
      var _ld = window.load;
      window.load = function () { var r = _ld.apply(this, arguments); try { V37.refresh(); } catch (e) { } return r; };
      window.load.__v37p = 1;
    }
    if (window.ACT && ACT.crStart && !ACT.crStart.__v37p) {
      var _cr = ACT.crStart;
      ACT.crStart = function () { var r = _cr.apply(this, arguments); try { V37.refresh(); } catch (e) { } return r; };
      ACT.crStart.__v37p = 1;
    }
  } catch (e) { }

  V37.forgeFacts = function () {
    ensure();
    var s = S(), out = [];
    Object.keys(s.pieces || {}).forEach(function (id) {
      (s.pieces[id] || []).forEach(function (p) {
        out.push({ u: p.u, id: id, q: p.q, lv: p.lv, cond: Math.round(p.cond), worn: isWorn(p.u), name: V37.pieceLabel(p) });
      });
    });
    return { smith: smithXp(), lv: smithLv(), odds: odds(), pieces: out };
  };
  window.V37 = V37;
})();
