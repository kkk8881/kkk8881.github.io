/* ── 배와 함대: 부품 마모 · 개조 · 선원 · 항구 ─────────────
   선체·돛·키·닻·갑판이 따로 닳고, 수리를 미루면 항해 중에 터진다.
   선원 월급을 밀면 숙련이 떨어지고 탈영과 폭동이 생긴다. */
(function () {
  var PARTS = [
    { id: 'hull', n: '선체', repair: 20 }, { id: 'sail', n: '돛', repair: 12 },
    { id: 'rudder', n: '키', repair: 10 }, { id: 'anchor', n: '닻', repair: 8 }, { id: 'deck', n: '갑판', repair: 9 }
  ];
  var UPGRADES = [
    { id: 'sail2', n: '큰 돛', cost: 120, weight: 3, speed: 6, desc: '빠르지만 무겁다' },
    { id: 'lookout', n: '망대', cost: 80, weight: 2, sight: 6, desc: '멀리 본다' },
    { id: 'harpoon', n: '작살', cost: 90, weight: 3, battle: 5, desc: '바다 몬스터에 강하다' },
    { id: 'oars', n: '노', cost: 50, weight: 2, speed: 3, desc: '바람이 없어도 간다' },
    { id: 'steam', n: '증기 기관', cost: 300, weight: 8, speed: 10, desc: '빠르지만 연료가 든다' },
    { id: 'catapult', n: '투석기', cost: 180, weight: 6, battle: 8, desc: '배를 멀리서 친다' },
    { id: 'shield', n: '방패판', cost: 100, weight: 4, defense: 7, desc: '적의 화살을 막는다' },
    { id: 'cargo', n: '창고 확장', cost: 140, weight: 2, cargo: 30, desc: '짐을 더 싣는다' },
    { id: 'medical', n: '의무실', cost: 110, weight: 2, heal: 1, desc: '병을 낫게 한다' },
    { id: 'galley', n: '조리실', cost: 90, weight: 2, mood: 1, desc: '선원 기분이 좋아진다' },
    { id: 'chains', n: '사슬실', cost: 70, weight: 3, slave: 1, desc: '포로를 가둔다' }
  ];
  var ROLES = [
    { id: 'captain', n: '선장', pay: 20 }, { id: 'navigator', n: '항해사', pay: 14 },
    { id: 'sailor', n: '선원', pay: 8 }, { id: 'cook', n: '조리', pay: 9 },
    { id: 'surgeon', n: '의무관', pay: 12 }, { id: 'gunner', n: '포수', pay: 11 }
  ];
  var PORT = [
    { id: 'small', n: '작은 어항', repair: .8, dock: 3, insurance: .02 },
    { id: 'trade', n: '무역항', repair: 1, dock: 8, insurance: .04 },
    { id: 'navy', n: '군항', repair: 1.3, dock: 12, insurance: .05 },
    { id: 'pirate', n: '해적항', repair: .6, dock: 2, insurance: .08 }
  ];
  var NAMES = ['만복', '순이', '덕수', '영자', '철수', '금례', '상돌', '복순', '재석', '미란', '동식', '옥분', '기철', '순임', '병구'];
  function J(n, k) { return window.josa ? josa(n, k) : n; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function chance(p) { return Math.random() < p; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function F() {
    if (!G.fleet) G.fleet = { ships: [], crew: [], fleet: { ships: [], role: '통상', formation: '횡대', signal: '깃발' }, portCredit: {}, day: 0, log: [], windfall: 0 };
    if (!G.fleet.ships) G.fleet.ships = [];
    if (!G.fleet.crew) G.fleet.crew = [];
    if (!G.fleet.fleet) G.fleet.fleet = { ships: [], role: '통상', formation: '횡대', signal: '깃발' };
    if (!G.fleet.log) G.fleet.log = [];
    return G.fleet;
  }
  window.fleetInit = F;
  window.FLEET_PARTS = PARTS; window.SHIP_UPGRADES = UPGRADES; window.FLEET_ROLES = ROLES; window.SHIP_PORTS = PORT;
  window.shipBuy = function (name) {
    var f = F();
    if (G.gold < 300) return { ok: false, msg: '배 값 300금화가 모자란다' };
    gold(-300);
    var s = { id: 'sh' + f.ships.length, name: name || (pick(['잿불', '바람', '은빛', '검은', '새벽']) + ' ' + pick(['갈매기', '고래', '물결', '별', '노'])), parts: { hull: 100, sail: 100, rudder: 100, anchor: 100, deck: 100 }, upgrades: [], cargo: 0, cargoCap: 40, crewNeed: 3, insured: 0, docked: '', loan: 0 };
    f.ships.push(s);
    return { ok: true, msg: J(s.name,'을') + ' 샀다 · 부품이 모두 새것이다' };
  };
  window.shipRepair = function (id, part, port) {
    var f = F(), s = f.ships.filter(function (x) { return x.id === id; })[0]; if (!s) return { ok: false, msg: '배가 없다' };
    var P = byId(PARTS, part), pt = byId(PORT, port || 'trade');
    if (!P) return { ok: false, msg: '그런 부품은 없다' };
    if (s.parts[part] >= 100) return { ok: false, msg: '이미 새것이다' };
    if ((f.portCredit[port || 'trade'] || 40) < 20) return { ok: false, msg: '항구 신용이 나빠 수리를 거절당했다' };
    var cost = Math.round(P.repair * pt.repair * (1 + (100 - s.parts[part]) / 100));
    if (G.gold < cost) return { ok: false, msg: '수리비 ' + cost + '금화가 모자란다' };
    gold(-cost); s.parts[part] = 100;
    return { ok: true, msg: P.n + '을(를) 고쳤다 · ' + cost + '금화', cost: cost };
  };
  window.shipUpgrade = function (id, up) {
    var f = F(), s = f.ships.filter(function (x) { return x.id === id; })[0], u = byId(UPGRADES, up);
    if (!s || !u) return { ok: false, msg: '배나 개조가 없다' };
    if (s.upgrades.indexOf(up) >= 0) return { ok: false, msg: '이미 달았다' };
    if (G.gold < u.cost) return { ok: false, msg: '값이 모자란다' };
    gold(-u.cost); s.upgrades.push(up); s.cargoCap = 40 + (u.cargo || 0) - Math.round(u.weight * .5);
    return { ok: true, msg: J(u.n,'을') + ' 달았다 · 무게 ' + u.weight + ' · ' + u.desc };
  };
  window.shipDock = function (id, port) {
    var f = F(), s = f.ships.filter(function (x) { return x.id === id; })[0], pt = byId(PORT, port || 'trade');
    if (!s) return { ok: false, msg: '배가 없다' };
    if (G.gold < pt.dock) return { ok: false, msg: '정박료가 모자란다' };
    gold(-pt.dock); s.docked = pt.id;
    return { ok: true, msg: pt.n + '에 배를 묶었다 · 정박료 ' + pt.dock + '금화' };
  };
  window.shipInsure = function (id, port) {
    var f = F(), s = f.ships.filter(function (x) { return x.id === id; })[0], pt = byId(PORT, port || 'trade');
    if (!s) return { ok: false, msg: '배가 없다' };
    var fee = Math.round(300 * pt.insurance * 10);
    if (G.gold < fee) return { ok: false, msg: '보험료가 모자란다' };
    gold(-fee); s.insured = 1;
    return { ok: true, msg: '배에 보험을 들었다 · 보험료 ' + fee + '금화' };
  };
  window.shipLoan = function (amount) {
    var f = F(), a = amount || 100;
    if ((f.portCredit['trade'] || 40) < 40) return { ok: false, msg: '신용이 낮아 배 대부를 거절당했다' };
    gold(a); f.loan = (f.loan || 0) + Math.round(a * 1.3);
    return { ok: true, msg: a + '금화를 배 대부로 빌렸다 · 갚을 돈 ' + f.loan };
  };
  window.shipName = function (id, name) {
    var f = F(), s = f.ships.filter(function (x) { return x.id === id; })[0]; if (!s) return { ok: false, msg: '배가 없다' };
    s.name = name; return { ok: true, msg: '배 이름을 ' + name + '(으)로 고쳤다' };
  };

  /* ── 선원 ─────────────────────────────────── */
  window.crewHire = function (role, port) {
    var f = F(), r = byId(ROLES, role);
    if (!r) return { ok: false, msg: '그런 직책은 없다' };
    if (G.gold < r.pay * 3) return { ok: false, msg: '선불 월급이 모자란다' };
    gold(-r.pay * 3);
    var c = { id: 'c' + f.crew.length, name: pick(NAMES), role: role, n: r.n, pay: r.pay, skill: 2 + rnd(7), mood: 40 + rnd(40), health: 70 + rnd(30), sick: 0, escaped: 0, fights: 0, unpaid: 0 };
    f.crew.push(c);
    return { ok: true, msg: J(c.name,'을') + ' ' + J(r.n, '으로') + ' 들였다 · 솜씨 ' + c.skill + ' · 월급 ' + c.pay };
  };
  window.crewPay = function () {
    var f = F(), total = f.crew.reduce(function (a, c) { return a + c.pay; }, 0);
    if (!total) return { ok: false, msg: '선원이 없다' };
    if (G.gold < total) { f.crew.forEach(function (c) { c.unpaid++; }); return { ok: false, msg: '월급 ' + total + '금화가 모자라 밀렸다 · 불만이 쌓인다' }; }
    gold(-total); f.crew.forEach(function (c) { c.unpaid = 0; c.mood = clamp(c.mood + 5, 0, 100); });
    return { ok: true, msg: '선원 월급 ' + total + '금화를 주었다' };
  };
  window.crewTrain = function (id) {
    var f = F(), c = f.crew.filter(function (x) { return x.id === id; })[0]; if (!c) return { ok: false, msg: '선원이 없다' };
    if (G.gold < 20) return { ok: false, msg: '훈련비가 모자란다' };
    gold(-20); c.skill = clamp(c.skill + 1, 1, 10);
    return { ok: true, msg: c.name + '을(를) 훈련했다 · 솜씨 ' + c.skill };
  };
  window.crewQuarrel = function (a, b) {
    var f = F(), ca = f.crew.filter(function (x) { return x.id === a; })[0], cb = f.crew.filter(function (x) { return x.id === b; })[0];
    if (!ca || !cb || ca === cb) return { ok: false, msg: '두 사람이 필요하다' };
    ca.mood = clamp(ca.mood - 10, 0, 100); cb.mood = clamp(cb.mood - 8, 0, 100);
    return { ok: true, msg: ca.name + '와 ' + cb.name + '이(가) 다퉜다 · 기분이 나빠졌다' };
  };

  /* ── 함대 ─────────────────────────────────── */
  window.fleetAdd = function (id) {
    var f = F(), s = f.ships.filter(function (x) { return x.id === id; })[0]; if (!s) return { ok: false, msg: '배가 없다' };
    if (f.fleet.ships.indexOf(id) >= 0) return { ok: false, msg: '이미 함대에 있다' };
    f.fleet.ships.push(id);
    return { ok: true, msg: J(s.name,'을') + ' 함대에 넣었다 · 함대 ' + f.fleet.ships.length + '척' };
  };
  window.fleetRemove = function (id) {
    var f = F(); f.fleet.ships = f.fleet.ships.filter(function (x) { return x !== id; });
    return { ok: true, msg: '함대에서 뺐다' };
  };
  window.fleetSet = function (role, formation, signal) {
    var f = F();
    if (role) f.fleet.role = role; if (formation) f.fleet.formation = formation; if (signal) f.fleet.signal = signal;
    return { ok: true, msg: '함대 · ' + f.fleet.role + ' · ' + f.fleet.formation + ' · 신호 ' + f.fleet.signal };
  };
  window.fleetPower = function () {
    var f = F(), power = 0, up = 0;
    f.fleet.ships.forEach(function (id) {
      var s = f.ships.filter(function (x) { return x.id === id; })[0]; if (!s) return;
      power += 10 + s.upgrades.length * 2;
      s.upgrades.forEach(function (u) { var x = byId(UPGRADES, u); if (x && x.battle) up += x.battle; });
    });
    var crew = f.crew.filter(function (c) { return !c.sick && !c.escaped; });
    return power + up + Math.round(crew.reduce(function (a, c) { return a + c.skill; }, 0) / 2);
  };
  window.fleetSail = function (kind) {
    var f = F();
    if (!f.fleet.ships.length) return { ok: false, msg: '함대에 배가 없다' };
    advance(6);
    var power = fleetPower(), enemy = kind === '약탈' ? 30 + rnd(40) : 10 + rnd(20);
    if (kind === '약탈') {
      if (chance(clamp(.4 + (power - enemy) * .02, .2, .85))) { var got = 40 + rnd(80); gold(got); return { ok: true, msg: '약탈에 성공해 ' + got + '금화를 얻었다 · 함대 힘 ' + power }; }
      f.windfall = (f.windfall || 0); return { ok: false, msg: '약탈에 실패했다 · 배 한 척이 다쳤다 · 함대 힘 ' + power };
    }
    if (kind === '통상') { var profit = Math.round(power * .8 + rnd(20)); gold(profit); return { ok: true, msg: '통상으로 ' + profit + '금화를 벌었다 · 함대 힘 ' + power }; }
    return { ok: true, msg: '탐험을 마쳤다 · 함대 힘 ' + power + ' · 새 길을 찾았다' };
  };
  window.fleetBattle = function () {
    var f = F(), power = fleetPower(), enemy = 25 + rnd(40);
    if (power >= enemy) return { ok: true, msg: '함대가 이겼다 · 적 배 한 척을 나포했다 · 힘 ' + power + ' 대 ' + enemy, win: 1 };
    if (f.fleet.ships.length > 1 && chance(.4)) return { ok: true, msg: '한 척이 당했지만 다른 척이 구하러 와 물러섰다 · 힘 ' + power + ' 대 ' + enemy, rescue: 1 };
    return { ok: false, msg: '함대가 졌다 · 배 한 척이 크게 다쳤다', win: 0 };
  };
  window.fleetDay = function () {
    var f = F(); if (f.day === G.day) return [];
    f.day = G.day;
    var lines = [];
    f.ships.forEach(function (s) {
      PARTS.forEach(function (p) { s.parts[p.id] = clamp(s.parts[p.id] - (p.id === 'hull' ? .8 : .6), 0, 100); });
      if (s.parts.rudder < 30 && chance(.2)) lines.push(s.name + '의 키가 뻑뻑하다');
      if (s.parts.sail < 30 && chance(.2)) lines.push(s.name + '의 돛이 찢어졌다');
      if (s.parts.hull < 30 && chance(.2)) lines.push(s.name + '에 물이 샌다');
    });
    f.crew.forEach(function (c) {
      if (c.unpaid >= 2) {
        c.skill = Math.max(1, c.skill - 1);
        if (chance(.15 + c.unpaid * .05)) { c.escaped = 1; lines.push(c.name + '이(가) 배를 버리고 달아났다'); }
        if (chance(.08)) { f.mutiny = 1; lines.push('선원들이 폭동을 일으켰다 · 월급을 밀린 탓이다'); }
      }
      c.mood = clamp(c.mood - (c.unpaid ? 3 : 0), 0, 100);
    });
    f.crew = f.crew.filter(function (c) { return !c.escaped; });
    f.log = f.log.concat(lines.map(function (l) { return { day: G.day, text: l }; })).slice(-30);
    return lines;
  };
  window.fleetFacts = function () {
    var f = F();
    return { ships: f.ships.length, crew: f.crew.length, fleet: f.fleet.ships.length, power: fleetPower(), loan: f.loan || 0, mutiny: f.mutiny || 0, shipsList: f.ships.map(function (s) { return { name: s.name, parts: s.parts, upgrades: s.upgrades, docked: s.docked }; }), log: f.log.slice(-6) };
  };

  function head(t) { return '<div class="pad"><div class="sechead"><span>' + t + '</span></div>'; }
  VIEWS.fleet = function (sc) {
    var f = F(), Fx = fleetFacts();
    sc.innerHTML = head('배와 함대') +
      '<div class="small">선체·돛·키·닻·갑판이 따로 닳는다. 수리를 미루면 항해 중에 터지고, 월급을 밀면 선원이 달아난다.</div>' +
      '<div class="card"><h3>내 배</h3><button class="btn wide mt6" onclick="A(\'shipBuyNow\')">배를 산다 (300)</button>' +
      f.ships.map(function (s) {
        return '<div class="card mt10"><div class="row between"><h3>' + s.name + '</h3><span class="pill">' + (s.docked ? '정박 ' + (byId(PORT, s.docked) || {}).n : '떠 있음') + '</span></div>' +
          PARTS.map(function (p) { return '<div class="row between mt6"><span>' + p.n + ' ' + Math.round(s.parts[p.id]) + '%</span><button class="btn sm" onclick="A(\'shipRepairNow\',\'' + s.id + '\',\'' + p.id + '\')">수리</button></div>'; }).join('') +
          '<div class="small mt6">개조 · ' + (s.upgrades.map(function (u) { return (byId(UPGRADES, u) || {}).n; }).join(' · ') || '없음') + ' · 짐 ' + s.cargoCap + '</div>' +
          '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'shipDockNow\',\'' + s.id + '\')">정박한다</button><button class="btn sm" onclick="A(\'shipInsureNow\',\'' + s.id + '\')">보험에 든다</button></div>' +
          '<div class="grid3 mt6">' + UPGRADES.slice(0, 6).map(function (u) { return '<button class="btn sm" onclick="A(\'shipUpgradeNow\',\'' + s.id + '\',\'' + u.id + '\')">' + u.n + '<br><span class="small">' + u.cost + ' · 무게 ' + u.weight + '</span></button>'; }).join('') + '</div></div>';
      }).join('') + '</div>' +
      '<div class="card"><h3>선원</h3><div class="grid3 mt6">' + ROLES.map(function (r) { return '<button class="btn sm" onclick="A(\'crewHireNow\',\'' + r.id + '\')">' + r.n + '<br><span class="small">월급 ' + r.pay + '</span></button>'; }).join('') + '</div>' +
      '<button class="btn wide mt6" onclick="A(\'crewPayNow\')">월급을 준다</button>' +
      f.crew.map(function (c) { return '<div class="row between mt6"><span>' + c.name + ' · ' + c.n + '<br><span class="small">솜씨 ' + c.skill + ' · 기분 ' + c.mood + (c.unpaid ? ' · 월급 ' + c.unpaid + '달 밀림' : '') + '</span></span><button class="btn sm" onclick="A(\'crewTrainNow\',\'' + c.id + '\')">훈련</button></div>'; }).join('') + '</div>' +
      '<div class="card"><h3>함대</h3><div class="small">함대 ' + Fx.fleet + '척 · 힘 ' + Fx.power + ' · ' + f.fleet.role + ' · ' + f.fleet.formation + ' · 신호 ' + f.fleet.signal + '</div>' +
      f.ships.map(function (s) { return '<button class="btn wide mt6" onclick="A(\'fleetAddNow\',\'' + s.id + '\')">' + s.name + '을 함대에 넣는다</button>'; }).join('') +
      '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'fleetRoleNow\',\'호위\')">호위</button><button class="btn sm" onclick="A(\'fleetRoleNow\',\'통상\')">통상</button><button class="btn sm" onclick="A(\'fleetRoleNow\',\'약탈\')">약탈</button><button class="btn sm" onclick="A(\'fleetRoleNow\',\'탐험\')">탐험</button></div>' +
      '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'fleetSailNow\',\'통상\')">함대로 나간다</button><button class="btn sm" onclick="A(\'fleetBattleNow\')">함대 전투</button></div></div>' +
      '<div class="card"><h3>항구</h3><div class="grid2 mt6">' + PORT.map(function (p) { return '<div class="small mb6">' + p.n + ' · 수리 ' + Math.round(p.repair * 100) + '% · 정박 ' + p.dock + ' · 보험 ' + Math.round(p.insurance * 100) + '%</div>'; }).join('') + '</div>' +
      '<button class="btn wide mt6" onclick="A(\'shipLoanNow\')">배 대부 100</button><div class="small mt6">빚 ' + Fx.loan + '금화 · 폭동 ' + Fx.mutiny + '번</div></div>' +
      (Fx.log.length ? '<div class="card"><h3>기록</h3>' + Fx.log.slice().reverse().map(function (l) { return '<div class="small mb6">' + l.day + '일째 · ' + l.text + '</div>'; }).join('') + '</div>' : '') +
      '<button class="btn ghost wide mt10" onclick="go(\'village\')">돌아간다</button>';
  };
  ACT.shipBuyNow = function () { var r = shipBuy(); toast(r.msg); render(); };
  ACT.shipRepairNow = function (id, p) { var r = shipRepair(id, p); toast(r.msg); render(); };
  ACT.shipUpgradeNow = function (id, u) { var r = shipUpgrade(id, u); toast(r.msg); render(); };
  ACT.shipDockNow = function (id) { var r = shipDock(id); toast(r.msg); render(); };
  ACT.shipInsureNow = function (id) { var r = shipInsure(id); toast(r.msg); render(); };
  ACT.crewHireNow = function (r) { var x = crewHire(r); toast(x.msg); render(); };
  ACT.crewPayNow = function () { var r = crewPay(); toast(r.msg); render(); };
  ACT.crewTrainNow = function (id) { var r = crewTrain(id); toast(r.msg); render(); };
  ACT.fleetAddNow = function (id) { var r = fleetAdd(id); toast(r.msg); render(); };
  ACT.fleetRoleNow = function (r) { var x = fleetSet(r); toast(x.msg); render(); };
  ACT.fleetSailNow = function (k) { var r = fleetSail(k); toast(r.msg); render(); };
  ACT.fleetBattleNow = function () { var r = fleetBattle(); toast(r.msg); render(); };
  ACT.shipLoanNow = function () { var r = shipLoan(100); toast(r.msg); render(); };
})();
