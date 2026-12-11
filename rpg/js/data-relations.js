/* ── 나라 사이: 동맹 · 견제 · 전쟁 · 조약 ─────────────────────
   나라마다 편이 있고 셈이 있다. 관계는 문서로 남고, 통행·교역·
   밀수·참전 요구로 실제 작용하며, 세월에 따라 조금씩 바뀐다. */
(function () {
  var STATES = ['동맹', '우호', '중립', '견제', '적대', '전쟁'];
  var STATE_TXT = {
    동맹: '한 편으로 싸운다', 우호: '값이 싸고 길이 열려 있다', 중립: '서로 간섭하지 않는다',
    견제: '눈치를 본다', 적대: '국경이 막히고 값이 오른다', 전쟁: '길이 끊기고 사람이 잡힌다'
  };
  var TREATY = {
    동맹: ['동맹 조약', '한쪽이 공격받으면 다른 쪽이 군사를 보낸다'],
    통상: ['통상 조약', '관세를 낮추고 장을 열어 준다'],
    불가침: ['불가침 조약', '서로 국경을 넘지 않는다'],
    왕래금지: ['왕래 금지', '백성과 상인의 왕래를 막는다'],
    혼인동맹: ['혼인 동맹', '두 왕가가 피로 맺어졌다'],
    조공: ['조공 약속', '한쪽이 해마다 값을 바친다']
  };
  function J(n, k) { return window.josa ? josa(n, k) : n; }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1000003; return h; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function chance(p) { return Math.random() < p; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function K() { return window.KINGDOMS || []; }
  function kidOf(k) { return typeof k === 'string' ? k : (k && k.id); }
  function nameOf(kid) { var k = K().filter(function (x) { return x.id === kid; })[0]; return k ? k.name : kid; }
  window.relNameOf = nameOf;

  function key(a, b) { return a < b ? a + '|' + b : b + '|' + a; }
  window.relInit = function () {
    if (!G.rel2) G.rel2 = { pairs: {}, day: 0, log: [], calls: [], seen: {}, playerRep: {} };
    if (!G.rel2.pairs) G.rel2.pairs = {};
    if (!G.rel2.calls) G.rel2.calls = [];
    if (!G.rel2.log) G.rel2.log = [];
    var ks = K();
    for (var i = 0; i < ks.length; i++) {
      for (var j = i + 1; j < ks.length; j++) {
        var a = ks[i].id, b = ks[j].id, k = key(a, b);
        if (G.rel2.pairs[k]) continue;
        var h = hash(a + ':' + b);
        var st = (h % 20 < 2) ? '동맹' : (h % 20 < 6) ? '우호' : (h % 20 < 12) ? '중립' : (h % 20 < 16) ? '견제' : (h % 20 < 19) ? '적대' : '전쟁';
        if (a === 'geomun' || b === 'geomun') st = '견제';
        G.rel2.pairs[k] = { a: a < b ? a : b, b: a < b ? b : a, state: st, trust: 20 + (h >> 3) % 60, since: 1, treaties: [], history: [] };
        var p = G.rel2.pairs[k];
        if (st === '동맹') { p.treaties.push(mkT('동맹', a, b)); p.treaties.push(mkT('통상', a, b)); if (h % 3 === 0) p.treaties.push(mkT('혼인동맹', a, b)); }
        else if (st === '우호') { p.treaties.push(mkT('통상', a, b)); p.treaties.push(mkT('불가침', a, b)); }
        else if (st === '견제') { if (h % 2) p.treaties.push(mkT('왕래금지', a, b)); }
        else if (st === '적대') { p.treaties.push(mkT('왕래금지', a, b)); }
        else if (st === '전쟁') { p.treaties.push(mkT('왕래금지', a, b)); }
      }
    }
    return G.rel2;
  };
  function mkT(type, a, b) { return { type: type, n: TREATY[type][0], text: TREATY[type][1], day: 1, a: a, b: b }; }
  function pair(a, b) { relInit(); return G.rel2.pairs[key(kidOf(a), kidOf(b))] || null; }
  window.relPair = pair;
  window.relState = function (a, b) { var p = pair(a, b); return p ? p.state : '중립'; };
  window.relTrust = function (a, b) { var p = pair(a, b); return p ? p.trust : 0; };

  /* 내 편: 내 나라 또는 내가 세운 마을의 나라 */
  window.relMyKingdom = function () { return (G.town && G.town.found && G.town.kingdom) ? G.town.kingdom : 'asis'; };
  window.relWithMe = function (kid) { return relState(relMyKingdom(), kid); };

  /* ── 관계가 실제로 작용한다 ───────────────── */
  window.relTravel = function (kid) {
    var st = relWithMe(kid), mul = 1, days = 0, allowed = 1, note = STATE_TXT[st];
    if (st === '동맹') { mul = .8; days = -1; }
    else if (st === '우호') { mul = .9; }
    else if (st === '중립') { mul = 1; }
    else if (st === '견제') { mul = 1.1; days = 1; }
    else if (st === '적대') { mul = 1.35; days = 1; allowed = 0; note = '적대국이라 국경에서 막힌다 · 통행증이나 뇌물이 필요하다'; }
    else if (st === '전쟁') { mul = 2; days = 2; allowed = 0; note = '전쟁 중이라 길이 끊겼다'; }
    return { state: st, costMul: mul, days: days, allowed: allowed, note: note };
  };
  window.relTrade = function (kid) {
    var st = relWithMe(kid);
    var mul = { 동맹: .88, 우호: .95, 중립: 1, 견제: 1.08, 적대: 1.3, 전쟁: 2 }[st] || 1;
    return { state: st, priceMul: mul, open: st !== '전쟁', note: STATE_TXT[st] };
  };
  window.relSmuggleMul = function (fromKid, toKid) {
    var st = relState(fromKid, toKid);
    var mul = { 동맹: .9, 우호: .95, 중립: 1, 견제: 1.1, 적대: 1.5, 전쟁: 2 }[st] || 1;
    var risk = { 동맹: 1.4, 우호: 1.2, 중립: 1, 견제: 1.1, 적대: .9, 전쟁: 1.2 }[st] || 1;
    return { state: st, priceMul: mul, riskMul: risk, note: st === '동맹' ? '동맹국은 단속이 더 세다' : st === '적대' ? '적대국으로 넘기면 값이 크다' : '' };
  };
  window.relBribeMul = function (kid) { var st = relWithMe(kid); return { 적대: 1.6, 전쟁: 2, 견제: 1.2, 동맹: .8, 우호: .9 }[st] || 1; };

  /* ── 조약 문서 ─────────────────────────────── */
  window.relTreaties = function (kid) {
    relInit();
    var out = [];
    for (var k in G.rel2.pairs) {
      var p = G.rel2.pairs[k];
      if (p.a !== kid && p.b !== kid) continue;
      p.treaties.forEach(function (t) { out.push({ other: p.a === kid ? p.b : p.a, type: t.type, n: t.n, text: t.text, day: t.day }); });
    }
    return out;
  };
  window.relMap = function (kid) {
    relInit();
    var me = kid || relMyKingdom();
    return K().filter(function (k) { return k.id !== me; }).map(function (k) {
      var p = pair(me, k.id);
      return { id: k.id, name: k.name, form: k.form, state: p ? p.state : '중립', trust: p ? p.trust : 0 };
    });
  };

  /* ── 참전 요구와 전쟁 ──────────────────────── */
  window.relCall = function (ally, enemy) {
    relInit();
    var c = { id: 'c' + (G.rel2.calls.length + 1), ally: ally, enemy: enemy, day: G.day, done: 0 };
    G.rel2.calls.push(c);
    G.rel2.log.push({ day: G.day, text: nameOf(ally) + '이(가) ' + nameOf(enemy) + '와 싸우니 참전을 청한다' });
    return c;
  };
  window.relAnswer = function (cid, choice) {
    relInit();
    var c = null; G.rel2.calls.forEach(function (x) { if (x.id === cid) c = x; });
    if (!c || c.done) return { ok: false, msg: '요구가 없다' };
    c.done = 1; c.answer = choice;
    var p = pair(c.ally, c.enemy), pa = pair(relMyKingdom(), c.ally), pe = pair(relMyKingdom(), c.enemy);
    if (choice === 'join') {
      if (pa) pa.trust = clamp(pa.trust + 15, 0, 100);
      if (pe) { pe.state = '전쟁'; pe.trust = 0; pe.treaties.push(mkT('왕래금지', relMyKingdom(), c.enemy)); }
      if (!G.war) G.war = { on: 0 };
      G.war.on = 1; G.war.enemy = c.enemy;
      return { ok: true, msg: nameOf(c.ally) + ' 편에 섰다 · ' + J(nameOf(c.enemy), '와') + ' 전쟁이 시작되었다', war: 1 };
    }
    if (choice === 'refuse') {
      if (pa) { pa.trust = clamp(pa.trust - 35, 0, 100); pa.state = '견제'; pa.treaties = pa.treaties.filter(function (t) { return t.type !== '동맹'; }); }
      return { ok: true, msg: '참전을 거절했다 · 동맹이 깨지고 신뢰가 떨어졌다', broken: 1 };
    }
    if (pa) pa.trust = clamp(pa.trust - 12, 0, 100);
    if (pe) pe.trust = clamp(pe.trust + 5, 0, 100);
    return { ok: true, msg: '중립으로 버텼다 · 양쪽 모두 나를 곱게 보지 않는다', neutral: 1 };
  };
  window.relDeclareWar = function (kid) {
    var p = pair(relMyKingdom(), kid); if (!p) return { ok: false, msg: '그런 나라가 없다' };
    p.state = '전쟁'; p.trust = 0; p.treaties.push(mkT('왕래금지', relMyKingdom(), kid));
    G.war = { on: 1, enemy: kid };
    G.rel2.log.push({ day: G.day, text: nameOf(relMyKingdom()) + '이(가) ' + nameOf(kid) + '에 전쟁을 선포했다' });
    return { ok: true, msg: nameOf(kid) + '에 전쟁을 선포했다' };
  };
  window.relPropose = function (kid, type) {
    var p = pair(relMyKingdom(), kid); if (!p) return { ok: false, msg: '그런 나라가 없다' };
    var cost = type === '동맹' ? 200 : type === '통상' ? 80 : 50;
    if (G.gold < cost) return { ok: false, msg: '금화가 모자란다 · ' + cost + ' 필요' };
    gold(-cost);
    var ok = Math.random() < clamp(.25 + p.trust / 200, .15, .8);
    if (ok) {
      p.state = type === '동맹' ? '동맹' : '우호';
      p.trust = clamp(p.trust + 15, 0, 100);
      p.treaties.push(mkT(type, relMyKingdom(), kid));
      G.rel2.log.push({ day: G.day, text: nameOf(kid) + '과 ' + type + '을(를) 맺었다' });
      return { ok: true, msg: nameOf(kid) + '과 ' + type + '을(를) 맺었다' };
    }
    p.trust = clamp(p.trust - 5, 0, 100);
    return { ok: false, msg: nameOf(kid) + '이(가) 사절을 돌려보냈다' };
  };

  /* ── 세월에 따라 바뀐다 · 접속 중에만 ─────── */
  var EVENTS = [
    { id: 'marry', n: '혼인', from: ['우호', '동맹'], to: '동맹', text: '두 왕가가 혼인으로 맺어졌다' },
    { id: 'betray', n: '배신', from: ['동맹'], to: '견제', text: '동맹국이 국경에서 군사를 움직였다' },
    { id: 'dispute', n: '영토 다툼', from: ['견제', '우호'], to: '적대', text: '국경의 마을 하나를 두고 다툼이 났다' },
    { id: 'tradecut', n: '교역 단절', from: ['우호', '중립'], to: '견제', text: '관세를 올려 장이 닫혔다' },
    { id: 'plague', n: '전염병', from: ['중립', '우호', '견제'], to: null, text: '전염병이 돌아 왕래가 줄었다' },
    { id: 'kingdeath', n: '국왕의 죽음', from: ['동맹', '우호', '중립', '견제', '적대'], to: null, text: '국왕이 죽어 후계 다툼이 시작되었다' },
    { id: 'peace', n: '화친', from: ['전쟁', '적대'], to: '중립', text: '사절이 오가 화친이 이루어졌다' }
  ];
  window.relPerspectives = function (ev) {
    return {
      ally: '동맹국 사절은 “우리는 한 편이다. 이 일은 우리를 위한 것이다”라고 말한다.',
      merchant: '상인은 “값이 오르기 전에 짐을 빼야 한다”며 서두른다.',
      envoy: '적국 사절은 “그들은 먼저 약속을 어겼다”고 말한다.',
      text: ev
    };
  };
  window.relDay = function () {
    relInit();
    if (G.rel2.day === G.day) return [];
    G.rel2.day = G.day;
    var lines = [];
    var ids = K().map(function (k) { return k.id; });
    if (!ids.length) return lines;
    if (chance(.35)) {
      var a = pick(ids), b = pick(ids); if (a === b) return lines;
      var p = pair(a, b); if (!p) return lines;
      var fa = (K().filter(function (x) { return x.id === a; })[0] || {}).form, fb = (K().filter(function (x) { return x.id === b; })[0] || {}).form;
      var cand = EVENTS.filter(function (e) { return e.from.indexOf(p.state) >= 0 && !(e.id === 'kingdeath' && ['도시국가', '부족연맹', '연방'].indexOf(fa) >= 0 && ['도시국가', '부족연맹', '연방'].indexOf(fb) >= 0); });
      if (!cand.length) return lines;
      var e = pick(cand);
      if (e.to) p.state = e.to;
      p.trust = clamp(p.trust + (e.id === 'betray' ? -30 : e.id === 'peace' ? 20 : e.id === 'plague' ? -8 : 5), 0, 100);
      p.history.push({ day: G.day, text: e.text });
      if (e.to === '전쟁') p.treaties.push(mkT('왕래금지', a, b));
      var line = J(nameOf(a),'와') + ' ' + nameOf(b) + ' 사이에 ' + e.text;
      G.rel2.log.push({ day: G.day, text: line });
      lines.push(line);
      // 동맹이 공격받으면 참전 요구
      if (p.state === '전쟁' && chance(.5)) {
        var my = relMyKingdom();
        var ally = null;
        K().forEach(function (k) {
          if (k.id === my) return;
          if (pair(my, k.id) && pair(my, k.id).state === '동맹') ally = k.id;
        });
        if (ally) {
          var c = relCall(ally, a === ally ? b : a);
          if (c) lines.push(nameOf(ally) + '이(가) 참전을 청한다');
        }
      }
    }
    // 내가 무법 도시에 얽혀 있으면 그 관계가 나에게 돌아온다
    if (G.lawless && G.lawless.entered && chance(.2)) {
      var geomun = pair('geomun', pick(ids));
      if (geomun) G.rel2.log.push({ day: G.day, text: '검은 문과 ' + nameOf(geomun.a === 'geomun' ? geomun.b : geomun.a) + '의 셈이 나에게도 미친다' });
    }
    G.rel2.log = G.rel2.log.slice(-60);
    return lines;
  };
  window.relFacts = function () {
    relInit();
    var st = { 동맹: 0, 우호: 0, 중립: 0, 견제: 0, 적대: 0, 전쟁: 0 }, treaties = 0, my = relMyKingdom(), myStates = {};
    Object.keys(G.rel2.pairs).forEach(function (k) {
      var p = G.rel2.pairs[k]; st[p.state] = (st[p.state] || 0) + 1; treaties += p.treaties.length;
      if (p.a === my) myStates[p.b] = p.state; if (p.b === my) myStates[p.a] = p.state;
    });
    return { kingdoms: K().length, states: st, treaties: treaties, my: my, myStates: myStates, calls: G.rel2.calls.filter(function (c) { return !c.done; }).length, log: G.rel2.log.slice(-6) };
  };

  /* ── 화면 ─────────────────────────────────── */
  function head(t) { return '<div class="pad"><div class="sechead"><span>' + t + '</span></div>'; }
  var COLOR = { 동맹: 'ok', 우호: 'gold', 중립: '', 견제: '', 적대: 'hot', 전쟁: 'hot' };
  VIEWS.relations = function (sc) {
    relInit();
    var my = relMyKingdom(), map = relMap(my), sel = UI.relSel || (map[0] && map[0].id);
    var selName = nameOf(sel), tr = relTreaties(sel), p = pair(my, sel);
    var calls = G.rel2.calls.filter(function (c) { return !c.done; });
    sc.innerHTML = head('나라 사이 · 동맹과 전쟁') +
      '<div class="small">' + nameOf(my) + '을(를) 기준으로 본다. 관계는 조약으로 남고 통행·교역·밀수에 실제로 작용한다.</div>' +
      '<div class="card"><h3>' + nameOf(my) + '의 편</h3><div class="row" style="gap:6px;flex-wrap:wrap">' + map.slice(0, 14).map(function (m) {
        return '<span class="pill ' + (COLOR[m.state] || '') + '">' + m.name + ' · ' + m.state + '</span>';
      }).join('') + '</div><div class="small mt6">전체 ' + map.length + '나라 · 동맹 ' + map.filter(function (m) { return m.state === '동맹'; }).length + ' · 적대 ' + map.filter(function (m) { return m.state === '적대' || m.state === '전쟁'; }).length + '</div></div>' +
      '<div class="card"><h3>관계도</h3><div class="grid2 mt6">' + map.map(function (m) {
        return '<button class="btn sm ' + (sel === m.id ? 'gold' : '') + '" onclick="A(\'relSelect\',\'' + m.id + '\')">' + m.name + '<br><span class="small">' + m.state + ' · 신뢰 ' + m.trust + '</span></button>';
      }).join('') + '</div></div>' +
      (calls.length ? '<div class="sechead"><span>참전 요구</span></div>' + calls.map(function (c) {
        return '<div class="card"><h3>' + nameOf(c.ally) + '의 청</h3><div class="small">' + nameOf(c.enemy) + '와 싸우니 함께 싸워 달라 한다.</div>' +
          '<div class="grid3 mt6"><button class="btn gold" onclick="A(\'relAnswerNow\',\'' + c.id + '\',\'join\')">참전한다</button><button class="btn" onclick="A(\'relAnswerNow\',\'' + c.id + '\',\'refuse\')">거절한다</button><button class="btn" onclick="A(\'relAnswerNow\',\'' + c.id + '\',\'neutral\')">중립으로 버틴다</button></div></div>';
      }).join('') : '') +
      '<div class="card"><div class="row between"><h3>' + selName + '</h3><span class="pill ' + (COLOR[p ? p.state : '중립'] || '') + '">' + (p ? p.state : '중립') + '</span></div>' +
      '<div class="small">' + (p ? STATE_TXT[p.state] : '') + ' · 신뢰 ' + (p ? p.trust : 0) + '</div>' +
      '<div class="small">통행 · ' + relTravel(sel).note + (relTravel(sel).costMul !== 1 ? ' (값 ' + Math.round(relTravel(sel).costMul * 100) + '%)' : '') + '</div>' +
      '<div class="small">교역 · 값 ' + Math.round(relTrade(sel).priceMul * 100) + '%' + (relTrade(sel).open ? '' : ' · 길이 닫혔다') + '</div>' +
      '<div class="small">밀수 · ' + relSmuggleMul(my, sel).note + ' (값 ' + relSmuggleMul(my, sel).priceMul + '배 · 단속 ' + relSmuggleMul(my, sel).riskMul + '배)</div>' +
      '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'relProposeNow\',\'' + sel + '\',\'동맹\')">동맹을 청한다</button><button class="btn sm" onclick="A(\'relProposeNow\',\'' + sel + '\',\'통상\')">통상을 청한다</button><button class="btn sm ghost" onclick="A(\'relWarNow\',\'' + sel + '\')">전쟁을 선포한다</button></div>' +
      '<div class="sechead"><span>맺은 조약</span></div>' +
      (tr.length ? tr.map(function (t) { return '<div class="small mb6">' + t.n + ' · ' + nameOf(t.other) + ' · ' + t.day + '일째 · ' + t.text + '</div>'; }).join('') : '<div class="small">맺은 조약이 없다</div>') + '</div>' +
      '<div class="card"><h3>같은 일, 다른 말</h3><div class="small">' + (G.rel2.log.length ? G.rel2.log[G.rel2.log.length - 1].text : '아직 큰일이 없다') + '</div>' +
      '<div class="small">동맹국 사절 · “우리는 한 편이다. 이 일은 우리를 위한 것이다.”</div>' +
      '<div class="small">상인 · “값이 오르기 전에 짐을 빼야 한다.”</div>' +
      '<div class="small">적국 사절 · “그들은 먼저 약속을 어겼다.”</div></div>' +
      '<div class="card"><h3>요즘 나라 사이</h3>' + (G.rel2.log.length ? G.rel2.log.slice(-8).reverse().map(function (l) { return '<div class="small mb6">' + l.day + '일째 · ' + l.text + '</div>'; }).join('') : '<div class="small">아직 조용하다</div>') + '</div>' +
      '<button class="btn ghost wide mt10" onclick="go(\'realms\')">왕국들</button>';
  };
  ACT.relSelect = function (id) { UI.relSel = id; render(); };
  ACT.relAnswerNow = function (cid, c) { var r = relAnswer(cid, c); toast(r.msg); render(); };
  ACT.relProposeNow = function (id, t) { var r = relPropose(id, t); toast(r.msg); render(); };
  ACT.relWarNow = function (id) { var r = relDeclareWar(id); toast(r.msg); render(); };
})();
