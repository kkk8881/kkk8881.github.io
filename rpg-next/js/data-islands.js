/* ── 섬 백 곳: 바다 지도 · 항해 · 발견과 개척 ─────────────────
   섬마다 이름·위치·크기·기후·지형·주민·산물·위험이 다르다.
   조수·바람·계절에 따라 걸리는 날이 달라지고, 안개·암초·해적이 막는다. */
(function () {
  var TYPES = ['어촌 섬', '광산 섬', '화산 섬', '얼음 섬', '안개 섬', '숲 섬', '무덤 섬', '성지 섬', '해적 은신 섬', '유배 섬', '왕의 별장 섬', '버려진 유적 섬', '산호 섬', '떠도는 섬', '하늘섬', '잠긴 섬', '새로 생긴 화산섬', '수인 섬', '용의 섬', '고래 섬'];
  var DESERT = ['모래톱 섬', '열매 섬', '새떼 섬', '물 없는 섬', '암초 섬', '조난자 흔적 섬', '사라진 마을 섬', '온천 섬', '잠기는 섬', '바다새 둥지 섬', '거북 알 섬', '바다표범 섬', '대나무 섬', '소금밭 섬', '진주 조개밭 섬', '난파선 묘지 섬', '폐수도원 섬', '망대 섬', '등대 섬', '물개울 섬'];
  var PRE = ['은빛', '해골', '고래', '불꽃', '얼음', '수정', '새벽', '안개', '뼈', '노래', '바람', '소금', '검은', '푸른', '황금', '달빛', '잿불', '돌', '물빛', '별빛', '외딴', '긴', '둥근', '깊은', '높은', '잠든', '깨는', '마지막', '잊힌', '첫'];
  var SUF = ['섬', '도', '초', '바위섬', '모래섬', '산호섬', '군도', '암초', '여울섬', '끝섬'];
  var PRODUCE = ['소금', '생선', '진주', '산호', '철', '구리', '보석', '약초', '곡식', '과일', '술', '천', '가죽', '기름', '향', '성물', '유물', '용비늘', '고래기름', '얼음'];
  var DANGER = ['암초', '해류', '폭풍', '해적', '바다 몬스터', '안개', '화산', '빙하', '전염병', '수호자', '저주', '조수'];
  var STORY = [
    ['지키는 것', '등대', '두려워하는 것', '불이 꺼지는 것'], ['지키는 것', '고래 무덤', '두려워하는 것', '작살꾼'],
    ['지키는 것', '옛 제단', '두려워하는 것', '이름을 부르는 것'], ['지키는 것', '산호밭', '두려워하는 것', '닻'],
    ['지키는 것', '왕의 빈 방', '두려워하는 것', '왕이 돌아오는 것'], ['지키는 것', '유배자의 노래', '두려워하는 것', '배 소리'],
    ['지키는 것', '불의 고리', '두려워하는 것', '바다가 식는 것'], ['지키는 것', '얼음 아래 불', '두려워하는 것', '봄'],
    ['지키는 것', '잊힌 길', '두려워하는 것', '지도'], ['지키는 것', '수인 무리', '두려워하는 것', '사냥꾼']
  ];
  function J(n, k) { return window.josa ? josa(n, k) : n; }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; } return h >>> 0; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function chance(p) { return Math.random() < p; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function I() {
    if (!G.islands) G.islands = { known: {}, discovered: 0, visits: 0, claims: {}, log: [], name: 0 };
    if (!G.islands.known) G.islands.known = {};
    if (!G.islands.log) G.islands.log = [];
    return G.islands;
  }
  window.islandInit = I;
  window.ISLANDS = (function () {
    var out = [];
    for (var i = 0; i < 100; i++) {
      var h = hash('섬#' + i + '#바다');
      var t = TYPES[i < TYPES.length ? i : (h % TYPES.length)];
      var deserted = (i % 3 === 0);
      if (deserted) t = DESERT[(h >>> 1) % DESERT.length];
      out.push({
        id: 'i' + i, name: PRE[h % PRE.length] + ' ' + SUF[(h >>> 3) % SUF.length], type: t, deserted: deserted,
        x: 10 + (h >>> 5) % 80, y: 10 + (h >>> 9) % 70, size: 1 + (h >>> 13) % 5,
        climate: ['따뜻함', '추움', '안개 짙음', '바람 많음', '비 많음', '메마름', '화산 열기', '얼음'][(h >>> 15) % 8],
        land: ['모래', '바위', '숲', '화산암', '얼음', '산호', '진흙', '풀밭'][(h >>> 17) % 8],
        people: deserted ? 0 : 5 + (h >>> 19) % 300, produce: [PRODUCE[(h >>> 21) % PRODUCE.length], PRODUCE[(h >>> 24) % PRODUCE.length]],
        danger: DANGER[(h >>> 26) % DANGER.length], story: STORY[(h >>> 28) % STORY.length],
        known: 0, claimed: '', flagged: 0, discoveredDay: 0, wild: deserted ? ['열매', '새알', '야생 약초', '표류목', '소금'][(h >>> 6) % 5] : ''
      });
    }
    return out;
  })();
  window.islandById = function (id) { return ISLANDS.filter(function (x) { return x.id === id; })[0]; };
  window.islandTravel = function (id, boat) {
    var isl = islandById(id); if (!isl) return { ok: false, msg: '그런 섬이 없다' };
    var base = 1 + Math.round(Math.sqrt(Math.abs(isl.x - 50) + Math.abs(isl.y - 50)) / 6 + isl.size);
    var bmul = { '노배': 1.4, '돛단배': 1, '상선': .8, '증기선': .6, '비공정': .4 }[boat || '돛단배'] || 1;
    var wind = G.weather === '바람' ? .8 : G.weather === '폭풍' ? 2 : 1;
    var season = G.season === '겨울' ? 1.3 : G.season === '여름' ? .9 : 1;
    var days = Math.max(1, Math.round(base * bmul * wind * season));
    var risk = clamp(.1 + isl.size * .02 + (G.weather === '폭풍' ? .3 : 0) + (isl.danger === '해적' ? .2 : 0) + (isl.type === '해적 은신 섬' ? .2 : 0), .05, .8);
    return { ok: true, days: days, risk: risk, boat: boat || '돛단배', note: (isl.danger ? '위험 · ' + isl.danger : '') + ' · ' + isl.climate };
  };
  window.islandSail = function (id, boat) {
    var r = islandTravel(id, boat), isl = islandById(id);
    if (!r.ok) return r;
    advance(r.days * 12);
    if (chance(r.risk)) {
      var kinds = ['암초에 걸렸다', '해류에 밀렸다', '폭풍을 만났다', '해적이 붙었다', '바다 몬스터가 배를 쳤다'];
      var k = pick(kinds); G.hp = Math.max(1, G.hp - (6 + rnd(12)));
      return { ok: false, msg: k + ' · ' + r.days + '일 만에 겨우 돌아왔다', days: r.days };
    }
    var s = I(); s.visits++;
    if (!isl.known) { isl.known = 1; s.discovered++; isl.discoveredDay = G.day; return { ok: true, msg: '처음 보는 섬이다 · ' + isl.name + ' · ' + isl.type + ' · ' + isl.climate + ' · ' + r.days + '일 걸렸다', first: 1, isl: isl }; }
    return { ok: true, msg: isl.name + '에 닿았다 · ' + r.days + '일 · 사람 ' + isl.people + ' · 산물 ' + isl.produce.join(' · '), isl: isl };
  };
  window.islandVisit = function (id) {
    var isl = islandById(id); if (!isl) return { ok: false, msg: '그런 섬이 없다' };
    var s = I(); if (!isl.known) { isl.known = 1; s.discovered++; }
    return { ok: true, msg: isl.name + ' · ' + isl.type + ' · ' + isl.size + '단계 크기 · ' + isl.climate + ' · 땅 ' + isl.land + ' · 사람 ' + isl.people + ' · 산물 ' + isl.produce.join(' · ') + ' · 위험 ' + isl.danger + ' · ' + isl.story[0] + ' ' + isl.story[1] + ' · ' + isl.story[2] + ' ' + isl.story[3], isl: isl };
  };
  window.islandName = function (id, name) {
    var isl = islandById(id); if (!isl) return { ok: false, msg: '그런 섬이 없다' };
    isl.name = name || (pick(PRE) + ' ' + pick(SUF));
    return { ok: true, msg: '섬에 ' + isl.name + '이라는 이름을 붙였다' };
  };
  window.islandClaim = function (id) {
    var isl = islandById(id), s = I(); if (!isl) return { ok: false, msg: '그런 섬이 없다' };
    if (isl.claimed) return { ok: false, msg: '이미 누군가의 것이다' };
    if (G.gold < 100) return { ok: false, msg: '개척 허가 값 100금화가 모자란다' };
    gold(-100); isl.claimed = G.name || '나'; s.claims[id] = 1;
    var T = window.townInit ? townInit() : null;
    if (T) { T.pressure = clamp(T.pressure + 1, 0, 6); T.hist.push({ day: G.day, text: isl.name + '을(를) 개척했다 · 본토 영주가 눈여겨본다' }); }
    return { ok: true, msg: isl.name + '을(를) 개척했다 · 본토 영주와 제국이 반응한다 · 압박이 오른다' };
  };
  window.islandDrift = function (id) {
    var isl = islandById(id); if (!isl) return { ok: false, msg: '그런 섬이 없다' };
    if (!isl.deserted) return { ok: false, msg: '사람이 사는 섬이다 · 표류할 곳이 아니다' };
    var s = I();
    s.drift = { id: id, water: 20, fire: 0, food: 10, signal: 0, day: 0, alive: 1 };
    G.hp = Math.max(1, Math.round(G.hp * .5));
    return { ok: true, msg: isl.name + '에 표류했다 · 배가 부서졌다 · 물 20 · 불 0 · 먹을 것 10 · 구조 신호 0' };
  };
  window.islandDriftAct = function (what) {
    var s = I(), d = s.drift; if (!d) return { ok: false, msg: '표류 중이 아니다' };
    var isl = islandById(d.id);
    d.day++;
    if (what === 'water') { d.water = clamp(d.water + (isl.type === '물 없는 섬' ? 3 : 18), 0, 100); return { ok: true, msg: '물을 구했다 · 물 ' + d.water }; }
    if (what === 'fire') { if (G.bag && G.bag.wood > 0) G.bag.wood--; d.fire = 1; return { ok: true, msg: '불을 피웠다 · 연기가 하늘로 오른다' }; }
    if (what === 'food') { d.food = clamp(d.food + 12, 0, 100); return { ok: true, msg: '먹을 것을 구했다 · ' + (isl.wild || '열매') + ' · 먹을 것 ' + d.food }; }
    if (what === 'signal') { if (!d.fire) return { ok: false, msg: '먼저 불을 피워야 한다' }; d.signal = clamp(d.signal + 20, 0, 100); return { ok: true, msg: '구조 신호를 만들었다 · 신호 ' + d.signal }; }
    if (what === 'raft') { if (G.gold < 30) return { ok: false, msg: '뗏목을 만들 값이 모자란다' }; gold(-30); d.signal = clamp(d.signal + 10, 0, 100); return { ok: true, msg: '뗏목을 엮었다 · 바다로 나갈 수 있다' }; }
    return { ok: false, msg: '그런 일은 없다' };
  };
  window.islandDriftDay = function () {
    var s = I(), d = s.drift; if (!d) return [];
    d.water = Math.max(0, d.water - 8); d.food = Math.max(0, d.food - 5);
    var lines = [];
    if (d.water <= 0 || d.food <= 0) { d.alive = 0; G.hp = Math.max(1, Math.round(G.hp * .3)); s.drift = null; return ['물과 먹을 것이 떨어져 정신을 잃었다 · 겨우 지나가는 배가 건져 냈다']; }
    if (d.signal >= 60 && chance(.25)) { s.drift = null; return ['구조 신호를 보고 배가 왔다 · 무인도에서 벗어났다']; }
    if (d.day > 30 && chance(.2)) { s.drift = null; return ['한 달 만에 지나가는 배가 섬을 보았다 · 구조되었다']; }
    return lines;
  };
  window.islandFlag = function (id) {
    var isl = islandById(id); if (!isl) return { ok: false, msg: '그런 섬이 없다' };
    if (isl.flagged) return { ok: false, msg: '이미 깃발이 꽂혀 있다' };
    if (G.gold < 30) return { ok: false, msg: '깃발 값이 모자란다' };
    gold(-30); isl.flagged = 1; isl.claimed = G.name || '나'; I().claims[id] = 1;
    return { ok: true, msg: isl.name + '에 깃발을 세웠다 · 발견자 권리를 세운다 · 다른 나라도 노릴 수 있다' };
  };
  window.islandContest = function (id) {
    var isl = islandById(id); if (!isl || !isl.flagged) return { ok: false, msg: '먼저 깃발을 세워야 한다' };
    if (chance(.4)) { isl.claimed = '다른 나라'; I().claims[id] = 0; return { ok: false, msg: '다른 나라 배가 먼저 깃발을 세웠다 · 다툼이 났다' }; }
    return { ok: true, msg: '다른 나라의 탐사대를 돌려보냈다 · 이 섬은 내 것이다' };
  };
  window.islandFacts = function () {
    var s = I(), types = {};
    ISLANDS.forEach(function (x) { types[x.type] = (types[x.type] || 0) + 1; });
    return { total: ISLANDS.length, deserted: ISLANDS.filter(function (x) { return x.deserted; }).length, known: ISLANDS.filter(function (x) { return x.known; }).length, discovered: s.discovered, visits: s.visits, claims: s.claims, types: types, log: s.log.slice(-6) };
  };

  function head(t) { return '<div class="pad"><div class="sechead"><span>' + t + '</span></div>'; }
  VIEWS.islands = function (sc) {
    var s = I(), F = islandFacts(), known = ISLANDS.filter(function (x) { return x.known; });
    sc.innerHTML = head('섬 · 바다 지도') +
      '<div class="small">섬 ' + F.total + '곳. 배로 나가야 알 수 있고, 처음 닿으면 이름을 붙일 수 있다.</div>' +
      '<div class="card"><h3>배를 고른다</h3><div class="grid3 mt6">' + ['노배', '돛단배', '상선', '증기선', '비공정'].map(function (b) { return '<button class="btn sm" onclick="A(\'islandBoat\',\'' + b + '\')">' + b + '</button>'; }).join('') + '</div><div class="small mt6">고른 배 · ' + (UI.islandBoat || '돛단배') + ' · 조수와 바람과 계절에 따라 날이 달라진다</div></div>' +
      (known.length ? '<div class="sechead"><span>아는 섬 ' + known.length + '곳</span></div>' + known.map(function (isl) {
        var t = islandTravel(isl.id, UI.islandBoat);
        return '<div class="card"><div class="row between"><h3>' + isl.name + ' · ' + isl.type + '</h3><span class="pill">' + isl.size + '단계 · ' + isl.climate + '</span></div>' +
          '<div class="small">사람 ' + isl.people + ' · 산물 ' + isl.produce.join(' · ') + ' · 위험 ' + isl.danger + '</div>' +
          '<div class="small">' + isl.story[0] + ' ' + isl.story[1] + ' · ' + isl.story[2] + ' ' + isl.story[3] + (isl.claimed ? ' · 개척자 ' + isl.claimed : '') + '</div>' +
          '<div class="small">항해 · ' + t.days + '일 · 위험 ' + Math.round(t.risk * 100) + '%</div>' +
          '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'islandSailNow\',\'' + isl.id + '\')">배로 간다</button><button class="btn sm" onclick="A(\'islandClaimNow\',\'' + isl.id + '\')">개척한다 (100)</button></div></div>';
      }).join('') : '<div class="card"><div class="small">아직 아는 섬이 없다. 배를 타고 나가야 한다.</div></div>') +
      (function(){var d=ISLANDS.filter(function(x){return x.deserted;}).slice(0,6);return '<div class="card"><h3>무인도</h3><div class="small">무인도 ' + ISLANDS.filter(function(x){return x.deserted;}).length + '곳 · 표류하면 물·불·먹을 것·구조 신호를 직접 구해야 한다.</div>' + d.map(function(x){return '<div class="row between mt6"><span>' + x.name + ' · ' + x.type + '<br><span class="small">위험 ' + x.danger + ' · ' + (x.wild||'야생 것') + '</span></span><button class="btn sm" onclick="A(\'islandDriftNow\',\'' + x.id + '\')">표류해 본다</button></div>';}).join('') + '</div>';})() +
      '<div class="card"><h3>알려진 섬의 형편</h3>' + Object.keys(F.types).map(function (t) { return '<div class="row between mt6"><span>' + t + '</span><span class="pill">' + F.types[t] + '곳</span></div>'; }).join('') + '</div>' +
      '<div class="card"><h3>새 섬 찾기</h3><div class="small">지도에 없는 섬으로 나가 본다.</div><button class="btn wide mt6" onclick="A(\'islandFindNow\')">먼 바다로 나간다</button></div>' +
      '<button class="btn ghost wide mt10" onclick="go(\'village\')">돌아간다</button>';
  };
  ACT.islandDriftNow = function (id) { var r = islandDrift(id); toast(r.msg); render(); };
  ACT.islandBoat = function (b) { UI.islandBoat = b; render(); };
  ACT.islandSailNow = function (id) { var r = islandSail(id, UI.islandBoat); toast(r.msg); render(); };
  ACT.islandClaimNow = function (id) { var r = islandClaim(id); toast(r.msg); render(); };
  ACT.islandFindNow = function () {
    var s = I(), pool = ISLANDS.filter(function (x) { return !x.known; });
    if (!pool.length) { toast('더 찾을 섬이 없다'); return; }
    var isl = pool[Math.floor(Math.random() * pool.length)];
    var r = islandSail(isl.id, UI.islandBoat);
    toast(r.msg); render();
  };
})();
