/* ── 낚시와 수중 동굴: 찌의 손맛 · 숨과 어둠 ─────────────────
   물고기 40종이 지역·깊이·시간·계절·날씨에 따라 다르게 나온다.
   물속에서는 숨이 줄고 추위·수압·어둠이 압박한다. */
(function () {
  var FISH = [
    ['붕어', '민물', '낮', '봄', 1, 0.2, 1.2], ['잉어', '민물', '낮', '여름', 3, 1, 8], ['메기', '민물', '밤', '여름', 4, 1, 12],
    ['가물치', '민물', '밤', '여름', 5, 1, 10], ['피라미', '민물', '낮', '봄', 1, 0.05, 0.3], ['송어', '민물', '새벽', '봄', 4, 0.5, 5],
    ['은어', '민물', '낮', '여름', 3, 0.2, 1], ['쏘가리', '민물', '새벽', '가을', 6, 0.5, 4], ['장어', '민물', '밤', '여름', 7, 0.5, 3],
    ['동자개', '민물', '밤', '여름', 3, 0.2, 1.5], ['숭어', '강어귀', '낮', '가을', 4, 0.5, 4], ['농어', '강어귀', '새벽', '가을', 6, 1, 8],
    ['전어', '강어귀', '낮', '가을', 2, 0.1, 0.6], ['황어', '강어귀', '낮', '봄', 3, 0.3, 2], ['뱀장어', '강어귀', '밤', '여름', 8, 1, 5],
    ['고등어', '바다', '낮', '가을', 3, 0.3, 2], ['갈치', '바다', '밤', '가을', 5, 0.5, 4], ['조기', '바다', '새벽', '봄', 4, 0.2, 1.5],
    ['멸치', '바다', '낮', '봄', 1, 0.01, 0.05], ['참치', '바다', '새벽', '여름', 12, 10, 120], ['청새치', '바다', '낮', '여름', 14, 20, 200],
    ['상어', '바다', '밤', '여름', 15, 30, 300], ['가오리', '바다', '밤', '가을', 8, 2, 20], ['복어', '바다', '낮', '겨울', 6, 0.5, 6],
    ['대구', '바다', '밤', '겨울', 5, 1, 15], ['명태', '바다', '새벽', '겨울', 4, 1, 10], ['연어', '바다', '새벽', '가을', 8, 2, 20],
    ['도미', '바다', '낮', '봄', 6, 0.5, 5], ['우럭', '바다', '낮', '여름', 4, 0.3, 3], ['광어', '바다', '밤', '가을', 7, 1, 10],
    ['장어2', '호수', '밤', '여름', 6, 0.5, 4], ['빙어', '호수', '새벽', '겨울', 2, 0.02, 0.1], ['산천어', '호수', '새벽', '봄', 5, 0.2, 2],
    ['호수잉어', '호수', '낮', '여름', 4, 1, 9], ['물메기', '호수', '밤', '가을', 3, 0.3, 2], ['늪붕어', '늪', '밤', '여름', 2, 0.2, 1],
    ['늪가물치', '늪', '밤', '여름', 6, 1, 9], ['늪뱀', '늪', '밤', '여름', 7, 0.5, 3], ['동굴붕어', '동굴', '언제나', '언제나', 3, 0.1, 0.8],
    ['동굴메기', '동굴', '언제나', '언제나', 7, 1, 8], ['수정빛고기', '동굴', '언제나', '언제나', 10, 0.2, 2], ['심해등불', '깊은바다', '밤', '겨울', 12, 0.5, 6],
    ['심해아귀', '깊은바다', '밤', '언제나', 14, 2, 20], ['유리해파리', '깊은바다', '밤', '여름', 8, 0.1, 1], ['은빛비늘', '깊은바다', '새벽', '겨울', 16, 3, 30],
    ['정어리', '바다', '언제나', '언제나', 1, 0.05, 0.3], ['전갱이', '바다', '낮', '여름', 2, 0.2, 1], ['놀래미', '바다', '낮', '언제나', 3, 0.3, 2], ['꽁치', '바다', '밤', '가을', 3, 0.2, 1], ['개복치', '바다', '낮', '여름', 7, 5, 60], ['전설의잉어', '호수', '새벽', '봄', 30, 20, 80], ['비온뒤무지개', '민물', '낮', '여름', 20, 1, 8], ['밤눈고기', '바다', '밤', '겨울', 18, 2, 15]
  ].map(function (x, i) { return { id: 'f' + i, n: x[0], where: x[1], time: x[2], season: x[3], rarity: x[4], min: x[5], max: x[6] }; });
  var CAVES = [
    { id: 'lakecave', n: '검은 호수 수중 굴', depth: 3, rooms: ['입구', '갈림길', '산호 방', '수압 문', '숨은 방', '수호자 방'], treasure: '진주' },
    { id: 'coastcave', n: '달빛 해안 물굴', depth: 2, rooms: ['물가', '조류 길', '진주 조개밭', '잠긴 길', '옛 제단'], treasure: '산호' },
    { id: 'swampcave', n: '수렁 늪 물속 굴', depth: 2, rooms: ['늪 입구', '뿌리 미로', '독 물길', '숨은 방'], treasure: '약초' },
    { id: 'deepcave', n: '깊은 바다 굴', depth: 5, rooms: ['푸른 어귀', '수압 문', '등불 길', '가라앉은 배', '심해 방', '수호자 둥지'], treasure: '은빛비늘' },
    { id: 'minecave', n: '폐광 지하수로', depth: 2, rooms: ['갱 입구', '물 찬 길', '수정 방', '잠긴 길'], treasure: '수정' }
  ];
  window.FISH_TYPES = FISH; window.DIVE_CAVES = CAVES;
  function J(n, k) { return window.josa ? josa(n, k) : n; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function chance(p) { return Math.random() < p; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function S() {
    if (!G.fish2) G.fish2 = { records: {}, caught: {}, gear: { rod: 1, bait: 10, light: 1 }, day: 0, log: [], dives: 0, nearDeath: 0, broke: 0, total: 0 };
    if (!G.fish2.records) G.fish2.records = {};
    if (!G.fish2.caught) G.fish2.caught = {};
    if (!G.fish2.gear) G.fish2.gear = { rod: 1, bait: 10, light: 1 };
    if (!G.fish2.log) G.fish2.log = [];
    return G.fish2;
  }
  window.fishInit = S;
  window.fishWhere = function (place) {
    if (place === 'coast') return '바다';
    if (place === 'port') return '바다';
    if (place === 'lake') return '호수';
    if (place === 'swamp') return '늪';
    if (place === 'peaks') return '민물';
    if (place === 'canyon' || place === 'ruins') return '동굴';
    if (place === 'forest') return '민물';
    return '민물';
  };
  window.fishPool = function (where, weather) {
    var t = window.timeName ? timeName() : '낮';
    function timeOk(mt) { if (mt === '언제나') return true; if (t === '아침') return mt === '새벽' || mt === '낮'; if (t === '저녁') return mt === '낮' || mt === '밤'; return mt === t; }
    return FISH.filter(function (f) {
      if (f.where !== where) return false;
      if (!timeOk(f.time)) return false;
      if (f.season !== '언제나' && f.season !== G.season) return false;
      if (f.id === 'f46' && weather !== '비') return false;
      return true;
    });
  };
  window.fishCast = function (where) {
    var s = S(); where = where || fishWhere(G.place);
    if (s.gear.bait <= 0) return { ok: false, msg: '미끼가 없다' };
    s.gear.bait--;
    var pool = fishPool(where, G.weather);
    if (!pool.length) return { ok: false, msg: '지금은 물고기가 물지 않는다' };
    var f = pick(pool);
    s.pending = { fish: f, stage: 'bite', where: where, tries: 0 };
    return { ok: true, msg: '찌를 던졌다 · ' + where + ' · 잠시 기다린다', fish: f };
  };
  window.fishReact = function (action) {
    var s = S(), p = s.pending;
    if (!p) return { ok: false, msg: '던진 찌가 없다' };
    p.tries++;
    var good = (p.stage === 'bite' && action === 'pull') || (p.stage === 'run' && action === 'hold') || (p.stage === 'jump' && action === 'slack');
    if (good) {
      if (chance(.35 + (s.gear.rod - 1) * .1)) {
        var len = Math.round((p.fish.min + Math.random() * (p.fish.max - p.fish.min)) * 100) / 100;
        var weight = Math.round(len * (0.6 + Math.random() * .8) * 100) / 100;
        s.total++; s.caught[p.fish.n] = (s.caught[p.fish.n] || 0) + 1;
        var rec = s.records[p.fish.n];
        if (!rec || len > rec.len) { s.records[p.fish.n] = { len: len, weight: weight, day: G.day }; }
        var value = Math.round(p.fish.rarity * 6 + len * 2);
        if (!G.bag[p.fish.n]) G.bag[p.fish.n] = 0; G.bag[p.fish.n]++;
        s.pending = null;
        s.log.push({ day: G.day, text: p.fish.n + ' ' + len + '자 · ' + weight + '근을 잡았다' });
        return { ok: true, msg: J(p.fish.n, '을') + ' 잡았다 · 길이 ' + len + ' · 무게 ' + weight + ' · 값 ' + value + '금화', value: value, len: len };
      }
      s.broke++; s.pending = null;
      return { ok: false, msg: '큰 놈이 줄을 끊었다 · 낚싯대가 휘었다', broke: 1 };
    }
    if (p.stage === 'bite') { p.stage = 'run'; return { ok: true, msg: '찌가 가라앉는다 · 줄을 느슨히 해야 한다' }; }
    if (p.stage === 'run') { p.stage = 'jump'; return { ok: true, msg: '물고기가 뛴다 · 이번엔 튕겨야 한다' }; }
    s.pending = null;
    return { ok: false, msg: '놓쳤다 · 물고기가 달아났다' };
  };
  window.fishSell = function (name, n) {
    n = n || 1; if (!(G.bag[name] >= n)) return { ok: false, msg: '가진 것이 모자란다' };
    var val = 8 + rnd(20); G.bag[name] -= n; gold(val);
    return { ok: true, msg: name + '을(를) 팔아 ' + val + '금화를 받았다' };
  };

  /* ── 수중 동굴 ─────────────────────────────── */
  window.diveStart = function (caveId, light) {
    var s = S(), c = byId(CAVES, caveId); if (!c) return { ok: false, msg: '그런 굴이 없다' };
    if (s.gear.light <= 0 && !light) return { ok: false, msg: '횃불이나 수정이 없다' };
    s.dive = { id: c.id, room: 0, breath: 100, cold: 0, pressure: 0, light: light || 1, found: [], log: [] };
    s.dives++;
    return { ok: true, msg: c.n + '에 들어갔다 · 숨 100 · 횃불 ' + (light || 1) + ' · 어둡다' };
  };
  window.diveMove = function (dir) {
    var s = S(), d = s.dive, c = byId(CAVES, d && d.id); if (!d) return { ok: false, msg: '물속이 아니다' };
    d.breath -= 8 + c.depth * 2; d.pressure += c.depth; d.cold += G.season === '겨울' ? 3 : 1;
    if (!d.light) d.breath -= 10;
    var idx = clamp(d.room + (dir === 'back' ? -1 : 1), 0, c.rooms.length - 1);
    d.room = idx;
    var out = c.rooms[idx] + '에 이르렀다 · 숨 ' + Math.max(0, d.breath.total ? d.breath : d.breath) + ' · 수압 ' + d.pressure + ' · 추위 ' + d.cold;
    if (d.breath <= 0) { G.hp = Math.max(1, Math.round(G.hp * .4)); s.nearDeath++; s.dive = null; return { ok: false, msg: '숨이 끊겨 정신을 잃었다 · 겨우 물 밖으로 끌려 나왔다', nearDeath: 1 }; }
    if (chance(.25)) {
      var t = c.treasure; d.found.push(t);
      if (!G.bag[t]) G.bag[t] = 0; G.bag[t]++;
      out += ' · ' + t + '을(를) 찾았다';
    }
    if (chance(.18)) { G.hp = Math.max(1, G.hp - 4); out += ' · 수호자가 할퀴었다'; }
    return { ok: true, msg: out, room: c.rooms[idx], breath: d.breath };
  };
  window.diveLight = function () {
    var s = S(), d = s.dive; if (!d) return { ok: false, msg: '물속이 아니다' };
    if (s.gear.light <= 0) return { ok: false, msg: '횃불이 없다' };
    s.gear.light--; d.light = (d.light || 0) + 1; d.breath = Math.min(100, d.breath + 5);
    return { ok: true, msg: '횃불을 밝혔다 · 어둠이 물러난다' };
  };
  window.diveFight = function () {
    var s = S(), d = s.dive; if (!d) return { ok: false, msg: '물속이 아니다' };
    var win = Math.random() < .4 + (G.level || 1) * .01;
    d.breath -= 12;
    if (win) { gold(20 + rnd(30)); return { ok: true, msg: '수중 몬스터를 물리쳤다 · 무기가 느려 숨이 더 들었다' }; }
    G.hp = Math.max(1, G.hp - 8);
    return { ok: false, msg: '물속에서는 칼이 느리다 · 크게 다쳤다' };
  };
  window.diveLeave = function () {
    var s = S(); if (!s.dive) return { ok: false, msg: '물속이 아니다' };
    var d = s.dive; s.dive = null;
    return { ok: true, msg: '물 밖으로 나왔다 · 찾은 것 ' + (d.found.join(' · ') || '없음') };
  };
  window.fishFacts = function () {
    var s = S();
    return { types: FISH.length, caughtTypes: Object.keys(s.caught).length, total: s.total, records: Object.keys(s.records).length, broke: s.broke, nearDeath: s.nearDeath, dives: s.dives, gear: s.gear, log: s.log.slice(-6), pending: !!s.pending, dive: s.dive };
  };

  function head(t) { return '<div class="pad"><div class="sechead"><span>' + t + '</span></div>'; }
  VIEWS.fish2 = function (sc) {
    var s = S(), F = fishFacts(), where = fishWhere(G.place);
    var pool = fishPool(where, G.weather);
    sc.innerHTML = head('낚시 · 물고기 ' + F.types + '종') +
      '<div class="small">' + where + ' · ' + timeName() + ' · ' + G.season + ' · ' + G.weather + ' · 지금 물리는 것 ' + pool.length + '종</div>' +
      '<div class="card"><h3>낚시</h3><div class="small">낚싯대 ' + s.gear.rod + ' · 미끼 ' + s.gear.bait + ' · 횃불 ' + s.gear.light + '</div>' +
      '<button class="btn gold wide mt6" onclick="A(\'fishCastNow\')">찌를 던진다</button>' +
      '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'fishReactNow\',\'pull\')">당긴다</button><button class="btn sm" onclick="A(\'fishReactNow\',\'hold\')">느슨히</button><button class="btn sm" onclick="A(\'fishReactNow\',\'slack\')">튕긴다</button></div>' +
      (s.pending ? '<div class="okbox mt6">' + s.pending.fish.n + '이(가) 물었다 · ' + s.pending.stage + '</div>' : '') + '</div>' +
      '<div class="card"><h3>물고기 도감</h3>' + FISH.filter(function (f) { return f.where === where; }).map(function (f) {
        var r = s.records[f.n];
        return '<div class="row between mt6"><span>' + (s.caught[f.n] ? f.n : '모르는 물고기') + '<br><span class="small">' + f.where + ' · ' + f.time + ' · ' + f.season + ' · 희귀 ' + f.rarity + '</span></span><span class="pill">' + (r ? r.len + '자 ' + r.weight + '근' : '기록 없음') + '</span></div>';
      }).join('') + '</div>' +
      '<div class="card"><h3>수중 동굴</h3>' + CAVES.map(function (c) {
        return '<button class="btn wide mt6" onclick="A(\'diveStartNow\',\'' + c.id + '\')">' + c.n + ' · 깊이 ' + c.depth + ' · ' + c.rooms.length + '방</button>';
      }).join('') + '</div>' +
      (s.dive ? '<div class="card"><h3>' + byId(CAVES, s.dive.id).n + '</h3><div class="small">숨 ' + s.dive.breath + ' · 수압 ' + s.dive.pressure + ' · 추위 ' + s.dive.cold + ' · 빛 ' + s.dive.light + '</div><div class="grid3 mt6"><button class="btn sm" onclick="A(\'diveMoveNow\',\'go\')">나아간다</button><button class="btn sm" onclick="A(\'diveMoveNow\',\'back\')">돌아간다</button><button class="btn sm" onclick="A(\'diveLightNow\')">횃불</button><button class="btn sm" onclick="A(\'diveFightNow\')">싸운다</button><button class="btn sm" onclick="A(\'diveLeaveNow\')">나온다</button></div></div>' : '') +
      '<button class="btn ghost wide mt10" onclick="go(\'village\')">돌아간다</button>';
  };
  ACT.fishCastNow = function () { var r = fishCast(); toast(r.msg); render(); };
  ACT.fishReactNow = function (a) { var r = fishReact(a); toast(r.msg); render(); };
  ACT.diveStartNow = function (id) { var r = diveStart(id); toast(r.msg); render(); };
  ACT.diveMoveNow = function (d) { var r = diveMove(d); toast(r.msg); render(); };
  ACT.diveLightNow = function () { var r = diveLight(); toast(r.msg); render(); };
  ACT.diveFightNow = function () { var r = diveFight(); toast(r.msg); render(); };
  ACT.diveLeaveNow = function () { var r = diveLeave(); toast(r.msg); render(); };
})();
