/* ── 가게를 찾아다니며 파는 장사 ───────────────────────────
   마을의 가게를 하나하나 찾아가 물건을 권하고 값을 흥정한다. 판 물건이
   그 가게의 히트 상품이 되고, 가게가 번창하면 옆 거리와 새 가게까지 바뀐다. */
(function () {
  var SHOPTYPE = [
    { id: 'inn', n: '여관', want: ['food', 'drink'], cat: '서비스' }, { id: 'eat', n: '식당', want: ['food', 'meat', 'fish'], cat: '음식' },
    { id: 'wood', n: '목공소', want: ['wood', 'plank'], cat: '재료' }, { id: 'whole', n: '도매상', want: ['grain', 'salt', 'cloth'], cat: '교역' },
    { id: 'forge', n: '대장간', want: ['ore', 'iron', 'coal'], cat: '금속' }, { id: 'bake', n: '제빵소', want: ['grain', 'flour'], cat: '음식' },
    { id: 'herb', n: '약방', want: ['herb', 'potion'], cat: '약' }, { id: 'shop', n: '잡화점', want: ['cloth', 'candle', 'rope'], cat: '잡화' },
    { id: 'book', n: '서점', want: ['book', 'paper'], cat: '글' }, { id: 'weave', n: '방직소', want: ['fiber', 'wool'], cat: '직물' },
    { id: 'leather', n: '가죽공방', want: ['leather', 'hide'], cat: '가죽' }, { id: 'pot', n: '도자기집', want: ['clay', 'pot'], cat: '공예' },
    { id: 'jewel', n: '보석상', want: ['gem', 'silver'], cat: '보석' }, { id: 'pawn', n: '전당포', want: ['relic', 'ring'], cat: '귀중품' },
    { id: 'auction', n: '경매장', want: ['relic', 'gem', 'book'], cat: '귀중품' }, { id: 'tailor', n: '재봉소', want: ['cloth', 'silk'], cat: '직물' },
    { id: 'carpet', n: '양탄자집', want: ['wool', 'dye'], cat: '직물' }, { id: 'candle', n: '초공방', want: ['wax', 'tallow'], cat: '잡화' },
    { id: 'soap', n: '비누공방', want: ['ash', 'oil'], cat: '잡화' }, { id: 'glass', n: '유리공방', want: ['sand', 'ash'], cat: '공예' },
    { id: 'mill', n: '방앗간', want: ['grain'], cat: '음식' }, { id: 'fish', n: '생선가게', want: ['fish'], cat: '음식' },
    { id: 'butcher', n: '정육점', want: ['meat', 'hide'], cat: '음식' }, { id: 'stable', n: '마구간', want: ['hay', 'oats'], cat: '목축' },
    { id: 'alchemy', n: '연금술방', want: ['herb', 'ore', 'ash'], cat: '약' }, { id: 'magic', n: '마법 상점', want: ['crystal', 'scroll'], cat: '마법' },
    { id: 'temple', n: '신전 매점', want: ['candle', 'incense'], cat: '신앙' }, { id: 'guild', n: '길드 매점', want: ['potion', 'rope'], cat: '모험' },
    { id: 'cart', n: '행상', want: ['grain', 'salt'], cat: '교역' }, { id: 'ship', n: '배 공급소', want: ['rope', 'plank', 'salt'], cat: '해상' }
  ];
  var OWNER = ['탐욕', '수집가', '급함', '의심', '인정', '무뚝뚝'];
  var NAMES = ['김만복', '이덕수', '박영자', '최철수', '정금례', '강상돌', '조복순', '윤재석', '장미란', '임동식', '한옥분', '오기철', '서순임', '신병구', '권정례'];
  function J(n, k) { return window.josa ? josa(n, k) : n; }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; } return h >>> 0; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function chance(p) { return Math.random() < p; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function S() {
    if (!G.shop2) G.shop2 = { towns: {}, rep: 40, sold: 0, haggleWin: 0, haggleFail: 0, appraised: 0, repaired: 0, profit: 0, day: 0, log: [] };
    if (!G.shop2.towns) G.shop2.towns = {};
    if (!G.shop2.log) G.shop2.log = [];
    return G.shop2;
  }
  window.shop2Init = S;
  var MAT = { wood: '나무', plank: '널빤지', grain: '곡식', salt: '소금', cloth: '천', ore: '광석', iron: '쇠', coal: '석탄', flour: '가루', herb: '약초', potion: '물약', candle: '초', rope: '밧줄', book: '책', paper: '종이', fiber: '섬유', wool: '양털', leather: '가죽', hide: '생가죽', clay: '흙', pot: '도자기', gem: '보석', silver: '은', relic: '유물', ring: '반지', silk: '비단', dye: '염료', wax: '밀랍', tallow: '굳기름', ash: '재', oil: '기름', sand: '모래', meat: '고기', fish: '생선', hay: '건초', oats: '귀리', crystal: '수정', scroll: '두루마리', incense: '향', drink: '술', food: '식재료' };
  window.shopItemName = function (id) { var it = ITEMS[id]; return it ? it.name : (MAT[id] || '물건'); };
  window.SHOP_TYPES = SHOPTYPE;
  window.shopTown = function (cityId) {
    var s = S(); cityId = cityId || 'c0';
    if (s.towns[cityId]) return s.towns[cityId];
    var c = window.cityById ? cityById(cityId) : null;
    var size = c ? (c.size || 1) : 2;
    var n = 4 + size * 5;
    var shops = [];
    for (var i = 0; i < n; i++) {
      var t = SHOPTYPE[(hash(cityId + i) + i) % SHOPTYPE.length];
      var h = hash(cityId + '#' + i);
      shops.push({
        id: 's' + i, type: t.id, n: t.n, owner: NAMES[h % NAMES.length], person: OWNER[(h >>> 3) % OWNER.length],
        level: 1 + (h % 3), stock: 5 + (h % 15), customers: 5 + (h % 25),
        hit: '', wealth: 50 + (h % 200), mood: 40 + (h % 50), soldTo: 0
      });
    }
    s.towns[cityId] = { id: cityId, name: c ? c.name : '마을', shops: shops, street: { newShops: 0, busy: 0 }, log: [] };
    return s.towns[cityId];
  };
  function shopById(cityId, id) { return shopTown(cityId).shops.filter(function (x) { return x.id === id; })[0]; }
  window.shop2ById = shopById;

  /* ── 감정과 수선 ───────────────────────────── */
  window.shopAppraise = function (itemId) {
    if (!G.shop2.appr) G.shop2.appr = {};
    if (G.shop2.appr[itemId] !== undefined) return { ok: true, msg: '이미 감정했다 · 진짜 값 ' + Math.round(itemTrueValue(itemId)) + '금화', value: itemTrueValue(itemId) };
    var s = S(); s.appraised++;
    var h = hash('감정' + itemId + G.day);
    var fake = h % 10 === 0, cond = 0.5 + (h % 60) / 100;
    G.shop2.appr[itemId] = { fake: fake, cond: Math.round(cond * 100) / 100, value: itemTrueValue(itemId) };
    return { ok: true, msg: '감정했다 · ' + (fake ? '가짜다' : '진품이다') + ' · 상태 ' + Math.round(cond * 100) + '% · 진짜 값 ' + Math.round(itemTrueValue(itemId)) + '금화', appr: G.shop2.appr[itemId] };
  };
  function itemTrueValue(itemId) {
    var it = ITEMS[itemId]; var base = it ? (it.price || 20) : 20;
    var a = G.shop2.appr && G.shop2.appr[itemId];
    if (!a) return base * 0.7;
    return Math.round(base * (a.fake ? .25 : 1) * a.cond);
  }
  window.itemTrueValue = itemTrueValue;
  window.shopRepair = function (itemId) {
    var a = G.shop2.appr && G.shop2.appr[itemId];
    if (!a) return { ok: false, msg: '먼저 감정해야 한다' };
    if (a.fake) return { ok: false, msg: '가짜라 고쳐도 값이 없다' };
    if (a.cond >= .98) return { ok: false, msg: '이미 좋은 상태다' };
    var cost = Math.round((1 - a.cond) * 40);
    if (G.gold < cost) return { ok: false, msg: '수선비 ' + cost + '금화가 모자란다' };
    gold(-cost); a.cond = Math.min(1, a.cond + .25); G.shop2.repaired++;
    return { ok: true, msg: '수선했다 · 상태 ' + Math.round(a.cond * 100) + '% · 값 ' + itemTrueValue(itemId) + '금화', value: itemTrueValue(itemId) };
  };

  /* ── 흥정과 판매 ───────────────────────────── */
  window.shopOffer = function (cityId, shopId, itemId, ask, haggle) {
    var T = shopTown(cityId), sh = shopById(cityId, shopId), it = ITEMS[itemId];
    if (!sh || !it) return { ok: false, msg: '거래할 수 없다' };
    if (!(G.bag[itemId] > 0)) return { ok: false, msg: '가진 것이 없다' };
    var trueV = itemTrueValue(itemId);
    var a = G.shop2.appr && G.shop2.appr[itemId];
    var base = a ? trueV : Math.round((it.price || 20) * .55);
    var mul = { '탐욕': .75, '수집가': 1.15, '급함': 1.05, '의심': .85, '인정': 1, '무뚝뚝': .95 }[sh.person] || 1;
    var fit = (SHOPTYPE.filter(function (x) { return x.id === sh.type; })[0].want.indexOf(itemId) >= 0) ? 1.2 : .85;
    var cap = Math.round(base * mul * fit * (1 + sh.level * .05));
    var want = Math.max(1, Math.round(ask || cap));
    if (haggle) {
      var tol = sh.person === '탐욕' ? 1.05 : sh.person === '수집가' ? 1.3 : 1.15;
      if (want > cap * tol) {
        S().haggleFail++; S().rep = clamp(S().rep - 4, 0, 100);
        return { ok: false, msg: sh.owner + '이(가) 손을 저었다 · 너무 부른 값이다 · 명성 -4', cap: cap };
      }
      S().haggleWin++;
      cap = want;
    } else if (want > cap * 1.2) {
      return { ok: false, msg: sh.owner + '이(가) “그 값이면 못 사오” 한다 · 흥정해 보라', cap: cap };
    }
    // 판매
    G.bag[itemId]--; if (G.bag[itemId] <= 0) delete G.bag[itemId];
    gold(cap); S().sold++; S().profit += cap;
    sh.soldTo++; sh.hit = it.name; sh.stock++; sh.customers += 1; sh.wealth += Math.round(cap * .6); sh.mood = clamp(sh.mood + 4, 0, 100);
    if (sh.soldTo >= 3) { sh.level = Math.min(5, sh.level + 1); T.street.busy++; }
    // 옆 가게 손님과 새 가게
    T.shops.forEach(function (x) { if (x !== sh && chance(.5)) x.customers += 1; });
    if (sh.level >= 3 && chance(.2)) { T.street.newShops++; }
    T.log.push({ day: G.day, text: it.name + '을(를) ' + sh.n + '에 ' + cap + '금화에 팔았다' });
    S().log.push({ day: G.day, text: sh.n + '에 ' + it.name + '을(를) ' + cap + '금화에 팔았다' });
    return { ok: true, msg: it.name + '을(를) ' + sh.owner + '의 ' + sh.n + '에 ' + cap + '금화에 팔았다 · 가게가 번창한다', price: cap, cap: cap };
  };
  window.shopRep = function () { return S().rep; };
  window.shopPriceMul = function () { var r = S().rep; return r >= 70 ? .95 : r <= 30 ? 1.1 : 1; };
  window.shopAuction = function (cityId) {
    var s = S();
    if (G.gold < 40) return { ok: false, msg: '금화가 모자란다' };
    gold(-40);
    var itemId = pick(['relic', 'gem', 'book', 'ring', 'silver'].filter(function (x) { return ITEMS[x]; }));
    if (!itemId) itemId = 'potion';
    if (!G.bag[itemId]) G.bag[itemId] = 0;
    G.bag[itemId]++;
    if (chance(.35)) return { ok: true, msg: '경매에서 상자를 샀다 · 열어 보니 ' + shopItemName(itemId) + '이다', item: itemId };
    return { ok: true, msg: '경매에서 상자를 샀다 · 열어 보니 ' + shopItemName(itemId) + '이다 · 값은 모른다', item: itemId };
  };
  window.shopPawn = function (cityId, amount) {
    var s = S();
    amount = amount || 50;
    if (G.gold < amount) return { ok: false, msg: '금화가 모자란다' };
    if (s.rep < 30) return { ok: false, msg: '신용이 낮아 빌려주지 않는다' };
    gold(amount); s.debt = (s.debt || 0) + Math.round(amount * 1.2);
    return { ok: true, msg: '전당포에서 ' + amount + '금화를 빌렸다 · 갚을 돈 ' + s.debt };
  };
  window.shopRepay = function () {
    var s = S(); if (!s.debt) return { ok: false, msg: '빚이 없다' };
    var pay = Math.min(G.gold, s.debt); gold(-pay); s.debt -= pay; s.rep = clamp(s.rep + 3, 0, 100);
    return { ok: true, msg: '빚 ' + pay + '을(를) 갚았다' };
  };
  window.shopDay = function () {
    var s = S(); if (s.day === G.day) return [];
    s.day = G.day;
    Object.keys(s.towns).forEach(function (id) {
      var T = s.towns[id];
      T.shops.forEach(function (sh) {
        sh.customers = Math.max(1, sh.customers + (chance(.5) ? 1 : -1));
        if (sh.customers > 30 && chance(.2)) { sh.level = Math.min(5, sh.level + 1); T.street.busy++; }
        if (sh.customers < 5 && chance(.2)) { sh.level = Math.max(1, sh.level - 1); }
      });
      if (T.street.newShops >= 1 && chance(.15)) {
        var t = SHOPTYPE[rnd(SHOPTYPE.length)];
        T.shops.push({ id: 's' + T.shops.length, type: t.id, n: t.n, owner: pick(NAMES), person: pick(OWNER), level: 1, stock: 5, customers: 3, hit: '', wealth: 50, mood: 50, soldTo: 0 });
        T.street.newShops--; T.log.push({ day: G.day, text: '새 ' + t.n + '이(가) 문을 열었다' });
      }
    });
    return [];
  };
  window.shopFacts = function () {
    var s = S(), shops = 0, thriving = 0, news = 0;
    Object.keys(s.towns).forEach(function (id) { var T = s.towns[id]; shops += T.shops.length; thriving += T.shops.filter(function (x) { return x.level >= 3; }).length; news += T.street.newShops; });
    return { towns: Object.keys(s.towns).length, shops: shops, thriving: thriving, newShops: news, rep: s.rep, sold: s.sold, haggleWin: s.haggleWin, haggleFail: s.haggleFail, appraised: s.appraised, repaired: s.repaired, profit: s.profit, debt: s.debt || 0 };
  };

  /* 화면 */
  function head(t) { return '<div class="pad"><div class="sechead"><span>' + t + '</span></div>'; }
  VIEWS.shop2 = function (sc) {
    var ids = Object.keys((G.dev && G.dev.cities) || {});
    if (!ids.length) { devDay(); ids = Object.keys(G.dev.cities); }
    var cid = UI.shopCity || ids[0] || 'c0', T = shopTown(cid), F = shopFacts();
    var bag = Object.keys(G.bag || {}).filter(function (k) { return G.bag[k] > 0 && ITEMS[k]; });
    sc.innerHTML = head('가게를 찾아다니며 판다') +
      '<div class="small">가게마다 사는 물건과 성격이 다르다. 판 물건이 그 가게의 히트 상품이 되고, 가게가 번창하면 옆 거리와 새 가게가 바뀐다.</div>' +
      '<div class="card"><h3>마을</h3><div class="grid2 mt6">' + ids.slice(0, 10).map(function (id) {
        return '<button class="btn sm ' + (cid === id ? 'gold' : '') + '" onclick="A(\'shopCityNow\',\'' + id + '\')">' + (G.dev.cities[id].name) + '<br><span class="small">가게 ' + shopTown(id).shops.length + '곳</span></button>';
      }).join('') + '</div></div>' +
      '<div class="card"><h3>' + T.name + ' · 가게 ' + T.shops.length + '곳</h3><div class="small">번창한 가게 ' + F.thriving + ' · 새로 생긴 가게 ' + F.newShops + ' · 명성 ' + F.rep + ' · 판 횟수 ' + F.sold + ' · 이익 ' + F.profit + '</div></div>' +
      '<div class="card"><h3>가진 물건</h3>' + (bag.length ? bag.map(function (k) {
        return '<div class="row between mt6"><span>' + shopItemName(k) + ' ' + G.bag[k] + '<br><span class="small">감정 ' + (G.shop2.appr && G.shop2.appr[k] ? '함 · 진짜 값 ' + itemTrueValue(k) : '안 함 · 값이 낮게 잡힌다') + '</span></span><span><button class="btn sm" onclick="A(\'shopApprNow\',\'' + k + '\')">감정</button><button class="btn sm" onclick="A(\'shopRepairNow\',\'' + k + '\')">수선</button></span></div>';
      }).join('') : '<div class="small">가진 물건이 없다</div>') + '</div>' +
      T.shops.slice(0, 12).map(function (sh) {
        var t = SHOPTYPE.filter(function (x) { return x.id === sh.type; })[0];
        return '<div class="card"><div class="row between"><h3>' + sh.n + ' · ' + sh.owner + '</h3><span class="pill">' + sh.person + ' · ' + sh.level + '단계</span></div>' +
          '<div class="small">찾는 것 · ' + t.want.map(function (w) { return shopItemName(w); }).join(' · ') + '</div>' +
          '<div class="small">손님 ' + sh.customers + ' · 히트 상품 ' + (sh.hit || '없음') + ' · 재산 ' + sh.wealth + '</div>' +
          (bag.length ? '<div class="grid2 mt6">' + bag.slice(0, 2).map(function (k) { return '<button class="btn sm" onclick="A(\'shopSellNow\',\'' + sh.id + '\',\'' + k + '\')">' + shopItemName(k) + '을(를) 판다</button>'; }).join('') + '</div>' : '') +
          '<button class="btn sm mt6" onclick="A(\'shopHaggleNow\',\'' + sh.id + '\')">값을 불러 흥정한다</button></div>';
      }).join('') +
      '<div class="card"><h3>경매와 전당포</h3><div class="grid2 mt6"><button class="btn sm" onclick="A(\'shopAuctionNow\')">경매 상자를 산다 (40)</button><button class="btn sm" onclick="A(\'shopPawnNow\')">전당포에서 50을 빌린다</button><button class="btn sm" onclick="A(\'shopRepayNow\')">빚을 갚는다</button></div>' +
      '<div class="small mt6">흥정 성공 ' + F.haggleWin + ' · 실패 ' + F.haggleFail + ' · 빚 ' + F.debt + '</div></div>' +
      (T.log.length ? '<div class="card"><h3>거리 소식</h3>' + T.log.slice(-6).reverse().map(function (l) { return '<div class="small mb6">' + l.day + '일째 · ' + l.text + '</div>'; }).join('') + '</div>' : '') +
      '<button class="btn ghost wide mt10" onclick="go(\'village\')">돌아간다</button>';
  };
  ACT.shopCityNow = function (id) { UI.shopCity = id; render(); };
  ACT.shopApprNow = function (k) { var r = shopAppraise(k); toast(r.msg); render(); };
  ACT.shopRepairNow = function (k) { var r = shopRepair(k); toast(r.msg); render(); };
  ACT.shopSellNow = function (id, k) { var T = shopTown(UI.shopCity), sh = shopById(UI.shopCity, id); var ask = itemTrueValue(k); var r = shopOffer(UI.shopCity, id, k, ask, false); toast(r.msg); render(); };
  ACT.shopHaggleNow = function (id) {
    var bag = Object.keys(G.bag || {}).filter(function (k) { return G.bag[k] > 0 && ITEMS[k]; });
    if (!bag.length) { toast('가진 물건이 없다'); return; }
    var k = bag[0]; var sh = shopById(UI.shopCity, id);
    var r = shopOffer(UI.shopCity, id, k, Math.round(itemTrueValue(k) * 1.25), true);
    toast(r.msg); render();
  };
  ACT.shopAuctionNow = function () { var r = shopAuction(UI.shopCity); toast(r.msg); render(); };
  ACT.shopPawnNow = function () { var r = shopPawn(UI.shopCity, 50); toast(r.msg); render(); };
  ACT.shopRepayNow = function () { var r = shopRepay(); toast(r.msg); render(); };
})();
