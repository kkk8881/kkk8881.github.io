/* ── 광산 손맛: 층·장비·가공·자동·계약 ─────────────────── */
(function () {
  var LAYERS = [
    { n: 1, hard: 1, risk: 2, mins: { ore: 50, stone: 40, coal: 10 } },
    { n: 2, hard: 2, risk: 4, mins: { ore: 40, copper: 30, coal: 25, silver: 5 } },
    { n: 3, hard: 3, risk: 6, mins: { ore: 30, copper: 25, silver: 25, crystal: 10, coal: 10 } },
    { n: 4, hard: 4, risk: 9, mins: { silver: 35, crystal: 25, ore: 20, jade: 10, coal: 10 } },
    { n: 5, hard: 5, risk: 12, mins: { crystal: 30, jade: 25, silver: 20, heartstone: 5, ore: 20 } },
    { n: 6, hard: 6, risk: 15, mins: { jade: 30, heartstone: 15, crystal: 25, starmetal: 5, silver: 25 } }
  ];
  var PICKS = [
    { n: '낡은 곡괭이', power: 1, cost: 0 }, { n: '쇠 곡괭이', power: 2, cost: 80 },
    { n: '곡갱이', power: 3, cost: 220 }, { n: '착암기', power: 5, cost: 600 },
    { n: '화약', power: 8, cost: 1200 }, { n: '중장비', power: 12, cost: 3000 }
  ];
  window.MINE_LAYERS = LAYERS; window.MINE_PICKS = PICKS;
  window.mine2Init = function () {
    if (!G.mine2) G.mine2 = { depth: {}, pick: 1, cart: 1, lamp: 1, pump: 0, rail: 0, crusher: 0, contracts: [], refined: {}, struck: 0 };
    var M = G.mine2;
    if (!M.depth) M.depth = {};
    if (!M.contracts) M.contracts = [];
    if (!M.refined) M.refined = {};
    return M;
  };
  window.mineDepth = function (id) { var M = mine2Init(); return M.depth[id] || 1; };
  window.mineLayerInfo = function (id) { var d = mineDepth(id); return LAYERS[Math.min(LAYERS.length - 1, d - 1)]; };
  window.mineStrike = function (id) {
    var M = mine2Init(), st = mineState(id), lay = mineLayerInfo(id);
    if (!G.mine.rights[id]) return { ok: false, msg: '채굴권이 없다' };
    if (st.reserve <= 0) return { ok: false, msg: '광맥이 다했다' };
    if (!hasItem('pick0', 1) && M.pick < 2) return { ok: false, msg: '곡괭이가 필요하다' };
    var power = PICKS[M.pick - 1].power;
    var need = lay.hard;
    M.struck++;
    var yields = Math.max(0, Math.round(power / need));
    var got = {};
    for (var i = 0; i < Math.max(1, yields); i++) {
      if (st.reserve <= 0) break;
      var kind = weightedPick(Object.keys(lay.mins).map(function (k) { return [k, lay.mins[k]]; }));
      st.reserve--; got[kind] = (got[kind] || 0) + 1;
      if (ITEMS[kind]) addItem(kind, 1); else { G.mine.stock[kind] = (G.mine.stock[kind] || 0) + 1; }
    }
    G.fatigue = clamp(G.fatigue + 4, 0, 100);
    // 층을 뚫는 데 필요한 타격
    var needHits = Math.ceil(lay.hard * 6 / power);
    M.progress = (M.progress || 0) + 1;
    if (M.progress >= needHits && M.depth[id] === undefined || M.progress >= needHits) {
      M.progress = 0;
      if (mineDepth(id) < LAYERS.length) { M.depth[id] = mineDepth(id) + 1; }
    }
    var acc = null;
    if (chance(lay.risk * .01)) { acc = pick(['물', '가스', '무너짐']); G.hp = Math.max(1, G.hp - 10); }
    advance(1);
    return { ok: true, depth: mineDepth(id), got: got, power: power, hard: lay.hard, accident: acc, msg: Object.keys(got).map(function (k) { return (ITEMS[k] ? ITEMS[k].name : k) + ' ' + got[k]; }).join(', ') || '돌만 나왔다', needHits: needHits };
  };
  window.mineUpgradeGear = function (what) {
    var M = mine2Init();
    if (what === 'pick') { if (M.pick >= PICKS.length) return { ok: false, msg: '더 좋은 장비가 없다' }; var c = PICKS[M.pick].cost; if (G.gold < c) return { ok: false, msg: c + '금화가 모자란다' }; gold(-c); M.pick++; return { ok: true, msg: PICKS[M.pick - 1].n + '(으)로 바꿨다 · 한 번에 ' + PICKS[M.pick - 1].power + '만큼 캔다' }; }
    if (what === 'cart') { if (G.gold < 60) return { ok: false, msg: '60금화가 모자란다' }; gold(-60); M.cart++; return { ok: true, msg: '수레를 늘렸다 · 한 번에 더 많이 나른다' }; }
    if (what === 'pump') { if (G.gold < 120) return { ok: false, msg: '120금화가 모자란다' }; gold(-120); M.pump++; return { ok: true, msg: '배수 펌프를 놓았다 · 물 사고가 줄어든다' }; }
    if (what === 'rail') { if (G.gold < 200) return { ok: false, msg: '200금화가 모자란다' }; gold(-200); M.rail++; return { ok: true, msg: '레일을 깔았다 · 광부 생산이 늘어난다' }; }
    if (what === 'crusher') { if (G.gold < 300) return { ok: false, msg: '300금화가 모자란다' }; gold(-300); M.crusher++; return { ok: true, msg: '분쇄기를 들였다 · 가공값이 오른다' }; }
    return { ok: false, msg: '그런 장비가 없다' };
  };
  window.mineProcess = function (id, mode) {
    var M = mine2Init(), st = G.mine.stock || {};
    var keys = Object.keys(st).filter(function (k) { return st[k] > 0 && ITEMS[k]; });
    var fromBag = false;
    if (!keys.length) { keys = Object.keys(G.bag).filter(function (k) { return G.bag[k] > 0 && ITEMS[k] && (ITEMS[k].kind === '재료' || ITEMS[k].kind === '광물'); }); fromBag = true; }
    if (!keys.length) return { ok: false, msg: '가공할 광물이 없다' };
    var k = keys[0], n = Math.min(fromBag ? G.bag[k] : st[k], mode === '정련' ? 5 : 10);
    if (fromBag) takeItem(k, n); else st[k] -= n;
    var base = (ITEMS[k].price || 10) * n;
    var mul = mode === '정련' ? 2.2 : 1.6;
    if (M.crusher) mul += .3;
    if (chance(.12)) { mul = 1.1; }
    var value = Math.round(base * mul);
    gold(value); M.refined[mode] = (M.refined[mode] || 0) + value;
    return { ok: true, msg: (ITEMS[k].name) + ' ' + n + '을(를) ' + mode + '해 ' + value + '금화를 받았다', raw: base, value: value, mul: mul };
  };
  window.mineContractOffer = function (id) {
    var M = mine2Init(), r = { id: 'mc' + (M.contracts.length + 1), qty: 5 + rnd(10), mult: 1.3 + Math.random() * .4, day: G.day, done: 0 };
    M.contracts.push(r);
    return r;
  };
  window.mineContractFill = function (cid) {
    var M = mine2Init(), c = M.contracts.filter(function (x) { return x.id === cid; })[0];
    if (!c || c.done) return { ok: false, msg: '계약이 없다' };
    var keys = Object.keys(ITEMS).filter(function (k) { return ITEMS[k].kind === '재료' && hasItem(k, c.qty); });
    if (!keys.length) return { ok: false, msg: '낼 광물 ' + c.qty + '이(가) 모자란다' };
    takeItem(keys[0], c.qty); c.done = 1;
    var val = Math.round((ITEMS[keys[0]].price || 10) * c.qty * c.mult);
    gold(val);
    return { ok: true, msg: '계약을 채웠다 · ' + val + '금화 (시세의 ' + Math.round(c.mult * 100) + '%)' };
  };
  window.mine2Facts = function () {
    var M = mine2Init();
    return { pick: PICKS[M.pick - 1].n, power: PICKS[M.pick - 1].power, cart: M.cart, pump: M.pump, rail: M.rail, crusher: M.crusher, struck: M.struck, depth: M.depth, contracts: M.contracts.length };
  };
  ACT.mineStrikeA = function (id) { var r = mineStrike(id); toast(r.msg + (r.accident ? ' · ' + r.accident + ' 사고' : '')); render(); };
  ACT.mineGearA = function (w) { var r = mineUpgradeGear(w); toast(r.msg); render(); };
  ACT.mineProcessA = function (m) { var r = mineProcess(null, m); toast(r.msg); render(); };
  ACT.mineContractA = function (id) { var c = mineContractOffer(id); toast('납품 계약 · ' + c.qty + '개 · 시세의 ' + Math.round(c.mult * 100) + '%'); render(); };
})();
