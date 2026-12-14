/* ── v37: 항구 호위선 · 금제품 밀수 · 무역 평판 확장 ─────────────
   《대항해시대》처럼 바다 장사에 사람을 쓰고, 위험한 짐을 섞는다.
   · 호위선: 값을 치르면 해적·풍랑의 위험이 줄어든다. 큰 호위선은 눈에 띈다.
   · 금제품: 값이 몇 배로 뛰지만 세관에 걸리면 압수·벌금·수배가 붙는다.
   · 무역 평판: 오르면 값이 더 유리해지고 호위선도 싸진다. 떨어지면
     세관이 더 꼼꼼히 본다. */
(function () {
  'use strict';
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(n) { return Math.round(n || 0).toLocaleString('ko-KR'); }
  function chance(p) { return Math.random() < p; }
  var V37 = window.V37 = window.V37 || {};
  function S() {
    if (!window.G) return null;
    if (!G.v37) G.v37 = {};
    var s = G.v37;
    if (!s.smug) s.smug = { caught: 0, runs: 0, profit: 0, fine: 0 };
    return s;
  }
  V37.state = S;
  function V36() { return window.V36 || null; }
  function rep() { try { return V36().tradeRep ? V36().tradeRep() : 30; } catch (e) { return 30; } }
  function addRep(d) { try { if (V36().addTradeRep) V36().addTradeRep(d); } catch (e) { } }
  function port(id) { try { return window.portById ? portById(id) : null; } catch (e) { return null; } }

  /* ── 호위선 ──────────────────────────────── */
  var ESCORTS = [
    { id: 'none', n: '혼자 간다', cost: 0, risk: 0, watch: 0, note: '값이 들지 않는다 · 위험이 그대로' },
    { id: 'small', n: '소형 호위선', cost: 60, risk: .35, watch: 0, note: '해적을 물린다 · 위험 35% 줄어든다' },
    { id: 'large', n: '대형 호위선', cost: 150, risk: .6, watch: .08, note: '위험 60% 줄어든다 · 배가 커서 세관 눈에 띈다' }
  ];
  function escCost(e) {
    var c = e.cost;
    if (rep() >= 70) c = Math.round(c * .8);          /* 평판이 좋으면 값을 깎아 준다 */
    else if (rep() <= 25) c = Math.round(c * 1.2);
    return c;
  }
  V37.escorts = function () {
    return ESCORTS.map(function (e) { var c = escCost(e); return { id: e.id, n: e.n, cost: c, risk: e.risk, watch: e.watch, note: e.note }; });
  };

  /* ── 금제품 ─────────────────────────────── */
  var CONS = [
    { id: 'ct_book', n: '금서 꾸러미', base: 42, mul: 3.1, note: '나라에 따라 불태워진다' },
    { id: 'ct_drug', n: '잠의 가루', base: 28, mul: 3.9, note: '신앙이 센 나라에서 특히 비싸다' },
    { id: 'ct_relic', n: '다른 신의 성표', base: 55, mul: 2.9, note: '신전 국가에서 압수된다' },
    { id: 'ct_jewel', n: '금은 세공품', base: 80, mul: 2.4, note: '값은 크지만 무겁다' }
  ];
  function conById(id) { for (var i = 0; i < CONS.length; i++) if (CONS[i].id === id) return CONS[i]; return null; }
  V37.contraGoods = function () { return CONS.slice(); };

  function shipNow() { try { return window.activeShip ? activeShip() : null; } catch (e) { return null; } }
  function cargoCap() { try { var s = shipNow(); return s ? shipStat(s).cargo : 0; } catch (e) { return 0; } }
  function cargoUsed() { var n = 0; try { Object.keys(G.sea.goods || {}).forEach(function (g) { n += G.sea.goods[g] || 0; }); } catch (e) { } return n; }
  function knownPorts() {
    var g = (G && G.sea) ? G.sea : {};
    var ids = (g.ports || []).slice();
    if (!ids.length) ids = ['p0', 'p7', 'p12', 'p1'];
    return ids.filter(function (id) { return !!port(id); });
  }
  /* 이 항구에서 실어 나를 만한 금제품 (여러 항구 i의 값 차이) */
  function smugRoutes(n) {
    var ids = knownPorts();
    if (ids.length < 2) { try { window.PORTS.slice(0, 6).forEach(function (p) { if (ids.indexOf(p.id) < 0) ids.push(p.id); }); } catch (e) { } }
    var out = [];
    if (ids.length < 2) return out;
    var here = ids[0];
    CONS.forEach(function (c, ci) {
      var buy = Math.max(1, Math.round(c.base * (0.9 + ((ci + G.day) % 5) * .05)));
      ids.forEach(function (pid) {
        if (pid === here) return;
        var p = port(pid); if (!p) return;
        var sell = Math.max(2, Math.round(buy * (c.mul - ((ci + pid.length) % 4) * .22)));
        var profit = sell - buy;
        if (profit < 20) return;
        var risk = cl(.14 + (p.danger || 2) * .035 + (rep() <= 25 ? .06 : 0), .12, .5);
        out.push({ from: here, to: pid, toName: p.name, good: c.id, goodName: c.n, buy: buy, sell: sell, profit: profit, risk: risk, note: c.note });
      });
    });
    out.sort(function (a, b) { return (b.profit - b.buy) - (a.profit - a.buy); });
    var pick = [], usedTo = {};
    out.forEach(function (x) {
      if (pick.length >= (n || 3)) return;
      if (usedTo[x.to] >= 1) return;
      usedTo[x.to] = (usedTo[x.to] || 0) + 1;
      pick.push(x);
    });
    out.forEach(function (x) { if (pick.length < (n || 3) && pick.indexOf(x) < 0) pick.push(x); });
    return pick.slice(0, n || 3);
  }
  V37.smugRoutes = smugRoutes;

  /* ── 항해 준비 창 ────────────────────────── */
  var PICK = { escort: 'none', con: '', qty: 0 };
  function prepHtml(key, preCon) {
    var k = String(key || '').split('|');
    var from = k[0], to = k[1], good = k[2];
    var pa = port(from), pb = port(to);
    if (!pa || !pb) return '<h3>항해</h3><div class="small">항구를 찾지 못했다</div>';
    var isCon = /^ct_/.test(good || '');
    var cg = isCon ? conById(good) : null;
    var cap = Math.max(0, cargoCap() - cargoUsed());
    var buy, qty;
    if (isCon) {
      buy = Math.max(1, Math.round(cg.base * (0.9 + ((from.length + G.day) % 3) * .05)));
      qty = Math.max(0, Math.min(6, cap, Math.floor((G.gold || 0) / buy)));
    } else {
      buy = Math.max(1, Math.round((window.seaPrice ? seaPrice(good, from) : 10) * repBuy()));
      qty = Math.max(0, Math.min(10, cap, Math.floor((G.gold || 0) / buy), 12));
    }
    var sell = Math.max(1, Math.round((isCon ? buy * (cg.mul - .3) : ((window.seaPrice ? seaPrice(good, to) : 10) * .8 * repSell()))));
    var baseRisk = cl(((pa.danger || 0) + (pb.danger || 0)) / 18 + .05, .12, .62);
    var h = '<h3>' + es(pa.name) + ' → ' + es(pb.name) + '</h3>' +
      '<p class="lead">' + (isCon ? '금제품 ' + es(cg.n) : es((window.ITEMS && ITEMS[good] ? ITEMS[good].name : good))) +
      ' · 하나 ' + buy + '금화에 사서 ' + sell + '금화에 판다<br>한 배에 ' + qty + '개까지 실을 수 있다</p>';
    if (isCon) h += '<div class="small warn">세관에 걸리면 압수당하고 벌금과 수배가 붙는다.</div>';
    h += '<div class="small mt6">호위선을 붙일까.</div><div class="v37esc">';
    ESCORTS.forEach(function (e) {
      var c = escCost(e), on = PICK.escort === e.id;
      h += '<button class="' + (on ? 'on' : '') + '" onclick="A(\'v37EscPick\'' + ",'" + e.id + "'" + ')">' +
        '<b>' + e.n + '</b><span>' + e.note + '</span><em>' + (c ? c + '금화' : '값 없음') + '</em></button>';
    });
    h += '</div>';
    h += '<div class="small mt6">바다 위 위험 ' + Math.round(baseRisk * 100) + '%' +
      (PICK.escort !== 'none' ? ' → 호위선을 붙이면 ' + Math.round(baseRisk * (1 - (ESCORTS.filter(function (x) { return x.id === PICK.escort; })[0].risk)) * 100) + '%' : '') + '</div>';
    h += '<button class="btn gold wide mt8" onclick="closeModal();A(\'v37Sail\',\'' + from + '|' + to + '|' + good + '\')">항해한다 · ' + qty + '개</button>';
    h += '<button class="btn ghost wide mt6" onclick="closeModal()">그만둔다</button>';
    return h;
  }
  ACT.v37EscPick = function (id) { PICK.escort = id; render(); };
  ACT.v37Prep = function (key) {
    try { if (window.seaInit) seaInit(); } catch (e) { }
    if (!shipNow()) { toast('먼저 배를 구해야 한다'); return; }
    if (!PICK.escort) PICK.escort = 'none';
    modal(prepHtml(key));
  };
  /* 예전 입구(A('v36Route'))는 그대로 항해한다 (호위선 없이) */
  ACT.v36Route = function (key) {
    PICK.escort = 'none';
    return ACT.v37Sail(key);
  };

  /* ── 항해 ───────────────────────────────── */
  ACT.v37Sail = function (key) {
    var k = String(key || '').split('|');
    var from = k[0], to = k[1], good = k[2];
    var pa = port(from), pb = port(to);
    var ship = shipNow();
    if (!ship || !pa || !pb) { toast('항해할 수 없다'); return; }
    var isCon = /^ct_/.test(good || '');
    var cg = isCon ? conById(good) : null;
    var esc = ESCORTS.filter(function (e) { return e.id === PICK.escort; })[0] || ESCORTS[0];
    var escPay = escCost(esc);
    if ((G.gold || 0) < escPay) { toast('호위선 값을 낼 금화가 모자란다'); return; }
    var cap = Math.max(0, cargoCap() - cargoUsed());
    var buy = isCon ? Math.max(1, Math.round(cg.base * (0.9 + ((from.length + G.day) % 3) * .05)))
      : Math.max(1, Math.round((window.seaPrice ? seaPrice(good, from) : 10) * repBuy()));
    var qty = isCon ? Math.max(0, Math.min(6, cap, Math.floor((G.gold || 0) / buy)))
      : Math.max(0, Math.min(10, cap, Math.floor((G.gold || 0) / buy), 12));
    if (qty < 1) { toast('금화나 배의 짐칸이 모자란다'); return; }
    if (!G.sea.goods) G.sea.goods = {};
    gold(-(buy * qty + escPay));
    G.sea.goods[good] = (G.sea.goods[good] || 0) + qty;
    try { advance(6); } catch (e) { }
    G.hunger = cl((G.hunger || 60) - ((G.sea.crew && G.sea.crew.cook) ? 4 : 6), 0, 100);
    G.fatigue = cl((G.fatigue || 0) + ((G.sea.crew && G.sea.crew.healer) ? 3 : 6), 0, 100);
    G.stats.voyages = (G.stats.voyages || 0) + 1;
    var risk = cl(((pa.danger || 0) + (pb.danger || 0)) / 18 + .05, .12, .62) * (1 - esc.risk);
    var line = '<h3>' + es(pa.name) + ' → ' + es(pb.name) + '</h3>' +
      '<p class="lead">' + (isCon ? '금제품 ' + es(cg.n) : es((window.ITEMS && ITEMS[good] ? ITEMS[good].name : good))) + ' ' + qty + '개를 ' + buy + '금화에 사서 실었다.' +
      (esc.id !== 'none' ? '<br>' + esc.n + '이 따라온다 · ' + escPay + '금화' : '') + '</p>' +
      '<div class="small">바다 위 위험 ' + Math.round(risk * 100) + '%</div>';
    /* 풍랑 */
    if (chance(risk * .45)) {
      var dmg = Math.round(8 + risk * 30);
      try { ship.hp = Math.max(1, (ship.hp || 40) - dmg); G.hp = Math.max(1, G.hp - Math.round(dmg * .35)); } catch (e) { }
      var lostN = Math.max(1, Math.round(qty * .2));
      G.sea.goods[good] = Math.max(0, (G.sea.goods[good] || 0) - lostN);
      qty -= lostN;
      line += '<p class="lead">풍랑을 만났다! 파도가 갑판을 쓸어 ' + lostN + '개를 잃고 배가 ' + dmg + '만큼 상했다.</p>';
    }
    /* 해적 */
    if (chance(risk * .55)) {
      modal(line + '<p class="lead">해적 깃이 보인다. 배를 둘러싼다.</p>' +
        '<button class="btn ember wide mt8" onclick="closeModal();A(\'v36RouteFight\',\'' + from + '|' + to + '|' + good + '\')">해적과 싸운다</button>' +
        '<button class="btn wide mt6" onclick="closeModal();A(\'v36RouteJett\',\'' + from + '|' + to + '|' + good + '\')">짐을 버리고 달아난다</button>');
      return;
    }
    arrive2(from, to, good, qty, buy, line, esc);
  };

  /* ── 닿았다: 팔고, 금제품이면 세관을 지난다 ── */
  function arrive2(from, to, good, qty, buy, head, esc) {
    var pb = port(to) || { name: to, danger: 0 };
    var isCon = /^ct_/.test(good || '');
    var cg = isCon ? conById(good) : null;
    var n = Math.min((G.sea.goods[good] || 0), qty);
    var s = S(), sm = s.smug;
    if (n < 1) {
      modal(head + '<p class="lead">팔 것이 남지 않았다.</p><button class="btn ghost wide mt10" onclick="closeModal();render()">닫기</button>');
      return;
    }
    /* 금제품: 세관 단속 */
    if (isCon) {
      var watch = cl(.14 + (pb.danger || 2) * .035 + (esc ? esc.watch : 0) + (rep() <= 25 ? .06 : 0) + n * .015, .1, .62);
      if (chance(watch)) {
        var fine = Math.round(30 + n * 22 + (pb.danger || 2) * 8);
        G.sea.goods[good] = Math.max(0, (G.sea.goods[good] || 0) - n);
        if (G.sea.goods[good] <= 0) delete G.sea.goods[good];
        gold(-Math.min(G.gold || 0, fine));
        sm.caught++; sm.fine += fine;
        addRep(-4);
        try {
          if (window.V32 && V32.crime) V32.crime((pb.region || G.place), 40 + n * 20, '금제품을 밀수했다');
        } catch (e) { }
        try { if (window.deed) deed('bad', 2); } catch (e) { }
        var fineTxt = Math.min(G.gold || 0, fine);
        try { if (window.autoSave) autoSave(); } catch (e) { }
        modal(head + '<h3>' + es(pb.name) + ' 세관</h3>' +
          '<p class="lead">짐을 살피던 세관원이 금제품을 찾아냈다.<br>' + es(cg.n) + ' ' + n + '개를 압수당하고 벌금 ' + num(fine) + '금화를 물었다.</p>' +
          '<div class="small">무역 평판 ' + rep() + ' · ' + es((window.REG && REG[pb.region] ? REG[pb.region].name : pb.name)) + '에 수배가 붙었다.</div>' +
          '<div class="small">이 항구의 눈이 밝아졌다 · 다음에는 호위선 대신 밤에 움직이라.</div>' +
          '<button class="btn ghost wide mt10" onclick="closeModal();render()">항구로 돌아간다</button>');
        return;
      }
      /* 들키지 않았다: 몇 배 값에 넘긴다 */
      var sellC = Math.max(2, Math.round(buy * (cg.mul - ((to.length) % 3) * .2) * (1 + (rep() - 30) * .002)));
      G.sea.goods[good] = Math.max(0, (G.sea.goods[good] || 0) - n);
      if (G.sea.goods[good] <= 0) delete G.sea.goods[good];
      gold(sellC * n);
      var profitC = (sellC - buy) * n;
      sm.runs++; sm.profit += Math.max(0, profitC);
      addRep(-1);
      if (G.sea.ports.indexOf(to) < 0) G.sea.ports.push(to);
      try { if (window.autoSave) autoSave(); } catch (e) { }
      modal(head + '<h3>' + es(pb.name) + ' 뒷골목</h3>' +
        '<p class="lead">세관을 지나 창고 뒤에서 짐을 넘겼다.<br>' + es(cg.n) + ' ' + n + '개를 ' + sellC + '금화에 팔았다.</p>' +
        '<div class="small">' + (profitC >= 0 ? '남은 것 ' + num(profitC) + '금화' : '손해 ' + num(-profitC) + '금화') + ' · 무역 평판 ' + rep() + ' (밀수는 평판을 조금 깎는다)</div>' +
        '<button class="btn gold wide mt10" onclick="closeModal();render()">항구로 돌아간다</button>');
      return;
    }
    /* 보통 물건 */
    var sell = Math.max(1, Math.round((window.seaPrice ? seaPrice(good, to) : 10) * .8 * repSell()));
    G.sea.goods[good] = Math.max(0, (G.sea.goods[good] || 0) - n);
    if (G.sea.goods[good] <= 0) delete G.sea.goods[good];
    gold(sell * n);
    var profit = (sell - buy) * n;
    G.stats.tradeProfit = (G.stats.tradeProfit || 0) + Math.max(0, profit);
    addRep(profit > 0 ? cl(1 + Math.round(profit / 120), 1, 6) : -1);
    if (G.sea.ports.indexOf(to) < 0) G.sea.ports.push(to);
    try { if (window.autoSave) autoSave(); } catch (e) { }
    modal(head + '<h3>' + es(pb.name) + '에 닿았다</h3>' +
      '<p class="lead">' + es((window.ITEMS && ITEMS[good] ? ITEMS[good].name : good)) + ' ' + n + '개를 ' + sell + '금화에 팔았다.<br>' +
      (profit >= 0 ? '남은 것 ' + num(profit) + '금화' : '손해 ' + num(-profit) + '금화') + '</p>' +
      '<div class="small">무역 평판 ' + rep() + ' · ' + (rep() >= 70 ? '값을 깎아 준다 · 호위선도 싸다' : rep() <= 25 ? '값이 불리하고 세관이 꼼꼼하다' : '보통이다') + '</div>' +
      '<button class="btn gold wide mt10" onclick="closeModal();render()">항구로 돌아간다</button>');
  }
  function repBuy() { try { return V36().tradeRepBuy ? V36().tradeRepBuy() : 1; } catch (e) { return 1; } }
  function repSell() { try { return V36().tradeRepSell ? V36().tradeRepSell() : 1; } catch (e) { return 1; } }
  function seaPrice(g, pid) { try { return window.seaPrice ? window.seaPrice(g, pid) : 10; } catch (e) { return 10; } }

  /* ── 바다 화면에 밀수 판 붙이기 ─────────────── */
  try {
    var _sea = VIEWS.sea;
    if (_sea && !_sea.__v37) {
      VIEWS.sea = function (sc) {
        var r = _sea.apply(this, arguments);
        try {
          var pads = sc.querySelectorAll('.pad');
          var host = pads.length ? pads[pads.length - 1] : sc.querySelector('.pad');
          if (!host || host.querySelector('.v37smp')) return r;
          var rs = smugRoutes(3);
          var s = (S() || {}).smug || {};
          var d = document.createElement('div');
          d.className = 'v37smpwrap';
          var h = '<div class="v37smp"><h4>금제품 밀수</h4>' +
            '<div class="small">값이 몇 배로 뛴다 · 세관에 걸리면 압수·벌금·수배가 붙는다.</div>';
          if (!rs.length) h += '<div class="small mt6">지금은 실어 나를 만한 금제품이 없다 · 다른 항구를 찾아가라.</div>';
          rs.forEach(function (x) {
            var q = Math.max(0, Math.min(6, Math.max(0, cargoCap() - cargoUsed()), Math.floor((G.gold || 0) / x.buy)));
            var fn = ''; try { fn = port(x.from).name; } catch (e) { fn = x.from; }
            h += '<div class="v37smrow"><div><b>' + es(fn + ' → ' + x.toName) + '</b><br>' +
              '<span>' + es(x.goodName) + ' · ' + x.buy + ' → ' + x.sell + '금화 · 하나에 +' + x.profit + '</span></div>' +
              '<div><span class="warn">단속 ' + Math.round(x.risk * 100) + '%</span><br>' +
              '<button class="btn sm ' + (q > 0 ? 'ember' : 'ghost') + '" onclick="A(\'v37Prep\',\'' + x.from + '|' + x.to + '|' + x.good + '\')">' + (q > 0 ? q + '개 싣는다' : '짐칸·금화 모자람') + '</button></div></div>';
          });
          if (s.caught || s.runs) h += '<div class="small mt6">밀수 ' + s.runs + '번 · 현상금 ' + (s.caught || 0) + '번 · 남긴 것 ' + num(s.profit) + '금화</div>';
          h += '</div>';
          d.innerHTML = h;
          /* 무역로 단추는 준비 창(호위선 고르기)을 거치게 바꾼다 */
          Array.prototype.forEach.call(host.querySelectorAll('button[onclick*="v36Route"]'), function (b) {
            b.setAttribute('onclick', String(b.getAttribute('onclick')).replace(/v36Route/g, 'v37Prep'));
          });
          var box = host.querySelector('.v36trade');
          if (box && box.parentNode === host) box.insertAdjacentElement('afterend', d);
          else {
            var rep0 = host.querySelector('.v36rep');
            if (rep0 && rep0.parentNode) rep0.parentNode.insertAdjacentElement('afterend', d);
            else host.appendChild(d);
          }
        } catch (e) { window.__v37seaErr = String(e && e.message || e); }
        return r;
      };
      VIEWS.sea.__v37 = 1;
    }
  } catch (e) { }

  /* 평판 효과를 조금 더 실감 나게: 사고파는 값의 폭을 넓힌다 */
  try {
    if (window.V36 && V36.tradeRepBuy && !V36.tradeRepBuy.__v37) {
      var _bu = V36.tradeRepBuy, _se = V36.tradeRepSell;
      V36.tradeRepBuy = function () { var v = _bu.apply(this, arguments); return cl(1 + (v - 1) * 2, .86, 1.14); };
      V36.tradeRepSell = function () { var v = _se.apply(this, arguments); return cl(1 + (v - 1) * 2, .86, 1.14); };
      V36.tradeRepBuy.__v37 = 1;
    }
  } catch (e) { }

  V37.seaFacts = function () {
    var sm = (S() || {}).smug || {};
    return { escorts: V37.escorts(), smug: smugRoutes(3), caught: sm.caught || 0, runs: sm.runs || 0, profit: sm.profit || 0, fine: sm.fine || 0, rep: rep(), cargo: cargoCap() - cargoUsed() };
  };
  window.V37 = V37;
})();
