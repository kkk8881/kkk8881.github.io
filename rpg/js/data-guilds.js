/* ── 길드: 마을마다 다른 조합과 서열 ─────────────────────────
   직업별 길드가 따로 있고, 마을 규모와 성격에 따라 수가 다르다.
   가입하면 값과 통행이 유리해지지만 회비·독점·분쟁에 묶인다. */
(function () {
  var TYPES = [
    { id: 'thief', n: '도둑 길드', job: '범죄', rule: '훔친 것을 길드 밖에 팔지 않는다', perk: '장물 처리·소매치기 정보', dues: 4, rival: 'merchant' },
    { id: 'adventure', n: '모험가·의뢰 길드', job: '모험', rule: '의뢰를 가로채지 않는다', perk: '의뢰·등급·동료 소개', dues: 5, rival: 'mercenary' },
    { id: 'merchant', n: '상인 길드', job: '교역', rule: '값을 길드가 정한다', perk: '값·통행·신용', dues: 8, rival: 'smuggle' },
    { id: 'artisan', n: '장인 길드', job: '장인', rule: '도제를 함부로 빼가지 않는다', perk: '재료·기술·독점', dues: 6, rival: 'miner' },
    { id: 'mercenary', n: '용병 길드', job: '군사', rule: '계약 없이 칼을 쓰지 않는다', perk: '고용·계약·부상 치료', dues: 6, rival: 'adventure' },
    { id: 'sailor', n: '뱃사람·어부 길드', job: '해상', rule: '남의 그물을 끊지 않는다', perk: '배·물때·항로', dues: 4, rival: 'smuggle' },
    { id: 'miner', n: '광부 길드', job: '광업', rule: '광맥을 혼자 차지하지 않는다', perk: '광맥·장비·갱 안전', dues: 5, rival: 'artisan' },
    { id: 'healer', n: '약초·치료 길드', job: '의료', rule: '약값을 두 배로 부르지 않는다', perk: '약초·치료·병 정보', dues: 4, rival: 'artisan' },
    { id: 'bard', n: '음유시인 길드', job: '예술', rule: '남의 노래를 제 것으로 하지 않는다', perk: '무대·소문·이야기', dues: 3, rival: 'merchant' },
    { id: 'hunter', n: '사냥꾼·밀렵 길드', job: '사냥', rule: '밀렵은 길드 몫을 낸다', perk: '사냥터·덫·값', dues: 3, rival: 'thief' },
    { id: 'smuggle', n: '밀수·암상인 조합', job: '밀수', rule: '세관에 이름을 대지 않는다', perk: '숨은 길·값·보증', dues: 7, rival: 'merchant' },
    { id: 'butcher', n: '도축·정육 조합', job: '정육', rule: '검사한 고기만 낸다', perk: '도축장·고기 값', dues: 3, rival: 'healer' },
    { id: 'funeral', n: '장의사 길드', job: '장의', rule: '시신을 함부로 다루지 않는다', perk: '장례·묘지·유언', dues: 3, rival: 'healer' },
    { id: 'courier', n: '전령·우편 길드', job: '전령', rule: '편지를 열지 않는다', perk: '먼 곳 소식·빠른 길', dues: 4, rival: 'spy' },
    { id: 'labor', n: '품팔이 소개소', job: '품팔이', rule: '품삯을 떼지 않는다', perk: '일자리·품삯·숙소', dues: 2, rival: 'labor' },
    { id: 'knight', n: '기사단·성기사단', job: '기사', rule: '맹세를 어기지 않는다', perk: '명예·말·갑옷', dues: 10, rival: 'mercenary' },
    { id: 'spy', n: '정찰·첩보 길드', job: '첩보', rule: '의뢰인의 이름을 말하지 않는다', perk: '정보·감시·위장', dues: 6, rival: 'courier' }
  ];
  window.GUILD_TYPES = TYPES;
  function J(n, k) { return window.josa ? josa(n, k) : n; }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; } return h >>> 0; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function chance(p) { return Math.random() < p; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /* ── 230 직업을 길드에 붙인다 ──────────────── */
  window.guildForJob = function (jb) {
    if (!jb) return '자유';
    var g = jb.group, n = jb.name;
    if (/도둑|소매치기|밀수|사기|암살|장물|위조|소굴/.test(n)) return 'thief';
    if (/밀렵/.test(n)) return 'hunter';
    if (/사냥꾼|사냥|덫|올가미/.test(n)) return 'hunter';
    if (/정육|도축|푸주|백정/.test(n)) return 'butcher';
    if (/장의|묘지|염|관/.test(n)) return 'funeral';
    if (/전령|우편|마부|뱃사공|사환/.test(n)) return 'courier';
    if (/품팔이|머슴|노비|소개/.test(n)) return 'labor';
    if (/기사|성기사/.test(n)) return 'knight';
    if (/정찰|첩보|정보|감시/.test(n)) return 'spy';
    if (g === '해상') return 'sailor';
    if (g === '광업') return 'miner';
    if (g === '의료') return 'healer';
    if (g === '예술') return 'bard';
    if (g === '교회') return 'funeral';
    if (g === '군사') return 'mercenary';
    if (g === '교역') return 'merchant';
    if (g === '운송') return 'courier';
    if (g === '범죄') return 'thief';
    if (g === '금속' || g === '건축' || g === '공예' || g === '직물' || g === '가죽' || g === '식품') return 'artisan';
    if (g === '농업' || g === '목축') return '자유';
    if (g === '행정') return '자유';
    if (g === '마법') return '자유';
    if (g === '종족') return '자유';
    if (/모험|의뢰/.test(n)) return 'adventure';
    return '자유';
  };
  window.guildJobMap = function () {
    var out = {}, free = 0;
    (window.JOBS4 || []).forEach(function (jb) {
      var g = guildForJob(jb), key = g === '자유' ? '자유직' : g;
      if (!out[key]) out[key] = { n: (byId(TYPES, g) || {}).n || '자유직', jobs: [] };
      out[key].jobs.push(jb.name);
      if (g === '자유') free++;
    });
    return { map: out, total: (window.JOBS4 || []).length, free: free };
  };

  /* ── 마을마다 길드 ─────────────────────────── */
  function G2() {
    if (!G.guilds) G.guilds = { cities: {}, join: null, rank: 0, dues: 0, standing: 0, deals: 0, log: [], day: 0, conflicts: 0 };
    if (!G.guilds.cities) G.guilds.cities = {};
    if (!G.guilds.log) G.guilds.log = [];
    return G.guilds;
  }
  window.guildInit = function () { return G2(); };
  function cityOf(id) { return window.cityById ? cityById(id) : null; }
  window.guildsInCity = function (id) {
    var S = G2();
    if (S.cities[id]) return S.cities[id];
    var c = cityOf(id) || { id: id, name: '어딘가', kind: '마을', size: 1 };
    var size = c.size || 1;
    var base = size <= 1 ? 2 : size === 2 ? 6 : size === 3 ? 14 : 24;
    var pool = TYPES.slice();
    var out = [];
    var h = hash(id);
    // 성격에 따라 반드시 있는 길드
    var must = [];
    if (c.kind === '항구 도시' || c.kind === '어촌') must.push('sailor', 'smuggle');
    if (c.kind === '광산 도시') must.push('miner', 'artisan');
    if (c.kind === '신전 도시') must.push('healer', 'funeral');
    if (c.kind === '수도') must.push('merchant', 'knight', 'spy', 'courier');
    if (c.kind === '국경 성채' || c.kind === '광야 초소') must.push('mercenary', 'spy');
    if (c.kind === '도적 소굴') must.push('thief', 'smuggle');
    if (must.length > base) base = must.length;
    must.forEach(function (t) { if (!out.some(function (x) { return x.type === t; })) out.push(mkGuild(t, id, h)); });
    var i = 0;
    while (out.length < base && i < 60) {
      var t = pool[(h + i * 7) % pool.length];
      if (!out.some(function (x) { return x.type === t.id; })) out.push(mkGuild(t.id, id, h + i));
      i++;
    }
    S.cities[id] = { id: id, name: c.name, kind: c.kind, size: size, guilds: out, log: [] };
    return S.cities[id];
  };
  function mkGuild(typeId, cityId, h) {
    var t = byId(TYPES, typeId) || TYPES[0];
    var r = h % 100;
    return {
      type: t.id, n: t.n, members: 8 + r % 90, power: 1 + r % 9, priceBias: Math.round((1 + (r % 20) / 100) * 100) / 100,
      mood: 30 + r % 60, lordTie: r % 4 === 0 ? 1 : 0, rival: t.rival, rule: t.rule, perk: t.perk, dues: t.dues,
      rank: 0, myStanding: 0
    };
  }
  window.guildCity = function (id) { return G2().cities[id] || null; };

  /* ── 가입과 서열 ───────────────────────────── */
  window.guildJoin = function (cityId, typeId) {
    var S = G2(), C = guildsInCity(cityId), g = C.guilds.filter(function (x) { return x.type === typeId; })[0];
    if (!g) return { ok: false, msg: '그 길드가 이 마을에 없다' };
    if (S.join && S.join.city === cityId && S.join.type === typeId) return { ok: false, msg: '이미 들어 있다' };
    var fee = 10 + g.dues * 3;
    if (G.gold < fee) return { ok: false, msg: '가입비 ' + fee + '금화가 모자란다' };
    // 견제하는 길드에 들면 다른 길드가 등을 돌린다
    var enemy = C.guilds.filter(function (x) { return x.type === g.rival; })[0];
    gold(-fee);
    S.join = { city: cityId, type: typeId, name: g.n, day: G.day, rank: 0, dues: g.dues };
    S.rank = 0; S.standing = 0; S.deals = 0;
    g.myStanding = 0;
    if (enemy) { enemy.mood = clamp(enemy.mood - 20, 0, 100); }
    S.log.push({ day: G.day, text: C.name + '의 ' + g.n + '에 들어갔다 · 가입비 ' + fee });
    return { ok: true, msg: C.name + '의 ' + J(g.n, '에') + ' 들어갔다 · 회비 ' + g.dues + '금화', fee: fee };
  };
  window.guildRankName = function (r) { return ['견습', '조합원', '선배', '우두머리'][r || 0]; };
  window.guildWork = function (cityId) {
    var S = G2(); if (!S.join) return { ok: false, msg: '길드에 들어야 일을 받는다' };
    var C = guildsInCity(cityId), g = C.guilds.filter(function (x) { return x.type === S.join.type; })[0];
    var pay = 6 + (g ? g.power : 1) * 2 + S.rank * 4 + rnd(8);
    gold(pay); S.deals++; S.standing = clamp(S.standing + 2, 0, 100);
    S.log.push({ day: G.day, text: '길드 일을 해서 ' + pay + '금화를 받았다' });
    return { ok: true, msg: g.n + ' 일을 해서 ' + pay + '금화를 받았다 · 서열 ' + S.standing, pay: pay };
  };
  window.guildPromote = function (cityId) {
    var S = G2(); if (!S.join) return { ok: false, msg: '길드에 들어야 한다' };
    var need = [15, 45, 90][S.rank] || 90, fee = [20, 80, 200][S.rank] || 200;
    if (S.standing < need) return { ok: false, msg: '서열이 모자란다 (' + S.standing + '/' + need + ')' };
    if (G.gold < fee) return { ok: false, msg: '승급비 ' + fee + '금화가 모자란다' };
    if (S.rank >= 3) return { ok: false, msg: '더 오를 자리가 없다' };
    gold(-fee); S.rank++; S.standing = 0;
    S.log.push({ day: G.day, text: '길드에서 ' + guildRankName(S.rank) + '이(가) 되었다' });
    return { ok: true, msg: guildRankName(S.rank) + '이(가) 되었다 · 승급비 ' + fee + '금화', rank: S.rank };
  };
  window.guildLeave = function () {
    var S = G2(); if (!S.join) return { ok: false, msg: '길드에 있지 않다' };
    var was = S.join.name, c = S.join.city;
    if (G.guilds.cities[c]) { var g = G.guilds.cities[c].guilds.filter(function (x) { return x.type === S.join.type; })[0]; if (g) g.mood = clamp(g.mood - 15, 0, 100); }
    S.log.push({ day: G.day, text: was + '에서 나왔다' });
    S.join = null; S.rank = 0; S.standing = 0;
    return { ok: true, msg: was + '에서 나왔다' };
  };
  window.guildPriceMul = function (cityId) {
    var S = G2();
    if (!S.join) return { mul: 1.05, note: '길드 밖이라 값을 더 부른다' };
    if (S.join.city !== cityId) return { mul: 1.02, note: '다른 마을 길드라 조금 더 부른다' };
    return { mul: Math.max(.82, 1 - S.rank * .04 - .06), note: '길드원 값을 받는다' };
  };
  window.guildTravelMul = function (type) {
    var S = G2(); if (!S.join) return 1;
    if (S.join.type === 'merchant' || S.join.type === 'courier') return .9;
    if (S.join.type === 'sailor') return .92;
    return 1;
  };

  /* ── 길드가 사는 세계: 담합·분쟁·밀고·배신 ── */
  window.guildEvent = function (cityId) {
    var C = guildsInCity(cityId), S = G2();
    if (C.guilds.length < 2) return { ok: false, msg: '다툴 길드가 없다' };
    var a = pick(C.guilds), b = pick(C.guilds);
    if (a === b) b = C.guilds[(C.guilds.indexOf(a) + 1) % C.guilds.length];
    var kinds = ['담합', '세력다툼', '밀고', '배신', '영주 결탁', '독점'];
    var k = pick(kinds), line = '';
    if (k === '담합') {
      a.priceBias = Math.round((a.priceBias + .08) * 100) / 100; b.priceBias = Math.round((b.priceBias + .06) * 100) / 100;
      line = a.n + '과 ' + b.n + '이(가) 값을 함께 올렸다';
    } else if (k === '세력다툼') {
      a.power = clamp(a.power + 1, 1, 10); b.members = Math.max(3, b.members - 4);
      line = a.n + '과 ' + b.n + '이(가) 거리에서 세력을 다퉜다 · ' + J(a.n, '이') + ' 이겼다';
    } else if (k === '밀고') {
      b.mood = clamp(b.mood - 15, 0, 100); a.lordTie = 1;
      line = a.n + '이(가) ' + J(b.n, '을') + ' 영주에게 밀고했다';
    } else if (k === '배신') {
      b.members = Math.max(3, b.members - 8); a.members += 5;
      line = b.n + '의 사람 몇이 ' + J(a.n, '으로') + ' 옮겨 갔다';
    } else if (k === '영주 결탁') {
      a.lordTie = 1; a.priceBias = Math.round((a.priceBias + .05) * 100) / 100;
      line = a.n + '이(가) 영주와 손잡고 값을 쥐었다';
    } else {
      a.priceBias = Math.round((a.priceBias + .12) * 100) / 100;
      line = a.n + '이(가) 혼자 ' + '독점을 걸었다';
    }
    S.conflicts++;
    C.log.push({ day: G.day, text: line }); C.log = C.log.slice(-20);
    S.log.push({ day: G.day, text: line });
    return { ok: true, msg: line, kind: k };
  };
  window.guildDay = function () {
    var S = G2();
    if (S.day === G.day) return [];
    S.day = G.day;
    var lines = [];
    if (S.join) {
      S.dues += (S.join.dues || 3);
      if (S.dues >= 20) {
        var pay = Math.min(S.dues, G.gold);
        gold(-pay); S.dues -= pay;
        if (G.gold < 5) { S.join = null; lines.push('회비를 내지 못해 길드에서 쫓겨났다'); }
      }
    }
    Object.keys(S.cities).slice(0, 24).forEach(function (id) {
      if (chance(.18)) { var r = guildEvent(id); if (r.ok && lines.length < 2) lines.push(r.msg); }
    });
    S.log = S.log.slice(-40);
    return lines;
  };
  window.guildFacts = function () {
    var S = G2(), total = 0, byType = {};
    Object.keys(S.cities).forEach(function (id) {
      S.cities[id].guilds.forEach(function (g) { total++; byType[g.type] = (byType[g.type] || 0) + 1; });
    });
    var M = guildJobMap();
    return { types: TYPES.length, cities: Object.keys(S.cities).length, guilds: total, byType: byType, join: S.join, rank: S.rank, dues: S.dues, calls: S.conflicts, jobs: M.total, freeJobs: M.free };
  };

  /* ── 화면 ─────────────────────────────────── */
  function head(t) { return '<div class="pad"><div class="sechead"><span>' + t + '</span></div>'; }
  VIEWS.guilds = function (sc) {
    if (!G.dev) devDay();
    var ids = Object.keys((G.dev && G.dev.cities) || {});
    if (!ids.length && window.devDay) { devDay(); ids = Object.keys(G.dev.cities); }
    var cid = UI.guildCity || ids[0] || 'c0';
    var C = guildsInCity(cid), S = G2();
    var M = guildJobMap();
    var mine = S.join && S.join.city === cid ? C.guilds.filter(function (x) { return x.type === S.join.type; })[0] : null;
    sc.innerHTML = head('길드 · 마을마다 다른 조합') +
      '<div class="small">마을 규모와 성격에 따라 길드 수가 다르다. 작은 마을은 둘, 큰 도시는 스물넷 넘게 서로 견제한다.</div>' +
      '<div class="card"><h3>마을 고르기</h3><div class="grid2 mt6">' + ids.slice(0, 12).map(function (id) {
        var c = G.dev.cities[id];
        return '<button class="btn sm ' + (cid === id ? 'gold' : '') + '" onclick="A(\'guildCityNow\',\'' + id + '\')">' + c.name + '<br><span class="small">' + c.stage + '단계 · 길드 ' + guildsInCity(id).guilds.length + '곳</span></button>';
      }).join('') + '</div></div>' +
      '<div class="card"><div class="row between"><h3>' + C.name + ' · ' + C.kind + '</h3><span class="pill">길드 ' + C.guilds.length + '곳</span></div>' +
      '<div class="small">' + (S.join ? '내 길드 · ' + S.join.name + ' · ' + guildRankName(S.rank) + ' · 회비 ' + S.dues : '아직 길드에 들지 않았다') + '</div>' +
      '<div class="small">값 · ' + guildPriceMul(cid).note + ' (정가의 ' + Math.round(guildPriceMul(cid).mul * 100) + '%)</div>' +
      (mine ? '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'guildWorkNow\')">길드 일을 받는다</button><button class="btn sm" onclick="A(\'guildPromoteNow\')">승급한다</button><button class="btn sm" onclick="A(\'guildLeaveNow\')">길드를 나온다</button></div>' : '') +
      C.guilds.map(function (g) {
        return '<div class="card mt10"><div class="row between"><h3>' + g.n + '</h3><span class="pill">' + g.members + '명 · 힘 ' + g.power + '</span></div>' +
          '<div class="small">규칙 · ' + g.rule + '</div><div class="small">얻는 것 · ' + g.perk + ' · 회비 ' + g.dues + '</div>' +
          '<div class="small">값 ' + Math.round(g.priceBias * 100) + '% · 기분 ' + g.mood + (g.lordTie ? ' · 영주와 손잡음' : '') + '</div>' +
          (!mine ? '<button class="btn sm mt6" onclick="A(\'guildJoinNow\',\'' + g.type + '\')">가입한다</button>' : (mine === g ? '<span class="pill gold mt6">내 길드</span>' : '')) + '</div>';
      }).join('') + '</div>' +
      '<div class="card"><h3>길드가 하는 일</h3><div class="small">값 담합·세력 다툼·밀고·배신·영주 결탁이 실제로 일어난다.</div>' +
      '<button class="btn wide mt6" onclick="A(\'guildEventNow\')">길드 사건을 지켜본다</button>' +
      (S.log.length ? '<div class="small mt6">' + S.log.slice(-5).reverse().map(function (l) { return l.day + '일째 · ' + l.text; }).join('<br>') + '</div>' : '') + '</div>' +
      '<div class="card"><h3>직업과 길드</h3><div class="small">직업 ' + M.total + '종 중 자유직 ' + M.free + '종. 나머지는 길드에 붙는다.</div>' +
      Object.keys(M.map).map(function (k) { return '<div class="small mb6">' + M.map[k].n + ' · ' + M.map[k].jobs.length + '종 · ' + M.map[k].jobs.slice(0, 4).join(', ') + (M.map[k].jobs.length > 4 ? ' …' : '') + '</div>'; }).join('') + '</div>' +
      '<button class="btn ghost wide mt10" onclick="go(\'village\')">돌아간다</button>';
  };
  ACT.guildCityNow = function (id) { UI.guildCity = id; render(); };
  ACT.guildJoinNow = function (t) { var r = guildJoin(UI.guildCity, t); toast(r.msg); render(); };
  ACT.guildWorkNow = function () { var r = guildWork(UI.guildCity); toast(r.msg); render(); };
  ACT.guildPromoteNow = function () { var r = guildPromote(UI.guildCity); toast(r.msg); render(); };
  ACT.guildLeaveNow = function () { var r = guildLeave(); toast(r.msg); render(); };
  ACT.guildEventNow = function () { var r = guildEvent(UI.guildCity); toast(r.msg); render(); };
})();
