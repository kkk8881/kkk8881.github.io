/* ── 몬스터 노비: 길들이고 부리되, 자식은 자유롭게 ─────────────
   잘 따르는 종과 자존심 강한 종이 따로 있다. 혹사하면 달아나고
   무리가 습격한다. 몬스터 노비의 자식은 노비가 아니다. */
(function () {
  var SP = [
    ['들개', '잘 따름', 2, '경비·사냥', '고기'], ['늑대', '무리 따름', 4, '사냥·경비', '고기'],
    ['골렘', '명령 따름', 5, '운반·광산', '돌'], ['슬라임', '느림', 2, '청소·부식', '쓰레기'],
    ['고블린', '겁 많음', 4, '함정·잡일', '잡식'], ['오크', '자존심 강함', 8, '전투·경작', '고기'],
    ['드레이크', '자존심 강함', 9, '전투·비행', '고기'], ['정령', '명령 거부', 7, '마법·불', '없음'],
    ['거인', '느림', 8, '운반·건설', '잡식'], ['하피', '자존심 강함', 6, '정찰·약탈', '고기'],
    ['거미', '은밀', 4, '실 짜기·함정', '곤충'], ['사마귀', '사나움', 6, '전투·베기', '고기'],
    ['거북인', '온순', 3, '운반·물일', '풀'], ['게인', '온순', 3, '물일·광산', '잡식'],
    ['나무인간', '온순', 4, '경작·건설', '물'], ['버섯인간', '느림', 3, '경작·독', '부식물'],
    ['언데드', '명령 따름', 4, '밤일·경비', '없음'], ['뱀인간', '은밀', 5, '독·잠행', '고기'],
    ['미노타우로스', '사나움', 9, '전투·운반', '고기'], ['크라켄', '길들기 어려움', 10, '배일·전투', '고기'],
    ['엘프', '자존심 강함', 9, '사냥·마법·궁술', '풀'], ['드워프', '끝까지 굽히지 않음', 8, '공방·광산·건설', '잡식'], ['오크', '다루기 쉬움', 4, '전투·경작·운반', '고기'], ['고블린', '겁 많음', 3, '잡일·함정', '잡식'], ['수인', '무리 따름', 5, '사냥·경비', '고기'], ['용인', '자존심 강함', 10, '전투·비행', '고기']
  ].map(function (x, i) { return { id: 'bs' + i, n: x[0], temper: x[1], need: x[2], work: x[3], food: x[4] }; });
  function J(n, k) { return window.josa ? josa(n, k) : n; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function chance(p) { return Math.random() < p; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function M() {
    if (!G.mbeasts) G.mbeasts = { list: [], seq: 0, log: [], fear: 0, raids: 0 };
    if (!G.mbeasts.list) G.mbeasts.list = [];
    if (!G.mbeasts.log) G.mbeasts.log = [];
    return G.mbeasts;
  }
  window.mbeastInit = M;
  window.MBEAST_SPECIES = SP;
  window.mbeastCapture = function (spId) {
    var s = SP.filter(function (x) { return x.id === spId; })[0]; if (!s) return { ok: false, msg: '그런 몬스터가 없다' };
    var m = M();
    var skill = (G.stats && G.stats.tamed) || 0;
    if (chance(clamp(.25 + skill * .05 - s.need * .03, .05, .9))) {
      m.seq++;
      var b = { id: 'mb' + m.seq, sp: s.id, n: s.n, name: pick(['검은', '붉은', '작은', '큰', '말 잘 듣는', '사나운']) + ' ' + s.n, tame: 20 + rnd(30), temper: s.temper, work: '', mood: 40, health: 80, abuse: 0, free: 0, child: 0, love: 10 };
      m.list.push(b); if (G.stats) G.stats.tamed = (G.stats.tamed || 0) + 1;
      return { ok: true, msg: J(b.name, '을') + ' 사로잡았다 · 길들이기 ' + b.tame + ' · ' + s.temper };
    }
    return { ok: false, msg: s.n + '이(가) 물어뜯고 달아났다 · 길들이기 숙련이 모자란다' };
  };
  window.mbeastTame = function (id, tool) {
    var m = M(), b = m.list.filter(function (x) { return x.id === id; })[0]; if (!b) return { ok: false, msg: '없는 몬스터' };
    var s = SP.filter(function (x) { return x.id === b.sp; })[0];
    var bonus = { '먹이': 10, '우리': 8, '사슬': 6, '마법 굴레': 20 }[tool] || 0;
    if (G.gold < 5) return { ok: false, msg: '값이 모자란다' };
    gold(-5);
    var p = clamp(.3 + bonus * .02 + (G.stats.tamed || 0) * .02 - s.need * .03, .05, .9);
    if (chance(p)) { b.tame = clamp(b.tame + 8 + bonus, 0, 100); b.mood = clamp(b.mood + 5, 0, 100); return { ok: true, msg: b.name + '이(가) 따랐다 · 길들이기 ' + b.tame }; }
    b.tame = clamp(b.tame - 3, 0, 100); b.mood = clamp(b.mood - 5, 0, 100);
    return { ok: false, msg: b.name + '이(가) 물었다 · 길들이기 ' + b.tame };
  };
  window.mbeastWork = function (id, work) {
    var m = M(), b = m.list.filter(function (x) { return x.id === id; })[0]; if (!b) return { ok: false, msg: '없는 몬스터' };
    if (b.tame < 30) return { ok: false, msg: '아직 길들지 않았다' };
    var s = SP.filter(function (x) { return x.id === b.sp; })[0];
    var fit = s.work.indexOf(work) >= 0 ? 1.4 : .7;
    var out = Math.round((b.tame / 20 + (G.level || 1)) * fit);
    if (chance(.12 - b.tame / 1000)) { b.abuse++; b.mood = clamp(b.mood - 10, 0, 100); return { ok: false, msg: b.name + '이(가) 일을 거부하고 물었다 · 사고가 났다' }; }
    b.work = work; b.mood = clamp(b.mood - 2, 0, 100); b.abuse += 1;
    if (b.abuse > 6 && chance(.2)) { m.list = m.list.filter(function (x) { return x.id !== id; }); m.raids++; m.log.push({ day: G.day, text: b.name + '이(가) 혹사를 견디다 못해 달아났다' }); return { ok: false, msg: b.name + '이(가) 달아났다 · 무리에 알렸다', escaped: 1 }; }
    return { ok: true, msg: b.name + '이(가) ' + work + '을(를) 했다 · 성과 ' + out, out: out };
  };
  window.mbeastChild = function (id) {
    var m = M(), b = m.list.filter(function (x) { return x.id === id; })[0]; if (!b) return { ok: false, msg: '없는 몬스터' };
    b.child = 1;
    return { ok: true, msg: b.name + '의 새끼가 태어났다 · 자유로운 몸이다 · 노비 신분은 물려지지 않는다', free: 1 };
  };
  window.mbeastRelease = function (id) {
    var m = M(), b = m.list.filter(function (x) { return x.id === id; })[0]; if (!b) return { ok: false, msg: '없는 몬스터' };
    m.list = m.list.filter(function (x) { return x.id !== id; });
    if (chance(.5)) return { ok: true, msg: b.name + '을(를) 풀어 주었다 · 따르며 동료가 되겠다고 한다', companion: 1 };
    if (chance(.5)) return { ok: true, msg: b.name + '을(를) 풀어 주었다 · 무리로 돌아가 은혜를 갚겠다고 한다', repay: 1 };
    return { ok: true, msg: b.name + '을(를) 풀어 주었다 · 원한을 품고 돌아갔다', grudge: 1 };
  };
  window.mbeastVillage = function () {
    var m = M(); if (!m.list.length) return { ok: true, msg: '몬스터 노비가 없다' };
    m.fear = clamp(m.fear + 10, 0, 100);
    return { ok: false, msg: '몬스터 노비를 데리고 마을에 들어갔다 · 사람들이 문을 닫고 피한다 · 두려움 ' + m.fear };
  };
  window.mbeastRaceReaction = function (spId) {
    var s = SP.filter(function (x) { return x.id === spId; })[0]; if (!s) return { ok: false, msg: '없는 종족' };
    if (s.n === '엘프') return { ok: false, level: '매우 강함', text: '엘프 숲이 몸값을 요구하고 사절을 보낸다 · 외교가 크게 나빠진다', ransom: 200 };
    if (s.n === '드워프') return { ok: false, level: '강함', text: '드워프 산맥이 보복을 준비한다 · 쇠와 기술 거래가 끊긴다', ransom: 160 };
    if (s.n === '오크') return { ok: false, level: '보통', text: '오크 부족이 같은 종을 풀어 달라 한다 · 거절하면 습격이 온다', ransom: 80 };
    if (s.n === '고블린') return { ok: false, level: '약함', text: '고블린 굴락이 값을 부르지만 크게 나서지 못한다', ransom: 40 };
    return { ok: true, level: '없음', text: '사람 나라는 크게 반응하지 않는다', ransom: 0 };
  };
  window.mbeastFacts = function () {
    var m = M(), easy = 0, hard = 0;
    m.list.forEach(function (b) { if (b.tame >= 50) easy++; else hard++; });
    return { total: m.list.length, tamed: easy, untamed: hard, raids: m.raids, fear: m.fear, log: m.log.slice(-6) };
  };

  function head(t) { return '<div class="pad"><div class="sechead"><span>' + t + '</span></div>'; }
  VIEWS.mbeasts = function (sc) {
    var m = M(), F = mbeastFacts();
    sc.innerHTML = head('몬스터 노비') +
      '<div class="small">길들이기 숙련·먹이·우리·사슬·마법 굴레가 든다. 혹사하면 달아나고 무리가 습격한다. 자식은 자유로운 몸이다.</div>' +
      '<div class="card"><h3>사로잡기</h3><div class="grid3 mt6">' + SP.map(function (s) { return '<button class="btn sm" onclick="A(\'mbeastCatchNow\',\'' + s.id + '\')">' + s.n + '<br><span class="small">' + s.temper + ' · ' + s.work + '</span></button>'; }).join('') + '</div></div>' +
      m.list.map(function (b) {
        return '<div class="card"><div class="row between"><h3>' + b.name + '</h3><span class="pill">길들이기 ' + b.tame + '</span></div>' +
          '<div class="small">' + b.temper + ' · 기분 ' + b.mood + ' · 혹사 ' + b.abuse + (b.child ? ' · 새끼 있음(자유)' : '') + '</div>' +
          '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'mbeastTameNow\',\'' + b.id + '\',\'먹이\')">먹이</button><button class="btn sm" onclick="A(\'mbeastTameNow\',\'' + b.id + '\',\'사슬\')">사슬</button><button class="btn sm" onclick="A(\'mbeastTameNow\',\'' + b.id + '\',\'마법 굴레\')">마법 굴레</button></div>' +
          '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'mbeastWorkNow\',\'' + b.id + '\',\'경작\')">경작</button><button class="btn sm" onclick="A(\'mbeastWorkNow\',\'' + b.id + '\',\'운반\')">운반</button><button class="btn sm" onclick="A(\'mbeastWorkNow\',\'' + b.id + '\',\'광산\')">광산</button><button class="btn sm" onclick="A(\'mbeastWorkNow\',\'' + b.id + '\',\'경비\')">경비</button><button class="btn sm" onclick="A(\'mbeastWorkNow\',\'' + b.id + '\',\'전투\')">전투</button><button class="btn sm" onclick="A(\'mbeastWorkNow\',\'' + b.id + '\',\'사냥\')">사냥</button></div>' +
          '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'mbeastChildNow\',\'' + b.id + '\')">새끼</button><button class="btn sm" onclick="A(\'mbeastReleaseNow\',\'' + b.id + '\')">풀어 준다</button></div></div>';
      }).join('') +
      '<div class="card"><h3>종족의 반응</h3><div class="small">엘프·드워프·오크 같은 사람형 종족을 부리면 그 나라가 몸값과 보복을 요구한다. 자식은 평민으로 태어난다.</div><div class="grid3 mt6"><button class="btn sm" onclick="A(\'mbeastRaceNow\',\'bs20\')">엘프 반응</button><button class="btn sm" onclick="A(\'mbeastRaceNow\',\'bs21\')">드워프 반응</button><button class="btn sm" onclick="A(\'mbeastRaceNow\',\'bs22\')">오크 반응</button></div></div>' +
      '<div class="card"><h3>마을의 반응</h3><div class="small">두려움 ' + Math.round(F.fear) + ' · 탈주·습격 ' + F.raids + '번</div><button class="btn wide mt6" onclick="A(\'mbeastVillageNow\')">몬스터 노비를 데리고 마을에 간다</button></div>' +
      (F.log.length ? '<div class="card"><h3>기록</h3>' + F.log.slice().reverse().map(function (l) { return '<div class="small mb6">' + l.day + '일째 · ' + l.text + '</div>'; }).join('') + '</div>' : '') +
      '<button class="btn ghost wide mt10" onclick="go(\'village\')">돌아간다</button>';
  };
  ACT.mbeastRaceNow = function (id) { var r = mbeastRaceReaction(id); toast(r.level + ' · ' + r.text); render(); };
  ACT.mbeastCatchNow = function (id) { var r = mbeastCapture(id); toast(r.msg); render(); };
  ACT.mbeastTameNow = function (id, t) { var r = mbeastTame(id, t); toast(r.msg); render(); };
  ACT.mbeastWorkNow = function (id, w) { var r = mbeastWork(id, w); toast(r.msg); render(); };
  ACT.mbeastChildNow = function (id) { var r = mbeastChild(id); toast(r.msg); render(); };
  ACT.mbeastReleaseNow = function (id) { var r = mbeastRelease(id); toast(r.msg); render(); };
  ACT.mbeastVillageNow = function () { var r = mbeastVillage(); toast(r.msg); render(); };
})();
