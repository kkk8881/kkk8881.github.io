/* ── v36: 항구 무역로 · 항해의 해적/풍랑 · 무역 평판 ─────────────
   《대항해시대》처럼 값이 싼 항구에서 사서 비싼 항구에 판다.
   · 무역로: 지금 값으로 어디서 사 어디에 팔면 얼마가 남는지 한눈에.
   · 항해: 무역로를 따라 나서면 해적·풍랑을 실제로 만난다.
   · 무역 평판: 남기는 장사와 습격이 평판을 오르내리고, 그 평판이
     사는 값·파는 값·육지 장사에 이어져 붙는다. */
(function () {
  'use strict';
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(n) { return Math.round(n || 0).toLocaleString('ko-KR'); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function chance(p) { return Math.random() < p; }

  var V36 = window.V36 = window.V36 || {};
  function S() {
    if (!window.G) return null;
    if (!G.v36) G.v36 = {};
    if (G.v36.tradeRep == null) G.v36.tradeRep = 30;
    if (!G.v36.routes) G.v36.routes = [];
    return G.v36;
  }
  function rep() { var s = S(); return s ? Math.round(s.tradeRep) : 30; }
  function repBuy() { return cl(1 - (rep() - 30) * .0015, .93, 1.07); }
  function repSell() { return cl(1 + (rep() - 30) * .0015, .93, 1.07); }
  function pctTxt() {
    var b = Math.round((1 - repBuy()) * 100), sl = Math.round((repSell() - 1) * 100);
    var bt = b === 0 ? '그대로' : (b > 0 ? b + '% 싸게' : (-b) + '% 비싸게');
    var st = sl === 0 ? '그대로' : (sl > 0 ? sl + '% 높게' : (-sl) + '% 낮게');
    return '사는 값 ' + bt + ' · 파는 값 ' + st;
  }
  function addRep(d) {
    var s = S(); if (!s) return;
    s.tradeRep = cl(s.tradeRep + d, 0, 100);
  }
  V36.tradeRep = rep;
  V36.tradeRepBuy = repBuy;
  V36.tradeRepSell = repSell;
  V36.addTradeRep = addRep;

  function port(id) { try { return window.portById ? portById(id) : null; } catch (e) { return null; } }
  function hash(s) { var x = 2166136261; s = String(s || ''); for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = (x * 16777619) >>> 0; } return x >>> 0; }
  /* 항구마다·물건마다 값이 다르고, 그 항구가 내는 물건은 싸고 아닌 것은 비싸다.
     (기존 seaPrice는 항구 이름 길이만 보아 값이 거의 같았다 → v36에서 고친다) */
  if (window.seaPrice && !window.seaPrice.__v36) {
    var _sp = window.seaPrice;
    window.seaPrice = function (good, pid) {
      try {
        var it = window.ITEMS && ITEMS[good];
        if (!it) return _sp.apply(this, arguments);
        var base = it.price || 10;
        var h = hash((pid || '') + '|' + good + '|' + Math.floor(((G.day || 1) - 1) / 2));
        var v = .66 + (h % 1000) / 1000 * .84;      /* 0.66 ~ 1.50 */
        var p = port(pid);
        if (p && (p.goods || []).indexOf(good) >= 0) v *= .80;   /* 이 항구의 특산품은 싸다 */
        else v *= 1.1;                                            /* 아닌 것은 비싸다 */
        return Math.max(1, Math.round(base * v));
      } catch (e) { return _sp.apply(this, arguments); }
    };
    window.seaPrice.__v36 = 1;
  }
  function seaPrice(g, pid) { try { return window.seaPrice ? window.seaPrice(g, pid) : 10; } catch (e) { return 10; } }
  function knownPorts() {
    var g = (G && G.sea) ? G.sea : {};
    var ids = (g.ports || []).slice();
    if (!ids.length) ids = ['p0', 'p7', 'p12', 'p1'];
    return ids.filter(function (id) { return !!port(id); });
  }
  function goodsOf(p) {
    var out = {};
    (p.goods || []).concat(['grain', 'fish', 'salt', 'silk']).forEach(function (g) { if (window.ITEMS && ITEMS[g]) out[g] = 1; });
    return Object.keys(out);
  }
  /* 무역로 계산 */
  function routes(n) {
    var ids = knownPorts();
    if (ids.length < 4) { try { window.PORTS.slice(0, 6).forEach(function (p) { if (ids.indexOf(p.id) < 0) ids.push(p.id); }); } catch (e) { } }
    var out = [];
    if (ids.length < 2) return out;
    ids.forEach(function (a) {
      var pa = port(a); if (!pa) return;
      goodsOf(pa).forEach(function (g) {
        var buy = Math.max(1, Math.round(seaPrice(g, a) * repBuy()));
        ids.forEach(function (b) {
          if (a === b) return;
          var pb = port(b); if (!pb) return;
          var sell = Math.max(1, Math.round(seaPrice(g, b) * .8 * repSell()));
          var profit = sell - buy;
          var risk = Math.round(((pa.danger || 0) + (pb.danger || 0)) / 16 * 100) / 100 + .06;
          if (profit <= 0) return;
          out.push({ from: a, to: b, fromName: pa.name, toName: pb.name, good: g, goodName: (ITEMS[g] || {}).name || g, buy: buy, sell: sell, profit: profit, risk: risk, danger: ((pa.danger || 0) + (pb.danger || 0)) / 2 });
        });
      });
    });
    out.sort(function (x, y) { return (y.profit - x.profit) || (x.risk - y.risk); });
    /* 한 항구에서만 잔뜩 보이지 않게, 출발 항구를 골고루 섞는다 */
    var pick = [], usedFrom = {};
    out.forEach(function (x) {
      if (pick.length >= (n || 5)) return;
      if (usedFrom[x.from] >= 1) return;
      usedFrom[x.from] = (usedFrom[x.from] || 0) + 1;
      pick.push(x);
    });
    out.forEach(function (x) { if (pick.length < (n || 5) && pick.indexOf(x) < 0) pick.push(x); });
    return pick.slice(0, n || 5);
  }
  V36.routes = routes;

  function cargoUsed() { var n = 0; Object.keys(G.sea.goods || {}).forEach(function (g) { n += G.sea.goods[g] || 0; }); return n; }
  function cargoCap() {
    try {
      var s = window.activeShip ? activeShip() : null;
      if (!s) return 0;
      return shipStat(s).cargo;
    } catch (e) { return 0; }
  }

  function split(v) { var p = String(v || '').split('|'); return { a: p[0] || '', b: p[1] || '', c: p[2] || '' }; }
  var PEND = null;
  ACT.v36Route = function (key) {
    var k = split(key), from = k.a, to = k.b, good = k.c;
    try { if (window.seaInit) seaInit(); } catch (e) { }
    var ship = window.activeShip ? activeShip() : null;
    if (!ship) { toast('먼저 배를 구해야 한다'); return; }
    var pa = port(from), pb = port(to); if (!pa || !pb) return;
    var buy = Math.max(1, Math.round(seaPrice(good, from) * repBuy()));
    var cap = cargoCap() - cargoUsed();
    var qty = Math.max(0, Math.min(10, cap, Math.floor((G.gold || 0) / buy), 12));
    if (qty < 1) { toast('금화나 배의 짐칸이 모자란다'); return; }
    if (!G.sea.goods) G.sea.goods = {};
    gold(-buy * qty);
    G.sea.goods[good] = (G.sea.goods[good] || 0) + qty;
    /* 떠날 때 정한 값으로 팔러 간다 (가는 동안 날이 바뀌어도 약속한 값) */
    PEND = { from: from, to: to, good: good, buy: buy, qty: qty, sell: Math.max(1, Math.round(seaPrice(good, to) * .8 * repSell())) };
    try { advance(6); } catch (e) { }
    G.hunger = cl((G.hunger || 60) - ((G.sea.crew && G.sea.crew.cook) ? 4 : 6), 0, 100);
    G.fatigue = cl((G.fatigue || 0) + ((G.sea.crew && G.sea.crew.healer) ? 3 : 6), 0, 100);
    G.stats.voyages = (G.stats.voyages || 0) + 1;
    var risk = cl(((pa.danger || 0) + (pb.danger || 0)) / 18 + .05, .12, .62);
    var line = '<h3>' + es(pa.name) + ' → ' + es(pb.name) + '</h3>' +
      '<p class="lead">' + es((ITEMS[good] || {}).name || good) + ' ' + qty + '개를 ' + buy + '금화에 사서 싣고 떠났다.<br>' +
      '바다 위 위험 ' + Math.round(risk * 100) + '% · ' + es(pa.danger > 3 || pb.danger > 3 ? '거친 바다다' : '잔잔한 바다다') + '</p>';
    /* 풍랑 */
    if (chance(risk * .45)) {
      var dmg = Math.round(8 + risk * 30);
      try {
        ship.hp = Math.max(1, (ship.hp || 40) - dmg);
        G.hp = Math.max(1, G.hp - Math.round(dmg * .35));
      } catch (e) { }
      var lostN = Math.max(1, Math.round(qty * .2));
      G.sea.goods[good] = Math.max(0, (G.sea.goods[good] || 0) - lostN);
      qty -= lostN;
      line += '<p class="lead">풍랑을 만났다! 파도가 갑판을 쓸어 ' + lostN + '개를 잃고 배가 ' + dmg + '만큼 상했다.</p>';
      toast('풍랑 · 짐 ' + lostN + '개를 잃었다');
    }
    /* 해적 */
    if (chance(risk * .55)) {
      modal(line + '<p class="lead">해적 깃이 보인다. 배를 둘러싼다.</p>' +
        '<button class="btn ember wide mt8" onclick="closeModal();A(\'v36RouteFight\',\'' + from + '|' + to + '|' + good + '\')">해적과 싸운다</button>' +
        '<button class="btn wide mt6" onclick="closeModal();A(\'v36RouteJett\',\'' + from + '|' + to + '|' + good + '\')">짐을 버리고 달아난다</button>');
      return;
    }
    arrive(from, to, good, qty, line);
  };

  ACT.v36RouteFight = function (key) {
    var k = split(key), from = k.a, to = k.b;
    var tier = cl(Math.round(((port(from).danger || 0) + (port(to).danger || 0)) / 3), 1, 6);
    addRep(-1);
    try { window.startSeaBattle('pirate', tier); } catch (e) { }
    toast('해적과 붙었다 · 이기면 짐을 지켜 항구로 간다');
    /* 해전이 끝난 뒤 항구로 돌아오면 짐은 그대로다 (ACT.seaBattleEnd → 바다) */
  };
  ACT.v36RouteJett = function (key) {
    var k = split(key), from = k.a, to = k.b, good = k.c;
    var q = G.sea.goods[good] || 0;
    var drop = Math.max(1, Math.round(q * .35));
    G.sea.goods[good] = Math.max(0, q - drop);
    addRep(-1);
    var line = '<p class="lead">짐 ' + drop + '개를 바다에 던지고 겨우 빠져나왔다.</p>';
    arrive(from, to, good, (G.sea.goods[good] || 0), line);
  };
  function arrive(from, to, good, qty, head) {
    var pb = port(to) || { name: to, danger: 0 };
    var sell = (PEND && PEND.good === good && PEND.to === to) ? PEND.sell : Math.max(1, Math.round(seaPrice(good, to) * .8 * repSell()));
    var n = Math.min(G.sea.goods[good] || 0, qty);
    if (n < 1) {
      modal(head + '<p class="lead">팔 것이 남지 않았다.</p><button class="btn ghost wide mt10" onclick="closeModal();render()">닫기</button>');
      return;
    }
    G.sea.goods[good] = Math.max(0, (G.sea.goods[good] || 0) - n);
    if (G.sea.goods[good] <= 0) delete G.sea.goods[good];
    gold(sell * n);
    var startBuy = (PEND && PEND.good === good && PEND.from === from) ? PEND.buy : Math.max(1, Math.round(seaPrice(good, from) * repBuy()));
    var profit = (sell - startBuy) * n;
    PEND = null;
    G.stats.tradeProfit = (G.stats.tradeProfit || 0) + Math.max(0, profit);
    var dRep = profit > 0 ? cl(1 + Math.round(profit / 120), 1, 6) : -1;
    addRep(dRep);
    if (G.sea.ports.indexOf(to) < 0) G.sea.ports.push(to);
    try { if (window.autoSave) autoSave(); } catch (e) { }
    modal(head + '<h3>' + es(pb.name) + '에 닿았다</h3>' +
      '<p class="lead">' + es((ITEMS[good] || {}).name || good) + ' ' + n + '개를 ' + sell + '금화에 팔았다.<br>' +
      (profit >= 0 ? '남은 것 ' + num(profit) + '금화' : '손해 ' + num(-profit) + '금화') + '</p>' +
      '<div class="small">무역 평판 ' + rep() + ' · ' + pctTxt() + '</div>' +
      '<button class="btn gold wide mt10" onclick="closeModal();render()">항구로 돌아간다</button>');
  }

  /* ── 바다 화면: 무역 평판과 무역로 ─────────────────── */
  try {
    var _sea = VIEWS.sea;
    if (_sea && !_sea.__v36) {
      VIEWS.sea = function (sc) {
        var r = _sea.apply(this, arguments);
        try {
          var pad = sc.querySelectorAll('.pad');
          var host = pad.length ? pad[pad.length - 1] : sc.querySelector('.pad');
          if (host && !host.querySelector('.v36trade')) {
            var d = document.createElement('div');
            d.className = 'v36trade';
            var rs = routes(4);
            var h = '<div class="v36rep"><div class="row between"><b>무역 평판 ' + rep() + '</b><span class="small">' + pctTxt() + '</span></div>' +
              '<div class="v36repbar"><i style="width:' + rep() + '%"></i></div>' +
              '<div class="small">남기는 장사는 평판을 올리고, 해적질과 습격은 내린다. 평판은 육지 장사에도 이어진다.</div>' +
              '<div class="small">무역로는 가 본 항구와 소문으로 아는 항구의 값으로 센다.</div></div>';
            if (rs.length) {
              h += '<div class="sechead mt8"><span>무역로 · 지금 값</span></div><div class="v36routes">' + rs.map(function (x) {
                var q = Math.max(1, Math.min(10, cargoCap() - cargoUsed(), Math.floor((G.gold || 0) / x.buy)));
                return '<div class="v36route"><div class="v36rline"><b>' + es(x.fromName) + ' → ' + es(x.toName) + '</b><span class="small">' + es(x.goodName) + '</span></div>' +
                  '<div class="small">사는 값 ' + x.buy + ' · 파는 값 ' + x.sell + ' · 하나에 ' + (x.profit >= 0 ? '+' : '') + x.profit + '금화 · 위험 ' + Math.round(x.risk * 100) + '%</div>' +
                  '<button class="btn sm ' + (q > 0 ? 'gold' : 'ghost') + ' mt6" onclick="A(\'v36Route\',\'' + x.from + '|' + x.to + '|' + x.good + '\')">' + (q > 0 ? q + '개 싣고 항해한다' : '금화·짐칸 모자람') + '</button></div>';
              }).join('') + '</div>';
            } else {
              h += '<div class="small mt6">지금은 남는 길이 없다 · 다른 항구를 찾아가거나 날이 바뀌면 값을 다시 본다.</div>';
            }
            d.innerHTML = h;
            var sh0 = host.querySelector('.sechead');
            if (sh0 && sh0.parentNode === host) sh0.insertAdjacentElement('afterend', d);
            else host.insertBefore(d, host.firstChild);
          }
        } catch (e) { }
        return r;
      };
      VIEWS.sea.__v36 = 1;
    }
  } catch (e) { }

  /* ── 육지 장사에도 같은 평판이 이어진다 ───────────── */
  try {
    if (window.ACT && ACT.landSell && !ACT.landSell.__v36) {
      var _ls = ACT.landSell;
      ACT.landSell = function () {
        var r = _ls.apply(this, arguments);
        try { addRep(1); } catch (e) { }
        return r;
      };
      ACT.landSell.__v36 = 1;
    }
    var _tr = VIEWS.trade;
    if (_tr && !_tr.__v36) {
      VIEWS.trade = function (sc) {
        var r = _tr.apply(this, arguments);
        try {
          var pad = sc.querySelectorAll('.pad');
          var host = pad.length ? pad[pad.length - 1] : sc.querySelector('.pad');
          if (host && !host.querySelector('.v36lrep')) {
            var d = document.createElement('div');
            d.className = 'v36lrep';
            d.innerHTML = '<div class="v36rep"><div class="row between"><b>무역 평판 ' + rep() + '</b><span class="small">바다와 같은 평판</span></div>' +
              '<div class="v36repbar"><i style="width:' + rep() + '%"></i></div>' +
              '<div class="small">물건을 팔면 평판이 조금 오른다 · 평판이 높으면 항구에서 사고파는 값이 유리하다.</div>' +
              '<button class="btn sm ghost wide mt6" onclick="go(\'sea\')">바다 무역로 보기</button></div>';
            var sh1 = host.querySelector('.sechead');
            if (sh1 && sh1.parentNode === host) sh1.insertAdjacentElement('afterend', d);
            else host.insertBefore(d, host.firstChild);
          }
        } catch (e) { }
        return r;
      };
      VIEWS.trade.__v36 = 1;
    }
  } catch (e) { }

  /* 항구 교역에도 평판이 붙는다 */
  try {
    if (window.ACT && ACT.seaTradeBuy && !ACT.seaTradeBuy.__v36) {
      var _tb = ACT.seaTradeBuy;
      ACT.seaTradeBuy = function (good, price) { return _tb.call(this, good, Math.max(1, Math.round((price || 0) * repBuy()))); };
      ACT.seaTradeBuy.__v36 = 1;
    }
    if (window.ACT && ACT.seaTradeSell && !ACT.seaTradeSell.__v36) {
      var _ts = ACT.seaTradeSell;
      ACT.seaTradeSell = function (good, price) { return _ts.call(this, good, Math.max(1, Math.round((price || 0) * repSell()))); };
      ACT.seaTradeSell.__v36 = 1;
    }
  } catch (e) { }

  /* 해적질은 평판을 떨어뜨린다 */
  try {
    if (window.ACT && ACT.seaBattlePirate && !ACT.seaBattlePirate.__v36) {
      var _sp = ACT.seaBattlePirate;
      ACT.seaBattlePirate = function () { addRep(-2); return _sp.apply(this, arguments); };
      ACT.seaBattlePirate.__v36 = 1;
    }
  } catch (e) { }

  V36.tradeFacts = function () {
    return { rep: rep(), buy: repBuy(), sell: repSell(), routes: routes(6).length, ports: knownPorts().length };
  };
  window.V36 = V36;
})();
