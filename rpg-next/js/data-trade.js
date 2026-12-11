/* ── 무역: 교역품 160 · 바다/육지 시세 · 무리 짐 · 신용 ─────────── */
(function () {
  var G2 = [];
  var CATS = [
    ['향신료', ['후추', '계피', '정향', '육두구', '생강', '겨자', '고수', '팔각', '사프란', '카다몬'], 40],
    ['비단', ['비단', '명주', '능직', '금실', '은실', '깁', '모시', '삼베', '털실', '자수'], 55],
    ['도자기', ['청자', '백자', '흑자', '사기 그릇', '물병', '찻잔', '항아리', '접시', '등잔', '기와'], 35],
    ['목재', ['통나무', '널빤지', '들보', '판재', '숯', '장작', '뿌리목', '대나무', '칠목', '향나무'], 12],
    ['곡물', ['쌀', '보리', '밀', '귀리', '콩', '팥', '수수', '조', '옥수수', '메밀'], 10],
    ['소금', ['바다 소금', '바위 소금', '호수 소금', '불탄 소금', '굵은 소금', '고운 소금', '절인 소금', '약 소금'], 14],
    ['철', ['철괴', '강철괴', '주철', '단철', '철사', '철판', '못', '말발굽', '칼날', '창끝'], 30],
    ['약재', ['인삼', '당귀', '감초', '황기', '진피', '박하', '쑥', '도라지', '더덕', '약초'], 28],
    ['술', ['맥주', '과일술', '곡식술', '독한 술', '꿀술', '약주', '증류주', '묵은 술', '겨울 술'], 22],
    ['말', ['농사 말', '짐말', '전투 말', '빠른 말', '산길 말', '어린 말', '늙은 말'], 120],
    ['종이', ['두꺼운 종이', '얇은 종이', '그림 종이', '장부 종이', '편지 종이', '포장 종이'], 18],
    ['유리', ['유리병', '유리잔', '유리창', '색 유리', '두꺼운 유리', '거울'], 45],
    ['보석', ['수정', '옥', '호박', '진주', '월장석', '별가루', '달의 눈물', '붉은 보석'], 90],
    ['가죽', ['소가죽', '말가죽', '사슴가죽', '곰가죽', '뱀가죽', '비늘가죽', '털가죽'], 26],
    ['천', ['무명', '베', '털천', '깃발천', '돛천', '이불천', '행주천'], 20],
    ['기름', ['식용 기름', '등불 기름', '향 기름', '기계 기름', '바다 기름', '약 기름'], 24],
    ['꿀', ['들꿀', '숲꿀', '약꿀', '겨울꿀', '붉은 꿀', '굳은 꿀'], 30],
    ['소품', ['부채', '빗', '거울', '향로', '촛대', '장식품', '인형', '악기'], 38],
    ['먹이', ['건초', '곡식 사료', '말린 고기', '소금 생선', '말린 과일', '동물 사료'], 8],
    ['연료', ['장작', '숯', '석탄', '기름 등잔', '불씨돌', '마른 풀'], 9]
  ];
  CATS.forEach(function (c, ci) {
    c[1].forEach(function (nm, ni) {
      var id = 'tg' + ci + '_' + ni;
      var base = Math.round(c[2] * (0.7 + ((ci + ni) % 7) * 0.12));
      ITEMS[id] = { id: id, name: nm, kind: '교역품', cat: c[0], price: base, sell: Math.round(base * .8), desc: c[0] + ' 교역품. 값은 항구와 도시마다 다르다.', goods: 1, weight: 1 + (c[0] === '말' ? 5 : c[0] === '보석' ? 0 : 1) };
      G2.push(id);
    });
  });
  window.TRADE_GOODS = G2;
  window.tradeGoodName = function (id) { return ITEMS[id] ? ITEMS[id].name : id; };
  /* 시세: 항구·도시마다 다르고 날마다 오른다 */
  window.marketSeed = function (portId, good) {
    var a = 0, b = 0;
    for (var i = 0; i < portId.length; i++) a = (a * 31 + portId.charCodeAt(i)) % 9973;
    for (var j = 0; j < good.length; j++) b = (b * 17 + good.charCodeAt(j)) % 9973;
    return (a + b + G.day * 37) % 9973;
  };
  window.marketPrice = function (portId, good, buy) {
    var it = ITEMS[good]; if (!it) return 1;
    var s = marketSeed(portId, good);
    var v = it.price * (0.7 + (s % 100) / 100 * 0.8);
    var local = byId(PORTS, portId);
    if (local && local.goods.indexOf(good) >= 0) v *= .75;
    if (jobHas('상술')) v *= .95;
    if (titleEff('shop')) v *= (1 - titleEff('shop') / 100);
    return Math.max(1, Math.round(v * (buy ? 1 : .9)));
  };
  /* 알아낸 값 장부 */
  window.priceBookInit = function () { if (!G.priceBook) G.priceBook = {}; return G.priceBook; };
  window.learnPrice = function (portId, good) {
    priceBookInit();
    if (!G.priceBook[portId]) G.priceBook[portId] = {};
    G.priceBook[portId][good] = { p: marketPrice(portId, good, true), day: G.day };
  };
  window.knownPrice = function (portId, good) {
    priceBookInit();
    return G.priceBook[portId] && G.priceBook[portId][good] ? G.priceBook[portId][good] : null;
  };
  ACT.askRumor = function (portId) {
    priceBookInit();
    var goods = TRADE_GOODS;
    var g = pick(goods);
    learnPrice(portId, g);
    var wrong = chance(.25);
    if (wrong) { G.priceBook[portId][g].p = Math.round(G.priceBook[portId][g].p * (0.6 + Math.random() * .8)); G.priceBook[portId][g].wrong = 1; }
    toast('소문을 들었다 · ' + ITEMS[g].name + ' 값 ' + G.priceBook[portId][g].p + '금화' + (wrong ? ' (틀린 소문일지도)' : ''));
    advance(1); render();
  };
  /* 육지 무역로 */
  window.LAND_ROUTES = [
    { id: 'lr1', a: 'village', b: 'forest', days: 1, toll: 5, danger: 1, name: '숲길' },
    { id: 'lr2', a: 'village', b: 'canyon', days: 2, toll: 12, danger: 2, name: '돌길' },
    { id: 'lr3', a: 'canyon', b: 'capital', days: 3, toll: 30, danger: 3, name: '왕도로' },
    { id: 'lr4', a: 'capital', b: 'port', days: 2, toll: 20, danger: 2, name: '소금길' },
    { id: 'lr5', a: 'port', b: 'coast', days: 1, toll: 8, danger: 2, name: '해안길' },
    { id: 'lr6', a: 'coast', b: 'swamp', days: 2, toll: 6, danger: 3, name: '늪길' },
    { id: 'lr7', a: 'swamp', b: 'lake', days: 2, toll: 10, danger: 3, name: '물길' },
    { id: 'lr8', a: 'canyon', b: 'peaks', days: 3, toll: 25, danger: 4, name: '고갯길' },
    { id: 'lr9', a: 'capital', b: 'plains', days: 3, toll: 35, danger: 4, name: '재의 길' },
    { id: 'lr10', a: 'plains', b: 'temple', days: 1, toll: 15, danger: 5, name: '신전길' },
    { id: 'lr11', a: 'forest', b: 'tomb', days: 2, toll: 4, danger: 3, name: '무덤길' },
    { id: 'lr12', a: 'port', b: 'ruins', days: 3, toll: 22, danger: 4, name: '유적길' }
  ];
  window.landInit = function () {
    if (!G.trade) G.trade = { stock: {}, cart: 6, cartLv: 1, credit: 50, debt: 0, routes: {}, merchants: 0, goodLedger: {} };
    if (!G.trade.stock) G.trade.stock = {};
    return G.trade;
  };
  window.carryCap = function () {
    landInit();
    var c = G.trade.cart * 4;
    if (G.band) c += G.band.members.length * 2;
    if (jobHas('상술')) c += 4;
    return c;
  };
  window.carryLoad = function () {
    landInit();
    var n = 0;
    for (var g in G.trade.stock) n += G.trade.stock[g] * (ITEMS[g] ? (ITEMS[g].weight || 1) : 1);
    return n;
  };
  ACT.landBuy = function (good) {
    landInit();
    var p = marketPrice(G.place === 'port' ? 'p0' : 'c' + (G.place.length), good, true);
    if (G.trade.credit < 20) { toast('신용이 낮아 거래를 거절당했다'); return; }
    if (carryLoad() + 1 > carryCap()) { toast('짐이 너무 무겁다 · 수레를 늘려라'); return; }
    if (G.gold < p) { toast('금화가 모자란다'); return; }
    gold(-p); G.trade.stock[good] = (G.trade.stock[good] || 0) + 1;
    toast(ITEMS[good].name + '을(를) ' + p + '금화에 샀다 · 짐 ' + carryLoad() + '/' + carryCap()); render();
  };
  ACT.landSell = function (good) {
    landInit();
    if (!(G.trade.stock[good] > 0)) { toast('팔 물건이 없다'); return; }
    var p = marketPrice(G.place === 'port' ? 'p0' : 'c' + (G.place.length), good, false);
    G.trade.stock[good]--; if (G.trade.stock[good] <= 0) delete G.trade.stock[good];
    gold(p); G.trade.credit = clamp(G.trade.credit + 1, 0, 100);
    G.stats.tradeProfit = (G.stats.tradeProfit || 0) + p;
    toast(ITEMS[good].name + '을(를) ' + p + '금화에 팔았다'); render();
  };
  ACT.buyCart = function () {
    landInit();
    if (G.trade.cartLv >= 5) { toast('더 늘릴 수 없다'); return; }
    var cost = 150 * G.trade.cartLv;
    if (G.gold < cost) { toast('금화 ' + cost + '이 필요하다'); return; }
    gold(-cost); G.trade.cartLv++; G.trade.cart += 4;
    toast('수레를 늘렸다 · 짐 ' + carryCap()); render();
  };
  ACT.borrow = function () {
    landInit();
    if (G.trade.credit < 40) { toast('신용이 낮아 빌릴 수 없다'); return; }
    var amount = 200;
    G.trade.debt += Math.round(amount * 1.2); gold(amount);
    toast('금화 ' + amount + '을 빌렸다 · 갚을 돈 ' + G.trade.debt); render();
  };
  ACT.repay = function () {
    landInit();
    if (!G.trade.debt) { toast('빚이 없다'); return; }
    var pay = Math.min(G.gold, G.trade.debt);
    if (!pay) { toast('금화가 없다'); return; }
    gold(-pay); G.trade.debt -= pay; G.trade.credit = clamp(G.trade.credit + 8, 0, 100);
    toast('빚을 갚았다 · 남은 빚 ' + G.trade.debt); render();
  };
  window.tradeDaily = function () {
    landInit();
    if (G.trade.debt > 0) { G.trade.debt = Math.round(G.trade.debt * 1.02); if (chance(.2)) { G.trade.credit = clamp(G.trade.credit - 2, 0, 100); } }
  };
  /* 상인 단계 */
  window.MERCHANT_TIERS = ['행상', '좌판 장수', '상점 주인', '상단주', '대상단주', '거상'];
  window.merchantRankName = function () { var i = clamp(Math.floor((G.stats.tradeProfit || 0) / 300), 0, 5); return MERCHANT_TIERS[i]; };
  window.merchantRank = function () { return clamp(Math.floor((G.stats.tradeProfit || 0) / 300), 0, 5); };
  /* 무역품 무게로 이동 느려짐 */
  window.tradeTravelDelay = function () { var l = carryLoad(), c = carryCap(); return l > c * .7 ? 2 : l > c * .4 ? 1 : 0; };
})();
