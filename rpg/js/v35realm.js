/* ── v35: 영지 다스리기 — 내정·인사·군사·계략·외교 ─────────────────
   《삼국지》처럼 마을·성채를 다스린다. 치안·농업·상업·성벽을 올리고,
   사람을 세우고, 병사를 모아 훈련해 출진하고, 계략을 쓰고, 세력과
   동맹·불가침·조공·선전포고를 맺는다. 한 날이 지나면 세력 판도와
   마을의 번영이 실제로 움직이고, 그 번영이 그 고장의 시세에 붙는다. */
(function () {
  'use strict';

  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function hStr(s) { var x = 2166136261; s = String(s || ''); for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = (x * 16777619) >>> 0; } return x >>> 0; }
  function n1(v) { return Math.round(v); }
  /* 받침에 맞는 조사 (모사로 / 내정관으로) */
  function ro(word) {
    var t = String(word || '').charCodeAt(String(word || '').length - 1);
    if (t < 0xac00 || t > 0xd7a3) return word + '로';
    var jong = (t - 0xac00) % 28;
    if (!jong || jong === 8) return word + '로';
    return word + '으로';
  }
  function eul(word) {      /* 을/를 */
    var w = String(word || ''), t = w.charCodeAt(w.length - 1);
    if (t < 0xac00 || t > 0xd7a3) return w + '을';
    var jong = (t - 0xac00) % 28;
    return ((!jong || jong === 8) ? w + '를' : w + '을');
  }
  function iga(word) {     /* 이/가 */
    var w = String(word || ''), t = w.charCodeAt(w.length - 1);
    if (t < 0xac00 || t > 0xd7a3) return w + '이';
    return ((t - 0xac00) % 28 ? w + '이' : w + '가');
  }
  function gwa(word) {
    var t = String(word || '').charCodeAt(String(word || '').length - 1);
    if (t < 0xac00 || t > 0xd7a3) return word + '와';
    return ((t - 0xac00) % 28) ? word + '과' : word + '와';
  }

  var V35R = window.V35R = window.V35R || {};

  function S() {
    if (!window.G) return null;
    if (!G.v35) G.v35 = {};
    var s = G.v35;
    if (!s.towns) s.towns = {};
    if (!s.pact) s.pact = {};
    if (!s.log) s.log = [];
    if (!s.ambush) s.ambush = 0;
    if (s.day == null) s.day = 0;
    return s;
  }
  function log(txt) {
    var s = S(); if (!s) return;
    s.log.unshift({ day: G.day, text: String(txt) });
    if (s.log.length > 40) s.log.length = 40;
  }

  /* ── 마을·성 찾기 ─────────────────────────────── */
  function allCities() { try { return window.makeCities ? makeCities() : []; } catch (e) { return []; } }
  function cityOf(id) { var l = allCities(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function regName(id) { return (window.REG && REG[id] && REG[id].name) || id || '어딘가'; }
  /* 지금 서 있는 고장의 성 하나 (깊은 성을 먼저) */
  function cityHere() {
    var list = allCities().filter(function (c) { return c.region === G.place; });
    if (!list.length) return allCities()[0] || null;
    var deep = list.filter(function (c) { return c.deep; });
    return (deep[0] || list[0]);
  }
  function devOf(id) { try { return window.devCity ? devCity(id) : null; } catch (e) { return null; } }

  /* ── 다스리는 땅 하나 ─────────────────────────── */
  function town(id) {
    var s = S(); if (!s) return null;
    if (s.towns[id]) return s.towns[id];
    var c = cityOf(id); if (!c) return null;
    var d = devOf(id) || {};
    var h = hStr(id);
    var rec = {
      id: id, own: 1,
      order: cl(Math.round(d.order || (30 + h % 40)), 5, 95),
      farm: 30 + (h >>> 3) % 45,
      trade: 25 + (h >>> 5) % 50,
      wall: 10 + ((c.size || 1) * 8),
      mood: cl(Math.round(d.mood || 50), 5, 95),
      tax: 2, troops: { foot: 0, bow: 0, horse: 0 }, train: 4,
      gov: '', war: '', mou: '', days: 0, log: [], raid: 0
    };
    s.towns[id] = rec;
    return rec;
  }
  function mine() {
    var s = S(); if (!s) return [];
    return Object.keys(s.towns).filter(function (k) { return s.towns[k] && s.towns[k].own; }).map(function (k) {
      var c = cityOf(k) || { name: regName(k), region: G.place };
      return { rec: s.towns[k], city: c, id: k };
    });
  }
  function curTownId() {
    var l = mine(); if (!l.length) return null;
    var want = (window.UI && UI.v35Town) || '';
    for (var i = 0; i < l.length; i++) if (l[i].id === want) return want;
    return l[0].id;
  }
  function cur() { var id = curTownId(); return id ? town(id) : null; }

  function officer(id) {
    try { return (window.OFFICER_POOL && OFFICER_POOL[id]) || null; } catch (e) { return null; }
  }
  function offRec(id) { try { if (!G.th) threeInit(); return G.th.off[id] || null; } catch (e) { return null; } }
  function mineOfficers() {
    var out = [];
    try {
      var pool = window.OFFICER_POOL || {};
      Object.keys(pool).forEach(function (k) {
        var r = offRec(k);
        if (r && r.mine) out.push({ id: k, o: pool[k], rec: r });
      });
    } catch (e) { }
    return out;
  }
  function offAt(id) { var r = offRec(id); return r && r.mine ? r : null; }
  /* ── 장수 특기(v36): 사람마다 살아 있는 재주 ───────────────
     직업(역할)에 따라 내정·군사·계략·세입·성벽·민심에 실제로 붙는다. */
  var TRAIT = {
    '검객': { n: '검술', war: 2.4, order: .4, desc: '앞에 서서 병을 이끈다 · 전력이 오른다' },
    '약초꾼': { n: '약초 다루기', order: 1.2, mood: .5, desc: '다친 이를 돌보고 치안을 살핀다' },
    '밀수업자': { n: '밀수 길', trade: 1.4, money: .6, desc: '값과 길을 안다 · 상업과 세입이 오른다' },
    '사제': { n: '설법', mood: 1.4, order: .9, desc: '사람의 마음을 다독인다 · 민심이 오른다' },
    '대장장이': { n: '병기 벼림', war: 1.4, wall: 1.1, desc: '병기를 벼려 전력과 성벽을 올린다' },
    '비술사': { n: '계략', mou: 1.6, desc: '계략이 잘 통한다' },
    '정보상': { n: '첩보', mou: 1.2, order: .8, desc: '소문을 모아 계략과 치안을 돕는다' },
    '상단 주인': { n: '상술', trade: 1.8, money: 1, desc: '장을 키운다 · 상업과 세입이 크게 오른다' },
    '항만 두목': { n: '뱃길', trade: 1.5, money: .8, desc: '배와 길을 쥔다 · 교역이 늘어난다' },
    '어부 대표': { n: '물때', farm: 1.4, desc: '물과 때를 읽는다 · 농업이 오른다' },
    '성주': { n: '수성', wall: 1.8, war: .8, desc: '성을 지키는 데 익숙하다 · 성벽과 전력이 오른다' },
    '항만장': { n: '부두', trade: 1.3, desc: '부두를 맡아 교역을 늘린다' },
    '사서': { n: '기록', farm: .8, mou: .7, desc: '장부와 기록을 맡는다' },
    '목수': { n: '성벽 짓기', wall: 1.6, desc: '성을 세우고 고친다' },
    '연금술사': { n: '화약', war: 1, mou: .6, desc: '병기와 화약을 만든다' },
    '요리사': { n: '배급', mood: 1.2, order: .7, desc: '사람을 먹여 민심과 치안을 지킨다' },
    '등대지기': { n: '길잡이', order: 1.1, trade: .6, desc: '밤길을 밝힌다 · 치안이 오른다' },
    '사절': { n: '말솜씨', mou: .8, money: .5, desc: '사신 일에 능하다' },
    '뗏목 두목': { n: '늪길', trade: .9, farm: .6, desc: '물길을 안다' },
    '해적 두목': { n: '약탈', war: 1.3, trade: .5, desc: '싸움과 장물에 능하다' },
    '순례자 대표': { n: '신앙', mood: 1.4, desc: '신전의 뜻을 전해 민심을 모은다' },
    '학자': { n: '학식', mou: 1, farm: .5, desc: '옛 글과 셈을 안다' },
    '폐허 마을 대표': { n: '재건', farm: .8, wall: .7, desc: '무너진 땅을 다시 세운다' }
  };
  function traitOf(id) {
    var o = officer(id);
    return (o && TRAIT[o.role]) || { n: '', war: 0, trade: 0, farm: 0, money: 0, wall: 0, order: 0, mood: 0, mou: 0, desc: '' };
  }
  function tOf(rec) { return traitOf(rec); }
  function offScore(rec, kind) {
    var r = rec ? offRec(rec) : null;
    if (!r || !r.mine) return 0;
    var o = officer(rec); if (!o) return 0;
    var t = TRAIT[o.role] || {};
    if (kind === 'gov') return Math.round((o.jeong + o.inang) / 2 + (t.order || 0) * 1.2);
    if (kind === 'war') return Math.round((o.ji + o.wu) / 2 + (t.war || 0) * 1.5);
    if (kind === 'mou') return Math.round(o.mou + (t.mou || 0) * 1.5);
    return 0;
  }
  function prosperity(rec) {
    if (!rec) return 50;
    var p = rec.order * .34 + rec.farm * .34 + rec.trade * .32;
    p += offScore(rec.gov, 'gov') * .35;
    var t = tOf(rec.gov);
    p += (t.trade || 0) * 1.4 + (t.farm || 0) * .8 + (t.mood || 0) * .6;
    return cl(Math.round(p), 0, 100);
  }
  function townPower(rec) {
    if (!rec) return 0;
    var t = rec.troops || {};
    var men = (t.foot || 0) + (t.bow || 0) + (t.horse || 0);
    var p = (t.foot || 0) * 10 + (t.bow || 0) * 12 + (t.horse || 0) * 18;
    p *= 1 + (rec.train || 0) * .028;
    p *= 1 + offScore(rec.war, 'war') * .02;
    p *= 1 + (tOf(rec.war).war || 0) * .03;
    p += men * .4;
    return Math.round(p);
  }
  function capOf(rec) {
    if (!rec) return 0;
    return Math.round(30 + rec.wall * 1.4 + offScore(rec.war, 'war') * 3 + (tOf(rec.war).wall || 0) * 2);
  }
  function menOf(rec) { var t = rec && rec.troops || {}; return (t.foot || 0) + (t.bow || 0) + (t.horse || 0); }
  /* 하루에 들어오는 세수 (보이는 값과 실제로 들어오는 값이 같게) */
  function estIncome(rec) {
    if (!rec) return 0;
    var c = cityOf(rec.id) || { pop: 100 };
    var g = offScore(rec.gov, 'gov');
    var pop = Math.max(40, c.pop || 100);
    return Math.round(pop * .012 * (1 + rec.trade / 120) * (1 + rec.tax * .28) + g * .8 + (tOf(rec.gov).money || 0) * 4);
  }

  /* ── 세력 ──────────────────────────────────────── */
  function facts() {
    try { if (window.threeInit) threeInit(); } catch (e) { }
    return (G.th && G.th.factions) || {};
  }
  function factionList() { return (window.FACTIONS || []); }
  function fac(id) { var l = factionList(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function townFacId(cityId) {
    try { var f = window.factionOf ? factionOf(cityId) : null; return f ? f.id : ''; } catch (e) { return ''; }
  }
  function pact(id) {
    var s = S(); if (!s) return { rel: '평화', trust: 40 };
    if (!s.pact[id]) s.pact[id] = { rel: '평화', trust: 40, since: 0, allyUntil: 0, truceUntil: 0, tributeUntil: 0 };
    var p = s.pact[id];
    if (p.allyUntil == null) p.allyUntil = 0;
    if (p.truceUntil == null) p.truceUntil = 0;
    if (p.tributeUntil == null) p.tributeUntil = 0;
    return p;
  }
  function relationOf(id) {
    var f = facts()[id] || {};
    var p = pact(id);
    if (f.war || p.rel === '전쟁') return '전쟁';
    if (p.rel === '동맹') {
      if (p.allyUntil && G.day > p.allyUntil) { p.rel = '평화'; f.ally = 0; return '평화'; }
      return '동맹';
    }
    if (f.ally) return '동맹';
    if (p.rel === '불가침') {
      if (p.truceUntil && G.day > p.truceUntil) { p.rel = '평화'; return '평화'; }
      return '불가침';
    }
    return '평화';
  }
  function untilTxt(p) {
    var out = [];
    if (p.rel === '동맹' && p.allyUntil) out.push('동맹 ' + Math.max(0, p.allyUntil - G.day) + '일 남음');
    if (p.rel === '불가침' && p.truceUntil) out.push('불가침 ' + Math.max(0, p.truceUntil - G.day) + '일 남음');
    if (p.rel === '동맹' && !p.allyUntil) out.push('동맹 · 기한 없음');
    if (p.rel === '불가침' && !p.truceUntil) out.push('불가침 · 기한 없음');
    if (p.tributeUntil && p.tributeUntil >= G.day) out.push('조공 ' + (p.tributeUntil - G.day) + '일 남음');
    return out.join(' · ');
  }
  function relTag(rel) {
    if (rel === '전쟁') return '<span class="v35tag hot">전쟁 중</span>';
    if (rel === '동맹') return '<span class="v35tag ok">동맹</span>';
    if (rel === '불가침') return '<span class="v35tag">불가침</span>';
    return '<span class="v35tag off">평화</span>';
  }

  /* ── 시세 연동: 다스리는 땅의 번영이 그 고장 값에 붙는다 ───────── */
  function placeProsperity(place) {
    var l = mine(), sum = 0, n = 0;
    l.forEach(function (x) {
      var c = x.city || {};
      if (c.region === place) { sum += prosperity(x.rec); n++; }
    });
    if (!n) return null;
    return Math.round(sum / n);
  }
  function unrestScale(place) {
    var s = S(); if (!s || !s.unrest) return 0;
    var u = s.unrest[place];
    if (!u || u.day < G.day) return 0;
    return 1;
  }
  function atWar() {
    try {
      var fl = factionList();
      for (var i = 0; i < fl.length; i++) {
        var f = (G.th && G.th.factions) ? G.th.factions[fl[i].id] : null;
        if (f && f.war) return 1;
        if (S() && S().pact[fl[i].id] && S().pact[fl[i].id].rel === '전쟁') return 1;
      }
    } catch (e) { }
    return 0;
  }
  function priceMul(place, good) {
    var p = placeProsperity(place);
    var m = 1;
    if (p != null) m *= 1 - .16 * (p - 50) / 50;      /* 번영하는 땅은 물건이 흔해 싸다 */
    if (p != null && atWar()) {                        /* 내 땅이 전쟁에 휩쓸리면 값이 오른다 */
      var it0 = window.ITEMS ? ITEMS[good] : null, ct = it0 && it0.cat || '';
      if (ct === '철' || ct === '말' || ct === '먹이' || ct === '곡물') m *= 1.09;
    }
    if (unrestScale(place)) {
      var it = window.ITEMS ? ITEMS[good] : null;
      var cat = it && it.cat || '';
      if (cat === '곡물' || cat === '먹이' || cat === '소금' || cat === '철') m *= 1.14;
    }
    return m;
  }
  function priceAt(place, good, sell) {
    var base = 1;
    try { base = window.V34 && V34.priceAt ? V34.priceAt(place, good, sell) : 1; } catch (e) { base = 1; }
    return Math.max(1, Math.round(base * priceMul(place, good)));
  }
  /* 상점 값도 같은 셈을 쓴다 */
  var _priceOf = window.priceOf;
  if (_priceOf && !_priceOf.__v35) {
    window.priceOf = function (id, buy) {
      var base = _priceOf.apply(null, arguments);
      try {
        var it = window.ITEMS ? ITEMS[id] : null;
        if (it && it.kind === '교역품') {
          var ref = it.price || 1;
          var m = priceAt(G.place, id, !buy);
          var k = cl(m / ref, .7, 1.45);
          return Math.max(1, Math.round(base * k));
        }
      } catch (e) { }
      return base;
    };
    window.priceOf.__v35 = 1;
  }
  /* 무역 화면의 '어디에 팔면 남는가'도 같은 셈으로 */
  var _best5 = window.V34 && V34.bestSale;
  if (_best5 && !_best5.__v35) {
    V34.bestSale = function (good, from) {
      var out = [], cheapest = 1e9;
      try {
        Object.keys(REG).forEach(function (p) {
          var r = REG[p]; if (!r) return;
          var open = p === 'village' || !!(G.flags && G.flags['rg_' + p]);
          var pr = priceAt(p, good, true);
          cheapest = Math.min(cheapest, priceAt(p, good, false));
          out.push({ place: p, name: r.name, price: pr, open: open ? 1 : 0 });
        });
      } catch (e) { return _best5.apply(null, arguments); }
      out.sort(function (a, b) { return b.price - a.price; });
      var best = out[0] || { price: 0 };
      return { best: out.slice(0, 3), margin: best.price - (isFinite(cheapest) ? cheapest : best.price), buyLow: cheapest, sellHigh: best.price };
    };
    V34.bestSale.__v35 = 1;
  }
  /* 무역 화면에서 사고팔 때도 같은 값 */
  if (window.ACT && ACT.landBuy && !ACT.landBuy.__v35) {
    ACT.landBuy = function (good) {
      try { landInit(); } catch (e) { return; }
      if (!ITEMS[good]) return;
      var p = priceAt(G.place, good, false);
      if (G.trade.credit < 20) { toast('신용이 낮아 거래를 거절당했다'); return; }
      if (window.carryLoad && window.carryCap && carryLoad() + 1 > carryCap()) { toast('짐이 너무 무겁다 · 수레를 늘려라'); return; }
      if (G.gold < p) { toast('금화가 모자란다'); return; }
      gold(-p); G.trade.stock[good] = (G.trade.stock[good] || 0) + 1;
      toast(eul(ITEMS[good].name) + ' ' + p + '금화에 샀다');
      render();
    };
    ACT.landBuy.__v35 = 1;
  }
  if (window.ACT && ACT.landSell && !ACT.landSell.__v35) {
    ACT.landSell = function (good) {
      try { landInit(); } catch (e) { return; }
      if (!(G.trade.stock[good] > 0)) { toast('팔 물건이 없다'); return; }
      var p = priceAt(G.place, good, true);
      G.trade.stock[good]--; if (G.trade.stock[good] <= 0) delete G.trade.stock[good];
      gold(p); G.trade.credit = cl((G.trade.credit || 0) + 1, 0, 100);
      toast(eul(ITEMS[good].name) + ' ' + p + '금화에 팔았다');
      render();
    };
    ACT.landSell.__v35 = 1;
  }

  /* ── 땅을 맡는다 ──────────────────────────────── */
  function claimCost() { return 120 + mine().length * 100; }
  ACT.v35Claim = function (cityId) {
    var c = cityId ? cityOf(cityId) : cityHere();
    if (!c) { toast('맡을 땅을 찾지 못했다'); return; }
    var s = S();
    if (s.towns[c.id] && s.towns[c.id].own) { toast('이미 다스리는 땅이다'); return; }
    var cost = claimCost();
    if (G.gold < cost) { toast('금화 ' + cost + '이 필요하다 · 땅을 맡으려면 값과 사람이 있어야 한다'); return; }
    gold(-cost);
    var rec = town(c.id); rec.own = 1;
    log(regName(c.region) + '의 ' + eul(c.name) + ' 맡았다');
    advance(2);
    toast(eul(c.name) + ' 맡았다 · 내정·인사·군사를 펼 수 있다');
    if (window.checkTitles) { try { checkTitles(); } catch (e) { } }
    UI.v35Town = c.id;
    render();
  };

  /* ── 내정 ─────────────────────────────────────── */
  var W4 = null;
  function work(name, cost, days, fn) {
    var rec = cur(); if (!rec) { toast('다스리는 땅이 없다'); return; }
    if (G.gold < cost) { toast('금화 ' + cost + '이 필요하다'); return; }
    gold(-cost);
    var r = fn(rec);
    rec.days += days;
    advance(days);
    log(regName(cityOf(rec.id).region) + ' ' + cityOf(rec.id).name + ' · ' + name + (r ? ' · ' + r : ''));
    toast(name + (r ? ' · ' + r : '') + ' (' + days + '일)');
    render();
  }
  ACT.v35Patrol = function () {
    work('순찰을 돌았다', 20, 2, function (rec) {
      var g = offScore(rec.gov, 'gov');
      rec.order = cl(rec.order + 8 + Math.round(g / 4) + Math.round((tOf(rec.gov).order || 0) * 2), 0, 100);
      rec.mood = cl(rec.mood + 1, 0, 100);
      return '치안 ' + n1(rec.order);
    });
  };
  ACT.v35Farm = function () {
    work('농지를 열었다', 30, 3, function (rec) {
      var g = offScore(rec.gov, 'gov');
      rec.farm = cl(rec.farm + 7 + Math.round(g / 5) + Math.round((tOf(rec.gov).farm || 0) * 2), 0, 100);
      return '농업 ' + n1(rec.farm);
    });
  };
  ACT.v35Market = function () {
    work('장을 열었다', 40, 2, function (rec) {
      var g = offScore(rec.gov, 'gov');
      rec.trade = cl(rec.trade + 7 + Math.round(g / 5) + Math.round((tOf(rec.gov).trade || 0) * 2), 0, 100);
      return '상업 ' + n1(rec.trade);
    });
  };
  ACT.v35Wall = function () {
    work('성벽을 보수했다', 50, 3, function (rec) {
      rec.wall = cl(rec.wall + 6 + Math.round(offScore(rec.gov, 'gov') / 6) + Math.round((tOf(rec.gov).wall || 0) * 2), 0, 100);
      return '성벽 ' + n1(rec.wall);
    });
  };
  ACT.v35Tax = function (d) {
    var rec = cur(); if (!rec) return;
    rec.tax = cl(rec.tax + (d > 0 ? 1 : -1), 0, 5);
    rec.mood = cl(rec.mood + (d > 0 ? -4 : 3), 0, 100);
    toast('세율 ' + (rec.tax * 10) + '% · 민심 ' + n1(rec.mood));
    render();
  };

  /* ── 인사 ─────────────────────────────────────── */
  ACT.v35Post = function (oid, post) {
    var rec = cur(); if (!rec) { toast('다스리는 땅이 없다'); return; }
    var r = offRec(oid); if (!r || !r.mine) { toast('내 사람이 아니다'); return; }
    /* 한 사람은 한 자리만 */
    ['gov', 'war', 'mou'].forEach(function (k) { if (rec[k] === oid) rec[k] = ''; });
    var o = officer(oid);
    if (post === 'none') {
      r.post = ''; r.town = '';
      toast(eul(o ? o.name : '그 사람') + ' 쉬게 했다');
    } else {
      r.post = post; r.town = rec.id; rec[post] = oid;
      r.loyalty = cl((r.loyalty || 50) + 3, 0, 100);
      var pn = { gov: '내정관', war: '군사관', mou: '모사' }[post] || post;
      toast((o ? o.name : '그 사람') + '을 ' + ro(pn) + '에 세웠다');
      log(cityOf(rec.id).name + ' · ' + (o ? o.name : '') + '을 ' + ro(pn) + '로 세웠다');
    }
    render();
  };
  ACT.v35Gift = function (oid) {
    var r = offRec(oid); if (!r || !r.mine) { toast('내 사람이 아니다'); return; }
    if (G.gold < 60) { toast('금화 60이 필요하다'); return; }
    gold(-60);
    r.loyalty = cl((r.loyalty || 50) + 9, 0, 100);
    var o = officer(oid);
    toast((o ? o.name : '그 사람') + '의 충성 ' + Math.round(r.loyalty));
    render();
  };
  ACT.v35Recruit = function (oid, how) {
    try { ACT.recruitOfficer(oid, how === 'gift' ? 'gift' : (how === 'invite' ? 'invite' : 'talk')); } catch (e) { }
    render();
  };
  ACT.v35Mission = function (oid, kind) {
    var rec = cur(); if (!rec) return;
    var r = offRec(oid); if (!r || !r.mine) { toast('내 사람이 아니다'); return; }
    var o = officer(oid) || { name: '그 사람' };
    advance(2);
    if (kind === 'watch') { rec.order = cl(rec.order + 4, 0, 100); toast(iga(o.name) + ' 마을을 살폈다 · 치안 ' + n1(rec.order)); }
    else if (kind === 'drill') { rec.train = cl(rec.train + 2, 0, 20); toast(iga(o.name) + ' 병을 조련했다 · 훈련 ' + rec.train); }
    else { var g = 20 + Math.round(offScore(oid, 'gov') * 3); gold(g); toast(iga(o.name) + ' 장부를 정리했다 · ' + g + '금화'); }
    r.loyalty = cl((r.loyalty || 50) + 1, 0, 100);
    render();
  };

  /* ── 군사 ─────────────────────────────────────── */
  var TROOPC = { foot: { n: '보병', gold: 40, men: 10, power: 10 }, bow: { n: '궁병', gold: 55, men: 8, power: 12 }, horse: { n: '기병', gold: 90, men: 5, power: 18 } };
  ACT.v35Recruit = function (kind) {
    var rec = cur(); if (!rec) { toast('다스리는 땅이 없다'); return; }
    var t = TROOPC[kind]; if (!t) return;
    if (menOf(rec) + t.men > capOf(rec)) { toast('병력이 성벽과 병영이 받는 만큼 찼다 · 성벽을 보수하라 (' + menOf(rec) + '/' + capOf(rec) + ')'); return; }
    if (G.gold < t.gold) { toast('금화 ' + t.gold + '이 필요하다'); return; }
    gold(-t.gold);
    rec.troops[kind] = (rec.troops[kind] || 0) + t.men;
    rec.order = cl(rec.order - 1, 0, 100);
    toast(t.n + ' ' + t.men + '명을 모았다 · ' + menOf(rec) + '/' + capOf(rec));
    render();
  };
  ACT.v35Train = function () {
    var rec = cur(); if (!rec) return;
    if (G.gold < 30) { toast('금화 30이 필요하다'); return; }
    if (!menOf(rec)) { toast('훈련할 병이 없다'); return; }
    if (rec.train >= 20) { toast('더 이상 단련할 수 없다'); return; }
    gold(-30);
    rec.train = cl(rec.train + 2, 0, 20);
    advance(2);
    log(cityOf(rec.id).name + ' · 병을 조련했다 · 훈련 ' + rec.train);
    toast('훈련 ' + rec.train + ' · 전력 ' + townPower(rec));
    render();
  };
  /* 출진: 가까운 적의 성 하나를 친다 */
  function targets() {
    var out = [], fid, st, list;
    var fs = facts();
    Object.keys(fs).forEach(function (k) {
      if (relationOf(k) === '동맹') return;
      st = fs[k] || {};
      (st.cities || []).forEach(function (cid) {
        var c = cityOf(cid); if (!c) return;
        var s = S();
        if (s.towns[cid] && s.towns[cid].own) return;
        out.push({ id: cid, city: c, facId: k, fac: fac(k) });
      });
    });
    return out.slice(0, 12);
  }
  function defOf(city) {
    var s = S();
    var rec = s.towns[city.id];
    var f = facts()[townFacId(city.id)] || { power: 100 };
    var wall = rec ? rec.wall : (10 + (city.size || 1) * 8);
    /* v36: 수비대가 부상으로 누워 있으면 그 성의 방어가 낮아진다 */
    var hurt = 0;
    if (s.foeHurt && s.foeHurt[city.id] && s.foeHurt[city.id] > G.day) hurt = 24;
    return Math.max(20, Math.round(30 + wall * 1.5 + (f.power || 100) * 2.2 + (city.size || 1) * 18 - hurt));
  }
  ACT.v35Sortie = function (cid) {
    var rec = cur(); if (!rec) { toast('다스리는 땅이 없다'); return; }
    if (!menOf(rec)) { toast('출진할 병이 없다 · 먼저 모병하라'); return; }
    var c = cityOf(cid); if (!c) return;
    var fid = townFacId(cid);
    if (relationOf(fid) === '동맹') { toast('동맹의 성은 칠 수 없다 · 먼저 선전포고하라'); return; }
    var def = defOf(c);
    var pow = townPower(rec);
    var amb = S().ambush ? 1.25 : 1;
    var roll = .85 + Math.random() * .35;
    var win = pow * amb * roll > def;
    advance(2);
    if (win) {
      rec.own = 1;
      var s = S();
      var t2 = s.towns[cid];
      if (!t2) { t2 = town(cid); s.towns[cid] = t2; }
      t2.own = 1;
      t2.wall = cl((t2.wall || 20) + 2, 0, 100);
      var lost = Math.round(menOf(rec) * .12);
      rec.troops.foot = Math.max(0, (rec.troops.foot || 0) - Math.round(lost * .6));
      rec.troops.bow = Math.max(0, (rec.troops.bow || 0) - Math.round(lost * .3));
      if (facts()[fid]) facts()[fid].power = cl((facts()[fid].power || 100) - 8, 10, 200);
      if (facts()[fid] && facts()[fid].cities) {
        var ix = facts()[fid].cities.indexOf(cid);
        if (ix >= 0) facts()[fid].cities.splice(ix, 1);
      }
      S().ambush = 0;
      log(eul(c.name) + ' 함락했다 · 세력 판도가 바뀌었다');
      try { G.stats.conquests = (G.stats.conquests || 0) + 1; } catch (e) { }
      UI.v35Town = cid;
      modal('<h3>성 함락 · ' + es(c.name) + '</h3><p class="lead">전력 ' + pow + (amb > 1 ? ' · 매복이 붙어 ' : ' 대 ') + def + '. 성문이 열리고 내 깃발이 섰다.</p>' +
        '<div class="small">기운 병사 ' + lost + '명 · ' + eul(es(c.name)) + ' 내 땅으로 삼았다.</div>' +
        '<button class="btn gold wide mt8" onclick="closeModal();try{if(window.achCheck)achCheck()}catch(e){};go(\'realmrule\')">영지로 돌아간다</button>');
    } else {
      var lost2 = Math.round(menOf(rec) * .3);
      rec.troops.foot = Math.max(0, (rec.troops.foot || 0) - Math.round(lost2 * .6));
      rec.troops.bow = Math.max(0, (rec.troops.bow || 0) - Math.round(lost2 * .4));
      rec.order = cl(rec.order - 3, 0, 100);
      S().ambush = 0;
      log(c.name + ' 공략에 실패했다 · 병사 ' + lost2 + '명을 잃었다');
      modal('<h3>성을 열지 못했다</h3><p class="lead">전력 ' + pow + ' 대 방어 ' + def + '. 성벽이 버텼다.</p>' +
        '<div class="small">병사 ' + lost2 + '명을 잃고 물러났다. 모병하고 훈련을 올린 뒤 다시 치자.</div>' +
        '<button class="btn wide mt8" onclick="closeModal();go(\'realmrule\')">돌아간다</button>');
    }
    render();
  };
  ACT.v35Guard = function () {
    var rec = cur(); if (!rec) return;
    if (G.gold < 40) { toast('금화 40이 필요하다'); return; }
    gold(-40); rec.order = cl(rec.order + 5, 0, 100); rec.wall = cl(rec.wall + 1, 0, 100);
    toast('성문을 지켰다 · 치안 ' + n1(rec.order) + ' · 성벽 ' + n1(rec.wall));
    render();
  };

  /* ── 계략 ─────────────────────────────────────── */
  function mouBest() {
    var best = 0;
    mineOfficers().forEach(function (x) { if (x.rec.post === 'mou' || !x.rec.post) best = Math.max(best, x.o.mou); });
    if (!best) { try { best = 4; } catch (e) { } }
    return best;
  }
  function stratChance() {
    var mt = 0;
    mineOfficers().forEach(function (x) { if (x.rec.post === 'mou') mt = Math.max(mt, (TRAIT[x.o.role] || {}).mou || 0); });
    return cl(.42 + mouBest() * .045 + mt * .025, .2, .95);
  }
  ACT.v35Strat = function (kind, fid) {
    var rec = cur(); if (!rec) { toast('다스리는 땅이 없다'); return; }
    var cost = { spy: 60, rumor: 40, ambush: 50, supply: 70 }[kind];
    if (cost == null) return;
    if (G.gold < cost) { toast('금화 ' + cost + '이 필요하다'); return; }
    var f = fac(fid) || factionList()[0];
    if (!f) { toast('겨눌 세력이 없다'); return; }
    if (relationOf(f.id) === '동맹' && kind !== 'ambush') { toast('동맹에는 계략을 쓰지 않는다'); return; }
    gold(-cost);
    advance(2);
    var ok = Math.random() < stratChance();
    var name = { spy: '이간', rumor: '유언비어', ambush: '매복', supply: '보급 교란' }[kind];
    if (!ok) {
      pact(f.id).trust = cl((pact(f.id).trust || 40) - 6, 0, 100);
      log(name + '이 들켰다 · ' + iga(f.name) + ' 경계한다');
      toast(name + ' 실패 · 들켰다 · 신뢰가 내렸다');
      render(); return;
    }
    if (kind === 'spy') {
      facts()[f.id].power = cl((facts()[f.id].power || 100) - 12, 10, 200);
      pact(f.id).trust = cl((pact(f.id).trust || 40) - 4, 0, 100);
      /* 이간이 통하면 그 세력의 사람 하나가 마음을 바꾼다 */
      var cand = null;
      Object.keys(window.OFFICER_POOL || {}).forEach(function (k) {
        if (cand) return;
        var r = offRec(k); if (r && r.mine) return;
        if ((OFFICER_POOL[k].role || '').match(/성주|항만|두목|대표/)) cand = k;
      });
      if (cand && Math.random() < .45) {
        G.th.off[cand] = { mine: 1, loyalty: 42, post: '', town: '' };
        var o = officer(cand);
        log(name + '이 통했다 · ' + iga(o ? o.name : '한 사람') + ' 내 사람이 되었다');
        toast(name + ' 성공 · ' + iga(o ? o.name : '한 사람') + ' 등을 돌려 내게 왔다');
      } else {
        log(name + '이 통했다 · ' + f.name + '의 힘이 줄었다');
        toast(name + ' 성공 · ' + f.name + '의 힘이 줄었다');
      }
    } else if (kind === 'rumor') {
      var tg = targets()[0];
      var s = S();
      if (!s.unrest) s.unrest = {};
      var pl = tg ? (tg.city.region || G.place) : G.place;
      s.unrest[pl] = { day: G.day + 6 };
      facts()[f.id].power = cl((facts()[f.id].power || 100) - 5, 10, 200);
      log(regName(pl) + '에 유언비어가 돌았다 · 값이 들썩인다');
      toast('유언비어가 퍼졌다 · ' + regName(pl) + '의 값이 6일 들썩인다');
    } else if (kind === 'ambush') {
      s = S(); s.ambush = G.day + 10;
      log('길목에 매복을 두었다 · 다음 출진에 힘이 붙는다');
      toast('매복을 두었다 · 다음 출진에 전력이 붙는다');
    } else {
      var t3 = targets()[0];
      if (t3) {
        var r3 = S().towns[t3.id];
        if (r3) { r3.farm = cl(r3.farm - 12, 0, 100); r3.trade = cl(r3.trade - 8, 0, 100); }
        facts()[f.id].power = cl((facts()[f.id].power || 100) - 7, 10, 200);
      }
      log(name + '이 통했다 · ' + f.name + '의 보급이 끊겼다');
      toast('보급을 끊었다 · ' + iga(f.name) + ' 약해졌다');
    }
    render();
  };

  /* ── 외교 ─────────────────────────────────────── */
  ACT.v35Diplo = function (fid, act) {
    var f = fac(fid); if (!f) return;
    var fs = facts()[f.id] || (facts()[f.id] = { power: 100, trust: 40, ally: 0, war: 0, cities: (f.cities || []).slice() });
    var p = pact(f.id);
    var cost = { envoy: 40, ally: 150, truce: 100, tribute: 80, war: 0 }[act];
    if (cost == null) return;
    if (G.gold < cost) { toast('금화 ' + cost + '이 필요하다'); return; }
    if (act === 'ally' && relationOf(f.id) === '전쟁') { toast('전쟁 중에는 동맹을 맺을 수 없다 · 먼저 휴전하라'); return; }
    gold(-cost);
    advance(1);
    if (act === 'envoy') {
      p.trust = cl((p.trust || 40) + 9, 0, 100); fs.trust = p.trust;
      log(f.name + '에 사신을 보냈다 · 신뢰 ' + p.trust);
      toast('사신을 보냈다 · 신뢰 ' + p.trust);
    } else if (act === 'ally') {
      if ((p.trust || 40) < 35) { toast('신뢰가 낮아 거절당했다 · 사신을 먼저 보내라'); render(); return; }
      p.rel = '동맹'; fs.ally = 1; fs.war = 0; p.trust = cl((p.trust || 40) + 10, 0, 100);
      p.allyUntil = G.day + 30; p.truceUntil = 0;
      log(gwa(f.name) + ' 30일 동맹을 맺었다');
      toast(gwa(f.name) + ' 동맹 · 30일 동안 서로 치지 않는다');
    } else if (act === 'truce') {
      if ((p.trust || 40) < 25) { toast('신뢰가 낮아 거절당했다'); render(); return; }
      p.rel = '불가침'; fs.war = 0; fs.ally = 0; p.trust = cl((p.trust || 40) + 6, 0, 100);
      p.truceUntil = G.day + 20;
      log(gwa(f.name) + ' 20일 불가침을 맺었다');
      toast(gwa(f.name) + ' 불가침 · 20일 동안 싸우지 않는다');
    } else if (act === 'tribute') {
      p.trust = cl((p.trust || 40) + 12, 0, 100); fs.power = cl((fs.power || 100) + 3, 10, 200);
      p.tributeUntil = G.day + 30;
      log(f.name + '에 조공을 바쳤다 · 30일 신뢰 ' + p.trust);
      toast('조공을 바쳤다 · 30일 신뢰 ' + p.trust);
    } else if (act === 'war') {
      p.rel = '전쟁'; fs.war = 1; fs.ally = 0; p.trust = cl((p.trust || 40) - 25, 0, 100);
      p.allyUntil = 0; p.truceUntil = 0;
      G.flags['v35war'] = 1;
      log(f.name + '에 선전포고했다 · 세력 판도가 흔들린다');
      toast(f.name + '에 선전포고 · 이제 그 성을 칠 수 있다');
    }
    render();
  };

  /* ── 하루가 지나면 ────────────────────────────── */
  window.v35Day = function () {
    var s = S(); if (!s || !G) return;
    s.day = G.day;
    var lines = [];
    mine().forEach(function (x) {
      var rec = x.rec, c = x.city;
      var g = offScore(rec.gov, 'gov'), w = offScore(rec.war, 'war');
      /* 내정은 사람에 따라 오르내린다 */
      rec.order = cl(rec.order + (g ? .8 + g * .06 : -.6), 0, 100);
      rec.farm = cl(rec.farm + (g ? .7 + g * .05 : -.4), 0, 100);
      rec.trade = cl(rec.trade + (g ? .6 + g * .05 : -.3) + (rec.tax <= 2 ? .3 : -.2), 0, 100);
      rec.mood = cl(rec.mood + (rec.tax <= 2 ? 1 : rec.tax >= 4 ? -1.4 : 0) + (rec.order > 60 ? .4 : -.4), 0, 100);
      /* 세수 */
      var income = estIncome(rec);
      if (income > 0) { gold(income); rec.income = income; }
      rec.days++;
      if (Math.random() < .18) {
        var ev = rec.order < 30 ? '거리에서 도둑이 들었다 · 치안이 낮다'
          : rec.trade > 65 ? '장에 사람이 몰려 값이 들썩였다'
            : rec.farm > 65 ? '들에서 곡식이 잘 여물었다'
              : '조용한 하루였다';
        rec.log.unshift({ day: G.day, text: ev });
        if (rec.log.length > 12) rec.log.length = 12;
      }
      /* 충성 */
      mineOfficers().forEach(function (o) {
        if (o.rec.town !== rec.id) return;
        o.rec.loyalty = cl((o.rec.loyalty || 50) + (w || g ? .5 : -.2), 0, 100);
        if (o.rec.loyalty < 22 && Math.random() < .25) {
          o.rec.mine = 0; o.rec.post = ''; o.rec.town = '';
          ['gov', 'war', 'mou'].forEach(function (k) { if (rec[k] === o.id) rec[k] = ''; });
          lines.push(iga(o.o.name || '한 사람') + ' 충성이 낮아 떠났다');
        }
      });
    });
    /* 전쟁: 적이 내 땅을 친다 */
    var fs = facts();
    Object.keys(fs).forEach(function (fid) {
      if (relationOf(fid) !== '전쟁') return;
      var my = mine(); if (!my.length) return;
      if (Math.random() > .30) return;
      var t = my[Math.floor(Math.random() * my.length)];
      var fpow = fs[fid].power || 100;
      var def = townPower(t.rec) + t.rec.wall * 1.2 + 10;
      var fname = (fac(fid) || {}).name || '적';
      if (def > fpow * .8) {
        t.rec.order = cl(t.rec.order + 3, 0, 100);
        var l = 1 + Math.floor(Math.random() * 3);
        t.rec.troops.foot = Math.max(0, (t.rec.troops.foot || 0) - l);
        lines.push(fname + '의 습격을 막았다 · ' + (cityOf(t.id) ? cityOf(t.id).name : '성') + ' 성벽이 버텼다');
      } else {
        t.rec.own = 0;
        if (t.rec.war === '' && t.rec.gov === '') { }
        fs[fid].power = cl(fpow + 6, 10, 200);
        if (fs[fid].cities) fs[fid].cities.push(t.id);
        lines.push(iga(fname) + ' ' + eul(cityOf(t.id) ? cityOf(t.id).name : '내 성') + ' 빼앗았다');
      }
    });
    /* 세력끼리도 싸운다 (판도가 실제로 움직인다) */
    if (Math.random() < .45) {
      var fl = factionList().filter(function (f) { return fs[f.id]; });
      if (fl.length > 1) {
        var a = fl[Math.floor(Math.random() * fl.length)];
        var b = fl[Math.floor(Math.random() * fl.length)];
        if (a.id !== b.id && fs[b.id].cities && fs[b.id].cities.length > 1) {
          var moved = fs[b.id].cities.pop();
          fs[a.id].cities.push(moved);
          lines.push(iga(a.name) + ' ' + b.name + '의 성 하나를 가져갔다');
        }
      }
    }
    /* 외교 기한(v36): 동맹·불가침·조공이 날이 지나면 풀린다 */
    factionList().forEach(function (f) {
      var p = s.pact[f.id]; if (!p) return;
      if (p.rel === '동맹' && p.allyUntil && G.day > p.allyUntil) {
        p.rel = '평화'; p.allyUntil = 0;
        if (fs[f.id]) fs[f.id].ally = 0;
        lines.push(gwa(f.name) + ' 동맹 기한이 다해 풀렸다');
      }
      if (p.rel === '불가침' && p.truceUntil && G.day > p.truceUntil) {
        p.rel = '평화'; p.truceUntil = 0;
        lines.push(gwa(f.name) + ' 불가침 기한이 다해 풀렸다');
      }
      if (p.tributeUntil && G.day > p.tributeUntil) { p.tributeUntil = 0; }
    });
    /* 매복은 날이 지나면 풀린다 */
    if (s.ambush && s.ambush < G.day) s.ambush = 0;
    /* 유언비어도 풀린다 */
    if (s.unrest) Object.keys(s.unrest).forEach(function (k) { if (s.unrest[k].day < G.day) delete s.unrest[k]; });
    if (lines.length) {
      lines.slice(0, 2).forEach(function (l) { log(l); });
      try { toast(lines[0]); } catch (e) { }
    }
  };

  /* ── 화면 ─────────────────────────────────────── */
  function bar(v, cls) {
    return '<span class="v35bar ' + (cls || '') + '"><i style="width:' + cl(v, 0, 100) + '%"></i></span>';
  }
  function tabRow(T) {
    return '<div class="v35tabs">' + ['내정', '인사', '군사', '계략', '외교', '판도'].map(function (t) {
      return '<button class="pill ' + (T === t ? 'gold' : '') + '" onclick="UI.v35Tab=\'' + t + '\';render()">' + t + '</button>';
    }).join('') + '</div>';
  }
  function townRow() {
    var l = mine();
    if (!l.length) return '';
    var curId = curTownId();
    return '<div class="v35towns">' + l.map(function (x) {
      return '<button class="pill ' + (x.id === curId ? 'gold' : '') + '" onclick="UI.v35Town=\'' + x.id + '\';render()">' +
        es((x.city.region ? regName(x.city.region) + ' ' : '') + x.city.name) + '</button>';
    }).join('') + '</div>';
  }
  function emptyCard() {
    var c = cityHere();
    var cost = claimCost();
    return '<div class="v35card"><div class="nm"><b>아직 다스리는 땅이 없다</b><span class="st">' + es(regName(G.place)) + '</span></div>' +
      '<div class="small mt6">' + (c ? es(c.name) + ' · ' + es(regName(c.region)) + eul('') : '이 땅') + ' 맡으면 내정·인사·군사·계략·외교·판도를 펼 수 있다.</div>' +
      '<div class="small">값 · 금화 ' + cost + ' (' + (G.gold >= cost ? '지금 낼 수 있다' : '모자란다') + ')</div>' +
      '<button class="btn gold wide mt8" onclick="A(\'v35Claim\')">이 땅을 맡는다</button></div>';
  }
  function bodyNaejeong(rec) {
    var c = cityOf(rec.id) || { name: '성', region: G.place };
    var p = prosperity(rec);
    var h = '<div class="v35card"><div class="nm"><b>' + es(c.name) + '</b><span class="st">' + es(regName(c.region)) + ' · 번영 ' + p + '</span></div>' +
      '<div class="v35g"><span>치안</span>' + bar(rec.order, 'order') + '<b>' + n1(rec.order) + '</b></div>' +
      '<div class="v35g"><span>농업</span>' + bar(rec.farm, 'farm') + '<b>' + n1(rec.farm) + '</b></div>' +
      '<div class="v35g"><span>상업</span>' + bar(rec.trade, 'trade') + '<b>' + n1(rec.trade) + '</b></div>' +
      '<div class="v35g"><span>성벽</span>' + bar(rec.wall, 'wall') + '<b>' + n1(rec.wall) + '</b></div>' +
      '<div class="small mt6">사람 ' + (c.pop || 100) + ' · 세율 ' + (rec.tax * 10) + '% · 민심 ' + n1(rec.mood) + ' · 세입 ' + (rec.income || 0) + '금화</div>' +
      '<div class="v35off"><button class="btn sm ghost" onclick="A(\'v35Tax\',-1)">세율 낮춘다</button><button class="btn sm ghost" onclick="A(\'v35Tax\',1)">세율 올린다</button></div>' +
      '</div>' +
      '<div class="v35act">' +
      '<button class="btn gold" onclick="A(\'v35Patrol\')"><b>순찰</b><span>치안 · 2일 · 20금화</span></button>' +
      '<button class="btn" onclick="A(\'v35Farm\')"><b>개간</b><span>농업 · 3일 · 30금화</span></button>' +
      '<button class="btn" onclick="A(\'v35Market\')"><b>장 열기</b><span>상업 · 2일 · 40금화</span></button>' +
      '<button class="btn" onclick="A(\'v35Wall\')"><b>성벽 보수</b><span>성벽 · 3일 · 50금화</span></button>' +
      '</div>';
    /* 번영이 시세에 붙는 것 */
    var pv = placeProsperity(G.place);
    h += '<div class="v35mkt"><b>번영이 값에 붙는다</b><div class="small">';
    if (pv == null) h += '이 고장에 다스리는 땅이 없다 · 땅을 맡으면 이 고장 값이 번영을 따른다.';
    else h += '이 고장 번영 <b>' + pv + '</b> · ' + (pv > 55 ? '물건이 흔해 사기 좋다 (값 −' + Math.round((pv - 50) * .32) + '%)' : pv < 45 ? '물자가 귀해 값이 오른다 (+' + Math.round((50 - pv) * .32) + '%)' : '값이 고르다');
    h += '</div><div class="small mt6">치안·농업·상업과 내정관이 번영을 만든다. 번영이 높으면 상점·무역 값이 내려간다.</div>' +
      '<button class="btn sm ghost wide mt6" onclick="go(\'trade\')">무역 화면에서 값 보기</button></div>';
    h += '<div class="v35log">' + (rec.log.length ? rec.log.slice(0, 5).map(function (l) {
      return '<div class="row">' + l.day + '일째 · ' + es(l.text) + '</div>';
    }).join('') : '<div class="small">아직 적을 일이 없다</div>') + '</div>';
    return h;
  }
  function offLine(o) {
    var r = o.rec, post = r.post || '';
    var postName = { gov: '내정관', war: '군사관', mou: '모사' }[post] || '쉼';
    return '<div class="v35card"><div class="nm"><b>' + es(o.o.name) + '</b><span class="st">' + esc(o.o.role || '') + ' · ' + postName +
      (r.town ? ' · ' + es((cityOf(r.town) || {}).name || '') : '') + '</span></div>' +
      '<div class="small">무력 ' + o.o.wu + ' · 지휘 ' + o.o.ji + ' · 지모 ' + o.o.mou + ' · 정치 ' + o.o.jeong + ' · 인망 ' + o.o.inang + '</div>' +
      (function () { var t = TRAIT[o.o.role] || null; return t ? '<div class="small v35trait">특기 · <b>' + es(t.n) + '</b> · ' + es(t.desc) + '</div>' : ''; })() +
      '<div class="small">충성 ' + Math.round(r.loyalty || 50) + ' <span class="v35loy' + ((r.loyalty || 50) < 30 ? ' low' : '') + '"><i style="width:' + cl(r.loyalty || 50, 0, 100) + '%"></i></span> · ' + es(o.o.person || '') + '</div>' +
      '<div class="v35off">' +
      '<button class="btn sm ' + (post === 'gov' ? 'gold' : '') + '" onclick="A(\'v35Post\',\'' + o.id + '\',\'gov\')">내정관</button>' +
      '<button class="btn sm ' + (post === 'war' ? 'gold' : '') + '" onclick="A(\'v35Post\',\'' + o.id + '\',\'war\')">군사관</button>' +
      '<button class="btn sm ' + (post === 'mou' ? 'gold' : '') + '" onclick="A(\'v35Post\',\'' + o.id + '\',\'mou\')">모사</button>' +
      '<button class="btn sm ghost" onclick="A(\'v35Post\',\'' + o.id + '\',\'none\')">쉬게</button>' +
      '</div><div class="v35off">' +
      '<button class="btn sm ghost" onclick="A(\'v35Gift\',\'' + o.id + '\')">상 준다 (60)</button>' +
      '<button class="btn sm ghost" onclick="A(\'v35Mission\',\'' + o.id + '\',\'watch\')">마을 살피기</button>' +
      '<button class="btn sm ghost" onclick="A(\'v35Mission\',\'' + o.id + '\',\'drill\')">조련 돕기</button>' +
      '<button class="btn sm ghost" onclick="A(\'v35Mission\',\'' + o.id + '\',\'books\')">장부 정리</button>' +
      '</div></div>';
  }
  function bodyInsah() {
    var mo = mineOfficers();
    var others = [];
    try {
      var pool = window.OFFICER_POOL || {};
      Object.keys(pool).forEach(function (k) {
        var r = offRec(k);
        if (!r || !r.mine) others.push({ id: k, o: pool[k] });
      });
    } catch (e) { }
    var h = '<div class="v35card"><div class="nm"><b>내 사람 ' + mo.length + '명</b><span class="st">자리 하나에 사람 하나</span></div>' +
      '<div class="small">내정관은 치안·농업·상업을, 군사관은 병력과 전력을, 모사는 계략 성공을 올린다. 충성이 낮으면 떠난다.</div></div>';
    h += mo.length ? '<div class="v35grid">' + mo.map(offLine).join('') + '</div>' : '<div class="small">아직 내 사람이 없다 · 아래에서 등용하라</div>';
    h += '<div class="sechead mt8"><span>등용할 사람</span></div>';
    h += '<div class="v35grid">' + others.slice(0, 6).map(function (x) {
      var tx = TRAIT[x.o.role] || null;
      return '<div class="v35card"><div class="nm"><b>' + es(x.o.name) + '</b><span class="st">' + esc(x.o.role || '') + '</span></div>' +
        '<div class="small">무력 ' + x.o.wu + ' · 지휘 ' + x.o.ji + ' · 지모 ' + x.o.mou + ' · 정치 ' + x.o.jeong + '</div>' +
        (tx ? '<div class="small v35trait">특기 · <b>' + es(tx.n) + '</b> · ' + es(tx.desc) + '</div>' : '') +
        '<div class="small">' + es(x.o.desc || '') + '</div>' +
        '<div class="v35off"><button class="btn sm" onclick="A(\'v35Recruit\',\'' + x.id + '\',\'talk\')">설득</button>' +
        '<button class="btn sm gold" onclick="A(\'v35Recruit\',\'' + x.id + '\',\'gift\')">예물 (120)</button>' +
        '<button class="btn sm ghost" onclick="A(\'v35Recruit\',\'' + x.id + '\',\'invite\')">초빙</button></div></div>';
    }).join('') + '</div>';
    return h;
  }
  function bodyGunsa(rec) {
    var t = rec.troops || {};
    var h = '<div class="v35card"><div class="nm"><b>병력 ' + menOf(rec) + ' / ' + capOf(rec) + '</b><span class="st">훈련 ' + rec.train + ' · 전력 ' + townPower(rec) + '</span></div>' +
      '<div class="v35gang"><div><b>' + (t.foot || 0) + '</b><span>보병</span></div><div><b>' + (t.bow || 0) + '</b><span>궁병</span></div><div><b>' + (t.horse || 0) + '</b><span>기병</span></div></div>' +
      '<div class="small mt6">성벽과 군사관이 병력 상한을, 훈련과 군사관이 전력을 올린다.</div></div>';
    h += '<div class="v35act">' +
      '<button class="btn gold" onclick="A(\'v35Recruit\',\'foot\')"><b>보병 10명</b><span>40금화</span></button>' +
      '<button class="btn" onclick="A(\'v35Recruit\',\'bow\')"><b>궁병 8명</b><span>55금화</span></button>' +
      '<button class="btn" onclick="A(\'v35Recruit\',\'horse\')"><b>기병 5명</b><span>90금화</span></button>' +
      '<button class="btn" onclick="A(\'v35Train\')"><b>조련</b><span>2일 · 30금화</span></button>' +
      '</div>';
    var tg = targets();
    h += '<div class="sechead mt8"><span>출진할 성</span></div>';
    if (!tg.length) h += '<div class="small">겨눌 성이 없다 · 외교에서 선전포고하거나 다른 세력의 성을 찾아라</div>';
    else h += '<div class="v35grid">' + tg.slice(0, 6).map(function (x) {
      return '<div class="v35card"><div class="nm"><b>' + es(x.city.name) + '</b><span class="st">' + es(regName(x.city.region)) + '</span></div>' +
        '<div class="small">방어 ' + defOf(x.city) + ' · 내 전력 ' + townPower(rec) + ' · ' + es((x.fac || {}).name || '어느 세력') + (relationOf(x.facId) === '전쟁' ? ' · 전쟁 중' : ' · 평화') + '</div>' +
        '<button class="btn sm wide mt6" onclick="A(\'v35Sortie\',\'' + x.id + '\')">출진한다</button></div>';
    }).join('') + '</div>';
    return h;
  }
  function bodyGyeryak(rec) {
    var fl = factionList();
    var curF = (window.UI && UI.v35Foe) || (fl[0] && fl[0].id) || '';
    var h = '<div class="v35card"><div class="nm"><b>계략을 겨눌 세력</b><span class="st">성공 ' + Math.round(stratChance() * 100) + '%</span></div>' +
      '<div class="v35towns">' + fl.map(function (f) {
        return '<button class="pill ' + (f.id === curF ? 'gold' : '') + '" onclick="UI.v35Foe=\'' + f.id + '\';render()">' + es(f.name) + '</button>';
      }).join('') + '</div>' +
      '<div class="small mt6">모사의 지모가 높을수록 계략이 잘 통한다.</div></div>';
    h += '<div class="v35act">' +
      '<button class="btn" onclick="A(\'v35Strat\',\'spy\',\'' + curF + '\')"><b>이간</b><span>60금화 · 그 세력의 사람을 흔든다</span></button>' +
      '<button class="btn" onclick="A(\'v35Strat\',\'rumor\',\'' + curF + '\')"><b>유언비어</b><span>40금화 · 그 고장 값이 들썩인다</span></button>' +
      '<button class="btn" onclick="A(\'v35Strat\',\'ambush\',\'' + curF + '\')"><b>매복</b><span>50금화 · 다음 출진에 힘이 붙는다</span></button>' +
      '<button class="btn" onclick="A(\'v35Strat\',\'supply\',\'' + curF + '\')"><b>보급 교란</b><span>70금화 · 그 세력을 약하게</span></button>' +
      '</div>';
    h += '<div class="v35mkt"><b>지금 걸린 계략</b><div class="small">' +
      ('매복 ' + (S().ambush ? S().ambush - G.day + '일 남음' : '없음')) + ' · ' +
      (function () {
        var u = Object.keys(S().unrest || {}).filter(function (k) { return S().unrest[k].day >= G.day; });
        return '유언비어 ' + (u.length ? u.map(regName).join('·') : '없음');
      })() + '</div></div>';
    return h;
  }
  function bodyOegyo() {
    var fl = factionList();
    var h = '<div class="small">세력마다 힘과 신뢰가 있다. 동맹은 서로 치지 않고, 선전포고하면 그 성을 칠 수 있다. 판도는 날마다 바뀐다.</div>';
    h += '<div class="v35grid">' + fl.map(function (f) {
      var fs = facts()[f.id] || {};
      var p = pact(f.id);
      var rel = relationOf(f.id);
      var cities = (fs.cities || []).length;
      var ut = untilTxt(p);
      return '<div class="v35card"><div class="nm"><b>' + es(f.name) + '</b><span class="st">' + relTag(rel) + '</span></div>' +
        '<div class="small">힘 ' + Math.round(fs.power || 100) + ' · 신뢰 ' + Math.round(p.trust || 40) + ' · 성 ' + cities + '곳</div>' +
        (ut ? '<div class="small v35until">' + es(ut) + '</div>' : '') +
        '<div class="v35off">' +
        '<button class="btn sm" onclick="A(\'v35Diplo\',\'' + f.id + '\',\'envoy\')">사신 (40)</button>' +
        '<button class="btn sm" onclick="A(\'v35Diplo\',\'' + f.id + '\',\'ally\')">동맹 (150)</button>' +
        '<button class="btn sm" onclick="A(\'v35Diplo\',\'' + f.id + '\',\'truce\')">불가침 (100)</button>' +
        '<button class="btn sm" onclick="A(\'v35Diplo\',\'' + f.id + '\',\'tribute\')">조공 (80)</button>' +
        '</div><div class="v35off">' +
        '<button class="btn sm ghost" onclick="A(\'v35Diplo\',\'' + f.id + '\',\'war\')">선전포고</button>' +
        '</div></div>';
    }).join('') + '</div>';
    return h;
  }
  VIEWS.realmrule = function (sc) {
    S();
    var l = mine();
    var curId = curTownId();
    var rec = curId ? town(curId) : null;
    var T = (window.UI && UI.v35Tab) || '내정';
    var income = 0, men = 0;
    l.forEach(function (x) { income += estIncome(x.rec); men += menOf(x.rec); });
    var wars = 0;
    factionList().forEach(function (f) { if (relationOf(f.id) === '전쟁') wars++; });
    var h = '<div class="pad"><div class="v35head"><h2>영지 다스리기</h2>' +
      '<span class="pill ' + (l.length ? 'gold' : 'hot') + '">다스리는 땅 ' + l.length + '곳</span></div>' +
      '<div class="small">내정·인사·군사·계략·외교·판도로 땅과 세력을 움직인다. 하루가 지나면 판도와 번영이 실제로 바뀐다.</div>' +
      '<div class="v35sum"><div><b>' + income + '</b><span>하루 세입</span></div><div><b>' + men + '</b><span>병력</span></div><div><b>' + wars + '</b><span>전쟁 중</span></div></div>';
    h += townRow();
    if (!l.length) {
      h += emptyCard();
      h += '<div class="sechead mt8"><span>다스림이란</span></div><div class="v35card"><div class="small">' +
        '치안·농업·상업·성벽을 올리고, 사람을 세워 자리를 맡기고, 병을 모아 조련해 이웃 성을 치고, 계략과 사신으로 세력을 다룬다. ' +
        '번영이 오른 땅의 고장은 값이 내려 사고팔기 좋아진다.</div></div>';
      h += '<button class="btn ghost wide mt10" onclick="go(\'village\')">마을로 돌아간다</button></div>';
      sc.innerHTML = h;
      return;
    }
    h += tabRow(T);
    if (T === '내정') h += bodyNaejeong(rec);
    else if (T === '인사') h += bodyInsah();
    else if (T === '군사') h += bodyGunsa(rec);
    else if (T === '계략') h += bodyGyeryak(rec);
    else if (T === '판도') h += (window.V36 && V36.mapBody) ? V36.mapBody() : bodyOegyo();
    else h += bodyOegyo();
    /* 내 땅 바꾸기 (v36: 길이 닿은 성 목록이 이 자리를 맡는다) */
    if (!window.V36) {
      h += '<div class="sechead mt10"><span>다른 땅 맡기</span></div>' +
        '<div class="v35card"><div class="small">' + es(regName(G.place)) + '의 ' + (function () { var cn = (cityHere() || {}).name || '성'; return eul(es(cn)); })() + ' 맡으려면 금화 ' + claimCost() + '이 든다.</div>' +
        '<button class="btn sm wide mt6" onclick="A(\'v35Claim\')">이 땅을 맡는다</button></div>';
    }
    h += '<div class="sechead mt10"><span>영지 기록</span></div><div class="v35log">' +
      ((S().log || []).slice(0, 8).map(function (x) { return '<div class="row">' + x.day + '일째 · ' + es(x.text) + '</div>'; }).join('') || '<div class="small">아직 없다</div>') +
      '</div>';
    h += '<button class="btn ghost wide mt10" onclick="go(\'village\')">마을로 돌아간다</button></div>';
    sc.innerHTML = h;
  };

  /* 확인용 */
  V35R.facts = function () {
    var l = mine();
    return {
      towns: l.map(function (x) {
        return { id: x.id, name: x.city.name, region: x.city.region, order: n1(x.rec.order), farm: n1(x.rec.farm), trade: n1(x.rec.trade), wall: n1(x.rec.wall), mood: n1(x.rec.mood), tax: x.rec.tax, men: menOf(x.rec), power: townPower(x.rec), cap: capOf(x.rec), train: x.rec.train, prosperity: prosperity(x.rec), income: estIncome(x.rec), gov: x.rec.gov, war: x.rec.war, mou: x.rec.mou };
      }),
      here: (cityHere() || {}).id || '', hereProsperity: placeProsperity(G.place),
      claimCost: claimCost(),
      wars: factionList().filter(function (f) { return relationOf(f.id) === '전쟁'; }).map(function (f) { return f.id; }),
      allies: factionList().filter(function (f) { return relationOf(f.id) === '동맹'; }).map(function (f) { return f.id; }),
      ambush: S() ? S().ambush : 0, log: (S() && S().log || []).length,
      officers: mineOfficers().map(function (o) { return { id: o.id, name: o.o.name, post: o.rec.post || '', town: o.rec.town || '', loyalty: Math.round(o.rec.loyalty || 50) }; })
    };
  };
  V35R.targets = function () { return targets().map(function (x) { return { id: x.id, name: x.city.name, region: x.city.region, def: defOf(x.city), fac: x.facId }; }); };
  V35R.defOf = function (id) { var c = cityOf(id); return c ? defOf(c) : 0; };
  V35R.defOfCity = function (c) { return c ? defOf(c) : 0; };
  V35R.priceAt = priceAt;
  V35R.prosperityOf = placeProsperity;
  V35R.town = town;
  V35R.mine = mine;
  V35R.claimCost = claimCost;
  V35R.cityOf = cityOf;
  V35R.allCities = allCities;
  V35R.menOf = menOf;
  V35R.townPower = townPower;
  V35R.capOf = capOf;
  V35R.relationOf = function (fid) { return relationOf(fid); };
  V35R.pactOf = function (fid) { return pact(fid); };
  V35R.factions = function () { return factionList(); };
  V35R.offRec = function (id) { return offRec(id); };
  V35R.officerTrait = function (id) { var t = traitOf(id); return t ? { n: t.n, desc: t.desc } : null; };
  V35R.stratChance = stratChance;
  V35R.foeDefHurt = function (cid, days) {
    var s = S(); if (!s.foeHurt) s.foeHurt = {};
    if (!cid) return s.foeHurt;
    s.foeHurt[cid] = G.day + (days || 4);
    return s.foeHurt;
  };
  V35R.hurtDays = function (cid) {
    var s = S(); if (!s.foeHurt || !s.foeHurt[cid]) return 0;
    return Math.max(0, s.foeHurt[cid] - G.day);
  };
  /* ── 가까운 땅을 여럿 맡는다 (v36) ───────────────────────────
     내가 이미 다스리는 고장과 길이 닿은 고장의 성을 값(금화)을 치르고 맡는다. */
  function nearRegions() {
    var out = {}, any = 0;
    mine().forEach(function (x) { var r = x.city && x.city.region; if (r) { out[r] = 1; any = 1; } });
    if (!any) out[G.place] = 1;
    var roads = (window.WM && WM.ROADS) || [];
    var base = Object.keys(out);
    base.forEach(function (r) {
      roads.forEach(function (rd) {
        if (rd[0] === r) out[rd[1]] = 1;
        if (rd[1] === r) out[rd[0]] = 1;
      });
    });
    return out;
  }
  function claimables() {
    var s = S(), near = nearRegions(), out = [];
    allCities().forEach(function (c) {
      if (!c || !near[c.region]) return;
      if (s.towns[c.id] && s.towns[c.id].own) return;
      var fid = townFacId(c.id);
      out.push({
        id: c.id, name: c.name, region: c.region, regionName: regName(c.region),
        size: c.size, pop: c.pop, deep: !!c.deep, fac: fid,
        facName: (fac(fid) || {}).name || '', relation: fid ? relationOf(fid) : '평화',
        def: defOf(c), cost: claimCost()
      });
    });
    out.sort(function (a, b) { return (b.deep - a.deep) || (b.size - a.size) || String(a.name).localeCompare(String(b.name)); });
    return out;
  }
  V35R.claimables = claimables;
  /* 빼앗은 성을 내 땅으로 삼는다 (실제 전장에서 이겼을 때) */
  V35R.capture = function (cid, attId, lostFrac) {
    var rec = town(cid); if (!rec) return null;
    var was = !!rec.own;
    rec.own = 1; rec.wall = cl((rec.wall || 20) + 2, 0, 100);
    var fid = townFacId(cid);
    if (fid && facts()[fid]) {
      facts()[fid].power = cl((facts()[fid].power || 100) - 8, 10, 200);
      var ix = (facts()[fid].cities || []).indexOf(cid);
      if (ix >= 0) facts()[fid].cities.splice(ix, 1);
    }
    var lost = 0, att = attId ? town(attId) : null;
    if (att && lostFrac) {
      lost = Math.round(menOf(att) * lostFrac);
      att.troops.foot = Math.max(0, (att.troops.foot || 0) - Math.round(lost * .6));
      att.troops.bow = Math.max(0, (att.troops.bow || 0) - Math.round(lost * .3));
      att.troops.horse = Math.max(0, (att.troops.horse || 0) - Math.round(lost * .1));
    }
    S().ambush = 0;
    log(eul((cityOf(cid) || {}).name || '성') + ' 함락했다 · 실전에서 성문을 열었다');
    try { G.stats.conquests = (G.stats.conquests || 0) + 1; } catch (e) { }
    return { id: cid, name: (cityOf(cid) || {}).name || cid, was: was, lost: lost };
  };
  V35R.sortieLoss = function (attId, lostFrac) {
    var att = attId ? town(attId) : null;
    var lost = 0;
    if (att) {
      lost = Math.round(menOf(att) * (lostFrac || .3));
      att.troops.foot = Math.max(0, (att.troops.foot || 0) - Math.round(lost * .6));
      att.troops.bow = Math.max(0, (att.troops.bow || 0) - Math.round(lost * .4));
      att.order = cl(att.order - 3, 0, 100);
    }
    S().ambush = 0;
    return { lost: lost };
  };
  V35R.note = function (t) { log(t); };
  V35R.logs = function () { return (S() && S().log) || []; };
  window.V35R = V35R;

  /* 무역 화면에 '다스리는 땅의 번영' 한 줄 (보이는 값과 실제 값이 같은 셈) */
  try {
    var tr = VIEWS.trade;
    if (tr && !tr.__v35) {
      VIEWS.trade = function (sc) {
        var r = tr.apply(this, arguments);
        try {
          var pv = placeProsperity(G.place);
          var l = mine();
          if (l.length && !sc.querySelector('.v35trade')) {
            var pad = sc.querySelector('.pad') || sc;
            var d = document.createElement('div');
            d.className = 'v35trade';
            var ex = window.ITEMS ? Object.keys(ITEMS).filter(function (k) { return ITEMS[k].kind === '교역품'; })[0] : null;
            var a = ex ? priceAt(G.place, ex, false) : 0, b = ex ? Math.round((V34.priceAt ? V34.priceAt(G.place, ex, false) : a) * 1) : 0;
            d.innerHTML = '<div class="v35mkt"><b>다스리는 땅의 번영 ' + (pv == null ? '—' : pv) + '</b>' +
              '<div class="small">' + (pv == null ? '이 고장에 다스리는 땅이 없다.' :
                (ex ? es(ITEMS[ex].name) + ' 사는 값 ' + a + '금화 · 번영이 없을 때 ' + b + '금화 · ' :
                  '') + '번영이 높을수록 값이 내려 사기 좋다.') + '</div>' +
              '<button class="btn sm ghost wide mt6" onclick="go(\'realmrule\')">영지 다스리기</button></div>';
            pad.insertBefore(d, pad.firstChild);
          }
        } catch (e) { }
        return r;
      };
      VIEWS.trade.__v35 = 1;
    }
  } catch (e) { }

  /* 기록 허브·영지 화면·마을 화면에서 들어가는 길 */
  try {
    var hub = VIEWS.hub;
    if (hub && !hub.__v35) {
      VIEWS.hub = function (sc) {
        var r = hub.apply(this, arguments);
        try {
          var pad = sc.querySelector('.pad'); if (!pad) return r;
          if (!sc.querySelector('.v35hub')) {
            var d = document.createElement('div');
            d.className = 'v35hub';
            d.innerHTML = '<div class="sechead"><span>영지 다스리기</span></div><div class="card"><h3>내정 · 인사 · 군사 · 계략 · 외교</h3>' +
              '<div class="small">마을을 맡아 치안·농업·상업·성벽을 올리고, 사람을 세우고, 병을 모아 출진하고, 세력과 동맹·조공을 맺는다.</div>' +
              '<button class="btn gold wide mt6" onclick="go(\'realmrule\')">영지를 다스린다</button></div>';
            pad.insertBefore(d, pad.firstChild);
          }
        } catch (e) { }
        return r;
      };
      VIEWS.hub.__v35 = 1;
    }
    var city = VIEWS.city;
    if (city && !city.__v35) {
      VIEWS.city = function (sc) {
        var r = city.apply(this, arguments);
        try {
          if (!sc.querySelector('.v35city')) {
            var pad = sc.querySelector('.pad'); if (pad) {
              var d = document.createElement('div');
              d.className = 'v35city';
              d.innerHTML = '<button class="btn gold wide mt6" onclick="go(\'realmrule\')">영지 다스리기 (내정·인사·군사·계략·외교)</button>';
              pad.insertBefore(d, pad.firstChild);
            }
          }
        } catch (e) { }
        return r;
      };
      VIEWS.city.__v35 = 1;
    }
    var vil = VIEWS.village;
    if (vil && !vil.__v35) {
      VIEWS.village = function (sc) {
        var r = vil.apply(this, arguments);
        try {
          if (!sc.querySelector('.v35vil')) {
            var pad = sc.querySelector('.pad'); if (!pad) return r;
            var d = document.createElement('div');
            d.className = 'v35vil';
            var l = mine();
            d.innerHTML = '<div class="sechead"><span>이 고장 다스리기</span></div><div class="card">' +
              '<div class="small">' + (l.length ? '다스리는 땅 ' + l.length + '곳 · 하루 세입 ' + l.reduce(function (a, x) { return a + estIncome(x.rec); }, 0) + '금화' : '아직 다스리는 땅이 없다 · 이 고장의 성을 맡을 수 있다') + '</div>' +
              '<button class="btn gold wide mt6" onclick="go(\'realmrule\')">' + (l.length ? '영지 다스리기' : '이 땅을 맡는다') + '</button></div>';
            pad.insertBefore(d, pad.firstChild);
          }
        } catch (e) { }
        return r;
      };
      VIEWS.village.__v35 = 1;
    }
  } catch (e) { }
})();
