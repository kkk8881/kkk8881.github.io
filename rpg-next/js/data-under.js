/* ── 어두운 거리: 도박 · 유곽 · 밀수 · 빚 · 검은 시장 ─────────
   악덕 영주 밑에서 영주·경비대장·세리가 몫을 받고 눈감아 준다.
   선한 영주 밑에서는 같은 일이 곧바로 들킨다. 노골적인 묘사 없이
   사람·돈·소문·결과로만 그린다. 이 세계에 아이는 나오지 않는다. */
(function () {
  var GOODS = [
    { id: 'herb', n: '몰래 들인 약초', price: 18, risk: 1 },
    { id: 'poppy', n: '잠을 재우는 가루', price: 45, risk: 3 },
    { id: 'salt', n: '세관을 피한 소금', price: 12, risk: 1 },
    { id: 'silk', n: '값을 속인 비단', price: 60, risk: 2 },
    { id: 'pass', n: '위조한 통행증', price: 80, risk: 4 },
    { id: 'blade', n: '출처를 감춘 칼', price: 70, risk: 3 },
    { id: 'relic', n: '훔친 성물', price: 150, risk: 5 }
  ];
  var PEOPLE = [
    { id: 'u1', name: '가온', why: '빚 때문에 들어왔다', debt: 180, dream: '실을 잣는 일을 하고 싶다', run: 0 },
    { id: 'u2', name: '노을', why: '고향에서 쫓겨났다', debt: 120, dream: '작은 가게를 열고 싶다', run: 1 },
    { id: 'u3', name: '한별', why: '남편의 빚을 대신 졌다', debt: 240, dream: '아이를 찾고 있다', run: 0 },
    { id: 'u4', name: '새봄', why: '전쟁에서 혼자 살아남았다', debt: 90, dream: '멀리 가고 싶다', run: 1 },
    { id: 'u5', name: '돌샘', why: '노래를 부르다 팔려 왔다', debt: 150, dream: '무대에 서고 싶다', run: 0 },
    { id: 'u6', name: '물결', why: '빚쟁이에게 끌려왔다', debt: 210, dream: '배를 타고 돌아가고 싶다', run: 1 }
  ];
  var TARGETS = ['영주', '경비대장', '세리', '대상인', '귀족', '사제'];
  function J(n, k) { return window.josa ? josa(n, k) : n; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function chance(p) { return Math.random() < p; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  window.underInit = function (cityId) {
    if (!G.under) G.under = { cities: {}, log: [], freed: 0, killed: 0, forged: 0, debts: 0 };
    if (!G.under.cities) G.under.cities = {};
    var id = cityId || (G.dev && Object.keys(G.dev.cities)[0]) || 'c0';
    if (!G.under.cities[id]) {
      var d = window.devCity ? devCity(id) : null;
      var lordM = d ? d.lord.moral : 4, capM = d ? d.captain.moral : 4, taxG = d ? d.taxman.greed : 5;
      var corrupt = Math.round(((10 - lordM) * .4 + (10 - capM) * .3 + taxG * .3));
      G.under.cities[id] = {
        id: id, name: d ? d.name : '어두운 거리', lordMoral: lordM, captainMoral: capM, taxmanGreed: taxG,
        corrupt: corrupt, heat: 0, take: 0, bets: 0, losses: 0, debt: 0, freed: 0, log: [], people: [], hired: 0
      };
      var u = G.under.cities[id];
      PEOPLE.forEach(function (p) { u.people.push({ id: p.id, name: p.name, why: p.why, debt: p.debt, dream: p.dream, run: p.run, freed: 0 }); });
    }
    return G.under.cities[id];
  };
  window.underCityName = function (id) { var u = underInit(id); return u.name; };
  window.underGoods = function () { return GOODS; };
  window.underPeople = function (id) { return underInit(id).people; };

  /* 영주·경비대장·세리가 몫을 나눠 갖는다 */
  function splitTake(u, amount) {
    if (u.corrupt <= 3) return 0;
    var take = Math.round(amount * (u.corrupt / 10) * .6);
    u.take += take;
    if (chance(.3)) u.log.push({ day: G.day, text: '영주와 경비대장이 몫 ' + take + '을(를) 나눠 가졌다' });
    return take;
  }
  window.underHeat = function (id) { return underInit(id).heat; };
  window.underBribe = function (id) {
    var u = underInit(id);
    var cost = 30 + u.heat * 12;
    if (G.gold < cost) return { ok: false, msg: '금화가 모자란다 · ' + cost + ' 필요' };
    gold(-cost); u.heat = Math.max(0, u.heat - 3); u.take += Math.round(cost * .5);
    return { ok: true, msg: '경비대장에게 ' + cost + '금화를 건넸다 · 열기가 ' + u.heat + '로 내려갔다' };
  };
  function addHeat(u, n) {
    var d = u.corrupt > 6 ? Math.max(0, n - 1) : n;
    u.heat = clamp(u.heat + d, 0, 12);
    if (u.heat >= 8 && chance(.5)) {
      var fine = 40 + u.heat * 10;
      if (G.gold >= fine) { gold(-fine); u.log.push({ day: G.day, text: '경비대가 들이닥쳐 벌금 ' + fine + '을(를) 걷어 갔다' }); }
      else { u.log.push({ day: G.day, text: '경비대가 들이닥쳤다 · 몸을 피했다' }); }
      u.heat = 3;
      return '경비대가 들이닥쳤다' + (G.gold >= 0 ? ' · 벌금을 냈다' : '');
    }
    return '';
  }

  /* ── 도박 ─────────────────────────────────── */
  window.underBet = function (amount, id) {
    var u = underInit(id);
    amount = Math.max(5, Math.round(amount || 10));
    if (G.gold < amount) return { ok: false, msg: '판돈이 모자란다' };
    u.bets++;
    gold(-amount);
    var winChance = .42;
    if (u.corrupt > 5) winChance = .34;                 // 집이 손을 봤다
    if (window.npcAff && G.live) winChance += .05;
    var win = Math.random() < winChance;
    if (win) {
      var purse = Math.round(amount * (1.6 + rnd(6) / 10));
      gold(purse); u.take += splitTake(u, purse);
      var h = addHeat(u, 0);
      return { ok: true, msg: '이겼다 · ' + purse + '금화를 챙겼다' + (h ? ' · ' + h : ''), win: 1, purse: purse };
    }
    u.losses++;
    if (amount > 30 && chance(.5)) { u.debt += Math.round(amount * .8); G.under.debts++; }
    var h2 = addHeat(u, 1);
    return { ok: false, msg: '졌다 · 판돈을 잃었다' + (u.debt ? ' · 빚이 ' + u.debt + '금화 남았다' : '') + (h2 ? ' · ' + h2 : ''), win: 0, debt: u.debt };
  };
  window.underRigBet = function (amount, id) {
    var u = underInit(id);
    amount = Math.max(5, Math.round(amount || 10));
    var bribe = 20 + u.corrupt * 4;
    if (G.gold < amount + bribe) return { ok: false, msg: '금화가 모자란다' };
    gold(-amount - bribe); u.take += Math.round(bribe * .7); u.bets++;
    if (chance(.25 + u.corrupt * .04)) return { ok: false, msg: '손을 봤지만 들켰다 · 판돈을 잃었다', win: 0 };
    var purse = Math.round(amount * 2.2);
    gold(purse); u.take += splitTake(u, purse);
    return { ok: true, msg: '손을 봐서 이겼다 · ' + purse + '금화 · 경비대장 몫도 챙겼다', win: 1, purse: purse };
  };
  window.underPayDebt = function (id) {
    var u = underInit(id);
    if (!u.debt) return { ok: false, msg: '빚이 없다' };
    if (G.gold < u.debt) return { ok: false, msg: '금화가 모자란다 · ' + u.debt + ' 필요' };
    gold(-u.debt); u.debt = 0;
    return { ok: true, msg: '도박 빚을 갚았다' };
  };
  window.underCollectDebt = function (id) {
    var u = underInit(id);
    if (u.debt <= 0) return { ok: false, msg: '받을 빚이 없다' };
    var got = Math.min(u.debt, 20 + rnd(30));
    u.debt -= got; gold(got); u.heat = clamp(u.heat + 1, 0, 12);
    return { ok: true, msg: '빚 ' + got + '금화를 받아냈다 · 빚 독촉은 원한을 남긴다' };
  };

  /* ── 유곽: 사람과 사연 ─────────────────────── */
  window.underBrothel = function (id) {
    var u = underInit(id);
    var p = u.people.filter(function (x) { return !x.freed; });
    if (!p.length) return { ok: true, msg: '이제 남은 사람이 없다', people: [] };
    var one = pick(p);
    if (chance(.35)) {
      one.debt += 10;
      u.log.push({ day: G.day, text: one.name + '의 빚이 늘었다' });
    }
    return { ok: true, msg: one.name + ' · ' + one.why + ' · 빚 ' + one.debt + '금화 · 바람 ' + one.dream, person: one, people: p };
  };
  window.underFreePerson = function (personId, id) {
    var u = underInit(id), p = null;
    u.people.forEach(function (x) { if (x.id === personId) p = x; });
    if (!p || p.freed) return { ok: false, msg: '그런 사람이 없다' };
    var cost = p.debt + 40;
    if (G.gold < cost) return { ok: false, msg: '금화가 모자란다 · ' + cost + ' 필요' };
    gold(-cost); p.freed = 1; u.freed++; G.under.freed++;
    u.take += splitTake(u, cost);
    u.log.push({ day: G.day, text: oneName(p) + '을(를) 빚에서 풀어 주었다' });
    if (G.town && G.town.found) { G.town.pop += 1; }
    return { ok: true, msg: p.name + '을(를) 빚에서 풀어 주었다 · ' + p.dream + ' · 마을로 갈 수 있다' };
  };
  function oneName(p) { return p.name; }
  window.underRunaway = function (personId, id) {
    var u = underInit(id), p = null;
    u.people.forEach(function (x) { if (x.id === personId) p = x; });
    if (!p || p.freed) return { ok: false, msg: '그런 사람이 없다' };
    if (chance(.5 + (p.run ? .2 : 0))) {
      p.freed = 1; u.freed++; G.under.freed++;
      u.log.push({ day: G.day, text: p.name + '이(가) 밤에 사라졌다' });
      return { ok: true, msg: p.name + '이(가) 도망치는 것을 도왔다 · 뒤에서 쫓는 소리가 났다' };
    }
    u.heat = clamp(u.heat + 2, 0, 12);
    u.log.push({ day: G.day, text: p.name + '의 도망을 돕다가 들켰다' });
    return { ok: false, msg: '도망을 돕다가 들켰다 · 경비대가 쫓는다' };
  };

  /* ── 밀수와 검은 시장 ──────────────────────── */
  window.underSmuggleBuy = function (goodId, id) {
    var u = underInit(id), g = null;
    GOODS.forEach(function (x) { if (x.id === goodId) g = x; });
    if (!g) return { ok: false, msg: '그런 물건이 없다' };
    var price = Math.max(5, Math.round(g.price * (1 + (u.corrupt < 4 ? .3 : 0))));
    if (G.gold < price) return { ok: false, msg: '금화가 모자란다' };
    gold(-price);
    if (!G.under.bag) G.under.bag = {};
    G.under.bag[goodId] = (G.under.bag[goodId] || 0) + 1;
    u.take += splitTake(u, price);
    var h = addHeat(u, g.risk);
    return { ok: true, msg: g.n + '을(를) ' + price + '금화에 샀다' + (h ? ' · ' + h : ''), heat: u.heat };
  };
  window.underSmuggleSell = function (goodId, id) {
    var u = underInit(id), g = null;
    GOODS.forEach(function (x) { if (x.id === goodId) g = x; });
    if (!g || !G.under.bag || !G.under.bag[goodId]) return { ok: false, msg: '가진 것이 없다' };
    G.under.bag[goodId]--;
    var price = Math.round(g.price * (1.8 + rnd(6) / 10));
    gold(price); u.take += splitTake(u, price);
    return { ok: true, msg: g.n + '을(를) ' + price + '금화에 넘겼다' };
  };
  window.underBlackMarket = function (id) {
    var u = underInit(id);
    var wares = ['potion', 'poppy', 'pass', 'blade', 'relic'];
    return wares.filter(function (w) { return ITEMS[w] || w === 'poppy' || w === 'pass'; }).map(function (w) {
      var it = ITEMS[w];
      return { id: w, name: it ? it.name : (w === 'poppy' ? '잠을 재우는 가루' : '위조한 통행증'), price: Math.round((it ? it.price : 50) * 1.6) };
    });
  };
  window.underBuyBlack = function (itemId, id) {
    var u = underInit(id), list = underBlackMarket(id), w = null;
    list.forEach(function (x) { if (x.id === itemId) w = x; });
    if (!w) return { ok: false, msg: '그런 물건이 없다' };
    if (G.gold < w.price) return { ok: false, msg: '금화가 모자란다' };
    gold(-w.price);
    if (ITEMS[itemId]) addItem(itemId, 1);
    else { if (!G.under.bag) G.under.bag = {}; G.under.bag[itemId] = (G.under.bag[itemId] || 0) + 1; }
    u.take += splitTake(u, w.price);
    var h = addHeat(u, 2);
    return { ok: true, msg: w.name + '을(를) 샀다' + (h ? ' · ' + h : '') };
  };

  /* ── 보호비 ───────────────────────────────── */
  window.underProtect = function (pay, id) {
    var u = underInit(id);
    var due = 20 + u.corrupt * 4;
    if (pay) {
      if (G.gold < due) return { ok: false, msg: '금화가 모자란다 · ' + due + ' 필요' };
      gold(-due); u.take += Math.round(due * .8); u.log.push({ day: G.day, text: '보호비 ' + due + '을(를) 냈다' });
      return { ok: true, msg: '보호비 ' + due + '금화를 냈다 · 당분간 조용하다' };
    }
    u.heat = clamp(u.heat + 2, 0, 12);
    var dmg = 6 + rnd(10);
    G.hp = Math.max(1, G.hp - dmg);
    u.log.push({ day: G.day, text: '보호비를 거절해 골목에서 얻어맞았다' });
    return { ok: false, msg: '보호비를 거절했다 · 골목에서 얻어맞아 체력이 ' + dmg + ' 줄었다' };
  };

  /* ── 살인 청부 ─────────────────────────────── */
  window.underAssassin = function (accept, id) {
    var u = underInit(id);
    var target = pick(TARGETS), cost = 150 + rnd(250);
    if (!accept) return { ok: true, msg: '청부를 거절했다 · ' + target + ' 이야기가 소문으로 남았다' };
    if (G.gold < cost) return { ok: false, msg: '금화가 모자란다 · ' + cost + ' 필요' };
    gold(-cost); u.take += splitTake(u, cost);
    if (chance(.35 + u.corrupt * .03)) {
      u.hired++; G.under.killed++;
      u.heat = clamp(u.heat + 3, 0, 12);
      if (G.dev && G.dev.cities[id]) { G.dev.cities[id].order = clamp(G.dev.cities[id].order - 8, 0, 100); }
      u.log.push({ day: G.day, text: '청부가 이루어졌다 · ' + target + '이(가) 사라졌다' });
      return { ok: true, msg: '청부가 이루어졌다 · ' + target + '이(가) 사라졌다 · 소문이 무섭게 돈다', done: 1 };
    }
    u.heat = clamp(u.heat + 2, 0, 12);
    u.log.push({ day: G.day, text: '청부가 실패하고 칼잡이가 붙들렸다' });
    return { ok: false, msg: '청부가 실패했다 · 칼잡이가 붙들려 내 이름이 나올 수 있다', done: 0 };
  };

  /* ── 위조 ─────────────────────────────────── */
  window.underForge = function (kind, id) {
    var u = underInit(id);
    var cost = kind === 'permit' ? 220 : 90;
    if (G.gold < cost) return { ok: false, msg: '금화가 모자란다 · ' + cost + ' 필요' };
    gold(-cost); u.take += splitTake(u, cost);
    var h = addHeat(u, 3);
    if (chance(.35)) {
      G.under.forged++;
      if (kind === 'permit') {
        if (!G.town) townInit();
        G.town.permit = 1;
        G.town.recognized.status = G.town.recognized.status === '없음' ? '위조 허가지' : G.town.recognized.status;
        G.town.hist.push({ day: G.day, text: '위조한 개척 허가증을 내밀었다' });
      }
      u.log.push({ day: G.day, text: kind === 'permit' ? '개척 허가증을 위조했다' : '통행증을 위조했다' });
      return { ok: true, msg: '위조에 성공했다' + (kind === 'permit' ? ' · 허가증을 내밀 수 있다 (들키면 큰일 난다)' : '') + (h ? ' · ' + h : '') };
    }
    u.log.push({ day: G.day, text: '위조가 들켜 서기가 붙들렸다' });
    return { ok: false, msg: '위조가 들켰다 · 서기가 붙들리고 열기가 올랐다' + (h ? ' · ' + h : '') };
  };

  /* ── 고발 ─────────────────────────────────── */
  window.underExpose = function (id) {
    var u = underInit(id);
    if (u.corrupt >= 7) {
      u.heat = clamp(u.heat + 2, 0, 12);
      u.log.push({ day: G.day, text: '고발장이 영주 책상에서 사라졌다' });
      return { ok: false, msg: '고발장이 사라졌다 · 영주가 몫을 받고 있다' };
    }
    u.heat = Math.max(0, u.heat - 2);
    u.crack = 1; u.corrupt = Math.max(0, u.corrupt - 2);
    u.log.push({ day: G.day, text: '고발로 경비대가 거리를 쓸었다' });
    return { ok: true, msg: '고발이 받아들여져 거리가 조금 밝아졌다 · 영주가 몫을 덜 받는다' };
  };

  window.underDay = function () {
    if (!G.under) return [];
    var lines = [];
    for (var id in G.under.cities) {
      var u = G.under.cities[id];
      u.heat = Math.max(0, u.heat - (u.corrupt > 5 ? 1 : 0));
      if (u.heat >= 9 && chance(.3)) {
        u.crack = 1; u.heat = 4;
        u.log.push({ day: G.day, text: '경비대가 거리를 쓸었다 · 문이 몇 개 닫혔다' });
      }
      if (chance(.2)) u.log.push({ day: G.day, text: pick(['누가 밤에 돈을 들고 골목으로 들어갔다', '웃음소리와 주사위 소리가 새어 나왔다', '한 사람이 빚 때문에 짐을 쌌다']) });
      u.log = u.log.slice(-20);
      u.people.forEach(function (p) { if (!p.freed && chance(.03)) p.debt += 5; });
    }
    return lines;
  };
  window.underFacts = function () {
    var ids = Object.keys((G.under && G.under.cities) || {});
    var heat = 0, take = 0, freed = 0;
    ids.forEach(function (id) { var u = G.under.cities[id]; heat += u.heat; take += u.take; freed += u.freed; });
    return { cities: ids.length, heat: heat, take: take, freed: freed, killed: (G.under && G.under.killed) || 0, forged: (G.under && G.under.forged) || 0 };
  };

  /* ── 화면 ─────────────────────────────────── */
  function head(t) { return '<div class="pad"><div class="sechead"><span>' + t + '</span></div>'; }
  VIEWS.under = function (sc) {
    var ids = Object.keys((G.dev && G.dev.cities) || {});
    if (!ids.length && window.devDay) devDay();
    ids = Object.keys((G.dev && G.dev.cities) || {});
    var cid = UI.underCity || ids[0] || 'c0';
    var u = underInit(cid);
    var good = u.lordMoral >= 7 && u.captainMoral >= 7;
    var people = u.people.filter(function (p) { return !p.freed; });
    sc.innerHTML = head('어두운 거리 · ' + u.name) +
      '<div class="small">영주의 도덕 ' + u.lordMoral + ' · 경비대장 ' + u.captainMoral + ' · 세리 탐욕 ' + u.taxmanGreed + ' · 부패 ' + u.corrupt + '/10</div>' +
      '<div class="card"><div class="row between"><h3>' + u.name + '</h3><span class="pill ' + (good ? '' : 'hot') + '">' + (good ? '선한 영주 · 거리가 밝다' : '몫을 받고 눈감아 준다') + '</span></div>' +
      '<div class="small">열기 ' + u.heat + '/12 · 영주와 관리가 가져간 몫 ' + u.take + '금화 · 도박 ' + u.bets + '판 · 빚 ' + u.debt + '금화</div>' +
      (good ? '<div class="okbox mt6">이 거리에서는 같은 일을 벌이면 곧바로 들킨다. 대신 사람이 다치지 않는다.</div>' : '<div class="warnbox mt6">영주·경비대장·세리가 몫을 나눠 갖고 눈감아 준다.</div>') + '</div>' +
      '<div class="card"><h3>도박</h3><div class="small">판돈을 걸면 집이 손을 볼 수 있다. 이기면 크지만 빚이 남는다.</div>' +
      '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'underBetNow\',10)">10금화</button><button class="btn sm" onclick="A(\'underBetNow\',50)">50금화</button><button class="btn sm" onclick="A(\'underBetNow\',150)">150금화</button></div>' +
      '<button class="btn wide mt6" onclick="A(\'underRigNow\',50)">손을 봐 달라고 한다 (50금화)</button>' +
      (u.debt ? '<button class="btn wide mt6" onclick="A(\'underPayDebtNow\')">빚 ' + u.debt + '을(를) 갚는다</button><button class="btn wide mt6" onclick="A(\'underCollectNow\')">빚을 받아낸다</button>' : '') + '</div>' +
      '<div class="card"><h3>유곽 · 사람과 사연</h3><div class="small">노골적인 묘사는 없다. 사람·빚·꿈·도망으로만 남는다.</div>' +
      (people.length ? people.slice(0, 5).map(function (p) {
        return '<div class="row between mt6"><span>' + p.name + '<br><span class="small">' + p.why + ' · 빚 ' + p.debt + ' · ' + p.dream + '</span></span>' +
          '<span><button class="btn sm" onclick="A(\'underFreeNow\',\'' + p.id + '\')">빚을 풀어 준다</button> <button class="btn sm" onclick="A(\'underRunNow\',\'' + p.id + '\')">도망을 돕는다</button></span></div>';
      }).join('') : '<div class="small">남은 사람이 없다</div>') + '</div>' +
      '<div class="card"><h3>밀수와 검은 시장</h3><div class="grid3 mt6">' + GOODS.slice(0, 5).map(function (g) {
        return '<button class="btn sm" onclick="A(\'underSmuggleNow\',\'' + g.id + '\')">' + g.n + '<br><span class="small">' + g.price + '금화 · 위험 ' + g.risk + '</span></button>';
      }).join('') + '</div>' +
      '<div class="grid2 mt6">' + underBlackMarket(cid).slice(0, 4).map(function (w) {
        return '<button class="btn sm" onclick="A(\'underBlackNow\',\'' + w.id + '\')">' + w.name + '<br><span class="small">' + w.price + '금화</span></button>';
      }).join('') + '</div>' +
      '<div class="small mt6">가진 밀수품 · ' + Object.keys(G.under.bag || {}).map(function (k) { return k + ' ' + G.under.bag[k]; }).join(' · ') || '없음' + '</div>' +
      '<button class="btn wide mt6" onclick="A(\'underSellNow\')">가진 밀수품을 넘긴다</button></div>' +
      '<div class="card"><h3>보호비와 청부</h3>' +
      '<div class="grid2 mt6"><button class="btn" onclick="A(\'underProtectNow\',1)">보호비를 낸다</button><button class="btn" onclick="A(\'underProtectNow\',0)">거절한다</button></div>' +
      '<div class="grid2 mt6"><button class="btn" onclick="A(\'underAssassinNow\',1)">살인을 청부한다</button><button class="btn" onclick="A(\'underAssassinNow\',0)">청부를 거절한다</button></div>' +
      '<div class="grid2 mt6"><button class="btn" onclick="A(\'underForgeNow\',\'permit\')">개척 허가증을 위조한다</button><button class="btn" onclick="A(\'underForgeNow\',\'pass\')">통행증을 위조한다</button></div></div>' +
      '<div class="card"><h3>열기와 고발</h3><div class="small">열기가 높으면 경비대가 들이닥친다. 부패한 곳에서는 고발장이 사라진다.</div>' +
      '<div class="grid2 mt6"><button class="btn" onclick="A(\'underBribeNow\')">경비대장에게 돈을 준다</button><button class="btn" onclick="A(\'underExposeNow\')">고발한다</button></div></div>' +
      '<div class="card"><h3>기록</h3>' + (u.log.length ? u.log.slice(-6).reverse().map(function (l) { return '<div class="small mb6">' + l.day + '일째 · ' + l.text + '</div>'; }).join('') : '<div class="small">아직 없다</div>') + '</div>' +
      '<button class="btn ghost wide mt10" onclick="go(\'village\')">돌아간다</button>';
  };
  ACT.underBetNow = function (a) { var u = underInit(UI.underCity); var r = underBet(a, UI.underCity); toast(r.msg); render(); };
  ACT.underRigNow = function (a) { var r = underRigBet(a, UI.underCity); toast(r.msg); render(); };
  ACT.underPayDebtNow = function () { var r = underPayDebt(UI.underCity); toast(r.msg); render(); };
  ACT.underCollectNow = function () { var r = underCollectDebt(UI.underCity); toast(r.msg); render(); };
  ACT.underFreeNow = function (pid) { var r = underFreePerson(pid, UI.underCity); toast(r.msg); render(); };
  ACT.underRunNow = function (pid) { var r = underRunaway(pid, UI.underCity); toast(r.msg); render(); };
  ACT.underSmuggleNow = function (g) { var r = underSmuggleBuy(g, UI.underCity); toast(r.msg); render(); };
  ACT.underSellNow = function () { var bag = G.under.bag || {}, k = Object.keys(bag)[0]; if (!k) { toast('넘길 것이 없다'); return; } var r = underSmuggleSell(k, UI.underCity); toast(r.msg); render(); };
  ACT.underBlackNow = function (w) { var r = underBuyBlack(w, UI.underCity); toast(r.msg); render(); };
  ACT.underProtectNow = function (p) { var r = underProtect(!!p, UI.underCity); toast(r.msg); render(); };
  ACT.underAssassinNow = function (a) { var r = underAssassin(!!a, UI.underCity); toast(r.msg); render(); };
  ACT.underForgeNow = function (k) { var r = underForge(k, UI.underCity); toast(r.msg); render(); };
  ACT.underBribeNow = function () { var r = underBribe(UI.underCity); toast(r.msg); render(); };
  ACT.underExposeNow = function () { var r = underExpose(UI.underCity); toast(r.msg); render(); };
})();
