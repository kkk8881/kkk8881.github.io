/* ── v38: 대장간 제작 ↔ 벼림 자루 하나로 · 자루 팔기/분해/별명 ───────────
   v37까지 대장간 제작(ACT.craft2)은 품질을 '하급/보통/상급/명품/전설'로 따로
   굴리고 G.qual[id] 에만 적어 두어, 벼림의 자루별 품질(하급/일반/예리/명품)과
   두 장부로 갈라져 있었다. v38은 제작도 벼림과 같은 네 눈금 하나로 굴리고,
   만든 물건이 곧바로 개체 자루로 들어가게 한다.
   · 자루마다 팔기(값) · 분해(철광석·재료 회수) · 별명 붙이기가 된다. */
(function () {
  'use strict';
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(n) { return Math.round(n || 0).toLocaleString('ko-KR'); }
  var V38 = window.V38 = window.V38 || {};
  function V37() { return window.V37 || null; }
  function S() { try { return V37().state(); } catch (e) { return null; } }
  var QN = { '하급': 0, '일반': 1, '예리': 2, '명품': 3 };

  /* ── 만든 물건을 곧바로 자루로 ─────────────────────── */
  function addPiece(id, q, note) {
    var s = S(); if (!s) return null;
    var it = window.ITEMS && ITEMS[id]; if (!it) return null;
    if (!s.pieces) s.pieces = {};
    var arr = s.pieces[id] || (s.pieces[id] = []);
    var p = { u: 'g' + (s.uid++), b: id, q: QN[q] == null ? '일반' : q, lv: 0, cond: 100, made: 1 };
    if (note) p.note = note;
    arr.push(p);
    return p;
  }
  V38.addPiece = addPiece;

  /* 만든 품질 굴리기: 벼림과 같은 눈금·같은 확률표를 쓴다 */
  function rollQ() {
    var L = 1;
    try { L = cl(V37().smithLv() + (window.jobHas && jobHas('제작') ? 2 : 0) + ((G.city && G.city.buildings && G.city.buildings.forge) ? 1 : 0), 1, 10); } catch (e) { L = 1; }
    var o = null;
    try { o = V37().odds(L); } catch (e) { o = { master: .04, keen: .16, rough: .1 }; }
    var r = Math.random();
    if (r < o.master) return '명품';
    if (r < o.master + o.keen) return '예리';
    if (r > 1 - o.rough) return '하급';
    return '일반';
  }
  V38.rollQ = rollQ;

  function hasForge() { try { return !!(window.REG && REG[G.place] && REG[G.place].forge); } catch (e) { return false; } }
  function isGearId(id) {
    var it = window.ITEMS && ITEMS[id];
    return !!(it && (it.kind === '무기' || it.kind === '방어구' || it.kind === '장신구'));
  }

  /* ── 대장간 제작 (품질 하나로 · 자루로 바로) ──────────── */
  try {
    ACT.craft2 = function (out, disc) {
      var list = window.CRAFT_RECIPES || [];
      var r = null;
      list.forEach(function (x) { if (x.out === out) r = x; });
      if (!r) return;
      var it = ITEMS[out]; if (!it) return;
      for (var m in r.need) if (!hasItem(m, r.need[m])) { toast((ITEMS[m] ? ITEMS[m].name : m) + ' ' + r.need[m] + '이(가) 필요하다'); return; }
      if (G.gold < r.gold) { toast('금화 ' + r.gold + '이 필요하다'); return; }
      if (window.bagCanAdd && !bagCanAdd(out, 1)) { toast('가방이 무거워 만들 물건을 담을 수 없다 · 짐을 줄이고 다시'); return; }
      for (var m2 in r.need) takeItem(m2, r.need[m2]);
      gold(-r.gold); advance(1);
      G.stats.crafted++;
      masteryUp('craft');
      var skill = G.mastery.craft + (jobHas('제작') ? 10 : 0) + (G.city.buildings.forge ? 8 : 0);
      var fail = cl(.2 - skill * .004, .02, .2);
      if (chance(fail)) { toast('만들다 실패했다 · 재료를 잃었다'); render(); return; }
      var q = isGearId(out) ? rollQ() : '일반';
      addItem(out, 1);
      var p = isGearId(out) ? addPiece(out, q) : null;
      if (!G.craftSeen) G.craftSeen = {};
      if (!G.craftSeen[out]) G.craftSeen[out] = { day: G.day, q: q };
      var nm = it.name;
      try { V37().refresh(); nm = (p ? V37().pieceLabel(p) : it.name); } catch (e) { }
      toast(nm + ' 완성 · ' + q + (p ? ' · 자루에 새로 들어갔다' : ''));
      try { if (window.deed && (q === '명품' || q === '예리')) deed('good', q === '명품' ? 2 : 1); } catch (e) { }
      achCheck(); render();
    };
    ACT.craft2.__v38 = 1;
  } catch (e) { window.__v38craft = String(e && e.message || e); }

  /* 장인에게 맡긴 것도 같은 눈금·같은 자루로 */
  try {
    ACT.artisanCraft = function (aid, out) {
      var a = null;
      (window.ARTISANS || []).forEach(function (x) { if (x.id === aid) a = x; });
      if (!a) return;
      var r = null;
      (window.CRAFT_RECIPES || []).forEach(function (x) { if (x.out === out) r = x; });
      if (!r || r.disc !== a.disc) { toast('그 장인이 다루는 분야가 아니다'); return; }
      if (G.gold < a.wage + r.gold) { toast('금화가 모자란다'); return; }
      if (window.bagCanAdd && !bagCanAdd(out, 1)) { toast('가방이 무거워 맡길 곳이 없다 · 짐을 줄이고 다시'); return; }
      for (var m in r.need) if (!hasItem(m, r.need[m])) { toast('재료가 모자란다'); return; }
      for (var m2 in r.need) takeItem(m2, r.need[m2]);
      gold(-(a.wage + r.gold)); advance(2);
      var q = '일반';
      if (chance(cl(.12 + a.skill * .012, .1, .3))) q = '예리';
      if (chance(cl(.02 + a.skill * .006, .02, .09))) q = '명품';
      addItem(out, 1);
      var p = isGearId(out) ? addPiece(out, q) : null;
      if (!G.craftSeen) G.craftSeen = {};
      if (!G.craftSeen[out]) G.craftSeen[out] = { day: G.day, q: q };
      try { V37().refresh(); } catch (e) { }
      toast(a.name + '이(가) ' + ITEMS[out].name + '을(를) 만들었다 · ' + q + (p ? ' · 그 자루가 내 가방에' : ''));
      achCheck(); render();
    };
    ACT.artisanCraft.__v38 = 1;
  } catch (e) { window.__v38art = String(e && e.message || e); }

  /* ── 자루 값 · 분해 값 ─────────────────────────────── */
  function piecePrice(p) {
    var it = (window.ITEMS && ITEMS[p.b]) || {};
    var base = it.sell || Math.max(1, Math.round((it.price || 20) * .5));
    var qm = { '하급': .8, '일반': 1, '예리': 1.6, '명품': 2.4 }[p.q] || 1;
    var cond = (p.cond == null ? 100 : p.cond) / 100;
    return Math.max(1, Math.round(base * qm * (1 + (p.lv || 0) * .25) * (.55 + .45 * cond)));
  }
  V38.piecePrice = piecePrice;
  function salvageOf(p) {
    var it = (window.ITEMS && ITEMS[p.b]) || {};
    var ore = 1 + (p.lv || 0) + (QN[p.q] >= 2 ? 1 : 0);
    var mat = it.kind === '무기' ? 'mn2' : it.kind === '방어구' ? 'mn2' : 'mn4';
    var matN = QN[p.q] >= 2 ? 2 : 1;
    return { ore: ore, mat: mat, matN: matN };
  }
  V38.salvageOf = salvageOf;

  function byUid(uid) {
    var s = S(); if (!s) return null;
    var out = null;
    Object.keys(s.pieces || {}).forEach(function (id) {
      (s.pieces[id] || []).forEach(function (p) { if (p.u === uid) out = p; });
    });
    return out;
  }
  function isWorn(uid) {
    var s = S(); if (!s || !s.worn) return false;
    return s.worn.weapon === uid || s.worn.armor === uid || s.worn.charm === uid;
  }
  function dropPiece(uid) {
    var s = S(); if (!s) return false;
    var done = false;
    Object.keys(s.pieces || {}).forEach(function (id) {
      var arr = s.pieces[id] || [];
      for (var i = arr.length - 1; i >= 0; i--) {
        if (arr[i].u === uid) { arr.splice(i, 1); done = true; break; }
      }
    });
    return done;
  }

  /* ── 팔기 ─────────────────────────────────────────── */
  ACT.v38SellPiece = function (uid) {
    try { V37().refresh(); } catch (e) { }
    var p = byUid(uid); if (!p) { toast('그 자루가 없다'); return false; }
    if (isWorn(uid)) { toast('쥐고 있는 자루는 팔 수 없다 · 다른 자루를 쥐어라'); return false; }
    if (!hasForge()) { toast('여기엔 대장간이 없다 · 대장간이 있는 마을로 가라'); return false; }
    if ((G.bag[p.b] || 0) < 1) { toast('가방에 그 물건이 없다'); return false; }
    var price = piecePrice(p);
    var label = ''; try { label = V37().pieceLabel(p); } catch (e) { label = ITEMS[p.b].name; }
    takeItem(p.b, 1);
    dropPiece(uid);
    gold(price);
    try { V37().refresh(); } catch (e) { }
    toast(es(label) + '을 ' + num(price) + '금화에 팔았다');
    try { render(); } catch (e) { }
    return true;
  };

  /* ── 분해: 철광석·광물 회수 ───────────────────────── */
  ACT.v38SalvagePiece = function (uid) {
    try { V37().refresh(); } catch (e) { }
    var p = byUid(uid); if (!p) { toast('그 자루가 없다'); return false; }
    if (isWorn(uid)) { toast('쥐고 있는 자루는 분해할 수 없다 · 다른 자루를 쥐어라'); return false; }
    if (!hasForge()) { toast('여기엔 대장간이 없다 · 대장간이 있는 마을로 가라'); return false; }
    if ((G.bag[p.b] || 0) < 1) { toast('가방에 그 물건이 없다'); return false; }
    var s = salvageOf(p);
    var label = ''; try { label = V37().pieceLabel(p); } catch (e) { label = ITEMS[p.b].name; }
    takeItem(p.b, 1);
    dropPiece(uid);
    addItem('ore', s.ore);
    if (s.mat && window.ITEMS && ITEMS[s.mat]) addItem(s.mat, s.matN);
    try { V37().refresh(); } catch (e) { }
    toast(es(label) + '을 분해해 철광석 ' + s.ore + (ITEMS[s.mat] ? ' · ' + ITEMS[s.mat].name + ' ' + s.matN : '') + '을 챙겼다');
    try { render(); } catch (e) { }
    return true;
  };

  /* ── 별명 ─────────────────────────────────────────── */
  ACT.v38NickOpen = function (uid) {
    var p = byUid(uid); if (!p) { toast('그 자루가 없다'); return; }
    var cur = p.nick || '';
    modal('<h3>자루에 별명을 붙인다</h3>' +
      '<div class="small">' + es(ITEMS[p.b].name) + ' · ' + p.q + ' · 벼림 ' + (p.lv || 0) + '</div>' +
      '<input id="v38nick" class="v38nickin" maxlength="10" placeholder="별명 (열 글자까지)" value="' + es(cur) + '">' +
      '<div class="row mt8" style="gap:6px"><button class="btn gold grow" onclick="A(\'v38NickSet\',\'' + uid + '\')">이 이름으로 부른다</button>' +
      '<button class="btn ghost" onclick="A(\'v38NickClear\',\'' + uid + '\')">지운다</button></div>' +
      '<button class="btn ghost wide mt6" onclick="closeModal()">그만둔다</button>');
    try { setTimeout(function () { var e = document.getElementById('v38nick'); if (e) e.focus(); }, 60); } catch (e) { }
  };
  ACT.v38NickSet = function (uid) {
    var p = byUid(uid); if (!p) { closeModal(); return; }
    var e = document.getElementById('v38nick');
    var raw = e ? String(e.value || '') : '';
    var nm = raw.replace(/[<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 10);
    if (!nm) { toast('별명을 적어라'); return; }
    p.nick = nm;
    try { V37().refresh(); } catch (e2) { }
    closeModal();
    toast('이 자루를 「' + es(nm) + '」이라 부른다');
    try { render(); } catch (e3) { }
  };
  ACT.v38NickClear = function (uid) {
    var p = byUid(uid); if (!p) { closeModal(); return; }
    delete p.nick;
    try { V37().refresh(); } catch (e) { }
    closeModal();
    toast('별명을 지웠다');
    try { render(); } catch (e) { }
  };

  /* 이름표에 별명이 함께 (예: 벼려진 전투 도끼 +3 「송곳니」) — V37.pieceLabel 이 붙인다 */

  /* ── 대장간 벼림 탭: 자루마다 팔기·분해·별명 ─────────── */
  V38.forgeHtml = function () {
    try { V37().refresh(); } catch (e) { }
    var s = S() || { pieces: {}, smith: 0 };
    var forge = hasForge();
    var o = null; try { o = V37().odds(); } catch (e) { o = { master: .04, keen: .16, rough: .1 }; }
    var L = 1, xp = 0;
    try { L = V37().smithLv(); xp = V37().smithXp(); } catch (e) { }
    var h = '<div class="card v37forgeCard v38forgeCard v36forge"><h3>장비 벼림 · 자루</h3>' +
      '<div class="v37smith"><div class="v37sline"><b>대장장이 숙련 ' + L + '단계</b><span>벼림 ' + xp + '번</span></div>' +
      '<div class="v37sbar"><i style="width:' + Math.round(cl(xp % 3 / 3 * 100, 0, 100)) + '%"></i></div>' +
      '<div class="v37odds"><span class="q1">하급 ' + Math.round(o.rough * 100) + '%</span><span>일반</span>' +
      '<span class="q2">예리 ' + Math.round(o.keen * 100) + '%</span><span class="q3">명품 ' + Math.round(o.master * 100) + '%</span></div>' +
      '<div class="small">제작도 벼림도 같은 네 눈금 · 품질은 자루마다 따로 남는다.</div></div>';
    h += '<div class="small">가진 철광석 ' + (G.bag.ore || 0) + ' · 금화 ' + num(G.gold || 0) + (forge ? '' : ' · 대장간이 있는 마을에서 벼릴 수 있다') + '</div>';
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
        var it = ITEMS[id], c = V37().cost(p), worn = isWorn(p.u);
        var can = forge && (p.lv || 0) < 5 && (G.bag.ore || 0) >= c.ore && (G.gold || 0) >= c.gold;
        var cond = Math.round(p.cond == null ? 100 : p.cond);
        var ccol = cond >= 70 ? '#7fbf6a' : cond >= 40 ? '#d8b054' : '#cf5a42';
        var price = piecePrice(p), sv = salvageOf(p);
        h += '<div class="v37piece' + (worn ? ' worn' : '') + '">' +
          '<div class="v37ptop"><b>' + es(V37().pieceLabel(p)) + '</b><span>' + (worn ? '쥐고 있다' : '가방') + '</span></div>' +
          '<div class="v37pmeta"><span class="' + ({ '하급': 'q1', '일반': 'q1', '예리': 'q2', '명품': 'q3' }[p.q] || 'q1') + '">' + p.q + '</span>' +
          '<span>벼림 ' + (p.lv || 0) + ' / 5</span>' +
          '<span>손질 <i class="v37cond"><i style="width:' + cond + '%;background:' + ccol + '"></i></i> ' + cond + '%</span>' +
          '<span>' + (it.kind === '무기' ? '공격 ' + (it.atk || 0) : '방어 ' + (it.def || 0)) + '</span>' +
          (p.made ? '<span class="v38made">내가 만든 자루</span>' : '') + '</div>' +
          '<div class="v37pacts">' +
          ((p.lv || 0) < 5
            ? '<button class="btn sm ' + (can ? 'gold' : 'ghost') + '" onclick="A(\'v37Temper\',\'' + p.u + '\')">+ ' + ((p.lv || 0) + 1) + '로 벼린다 · ' + c.ore + '철 · ' + c.gold + '금화</button>'
            : '<span class="small">+5 · 더 벼릴 수 없다</span>') +
          (worn ? '' : '<button class="btn sm" onclick="A(\'v37Wear\',\'' + p.u + '\')">이 자루를 쓴다</button>') +
          (cond < 100 ? '<button class="btn sm ' + (forge && G.gold >= V37().careCost(p) ? '' : 'ghost') + '" onclick="A(\'v37Care\',\'' + p.u + '\')">손질 · ' + V37().careCost(p) + '금화</button>' : '') +
          (worn ? '' : '<button class="btn sm ghost" onclick="A(\'v38SellPiece\',\'' + p.u + '\')">판다 · ' + num(price) + '금화</button>' +
            '<button class="btn sm ghost" onclick="A(\'v38SalvagePiece\',\'' + p.u + '\')">분해 · 철 ' + sv.ore + '</button>') +
          '<button class="btn sm ghost" onclick="A(\'v38NickOpen\',\'' + p.u + '\')">별명</button>' +
          '</div></div>';
      });
    });
    h += '</div>';
    return h;
  };
  try { V37().forgeHtml = V38.forgeHtml; } catch (e) { }

  V38.forgeFacts = function () {
    var s = S() || { pieces: {} }, out = [];
    Object.keys(s.pieces || {}).forEach(function (id) {
      (s.pieces[id] || []).forEach(function (p) {
        out.push({ u: p.u, id: id, q: p.q, lv: p.lv || 0, nick: p.nick || '', made: !!p.made, worn: isWorn(p.u), name: V37().pieceLabel(p), price: piecePrice(p), salvage: salvageOf(p) });
      });
    });
    return { lv: (V37() && V37().smithLv ? V37().smithLv() : 1), pieces: out };
  };
  window.V38 = V38;
})();
