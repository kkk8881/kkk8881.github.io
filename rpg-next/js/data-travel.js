/* ── 이동 수단 · 길 · 이동 중 사건 ───────────────────────── */
(function () {
  var T = [
    { id: 'walk', name: '걷기', spd: 4, cost: 0, load: 20, terrain: ['길', '산길', '숲길'], risk: 2, upkeep: 0, fun: '가장 느리지만 값이 없다' },
    { id: 'horse', name: '말', spd: 12, cost: 120, load: 40, terrain: ['길', '들길', '산길'], risk: 3, upkeep: 2, fun: '빠르고 기운이 난다' },
    { id: 'mule', name: '노새', spd: 8, cost: 60, load: 80, terrain: ['길', '산길', '숲길'], risk: 2, upkeep: 2, fun: '짐을 많이 싣는다' },
    { id: 'camel', name: '낙타', spd: 9, cost: 150, load: 100, terrain: ['모래길', '길'], risk: 3, upkeep: 3, fun: '물 없이 오래 간다' },
    { id: 'cart', name: '수레', spd: 5, cost: 80, load: 200, terrain: ['길', '들길'], risk: 2, upkeep: 1, fun: '짐을 가장 많이 싣는다' },
    { id: 'wagon', name: '마차', spd: 8, cost: 220, load: 300, terrain: ['길'], risk: 3, upkeep: 3, fun: '사람과 짐을 함께 나른다' },
    { id: 'rowboat', name: '노배', spd: 6, cost: 100, load: 120, terrain: ['강', '바다'], risk: 4, upkeep: 1, fun: '강을 따라 오래 간다' },
    { id: 'sailboat', name: '돛단배', spd: 14, cost: 300, load: 200, terrain: ['바다'], risk: 5, upkeep: 3, fun: '바람을 타면 빠르다' },
    { id: 'merchant', name: '상선', spd: 12, cost: 900, load: 800, terrain: ['바다'], risk: 5, upkeep: 6, fun: '무역에 좋다' },
    { id: 'warship', name: '전함', spd: 11, cost: 2400, load: 300, terrain: ['바다'], risk: 7, upkeep: 12, fun: '해적을 이긴다' },
    { id: 'raft', name: '뗏목', spd: 5, cost: 10, load: 60, terrain: ['강'], risk: 6, upkeep: 0, fun: '싸고 위험하다' },
    { id: 'canoe', name: '카누', spd: 8, cost: 30, load: 40, terrain: ['강', '호수'], risk: 4, upkeep: 0, fun: '좁은 물길을 지난다' },
    { id: 'sled', name: '썰매', spd: 10, cost: 40, load: 80, terrain: ['눈길'], risk: 4, upkeep: 1, fun: '눈 위에서 빠르다' },
    { id: 'dragon', name: '용 타기', spd: 60, cost: 0, load: 20, terrain: ['하늘', '산길'], risk: 9, upkeep: 8, fun: '가장 빠르지만 용이 배고프다' },
    { id: 'griffin', name: '그리핀', spd: 45, cost: 0, load: 15, terrain: ['하늘'], risk: 8, upkeep: 6, fun: '하늘을 훨훨 난다' },
    { id: 'wraithhorse', name: '망령마', spd: 30, cost: 500, load: 20, terrain: ['길', '밤길'], risk: 8, upkeep: 2, fun: '밤에 더 빠르다' },
    { id: 'skelhorse', name: '해골마', spd: 20, cost: 300, load: 25, terrain: ['길', '밤길'], risk: 6, upkeep: 0, fun: '먹이를 안 준다' },
    { id: 'underway', name: '지하 통로', spd: 8, cost: 0, load: 30, terrain: ['지하길'], risk: 6, upkeep: 1, fun: '산을 넘지 않는다' },
    { id: 'portal', name: '마법진', spd: 200, cost: 200, load: 10, terrain: ['마법길'], risk: 7, upkeep: 0, fun: '멀리도 한 번에' },
    { id: 'steam', name: '증기 마차', spd: 18, cost: 1500, load: 400, terrain: ['길', '철길'], risk: 5, upkeep: 10, fun: '멈추면 고쳐야 한다' },
    { id: 'stallion', name: '군마', spd: 15, cost: 200, load: 30, terrain: ['길', '들길'], risk: 3, upkeep: 3, fun: '싸움에서도 탄다' },
    { id: 'dog', name: '개 썰매', spd: 9, cost: 70, load: 60, terrain: ['눈길'], risk: 3, upkeep: 2, fun: '눈길에서 든든하다' },
    { id: 'litter', name: '가마', spd: 4, cost: 60, load: 10, terrain: ['길', '도시길'], risk: 1, upkeep: 2, fun: '편하지만 느리다' },
    { id: 'sky', name: '하늘길 배', spd: 50, cost: 3000, load: 100, terrain: ['하늘'], risk: 10, upkeep: 15, fun: '바람을 타고 하늘을 가른다' }
  ];
  function J(n, k) { return window.josa ? josa(n, k) : n; }
  window.TRAVEL_MEANS = T;
  window.meansById = function (id) { return byId(T, id); };
  var R = [
    { id: 'r1', from: 'village', to: 'domain', km: 18, kinds: ['길', '들길'] },
    { id: 'r2', from: 'domain', to: 'port', km: 60, kinds: ['길'] },
    { id: 'r3', from: 'village', to: 'port', km: 72, kinds: ['길', '강'] },
    { id: 'r4', from: 'port', to: 'capital', km: 120, kinds: ['길', '바다'] },
    { id: 'r5', from: 'village', to: 'canyon', km: 40, kinds: ['산길'] },
    { id: 'r6', from: 'canyon', to: 'peaks', km: 55, kinds: ['산길', '지하길'] },
    { id: 'r7', from: 'swamp', to: 'village', km: 50, kinds: ['숲길', '강'] },
    { id: 'r8', from: 'port', to: 'coast', km: 45, kinds: ['바다', '길'] },
    { id: 'r9', from: 'capital', to: 'ruins', km: 90, kinds: ['길', '마법길'] },
    { id: 'r10', from: 'peaks', to: 'capital', km: 160, kinds: ['산길', '하늘'] }
  ];
  window.ROUTES = R;
  window.routeById = function (id) { return byId(R, id); };
  window.routeOk = function (route, mean) {
    if (!route || !mean) return false;
    for (var i = 0; i < mean.terrain.length; i++) if (route.kinds.indexOf(mean.terrain[i]) >= 0) return true;
    return false;
  };
  window.travelTime = function (routeId, meanId) {
    var r = routeById(routeId), m = meansById(meanId);
    if (!r || !m) return null;
    if (!routeOk(r, m)) return null;
    return Math.max(1, Math.round(r.km / m.spd * 2) / 2);
  };
  window.travelCost = function (routeId, meanId) {
    var r = routeById(routeId), m = meansById(meanId);
    if (!r || !m) return null;
    return m.cost ? Math.round(m.cost + r.km * .5) : 0;
  };
  window.travelInit = function () {
    if (!G.travel) G.travel = { trips: 0, owned: {}, events: [], best: {} };
    return G.travel;
  };
  window.travelDo = function (routeId, meanId) {
    var r = routeById(routeId), m = meansById(meanId), tr = travelInit();
    if (!r || !m) return { ok: false, msg: '길이나 수단을 찾지 못했다' };
    if (!routeOk(r, m)) return { ok: false, msg: J(m.name,'으로') + '는 이 길을 갈 수 없다' };
    var cost = travelCost(routeId, meanId);
    var hours = travelTime(routeId, meanId);
    // 다른 종족의 땅이면 경계와 통행 제한이 걸린다
    var rn = { canyon: 'orcfed', ruins: 'goblinfed', forest: 'elfwood', peaks: 'dwarfdeep', plains: 'beastfolk' }[r.to];
    if (rn && window.peopleRaceGate) {
      var rg = peopleRaceGate(rn);
      if (!rg.ok && !(G.under && G.under.bag && G.under.bag.pass > 0)) {
        if (rg.fee && G.gold >= rg.fee) { gold(-rg.fee); }
        else return { ok: false, msg: rg.note + ' · 통행증이나 값이 필요하다' };
      }
    }
    // 나라 사이 관계가 통행에 걸린다
    var destK = window.kingdomFor ? kingdomFor(r.to).id : null;
    if (destK && window.relTravel) {
      var rl = relTravel(destK);
      if (!rl.allowed && !(G.under && G.under.bag && G.under.bag.pass > 0)) return { ok: false, msg: rl.note + ' · 위조 통행증이 있으면 넘을 수 있다' };
      if (cost) cost = Math.round(cost * rl.costMul);
      hours = Math.max(1, hours + rl.days);
    }
    if (cost && G.gold < cost) return { ok: false, msg: '값 ' + cost + '금화가 모자란다' };
    if (cost) gold(-cost);
    var ev = null;
    if (chance(m.risk * .02)) {
      ev = pick(['낙마', '폭풍', '해적', '세관', '용 허기', '길이 무너짐', '도적']);
      if (ev === '낙마') { G.hp = Math.max(1, G.hp - Math.round(hpMax() * .08)); }
      if (ev === '폭풍') { G.fatigue = clamp(G.fatigue + 15, 0, 100); }
      if (ev === '해적') { gold(-Math.min(G.gold, 20)); }
      if (ev === '세관') { gold(-Math.min(G.gold, 10)); }
      if (ev === '용 허기') { G.hunger = clamp(G.hunger - 20, 0, 100); }
      if (ev === '도적') { gold(-Math.min(G.gold, 25)); }
      tr.events.push({ day: G.day, route: r.id, mean: m.id, ev: ev });
      if (tr.events.length > 20) tr.events.shift();
    }
    G.place = r.to;
    advance(Math.max(1, Math.round(hours)));
    tr.trips++;
    if (!tr.best[r.id] || tr.best[r.id] > hours) tr.best[r.id] = hours;
    return { ok: true, hours: hours, event: ev, msg: (REG[r.from] ? REG[r.from].name : r.from) + '에서 ' + (REG[r.to] ? REG[r.to].name : r.to) + '까지 ' + J(m.name,'으로') + ' ' + hours + '시간 걸렸다' + (ev ? ' · ' + J(ev,'을') + ' 만났다' : '') };
  };
  window.travelTable = function (routeId) {
    var r = routeById(routeId); if (!r) return [];
    return T.map(function (m) { var t = travelTime(routeId, m.id); return t ? { mean: m.name, hours: t, cost: travelCost(routeId, m.id) } : null; }).filter(Boolean).sort(function (a, b) { return a.hours - b.hours; });
  };
  window.travelFacts = function () {
    var tr = travelInit(), ok = 0;
    R.forEach(function (r) { T.forEach(function (m) { if (routeOk(r, m)) ok++; }); });
    return { means: T.length, routes: R.length, possible: ok, trips: tr.trips };
  };
  ACT.travelGo = function (routeId, meanId) { var r = travelDo(routeId, meanId); toast(r.msg); render(); };
})();
