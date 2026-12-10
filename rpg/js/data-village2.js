/* ── 마을 살림 · 특산품 · 지역 간 교역 ─────────────────── */
(function () {
  var SPEC = {
    '수도': ['향', '성수', '필사본', '비단', '금세공', '약'],
    '항구 도시': ['소금', '건어물', '후추', '산호', '밧줄', '외래 천'],
    '광산 도시': ['은', '구리', '석탄', '보석', '철', '수정'],
    '농업 도시': ['곡식', '빵', '맥주', '꿀', '치즈', '채소'],
    '국경 성채': ['무기', '말', '가죽', '붕대', '화살', '말편자'],
    '사막 교역 도시': ['향신료', '모래유리', '대추', '천', '물', '소금'],
    '설원 마을': ['얼음', '모피', '기름', '훈제고기', '장작', '눈신'],
    '수상 도시': ['생선', '밧줄', '조개', '갈대', '물고기절임', '배 부품'],
    '폐허 도시': ['유물', '재의 가루', '낡은 책', '뼈', '녹슨 쇠', '버섯'],
    '신전 도시': ['향', '성수', '필사본', '축복초', '치유약', '성표'],
    '자유 도시': ['천', '옷', '염료', '술', '장신구', '책'],
    '도적 소굴': ['밀수품', '독', '훔친 것', '가짜 표', '암시장 약', '사슬'],
    '어촌': ['소금', '건어물', '그물', '조개', '기름', '밧줄'],
    '유목 마을': ['말', '치즈', '가죽', '양털', '젖', '안장'],
    '광야 초소': ['물', '말', '가죽', '말편자', '건초', '창']
  };
  var BASE = { '소금': 6, '철': 12, '은': 30, '곡식': 7, '가죽': 10, '생선': 5, '목재': 8, '약초': 9, '술': 14, '천': 18, '말': 120, '도자기': 14, '보석': 80, '재의 가루': 15, '얼음': 8, '꿀': 20, '향': 25, '성수': 22, '필사본': 60, '비단': 55, '금세공': 90, '약': 18, '건어물': 7, '후추': 35, '산호': 40, '밧줄': 9, '외래 천': 45, '구리': 14, '석탄': 8, '수정': 34, '빵': 5, '맥주': 8, '치즈': 12, '채소': 4, '무기': 45, '붕대': 6, '화살': 4, '말편자': 10, '향신료': 30, '모래유리': 28, '대추': 10, '물': 2, '모피': 26, '기름': 12, '훈제고기': 12, '장작': 4, '눈신': 18, '조개': 4, '갈대': 3, '물고기절임': 6, '배 부품': 40, '유물': 70, '낡은 책': 30, '뼈': 5, '녹슨 쇠': 4, '버섯': 6, '축복초': 15, '치유약': 25, '성표': 40, '옷': 26, '염료': 16, '장신구': 50, '책': 35, '밀수품': 35, '독': 24, '훔친 것': 20, '가짜 표': 30, '암시장 약': 30, '사슬': 12, '그물': 14, '양털': 9, '젖': 6, '안장': 30, '건초': 3, '창': 20 };
  window.SPEC_BY_KIND = SPEC;
  window.specId = function (name) {
    if (ITEMS[name]) return name;
    for (var id in ITEMS) if (ITEMS[id].name === name) return id;
    return null;
  };
  window.specItem = function (name) {
    var id = specId(name);
    if (id) return ITEMS[id];
    var nid = 'vsp' + Object.keys(ITEMS).length;
    ITEMS[nid] = { id: nid, name: name, kind: '재료', cat: '특산품', price: BASE[name] || 10, desc: name + ' · 그 지방에서 나는 물건.' };
    return ITEMS[nid];
  };
  window.citySpecs = function (city) {
    var list = SPEC[city.kind] || SPEC['농업 도시'];
    var out = [list[0]];
    out.push(list[(city.name.length + 1) % list.length]);
    out.push(list[(city.name.length + 3) % list.length]);
    out = out.filter(function (v, i) { return out.indexOf(v) === i; });
    return out;
  };
  window.tradeInit = function () {
    if (!G.trade2) G.trade2 = { sold: {}, seen: 0 };
    if (!G.trade2.sold) G.trade2.sold = {};
    return G.trade2;
  };
  function cityDist(a, b) { return 20 + Math.abs((a.region || '').length - (b.region || '').length) * 30 + Math.abs(a.id.slice(1) - b.id.slice(1)) % 40 * 3; }
  window.goodPrice = function (city, name, side) {
    var T = tradeInit(), it = specItem(name), base = it.price || BASE[name] || 10;
    var specs = citySpecs(city), local = specs.indexOf(name) >= 0;
    var mul = local ? .72 : 1.2;
    // 멀리 있는 도시일수록 특산품이 비싸다
    if (!local) mul += (city.id.slice(1) % 5) * .06;
    // 많이 팔면 값이 내린다
    var sold = (T.sold[name] || 0);
    if (side === 'sell') mul *= Math.max(.5, 1 - sold * .05);
    // 계절
    if (G.season === '겨울' && ['곡식', '채소', '약초', '빵'].indexOf(name) >= 0) mul *= 1.25;
    if (G.season === '가을' && ['곡식', '빵', '맥주', '꿀'].indexOf(name) >= 0) mul *= .85;
    var p = Math.max(1, Math.round(base * mul));
    return side === 'buy' ? p : Math.max(1, Math.round(p * .82));
  };
  window.tradeRun = function (cityId, name, qty) {
    tradeInit();
    var city = cityById(cityId); if (!city) return { ok: false, msg: '도시가 없다' };
    var b = goodPrice(city, name, 'buy'), s = goodPrice(city, name, 'sell');
    return { buy: b, sell: s, qty: qty || 1, local: citySpecs(city).indexOf(name) >= 0 };
  };
  window.tradeBuy = function (cityId, name, qty) {
    var city = cityById(cityId), it = specItem(name), T = tradeInit();
    var price = goodPrice(city, name, 'buy') * (qty || 1);
    if (G.gold < price) return { ok: false, msg: '금화가 모자란다 (' + price + ')' };
    gold(-price); addItem(it.id, qty || 1);
    return { ok: true, msg: it.name + ' ' + (qty || 1) + '개를 ' + price + '금화에 샀다', price: price, item: it.id };
  };
  window.tradeSell = function (cityId, name, qty) {
    var city = cityById(cityId), it = specItem(name), T = tradeInit();
    if (!hasItem(it.id, qty || 1)) return { ok: false, msg: it.name + '이(가) 모자란다' };
    var price = goodPrice(city, name, 'sell') * (qty || 1);
    takeItem(it.id, qty || 1); gold(price);
    T.sold[name] = (T.sold[name] || 0) + (qty || 1);
    return { ok: true, msg: it.name + ' ' + (qty || 1) + '개를 ' + price + '금화에 팔았다', price: price };
  };
  window.tradeProfit = function (fromId, toId, name, qty) {
    var a = cityById(fromId), b = cityById(toId);
    if (!a || !b) return null;
    qty = qty || 1;
    var buy = goodPrice(a, name, 'buy') * qty;
    var sell = goodPrice(b, name, 'sell') * qty;
    var dist = cityDist(a, b), transport = Math.round(dist * .12 * qty);
    var risk = Math.round(sell * .05);
    return { buy: buy, sell: sell, transport: transport, risk: risk, profit: sell - buy - transport - risk, dist: dist };
  };
  /* 마을 일: 여덟 가지 */
  window.villageInit = function () {
    if (!G.vil) G.vil = { worked: 0, rumors: 0, festival: 0, repaired: 0, petitioned: 0 };
    return G.vil;
  };
  window.villageWork = function (kind) {
    villageInit();
    advance(2);
    var pay = { '운반': 8, '수확': 6, '청소': 4, '광산': 12, '어장': 9, '소금밭': 7, '심부름': 5 }[kind] || 5;
    pay += rnd(5);
    gold(pay); G.vil.worked++;
    G.fatigue = clamp(G.fatigue + 10, 0, 100);
    return { ok: true, msg: kind + ' 품팔이를 해서 ' + pay + '금화를 받았다' };
  };
  window.villageInn = function () {
    if (G.gold < 6) return { ok: false, msg: '6금화가 모자란다' };
    gold(-6); G.hp = hpMax(); G.mp = mpMax(); G.fatigue = 0; advance(8);
    return { ok: true, msg: '여관에서 잤다 · 기운이 돌아왔다' };
  };
  window.villageTavern = function () {
    if (G.gold < 3) return { ok: false, msg: '3금화가 모자란다' };
    gold(-3); advance(1);
    var r = (G.sim && G.sim.rumors.length) ? G.sim.rumors[G.sim.rumors.length - 1].text : '요즘은 조용하다';
    G.vil.rumors++;
    return { ok: true, msg: '술을 마시며 소문을 들었다 · ' + r };
  };
  window.villageService = function (kind) {
    var cost = { '목욕': 3, '이발': 4, '옷수선': 5, '말먹이': 4, '수리': 10 }[kind] || 3;
    if (G.gold < cost) return { ok: false, msg: cost + '금화가 모자란다' };
    gold(-cost); advance(1);
    if (kind === '수리') { G.vil.repaired++; for (var id in G.dur || {}) if (G.dur[id] < 100) { G.dur[id] = 100; break; } }
    return { ok: true, msg: kind + '을(를) 했다' };
  };
  window.villageCraftOrder = function (kind) {
    var cost = { '빵': 4, '술': 6, '옷': 20, '무기': 35, '치료': 12 }[kind] || 5;
    if (G.gold < cost) return { ok: false, msg: cost + '금화가 모자란다' };
    gold(-cost);
    if (kind === '치료') { G.hp = hpMax(); return { ok: true, msg: '치료를 받았다' }; }
    if (kind === '빵') addItem('bread', 2);
    else if (kind === '술') addItem('beer', 2);
    else if (kind === '옷') addItem('vspcloth', 1);
    return { ok: true, msg: kind + '을(를) 맞췄다' };
  };
  window.villageEvent = function () {
    var roll = rnd(4), out = '';
    if (roll === 0) { out = '장이 섰다. 값이 조금 내렸다.'; if (G.trade2) G.trade2.sold = {}; }
    else if (roll === 1) { out = '축제가 열려 사람들이 모였다.'; G.vil.festival++; G.rep['마을'] = clamp((G.rep['마을'] || 0) + 2, -100, 100); }
    else if (roll === 2) { out = '재판이 열렸다. 사람들이 법정으로 모였다.'; }
    else { out = '장례가 있었다. 마을이 조용했다.'; }
    advance(2);
    return { ok: true, msg: out };
  };
  ACT.vilWork = function (k) { var r = villageWork(k); toast(r.msg); render(); };
  ACT.vilInn = function () { var r = villageInn(); toast(r.msg); render(); };
  ACT.vilTavern = function () { var r = villageTavern(); toast(r.msg); render(); };
  ACT.vilService = function (k) { var r = villageService(k); toast(r.msg); render(); };
  ACT.vilCraft = function (k) { var r = villageCraftOrder(k); toast(r.msg); render(); };
  ACT.vilEvent = function () { var r = villageEvent(); toast(r.msg); render(); };
  /* 도시 교역: 사기·팔기·이익 계산 */
  ACT.cityTrade = function (id) {
    var c = cityById(id); if (!c) return;
    var specs = citySpecs(c);
    var other = cityById('c' + ((+id.slice(1) + 7) % 300));
    modal('<h3>' + c.name + ' · ' + c.kind + '</h3><p class="lead">주 특산물 · ' + specs.join(' · ') + '<br>사는 값은 싸고, 같은 곳에서 되팔면 손해다.</p>' +
      specs.map(function (n) {
        var b = goodPrice(c, n, 'buy'), s = goodPrice(c, n, 'sell');
        var prof = other ? tradeProfit(id, other.id, n, 5) : null;
        return '<div class="card"><div class="row between"><h3>' + n + '</h3><span class="pill">사기 ' + b + ' · 팔기 ' + s + '</span></div>' +
          (prof ? '<div class="small">' + other.name + '까지 가면 예상 순이익 ' + prof.profit + ' (판값 ' + prof.sell + ' − 산값 ' + prof.buy + ' − 운반 ' + prof.transport + ' − 위험 ' + prof.risk + ')</div>' : '') +
          '<div class="grid3 mt6"><button class="btn sm" onclick="closeModal();A(\'cityBuyA\',\'' + id + '\',\'' + n + '\',5)">5개 산다</button><button class="btn sm" onclick="closeModal();A(\'citySellA\',\'' + id + '\',\'' + n + '\',5)">5개 판다</button><button class="btn sm" onclick="closeModal();A(\'farTradeA\',\'' + id + '\',\'' + n + '\')">먼 곳 값 보기</button></div></div>';
      }).join('') + '<button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>');
  };
  ACT.cityBuyA = function (id, n, q) { var r = tradeBuy(id, n, q); toast(r.msg); render(); };
  ACT.citySellA = function (id, n, q) { var r = tradeSell(id, n, q); toast(r.msg); render(); };
  ACT.farTradeA = function (id, n) {
    var a = cityById(id), rows = [];
    for (var i = 1; i <= 5; i++) { var b = cityById('c' + (+id.slice(1) + i * 7) % 300); if (b) rows.push({ city: b, p: tradeProfit(id, b.id, n, 5) }); }
    rows.sort(function (x, y) { return y.p.profit - x.p.profit; });
    modal('<h3>' + n + '을(를) 팔 곳</h3>' + rows.map(function (r) {
      return '<div class="card"><div class="row between"><h3>' + r.city.name + '</h3><span class="pill ' + (r.p.profit > 0 ? 'ok' : 'hot') + '">순이익 ' + r.p.profit + '</span></div><div class="small">' + r.city.kind + ' · ' + r.p.dist + '리 · 판값 ' + r.p.sell + ' · 운반 ' + r.p.transport + ' · 위험 ' + r.p.risk + '</div>' +
        '<button class="btn sm mt6" onclick="closeModal();A(\'citySellA\',\'' + r.city.id + '\',\'' + n + '\',5)">여기서 판다</button></div>';
    }).join('') + '<button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>');
  };
})();
