/* ── v38: 나라별 금제품 밀수 · 세관 뇌물/담합 · 호위선이 해전에 함께 ─────────
   v37의 밀수는 네 가지 고정 목록이라 어느 항구에서나 같은 값이었다.
   v38은 data-contraband.js 의 나라별 금지 품목(kingdomBans)을 항구와 잇는다.
   · 항구는 저마다 나라(지역 → kingdomFor)에 속하고, 그 나라가 금지한 품목은
     그 항구에 들어갈 때 값이 3~4배로 뛴다. 단속도 나라 법에 따라 달라진다.
   · 단속에 걸리면 바로 압수되지 않고, 세관원을 상대로 고른다:
     뇌물 / 담합(며칠 그 항구의 눈을 감김) / 순순히 압수 / 짐을 버리고 달아남(수배).
   · 고용한 호위선이 바다 화면과 해전 화면에 배로 그려지고, 포격을 보태고
     적 포탄을 막아 준다. */
(function () {
  'use strict';
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(n) { return Math.round(n || 0).toLocaleString('ko-KR'); }
  function chance(p) { return Math.random() < p; }
  var V38 = window.V38 = window.V38 || {};
  function V37() { return window.V37 || null; }
  function port(id) { try { return window.portById ? portById(id) : null; } catch (e) { return null; } }
  function kingdomForPort(pid) {
    /* v39: 항구의 나라를 대륙 판도(세력·영토)에서 먼저 찾는다 */
    try { if (window.V39 && V39.portKingdomOf) { var x = V39.portKingdomOf(pid); if (x && x.kingdom) return x.kingdom; } } catch (e) { }
    var p = port(pid); if (!p) return null;
    try { if (window.kingdomFor) return kingdomFor(p.region); } catch (e) { }
    var K = window.KINGDOMS || [];
    return K.length ? K[0] : { id: 'asis', name: '아실 왕국', form: '왕국' };
  }
  V38.portKingdom = function (pid) {
    var k = kingdomForPort(pid);
    return k ? { id: k.id, name: k.name, form: k.form } : null;
  };
  function bansOf(pid) {
    try {
      var k = kingdomForPort(pid);
      var B = window.kingdomBans ? kingdomBans(k.id) : null;
      return B ? B.bans : [];
    } catch (e) { return []; }
  }
  V38.portBans = bansOf;

  /* ── 금제품 목록 (data-contraband.js 의 품목을 그대로 쓴다) ── */
  var GOODS = {}, LIST = [], LEGACY = { ct_book: '금서:왕실 문서', ct_drug: '술과 약물:잠의 가루', ct_relic: '신앙 물건:다른 신의 성표', ct_jewel: '마물 부품:용 비늘' };
  var CATI = {};
  (function buildGoods() {
    var list = [];
    try { list = window.contraItemList ? contraItemList() : []; } catch (e) { list = []; }
    list.forEach(function (it, i) {
      var cat = it.cat, key = cat + ':' + it.n;
      if (!CATI[cat]) CATI[cat] = Object.keys(CATI).length;
      var g = { id: 'c38_' + i, cat: cat, n: it.n, legal: it.price, mult: it.mult, why: it.why, key: key };
      GOODS[g.id] = g; LIST.push(g);
    });
    if (!LIST.length) {
      /* 만일 자료가 아직 없으면 최소한의 목록으로 버틴다 */
      [['금서', '왕실 문서', 120, 3], ['술과 약물', '잠의 가루', 45, 4], ['신앙 물건', '다른 신의 성표', 50, 3], ['무기', '석궁', 100, 2.5]].forEach(function (x, i) {
        var g = { id: 'c38_f' + i, cat: x[0], n: x[1], legal: x[2], mult: x[3], why: '', key: x[0] + ':' + x[1] };
        GOODS[g.id] = g; LIST.push(g);
      });
    }
  })();
  V38.goods = function () { return LIST.slice(); };
  function goodById(id) {
    if (!id) return null;
    if (GOODS[id]) return GOODS[id];
    if (LEGACY[id]) return byKey(LEGACY[id]);
    return byKey(String(id));
  }
  function byKey(k) { for (var i = 0; i < LIST.length; i++) if (LIST[i].key === k) return LIST[i]; return null; }
  V38.goodById = goodById;
  /* 옛 입구(ct_book 등)도 같은 물건으로 */
  V38.normGood = function (id) { var g = goodById(id); return g ? g.id : id; };

  /* ── 값: 금지된 나라 항구로 갈수록 3~4배 ─────────────────── */
  function isBanned(g, pid) {
    if (!g) return false;
    return bansOf(pid).some(function (b) { return b.cat === g.cat; });
  }
  V38.isBanned = isBanned;
  function banMul(g, pid) {
    var b = bansOf(pid).filter(function (x) { return x.cat === g.cat; })[0];
    return b ? cl(b.mult, 3, 4) : 1;
  }
  function rep() { try { return (window.V36 && V36.tradeRep) ? V36.tradeRep() : 30; } catch (e) { return 30; } }
  function addRep(d) { try { if (window.V36 && V36.addTradeRep) V36.addTradeRep(d); } catch (e) { } }
  function day() { return (window.G && G.day) || 1; }

  V38.buyAt = function (g, pid) {
    if (!g) return 1;
    var seed = (pid ? String(pid).length : 1) + day();
    var bounce = 0.9 + ((seed % 4) * .04);
    var base = g.legal * bounce;
    if (isBanned(g, pid)) base *= 1.5;          /* 금지된 땅에서 몰래 사면 더 비싸다 */
    return Math.max(1, Math.round(base));
  };
  V38.sellAt = function (g, pid) {
    if (!g) return 1;
    var m = banMul(g, pid);
    var price = g.legal * (isBanned(g, pid) ? m : 1.15);
    price *= 1 + (rep() - 30) * .002;
    var deal = collusion(pid);
    if (deal) price *= (1 - (deal.cut || .12));
    return Math.max(1, Math.round(price));
  };
  /* 세관이 볼 눈: 나라 법이 센 곳일수록 꼼꼼하다 */
  V38.watchAt = function (g, pid, qty) {
    var p = port(pid) || { danger: 0 };
    var k = kingdomForPort(pid) || { form: '왕국' };
    var lawBase = { '신정국가': .30, '제국': .26, '왕국': .22, '공국': .19, '연방': .18, '도시국가': .16, '부족연맹': .12 }[k.form] || .2;
    var w = lawBase + (p.danger || 0) * .022 + (qty || 1) * .012 + (rep() <= 25 ? .06 : 0) - (rep() >= 70 ? .04 : 0);
    var esc = escortOf();
    if (esc && esc.kind === 'large') w += .07;
    var deal = collusion(pid);
    if (deal) w *= .4;
    return cl(w, .05, .62);
  };
  function collusion(pid) {
    try {
      var s = (window.G && G.v38) || null; if (!s || !s.deal) return null;
      var d = s.deal[pid]; if (!d) return null;
      if (d.until < day()) { delete s.deal[pid]; return null; }
      return d;
    } catch (e) { return null; }
  }
  V38.collusion = collusion;

  /* ── 호위선 ─────────────────────────────────────────── */
  var ESCORTS = [
    { id: 'none', n: '혼자 간다', cost: 0, risk: 0, watch: 0, art: '', gun: 0, guard: 0, board: 0, note: '값이 들지 않는다 · 위험이 그대로' },
    { id: 'small', n: '소형 호위선', cost: 60, risk: .35, watch: 0, art: 'img/ship/escort-s.webp', gun: .35, guard: .15, board: .12, note: '해적을 물린다 · 위험 35% 줄고 해전에서 포를 보탠다' },
    { id: 'large', n: '대형 호위선', cost: 150, risk: .6, watch: .08, art: 'img/ship/escort-l.webp', gun: .6, guard: .3, board: .22, note: '위험 60% 줄고 포·방패가 크다 · 배가 커서 세관 눈에 띈다' }
  ];
  function escCost(e) {
    var c = e.cost;
    if (rep() >= 70) c = Math.round(c * .8);
    else if (rep() <= 25) c = Math.round(c * 1.2);
    return c;
  }
  V38.escorts = function () {
    return ESCORTS.map(function (e) { return { id: e.id, n: e.n, cost: escCost(e), risk: e.risk, watch: e.watch, art: e.art, note: e.note }; });
  };
  function escortOf() {
    try { var s = (window.G && G.v38) || null; return s && s.escort ? s.escort : null; } catch (e) { return null; }
  }
  V38.escortOf = escortOf;
  function escortDef(id) { return ESCORTS.filter(function (e) { return e.id === id; })[0] || ESCORTS[0]; }
  V38.escortDef = escortDef;
  function setEscort(id) {
    if (!window.G) return;
    if (!G.v38) G.v38 = {};
    if (id === 'none') { G.v38.escort = null; return; }
    var e = escortDef(id);
    G.v38.escort = { kind: id, hp: id === 'large' ? 70 : 40, max: id === 'large' ? 70 : 40, day: day(), art: e.art };
  }
  function shipNow() { try { return window.activeShip ? activeShip() : null; } catch (e) { return null; } }
  function cargoCap() { try { var s = shipNow(); return s ? shipStat(s).cargo : 0; } catch (e) { return 0; } }
  function cargoUsed() { var n = 0; try { Object.keys(G.sea.goods || {}).forEach(function (g) { n += G.sea.goods[g] || 0; }); } catch (e) { } return n; }
  function knownPorts() {
    var g = (G && G.sea) ? G.sea : {};
    var ids = (g.ports || []).slice();
    if (!ids.length) ids = ['p0', 'p7', 'p12', 'p1'];
    return ids.filter(function (id) { return !!port(id); });
  }

  /* ── 밀수 길: 금지된 나라 항구를 찾아 짐을 싣는다 ────────── */
  function smugRoutes(n) {
    var ids = knownPorts();
    var all = []; try { window.PORTS.forEach(function (p) { all.push(p.id); }); } catch (e) { }
    if (ids.length < 2) ids = all.slice(0, 8);
    var here = ids[0];
    var out = [];
    LIST.forEach(function (g) {
      var buy = V38.buyAt(g, here);
      /* 들어갈수록 값이 뛰는 항구: 그 나라가 이 품목을 금지한 곳 */
      var dests = all.filter(function (pid) { return pid !== here && isBanned(g, pid); });
      /* 가 본 항구를 먼저 */
      dests.sort(function (a, b) { return (ids.indexOf(b) >= 0 ? 1 : 0) - (ids.indexOf(a) >= 0 ? 1 : 0); });
      dests.slice(0, 4).forEach(function (pid) {
        var p = port(pid); if (!p) return;
        var sell = V38.sellAt(g, pid);
        var profit = sell - buy;
        if (profit < 15) return;
        var k = kingdomForPort(pid) || {};
        out.push({
          from: here, to: pid, toName: p.name, good: g.id, goodName: g.n, cat: g.cat,
          buy: buy, sell: sell, profit: profit, mul: Math.round(sell / Math.max(1, g.legal) * 10) / 10,
          risk: V38.watchAt(g, pid, 3), kingdom: k.name || '', form: k.form || '', why: g.why || ''
        });
      });
    });
    out.sort(function (a, b) { return (b.sell / Math.max(1, b.buy)) - (a.sell / Math.max(1, a.buy)) || (b.profit - a.profit); });
    var pick = [], usedTo = {}, usedGood = {};
    /* 한 물건이 판을 다 차지하지 않게 · 같은 항구도 한 번씩만 */
    out.forEach(function (x) {
      if (pick.length >= (n || 3)) return;
      if (usedTo[x.to] >= 1 || usedGood[x.good] >= 1) return;
      usedTo[x.to] = 1; usedGood[x.good] = 1; pick.push(x);
    });
    out.forEach(function (x) {
      if (pick.length >= (n || 3) || pick.indexOf(x) >= 0) return;
      if (usedTo[x.to] >= 1) return;
      usedTo[x.to] = 1; pick.push(x);
    });
    out.forEach(function (x) { if (pick.length < (n || 3) && pick.indexOf(x) < 0) pick.push(x); });
    return pick.slice(0, n || 3);
  }
  V38.smugRoutes = smugRoutes;

  /* ── 항해 준비 창 ─────────────────────────────────────── */
  var PICK = { escort: 'none' };
  function prepHtml(key) {
    var k = String(key || '').split('|');
    var from = k[0], to = k[1];
    var g = goodById(k[2]);
    var pa = port(from), pb = port(to);
    if (!pa || !pb) return '<h3>항해</h3><div class="small">항구를 찾지 못했다</div>';
    var isCon = !!g;
    var cap = Math.max(0, cargoCap() - cargoUsed());
    var buy, qty, sell = 0;
    if (isCon) {
      buy = V38.buyAt(g, from);
      qty = Math.max(0, Math.min(6, cap, Math.floor((G.gold || 0) / Math.max(1, buy))));
      sell = V38.sellAt(g, to);
    } else {
      buy = Math.max(1, Math.round((window.seaPrice ? seaPrice(k[2], from) : 10)));
      qty = Math.max(0, Math.min(10, cap, Math.floor((G.gold || 0) / Math.max(1, buy)), 12));
      sell = Math.max(1, Math.round((window.seaPrice ? seaPrice(k[2], to) : 10) * .8));
    }
    var kd = kingdomForPort(to) || {};
    var risk = V38.watchAt(g, to, Math.max(1, qty));
    var h = '<h3>' + es(pa.name) + ' → ' + es(pb.name) + '</h3>' +
      '<p class="lead">' + (isCon ? '금제품 ' + es(g.n) + ' · ' + es(g.cat) : es((window.ITEMS && ITEMS[k[2]] ? ITEMS[k[2]].name : k[2]))) +
      ' · 하나 ' + buy + '금화에 사서 ' + sell + '금화에 판다' + (isCon ? ' <b>(정식 값의 ' + (Math.round(sell / Math.max(1, g.legal) * 10) / 10) + '배)</b>' : '') +
      '<br>한 배에 ' + qty + '개까지 실을 수 있다</p>';
    if (isCon) {
      h += '<div class="v38kd"><b>' + es(kd.name || '') + '</b><span>' + es(kd.form || '') + ' · 금지 품목</span>' +
        '<s>' + es((bansOf(to) || []).map(function (b) { return b.cat; }).join(' · ') || '없다') + '</s></div>';
      h += '<div class="small warn">세관에 걸리면 압수·벌금·수배가 붙는다 · 세관원을 사귈 수도 있다.</div>';
    }
    h += '<div class="small mt6">호위선을 붙일까.</div><div class="v37esc">';
    ESCORTS.forEach(function (e) {
      var c = escCost(e), on = PICK.escort === e.id;
      h += '<button class="' + (on ? 'on' : '') + '" onclick="A(\'v38EscPick\',\'' + e.id + '\')">' +
        '<b>' + e.n + '</b><span>' + e.note + '</span><em>' + (c ? c + '금화' : '값 없음') + '</em></button>';
    });
    h += '</div>';
    h += '<div class="small mt6">' + (isCon ? '세관 단속 ' + Math.round(risk * 100) + '%' : '바다 위 위험 ' + Math.round(cl(((pa.danger || 0) + (pb.danger || 0)) / 18 + .05, .12, .62) * 100) + '%') + '</div>';
    h += '<button class="btn gold wide mt8" onclick="closeModal();A(\'v38Sail\',\'' + from + '|' + to + '|' + k[2] + '\')">항해한다 · ' + qty + '개</button>';
    h += '<button class="btn ghost wide mt6" onclick="closeModal()">그만둔다</button>';
    return h;
  }
  ACT.v38EscPick = function (id) { PICK.escort = id; render(); };
  ACT.v38Prep = function (key) {
    try { if (window.seaInit) seaInit(); } catch (e) { }
    if (!shipNow()) { toast('먼저 배를 구해야 한다'); return; }
    if (!PICK.escort) PICK.escort = 'none';
    modal(prepHtml(key));
  };
  /* 옛 입구도 같은 창을 연다 */
  ACT.v37Prep = ACT.v38Prep;
  ACT.v37EscPick = ACT.v38EscPick;

  /* ── 항해 ───────────────────────────────────────────── */
  function sail(key) {
    var k = String(key || '').split('|');
    var from = k[0], to = k[1];
    var g = goodById(k[2]);
    var pa = port(from), pb = port(to), ship = shipNow();
    if (!ship || !pa || !pb) { toast('항해할 수 없다'); return; }
    var isCon = !!g;
    var esc = escortDef(PICK.escort || 'none');
    var escPay = escCost(esc);
    if ((G.gold || 0) < escPay) { toast('호위선 값을 낼 금화가 모자란다'); return; }
    var cap = Math.max(0, cargoCap() - cargoUsed());
    var buy = isCon ? V38.buyAt(g, from) : Math.max(1, Math.round((window.seaPrice ? seaPrice(k[2], from) : 10)));
    var qty = isCon ? Math.max(0, Math.min(6, cap, Math.floor((G.gold || 0) / Math.max(1, buy))))
      : Math.max(0, Math.min(10, cap, Math.floor((G.gold || 0) / Math.max(1, buy)), 12));
    if (qty < 1) { toast('금화나 배의 짐칸이 모자란다'); return; }
    if (!G.sea.goods) G.sea.goods = {};
    gold(-(buy * qty + escPay));
    var gid = g ? g.id : k[2];
    G.sea.goods[gid] = (G.sea.goods[gid] || 0) + qty;
    setEscort(esc.id);
    try { advance(6); } catch (e) { }
    G.hunger = cl((G.hunger || 60) - ((G.sea.crew && G.sea.crew.cook) ? 4 : 6), 0, 100);
    G.fatigue = cl((G.fatigue || 0) + ((G.sea.crew && G.sea.crew.healer) ? 3 : 6), 0, 100);
    G.stats.voyages = (G.stats.voyages || 0) + 1;
    var risk = cl(((pa.danger || 0) + (pb.danger || 0)) / 18 + .05, .12, .62) * (1 - esc.risk);
    var nm = isCon ? '금제품 ' + es(g.n) : es((window.ITEMS && ITEMS[k[2]] ? ITEMS[k[2]].name : k[2]));
    var line = '<h3>' + es(pa.name) + ' → ' + es(pb.name) + '</h3>' +
      '<p class="lead">' + nm + ' ' + qty + '개를 ' + buy + '금화에 사서 실었다.' +
      (esc.id !== 'none' ? '<br>' + esc.n + '이 따라온다 · ' + escPay + '금화' : '') + '</p>' +
      '<div class="small">바다 위 위험 ' + Math.round(risk * 100) + '%</div>';
    if (chance(risk * .45)) {
      var dmg = Math.round(8 + risk * 30);
      try { ship.hp = Math.max(1, (ship.hp || 40) - dmg); G.hp = Math.max(1, G.hp - Math.round(dmg * .35)); } catch (e2) { }
      var lostN = Math.max(1, Math.round(qty * .2));
      G.sea.goods[gid] = Math.max(0, (G.sea.goods[gid] || 0) - lostN);
      qty -= lostN;
      line += '<p class="lead">풍랑을 만났다! 파도가 갑판을 쓸어 ' + lostN + '개를 잃고 배가 ' + dmg + '만큼 상했다.</p>';
      var e3 = escortOf();
      if (e3) line += '<div class="small">' + (e3.kind === 'large' ? '대형' : '소형') + ' 호위선이 파도 사이에서 배를 붙들었다.</div>';
    }
    if (chance(risk * .55)) {
      modal(line + '<p class="lead">해적 깃이 보인다. 배를 둘러싼다.' + (esc.id !== 'none' ? '<br>' + esc.n + '이 포문을 열었다.' : '') + '</p>' +
        '<button class="btn ember wide mt8" onclick="closeModal();A(\'v36RouteFight\',\'' + from + '|' + to + '|' + (g ? g.id : k[2]) + '\')">해적과 싸운다</button>' +
        '<button class="btn wide mt6" onclick="closeModal();A(\'v36RouteJett\',\'' + from + '|' + to + '|' + (g ? g.id : k[2]) + '\')">짐을 버리고 달아난다</button>');
      return;
    }
    arrive(from, to, gid, qty, buy, line, esc);
  }
  ACT.v38Sail = function (key) { return sail(key); };
  ACT.v37Sail = function (key) { return sail(key); };
  /* v36 무역 단추에서 오는 옛 길은 '혼자 간다'로 (호위선 값을 엉뚱하게 물지 않게) */
  ACT.v36Route = function (key) { PICK.escort = 'none'; return sail(key); };
  /* 짐을 버리고 달아나도 금제품은 이 길로 닿는다 (v36의 보통 물건 길과 갈라 둔다) */
  ACT.v36RouteJett = function (key) {
    var k = String(key || '').split('|');
    var from = k[0], to = k[1], g = goodById(k[2]);
    var gid = g ? g.id : k[2];
    var q = (G.sea.goods && G.sea.goods[gid]) || 0;
    if (q < 1) { toast('버릴 짐이 없다'); return; }
    var drop = Math.max(1, Math.round(q * .35));
    G.sea.goods[gid] = Math.max(0, q - drop);
    if (G.sea.goods[gid] <= 0) delete G.sea.goods[gid];
    addRep(-1);
    var line = '<h3>' + es((port(from) || {}).name || from) + ' → ' + es((port(to) || {}).name || to) + '</h3>' +
      '<p class="lead">짐 ' + drop + '개를 바다에 던지고 겨우 빠져나왔다.</p>';
    arrive(from, to, gid, (G.sea.goods[gid] || 0), g ? V38.buyAt(g, from) : 1, line, escortDef(PICK.escort || 'none'));
  };

  /* ── 닿았다: 팔고, 금제품이면 세관 앞에서 고른다 ─────────── */
  function arrive(from, to, gid, qty, buy, head, esc) {
    var pb = port(to) || { name: to, danger: 0 };
    var g = goodById(gid);
    if (!G.sea.goods) G.sea.goods = {};
    if (G.sea.goods[gid] == null || isNaN(G.sea.goods[gid])) delete G.sea.goods[gid];
    qty = Math.max(0, Math.round(qty || 0));
    var n = Math.min((G.sea.goods[gid] || 0), qty);
    if (n < 1) {
      modal(head + '<p class="lead">팔 것이 남지 않았다.</p><button class="btn ghost wide mt10" onclick="closeModal();render()">닫기</button>');
      return;
    }
    if (!g) { sellNormal(from, to, gid, n, buy, head); return; }
    var watch = V38.watchAt(g, to, n);
    if (chance(watch)) { bustModal(from, to, g, n, buy, head); return; }
    sellSmug(from, to, g, n, buy, head, 1);
  }
  function sellNormal(from, to, gid, n, buy, head) {
    var pb = port(to) || { name: to };
    var sell = Math.max(1, Math.round((window.seaPrice ? seaPrice(gid, to) : 10) * .8));
    G.sea.goods[gid] = Math.max(0, (G.sea.goods[gid] || 0) - n);
    if (G.sea.goods[gid] <= 0) delete G.sea.goods[gid];
    gold(sell * n);
    var profit = (sell - buy) * n;
    G.stats.tradeProfit = (G.stats.tradeProfit || 0) + Math.max(0, profit);
    addRep(profit > 0 ? cl(1 + Math.round(profit / 120), 1, 6) : -1);
    if (G.sea.ports.indexOf(to) < 0) G.sea.ports.push(to);
    try { if (window.autoSave) autoSave(); } catch (e) { }
    modal(head + '<h3>' + es(pb.name) + '에 닿았다</h3>' +
      '<p class="lead">' + es((window.ITEMS && ITEMS[gid] ? ITEMS[gid].name : gid)) + ' ' + n + '개를 ' + sell + '금화에 팔았다.<br>' +
      (profit >= 0 ? '남은 것 ' + num(profit) + '금화' : '손해 ' + num(-profit) + '금화') + '</p>' +
      '<div class="small">무역 평판 ' + rep() + '</div>' +
      '<button class="btn gold wide mt10" onclick="closeModal();render()">항구로 돌아간다</button>');
  }
  function smugStats() {
    try { var s = V37().state(); if (!s.smug) s.smug = { caught: 0, runs: 0, profit: 0, fine: 0 }; return s.smug; } catch (e) { return { caught: 0, runs: 0, profit: 0, fine: 0 }; }
  }
  function sellSmug(from, to, g, n, buy, head, cut) {
    var pb = port(to) || { name: to, danger: 0 };
    var sell = Math.round(V38.sellAt(g, to) * (cut == null ? 1 : cut));
    G.sea.goods[g.id] = Math.max(0, (G.sea.goods[g.id] || 0) - n);
    if (G.sea.goods[g.id] <= 0) delete G.sea.goods[g.id];
    gold(sell * n);
    var sm = smugStats();
    var profitC = (sell - buy) * n;
    sm.runs++; sm.profit += Math.max(0, profitC);
    addRep(-1);
    if (G.sea.ports.indexOf(to) < 0) G.sea.ports.push(to);
    try { if (window.autoSave) autoSave(); } catch (e) { }
    modal(head + '<h3>' + es(pb.name) + ' 뒷골목</h3>' +
      '<p class="lead">세관을 지나 창고 뒤에서 짐을 넘겼다.<br>' + es(g.n) + ' ' + n + '개를 ' + sell + '금화에 팔았다.</p>' +
      '<div class="small">' + (profitC >= 0 ? '남은 것 ' + num(profitC) + '금화' : '손해 ' + num(-profitC) + '금화') +
      ' · 정식 값의 ' + (Math.round(sell / Math.max(1, g.legal) * 10) / 10) + '배 · 무역 평판 ' + rep() + '</div>' +
      '<button class="btn gold wide mt10" onclick="closeModal();render()">항구로 돌아간다</button>');
  }

  /* ── 세관 앞: 고른다 ────────────────────────────────── */
  var BUST = null;
  function bustModal(from, to, g, n, buy, head) {
    var pb = port(to) || { name: to, danger: 0 };
    var kd = kingdomForPort(to) || {};
    var bribe = Math.round(55 + n * 16 + (pb.danger || 0) * 9);
    var deal = Math.round(bribe * 2);
    BUST = { from: from, to: to, good: g.id, n: n, buy: buy, head: head || '' };
    modal((head || '') + '<h3>' + es(pb.name) + ' 세관</h3>' +
      '<p class="lead">짐을 살피던 세관원이 ' + es(g.n) + ' ' + n + '개를 알아봤다.<br>' + es(kd.name || '') + '에서는 ' + es(g.cat) + '이(가) 금지품이다.<br>순순히 압수당할 수도, 세관원과 손을 잡을 수도 있다.</p>' +
      '<div class="small">세관원이 요구하는 뇌물 ' + num(bribe) + '금화 · 담합 ' + num(deal) + '금화</div>' +
      '<div class="v38bust">' +
      '<button class="btn gold" onclick="A(\'v38Bust\',\'bribe\')"><b>뇌물</b><span>' + num(bribe) + '금화 · 세관원이 눈감아 준다</span></button>' +
      '<button class="btn" onclick="A(\'v38Bust\',\'deal\')"><b>담합</b><span>' + num(deal) + '금화 · 이 항구가 7일 눈감아 준다</span></button>' +
      '<button class="btn" onclick="A(\'v38Bust\',\'confiscate\')"><b>압수당한다</b><span>짐을 잃고 벌금 · 수배는 없다</span></button>' +
      '<button class="btn ghost" onclick="A(\'v38Bust\',\'run\')"><b>달아난다</b><span>짐 절반을 잃고 수배가 붙는다</span></button>' +
      '</div>');
  }
  ACT.v38Bust = function (how) {
    var b = BUST; if (!b) { closeModal(); return; }
    var pb = port(b.to) || { name: b.to, danger: 0 };
    var g = goodById(b.good) || { n: '금제품', cat: '금제품', legal: 10, id: b.good };
    var kd = kingdomForPort(b.to) || {};
    var n = b.n, buy = b.buy, out = '';
    var price = V38.sellAt(g, b.to) * n;
    var bribe = Math.round(55 + n * 16 + (pb.danger || 0) * 9);
    var dealC = bribe * 2;
    if (how === 'bribe') {
      if ((G.gold || 0) < bribe) { toast('뇌물로 줄 금화가 모자란다'); return; }
      gold(-bribe);
      var p = cl(.42 + (rep() - 30) * .006 + (G.level || 1) * .006, .15, .9);
      if (chance(p)) {
        sellSmug(b.from, b.to, g, n, buy, '', .88);
        out = '<div class="small">세관원이 봉투를 소매에 넣고 고개를 끄덕였다 · 값에서 몫이 빠졌다</div>';
        BUST = null;
        closeModal();
        modal('<h3>' + es(pb.name) + ' 세관</h3><p class="lead">뇌물 ' + num(bribe) + '금화를 건넸다. 세관원이 짐을 덮고 지나가게 해 주었다.<br>' + es(g.n) + ' ' + n + '개를 ' + Math.round(V38.sellAt(g, b.to) * .88) + '금화에 넘겼다.</p>' + out +
          '<div class="small">무역 평판 ' + rep() + ' · 몫을 뺏긴 만큼 남는 것이 적다</div>' +
          '<button class="btn gold wide mt10" onclick="closeModal();render()">항구로 돌아간다</button>');
        return;
      }
      confiscate(b, g, n, bribe, '세관원이 봉투만 챙기고 짐을 압수했다');
      return;
    }
    if (how === 'deal') {
      if ((G.gold || 0) < dealC) { toast('담합에 쓸 금화가 모자란다'); return; }
      gold(-dealC);
      if (!G.v38) G.v38 = {};
      if (!G.v38.deal) G.v38.deal = {};
      G.v38.deal[b.to] = { until: day() + 7, cut: .12, day: day() };
      BUST = null;
      if (G.sea.ports.indexOf(b.to) < 0) G.sea.ports.push(b.to);
      addRep(-2);
      var got = sellDeal(b, g, n, .88);
      closeModal();
      modal('<h3>' + es(pb.name) + ' 세관</h3><p class="lead">세관원과 손을 잡았다. ' + num(dealC) + '금화를 건네고 앞으로 이 항구에서는 서로 눈을 감아 주기로 했다.<br>' +
        es(g.n) + ' ' + n + '개를 ' + got + '금화에 넘겼다.</p>' +
        '<div class="small">앞으로 7일 · 이 항구의 단속이 크게 줄고 값에서 12%를 떼인다 · 무역 평판 ' + rep() + '</div>' +
        '<button class="btn gold wide mt10" onclick="closeModal();render()">항구로 돌아간다</button>');
      return;
    }
    if (how === 'confiscate') {
      confiscate(b, g, n, Math.round(25 + n * 12 + (pb.danger || 0) * 5), '순순히 짐을 내주었다');
      return;
    }
    /* 달아난다: 짐 절반을 잃고 수배 */
    var keep = Math.max(0, Math.floor(n / 2));
    G.sea.goods[g.id] = Math.max(0, (G.sea.goods[g.id] || 0) - (n - keep));
    if (G.sea.goods[g.id] <= 0) delete G.sea.goods[g.id];
    smugStats().caught++;
    addRep(-4);
    try { if (window.V32 && V32.crime) V32.crime((pb.region || G.place), 40 + n * 12, '세관을 따돌리고 금제품을 들여왔다'); } catch (e) { }
    var hurt = chance(.3);
    if (hurt) { G.hp = Math.max(1, G.hp - (6 + Math.round(n * 2))); }
    try { if (window.autoSave) autoSave(); } catch (e2) { }
    BUST = null;
    var keepGold = 0;
    if (keep > 0) {
      keepGold = sellDeal(b, g, keep, .7);
    }
    closeModal();
    modal('<h3>' + es(pb.name) + ' 세관</h3><p class="lead">짐을 끌어안고 뒷골목으로 달아났다. ' + (n - keep) + '개는 세관에 남았다.' +
      (keep > 0 ? '<br>남은 ' + keep + '개를 급한 값에 넘겨 ' + keepGold + '금화를 챙겼다.' : '') +
      (hurt ? '<br>쫓아오던 순찰대에 붙들려 다쳤다.' : '') + '</p>' +
      '<div class="small">' + es(kd.name || '') + '에 수배가 붙었다 · 무역 평판 ' + rep() + '</div>' +
      '<button class="btn gold wide mt10" onclick="closeModal();render()">항구로 돌아간다</button>');
  };
  function sellDeal(b, g, n, cut) {
    var sell = Math.round(V38.sellAt(g, b.to) * (cut == null ? 1 : cut));
    G.sea.goods[g.id] = Math.max(0, (G.sea.goods[g.id] || 0) - n);
    if (G.sea.goods[g.id] <= 0) delete G.sea.goods[g.id];
    gold(sell * n);
    var sm = smugStats();
    sm.runs++; sm.profit += Math.max(0, (sell - b.buy) * n);
    if (G.sea.ports.indexOf(b.to) < 0) G.sea.ports.push(b.to);
    try { if (window.autoSave) autoSave(); } catch (e) { }
    BUST = null;
    return sell;
  }
  function confiscate(b, g, n, fine, why) {
    var pb = port(b.to) || { name: b.to, danger: 0 };
    var sm = smugStats();
    G.sea.goods[g.id] = Math.max(0, (G.sea.goods[g.id] || 0) - n);
    if (G.sea.goods[g.id] <= 0) delete G.sea.goods[g.id];
    var paid = Math.min(G.gold || 0, fine);
    gold(-paid);
    sm.caught++; sm.fine += paid;
    addRep(-3);
    try { if (window.deed) deed('bad', 1); } catch (e) { }
    try { if (window.autoSave) autoSave(); } catch (e2) { }
    BUST = null;
    closeModal();
    modal('<h3>' + es(pb.name) + ' 세관</h3>' +
      '<p class="lead">' + why + '.<br>' + es(g.n) + ' ' + n + '개를 압수당하고 벌금 ' + num(paid) + '금화를 물었다.</p>' +
      '<div class="small">무역 평판 ' + rep() + ' · 이번에는 수배가 붙지 않았다</div>' +
      '<button class="btn ghost wide mt10" onclick="closeModal();render()">항구로 돌아간다</button>');
  }
  V38.bust = bustModal;

  /* ── 바다 화면: 나라별 금제품 판 + 내 배·호위선 그림 ───────── */
  try {
    var _sea = VIEWS.sea;
    if (_sea && !_sea.__v38) {
      VIEWS.sea = function (sc) {
        var r = _sea.apply(this, arguments);
        try {
          var old = sc.querySelector('.v37smpwrap');
          if (old && old.parentNode) old.parentNode.removeChild(old);
          var pads = sc.querySelectorAll('.pad');
          var host = pads.length ? pads[pads.length - 1] : sc.querySelector('.pad');
          if (!host || host.querySelector('.v38smpwrap')) return r;
          var d = document.createElement('div');
          d.className = 'v38smpwrap';
          d.innerHTML = seaPanel();
          var box = host.querySelector('.v36trade');
          if (box && box.parentNode === host) box.insertAdjacentElement('afterend', d);
          else {
            var rep0 = host.querySelector('.v36rep');
            if (rep0 && rep0.parentNode) rep0.parentNode.insertAdjacentElement('afterend', d);
            else host.appendChild(d);
          }
          Array.prototype.forEach.call(host.querySelectorAll('button[onclick*="v36Route"]'), function (b) {
            b.setAttribute('onclick', String(b.getAttribute('onclick')).replace(/v36Route/g, 'v38Prep'));
          });
          Array.prototype.forEach.call(host.querySelectorAll('button[onclick*="v37Prep"]'), function (b) {
            b.setAttribute('onclick', String(b.getAttribute('onclick')).replace(/v37Prep/g, 'v38Prep'));
          });
        } catch (e) { window.__v38seaErr = String(e && e.message || e); }
        return r;
      };
      VIEWS.sea.__v38 = 1;
    }
  } catch (e) { }

  function shipArt(ship) {
    try {
      var sp = ship && window.SHIP ? SHIP[ship.shipId] : null;
      if (!sp) return 'img/ship/mine.webp';
      if (sp.kind === '전선' || sp.kind === '해적선') return 'img/ship/escort-l.webp';
      return 'img/ship/mine.webp';
    } catch (e) { return 'img/ship/mine.webp'; }
  }
  function seaPanel() {
    var rs = smugRoutes(3);
    var sm = smugStats();
    var esc = escortOf();
    var ship = shipNow();
    var h = '<div class="v38smp"><h4>금제품 밀수 · 나라마다 다른 금지품</h4>' +
      '<div class="small">금지한 나라 항구에 들어가면 값이 3~4배로 뛴다 · 걸리면 뇌물·담합·압수·수배 가운데 고른다.</div>';
    if (!rs.length) h += '<div class="small mt6">지금은 실어 나를 만한 금제품이 없다 · 다른 항구를 찾아가라.</div>';
    rs.forEach(function (x) {
      var q = Math.max(0, Math.min(6, Math.max(0, cargoCap() - cargoUsed()), Math.floor((G.gold || 0) / Math.max(1, x.buy))));
      var fn = ''; try { fn = port(x.from).name; } catch (e) { fn = x.from; }
      h += '<div class="v38smrow"><div><b>' + es(fn + ' → ' + x.toName) + '</b> <i class="v38kdname">' + es(x.kingdom) + '</i><br>' +
        '<span>' + es(x.goodName) + ' · ' + x.buy + ' → ' + x.sell + '금화 <b>정식 값의 ' + x.mul + '배</b></span></div>' +
        '<div><span class="warn">단속 ' + Math.round(x.risk * 100) + '%</span><br>' +
        '<button class="btn sm ' + (q > 0 ? 'ember' : 'ghost') + '" onclick="A(\'v38Prep\',\'' + x.from + '|' + x.to + '|' + x.good + '\')">' + (q > 0 ? q + '개 싣는다' : '짐칸·금화 모자람') + '</button></div></div>';
    });
    if (sm.caught || sm.runs) h += '<div class="small mt6">밀수 ' + sm.runs + '번 · 세관에 걸린 것 ' + (sm.caught || 0) + '번 · 남긴 것 ' + num(sm.profit) + '금화</div>';
    h += '</div>';
    /* 내 배 · 호위선 그림 */
    h += '<div class="v38fleet"><h4>내 배와 호위선</h4><div class="v38fships">' +
      '<div class="v38fship"><img src="' + shipArt(ship) + '" alt="">' +
      '<span>내 배 · ' + es(ship ? (SHIP[ship.shipId] ? SHIP[ship.shipId].name : '배') : '없음') + '<br>체력 ' + Math.round(ship ? ship.hp : 0) + '</span></div>' +
      (esc ? '<div class="v38fship esc"><img src="' + esc.art + '" alt="">' +
        '<span>' + (esc.kind === 'large' ? '대형 호위선' : '소형 호위선') + '<br>체력 ' + Math.round(esc.hp) + ' / ' + esc.max + '</span></div>'
        : '<div class="v38fship none"><span>호위선 없음<br>항해를 준비할 때 붙일 수 있다</span></div>') +
      '</div><div class="small">호위선은 해적을 물리고, 해전에서 함께 포를 쏘고 적 포탄을 막는다.</div></div>';
    return h;
  }
  V38.seaPanel = seaPanel;

  /* ── 해전: 호위선이 함께 싸운다 ───────────────────────── */
  function foeArt(kind) {
    return kind === 'pirate' ? 'img/ship/pirate.webp' : kind === 'merchant' ? 'img/ship/mine.webp'
      : kind === 'navy' ? 'img/ship/escort-l.webp' : 'img/ship/pirate.webp';
  }
  try {
    var _sb = VIEWS.seabattle;
    if (_sb && !_sb.__v38) {
      VIEWS.seabattle = function (sc) {
        var r = _sb.apply(this, arguments);
        try {
          var B = UI.sea; if (!B) return r;
          var img = sc.querySelector('.foe .art img.foeimg');
          if (img) { img.setAttribute('src', foeArt(B.foe.kind)); img.className = 'foeimg shipart'; }
          var esc = escortOf();
          var battle = sc.querySelector('.battle');
          if (battle) battle.classList.add('v38seab');
          if (battle && !battle.querySelector('.v38seafleet')) {
            var ship = shipNow();
            var d = document.createElement('div');
            d.className = 'v38seafleet';
            d.innerHTML = '<div class="v38fship"><img src="' + shipArt(ship) + '" alt=""><span>내 배<br>체력 ' + Math.round(ship ? ship.hp : 0) + '</span></div>' +
              (esc ? '<div class="v38fship esc"><img src="' + esc.art + '" alt=""><span>' + (esc.kind === 'large' ? '대형 호위선' : '소형 호위선') + '<br>체력 ' + Math.round(esc.hp) + ' / ' + esc.max + '</span></div>' : '') +
              '<div class="v38fship foe"><img src="' + foeArt(B.foe.kind) + '" alt=""><span>적선 ' + es(B.foe.name) + '<br>체력 ' + Math.max(0, Math.ceil(B.foe.hp)) + '</span></div>';
            var host = battle.querySelector('.combatants');
            if (host && host.parentNode) host.parentNode.insertBefore(d, host);
            else battle.appendChild(d);
          }
        } catch (e) { window.__v38sbErr = String(e && e.message || e); }
        return r;
      };
      VIEWS.seabattle.__v38 = 1;
    }
  } catch (e) { }

  function seaLog(t) { try { if (UI.sea && UI.sea.log) UI.sea.log.push(t); } catch (e) { } }
  /* 호위선 포격 */
  function escortFire() {
    var B = UI.sea, esc = escortOf();
    if (!B || B.done || !esc || esc.hp <= 0) return 0;
    var e = escortDef(esc.kind);
    var st = null; try { st = shipStat(activeShip()); } catch (err) { st = { atk: 10 }; }
    var d = Math.max(2, Math.round((st.atk || 10) * (e.gun || .3) * (0.85 + Math.random() * .3)));
    B.foe.hp = Math.max(0, B.foe.hp - d);
    seaLog((esc.kind === 'large' ? '대형' : '소형') + ' 호위선이 포를 쏘았다 · ' + d + ' 피해');
    B.v38escFired = (B.v38escFired || 0) + 1;
    return d;
  }
  /* 호위선이 적 포탄을 막는다 */
  function escortGuard(before) {
    var B = UI.sea, esc = escortOf();
    if (!B || !esc || esc.hp <= 0 || !before) return 0;
    var ship = shipNow(); if (!ship) return 0;
    var e = escortDef(esc.kind);
    var dmg = Math.max(0, (before.shipHp || 0) - (ship.hp || 0));
    if (dmg <= 0) return 0;
    var cut = Math.round(dmg * (e.guard || 0));
    if (cut <= 0) return 0;
    ship.hp = Math.min(999, (ship.hp || 0) + cut);
    esc.hp = Math.max(0, esc.hp - Math.round(cut * .6));
    seaLog('호위선이 적 포탄을 몸으로 막았다 · 배 피해 ' + cut + ' 줄어듦');
    if (esc.hp <= 0) seaLog((esc.kind === 'large' ? '대형' : '소형') + ' 호위선이 침몰했다');
    return cut;
  }
  function wrapSea(name, extra) {
    try {
      var f = ACT[name];
      if (!f || f.__v38) return;
      ACT[name] = function () {
        var B = UI.sea;
        if (!B || B.done) return f.apply(this, arguments);
        var esc = escortOf();
        if (esc && esc.hp > 0) {
          try { extra && extra(B, esc); } catch (e) { }
          try { escortFire(); } catch (e) { }
          if (B.foe.hp <= 0) seaLog('적선이 부서져 내려앉는다');
        }
        var ship = shipNow();
        var before = { shipHp: ship ? ship.hp : 0, hp: G.hp };
        var r = f.apply(this, arguments);
        if (esc && esc.hp > 0 && UI.sea && !UI.sea.done) { try { escortGuard(before); } catch (e) { } }
        try { if (UI.sea) render(); } catch (e) { }
        return r;
      };
      ACT[name].__v38 = 1;
    } catch (e) { }
  }
  wrapSea('seaAttack');
  wrapSea('seaRam');
  wrapSea('seaFire');
  wrapSea('seaBoard', function (B, esc) {
    /* 등선에 호위선 병사들이 함께 오른다 */
    try { G.sea.crew.boatswain = (G.sea.crew.boatswain || 0) + (esc.kind === 'large' ? 2 : 1); B.v38board = 1; } catch (e) { }
  });
  /* 등선 뒤 원래 값으로 되돌린다 */
  try {
    var _finish = ACT.seaBoard;
    if (_finish && !_finish.__v38b) {
      ACT.seaBoard = function () {
        var b0 = null;
        try { b0 = G.sea.crew.boatswain || 0; } catch (e) { }
        var r = _finish.apply(this, arguments);
        try {
          if (UI.sea && UI.sea.v38board) { G.sea.crew.boatswain = b0; UI.sea.v38board = 0; }
        } catch (e) { }
        return r;
      };
      ACT.seaBoard.__v38b = 1;
    }
  } catch (e) { }

  /* ── 확인용 ─────────────────────────────────────────── */
  V38.seaFacts2 = function () {
    var esc = escortOf();
    return {
      goods: LIST.length,
      routes: smugRoutes(3),
      escorts: V38.escorts(),
      escort: esc,
      deal: (G.v38 && G.v38.deal) ? G.v38.deal : {},
      ports: knownPorts().map(function (pid) {
        var k = kingdomForPort(pid) || {};
        return { id: pid, name: (port(pid) || {}).name, kingdom: k.name, form: k.form, bans: bansOf(pid).map(function (b) { return b.cat; }) };
      }),
      panel: !!document.querySelector('.v38smpwrap'),
      fleet: !!document.querySelector('.v38fleet')
    };
  };
  window.V38 = V38;
})();
