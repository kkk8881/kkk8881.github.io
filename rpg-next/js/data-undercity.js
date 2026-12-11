/* ── 땅속 마을: 광산에 굴을 파서 세우는 곳 ─────────────────
   버팀목이 없으면 무너지고, 물길을 잘못 만나면 잠기고, 공기가
   답답하면 사람이 죽는다. 위에 세우면 드러나고, 아래에 세우면 숨는다. */
(function () {
  var RACES = [
    { id: 'dwarf', n: '드워프', attitude: '맹세하면 돕는다', trade: '쇠·보석' },
    { id: 'grollin', n: '그롤린', attitude: '먼저 값을 요구한다', trade: '버섯·독' },
    { id: 'deep', n: '심연의 것', attitude: '가까이 오면 공격한다', trade: '없음' }
  ];
  function J(n, k) { return window.josa ? josa(n, k) : n; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function chance(p) { return Math.random() < p; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function U() {
    if (!G.ucity) G.ucity = {
      start: 0, depth: 0, tunnels: 0, rooms: 0, supports: 0, vents: 1, drains: 0,
      air: 80, water: 0, heat: 20, light: 30, pop: 0, food: 20, stone: 20, ore: 0,
      day: 0, log: [], collapse: 0, flood: 0, sick: 0, race: '', trade: 0, surface: 0
    };
    if (!G.ucity.log) G.ucity.log = [];
    return G.ucity;
  }
  window.ucInit = U;
  window.ucStart = function () {
    var u = U(); if (u.start) return { ok: false, msg: '이미 땅속에 마을이 있다' };
    if (G.gold < 60) return { ok: false, msg: '곡괭이와 버팀목 값 60금화가 모자란다' };
    gold(-60); u.start = 1; u.depth = 1; u.tunnels = 1; u.pop = 3; u.stone = 30; u.ore = 5;
    u.race = pick(['dwarf', 'grollin']);
    u.log.push({ day: G.day, text: '광산에 첫 굴을 뚫었다' });
    return { ok: true, msg: '광산에 첫 굴을 뚫었다 · 버팀목과 통풍이 없으면 오래 못 버틴다' };
  };
  window.ucDig = function () {
    var u = U(); if (!u.start) return { ok: false, msg: '먼저 굴을 뚫어야 한다' };
    u.depth++; u.tunnels++;
    u.stone += 4 + rnd(6); u.ore += 1 + rnd(3);
    u.air = clamp(u.air - 4, 0, 100); u.water = clamp(u.water + (chance(.15) ? 10 : 1), 0, 100);
    var odd = (u.tunnels - u.supports * 3) / 10;
    if (chance(clamp(.08 + odd + u.depth / 200, .05, .7))) {
      u.collapse++; u.pop = Math.max(0, u.pop - 1); u.tunnels = Math.max(1, u.tunnels - 1);
      u.log.push({ day: G.day, text: '버팀목이 모자라 굴이 무너졌다' });
      return { ok: false, msg: '굴이 무너졌다 · 사람 하나를 잃었다 · 버팀목을 세워야 한다', collapse: 1 };
    }
    return { ok: true, msg: '굴을 뚫었다 · 깊이 ' + u.depth + ' · 돌 ' + u.stone + ' · 광석 ' + u.ore + ' · 공기 ' + u.air };
  };
  window.ucSupport = function () {
    var u = U(); if (G.gold < 8) return { ok: false, msg: '나무 값이 모자란다' };
    gold(-8); u.supports++; u.air = clamp(u.air + 2, 0, 100);
    return { ok: true, msg: '버팀목을 세웠다 · 무너짐이 줄어든다' };
  };
  window.ucRoom = function () {
    var u = U(); if (u.tunnels < u.rooms * 2 + 1) return { ok: false, msg: '먼저 굴을 더 뚫어야 한다' };
    if (G.gold < 20) return { ok: false, msg: '값이 모자란다' };
    gold(-20); u.rooms++; u.pop += 2; u.air = clamp(u.air - 2, 0, 100);
    return { ok: true, msg: '방을 넓혔다 · 사람 ' + u.pop };
  };
  window.ucVent = function () {
    var u = U(); if (G.gold < 15) return { ok: false, msg: '값이 모자란다' };
    gold(-15); u.vents++; u.air = clamp(u.air + 15, 0, 100);
    return { ok: true, msg: '통풍구를 뚫었다 · 공기 ' + u.air };
  };
  window.ucDrain = function () {
    var u = U(); if (G.gold < 12) return { ok: false, msg: '값이 모자란다' };
    gold(-12); u.drains++; u.water = clamp(u.water - 25, 0, 100);
    return { ok: true, msg: '물 빠질 길을 냈다 · 물 ' + u.water };
  };
  window.ucLight = function () {
    var u = U(); if (G.gold < 6) return { ok: false, msg: '기름 값이 모자란다' };
    gold(-6); u.light = clamp(u.light + 15, 0, 100);
    return { ok: true, msg: '횃불과 수정으로 빛을 밝혔다 · 빛 ' + u.light };
  };
  window.ucFarm = function (kind) {
    var u = U();
    var opts = ['버섯', '이끼', '지하어', '지열 온실'];
    if (opts.indexOf(kind) < 0) return { ok: false, msg: '그런 지하 농사는 없다' };
    if (u.light < 20 && kind !== '버섯') return { ok: false, msg: '빛이 모자라 자라지 않는다' };
    if (G.gold < 10) return { ok: false, msg: '값이 모자란다' };
    gold(-10); u.food += kind === '지열 온실' ? 12 : 6; u.light = clamp(u.light - 3, 0, 100);
    return { ok: true, msg: J(kind,'을') + ' 기른다 · 식량 ' + u.food };
  };
  window.ucRaceTalk = function () {
    var u = U(), r = byId(RACES, u.race); if (!u.start) return { ok: false, msg: '땅속이 아니다' };
    if (chance(.5)) return { ok: true, msg: r.n + '을(를) 만났다 · ' + r.attitude + ' · ' + r.trade + '을(를) 바꾼다' };
    return { ok: false, msg: r.n + '이(가) 창을 겨눴다 · 값을 내놓아야 한다' };
  };
  window.ucTrade = function () {
    var u = U(); if (u.ore < 5) return { ok: false, msg: '광석이 모자란다' };
    u.ore -= 5; u.food += 15; u.trade += 5;
    return { ok: true, msg: '위 마을과 광석 5를 식량 15와 바꿨다 · 수레가 오간다' };
  };
  window.ucDay = function () {
    var u = U(); if (!u.start) return [];
    if (u.day === G.day) return [];
    u.day = G.day;
    var lines = [];
    u.air = clamp(u.air - (u.pop * .3 - u.vents * 4), 0, 100);
    u.water = clamp(u.water + (chance(.1) ? 4 : 0) - u.drains * 1.5, 0, 100);
    u.heat = clamp(u.heat + u.depth * .2 - 2, 0, 100);
    u.light = clamp(u.light - 1, 0, 100);
    if (u.supports * 3 < u.tunnels) {
      if (chance(.25)) { u.collapse++; u.pop = Math.max(0, u.pop - 1); lines.push('버팀목이 모자라 굴이 무너졌다'); }
    }
    if (u.water > 60) { u.flood++; u.pop = Math.max(0, u.pop - 1); u.food = Math.max(0, u.food - 5); lines.push('물길이 터져 굴이 잠겼다'); }
    if (u.air < 20) { u.sick++; u.pop = Math.max(0, u.pop - 1); lines.push('공기가 답답해 사람이 쓰러졌다'); }
    if (u.light < 10) { u.food = Math.max(0, u.food - 2); }
    u.food = Math.max(0, u.food - u.pop * .3);
    if (u.food <= 0) { u.pop = Math.max(0, u.pop - 1); lines.push('식량이 모자라 사람이 줄었다'); }
    if (u.heat > 70) { u.pop = Math.max(0, u.pop - 1); lines.push('지열이 너무 뜨거워 견디지 못했다'); }
    if (u.pop > u.rooms * 4) { u.pop = Math.max(0, u.pop - 1); lines.push('방이 모자라 사람이 떠났다'); }
    if (u.start && u.air > 30 && u.food > 5) { u.surface = 1; }
    u.log = u.log.concat(lines.map(function (l) { return { day: G.day, text: l }; })).slice(-40);
    if (window.G && G.town && G.town.found) G.town.pop += 0;
    return lines;
  };
  window.ucFacts = function () {
    var u = U();
    return { start: u.start, depth: u.depth, tunnels: u.tunnels, rooms: u.rooms, supports: u.supports, air: u.air, water: u.water, heat: u.heat, light: u.light, pop: u.pop, food: u.food, stone: u.stone, ore: u.ore, collapse: u.collapse, flood: u.flood, sick: u.sick, race: u.race, trade: u.trade, log: u.log.slice(-6) };
  };
  window.ucRun = function (days) {
    var before = ucFacts();
    for (var i = 0; i < (days || 30); i++) { G.day++; if (window.newDay) newDay(); }
    return { days: days || 30, before: before, after: ucFacts() };
  };

  function head(t) { return '<div class="pad"><div class="sechead"><span>' + t + '</span></div>'; }
  VIEWS.ucity = function (sc) {
    var u = U(), F = ucFacts();
    if (!u.start) {
      sc.innerHTML = head('땅속 마을') +
        '<div class="small">광산에 굴을 뚫고 방을 넓혀 마을을 세운다. 위에 세우면 드러나고, 아래에 세우면 무너짐·물·공기와 산다.</div>' +
        '<div class="card"><h3>굴 뚫기</h3><div class="small">60금화가 든다.</div><button class="btn gold wide mt6" onclick="A(\'ucStartNow\')">첫 굴을 뚫는다</button></div>' +
        '<button class="btn ghost wide mt10" onclick="go(\'village\')">돌아간다</button>';
      return;
    }
    var r = byId(RACES, u.race);
    sc.innerHTML = head('땅속 마을 · 깊이 ' + F.depth) +
      '<div class="small">사람 ' + F.pop + ' · 방 ' + F.rooms + ' · 굴 ' + F.tunnels + ' · 버팀목 ' + F.supports + '</div>' +
      '<div class="card"><h3>땅속의 압박</h3>' +
      [['공기', F.air, 20], ['물', F.water, 60], ['지열', F.heat, 70], ['빛', F.light, 10], ['식량', F.food, 5]].map(function (x) {
        return '<div class="row between mt6"><span>' + x[0] + '</span><span class="pill ' + (x[0] === '물' || x[0] === '지열' ? (x[1] > x[2] ? 'hot' : '') : (x[1] < x[2] ? 'hot' : 'ok')) + '">' + Math.round(x[1]) + '</span></div>';
      }).join('') +
      '<div class="small mt6">무너짐 ' + F.collapse + ' · 침수 ' + F.flood + ' · 앓는 사람 ' + F.sick + '</div></div>' +
      '<div class="card"><h3>파고 세운다</h3><div class="grid3 mt6"><button class="btn sm" onclick="A(\'ucDigNow\')">굴을 뚫는다</button><button class="btn sm" onclick="A(\'ucSupportNow\')">버팀목 (8)</button><button class="btn sm" onclick="A(\'ucRoomNow\')">방 넓히기 (20)</button><button class="btn sm" onclick="A(\'ucVentNow\')">통풍구 (15)</button><button class="btn sm" onclick="A(\'ucDrainNow\')">물길 (12)</button><button class="btn sm" onclick="A(\'ucLightNow\')">빛 (6)</button></div></div>' +
      '<div class="card"><h3>지하 농사</h3><div class="grid2 mt6"><button class="btn sm" onclick="A(\'ucFarmNow\',\'버섯\')">버섯</button><button class="btn sm" onclick="A(\'ucFarmNow\',\'이끼\')">이끼</button><button class="btn sm" onclick="A(\'ucFarmNow\',\'지하어\')">지하어</button><button class="btn sm" onclick="A(\'ucFarmNow\',\'지열 온실\')">지열 온실</button></div></div>' +
      '<div class="card"><h3>땅속 사람들</h3><div class="small">' + r.n + ' · ' + r.attitude + ' · ' + r.trade + '</div>' +
      '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'ucRaceNow\')">만난다</button><button class="btn sm" onclick="A(\'ucTradeNow\')">위 마을과 교역한다</button></div></div>' +
      '<div class="card"><h3>기록</h3>' + (F.log.length ? F.log.slice().reverse().map(function (l) { return '<div class="small mb6">' + l.day + '일째 · ' + l.text + '</div>'; }).join('') : '<div class="small">아직 없다</div>') + '</div>' +
      '<button class="btn wide mt10" onclick="A(\'ucRun30\')">30일 운영해 본다</button>' +
      '<button class="btn ghost wide mt10" onclick="go(\'village\')">돌아간다</button>';
  };
  ACT.ucStartNow = function () { var r = ucStart(); toast(r.msg); render(); };
  ACT.ucDigNow = function () { var r = ucDig(); toast(r.msg); render(); };
  ACT.ucSupportNow = function () { var r = ucSupport(); toast(r.msg); render(); };
  ACT.ucRoomNow = function () { var r = ucRoom(); toast(r.msg); render(); };
  ACT.ucVentNow = function () { var r = ucVent(); toast(r.msg); render(); };
  ACT.ucDrainNow = function () { var r = ucDrain(); toast(r.msg); render(); };
  ACT.ucLightNow = function () { var r = ucLight(); toast(r.msg); render(); };
  ACT.ucFarmNow = function (k) { var r = ucFarm(k); toast(r.msg); render(); };
  ACT.ucRaceNow = function () { var r = ucRaceTalk(); toast(r.msg); render(); };
  ACT.ucTradeNow = function () { var r = ucTrade(); toast(r.msg); render(); };
  ACT.ucRun30 = function () { var r = ucRun(30); modal('<h3>30일 뒤</h3><div class="small">사람 ' + r.after.pop + ' · 방 ' + r.after.rooms + ' · 공기 ' + Math.round(r.after.air) + ' · 물 ' + Math.round(r.after.water) + ' · 무너짐 ' + r.after.collapse + ' · 침수 ' + r.after.flood + '</div><button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>'); render(); };
})();
