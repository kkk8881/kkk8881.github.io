/* ── 살아 있는 세계: 시간 → 날씨 → 농사 → 값 → 사람 → 소문 → 영주 ──
   아무것도 하지 않아도 마을이 움직인다. 문 여닫는 시각, 장날·축제일·
   세금 날·재판 날, 불·병·흉년·도적, 편지가 오가는 속도까지 이어진다. */
(function () {
  var PLACES = ['village', 'domain', 'port', 'capital', 'canyon', 'peaks', 'forest', 'plains', 'coast', 'swamp', 'ruins'];
  function J(n, k) { return window.josa ? josa(n, k) : n; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function chance(p) { return Math.random() < p; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  window.lifeInit = function () {
    if (!G.life2) G.life2 = { places: {}, day: 0, events: [], letters: [], log: [], lastRumor: 0, taxDay: 0, courtDay: 0, festival: 0 };
    if (!G.life2.places) G.life2.places = {};
    if (!G.life2.events) G.life2.events = [];
    if (!G.life2.letters) G.life2.letters = [];
    if (!G.life2.log) G.life2.log = [];
    return G.life2;
  };
  window.lifePlace = function (place) {
    var L = lifeInit(); place = place || G.place || 'village';
    if (!L.places[place]) {
      var h = 0; for (var i = 0; i < place.length; i++) h = (h * 31 + place.charCodeAt(i)) % 1000;
      L.places[place] = {
        id: place, name: (REG[place] ? REG[place].name : place), pop: 40 + h % 160, houses: 12 + h % 40,
        wells: 1 + h % 3, sick: 0, fireRisk: 10 + h % 20, beggars: 1 + h % 5, graves: 2 + h % 9,
        mood: 45 + h % 30, food: 30 + h % 40, prices: 100, shops: 6 + h % 10, lastVisit: 0,
        snapshot: null, built: 0, ruined: 0, lastEvent: '', letters: 0
      };
    }
    return L.places[place];
  };
  window.lifeCalendar = function (day) {
    day = day || G.day;
    return {
      market: day % 10 === 0, festival: day % 30 === 0, tax: day % 30 === 5, court: day % 15 === 0,
      marketName: day % 10 === 0 ? '장날' : '', festivalName: day % 30 === 0 ? '축제일' : '',
      taxName: day % 30 === 5 ? '세금 날' : '', courtName: day % 15 === 0 ? '재판 날' : ''
    };
  };
  window.lifeShopHours = function (hour) {
    hour = hour == null ? G.hour : hour;
    return {
      shop: hour >= 7 && hour < 20, tavern: hour >= 16 || hour < 2, temple: hour >= 6 && hour < 18,
      market: hour >= 6 && hour < 15, forge: hour >= 8 && hour < 19,
      note: hour < 6 ? '모두 문을 닫았다' : hour < 7 ? '빵집만 불이 켜졌다' : hour < 20 ? '가게가 문을 열었다' : hour < 23 ? '주점과 여관만 열었다' : '거리가 비었다'
    };
  };

  window.lifeDay = function () {
    var L = lifeInit(), lines = [];
    if (L.day === G.day) return lines;
    L.day = G.day;
    var cal = lifeCalendar(G.day);
    // 날씨가 농사와 값을 흔든다
    var weatherMul = G.weather === '비' ? 1.1 : G.weather === '눈' ? .7 : G.weather === '안개' ? .9 : G.weather === '바람' ? .95 : 1;
    var seasonMul = G.season === '여름' ? 1.15 : G.season === '가을' ? 1.25 : G.season === '겨울' ? .65 : 1;
    var harvest = weatherMul * seasonMul;
    var places = Object.keys(L.places);
    if (!L.places[G.place]) lifePlace(G.place);
    places = Object.keys(L.places);
    places.slice(0, 24).forEach(function (id) {
      var p = L.places[id];
      // 곡식·인구
      p.food += Math.round(p.pop * .04 * harvest) - Math.round(p.pop * .035);
      if (p.food < 0) { p.food = 0; p.pop = Math.max(10, p.pop - 1 - rnd(3)); p.mood = clamp(p.mood - 5, 0, 100); p.lastEvent = '흉년'; }
      else if (p.food > 60) p.pop += chance(.3) ? 1 : 0;
      // 집이 서고 허물어진다
      if (chance(.12)) { p.houses++; p.built++; }
      if (chance(.06) && p.houses > 6) { p.houses--; p.ruined++; }
      // 병·불·도적·장례
      if (chance(.03 + (G.weather === '비' ? .03 : 0))) {
        p.sick += 1 + rnd(3); p.mood = clamp(p.mood - 2, 0, 100);
        if (p.sick > 6 && chance(.2)) {
          p.pop = Math.max(10, p.pop - 2); p.graves++; p.lastEvent = '병이 돌았다';
          lines.push(p.name + '에 병이 돌아 사람이 죽었다 · 장례가 열렸다');
        }
      } else if (p.sick > 0) p.sick = Math.max(0, p.sick - 1);
      if (chance(.02 + p.fireRisk / 2000)) {
        p.houses = Math.max(3, p.houses - 1); p.fireRisk = clamp(p.fireRisk + 3, 5, 60);
        p.lastEvent = '불이 났다'; lines.push(p.name + '에 불이 나 집 한 채가 탔다');
      } else p.fireRisk = clamp(p.fireRisk - .2, 5, 60);
      if (chance(.025) && (G.hour >= 20 || G.hour < 6)) {
        p.food = Math.max(0, p.food - 3); p.mood = clamp(p.mood - 2, 0, 100);
        p.lastEvent = '도적이 들었다'; lines.push(p.name + '에 밤도적이 들어 곡식을 가져갔다');
      }
      // 거지와 자선
      if (chance(.05)) p.beggars = clamp(p.beggars + (p.mood < 40 ? 1 : -1), 0, 12);
      // 값: 곡식이 모자라면 오르고 남으면 내린다
      if (p.food < p.pop * .3) { p.prices = clamp(p.prices + 3, 80, 220); }
      else if (p.food > p.pop * .8) { p.prices = clamp(p.prices - 1, 80, 220); }
      if (cal.market) { p.prices = clamp(p.prices - 2, 80, 220); p.mood = clamp(p.mood + 1, 0, 100); }
      if (cal.festival) { p.mood = clamp(p.mood + 6, 0, 100); p.beggars = Math.max(0, p.beggars - 1); }
      if (cal.tax) { p.mood = clamp(p.mood - 4, 0, 100); }
      if (cal.court) p.lastEvent = p.lastEvent || '재판이 열렸다';
      p.mood = clamp(p.mood + (p.houses > 10 ? 1 : -1), 0, 100);
      p.snapshot = { day: G.day, pop: p.pop, houses: p.houses, prices: p.prices, mood: p.mood, sick: p.sick, beggars: p.beggars };
      if (p.lastEvent) L.events.push({ day: G.day, place: id, text: p.name + ' · ' + p.lastEvent });
    });
    // 소문: 세계가 만든 사건이 소문이 된다
    if (chance(.5)) {
      var t = pick([
        '북쪽 길에 도적이 늘었다', '곡식 값이 올랐다', '항구에 낯선 배가 왔다', '신전의 불이 흔들린다',
        '누군가 우물에 독을 풀었다는 말이 돈다', '영주가 세금을 더 걷는다', '산사태로 길이 막혔다',
        '전령이 사흘째 오지 않는다', '아이 없는 집에 웃음소리가 난다', '공동묘지가 넓어졌다'
      ]);
      if (window.queueRumor) queueRumor(t, 1, { from: '지나가는 사람' });
      else if (window.G && G.live) { G.live.rumHeard = G.live.rumHeard || []; G.live.rumHeard.push({ day: G.day, text: t, changed: chance(.2) }); }
    }
    // 편지: 전령 길이 멀면 늦게 온다
    if (chance(.2)) {
      var due = G.day + 1 + rnd(6);
      L.letters.push({ from: pick(['옛 친구', '길드', '영주', '상단', '가족']), due: due, text: pick(['안부를 묻는다', '빚을 갚으라 한다', '일자리가 있다 한다', '모임에 오라 한다', '소식을 전한다']) });
    }
    L.letters = L.letters.filter(function (x) {
      if (x.due <= G.day && !x.read) { x.arrived = 1; lines.push(x.from + '에게서 편지가 왔다 · ' + x.text); }
      return !x.read;
    }).slice(-12);
    // 영주·국가의 대응: 치안이 나쁘면 순찰·세금·징집
    var worst = null;
    Object.keys(L.places).forEach(function (id) { var p = L.places[id]; if (!worst || p.mood < worst.mood) worst = p; });
    if (worst && worst.mood < 30 && chance(.3)) {
      lines.push(worst.name + '에 경비대가 늘었다 · 영주가 세금을 더 걷는다');
      worst.prices = clamp(worst.prices + 2, 80, 220);
      if (window.devCity) { var d = devCity('c' + (G.day % 20)); if (d) d.order = clamp(d.order + 3, 0, 100); }
    }
    L.events = L.events.concat(lines.map(function (l) { return { day: G.day, place: G.place, text: l }; })).slice(-60);
    L.log = L.events;
    return lines;
  };

  /* 한 시간: 가게 문, 밤의 범죄, 사람들 귀가 */
  window.lifeHour = function (h) {
    var S = lifeShopHours(G.hour), out = [];
    if (window.isNight && isNight() && chance(.04)) {
      var p = lifePlace(G.place);
      p.mood = clamp(p.mood - 1, 0, 100);
      out.push('밤길에서 누군가 달아나는 소리가 났다');
    }
    if (G.hour === 6) out.push('닭이 울고 빵집에 불이 켜졌다');
    if (G.hour === 12) out.push('장이 한창이다 · 사람들이 값을 흥정한다');
    if (G.hour === 20) out.push('가게가 문을 닫고 주점만 남았다');
    return out;
  };

  window.lifeOpen = function (place) {
    var p = lifePlace(place); p.lastVisit = G.day;
    return p;
  };
  window.lifeRevisit = function (place) {
    var p = lifePlace(place);
    if (!p.snapshot) { p.snapshot = { day: G.day, pop: p.pop, houses: p.houses, prices: p.prices, mood: p.mood, sick: p.sick, beggars: p.beggars }; return null; }
    var s = p.snapshot, d = {
      days: G.day - s.day, pop: p.pop - s.pop, houses: p.houses - s.houses, prices: p.prices - s.prices,
      mood: p.mood - s.mood, sick: p.sick - s.sick, beggars: p.beggars - s.beggars
    };
    return d;
  };
  window.lifeIntervene = function (kind, place) {
    var p = lifePlace(place || G.place);
    if (kind === 'food') {
      if (G.gold < 30) return { ok: false, msg: '금화가 모자란다' };
      gold(-30); p.food += 20; p.mood = clamp(p.mood + 6, 0, 100); p.prices = clamp(p.prices - 3, 80, 220);
      if (window.liveFeed) liveFeed(place, 20);
      return { ok: true, msg: p.name + '에 곡식을 풀었다 · 값이 내리고 사람들이 이름을 기억한다' };
    }
    if (kind === 'well') {
      if (G.gold < 50) return { ok: false, msg: '금화가 모자란다' };
      gold(-50); p.wells++; p.sick = Math.max(0, p.sick - 3); p.mood = clamp(p.mood + 4, 0, 100);
      return { ok: true, msg: p.name + '에 우물을 팠다 · 병이 줄고 물이 깨끗해졌다' };
    }
    if (kind === 'road') {
      if (G.gold < 60) return { ok: false, msg: '금화가 모자란다' };
      gold(-60); p.prices = clamp(p.prices - 4, 80, 220); p.mood = clamp(p.mood + 3, 0, 100);
      return { ok: true, msg: p.name + '에 길을 닦았다 · 값이 내리고 사람이 오간다' };
    }
    if (kind === 'defend') {
      if (G.gold < 40) return { ok: false, msg: '금화가 모자란다' };
      gold(-40); p.mood = clamp(p.mood + 5, 0, 100);
      return { ok: true, msg: p.name + '의 도적을 쫓았다 · 밤길이 조금 밝아졌다' };
    }
    return { ok: false, msg: '그런 일은 없다' };
  };
  window.lifeIdle = function (days) {
    days = days || 30;
    var before = {}, after = {};
    Object.keys(lifeInit().places).forEach(function (id) { var p = lifeInit().places[id]; before[id] = { pop: p.pop, houses: p.houses, prices: p.prices, mood: p.mood }; });
    var ev0 = lifeInit().events.length, rum0 = (G.live && G.live.rumHeard ? G.live.rumHeard.length : 0);
    for (var i = 0; i < days; i++) { G.day++; if (window.newDay) newDay(); }
    Object.keys(lifeInit().places).forEach(function (id) { var p = lifeInit().places[id]; after[id] = { pop: p.pop, houses: p.houses, prices: p.prices, mood: p.mood }; });
    return {
      days: days, before: before, after: after,
      events: lifeInit().events.length - ev0,
      rumors: (G.live && G.live.rumHeard ? G.live.rumHeard.length : 0) - rum0,
      places: Object.keys(lifeInit().places).length
    };
  };
  window.lifeFacts = function () {
    var L = lifeInit(), p = lifePlace(G.place);
    return {
      day: G.day, season: G.season, weather: G.weather, calendar: lifeCalendar(), hours: lifeShopHours(),
      place: p, events: L.events.slice(-6), letters: L.letters.filter(function (x) { return x.arrived && !x.read; }).length,
      places: Object.keys(L.places).length
    };
  };

  /* 화면 */
  function head(t) { return '<div class="pad"><div class="sechead"><span>' + t + '</span></div>'; }
  VIEWS.living = function (sc) {
    var F = lifeFacts(), p = F.place, cal = F.calendar, hr = F.hours;
    var rev = lifeRevisit(G.place);
    sc.innerHTML = head('살아 있는 ' + p.name) +
      '<div class="small">아무것도 하지 않아도 시간·날씨·농사·값·사람·소문·영주가 맞물려 움직인다.</div>' +
      '<div class="card"><h3>' + G.day + '일째 · ' + G.season + ' · ' + G.weather + ' · ' + G.hour + '시</h3>' +
      '<div class="small">' + hr.note + ' · 가게 ' + (hr.shop ? '열림' : '닫힘') + ' · 주점 ' + (hr.tavern ? '열림' : '닫힘') + ' · 신전 ' + (hr.temple ? '열림' : '닫힘') + '</div>' +
      '<div class="small">' + [cal.market ? '장날' : '', cal.festival ? '축제일' : '', cal.tax ? '세금 날' : '', cal.court ? '재판 날' : ''].filter(Boolean).join(' · ') + (cal.market || cal.festival || cal.tax || cal.court ? '' : '평일') + '</div></div>' +
      '<div class="card"><h3>마을의 지금</h3><div class="small">사람 ' + p.pop + ' · 집 ' + p.houses + '채 · 우물 ' + p.wells + ' · 앓는 사람 ' + p.sick + ' · 거지 ' + p.beggars + '</div>' +
      '<div class="small">곡식 ' + Math.round(p.food) + ' · 값 ' + p.prices + '% · 기분 ' + Math.round(p.mood) + ' · 불 위험 ' + Math.round(p.fireRisk) + '</div>' +
      '<div class="small">무덤 ' + p.graves + ' · 지은 집 ' + p.built + ' · 무너진 집 ' + p.ruined + '</div>' +
      (rev ? '<div class="okbox mt6">지난번과 달라진 것 · 사람 ' + (rev.pop >= 0 ? '+' : '') + rev.pop + ' · 집 ' + (rev.houses >= 0 ? '+' : '') + rev.houses + ' · 값 ' + (rev.prices >= 0 ? '+' : '') + rev.prices + ' · 기분 ' + (rev.mood >= 0 ? '+' : '') + rev.mood + '</div>' : '') + '</div>' +
      '<div class="card"><h3>내가 보탠다</h3><div class="grid2 mt6"><button class="btn sm" onclick="A(\'lifeDo\',\'food\')">곡식을 푼다 (30)</button><button class="btn sm" onclick="A(\'lifeDo\',\'well\')">우물을 판다 (50)</button><button class="btn sm" onclick="A(\'lifeDo\',\'road\')">길을 닦는다 (60)</button><button class="btn sm" onclick="A(\'lifeDo\',\'defend\')">도적을 쫓는다 (40)</button></div></div>' +
      '<div class="card"><h3>요즘 마을에서</h3>' + (F.events.length ? F.events.slice().reverse().map(function (e) { return '<div class="small mb6">' + e.day + '일째 · ' + e.text + '</div>'; }).join('') : '<div class="small">아직 별일이 없다</div>') + '</div>' +
      '<div class="card"><h3>편지</h3><div class="small">' + (F.letters ? '도착한 편지 ' + F.letters + '통' : '아직 온 편지가 없다') + ' · 전령 길이 멀면 늦게 온다</div></div>' +
      '<button class="btn wide mt10" onclick="A(\'lifeIdleNow\')">아무것도 하지 않고 30일 지내 본다</button>' +
      '<button class="btn ghost wide mt10" onclick="go(\'village\')">돌아간다</button>';
  };
  ACT.lifeDo = function (k) { var r = lifeIntervene(k); toast(r.msg); render(); };
  ACT.lifeIdleNow = function () {
    var r = lifeIdle(30);
    var lines = Object.keys(r.after).map(function (id) {
      var a = r.before[id], b = r.after[id];
      return id + ' · 사람 ' + (b.pop - a.pop >= 0 ? '+' : '') + (b.pop - a.pop) + ' · 집 ' + (b.houses - a.houses >= 0 ? '+' : '') + (b.houses - a.houses) + ' · 값 ' + (b.prices - a.prices >= 0 ? '+' : '') + (b.prices - a.prices);
    });
    modal('<h3>30일이 지났다</h3><div class="small">사건 ' + r.events + '건 · 소문 ' + r.rumors + '건 · 마을 ' + r.places + '곳</div>' + lines.slice(0, 8).map(function (l) { return '<div class="small mb6">' + l + '</div>'; }).join('') + '<button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>');
  };
})();
