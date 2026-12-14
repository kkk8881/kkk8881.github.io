/* ── v39: 항구를 실제 대륙 판도에 붙이고 · 등선이 백병전으로 이어진다 ──────
   1) v38은 항구의 나라를 지역 이름 해시(kingdomFor)로 정해, 대륙 지도에 칠해진
      세력과 어긋날 수 있었다. v39는 worldmap의 세력(FACTIONS)과 고장 영역을
      먼저 보고, 그 세력에 맞는 나라(KINGDOMS)로 항구의 법을 정한다.
   2) 해전의 '등선'이 곧바로 끝나던 것을, 적 갑판 위 백병전으로 잇는다.
      고용한 호위선 병사와 내 선원이 실제로 아군으로 함께 오르고,
      이기면 적선을 나포한다. */
(function () {
  'use strict';
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(n) { return Math.round(n || 0).toLocaleString('ko-KR'); }
  function chance(p) { return Math.random() < p; }
  var V39 = window.V39 = window.V39 || {};
  function V38() { return window.V38 || null; }
  function port(id) { try { return window.portById ? portById(id) : null; } catch (e) { return null; } }

  /* ── 1. 판도 ↔ 나라 ─────────────────────────────────── */
  /* 대륙 세력(FACTIONS) → 나라(KINGDOMS). 지도에 칠해진 세력이 법을 정한다. */
  var FAC_KINGDOM = {
    arden: 'asis', salt: 'mar', frost: 'noel', rock: 'kain',
    ash: 'has', free: 'eren', iron: 'beren', bog: 'doro'
  };
  var FAC_REGION = {};   /* 세력 → 대표 고장 (지도 이름표와 같은 자리) */
  function factionOfRegion(region) {
    try { if (window.factionOf) { var f = factionOf(region); if (f) return f; } } catch (e) { }
    /* 그 고장에 성이 있으면 가장 많은 세력 */
    try {
      var all = window.makeCities ? makeCities() : [];
      var cnt = {}, best = 0, bid = '';
      all.forEach(function (c) {
        if (!c || c.region !== region) return;
        var ff = null; try { ff = factionOf(c.id); } catch (e) { }
        if (ff) cnt[ff.id] = (cnt[ff.id] || 0) + 1;
      });
      Object.keys(cnt).forEach(function (k) { if (cnt[k] > best) { best = cnt[k]; bid = k; } });
      if (bid) {
        var list = window.FACTIONS || [];
        for (var i = 0; i < list.length; i++) if (list[i].id === bid) return list[i];
      }
    } catch (e) { }
    return null;
  }
  V39.factionOfRegion = factionOfRegion;

  V39.portKingdomOf = function (pid) {
    var p = port(pid);
    if (!p) return null;
    var fac = factionOfRegion(p.region);
    var kid = (fac && FAC_KINGDOM[fac.id]) || (window.KINGDOM_BY_REGION || {})[p.region] || '';
    var k = null;
    try { if (kid && window.kingdomById) k = kingdomById(kid); } catch (e) { k = null; }
    if (!k) { try { k = window.kingdomFor ? kingdomFor(p.region) : null; } catch (e) { k = null; } }
    if (!k && window.KINGDOMS && KINGDOMS.length) k = KINGDOMS[0];
    return { kingdom: k, faction: fac, region: p.region, kid: kid || (k && k.id) };
  };
  /* 세력이 지도 어느 자리에 칠해져 있는지 (이름표·설명에 쓴다) */
  function regionNameOf(region) {
    try { return (window.REG && REG[region] && REG[region].name) || region; } catch (e) { return region; }
  }
  V39.portTerritory = function (pid) {
    var x = V39.portKingdomOf(pid);
    if (!x) return '';
    var bits = [];
    if (x.faction) bits.push(x.faction.name + ' 땅');
    if (x.kingdom) bits.push(x.kingdom.name + ' 법');
    return bits.join(' · ');
  };
  /* v38의 항구 나라 문을 이 판도로 바꾼다 */
  var PV = V38();
  if (PV) {
    PV.portKingdom = function (pid) {
      var x = V39.portKingdomOf(pid);
      if (!x || !x.kingdom) return null;
      return { id: x.kingdom.id, name: x.kingdom.name, form: x.kingdom.form };
    };
  }

  /* 바다 화면의 밀수 줄에 '어느 땅인지'를 함께 적는다 */
  try {
    if (window.VIEWS && VIEWS.sea && !VIEWS.sea.__v39t) {
      var _sea = VIEWS.sea;
      VIEWS.sea = function (sc) {
        var r = _sea.apply(this, arguments);
        try { terrNote(sc); } catch (e) { window.__v39seaT = String(e && e.message || e); }
        return r;
      };
      VIEWS.sea.__v39t = 1;
    }
  } catch (e) { }
  function terrNote(sc) {
    var wrap = sc && sc.querySelector('.v38smpwrap');
    if (!wrap) return;
    var routes = [];
    try { routes = V38() && V38().smugRoutes ? V38().smugRoutes(3) : []; } catch (e) { routes = []; }
    Array.prototype.forEach.call(wrap.querySelectorAll('.v38smrow'), function (row, i) {
      if (row.querySelector('.v39terr')) return;
      var x = routes[i]; if (!x) return;
      var txt = V39.portTerritory(x.to);
      if (!txt) return;
      var s = document.createElement('s');
      s.className = 'v39terr';
      s.textContent = '영토 · ' + txt;
      var host = row.firstElementChild || row;
      host.appendChild(s);
    });
  }
  /* 준비 창에도 그 항구가 어느 땅인지 */
  try {
    if (window.ACT && ACT.v38Prep && !ACT.v38Prep.__v39t) {
      var _prep = ACT.v38Prep;
      ACT.v38Prep = function (key) {
        var r = _prep.apply(this, arguments);
        try {
          var to = String(key || '').split('|')[1];
          var md = document.getElementById('modal');
          var kd = md && md.querySelector('.v38kd');
          if (kd && !kd.querySelector('.v39terr')) {
            var s = document.createElement('s');
            s.className = 'v39terr';
            s.textContent = '대륙 영토 · ' + V39.portTerritory(to);
            kd.appendChild(s);
          }
        } catch (e) { }
        return r;
      };
      ACT.v38Prep.__v39t = 1;
    }
  } catch (e) { }

  /* ── 2. 등선 → 갑판 백병전 ───────────────────────────── */
  var DECK = {
    pirate: { n: '해적 갑판병', art: 'img/btl/pirate.png', name: '해적', hp: 1, atk: 1 },
    navy: { n: '군선 수병', art: 'img/btl/ally-guard.png', name: '군선', hp: 1.15, atk: 1.1 },
    merchant: { n: '상선 선원', art: 'img/btl/villager-m.png', name: '상선', hp: .85, atk: .85 },
    monster: { n: '바다 괴물', art: 'img/btl/golem.png', name: '괴물', hp: 1.3, atk: 1.15 }
  };
  function mkDeckMon(kind, tier) {
    var d = DECK[kind] || DECK.pirate;
    var lv = cl(3 + tier * 4, 3, 40);
    var id = 'v39deck_' + (DECK[kind] ? kind : 'pirate');
    var base = {
      id: id, name: d.n, lv: lv,
      hp: Math.round((22 + tier * 12) * d.hp), atk: Math.round((6 + tier * 3) * d.atk),
      def: 2 + tier, agi: 6 + Math.round(tier * .8), exp: 8 + tier * 6, gold: 6 + tier * 3,
      moves: [{ n: '칼을 내리친다', t: 'atk', m: 1.05 }, { n: '어깨로 밀친다', t: 'atk', m: .92 }, { n: '방패로 받아낸다', t: 'def', m: 1 }],
      drops: [['salt', 1]], capturable: true, rank: '일반', art: d.art,
      family: '인간', desc: '갑판에서 맞서는 ' + d.name + ' 병사.'
    };
    if (!window.MON[id]) window.MON[id] = base;
    else window.MON[id] = base;
    return id;
  }
  function crewAllies() {
    var out = [];
    var c = (window.G && G.sea && G.sea.crew) || {};
    var n = 0;
    if (c.boatswain > 0) n += 1;
    if ((c.gunner || 0) > 0 || (c.sailor || 0) > 0 || (c.cook || 0) > 0) n += 1;
    n = cl(n, 0, 2);
    for (var i = 0; i < n; i++) out.push({ kind: 'guest', id: 'v39crew' + i, name: '내 선원 ' + (i + 1), hp: 22, maxHp: 22, atk: 6, def: 2, morale: 60, v39kind: 'crew' });
    return out;
  }
  function escortAllies() {
    var out = [];
    var esc = null; try { esc = V38() && V38().escortOf ? V38().escortOf() : null; } catch (e) { esc = null; }
    if (!esc || esc.hp <= 0) return { list: out, esc: null };
    var n = esc.kind === 'large' ? 2 : 1;
    for (var i = 0; i < n; i++) {
      out.push({
        kind: 'guest', id: 'v39esc' + i,
        name: (esc.kind === 'large' ? '대형' : '소형') + ' 호위선 병사 ' + (n > 1 ? (i + 1) : ''),
        hp: esc.kind === 'large' ? 30 : 22, maxHp: esc.kind === 'large' ? 30 : 22,
        atk: esc.kind === 'large' ? 9 : 7, def: esc.kind === 'large' ? 4 : 3, morale: 70, v39kind: 'escort'
      });
    }
    return { list: out, esc: esc };
  }
  /* 갑판전은 항구 배경으로 (뭍의 들판이 아니라) */
  try {
    if (window.VIEWS && VIEWS.battle && !VIEWS.battle.__v39deckbg) {
      var _vbd = VIEWS.battle;
      VIEWS.battle = function (sc) {
        var r = _vbd.apply(this, arguments);
        try {
          if (UI.v39deck) {
            var im = sc.querySelector('.btlbg img');
            if (im) im.setAttribute('src', 'img/bg/harbor.jpg');
            var box = sc.querySelector('.battle');
            if (box) box.setAttribute('data-btl', 'harbor');
          }
        } catch (e) { }
        return r;
      };
      VIEWS.battle.__v39deckbg = 1;
    }
  } catch (e) { }

  function startDeck(seaB) {
    var kind = (seaB.foe && seaB.foe.kind) || 'pirate';
    var tier = (seaB.foe && seaB.foe.tier) || 1;
    var cnt = cl(2 + Math.floor(tier / 2), 2, 4);
    /* 선원·호위선 병사를 먼저 세어 둔다 */
    var esc = escortAllies(), crew = crewAllies();
    var monId = mkDeckMon(kind, tier);
    UI.v39deck = { kind: kind, tier: tier, loot: 60 + tier * 40, esc: esc.esc, allies: crew.length + esc.list.length };
    try { startBattle(monId, { back: 'v39deck', count: cnt, keepLv: 1 }); } catch (e) { window.__v39deckErr = String(e); return; }
    var B = UI.battle;
    if (!B) return;
    esc.list.concat(crew).forEach(function (a) { B.allies.push(a); });
    B.back = 'v39deck';
    B.v39deck = 1;
    try {
      if (window.battleOrder) B.order = battleOrder();
    } catch (e) { }
    try {
      pushLog('적 갑판에 올랐다!', 'me');
      if (esc.list.length) pushLog((esc.esc.kind === 'large' ? '대형' : '소형') + ' 호위선 병사 ' + esc.list.length + '명이 함께 올랐다', 'me');
      if (crew.length) pushLog('내 선원 ' + crew.length + '명이 칼을 뽑았다', 'me');
    } catch (e) { }
    render();
  }
  /* 등선: 성공하면 곧바로 끝내지 않고 갑판 백병전으로 */
  try {
    if (window.ACT && ACT.seaBoard) {
      ACT.seaBoard = function () {
        var B = UI.sea;
        if (!B || B.done) return;
        var esc = null; try { esc = V38() && V38().escortOf ? V38().escortOf() : null; } catch (e) { }
        var p = .40 + ((G.sea.crew && G.sea.crew.boatswain) || 0) * .10 + (window.jobHas && jobHas('약탈') ? .15 : 0)
          + (G.stats.wins || 0) * .002 + (esc && esc.hp > 0 ? (esc.kind === 'large' ? .12 : .06) : 0);
        if (chance(cl(p, .2, .92))) {
          B.log.push(esc && esc.hp > 0 ? '호위선 병사가 앞장서 갑판에 올랐다!' : '등선에 성공했다!');
          try { render(); } catch (e) { }
          startDeck(B);
        } else {
          B.log.push('등선에 실패했다. 갑판이 흔들린다.');
          try { ACT.seaRam && 0; } catch (e) { }
          /* 실패하면 적의 반격 한 수 (원래 길과 같다) */
          try { window.__v39BoardFail = 1; } catch (e) { }
          try { if (window.render) render(); } catch (e) { }
          try { if (window.enemyTurn && 0) { } } catch (e) { }
          var st = null; try { st = shipStat(activeShip()); } catch (e) { }
          if (st) {
            var d = Math.max(1, Math.round(B.foe.atk * (B.formation === '방원진' ? .7 : 1) - st.def * .5));
            G.hp = Math.max(0, G.hp - Math.round(d * .5));
            try { activeShip().hp = Math.max(0, activeShip().hp - d); } catch (e) { }
            B.log.push(B.foe.name + '의 공격! 배가 ' + d + ' 피해를 입었다.');
            B.round++;
            if (G.hp <= 0 || (activeShip() && activeShip().hp <= 0)) { B.done = true; B.log.push('배가 부서진다 · 물러난다.'); }
          }
          try { render(); } catch (e) { }
        }
      };
      ACT.seaBoard.__v39 = 1;
    }
  } catch (e) { }

  /* 갑판전이 끝나면 바다로 돌아온다 */
  function deckWin(d) {
    var sea = UI.sea;
    if (!sea) return;
    sea.done = true;
    var loot = d.loot || 80;
    try { gold(loot); } catch (e) { }
    try { addItem('salt', 2); if (chance(.5)) addItem('silk', 1); } catch (e) { }
    G.stats.navalWins = (G.stats.navalWins || 0) + 1;
    sea.log.push('갑판을 쓸어냈다 · 적선을 나포했다 · 금화 ' + loot);
    try {
      var sp = null;
      var pool = ['s02', 's05', 's12', 's15', 's24'];
      var id = pool[Math.floor(Math.random() * pool.length)];
      sp = window.SHIP && SHIP[id];
      if (sp && G.sea.ships.length < 6) {
        G.sea.ships.push({ id: 'sh' + Date.now() + Math.floor(Math.random() * 99), shipId: sp.id, name: sp.name, hp: sp.def * 4 + 40, up: 0 });
        G.stats.shipsCaptured = (G.stats.shipsCaptured || 0) + 1;
        G.stats.shipsOwned = G.sea.ships.length;
        sea.log.push(sp.name + '을(를) 나포했다!');
      }
    } catch (e) { }
    if (sea.foe && sea.foe.kind === 'pirate') G.sea.infamy = (G.sea.infamy || 0) + 2;
    /* 호위선 병사가 다치면 호위선 체력도 준다 */
    try {
      var esc = V38() && V38().escortOf ? V38().escortOf() : null;
      if (esc && d.esc) { esc.hp = Math.max(0, esc.hp - 4); if (esc.hp <= 0) sea.log.push('호위선이 부서졌다'); }
    } catch (e) { }
    try { if (window.autoSave) autoSave(); } catch (e) { }
    try { if (window.achCheck) achCheck(); } catch (e) { }
    try { render(); } catch (e) { }
  }
  try {
    if (window.ACT && ACT.bEnd && !ACT.bEnd.__v39deck) {
      var _bEnd = ACT.bEnd;
      ACT.bEnd = function () {
        var d = UI.v39deck;
        if (!d) return _bEnd.apply(this, arguments);
        var B = UI.battle;
        var won = !!(B && B.won);
        UI.v39deck = null;
        UI.battle = null;
        try { if (window.autoSave) autoSave(); } catch (e) { }
        if (won) {
          try { deckWin(d); } catch (e) { }
          try { toast('갑판을 쓸어냈다 · 적선을 나포했다'); } catch (e) { }
          go('sea');
          return;
        }
        /* 갑판에서 밀려났다: 배만 상하고 바다로 돌아간다 */
        try {
          if (UI.sea) { UI.sea.done = true; UI.sea.log.push('갑판에서 밀려났다 · 배를 돌린다.'); }
          G.hp = Math.max(1, Math.round(hpMax() * .3));
        } catch (e) { }
        try { toast('갑판에서 밀려났다 · 배를 돌려 물러난다'); } catch (e) { }
        go('sea');
      };
      ACT.bEnd.__v39deck = 1;
    }
  } catch (e) { }
  /* 갑판전에서는 도망칠 수 없다 */
  try {
    if (window.ACT && ACT.bFlee && !ACT.bFlee.__v39deck) {
      var _flee = ACT.bFlee;
      ACT.bFlee = function () {
        if (UI.v39deck) { toast('갑판 위에서는 물러설 곳이 없다'); return; }
        return _flee.apply(this, arguments);
      };
      ACT.bFlee.__v39deck = 1;
    }
  } catch (e) { }

  V39.seaFacts3 = function () {
    var d = UI.v39deck || null;
    var esc = null; try { esc = V38() && V38().escortOf ? V38().escortOf() : null; } catch (e) { }
    var ports = [];
    try {
      (window.PORTS || []).slice(0, 6).forEach(function (p) {
        var x = V39.portKingdomOf(p.id);
        ports.push({ id: p.id, name: p.name, region: p.region, kingdom: x && x.kingdom ? x.kingdom.name : '', form: x && x.kingdom ? x.kingdom.form : '', fac: x && x.faction ? x.faction.name : '' });
      });
    } catch (e) { }
    return {
      ports: ports,
      territory: (function () { try { return V39.portTerritory((G.sea && activeShip()) ? 'p0' : 'p0'); } catch (e) { return ''; } })(),
      deck: d ? { kind: d.kind, tier: d.tier, allies: d.allies } : null,
      battleAllies: (UI.battle && UI.battle.allies || []).map(function (a) { return a.name; }),
      escort: esc ? { kind: esc.kind, hp: esc.hp } : null,
      terrRows: Array.prototype.map.call(document.querySelectorAll('.v39terr'), function (e) { return e.textContent; })
    };
  };
  window.V39 = V39;
})();
