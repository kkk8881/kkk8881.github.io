/* ── 여관과 주점: 손님 · 사연 · 사고 · 이중 영업 ─────────────
   방값·술값·음식값을 정하고 직원을 쓴다. 더러움·열기·소음·병이
   엉켜 사고가 터지고, 적인 두 길드를 함께 받으면 이익과 위험이 함께 커진다. */
(function () {
  var STAFF = [
    { id: 'cook', n: '조리', wage: 12, skill: '요리' },
    { id: 'server', n: '시중', wage: 8, skill: '접객' },
    { id: 'clean', n: '청소', wage: 6, skill: '청결' },
    { id: 'guard', n: '경비', wage: 10, skill: '경비' },
    { id: 'bard', n: '악사', wage: 9, skill: '흥' }
  ];
  var THEMES = [
    { id: 'bath', n: '비탕', guest: '귀인·병자', note: '따뜻한 물이 손님을 부른다' },
    { id: 'food', n: '미식', guest: '상인·귀인', note: '값비싼 요리가 소문을 만든다' },
    { id: 'garden', n: '정원', guest: '연인·시인', note: '조용한 마당이 마음을 녹인다' },
    { id: 'yokai', n: '요괴손님', guest: '밤의 손님', note: '낮에는 사람, 밤에는 다른 것이 온다' },
    { id: 'family', n: '가정적', guest: '가족·이주민', note: '싸고 따뜻한 밥이 사람을 모은다' }
  ];
  var GUEST_STORY = [
    { title: '빚에 쫓기는 상인', lines: ['값을 깎아 달라며 방을 잡았다.', '빚쟁이가 문 앞에 왔다. 숨게 해 달라 한다.', '빚을 갚고 떠나며 반드시 돌아오겠다 한다.'] },
    { title: '쫓기는 자', lines: ['이름을 묻지 말아 달라 한다.', '경비병이 문을 두드렸다. 뒷문으로 보냈다.', '먼 곳에서 편지가 왔다. 살아 있다 한다.'] },
    { title: '귀족의 시녀', lines: ['주인 몰래 들러 술 한 잔을 한다.', '편지를 맡겼다. 사랑하는 사람에게 가는 것이라 한다.', '그 편지 때문에 집에서 쫓겨났다. 일자리를 찾는다.'] },
    { title: '두 길드의 모험가', lines: ['한쪽 길드가 방을 잡았다.', '앙숙인 다른 길드가 같은 날 왔다. 서로 모른다.', '두 길드가 복도에서 마주쳤다. 칼이 뽑혔다.'] },
    { title: '노래하는 나그네', lines: ['마당에서 노래를 청했다.', '노래가 마을 소문을 싣고 왔다.', '이 여관에서만 부르는 노래를 남기고 갔다.'] },
    { title: '약초꾼', lines: ['약초를 팔러 왔다.', '약값이 오른다며 걱정한다.', '병이 돌 때 약을 나눠 주고 떠났다.'] },
    { title: '옛 병사', lines: ['술만 시키고 말이 없다.', '전쟁 이야기를 조금 했다.', '다음 전쟁에는 가지 않겠다며 웃었다.'] }
  ];
  var GUEST_NAMES = ['만복', '순이', '덕수', '영자', '철수', '금례', '상돌', '복순', '재석', '미란', '동식', '옥분', '기철', '순임', '병구', '정례', '태식', '화심', '봉수', '금순'];
  function J(n, k) { return window.josa ? josa(n, k) : n; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function chance(p) { return Math.random() < p; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  window.innInit = function () {
    if (!G.inn) G.inn = {
      open: 0, name: '', city: '', theme: 'family', rooms: 2, kitchen: 1, hall: 1, yard: 0,
      prices: { room: 12, drink: 5, food: 7 }, stock: { food: 20, drink: 20 }, gold: 0,
      staff: [], rep: 40, dirty: 10, heat: 10, noise: 10, day: 0, guests: [], regulars: {},
      served: 0, angry: 0, accidents: [], log: [], income: 0, pending: 0, exposure: 0,
      double: 0, themeHistory: [], lastCollect: 0
    };
    if (!G.inn.staff) G.inn.staff = [];
    if (!G.inn.guests) G.inn.guests = [];
    if (!G.inn.log) G.inn.log = [];
    return G.inn;
  };
  window.INN_THEMES = THEMES;
  window.INN_STAFF = STAFF;
  window.innOpen = function (name, theme) {
    var I = innInit();
    if (I.open) return { ok: false, msg: '이미 여관을 연다' };
    if (G.gold < 120) return { ok: false, msg: '여는 데 120금화가 든다' };
    gold(-120); I.open = 1; I.name = name || (pick(['잠든', '재의', '달빛', '노을', '돌', '바람']) + ' ' + pick(['고양이', '사슴', '등불', '여관', '집']));
    I.theme = theme || 'family'; I.city = G.place;
    I.log.push({ day: G.day, text: J(I.name,'을') + ' 열었다' });
    return { ok: true, msg: J(I.name,'을') + ' 열었다 · 방 ' + I.rooms + '칸 · 특색 ' + (THEMES.filter(function (t) { return t.id === I.theme; })[0] || {}).n };
  };
  window.innSetPrice = function (what, v) {
    var I = innInit(); if (!I.open) return { ok: false, msg: '여관을 열어야 한다' };
    I.prices[what] = clamp(Math.round(v), 1, 99);
    return { ok: true, msg: { room: '방값', drink: '술값', food: '음식값' }[what] + '을 ' + I.prices[what] + '금화로 정했다' };
  };
  window.innHire = function (role) {
    var I = innInit(); if (!I.open) return { ok: false, msg: '여관을 열어야 한다' };
    var R = STAFF.filter(function (s) { return s.id === role; })[0];
    if (!R) return { ok: false, msg: '그런 일은 없다' };
    var have = I.staff.filter(function (s) { return s.role === role; }).length;
    if (have >= 3) return { ok: false, msg: '더 쓸 수 없다' };
    if (G.gold < R.wage * 3) return { ok: false, msg: '품삯이 모자란다' };
    gold(-R.wage * 3);
    var s = { id: 's' + (I.staff.length + 1), role: role, n: R.n, name: pick(GUEST_NAMES), skill: 2 + rnd(7), health: 60 + rnd(40), wage: R.wage, sick: 0 };
    I.staff.push(s);
    I.log.push({ day: G.day, text: s.name + '을(를) ' + R.n + '(으)로 들였다' });
    return { ok: true, msg: J(s.name,'을') + ' ' + J(R.n, '으로') + ' 들였다 · 솜씨 ' + s.skill };
  };
  window.innFire = function (role) {
    var I = innInit(), s = I.staff.filter(function (x) { return x.id === role; })[0];
    if (!s) return { ok: false, msg: '그런 직원이 없다' };
    I.staff = I.staff.filter(function (x) { return x !== s; });
    return { ok: true, msg: J(s.name,'을') + ' 내보냈다' };
  };
  window.innBuy = function (what, n) {
    var I = innInit(); n = n || 10;
    var base = what === 'food' ? 2 : 1;
    var mul = window.simPriceChange ? (1 + (simPriceChange(what === 'food' ? 'grain' : 'wine') || 0) / 100) : 1;
    var cost = Math.round(base * n * mul);
    if (G.gold < cost) return { ok: false, msg: '금화가 모자란다 · ' + cost + ' 필요' };
    gold(-cost); I.stock[what] = (I.stock[what] || 0) + n;
    return { ok: true, msg: (what === 'food' ? '식재료' : '술') + ' ' + n + '을(를) ' + cost + '금화에 사들였다' };
  };
  function staffFor(I, role) { return I.staff.filter(function (s) { return s.role === role && !s.sick; }); }
  function flowScore(I) {
    var score = 10;
    score -= Math.max(0, I.rooms - I.hall * 2);
    score -= Math.max(0, 2 - I.kitchen);
    score += I.yard;
    return clamp(score, 0, 20);
  }
  window.innGuest = function (force) {
    var I = innInit();
    var r = Math.random();
    var type = r < .45 ? '단골' : r < .62 ? '귀인' : r < .78 ? '수상한' : r < .9 ? '쫓기는' : '길드';
    if (force) type = force;
    var story = pick(GUEST_STORY);
    var g = { id: 'g' + (I.guests.length + 1), name: pick(GUEST_NAMES), type: type, story: story, visits: 0, mood: 50, paid: 0 };
    I.guests.push(g);
    return g;
  };
  window.innDoubleDeal = function () {
    var I = innInit();
    if (!I.open) return { ok: false, msg: '여관을 열어야 한다' };
    if (I.double) return { ok: false, msg: '이미 두 길드를 받고 있다' };
    I.double = 1; I.exposure = clamp(I.exposure + 1, 0, 10);
    I.log.push({ day: G.day, text: '서로 앙숙인 두 길드를 함께 받았다' });
    return { ok: true, msg: '두 길드를 함께 받았다 · 이익은 크지만 발각 위험도 커진다' };
  };
  window.innDay = function () {
    var I = innInit(); if (!I.open) return [];
    if (I.day === G.day) return [];
    I.day = G.day;
    var lines = [];
    // 직원 병
    I.staff.forEach(function (s) {
      if (chance(.04 + (I.dirty > 60 ? .05 : 0))) { s.sick = 1; s.health = clamp(s.health - 10, 0, 100); lines.push(J(s.name,'이') + ' 몸져누웠다 · 주문이 밀린다'); }
      else if (s.sick && chance(.3)) { s.sick = 0; lines.push(J(s.name,'이') + ' 나았다'); }
    });
    // 더러움·열기·소음
    I.dirty = clamp(I.dirty + (staffFor(I, 'clean').length ? -3 : 2) + (I.rooms + I.hall) * .4, 0, 100);
    I.heat = clamp(I.heat + (staffFor(I, 'cook').length ? 1 : 3) + (I.kitchen > 1 ? 1 : 2), 0, 100);
    I.noise = clamp(I.noise + (staffFor(I, 'bard').length ? 2 : 0) + I.hall, 0, 100);
    // 손님
    var cap = I.rooms * 2 + I.hall * 2 + (I.yard ? 3 : 0);
    var arrivals = Math.max(1, Math.round(cap * (0.5 + I.rep / 200) * (window.lifeCalendar && lifeCalendar().festival ? 2 : 1)));
    for (var i = 0; i < arrivals; i++) {
      if (I.guests.length >= cap) break;
      var g = innGuest(); g.visits = 1;
      var paid = I.prices.room + (chance(.6) ? I.prices.drink : 0) + (chance(.8) ? I.prices.food : 0);
      I.gold += paid; I.income += paid; I.served++;
      if (I.stock.food > 0) I.stock.food--; else { I.angry++; g.mood -= 20; }
      if (I.stock.drink > 0) I.stock.drink--;
      g.paid = paid;
      I.log.push({ day: G.day, text: J(g.name,'이') + ' 왔다 · ' + g.type + ' · ' + g.story.lines[0] });
      // 같은 손님이 다시 오면 이야기가 이어진다
      var key = g.name + ':' + g.story.title;
      if (!I.regulars[key]) I.regulars[key] = { name: g.name, story: g.story, visits: 1, last: G.day };
      else { I.regulars[key].visits = Math.min(3, I.regulars[key].visits + 1); I.regulars[key].last = G.day; }
    }
    // 사고의 연쇄
    var risk = I.dirty / 5 + I.heat / 6 + I.noise / 8 + I.staff.filter(function (s) { return s.sick; }).length * 8 + (I.double ? 5 : 0);
    if (chance(clamp(risk / 100, .05, .7))) {
      var kinds = ['불', '다툼', '주문 밀림', '전염병'];
      var k = pick(kinds);
      if (k === '불') { I.heat = clamp(I.heat + 10, 0, 100); I.gold -= 20; I.rep = clamp(I.rep - 8, 0, 100); }
      else if (k === '다툼') { I.noise = clamp(I.noise + 10, 0, 100); I.rep = clamp(I.rep - 4, 0, 100); I.angry++; }
      else if (k === '주문 밀림') { I.angry += 2; I.rep = clamp(I.rep - 3, 0, 100); }
      else { I.dirty = clamp(I.dirty + 10, 0, 100); I.rep = clamp(I.rep - 5, 0, 100); }
      I.accidents.push({ day: G.day, kind: k });
      lines.push(I.name + '에 ' + J(k,'이') + ' 났다 · ' + (k === '불' ? '부엌 근처가 탔다' : k === '다툼' ? '손님끼리 싸웠다' : k === '주문 밀림' ? '직원이 모자라 손님이 화냈다' : '병이 돌았다'));
    }
    // 이중 영업 발각
    if (I.double && chance(clamp(.08 + I.exposure * .04 + I.noise / 400, .05, .6))) {
      I.double = 0; I.exposure = 0; I.rep = clamp(I.rep - 15, 0, 100);
      lines.push('두 길드가 같은 여관에 있다는 것이 드러났다 · 평판이 떨어졌다');
      I.log.push({ day: G.day, text: '이중 영업이 발각되었다' });
    }
    // 평판과 수입
    I.rep = clamp(I.rep + (I.angry > 2 ? -2 : 1) + (I.served > 4 ? 1 : 0), 0, 100);
    I.dirty = clamp(I.dirty - 1, 0, 100); I.heat = clamp(I.heat - 1, 0, 100); I.noise = clamp(I.noise - 1, 0, 100);
    I.pending += Math.round(I.gold * .3); I.gold = Math.round(I.gold * .7);
    I.guests = I.guests.slice(-12);
    I.log = I.log.slice(-40);
    if (lines.length) I.log = I.log.concat(lines.map(function (l) { return { day: G.day, text: l }; }));
    return lines;
  };
  window.innCollect = function () {
    var I = innInit(), got = I.pending; I.pending = 0; gold(got);
    return { ok: true, msg: '여관에 쌓인 수입 ' + got + '금화를 찾았다', gold: got };
  };
  window.innTalkGuest = function (id) {
    var I = innInit(), g = I.guests.filter(function (x) { return x.id === id; })[0];
    if (!g) return { ok: false, msg: '그런 손님이 없다' };
    var key = g.name + ':' + g.story.title, reg = I.regulars[key];
    var visits = reg ? reg.visits : 1;
    var line = g.story.lines[clamp(visits - 1, 0, 2)];
    if (reg && reg.visits < 3) reg.visits++;
    return { ok: true, msg: g.name + ' · ' + g.story.title + ' · ' + line, visits: visits, story: g.story.title };
  };
  window.innFacts = function () {
    var I = innInit();
    return { open: I.open, name: I.name, theme: I.theme, rep: I.rep, gold: I.gold, pending: I.pending, staff: I.staff.length, sick: I.staff.filter(function (s) { return s.sick; }).length, served: I.served, angry: I.angry, accidents: I.accidents.length, double: I.double, exposure: I.exposure, dirty: I.dirty, heat: I.heat, noise: I.noise, regulars: Object.keys(I.regulars).length, log: I.log.slice(-6) };
  };

  /* 화면 */
  function head(t) { return '<div class="pad"><div class="sechead"><span>' + t + '</span></div>'; }
  VIEWS.inn = function (sc) {
    var I = innInit();
    if (!I.open) {
      sc.innerHTML = head('여관과 주점') +
        '<div class="small">여관을 열어 방값·술값·음식값을 정하고, 직원을 쓰고, 손님의 사연을 받는다.</div>' +
        '<div class="card"><h3>여관 열기</h3><div class="small">120금화가 든다.</div>' +
        THEMES.map(function (t) { return '<button class="btn wide mt6" onclick="A(\'innOpenNow\',\'' + t.id + '\')">' + t.n + ' · ' + t.note + '</button>'; }).join('') + '</div>' +
        '<button class="btn ghost wide mt10" onclick="go(\'village\')">돌아간다</button>';
      return;
    }
    var F = innFacts();
    var theme = THEMES.filter(function (t) { return t.id === I.theme; })[0] || THEMES[4];
    sc.innerHTML = head('여관 · ' + I.name) +
      '<div class="card"><div class="row between"><h3>' + I.name + '</h3><span class="pill">' + theme.n + '</span></div>' +
      '<div class="small">평판 ' + Math.round(F.rep) + ' · 쌓인 수입 ' + F.pending + '금화 · 금고 ' + F.gold + ' · 손님 ' + F.served + ' · 화난 손님 ' + F.angry + '</div>' +
      '<div class="small">더러움 ' + Math.round(F.dirty) + ' · 열기 ' + Math.round(F.heat) + ' · 소음 ' + Math.round(F.noise) + ' · 앓는 직원 ' + F.sick + '</div>' +
      '<div class="small">' + theme.note + ' · 단골 ' + F.regulars + '명</div>' +
      '<button class="btn gold wide mt6" onclick="A(\'innCollectNow\')">수입을 찾는다</button></div>' +
      '<div class="card"><h3>값 정하기</h3><div class="grid3 mt6"><button class="btn sm" onclick="A(\'innPrice\',\'room\',-2)">방값 -2</button><button class="btn sm" onclick="A(\'innPrice\',\'room\',2)">방값 +2</button><button class="btn sm" onclick="A(\'innPrice\',\'drink\',1)">술값 +1</button><button class="btn sm" onclick="A(\'innPrice\',\'food\',1)">음식값 +1</button></div>' +
      '<div class="small mt6">방 ' + I.prices.room + ' · 술 ' + I.prices.drink + ' · 음식 ' + I.prices.food + '</div></div>' +
      '<div class="card"><h3>직원</h3><div class="grid3 mt6">' + STAFF.map(function (s) { return '<button class="btn sm" onclick="A(\'innHireNow\',\'' + s.id + '\')">' + s.n + ' 들이기<br><span class="small">품삯 ' + s.wage + '</span></button>'; }).join('') + '</div>' +
      (I.staff.length ? I.staff.map(function (s) { return '<div class="row between mt6"><span>' + s.name + ' · ' + s.n + ' · 솜씨 ' + s.skill + (s.sick ? ' · 앓는 중' : '') + '</span><button class="btn sm" onclick="A(\'innFireNow\',\'' + s.id + '\')">내보내기</button></div>'; }).join('') : '<div class="small mt6">직원이 없다</div>') + '</div>' +
      '<div class="card"><h3>재료</h3><div class="small">식재료 ' + I.stock.food + ' · 술 ' + I.stock.drink + '</div>' +
      '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'innBuyNow\',\'food\')">식재료 10사기</button><button class="btn sm" onclick="A(\'innBuyNow\',\'drink\')">술 10사기</button></div></div>' +
      '<div class="card"><h3>손님</h3>' + (I.guests.length ? I.guests.slice(-6).reverse().map(function (g) {
        return '<div class="row between mt6"><span>' + g.name + ' · ' + g.type + '<br><span class="small">' + g.story.title + '</span></span><button class="btn sm" onclick="A(\'innTalkGuestNow\',\'' + g.id + '\')">이야기</button></div>';
      }).join('') : '<div class="small">손님이 없다</div>') + '</div>' +
      '<div class="card"><h3>이중 영업</h3><div class="small">서로 앙숙인 두 길드를 함께 받으면 이익이 크고 발각 위험도 커진다.</div>' +
      '<button class="btn wide mt6" onclick="A(\'innDoubleNow\')">' + (I.double ? '두 길드를 받는 중' : '두 길드를 함께 받는다') + '</button></div>' +
      '<div class="card"><h3>사고와 기록</h3>' + (F.log.length ? F.log.slice().reverse().map(function (l) { return '<div class="small mb6">' + l.day + '일째 · ' + l.text + '</div>'; }).join('') : '<div class="small">아직 없다</div>') + '</div>' +
      '<button class="btn ghost wide mt10" onclick="go(\'village\')">돌아간다</button>';
  };
  ACT.innOpenNow = function (t) { var r = innOpen(null, t); toast(r.msg); render(); };
  ACT.innPrice = function (w, d) { var r = innSetPrice(w, innInit().prices[w] + d); toast(r.msg); render(); };
  ACT.innHireNow = function (r) { var x = innHire(r); toast(x.msg); render(); };
  ACT.innFireNow = function (id) { var x = innFire(id); toast(x.msg); render(); };
  ACT.innBuyNow = function (w) { var x = innBuy(w, 10); toast(x.msg); render(); };
  ACT.innCollectNow = function () { var x = innCollect(); toast(x.msg); render(); };
  ACT.innTalkGuestNow = function (id) { var x = innTalkGuest(id); toast(x.msg); render(); };
  ACT.innDoubleNow = function () { var x = innDoubleDeal(); toast(x.msg); render(); };
})();
