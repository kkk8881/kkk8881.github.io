/* ── v41 · 광부·대장장이·상인: 지층 읽기 · 주문 제작 · 상권 ──────
   광부는 지층의 결을 읽어 곡괭이를 놓고, 대장장이는 쇠의 울림을 듣고
   두드림을 고르며, 상인은 사고팔아 시세를 흔들고 호위단을 꾸린다. */
(function () {
  'use strict';
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(n) { return Math.round(n || 0).toLocaleString('ko-KR'); }
  var V41 = window.V41;
  function rnd(n) { return Math.floor(Math.random() * n); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /* ══ 광부 ═══════════════════════════════════════════════════ */
  function M() { return window.G && G.v41 && G.v41.mine; }
  V41.mineInit = function () { return { layer: 0, vein: null, gems: {}, digs: 0, ores: 0, collapse: null, best: 0 }; };
  function layerOf(id) { var l = V41D.LAYERS; for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function newVein(L) {
    var cells = [];
    for (var i = 0; i < 9; i++) {
      var rk = V41D.ROCK[rnd(V41D.ROCK.length)];
      var thick = rnd(3);
      cells.push({ force: rk.force, hint: rk.hint, thick: thick, ore: L.ores[rnd(L.ores.length)], gem: 0, dug: 0 });
    }
    var gi = rnd(9);
    cells[gi].thick = 2;
    cells[gi].gem = Math.random() < (0.3 + L.day * 0.12) ? L.gems[rnd(L.gems.length)] : 0;
    return { layer: L.id, cells: cells, cell: -1, strikes: 0, q: 0, got: {}, log: ['갱에 들어섰다 · 곡괭이를 고쳐 잡는다'] };
  }
  V41.renderers.miner = function (tab) {
    var m = M();
    var tabs = ['광맥', '갱'];
    if (tabs.indexOf(tab) < 0) tab = m.vein ? '갱' : '광맥';
    var body = '';
    if (tab === '광맥') body = tabLayers(m);
    else body = m.vein ? mineView(m) : tabLayers(m);
    V41.shell('miner', tab, body, tabs);
  };
  function tabLayers(m) {
    var r = V41.rankOf('miner');
    var h = '<div class="small">지층마다 단단함과 나오는 돌이 다르다. 곡괭이를 놓는 결을 읽으면 보석이 따라온다.</div>';
    h += V41D.LAYERS.map(function (L) {
      var open = r.i >= L.rank;
      return '<div class="v41layer' + (open ? '' : ' off') + '"><div class="row between"><b>' + es(L.n) + '</b><span class="pill">단단함 ' + L.hardness + '</span></div>' +
        '<div class="small">나오는 돌 · ' + L.ores.map(function (o) { return es(ITEMS[o] ? ITEMS[o].name : o); }).join(' · ') + '</div>' +
        '<div class="small">보석 · ' + L.gems.map(function (g) { return es(ITEMS[g] ? ITEMS[g].name : g); }).join(' · ') + '</div>' +
        (open ? '<button class="btn sm gold wide mt4" onclick="A(\'v41MineStart\',\'' + L.id + '\')">곡괭이를 든다 (일손 1)</button>' : '<div class="small">광부 ' + V41D.RANKS[L.rank].n + '부터</div>') + '</div>';
    }).join('');
    h += '<div class="small mt6">캔 보석 ' + Object.keys(m.gems).length + '종 · 캔 광석 ' + m.ores + '</div>';
    return h;
  }
  function mineView(m) {
    var v = m.vein;
    var hint = v.cell < 0 ? '맥을 고른다' : '고른 맥 · ' + v.cells[v.cell].hint;
    return '<div class="small">' + es(hint) + '</div>' +
      '<div class="v41vein">' + v.cells.map(function (c, i) {
        var mark = ['▁', '▄', '█'][c.thick || 0];
        return '<button class="v41cell' + (v.cell === i ? ' on' : '') + (c.dug ? ' dug' : '') + '" onclick="A(\'v41MinePick\',' + i + ')">' +
          '<b>' + (i + 1) + ' <i class="thk">' + mark + '</i></b><s>' + (c.dug ? '캐 냈다' : es(c.hint)) + '</s></button>';
      }).join('') + '</div>' +
      '<div class="small">막대가 길수록 맥이 두껍다 · 두꺼운 맥이 돌도 보석도 많이 낸다</div>' +
      (v.cell >= 0 ? '<div class="v41strikes"><div class="small">남은 타격 ' + (3 - v.strikes) + '번 · 지금까지 ' + v.q + '점</div>' +
        '<div class="grid3 mt4"><button class="btn" onclick="A(\'v41PickStrike\',\'light\')">가볍게</button>' +
        '<button class="btn" onclick="A(\'v41PickStrike\',\'even\')">고르게</button>' +
        '<button class="btn" onclick="A(\'v41PickStrike\',\'hard\')">힘껏</button></div></div>' : '') +
      '<div class="small mt6">맥의 생김새가 어느 힘이 맞는지 말해 준다. 맞는 힘은 크게 벌고, 어긋나면 돌만 깎인다.</div>' +
      '<div class="v41smallog">' + v.log.slice(-4).map(function (x) { return '<div>' + es(x) + '</div>'; }).join('') + '</div>';
  }
  ACT.v41MineStart = function (id) {
    var m = M(), L = layerOf(id); if (!L) return;
    if (V41.rankOf('miner').i < L.rank) { toast('아직 그 지층에 못 간다'); return; }
    if (!V41.hand(1)) return;
    m.vein = newVein(L);
    m.layer = V41D.LAYERS.indexOf(L);
    V41.renderers.miner('갱');
  };
  ACT.v41MinePick = function (i) {
    var m = M(), v = m.vein; if (!v) return;
    if (v.cells[i].dug) { toast('이미 캔 자리다'); return; }
    v.cell = i;
    V41.renderers.miner('갱');
  };
  ACT.v41PickStrike = function (force) {
    var m = M(), v = m.vein; if (!v || v.cell < 0) return;
    var c = v.cells[v.cell];
    v.strikes++;
    if (force === c.force) { v.q += 26; v.log.push('결에 맞게 내리쳤다 · 돌이 크게 갈라진다'); }
    else { v.q += 5; v.log.push('힘이 어긋났다 · 돌만 깎인다'); }
    if (v.strikes >= 3) { resolveDig(m, v, c); return; }
    V41.renderers.miner('갱');
  };
  function resolveDig(m, v, c) {
    v.lastQ = v.q;
    var n = Math.round((2 + v.q / 26) * (1 + (c.thick || 0) * 0.45));
    addItem(c.ore, n);
    m.ores += n;
    c.dug = 1;
    var gem = '';
    if (c.gem && v.q >= 50) { addItem(c.gem, 1); m.gems[c.gem] = (m.gems[c.gem] || 0) + 1; gem = ITEMS[c.gem] ? ITEMS[c.gem].name : '보석'; }
    if (v.q > m.best) m.best = v.q;
    m.digs++;
    V41.addXp('miner', 4 + Math.round(v.q / 12) + (gem ? 8 : 0));
    if (gem) V41.rep(6, '광맥에서 ' + gem + '을(를) 캤다');
    V41.log('갱에서 ' + (ITEMS[c.ore] ? ITEMS[c.ore].name : '광석') + ' ' + n + (gem ? ' · ' + gem : '') + '을(를) 캤다');
    var done = v.cells.filter(function (x) { return x.dug; }).length;
    v.cell = -1; v.strikes = 0; v.q = 0;
    var collapse = (V41.rankOf('miner').i >= 2 && Math.random() < .28);
    m.vein = done >= 4 ? null : v;
    V41.titles();
    if (collapse) { m.vein = null; m.collapse = { log: [] }; V41.collapseView(); return; }
    modal('<h3>광석을 캤다</h3><p class="lead">곡괭이가 결을 따라 들어갔다.</p>' +
      '<div class="v41rrow"><span>캔 돌</span><b>' + es(ITEMS[c.ore] ? ITEMS[c.ore].name : '광석') + ' ' + n + '</b></div>' +
      (gem ? '<div class="v41rrow"><span>보석</span><b>' + es(gem) + '</b></div>' : '') +
      '<div class="v41rrow"><span>손맛</span><b>' + Math.round(v.lastQ || 0) + '점</b></div>' +
      '<button class="btn gold wide mt10" onclick="A(\'v41Tab\',\'miner\',\'갱\')">갱으로</button>');
  }
  V41.collapseView = function () {
    var m = M();
    modal('<h3>갱이 무너진다</h3><p class="lead">흙먼지가 밀려온다. 골방에 광부 둘이 갇혔다.</p>' +
      '<div class="v41stack mt6"><button class="btn wide" onclick="A(\'v41Collapse\',\'prop\')">버팀목을 세운다 (20금)</button>' +
      '<button class="btn wide" onclick="A(\'v41Collapse\',\'save\')">광부를 끌어낸다 (체력 -15)</button>' +
      '<button class="btn ghost wide" onclick="A(\'v41Collapse\',\'out\')">먼저 빠져나온다</button></div>');
  };
  ACT.v41Collapse = function (how) {
    var m = M(); if (!m.collapse) return;
    if (how === 'prop') {
      if (G.gold < 20) { toast('금화가 모자란다'); return; }
      gold(-20);
      V41.addXp('miner', 8); V41.rep(6, '버팀목으로 갱을 버텼다');
      m.collapse = null;
      modal('<h3>갱이 버텼다</h3><p class="lead">나무가 삐걱이며 무너짐을 받아 냈다. 광부들이 고개를 숙였다.</p>' +
        '<button class="btn gold wide mt10" onclick="A(\'v41Tab\',\'miner\',\'광맥\')">광맥으로</button>');
    } else if (how === 'save') {
      G.hp = Math.max(1, G.hp - 15);
      V41.addXp('miner', 12); V41.rep(14, '무너지는 갱에서 광부 둘을 끌어냈다');
      m.collapse = null;
      modal('<h3>둘을 끌어냈다</h3><p class="lead">팔이 저리고 숨이 차다. 그래도 둘 다 살아 있다.</p>' +
        '<div class="v41rrow"><span>체력</span><b>-15</b></div><div class="v41rrow"><span>명성</span><b>+14</b></div>' +
        '<button class="btn gold wide mt10" onclick="A(\'v41Tab\',\'miner\',\'광맥\')">광맥으로</button>');
    } else {
      m.collapse = null;
      V41.log('갱이 무너졌다 · 광부 둘을 두고 나왔다');
      modal('<h3>빠져나왔다</h3><p class="lead">갱 입구가 닫혔다. 뒤에서 소리가 멎었다.</p>' +
        '<div class="small mt6">이름이 조금 상했다. 사람들은 그런 것을 오래 기억한다.</div>' +
        '<button class="btn gold wide mt10" onclick="A(\'v41Tab\',\'miner\',\'광맥\')">광맥으로</button>');
    }
  };
  V41.mineFacts = function () {
    var m = M(); if (!m) return {};
    return {
      layer: m.layer, digs: m.digs, ores: m.ores, gems: m.gems, best: m.best,
      vein: m.vein ? { cell: m.vein.cell, strikes: m.vein.strikes, q: m.vein.q, cells: m.vein.cells.length } : null,
      collapse: !!m.collapse
    };
  };

  /* ══ 대장장이 ═══════════════════════════════════════════════ */
  function W() { return window.G && G.v41 && G.v41.smith; }
  V41.smithInit = function () { return { comm: {}, cur: null, best: 0, made: 0 }; };
  function commOf(id) { return window.V41D.commById(id); }
  V41.renderers.smith = function (tab) {
    var w = W();
    var tabs = ['의뢰', '벼림'];
    if (tabs.indexOf(tab) < 0) tab = '의뢰';
    if (w.cur) { V41.smithView(); return; }
    var body = tab === '의뢰' ? tabComms(w) : tabMade(w);
    V41.shell('smith', tab, body, tabs);
  };
  function tabComms(w) {
    var r = V41.rankOf('smith');
    var h = '<div class="small">주문을 받아 쇠를 벼린다. 쇠가 내는 소리를 듣고 두드림을 고르면 품이 오른다.</div>' +
      '<div class="grid2 mt4"><button class="btn sm" onclick="A(\'v41CommMat\')">쇠와 숯을 산다 (60금)</button>' +
      '<button class="btn sm ghost" onclick="A(\'v41Tab\',\'smith\',\'벼림\')">납품한 것</button></div>';
    h += V41D.COMMS.map(function (c) {
      var open = r.i >= c.rank;
      var st = w.comm[c.id];
      var lack = V41.need(c.need);
      return '<div class="v41comm' + (open ? '' : ' off') + '"><div class="row between"><b>' + es(c.n) + '</b><span class="pill' + (st && st.done ? ' ok' : '') + '">' + (st && st.done ? '납품함' : '목표 ' + c.target + '점') + '</span></div>' +
        '<div class="small">' + es(c.who) + ' · ' + es(c.line) + '</div>' +
        '<div class="small">재료 · ' + Object.keys(c.need).map(function (k) { return es(ITEMS[k] ? ITEMS[k].name : k) + ' ' + c.need[k]; }).join(' · ') + '</div>' +
        '<div class="small">보수 ' + num(c.gold) + '금 · 명성 +' + c.rep + '</div>' +
        (open ? (lack ? '<div class="small">' + es(ITEMS[lack] ? ITEMS[lack].name : lack) + '이(가) 모자란다</div>' :
          '<button class="btn sm gold wide mt4" onclick="A(\'v41CommStart\',\'' + c.id + '\')">맡는다 (일손 1)</button>') : '<div class="small">대장장이 ' + V41D.RANKS[c.rank].n + '부터</div>') + '</div>';
    }).join('');
    return h;
  }
  function tabMade(w) {
    var done = Object.keys(w.comm).filter(function (k) { return w.comm[k].done; });
    return '<div class="small">납품한 것 ' + done.length + ' · 가장 좋은 품 ' + w.best + '점</div>' +
      (done.length ? '<div class="v41made">' + done.map(function (k) {
        var c = commOf(k), st = w.comm[k];
        return '<div class="v41rcard"><b>' + es(c.n) + '</b><s>' + es(c.who) + ' · ' + st.q + '점 ' + (st.q >= 88 ? '명장' : st.q >= c.target ? '합격' : '아쉬움') + '</s></div>';
      }).join('') + '</div>' : '<div class="small">아직 납품한 것이 없다.</div>') +
      '<div class="small mt6">품이 목표를 넘으면 보수가 오르고 이름이 남는다.</div>';
  }
  ACT.v41CommMat = function () {
    if (G.gold < 60) { toast('금화가 모자란다'); return; }
    gold(-60); addItem('ironbar', 2); addItem('coal', 2);
    toast('쇠와 숯을 샀다'); V41.renderers.smith('의뢰');
  };
  ACT.v41CommStart = function (id) {
    var w = W(), c = commOf(id); if (!c) return;
    if (V41.rankOf('smith').i < c.rank) { toast('아직 그 주문을 받지 못한다'); return; }
    var lack = V41.need(c.need);
    if (lack) { toast((ITEMS[lack] ? ITEMS[lack].name : '재료') + '이(가) 모자란다'); return; }
    if (!V41.hand(1)) return;
    Object.keys(c.need).forEach(function (k) { takeItem(k, c.need[k]); });
    var steps = [];
    for (var i = 0; i < c.steps; i++) {
      var s = [['쇠가 가늘게 떨린다', 'even'], ['불꽃이 파랗게 타오른다', 'hard'], ['쇠가 숨을 죽인다', 'light'], ['쇠가 길게 울린다', 'even'], ['불이 붉게 가라앉는다', 'light']][rnd(5)];
      steps.push({ line: s[0], force: s[1] });
    }
    w.cur = { id: id, step: 0, q: 0, steps: steps, log: [es(c.who) + '이(가) 쇠를 맡겼다'] };
    V41.smithView();
  };
  V41.smithView = function () {
    var w = W(), cur = w.cur, c = commOf(cur.id);
    var st = cur.steps[cur.step];
    modal('<h3>' + es(c.n) + ' · ' + (cur.step + 1) + '/' + c.steps + '</h3>' +
      '<p class="lead">' + es(st.line) + '.</p>' +
      '<div class="v41gline"><span class="small">품</span>' + V41.bar(cur.q, 'blue') + '</div>' +
      '<div class="grid3 mt6"><button class="btn" onclick="A(\'v41Forge\',\'hard\')">힘껏 두드린다</button>' +
      '<button class="btn" onclick="A(\'v41Forge\',\'even\')">고르게 두드린다</button>' +
      '<button class="btn" onclick="A(\'v41Forge\',\'light\')">가볍게 다듬는다</button></div>' +
      '<div class="small mt6">쇠의 울림이 어느 두드림을 원하는지 말해 준다.</div>' +
      '<div class="v41smallog">' + cur.log.slice(-3).map(function (x) { return '<div>' + es(x) + '</div>'; }).join('') + '</div>');
  };
  ACT.v41Forge = function (force) {
    var w = W(), cur = w.cur; if (!cur) return;
    var c = commOf(cur.id);
    var st = cur.steps[cur.step];
    if (force === st.force) { cur.q += 20 + Math.round(Math.random() * 8); cur.log.push('쇠가 소리에 맞춰 늘어난다'); }
    else { cur.q += 4; cur.log.push('쇠가 삐걱인다 · 두드림이 어긋났다'); }
    cur.step++;
    if (cur.step >= c.steps) { finishForge(w, cur, c); return; }
    V41.smithView();
  };
  function finishForge(w, cur, c) {
    var q = clamp(Math.round(cur.q), 0, 100);
    var pass = q >= c.target;
    var goldGain = Math.round(c.gold * (pass ? (q >= 88 ? 1.5 : 1) : 0.5));
    gold(goldGain);
    if (q > w.best) w.best = q;
    w.comm[c.id] = { done: 1, q: q };
    w.made++;
    w.cur = null;
    V41.addXp('smith', 10 + Math.round(q / 6) + (q >= 88 ? 20 : 0));
    if (pass) V41.rep(c.rep, c.n + '을(를) 납품했다');
    V41.log(c.n + ' · ' + q + '점 · ' + (q >= 88 ? '명장' : pass ? '합격' : '아쉬움'));
    V41.titles();
    modal('<h3>' + (q >= 88 ? '명장의 솜씨' : pass ? '납품했다' : '품이 모자랐다') + '</h3>' +
      '<p class="lead">' + es(c.n) + ' · ' + q + '점</p>' +
      '<div class="v41rrow"><span>목표</span><b>' + c.target + '점</b></div>' +
      '<div class="v41rrow"><span>받은 값</span><b>' + num(goldGain) + '금</b></div>' +
      '<div class="v41rrow"><span>가장 좋은 품</span><b>' + w.best + '점</b></div>' +
      (q >= 88 ? '<div class="small mt6">이 이름은 대장간 장부에 굵게 남는다.</div>' : '') +
      '<button class="btn gold wide mt10" onclick="A(\'v41Tab\',\'smith\',\'의뢰\')">의뢰로</button>');
  }
  V41.smithFacts = function () {
    var w = W(); if (!w) return {};
    return {
      comm: Object.keys(w.comm).map(function (k) { return { id: k, q: w.comm[k].q, done: w.comm[k].done }; }),
      cur: w.cur ? { id: w.cur.id, step: w.cur.step, q: w.cur.q, steps: w.cur.steps.length } : null,
      best: w.best, made: w.made
    };
  };

  /* ══ 상인 ═══════════════════════════════════════════════════ */
  function T() { return window.G && G.v41 && G.v41.trade; }
  V41.tradeInit = function () {
    var mkt = {};
    V41D.GOODS.forEach(function (g) { mkt[g.id] = { stock: g.stock, base: g.stock }; });
    return { mkt: mkt, guard: 0, convoy: null, corners: 0, profit: 0, heat: 0, sold: 0, bought: 0 };
  };
  V41.tradeInit2 = function () { };
  function priceOfT(t, g) {
    var m = t.mkt[g.id]; if (!m) return g.base;
    var p = g.base * (m.base / Math.max(12, m.stock));
    return Math.max(Math.round(g.base * .35), Math.min(Math.round(g.base * 3.2), Math.round(p)));
  }
  V41.goodPrice = function (id) {
    var t = T(), g = window.V41D.goodById(id);
    return g ? priceOfT(t, g) : 0;
  };
  V41.renderers.merchant = function (tab) {
    var t = T();
    var tabs = ['시장', '호위단'];
    if (tabs.indexOf(tab) < 0) tab = '시장';
    if (t.convoy) { V41.convoyView(); return; }
    var body = tab === '시장' ? tabMarket(t) : tabGuard(t);
    V41.shell('merchant', tab, body, tabs);
  };
  function tabMarket(t) {
    var h = '<div class="small">사들이면 값이 오르고, 내다 팔면 값이 내린다. 한 품목을 크게 사 모아 값을 올린 뒤 파는 것이 상인의 손이다.</div>';
    h += '<div class="v41goods">' + V41D.GOODS.map(function (g) {
      var p = priceOfT(t, g), m = t.mkt[g.id];
      var have = G.bag[g.id] || 0;
      var up = Math.round((p / g.base) * 100);
      return '<div class="v41good' + (up >= 185 ? ' hot' : '') + '"><div class="row between"><b>' + es(g.n) + '</b><span class="pill' + (up >= 150 ? ' hot' : up >= 185 ? ' gold' : '') + '">' + up + '%</span></div>' +
        '<div class="small">값 ' + p + '금 · 저자 ' + num(m.stock) + ' · 가진 것 ' + have + '</div>' +
        '<div class="small">' + es(g.need) + ' · ' + es(g.place) + '</div>' +
        '<div class="grid3 mt4"><button class="btn sm" onclick="A(\'v41TradeBuy\',\'' + g.id + '\',10)">10 산다</button>' +
        '<button class="btn sm" onclick="A(\'v41TradeBuy\',\'' + g.id + '\',40)">40 산다</button>' +
        '<button class="btn sm" onclick="A(\'v41TradeSell\',\'' + g.id + '\',10)">10 판다</button></div></div>';
    }).join('') + '</div>' +
      '<div class="v41rrow"><span>번 것</span><b>' + num(t.profit) + '금</b></div>' +
      '<div class="v41rrow"><span>세관 눈치</span><b>' + Math.round(t.heat) + '</b></div>' +
      '<div class="small">값이 기준의 두 배에 닿으면 상권을 쥔 것으로 본다. 눈치가 100을 넘으면 벌금이 붙는다.</div>';
    return h;
  }
  function tabGuard(t) {
    var h = '<div class="small">호위단을 꾸려 먼 길에 짐을 보낸다. 길에서 무엇이 나올지 모른다.</div>' +
      '<div class="card"><div class="row between"><b>호위병</b><span class="pill' + (t.guard ? ' gold' : '') + '">' + t.guard + '명</span></div>' +
      '<div class="small">한 명에 80금 · 많을수록 습격을 막아 낼 확률이 오른다.</div>' +
      '<div class="grid2 mt4"><button class="btn sm" onclick="A(\'v41GuardHire\')">한 명 고른다 (80금)</button>' +
      '<button class="btn sm ghost" onclick="A(\'v41GuardFire\')">한 명 내보낸다</button></div></div>';
    h += V41D.CONVOYS.map(function (c) {
      var lack = V41.need(c.need);
      return '<div class="v41conv' + (lack ? ' off' : '') + '"><div class="row between"><b>' + es(c.n) + '</b><span class="pill">위험 ' + Math.round(c.risk * 100) + '%</span></div>' +
        '<div class="small">짐 · ' + Object.keys(c.need).map(function (k) { return es(ITEMS[k] ? ITEMS[k].name : k) + ' ' + c.need[k]; }).join(' · ') + '</div>' +
        '<div class="small">보수 ' + num(c.gold) + '금 · 명성 +' + c.rep + (lack ? ' · ' + es(ITEMS[lack] ? ITEMS[lack].name : lack) + '이(가) 모자란다' : '') + '</div>' +
        (lack ? '' : '<button class="btn sm gold wide mt4" onclick="A(\'v41GuardStart\',\'' + c.id + '\')">길을 떠난다</button>') + '</div>';
    }).join('');
    h += '<div class="small mt6">호위 성공 ' + t.corners * 0 + ' · 상권 ' + t.corners + '번</div>';
    return h;
  }
  ACT.v41TradeBuy = function (id, n) {
    var t = T(), g = window.V41D.goodById(id); if (!g) return;
    var m = t.mkt[id];
    n = Math.min(n, m.stock);
    if (n <= 0) { toast('저자에 물건이 없다'); return; }
    var p = priceOfT(t, g), cost = n * p;
    if (G.gold < cost) { toast('금화가 모자란다 · ' + num(cost) + '금'); return; }
    gold(-cost); addItem(id, n);
    m.stock -= n;
    t.bought += n;
    t.heat += n * 0.9;
    var np = priceOfT(t, g);
    V41.addXp('merchant', Math.max(1, Math.round(n / 6)));
    V41.log(g.n + ' ' + n + '을(를) 사들였다 · 값이 ' + np + '금으로 올랐다');
    if (np >= g.base * 2 && !t.cornerDone) {
      t.corners++;
      t.cornerDone = 1;
      V41.rep(8, g.n + ' 시세를 두 배로 흔들었다');
      V41.titles();
    }
    if (t.heat >= 100) {
      var fine = 120;
      gold(-fine); t.heat = 0;
      V41.log('세관이 사재기를 눈치챘다 · 벌금 ' + fine + '금');
      toast('세관 벌금 ' + fine + '금');
    }
    V41.renderers.merchant('시장');
  };
  ACT.v41TradeSell = function (id, n) {
    var t = T(), g = window.V41D.goodById(id); if (!g) return;
    var have = G.bag[id] || 0;
    n = Math.min(n, have);
    if (n <= 0) { toast('팔 것이 없다'); return; }
    var p = priceOfT(t, g);
    var total = n * p;
    gold(total);
    takeItem(id, n);
    t.mkt[id].stock += n;
    t.profit += total;
    t.sold += n;
    V41.addXp('merchant', Math.max(1, Math.round(total / 50)) + 1);
    V41.log(g.n + ' ' + n + '을(를) ' + p + '금에 팔았다');
    t.cornerDone = 0;
    V41.renderers.merchant('시장');
  };
  ACT.v41GuardHire = function () {
    var t = T();
    if (G.gold < 80) { toast('금화가 모자란다'); return; }
    gold(-80); t.guard++;
    V41.renderers.merchant('호위단');
  };
  ACT.v41GuardFire = function () {
    var t = T();
    if (!t.guard) { toast('내보낼 호위병이 없다'); return; }
    t.guard--;
    V41.renderers.merchant('호위단');
  };
  ACT.v41GuardStart = function (id) {
    var t = T(), c = null;
    V41D.CONVOYS.forEach(function (x) { if (x.id === id) c = x; });
    if (!c) return;
    var lack = V41.need(c.need);
    if (lack) { toast('짐이 모자란다'); return; }
    if (!V41.hand(1)) return;
    Object.keys(c.need).forEach(function (k) { takeItem(k, c.need[k]); });
    t.convoy = { id: id, step: 0, log: ['길을 떠났다 · 호위병 ' + t.guard + '명'] };
    V41.convoyView();
  };
  V41.convoyView = function () {
    var t = T(), cv = t.convoy, c = null;
    V41D.CONVOYS.forEach(function (x) { if (x.id === cv.id) c = x; });
    modal('<h3>' + es(c.n) + ' 호위</h3><p class="lead">짐을 실은 수레가 좁은 길로 접어든다. 숲에서 그림자가 일어선다.</p>' +
      '<div class="v41rrow"><span>호위병</span><b>' + t.guard + '명</b></div>' +
      '<div class="v41rrow"><span>위험</span><b>' + Math.round(c.risk * 100) + '%</b></div>' +
      '<div class="v41stack mt6"><button class="btn wide" onclick="A(\'v41Convoy\',\'front\')">정면으로 돌파한다</button>' +
      '<button class="btn wide" onclick="A(\'v41Convoy\',\'detour\')">산길로 돌아간다</button>' +
      '<button class="btn ghost wide" onclick="A(\'v41Convoy\',\'bribe\')">값을 주고 길을 산다 (100금)</button></div>' +
      '<div class="v41smallog">' + cv.log.map(function (x) { return '<div>' + es(x) + '</div>'; }).join('') + '</div>');
  };
  ACT.v41Convoy = function (how) {
    var t = T(), cv = t.convoy; if (!cv) return;
    var c = null; V41D.CONVOYS.forEach(function (x) { if (x.id === cv.id) c = x; });
    var chance = 0, paid = 0;
    if (how === 'front') chance = 0.32 + t.guard * 0.14 + (1 - c.risk);
    else if (how === 'detour') chance = 0.46 + t.guard * 0.1;
    else {
      if (G.gold < 100) { toast('금화가 모자란다'); return; }
      gold(-100); paid = 100;
      chance = 0.7 + t.guard * 0.06;
    }
    var ok = Math.random() < Math.min(0.96, chance);
    t.convoy = null;
    if (ok) {
      var gain = Math.round(c.gold * (how === 'detour' ? .8 : 1));
      gold(gain);
      t.profit += gain;
      V41.addXp('merchant', 14);
      V41.rep(c.rep, c.n + ' 호위를 마쳤다');
      V41.log(c.n + ' 호위 성공 · ' + gain + '금');
      modal('<h3>짐을 실어 냈다</h3><p class="lead">수레가 성문을 지났다. 호위병들이 웃는다.</p>' +
        '<div class="v41rrow"><span>받은 값</span><b>' + num(gain) + '금</b></div>' +
        '<div class="v41rrow"><span>명성</span><b>+' + c.rep + '</b></div>' +
        (paid ? '<div class="v41rrow"><span>길값</span><b>-' + paid + '금</b></div>' : '') +
        '<button class="btn gold wide mt10" onclick="A(\'v41Tab\',\'merchant\',\'호위단\')">호위단으로</button>');
    } else {
      V41.addXp('merchant', 4);
      V41.log(c.n + ' 호위 실패 · 짐을 잃었다');
      modal('<h3>짐을 잃었다</h3><p class="lead">수레가 넘어지고 짐이 흩어졌다. 호위병들이 겨우 몸을 뺐다.</p>' +
        '<div class="v41rrow"><span>잃은 짐</span><b>' + Object.keys(c.need).map(function (k) { return es(ITEMS[k] ? ITEMS[k].name : k); }).join(' · ') + '</b></div>' +
        '<div class="small mt6">호위병을 늘리거나 산길로 돌면 위험이 줄어든다.</div>' +
        '<button class="btn gold wide mt10" onclick="A(\'v41Tab\',\'merchant\',\'호위단\')">호위단으로</button>');
    }
  };
  V41.tradeDay = function () {
    var t = T(); if (!t) return;
    Object.keys(t.mkt).forEach(function (k) {
      var m = t.mkt[k];
      m.stock = Math.round(m.stock + (m.base - m.stock) * 0.16);
      if (m.stock < 8) m.stock = 8;
    });
    t.heat = Math.max(0, t.heat - 12);
    t.cornerDone = 0;
  };
  V41.tradeFacts = function () {
    var t = T(); if (!t) return {};
    var out = { guard: t.guard, corners: t.corners, profit: t.profit, heat: t.heat, prices: {}, convoy: !!t.convoy };
    V41D.GOODS.forEach(function (g) { out.prices[g.id] = { p: priceOfT(t, g), base: g.base, stock: t.mkt[g.id].stock }; });
    return out;
  };
})();
