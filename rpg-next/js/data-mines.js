/* ── 광산 · 광물 · 땅과 채굴권 ───────────────────────────── */
(function () {
  var MINES = [
    { id: 'm1', name: '검은 등성이 광산', region: 'canyon', kinds: { ore: 34, copper: 22, coal: 14, silver: 4 }, reserve: 900, depth: 3, water: 2, gas: 2, guard: 2, price: 900, desc: '오래된 쇠 광산. 물이 차오르고 있다.' },
    { id: 'm2', name: '은빛 골짜기 갱', region: 'peaks', kinds: { silver: 16, ore: 20, crystal: 3 }, reserve: 520, depth: 4, water: 1, gas: 3, guard: 3, price: 1500, desc: '은이 나온다는 소문에 사람이 모인다.' },
    { id: 'm3', name: '소금벌 구덩이', region: 'coast', kinds: { salt: 40, stone: 20 }, reserve: 1400, depth: 1, water: 3, gas: 1, guard: 1, price: 700, desc: '바닷가 소금 광. 물만 잘 빼면 오래 간다.' },
    { id: 'm4', name: '잿불 광맥', region: 'ruins', kinds: { ore: 18, coal: 26, heartstone: 1 }, reserve: 380, depth: 5, water: 2, gas: 4, guard: 3, price: 2200, desc: '폐허 아래 광맥. 뜨거운 기운이 올라온다.' },
    { id: 'm5', name: '푸른 돌 광산', region: 'lake', kinds: { crystal: 12, jade: 5, stone: 18 }, reserve: 300, depth: 4, water: 4, gas: 2, guard: 2, price: 1800, desc: '물이 많은 갱. 배수 시설이 필요하다.' },
    { id: 'm6', name: '북쪽 은광', region: 'peaks', kinds: { silver: 22, ore: 14, moontear: 1 }, reserve: 640, depth: 6, water: 2, gas: 5, guard: 4, price: 2600, desc: '깊고 위험하지만 은이 많다.' },
    { id: 'm7', name: '붉은 구리 광', region: 'canyon', kinds: { copper: 36, ore: 12, coal: 8 }, reserve: 760, depth: 2, water: 1, gas: 2, guard: 2, price: 800, desc: '구리가 흔하고 캐기 쉽다.' },
    { id: 'm8', name: '버려진 왕의 갱', region: 'ruins', kinds: { ore: 20, silver: 8, goldstone: 2 }, reserve: 260, depth: 7, water: 3, gas: 4, guard: 4, price: 3000, desc: '옛 왕이 버린 갱. 무너진 곳이 많다.' },
    { id: 'm9', name: '늪의 석탄 구덩이', region: 'swamp', kinds: { coal: 30, ore: 8 }, reserve: 900, depth: 2, water: 5, gas: 3, guard: 1, price: 600, desc: '물이 많아 배수가 관건이다.' },
    { id: 'm10', name: '성 아래 광산', region: 'domain', kinds: { ore: 24, stone: 24, silver: 3 }, reserve: 480, depth: 3, water: 2, gas: 1, guard: 3, price: 1200, desc: '영지 바로 아래. 성벽이 내려앉을까 걱정한다.' }
  ];
  window.MINES = MINES;
  window.mineById = function (id) { return byId(MINES, id); };
  window.miningInit = function () {
    if (!G.mine) G.mine = {};
    var M = G.mine;
    if (!M.sites) M.sites = {};
    if (!M.rights) M.rights = {};
    if (!M.stock) M.stock = {};
    if (!M.workers) M.workers = [];
    if (!M.log) M.log = [];
    if (M.income === undefined) M.income = 0;
    if (M.accidents === undefined) M.accidents = 0;
    if (!M.up) M.up = {};
    return M;
  };
  window.mineState = function (id) {
    var M = miningInit();
    if (!M.sites[id]) {
      var base = mineById(id);
      M.sites[id] = { reserve: base.reserve, spent: 0, drain: 0, support: 0, guard: base.guard, days: 0, workers: 0, depth: 0, water: base.water };
    }
    return M.sites[id];
  };
  window.mineMinePrice = function (id) {
    var b = mineById(id), st = mineState(id);
    var price = Math.round(b.price * (st.reserve / b.reserve) * (1 + (b.gas + b.water) * .05));
    return Math.max(60, price);
  };
  window.buyMineRight = function (id) {
    var M = miningInit(), b = mineById(id);
    if (M.rights[id]) return { ok: false, msg: '이미 내 채굴권이다' };
    var price = mineMinePrice(id);
    if (G.gold < price) return { ok: false, msg: '채굴권 ' + num(price) + '금화가 모자란다' };
    gold(-price); M.rights[id] = { day: G.day, price: price };
    M.log.push({ day: G.day, text: b.name + ' 채굴권을 샀다' });
    return { ok: true, price: price, msg: b.name + ' 채굴권을 ' + num(price) + '금화에 샀다' };
  };
  window.sellMineRight = function (id) {
    var M = miningInit(), b = mineById(id), st = mineState(id);
    if (!M.rights[id]) return { ok: false, msg: '내 채굴권이 아니다' };
    var price = Math.round(mineMinePrice(id) * 1.15);
    gold(price); delete M.rights[id];
    M.log.push({ day: G.day, text: b.name + ' 채굴권을 팔았다' });
    return { ok: true, price: price, msg: b.name + ' 채굴권을 ' + num(price) + '금화에 팔았다 · 이후 수입은 끊긴다' };
  };
  window.hireMiner = function (id, n) {
    var M = miningInit(), st = mineState(id); n = n || 1;
    var wage = 3 + mineById(id).depth;
    if (G.gold < wage * n) return { ok: false, msg: '임금 ' + wage * n + '금화가 모자란다' };
    gold(-wage * n);
    st.workers += n;
    M.workers.push({ id: 'w' + M.workers.length, mine: id, wage: wage, hired: G.day, hurt: 0 });
    return { ok: true, msg: '광부 ' + n + '명을 들였다 · 하루 임금 ' + wage * n };
  };
  // 채굴: 도구·등불·매장량·깊이
  window.mineDig = function (id, layers) {
    var M = miningInit(), b = mineById(id), st = mineState(id);
    layers = layers || 1;
    if (!M.rights[id]) return { ok: false, msg: '채굴권이 없다' };
    if (st.reserve <= 0) return { ok: false, msg: '광맥이 다했다' };
    if (!hasItem('pick0', 1)) return { ok: false, msg: '곡괭이가 필요하다' };
    if (!hasItem('torch', 1) && !hasItem('lamp', 1)) return { ok: false, msg: '등불이 없으면 깊이 들어갈 수 없다' };
    var hard = 1 + mineById(id).depth * .12 + st.depth * .04 + (st.water - st.drain) * .08;
    var stamina = 12 + layers * 4;
    if (G.fatigue > 80) return { ok: false, msg: '너무 지쳐 있다' };
    G.fatigue = clamp(G.fatigue + stamina, 0, 100);
    advance(2 + layers);
    var got = {}, total = 0;
    for (var i = 0; i < layers; i++) {
      if (st.reserve <= 0) break;
      var take = Math.max(1, Math.round((2 + rnd(3)) * (0.75 + Math.random() * .5) / hard));
      take = Math.min(take, st.reserve);
      st.reserve -= take; total += take;
      var kind = weightedPick(Object.keys(b.kinds).map(function (k) { return [k, b.kinds[k]]; }));
      // 광물 종류별로 나눠 담기
      var k2 = kind;
      got[k2] = (got[k2] || 0) + take;
      if (ITEMS[k2]) { addItem(k2, take); }
      else { M.stock[k2] = (M.stock[k2] || 0) + take; }
    }
    st.spent += total;
    // 사고: 물·독가스·무너짐
    var risk = (b.water - st.drain) * .012 + (b.gas) * .008 + Math.max(0, st.depth - st.support) * .01;
    var accident = null;
    if (chance(clamp(risk, 0, .3))) {
      var kindAcc = pick(['물', '독가스', '무너짐']);
      M.accidents++;
      if (kindAcc === '물') { st.water = Math.max(0, st.water - 1); G.hp = Math.max(1, G.hp - 8); }
      else if (kindAcc === '독가스') { G.hp = Math.max(1, G.hp - 12); G.fatigue = clamp(G.fatigue + 15, 0, 100); }
      else { st.support = Math.max(0, st.support - 1); G.hp = Math.max(1, G.hp - 16); }
      if (st.workers > 0 && chance(.5)) { st.workers--; G.rep['마을'] = clamp((G.rep['마을'] || 0) - 3, -100, 100); }
      accident = kindAcc;
      M.log.push({ day: G.day, text: b.name + '에서 ' + kindAcc + ' 사고가 났다' });
    }
    autoSave();
    return { ok: true, got: got, total: total, reserve: st.reserve, accident: accident, msg: Object.keys(got).map(function (k) { return (ITEMS[k] ? ITEMS[k].name : k) + ' ' + got[k]; }).join(', ') + ' 캤다' + (accident ? ' · ' + accident + ' 사고!' : '') };
  };
  window.mineUpgrade = function (id, what) {
    var M = miningInit(), st = mineState(id);
    var cost = what === 'drain' ? 120 : what === 'support' ? 100 : 80;
    if (G.gold < cost) return { ok: false, msg: cost + '금화가 모자란다' };
    gold(-cost);
    if (what === 'drain') st.drain++;
    else if (what === 'support') st.support++;
    else st.guard++;
    return { ok: true, msg: what === 'drain' ? '배수 시설을 놓았다' : what === 'support' ? '지지대를 세웠다' : '경비를 늘렸다' };
  };
  window.mineSellStock = function (id) {
    var M = miningInit(), b = mineById(id), total = 0, lines = [];
    Object.keys(M.stock).forEach(function (k) {
      if (!M.stock[k]) return;
      var price = (ITEMS[k] && ITEMS[k].price) || 20;
      var val = Math.round(price * M.stock[k] * (window.simPrice ? simPrice(k) / Math.max(1, price) : 1));
      total += val; lines.push((ITEMS[k] ? ITEMS[k].name : k) + ' ' + M.stock[k]);
      M.stock[k] = 0;
    });
    if (total) { gold(total); M.income += total; }
    return { ok: total > 0, total: total, msg: total ? lines.join(', ') + '을(를) ' + num(total) + '금화에 팔았다' : '팔 것이 없다' };
  };
  window.mineDay = function () {
    var M = miningInit(), lines = [];
    Object.keys(M.rights).forEach(function (id) {
      var b = mineById(id), st = mineState(id);
      if (st.workers <= 0) return;
      var wage = st.workers * (3 + b.depth);
      if (G.gold >= wage) {
        gold(-wage);
        var yieldN = Math.round(st.workers * (1.2 + Math.random()));
        st.reserve = Math.max(0, st.reserve - yieldN);
        var kind = weightedPick(Object.keys(b.kinds).map(function (k) { return [k, b.kinds[k]]; }));
        M.stock[kind] = (M.stock[kind] || 0) + yieldN;
        M.income += 0;
      } else {
        st.workers = Math.max(0, st.workers - 1);
        lines.push(b.name + ' 광부가 임금을 못 받아 하나 떠났다');
      }
    });
    return lines;
  };
  window.mineFacts = function () {
    var M = miningInit();
    return { rights: Object.keys(M.rights).length, accidents: M.accidents, income: M.income, stock: M.stock, sites: M.sites };
  };
  /* 땅: 매매·소유 */
  window.mineLandInit = function () {
    if (!G.land) G.land = { plots: {}, seq: 0 };
    if (!G.land.plots) G.land.plots = {};
    return G.land;
  };
  window.landPrice = function (region, size) {
    var base = { village: 60, domain: 90, port: 140, capital: 200, canyon: 50, peaks: 45, coast: 80, mine: 55 }[region] || 60;
    return Math.round(base * size * (1 + (G.renown[region] || 0) * .01));
  };
  window.buyLand = function (region, size) {
    var L = mineLandInit(); size = size || 1;
    var price = landPrice(region, size);
    if (G.gold < price) return { ok: false, msg: '땅값 ' + num(price) + '금화가 모자란다' };
    gold(-price); L.seq++;
    L.plots['L' + L.seq] = { region: region, size: size, day: G.day, price: price, use: '빈 땅' };
    return { ok: true, id: 'L' + L.seq, price: price, msg: '땅 ' + size + '필지를 ' + num(price) + '금화에 샀다' };
  };
  window.sellLand = function (id) {
    var L = mineLandInit(), p = L.plots[id];
    if (!p) return { ok: false, msg: '내 땅이 아니다' };
    var price = Math.round(landPrice(p.region, p.size) * 1.1);
    gold(price); delete L.plots[id];
    return { ok: true, price: price, msg: '땅을 ' + num(price) + '금화에 팔았다' };
  };
  /* 광산 다툼 */
  window.mineDispute = function (id) {
    var b = mineById(id), st = mineState(id);
    var roll = rnd(4), out = '';
    if (roll === 0) { out = '경쟁자가 같은 광맥을 파고 있다고 한다.'; if (chance(.5)) { st.reserve = Math.max(0, st.reserve - 20); out += ' 광맥이 줄었다.'; } }
    else if (roll === 1) { var bribe = 50 + rnd(80); if (G.gold >= bribe) { gold(-bribe); out = '세관 관리에게 ' + bribe + '금화를 주고 조용히 넘겼다.'; } else out = '뇌물을 줄 돈이 없어 소문이 났다.'; }
    else if (roll === 2) { out = '영주가 채굴세를 더 걷으려 한다.'; G.rep['마을'] = clamp((G.rep['마을'] || 0) - 2, -100, 100); }
    else { out = '광부 하나가 다쳐 약값을 달라고 한다.'; if (G.gold >= 30) { gold(-30); out += ' 30금화를 주었다.'; } }
    return { ok: true, msg: out };
  };
  ACT.mineBuy = function (id) { var r = buyMineRight(id); toast(r.msg); render(); };
  ACT.mineSell = function (id) { var r = sellMineRight(id); toast(r.msg); render(); };
  ACT.mineDigA = function (id, layers) { var r = mineDig(id, layers); toast(r.msg); render(); };
  ACT.mineHire = function (id) { var r = hireMiner(id, 1); toast(r.msg); render(); };
  ACT.mineUp = function (id, what) { var r = mineUpgrade(id, what); toast(r.msg); render(); };
  ACT.mineSellStock = function (id) { var r = mineSellStock(id); toast(r.msg); render(); };
  ACT.mineDisputeA = function (id) { var r = mineDispute(id); toast(r.msg); render(); };
  ACT.buyLandA = function () { var r = buyLand(G.place, 1); toast(r.msg); render(); };
})();
