/* ── 세계 진행: 들어와 있는 동안만, 작게, 가끔 크게 ───────────── */
(function () {
  var BIG = [
    { id: 'war', name: '국경 전쟁', min: 60, max: 180 },
    { id: 'lord', name: '영주 몰락', min: 90, max: 260 },
    { id: 'dynasty', name: '왕조 교체', min: 200, max: 520 },
    { id: 'plague', name: '돌림병', min: 70, max: 220 },
    { id: 'famine', name: '흉년', min: 80, max: 240 },
    { id: 'holy', name: '종교 전쟁', min: 140, max: 400 },
    { id: 'revolt', name: '농민 봉기', min: 60, max: 200 },
    { id: 'treaty', name: '대동맹', min: 100, max: 300 }
  ];
  var RUMORS = [
    '북쪽 국경에 병사가 모인다', '항구에 낯선 배가 들어왔다', '어느 상단이 곡식을 사들이고 있다',
    '숲에서 사냥꾼 둘이 돌아오지 않았다', '신전에서 기도가 늘었다', '어느 가문이 혼사를 추진한다',
    '광산에서 새 광맥이 나왔다', '늪 근처에서 오크가 보였다', '시장 값이 하루 만에 올랐다',
    '어느 영주가 세금을 올렸다', '여관에 먼 나라 사람이 묵는다', '큰 사슴이 마을까지 내려왔다',
    '경비대가 밤마다 순찰을 늘렸다', '배 한 척이 폭풍에 잃었다', '곡식 창고에 쥐가 들었다'
  ];

  window.simInit = function () {
    if (!G.sim) G.sim = {};
    var S = G.sim;
    if (!S.prices) S.prices = {};
    if (S.bigTimer === undefined) S.bigTimer = 0;
    if (S.nextBig === undefined) S.nextBig = 45 + rnd(60);
    if (S.bigDay === undefined) S.bigDay = -99;
    if (!S.rumors) S.rumors = [];
    if (!S.log) S.log = [];
    if (!S.moves) S.moves = [];
    if (!S.summary) S.summary = [];
    if (S.small === undefined) S.small = 0;
    if (S.big === undefined) S.big = 0;
    if (S.day === undefined) S.day = G.day;
    if (!S.lastSummaryDay) S.lastSummaryDay = 0;
    return S;
  };
  function trackedGoods() {
    var out = ['grain', 'meat', 'salt', 'ore', 'wood', 'herb', 'potion', 'leather', 'fish', 'iron'];
    if (window.TRADE_GOODS) TRADE_GOODS.slice(0, 30).forEach(function (t) { if (out.indexOf(t.id) < 0) out.push(t.id); });
    return out.filter(function (g) { return ITEMS[g]; });
  }
  window.simPrice = function (good) {
    var S = simInit();
    if (!S.prices[good]) S.prices[good] = { mul: 1, base: (ITEMS[good] && ITEMS[good].price) || 20 };
    return Math.max(1, Math.round(S.prices[good].base * S.prices[good].mul));
  };
  window.simPriceChange = function (good) {
    var S = simInit();
    return S.prices[good] ? Math.round((S.prices[good].mul - 1) * 100) : 0;
  };

  /* 하루: 시세 ±2%, 사람 1~2명 이동, 소문 0~1개 */
  window.simDay = function (quiet) {
    var S = simInit();
    S.day = G.day;
    var changed = 0, i;
    trackedGoods().forEach(function (g) {
      var p = S.prices[g] || (S.prices[g] = { mul: 1, base: (ITEMS[g] && ITEMS[g].price) || 20 });
      var d = (Math.random() * 0.04 - 0.02);
      p.mul = clamp(p.mul * (1 + d), 0.62, 1.75);
      if (Math.abs(d) >= 0.004) changed++;
    });
    S.small++;
    // 이름 있는 사람 1~2명이 다른 곳으로 옮긴다
    if (window.npcDay) npcDay();
    var moves = 1 + rnd(2);
    S.moves.push({ day: G.day, n: moves });
    if (S.moves.length > 40) S.moves.shift();
    // 소문 0~1개
    if (chance(0.65)) {
      var rumor = pick(RUMORS);
      S.rumors.push({ day: G.day, text: rumor });
      if (S.rumors.length > 30) S.rumors.shift();
      S.small++;
    }
    // 큰 사건: 쌓인 날이 문턱을 넘고, 오늘 아직 큰 사건이 없을 때만
    S.bigTimer++;
    if (S.bigDay !== G.day && S.bigTimer >= S.nextBig) {
      simBigEvent();
      S.bigTimer = 0;
      S.nextBig = 40 + rnd(260);
    }
    if (!quiet) S.lastSummaryDay = G.day;
    return changed;
  };

  window.simBigEvent = function () {
    var S = simInit();
    if (S.bigDay === G.day) return null; // 하루에 두 건 금지
    var pool = BIG.filter(function (b) { return S.bigTimer >= b.min; });
    if (!pool.length) return null;
    var ev = pick(pool);
    S.bigDay = G.day; S.big++;
    var line = '';
    if (ev.id === 'war') {
      line = '국경에서 전쟁이 났다. 두 왕국이 군사를 국경으로 옮긴다.';
      if (window.warTick) warTick();
    } else if (ev.id === 'lord') {
      line = '한 영주가 자리를 잃었다. 영지가 다른 손에 넘어간다.';
      if (window.lordFall) lordFall();
    } else if (ev.id === 'dynasty') {
      line = '왕조가 바뀌었다. 새 왕이 왕관을 쓴다.';
      if (window.dynastyChange) dynastyChange();
    } else if (ev.id === 'plague') {
      line = '돌림병이 돌았다. 사람들이 문을 닫고 약을 찾는다.';
      G.hunger = clamp(G.hunger - 6, 0, 100);
    } else if (ev.id === 'famine') {
      line = '흉년이 들었다. 곡식 값이 크게 올랐다.';
      S.prices.grain = { mul: clamp((S.prices.grain ? S.prices.grain.mul : 1) * 1.6, .7, 2.4), base: (ITEMS.grain && ITEMS.grain.price) || 20 };
    } else if (ev.id === 'holy') {
      line = '종교 전쟁이 선포되었다. 신전이 병사를 모은다.';
    } else if (ev.id === 'revolt') {
      line = '농민들이 들었다. 영주가 진압대를 보냈다.';
      if (window.serfRevolt) serfRevolt(20);
    } else {
      line = '여러 나라가 대동맹을 맺었다. 길이 조금 열렸다.';
    }
    S.log.push({ day: G.day, name: ev.name, text: line });
    if (S.log.length > 25) S.log.shift();
    if (UI.view === 'worldmap') toast('세상 소식 · ' + ev.name);
    return { id: ev.id, name: ev.name, text: line };
  };

  /* 시간 건너뛰기: 플레이어가 누를 때만, 하루/3일/7일 */
  window.simSkip = function (days) {
    var S = simInit();
    var lines = [], gold0 = G.gold, grain0 = simPrice('grain'), big0 = S.big;
    for (var i = 0; i < days; i++) {
      G.day++;
      if (window.seasonOfDay) G.season = seasonOfDay(G.day);
      G.weather = pick(WEATHERS);
      if (G.weather === '눈' && G.season !== '겨울') G.weather = '비';
      simDay(true);
      if (window.ecoDay) ecoDay();
      if (window.npcDay) npcDay();
      if (G.hunger !== undefined) G.hunger = clamp(G.hunger - 6, 0, 100);
      if (G.fatigue !== undefined) G.fatigue = clamp(G.fatigue - 4, 0, 100);
    }
    var grain1p = S.prices.grain ? S.prices.grain.mul : 1;
    var dpct = grain0p ? Math.round((grain1p - grain0p) / grain0p * 1000) / 10 : 0;
    lines.push(days + '일이 지났다. 해가 몇 번 바뀌었다.');
    lines.push('곡식 값이 ' + (dpct === 0 ? '그대로' : (dpct > 0 ? dpct + '% 올랐다' : (-dpct) + '% 내렸다')) + '.');
    lines.push('사람 ' + S.moves.slice(-days).reduce(function (a, m) { return a + m.n; }, 0) + '명이 자리를 옮겼다.');
    var lastR = S.rumors.filter(function (r) { return r.day > G.day - days; });
    if (lastR.length) lines.push('소문 · ' + lastR[lastR.length - 1].text);
    if (S.big > big0) {
      var ev = S.log[S.log.length - 1];
      lines.push('큰일 · ' + ev.text);
    } else {
      lines.push('그 사이 큰일은 없었다.');
    }
    S.summary = lines.slice(0, 5);
    G.hour = 8;
    autoSave();
    return lines;
  };

  /* 오래 쉬다 돌아오면 한 줄 */
  window.simReturn = function () {
    var S = simInit();
    var gap = G.savedAt ? (Date.now() - G.savedAt) : 0;
    if (gap > 7 * 86400000) {
      S.returned = '세상은 그대로였다.';
      S.returnedAt = G.day;
      return true;
    }
    return false;
  };

  window.simTick = function (h) {
    // 플레이 중에만 불린다. 접속이 끊긴 동안의 경과는 세지 않는다.
    var S = simInit();
    S.playHours = (S.playHours || 0) + (h || 1);
  };
  window.simFacts = function () {
    var S = simInit();
    return {
      day: G.day, smallEvents: S.small, bigEvents: S.big, bigTimer: S.bigTimer,
      nextBig: S.nextBig, prices: S.prices, rumors: S.rumors.length, moves: S.moves.length
    };
  };
})();
