/* ── 빈 터에서 도시까지: 집·길·우물·작업장·저장고·시장·성벽 ──
   집을 늘리면 식량·땔감·물·위생·거리·치안이 같이 무너진다. 길과
   지형을 따라 집과 가게가 붙어 마을 모양이 저절로 생긴다. */
(function () {
  var BUILD = [
    { id: 'road', n: '길', cost: { wood: 3, stone: 3 }, road: 1, desc: '집과 가게가 길을 따라 붙는다' },
    { id: 'house', n: '집', cost: { wood: 8 }, house: 1, pop: 4, desc: '사람이 산다 · 식량·땔감·물이 더 든다' },
    { id: 'well', n: '우물', cost: { stone: 10 }, well: 1, water: 8, desc: '물과 위생' },
    { id: 'farm', n: '밭', cost: { wood: 5 }, farm: 1, food: 12, desc: '곡식을 기른다 · 지력이 닳는다' },
    { id: 'workshop', n: '작업장', cost: { wood: 12, stone: 5 }, work: 1, desc: '원물을 가공해 값을 올린다' },
    { id: 'store', n: '저장고', cost: { wood: 10 }, store: 1, desc: '곡식과 땔감을 쌓아 겨울을 견딘다' },
    { id: 'market', n: '시장', cost: { wood: 15, stone: 5 }, market: 1, desc: '남는 것을 팔고 모자란 것을 산다' },
    { id: 'wall', n: '성벽', cost: { stone: 20 }, wall: 1, sec: 6, desc: '습격과 도적을 막는다' },
    { id: 'healer', n: '치유소', cost: { wood: 8, stone: 8 }, heal: 1, desc: '병을 막고 위생을 지킨다' },
    { id: 'school', n: '서당', cost: { wood: 12, stone: 6 }, school: 1, desc: '사람이 똑똑해지고 치안이 낫다' }
  ];
  window.CB_BUILD = BUILD;
  function J(n, k) { return window.josa ? josa(n, k) : n; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function chance(p) { return Math.random() < p; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function C() {
    if (!G.cb) G.cb = {
      start: 0, pop: 0, houses: 0, roads: 0, wells: 0, farms: [], workshops: 0, stores: 0, markets: 0, walls: 0, healers: 0, schools: 0,
      goods: { wood: 30, stone: 20, grain: 20, flour: 0, bread: 0, ore: 5, iron: 0, tool: 0, hide: 5, leather: 0, boots: 0 },
      labor: 8, day: 0, stage: 0, log: [], plots: [], problems: { food: 0, fire: 0, water: 0, sanitation: 0, distance: 0, security: 0 },
      soil: 100, weeds: 0, rot: 0, blight: 0, built: 0, sold: 0, value: 0
    };
    if (!G.cb.farms) G.cb.farms = [];
    if (!G.cb.plots) G.cb.plots = [];
    if (!G.cb.log) G.cb.log = [];
    return G.cb;
  }
  window.cbInit = C;
  window.cbStart = function () {
    var c = C(); if (c.start) return { ok: false, msg: '이미 터를 잡았다' };
    c.start = 1; c.pop = 4; c.labor = 4; c.houses = 1;
    c.plots.push({ x: 5, y: 4, t: 'house' }); c.plots.push({ x: 4, y: 4, t: 'road' }); c.plots.push({ x: 6, y: 4, t: 'road' });
    c.roads = 2;
    c.log.push({ day: G.day, text: '빈 터에 첫 집을 세웠다' });
    return { ok: true, msg: '빈 터에 첫 집을 세웠다 · 이제 길과 우물이 필요하다' };
  };
  window.cbCan = function (id) {
    var c = C(), b = byId(BUILD, id); if (!b) return { ok: false, msg: '그런 건물은 없다' };
    for (var k in b.cost) if ((c.goods[k] || 0) < b.cost[k]) return { ok: false, msg: (k === 'wood' ? '나무' : k === 'stone' ? '돌' : k) + '이(가) 모자란다' };
    if ((id === 'house' || id === 'workshop') && c.roads < 1) return { ok: false, msg: '먼저 길을 내야 한다' };
    return { ok: true };
  };
  window.cbBuild = function (id) {
    var c = C(), b = byId(BUILD, id), can = cbCan(id);
    if (!c.start) return { ok: false, msg: '먼저 터를 잡아야 한다' };
    if (!can.ok) return { ok: false, msg: can.msg };
    for (var k in b.cost) c.goods[k] -= b.cost[k];
    c.built++;
    if (b.house) { c.houses++; c.pop += 4; }
    if (b.road) c.roads++;
    if (b.well) c.wells++;
    if (b.farm) c.farms.push({ soil: 100, weeds: 0, rot: 0, blight: 0 });
    if (b.work) c.workshops++;
    if (b.store) c.stores++;
    if (b.market) c.markets++;
    if (b.wall) c.walls++;
    if (b.heal) c.healers++;
    if (b.school) c.schools++;
    // 길을 따라 붙는 유기적 자리
    var last = c.plots[c.plots.length - 1] || { x: 5, y: 4 };
    var nx = clamp(last.x + (chance(.5) ? 1 : -1), 0, 13), ny = clamp(last.y + (chance(.3) ? 1 : 0), 0, 8);
    c.plots.push({ x: nx, y: ny, t: id });
    c.log.push({ day: G.day, text: b.n + '을(를) 지었다' });
    return { ok: true, msg: b.n + '을(를) 지었다 · ' + b.desc };
  };
  window.cbFarmSet = function (i, rot) {
    var c = C(), f = c.farms[i]; if (!f) return { ok: false, msg: '밭이 없다' };
    f.rot = rot ? 1 : 0;
    return { ok: true, msg: rot ? '돌려짓기를 시작했다' : '돌려짓기를 멈췄다' };
  };
  function pressure(c) {
    var foodNeed = c.pop * .3, fireNeed = c.pop * .05, waterNeed = c.pop * .02;
    var food = c.goods.bread * 2 + c.goods.grain * .5 + c.farms.length * 2;
    var fire = c.goods.wood * .3 + c.stores * 5;
    var water = c.wells * 6 + c.markets * 1;
    var san = c.wells * 3 + c.healers * 8 - c.pop * .04;
    var dist = c.houses / (c.roads + 1);
    var sec = c.walls * 4 + c.schools * 2 + 3;
    c.problems = {
      food: Math.max(0, Math.round((foodNeed - food) * 10) / 10), fire: Math.max(0, Math.round((fireNeed - fire) * 10) / 10),
      water: Math.max(0, Math.round((waterNeed - water) * 10) / 10), sanitation: Math.max(0, Math.round((c.pop * .04 - san) * 10) / 10),
      distance: Math.max(0, Math.round((dist - 4) * 10) / 10), security: Math.max(0, Math.round((c.pop * .02 - sec) * 10) / 10)
    };
    return c.problems;
  }
  window.cbPressure = function () { return pressure(C()); };
  window.cbDay = function () {
    var c = C(); if (!c.start) return [];
    if (c.day === G.day) return [];
    c.day = G.day;
    var lines = [];
    // 농사: 지력·잡초·병해·서리
    c.farms.forEach(function (f) {
      if (f.rot) { f.soil = clamp(f.soil + 1, 0, 100); f.weeds = Math.max(0, f.weeds - 1); }
      else { f.soil = clamp(f.soil - 2, 0, 100); f.weeds = clamp(f.weeds + 1, 0, 100); }
      var yieldMul = (f.soil / 100) * (1 - f.weeds / 200);
      if (G.season === '겨울') yieldMul *= .3;
      if (G.weather === '비') yieldMul *= 1.1;
      if (chance(.03 + f.weeds / 1000)) { f.blight = 1; yieldMul *= .5; lines.push('밭에 병해가 돌았다'); }
      else f.blight = 0;
      c.goods.grain += Math.max(0, Math.round(4 * yieldMul));
    });
    // 생산 사슬: 원물 → 가공 → 값
    var w = c.workshops;
    if (w) {
      var conv = function (from, to, n) { var q = Math.min(c.goods[from] || 0, n * w); c.goods[from] -= q; c.goods[to] = (c.goods[to] || 0) + Math.round(q * 1.5); return q; };
      conv('grain', 'flour', 2); conv('flour', 'bread', 2); conv('wood', 'tool', 0);
      if (c.goods.ore > 0) { var q = Math.min(c.goods.ore, w); c.goods.ore -= q; c.goods.iron += q; }
      if (c.goods.iron > 0) { var q2 = Math.min(c.goods.iron, w); c.goods.iron -= q2; c.goods.tool += q2; }
      if (c.goods.hide > 0) { var q3 = Math.min(c.goods.hide, w); c.goods.hide -= q3; c.goods.leather += q3; }
      if (c.goods.leather > 0) { var q4 = Math.min(c.goods.leather, w); c.goods.leather -= q4; c.goods.boots += q4; }
    }
    // 시장: 남는 것을 팔고 모자란 것을 산다
    var value = (c.goods.bread * 5 + c.goods.flour * 2 + c.goods.tool * 8 + c.goods.boots * 6 + c.goods.leather * 3);
    if (c.markets) { var sell = Math.min(value, c.markets * 20); gold(sell); c.sold += sell; c.value += sell; }
    // 압박
    var p = pressure(c);
    var crisis = 0;
    if (p.food > 0) { c.pop = Math.max(1, c.pop - 1); crisis++; lines.push('식량이 모자라 사람이 줄었다'); }
    if (p.fire > 0 && G.season === '겨울') { c.pop = Math.max(1, c.pop - 1); crisis++; lines.push('땔감이 모자라 얼어 죽었다'); }
    if (p.sanitation > 0 && chance(.3)) { c.pop = Math.max(1, c.pop - 2); crisis++; lines.push('위생이 나빠 병이 돌았다'); }
    if (p.distance > 0 && chance(.2)) lines.push('마을이 길어져 일하러 가는 길이 멀다');
    if (p.security > 0 && chance(.2)) { c.goods.grain = Math.max(0, c.goods.grain - 5); crisis++; lines.push('도적이 곡식을 가져갔다'); }
    // 인구 성장
    if (crisis === 0 && c.pop < c.houses * 6) c.pop += chance(.6) ? 1 : 0;
    // 집을 급히 늘리면 무너진다
    if (c.houses > c.roads * 2 + 2 && chance(.25)) { c.houses = Math.max(1, c.houses - 1); c.pop = Math.max(1, c.pop - 2); lines.push('길이 모자라 집 한 채가 무너졌다'); }
    // 단계
    c.stage = c.pop >= 1500 ? 5 : c.pop >= 600 ? 4 : c.pop >= 200 ? 3 : c.pop >= 50 ? 2 : c.pop >= 15 ? 1 : 0;
    // 계절 직업 전환
    if (G.season === '겨울' && chance(.2)) lines.push('사람들이 밭을 떠나 작업장으로 모였다');
    c.log = c.log.concat(lines.map(function (l) { return { day: G.day, text: l }; })).slice(-50);
    if (window.G && G.town && G.town.found) { G.town.pop = Math.max(G.town.pop, c.pop); G.town.mood = clamp(G.town.mood + (crisis ? -3 : 1), 0, 100); }
    return lines;
  };
  window.cbFacts = function () {
    var c = C(), p = pressure(c);
    return { start: c.start, pop: c.pop, houses: c.houses, roads: c.roads, wells: c.wells, farms: c.farms.length, workshops: c.workshops, markets: c.markets, walls: c.walls, stage: c.stage, problems: p, goods: c.goods, sold: c.sold, value: c.value, plots: c.plots.length };
  };
  window.cbRun = function (days) {
    var before = cbFacts(), lines = [];
    for (var i = 0; i < (days || 30); i++) { G.day++; if (window.newDay) newDay(); }
    var after = cbFacts();
    return { days: days || 30, before: before, after: after };
  };

  function head(t) { return '<div class="pad"><div class="sechead"><span>' + t + '</span></div>'; }
  VIEWS.citybuild = function (sc) {
    var c = C(), F = cbFacts(), p = F.problems;
    if (!c.start) {
      sc.innerHTML = head('빈 터에서 도시까지') +
        '<div class="small">집을 늘리면 식량·땔감·물·위생·거리·치안이 같이 무너진다. 무엇을 먼저 지을지가 진짜 판단이다.</div>' +
        '<div class="card"><h3>터 잡기</h3><div class="small">나무 30 · 돌 20에서 시작한다.</div><button class="btn gold wide mt6" onclick="A(\'cbStartNow\')">첫 집을 세운다</button></div>' +
        '<button class="btn ghost wide mt10" onclick="go(\'village\')">돌아간다</button>';
      return;
    }
    var grid = [];
    for (var y = 0; y < 9; y++) { grid.push([]); for (var x = 0; x < 14; x++) grid[y].push(''); }
    c.plots.forEach(function (pl) { if (grid[pl.y] && grid[pl.y][pl.x] !== undefined) grid[pl.y][pl.x] = pl.t; });
    var glyph = { house: '집', road: '길', farm: '밭', well: '물', workshop: '작', market: '시', wall: '벽', store: '창', healer: '치', school: '글' };
    sc.innerHTML = head('빈 터에서 도시까지 · ' + ['터', '촌락', '마을', '큰 마을', '도시', '대도시'][F.stage]) +
      '<div class="small">사람 ' + F.pop + ' · 집 ' + F.houses + ' · 길 ' + F.roads + ' · 밭 ' + F.farms + ' · 작업장 ' + F.workshops + ' · 시장 ' + F.markets + '</div>' +
      '<div class="card"><h3>마을 모양</h3><div class="cbgrid">' + grid.map(function (row) { return row.map(function (g) { return '<span class="cbcell">' + (glyph[g] || '·') + '</span>'; }).join(''); }).join('') + '</div>' +
      '<div class="small">길을 따라 집과 가게가 붙는다. 길이 모자라면 집이 무너진다.</div></div>' +
      '<div class="card"><h3>압박</h3>' + [['식량', p.food], ['땔감', p.fire], ['물', p.water], ['위생', p.sanitation], ['거리', p.distance], ['치안', p.security]].map(function (x) {
        return '<div class="row between mt6"><span>' + x[0] + '</span><span class="pill ' + (x[1] > 0 ? 'hot' : 'ok') + '">' + (x[1] > 0 ? '모자람 ' + x[1] : '넉넉') + '</span></div>';
      }).join('') + '</div>' +
      '<div class="card"><h3>재료와 값</h3><div class="small">' + Object.keys(c.goods).map(function (k) { return ({ gold: '금화', wood: '나무', stone: '돌', grain: '곡식', flour: '가루', bread: '빵', ore: '광석', iron: '쇠', tool: '연장', hide: '가죽', leather: '무두질', boots: '신발' }[k] || k) + ' ' + c.goods[k]; }).join(' · ') + '</div>' +
      '<div class="small">판 값 ' + F.sold + '금화 · 쌓인 값 ' + F.value + '금화</div></div>' +
      '<div class="sechead"><span>짓기</span></div>' +
      '<div class="grid3 mt6">' + BUILD.map(function (b) { return '<button class="btn sm" onclick="A(\'cbBuildNow\',\'' + b.id + '\')">' + b.n + '<br><span class="small">' + Object.keys(b.cost).map(function (k) { return ({ gold: '금화', wood: '나무', stone: '돌' }[k] || k) + ' ' + b.cost[k]; }).join(' ') + '</span></button>'; }).join('') + '</div>' +
      '<div class="card"><h3>밭과 돌려짓기</h3>' + (c.farms.length ? c.farms.map(function (f, i) {
        return '<div class="row between mt6"><span>밭 ' + (i + 1) + ' · 지력 ' + Math.round(f.soil) + ' · 잡초 ' + Math.round(f.weeds) + ' · ' + (f.rot ? '돌려짓기' : '한 작물') + '</span><button class="btn sm" onclick="A(\'cbRotNow\',' + i + ')">' + (f.rot ? '멈춘다' : '돌려짓기') + '</button></div>';
      }).join('') : '<div class="small">밭이 없다</div>') + '</div>' +
      '<div class="card"><h3>기록</h3>' + (c.log.length ? c.log.slice(-8).reverse().map(function (l) { return '<div class="small mb6">' + l.day + '일째 · ' + l.text + '</div>'; }).join('') : '<div class="small">아직 없다</div>') + '</div>' +
      '<button class="btn wide mt10" onclick="A(\'cbRun30\')">30일 지나 보기</button>' +
      '<button class="btn wide mt6" onclick="A(\'cbRun90\')">90일 지나 보기</button>' +
      '<button class="btn ghost wide mt10" onclick="go(\'village\')">돌아간다</button>';
  };
  ACT.cbStartNow = function () { var r = cbStart(); toast(r.msg); render(); };
  ACT.cbBuildNow = function (id) { var r = cbBuild(id); toast(r.msg); render(); };
  ACT.cbRotNow = function (i) { var c = C(), f = c.farms[i]; var r = cbFarmSet(i, !(f && f.rot)); toast(r.msg); render(); };
  ACT.cbRun30 = function () { var r = cbRun(30); modal('<h3>30일 뒤</h3><div class="small">사람 ' + r.after.pop + ' · 집 ' + r.after.houses + ' · 밭 ' + r.after.farms + ' · 값 ' + r.after.value + '금화</div><div class="small">모자람 · 식량 ' + r.after.problems.food + ' · 위생 ' + r.after.problems.sanitation + ' · 거리 ' + r.after.problems.distance + '</div><button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>'); render(); };
  ACT.cbRun90 = function () { var r = cbRun(90); modal('<h3>90일 뒤</h3><div class="small">사람 ' + r.after.pop + ' · 집 ' + r.after.houses + ' · 단계 ' + r.after.stage + ' · 값 ' + r.after.value + '금화</div><button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>'); render(); };
})();
