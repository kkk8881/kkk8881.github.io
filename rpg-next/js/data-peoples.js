/* ── 온 세상 사람들: 서버 명부 · 종족 나라 · 나라마다 다른 부하 ──
   이름과 사연이 붙은 사람은 깃허브 페이지(data/world/)의 정적 파일에
   미리 만들어 두었다. 휴대폰 저장에는 내 진행과 바뀐 사람만 남긴다.
   가까운 나라의 파일만 받아 쓰고, 같은 파일을 다시 받으면 같은 사람이다. */
(function () {
  var RACE_NATIONS = [
    { id: 'orcfed', name: '여섯 부족 오크 연맹', race: '오크', form: '부족연맹', pop: 420000, region: 'canyon', law: '힘과 시험', faith: '조상신', army: '전사 9천', economy: '사냥과 약탈', view: '인간을 약하다 본다', greet: '힘을 보이라' },
    { id: 'goblinfed', name: '고블린 촌락연합', race: '고블린', form: '연방', pop: 280000, region: 'ruins', law: '값과 함정', faith: '불씨 신', army: '덫꾼 5천', economy: '광산과 장물', view: '모두가 우리를 얕본다', greet: '히히, 무엇을 가져왔나' },
    { id: 'elfwood', name: '숲의 나라 이슬', race: '엘프', form: '공국', pop: 120000, region: 'forest', law: '숲의 약속', faith: '숲의 신', army: '궁수 2천', economy: '약초와 활', view: '인간은 급하다', greet: '숲이 너를 본다' },
    { id: 'dwarfdeep', name: '돌밑 드워프 왕국', race: '드워프', form: '왕국', pop: 350000, region: 'peaks', law: '씨족 맹세', faith: '불과 쇠', army: '철갑 4천', economy: '광산과 대장간', view: '표면 사람은 믿기 어렵다', greet: '돌이 너를 안다' },
    { id: 'beastfolk', name: '수인 연합', race: '수인', form: '연방', pop: 260000, region: 'plains', law: '무리의 약속', faith: '달과 땅', army: '사냥꾼 3천', economy: '가죽과 곡식', view: '냄새로 사람을 안다', greet: '냄새로 안다' },
    { id: 'dragonroost', name: '용의 둥지', race: '용', form: '영역', pop: 30000, region: 'peaks', law: '용의 뜻', faith: '용', army: '용 30 · 권속 4천', economy: '보물과 공물', view: '인간은 작다', greet: '고개를 숙여라' }
  ];
  window.RACE_NATIONS = RACE_NATIONS;
  if (window.KINGDOMS) RACE_NATIONS.forEach(function (r) {
    if (!KINGDOMS.some(function (k) { return k.id === r.id; })) KINGDOMS.push({ id: r.id, name: r.name, form: r.form, capital: r.name, dynasty: r.race + '의 것', religion: r.faith, law: r.law, coin: r.race === '드워프' ? '쇠표' : '물물', army: r.army, magic: '제각각', inherit: '힘과 맹세', tax: 1, tariff: 2, desc: r.race + '의 나라. ' + r.view });
  });

  var PERSON = ['조용하다', '입이 가볍다', '겁이 많다', '대담하다', '인정이 많다', '냉정하다', '욕심이 많다', '베푼다', '부지런하다', '게으르다', '고집이 세다', '유순하다', '의심이 많다', '잘 믿는다', '명예를 중히 여긴다', '실리를 챙긴다', '웃음이 많다', '말이 없다'];
  var VALUES = ['충직', '야심', '탐욕', '자비', '복수심', '신앙', '가족', '자유', '명예', '생존', '지식', '전통'];
  var TALENT = ['검술', '궁술', '마법', '설득', '사냥', '지휘', '상술', '치유', '도둑질', '기계', '노래', '글', '약초', '단련', '눈치', '잔머리', '손재주', '기억', '인내', '달리기'];
  var SECRET = ['빚이 있다', '남의 아이를 키운다', '전쟁에서 도망쳤다', '금을 숨겼다', '다른 신을 믿는다', '형제와 끊겼다', '밤에 약초를 캔다', '귀족의 사생아다', '남의 땅에 불을 냈다', '사람을 죽였다', '관청에 정보를 판다', '가짜 이름을 쓴다', '옛 주인을 배신했다', '유물을 훔쳤다', '병을 숨기고 있다', '빚을 대신 갚아 주었다', '탈옥수다', '밀수를 돕는다', '약에 손을 댔다', '가족을 버렸다'];
  var SPEECH = ['말끝을 흐린다', '손을 비빈다', '한숨을 쉰다', '웃으면서 말한다', '눈을 피한다', '목소리가 크다', '말이 빠르다', '어려운 말을 쓴다', '조용히 말한다', '같은 말을 되풀이한다', '이름을 자주 부른다', '말없이 고개만 끄덕인다'];

  var MANIFEST = null, CACHE = {}, PENDING = {}, DRAGONS = null, DRAGON_PENDING = 0, LOADLOG = [], FAIL = {};
  function J(n, k) { return window.josa ? josa(n, k) : n; }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; } return h >>> 0; }
  function rnd(n) { return Math.floor(Math.random() * n); }

  window.peopleInit = function () {
    if (!G.people) G.people = { changes: { dead: {}, moved: {}, met: {}, rel: {} }, day: G.day || 1, deltas: {} };
    if (!G.people.changes) G.people.changes = { dead: {}, moved: {}, met: {}, rel: {} };
    if (!G.people.changes.dead) G.people.changes.dead = {};
    if (!G.people.changes.moved) G.people.changes.moved = {};
    if (!G.people.changes.met) G.people.changes.met = {};
    if (!G.people.changes.rel) G.people.changes.rel = {};
    // 옛 저장의 명부는 지운다 (서버 명부로 다시 읽는다)
    if (G.people.rows) delete G.people.rows;
    if (G.people.popSummary) delete G.people.popSummary;
    if (G.people.staff) delete G.people.staff;
    if (G.people.dragons) delete G.people.dragons;
    return G.people;
  };

  function base() { return 'data/world/'; }
  function fetchJSON(url, cb) {
    if (typeof fetch !== 'function') { cb(null, '불러올 수 없다'); return; }
    var t0 = now();
    fetch(url).then(function (r) { if (!r.ok) throw new Error('응답 ' + r.status); return r.json(); }).then(function (d) {
      cb(d, null, Math.round((now() - t0) * 10) / 10);
    }).catch(function (e) { cb(null, e.message || '불러오지 못했다'); });
  }
  function now() { return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now(); }

  window.peopleLoadManifest = function (cb) {
    if (MANIFEST) { if (cb) cb(MANIFEST); return; }
    if (PENDING.manifest) { if (cb) PENDING.manifest.push(cb); return; }
    PENDING.manifest = cb ? [cb] : [];
    fetchJSON(base() + 'manifest.json', function (d, err, ms) {
      if (d) { MANIFEST = d; FAIL.manifest = 0; LOADLOG.push({ what: '명부', ms: ms, bytes: JSON.stringify(d).length }); } else FAIL.manifest = 1;
      var list = PENDING.manifest || []; PENDING.manifest = null;
      list.forEach(function (f) { try { f(MANIFEST, err); } catch (e) {} });
    });
  };
  window.peopleUseManifest = function (d) { MANIFEST = d; }; // 시험용
  window.peopleManifest = function () { return MANIFEST; };
  window.peopleLoadNation = function (kid, cb) {
    peopleInit();
    if (CACHE[kid]) { if (cb) cb(CACHE[kid]); return; }
    if (PENDING[kid]) { if (cb) PENDING[kid].push(cb); return; }
    PENDING[kid] = cb ? [cb] : [];
    function go() {
      var n = (MANIFEST.nations || []).filter(function (x) { return x.id === kid; })[0];
      if (!n) { PENDING[kid] = null; if (cb) cb(null, '그런 나라가 없다'); return; }
      fetchJSON(base() + n.file, function (d, err, ms) {
        if (d) {
          CACHE[kid] = d; FAIL[kid] = 0; LOADLOG.push({ what: d.name, ms: ms, bytes: n.bytes });
        } else FAIL[kid] = 1;
        var list = PENDING[kid] || []; PENDING[kid] = null;
        list.forEach(function (f) { try { f(d, err); } catch (e) {} });
      });
    }
    if (!MANIFEST) peopleLoadManifest(function () { go(); });
    else go();
  };
  window.peopleUseNation = function (d) { if (d && d.id) CACHE[d.id] = d; };
  window.peopleCache = function (kid) { return CACHE[kid] || null; };
  window.peoplePrefetch = function () {
    peopleLoadManifest(function (m) {
      if (!m) return;
      var pick = ['asis', 'beren', 'kain'];
      pick.forEach(function (id) { if ((m.nations || []).some(function (n) { return n.id === id; })) peopleLoadNation(id); });
    });
  };
  window.peopleLoadDragons = function (cb) {
    if (DRAGONS) { if (cb) cb(DRAGONS); return; }
    if (DRAGON_PENDING) { DRAGON_PENDING.push(cb); return; }
    DRAGON_PENDING = [cb];
    fetchJSON(base() + 'dragons.json', function (d, err, ms) {
      if (d) { DRAGONS = d.dragons || []; LOADLOG.push({ what: '용', ms: ms, bytes: JSON.stringify(d).length }); }
      var list = DRAGON_PENDING || []; DRAGON_PENDING = null;
      list.forEach(function (f) { try { f(DRAGONS, err); } catch (e) {} });
    });
  };

  /* ── 인구와 종족 ───────────────────────────── */
  window.peopleSummary = function () {
    peopleInit();
    if (!MANIFEST) return { list: [], total: 0, byRace: {}, individuals: 0, nations: 0, loading: 1 };
    var list = MANIFEST.nations.map(function (n) {
      return { id: n.id, name: n.name, form: n.form, race: n.race, pop: n.pop + ((G.people.deltas && G.people.deltas[n.id]) || 0), file: n.file, bytes: n.bytes, people: n.people, estates: n.estates };
    });
    var byRace = {}, total = 0, ind = 0;
    list.forEach(function (n) { byRace[n.race] = (byRace[n.race] || 0) + n.pop; total += n.pop; ind += n.people; });
    return { list: list, total: total, byRace: byRace, individuals: ind, nations: list.length, loading: 0 };
  };
  window.peopleRaceNations = function () {
    var S = peopleSummary();
    return RACE_NATIONS.map(function (r) {
      var n = (S.list || []).filter(function (x) { return x.id === r.id; })[0];
      return { id: r.id, name: r.name, race: r.race, form: r.form, pop: n ? n.pop : r.pop, region: r.region, law: r.law, faith: r.faith, army: r.army, economy: r.economy, view: r.view, greet: r.greet, nations: r.race === '오크' ? 6 : r.race === '고블린' ? 5 : r.race === '엘프' ? 4 : r.race === '드워프' ? 3 : r.race === '수인' ? 6 : 1 };
    });
  };
  window.peopleRaceOf = function (kid) {
    if (!MANIFEST) return (RACE_NATIONS.filter(function (r) { return r.id === kid; })[0] || {}).race || '인간';
    var n = (MANIFEST.nations || []).filter(function (x) { return x.id === kid; })[0];
    return n ? n.race : '인간';
  };

  /* ── 사람 꺼내기: 이미 있는 명부에서만 ────── */
  window.peopleDecode = function (row, kid) {
    if (!row) return null;
    var id = row[13];
    if (L().dead[kid + ':' + id]) return null;
    var pcode = String(row[5]), vcode = String(row[6]);
    return {
      name: row[0], gender: row[1] ? '여' : '남', age: row[2], job: row[3], status: row[4],
      personality: pcode.split('').map(function (c) { return PERSON[parseInt(c, 36)]; }),
      values: vcode.split('').map(function (c) { return VALUES[parseInt(c, 36)]; }),
      talent: TALENT[row[7]], secret: SECRET[row[8]], speech: SPEECH[row[9]],
      wealth: row[10], mood: row[11], health: row[12], id: id,
      estate: row[14], village: row[15], nation: kid,
      relation: { spouse: id % 3 === 0 ? '배우자 있음' : '홑몸', rival: id % 5 === 0 ? '원수 있음' : '없음', friend: id % 2 === 0 ? '친구 있음' : '외로움' }
    };
  };
  function L() { return peopleInit().changes; }
  window.peopleIn = function (kid, n) {
    n = n || 12;
    if (!CACHE[kid]) { peopleLoadNation(kid); return []; }
    var d = CACHE[kid], out = [];
    for (var i = 0; i < d.people.length && out.length < n; i++) {
      var p = peopleDecode(d.people[i], kid);
      if (p) out.push(p);
    }
    return out;
  };
  window.peopleRandom = function (kid, n) {
    n = n || 10;
    if (!CACHE[kid]) { peopleLoadNation(kid); return []; }
    var d = CACHE[kid], out = [], max = d.people.length;
    var seen = {};
    for (var k = 0; k < n * 4 && out.length < n; k++) {
      var i = hash(kid + ':' + G.day + ':' + k) % max;
      if (seen[i]) continue; seen[i] = 1;
      var p = peopleDecode(d.people[i], kid);
      if (p) out.push(p);
    }
    return out;
  };
  window.peopleSample = function (n) {
    var out = [], keys = Object.keys(CACHE);
    for (var i = 0; i < keys.length && out.length < n; i++) out = out.concat(peopleRandom(keys[i], n - out.length));
    return out;
  };
  window.peopleFind = function (query) {
    var keys = Object.keys(CACHE), out = [];
    keys.forEach(function (kid) {
      var d = CACHE[kid];
      for (var i = 0; i < d.people.length && out.length < 30; i++) {
        var p = peopleDecode(d.people[i], kid);
        if (p && (!query || p.name.indexOf(query) >= 0 || p.job.indexOf(query) >= 0 || p.status.indexOf(query) >= 0)) out.push(p);
      }
    });
    return out;
  };
  window.peopleStaff = function (kid) { var d = CACHE[kid]; return d && d.staff ? d.staff : []; };
  window.peopleDragons = function () { if (!DRAGONS) { peopleLoadDragons(); return []; } return DRAGONS; };
  window.peopleMarkDead = function (kid, id) { var L2 = L(); L2.dead[kid + ':' + id] = 1; };
  window.peopleIsDead = function (kid, id) { return !!L().dead[kid + ':' + id]; };
  window.peopleMove = function (kid, id, estate) { L().moved[kid + ':' + id] = estate; };
  window.peopleMeet = function (p) { if (!p) return; L().met[p.nation + ':' + p.id] = (L().met[p.nation + ':' + p.id] || 0) + 1; };

  /* ── 종족 대우 ─────────────────────────────── */
  window.peopleRaceGate = function (kid) {
    var race = peopleRaceOf(kid), mine = (window.raceById && G.race) ? raceById(G.race).name : '인간';
    var same = (mine === race);
    if (same) return { race: race, ok: 1, fee: 0, trade: 1, note: '같은 종족이라 문이 열린다' };
    if (race === '오크') return { race: race, ok: 0, fee: 20, trade: .8, note: '힘을 보여야 들어간다 · 시험을 이기면 통과' };
    if (race === '고블린') return { race: race, ok: 0, fee: 10, trade: .7, note: '값을 두 배로 부르고 함정을 피해야 한다' };
    if (race === '엘프') return { race: race, ok: 0, fee: 0, trade: .9, note: '숲의 허락이 필요하다 · 함부로 나무를 베면 쫓긴다' };
    if (race === '드워프') return { race: race, ok: 1, fee: 15, trade: .9, note: '맹세를 하면 받아 준다' };
    if (race === '용') return { race: race, ok: 0, fee: 0, trade: 0, note: '용의 뜻을 받아야 한다 · 함부로 들어가면 재가 된다' };
    return { race: race, ok: 0, fee: 15, trade: .85, note: '다른 종족이라 경계한다' };
  };

  /* ── 드래곤 ───────────────────────────────── */
  window.dragonMeet = function (id) {
    var d = peopleDragons().filter(function (x) { return x.id === id; })[0];
    if (!d) return { ok: false, msg: '그런 용이 없다' };
    d.met = (d.met || 0) + 1;
    return { ok: true, msg: d.name + ' · ' + d.attitude + ' · ' + d.temper + ' · 보물 ' + d.hoard + ' · 영역 ' + d.domain, d: d };
  };
  window.dragonGift = function (id, gold) {
    var d = peopleDragons().filter(function (x) { return x.id === id; })[0];
    if (!d) return { ok: false, msg: '그런 용이 없다' };
    gold = Math.max(10, Math.round(gold || 30));
    if (G.gold < gold) return { ok: false, msg: '금화가 모자란다' };
    gold(-gold); d.gift = (d.gift || 0) + gold;
    if (d.gift >= 100) return { ok: true, msg: d.name + '이(가) 고개를 끄덕였다 · 길을 열어 준다' };
    return { ok: true, msg: d.name + '이(가) 보물 더미에 금화를 쌓았다 · 아직 만족하지 않는다' };
  };

  /* ── 하루: 요약 인구만 조금 움직인다 ──────── */
  window.peopleDay = function () {
    var P = peopleInit();
    P.day = G.day;
    if (!P.deltas) P.deltas = {};
    var ks = Object.keys(P.deltas);
    if (ks.length) {
      ks.forEach(function (k) { if (Math.random() < .1) P.deltas[k] = Math.round(P.deltas[k] * .99); });
    }
    return [];
  };

  /* ── 측정 ─────────────────────────────────── */
  function synthRows(n) {
    var rows = [], t0 = now();
    for (var i = 0; i < n; i++) {
      var r = hash('시험#' + i);
      rows.push(['이름' + (i % 97), i % 2, 18 + (r % 58), '농부', '자유민', '1e11', '2301', r % 20, r % 20, r % 12, r % 300, 50, 80, i, '들', '마을']);
    }
    return { rows: rows, ms: Math.round((now() - t0) * 100) / 100, bytes: JSON.stringify(rows).length };
  }
  window.peopleBench = function (n) {
    n = n || 10000;
    var r = synthRows(n);
    return { cap: n, ms: r.ms, rows: r.rows.length, bytes: r.bytes };
  };
  window.peopleLoadBench = function (kid, cb) {
    peopleLoadNation(kid || 'asis', function (d, err) {
      var log = LOADLOG[LOADLOG.length - 1] || {};
      cb({ ok: !!d, name: d ? d.name : '', ms: log.ms || 0, bytes: log.bytes || 0, people: d ? d.people.length : 0, estates: d ? d.estates.length : 0, err: err });
    });
  };
  window.peopleFacts = function () {
    var P = peopleInit(), S = peopleSummary(), staff = 0, legacy = 0;
    Object.keys(CACHE).forEach(function (k) { staff += (CACHE[k].staff || []).length; });
    if (window.COMMANDERS && window.ADVISORS) legacy = COMMANDERS.length + ADVISORS.length;
    return {
      cap: S.individuals, rows: S.individuals, totalPop: S.total, byRace: S.byRace, nations: S.nations,
      staff: staff, legacy: legacy, dragons: (DRAGONS || []).length,
      saveBytes: peopleSaveBytes(), manifest: MANIFEST ? JSON.stringify(MANIFEST).length : 0,
      loaded: Object.keys(CACHE), log: LOADLOG.slice(-4), loading: S.loading
    };
  };
  window.peopleSaveBytes = function () { try { return JSON.stringify(G).length; } catch (e) { return 0; } };
  window.peopleLegacyAssign = function () {
    var out = {}, list = (window.COMMANDERS || []).concat(window.ADVISORS || []), ks = window.KINGDOMS || [];
    list.forEach(function (p, i) {
      if (!p || !p.name) return;
      var k = ks[(hash(p.name) + i) % ks.length];
      if (!out[k.id]) out[k.id] = [];
      out[k.id].push({ name: p.name, title: i % 2 ? '참모' : '장수', from: '옛 인물' });
    });
    return out;
  };

  /* ── 화면 ─────────────────────────────────── */
  function head(t) { return '<div class="pad"><div class="sechead"><span>' + t + '</span></div>'; }
  VIEWS.peoples = function (sc) {
    peopleInit();
    if (!MANIFEST) {
      sc.innerHTML = head('사람들 · 종족과 나라') +
        '<div class="card"><h3>' + (FAIL.manifest ? '세계 명부를 불러오지 못했다' : '세계 명부를 불러오는 중') + '</h3><div class="small">이름과 사연이 붙은 사람은 깃허브 페이지의 정적 파일에 미리 만들어 두었다. 처음에는 가까운 나라 몇 곳만 받는다.</div>' +
        '<button class="btn wide mt6" onclick="A(\'peopleReload\')">다시 불러온다</button></div>' +
        '<button class="btn ghost wide mt10" onclick="go(\'village\')">돌아간다</button>';
      if (FAIL.manifest) { sc.innerHTML += '<div class="small">인터넷이 끊겼거나 주소가 다르다. 다시 불러오면 이어서 받는다.</div>'; return; }
      peopleLoadManifest(function () { render(); });
      return;
    }
    var F = peopleFacts(), S = peopleSummary();
    var kid = UI.peopleNation || 'asis';
    var loaded = !!CACHE[kid];
    if (!loaded) peopleLoadNation(kid, function () { render(); });
    var staff = peopleStaff(kid), gate = peopleRaceGate(kid);
    var d = CACHE[kid];
    var sample = d ? peopleRandom(kid, 8) : [];
    var estateList = d ? d.estates.slice(0, 8) : [];
    var legacy = peopleLegacyAssign()[kid] || [];
    sc.innerHTML = head('사람들 · 종족과 나라') +
      '<div class="small">이름과 사연이 붙은 사람 ' + S.individuals.toLocaleString('ko-KR') + '명을 미리 만들어 서버에 두었다. 휴대폰 저장에는 내 진행만 남는다.</div>' +
      '<div class="card"><h3>세상 인구</h3><div class="small">' + S.total.toLocaleString('ko-KR') + '명 · 나라 ' + S.nations + '곳 · 이름 있는 사람 ' + S.individuals.toLocaleString('ko-KR') + '명</div>' +
      Object.keys(S.byRace).map(function (r) { return '<div class="row between mt6"><span>' + r + '</span><span class="pill">' + S.byRace[r].toLocaleString('ko-KR') + '</span></div>'; }).join('') +
      '<div class="small mt6">영지민까지 모두 센 수다. 영지·마을 구성은 나라 파일 안에 있다.</div></div>' +
      '<div class="card"><h3>종족 나라</h3><div class="grid2 mt6">' + peopleRaceNations().map(function (r) {
        return '<button class="btn sm ' + (kid === r.id ? 'gold' : '') + '" onclick="A(\'peopleNation\',\'' + r.id + '\')">' + r.name + '<br><span class="small">' + r.race + ' · 인구 ' + r.pop.toLocaleString('ko-KR') + ' · 영지 ' + (r.nations * 4) + '곳</span></button>';
      }).join('') + '</div></div>' +
      '<div class="card"><div class="row between"><h3>' + ((S.list.filter(function (n) { return n.id === kid; })[0] || {}).name || kid) + '</h3><span class="pill">' + gate.race + '</span></div>' +
      (!loaded ? '<div class="small">' + (FAIL[kid] ? '이 나라 명부를 불러오지 못했다 · 다시 시도하라' : '명부를 불러오는 중…') + '</div>' : '<div class="small">인구 ' + ((S.list.filter(function (n) { return n.id === kid; })[0] || {}).pop || 0).toLocaleString('ko-KR') + ' · 영지 ' + d.estates.length + '곳 · 이름 있는 사람 ' + d.people.length.toLocaleString('ko-KR') + '명</div>') +
      '<div class="small">다른 종족 대우 · ' + gate.note + (gate.fee ? ' · 입장료 ' + gate.fee : '') + (gate.trade < 1 ? ' · 거래 ' + Math.round(gate.trade * 100) + '%' : '') + '</div>' +
      (estateList.length ? '<div class="sechead"><span>영지와 마을</span></div>' + estateList.map(function (e) {
        return '<div class="small mb6">' + e.n + ' · ' + e.p.toLocaleString('ko-KR') + '명 · 마을 ' + e.villages.length + '곳 (' + e.villages.slice(0, 3).map(function (v) { return v.n; }).join(' · ') + ')</div>';
      }).join('') : '') +
      (staff.length ? '<div class="sechead"><span>나라의 부하</span></div>' + staff.map(function (s) {
        return '<div class="row between mt6"><span>' + s.name + ' · ' + s.title + '<br><span class="small">' + s.race + ' · 능력 ' + s.ability + ' · 충성 ' + s.loyalty + ' · ' + s.talent + ' · 비밀 ' + s.secret + '</span></span><span class="pill">' + s.speech + '</span></div>';
      }).join('') : '') +
      (legacy.length ? '<div class="small mt6">옛 인물 배속 · ' + legacy.map(function (x) { return x.name; }).join(' · ') + '</div>' : '') + '</div>' +
      '<div class="card"><h3>이 나라 사람들</h3>' + (sample.length ? sample.map(function (p) {
        return '<div class="row between mt6"><span>' + p.name + ' · ' + p.age + '세 · ' + p.job + '<br><span class="small">' + p.estate + ' ' + p.village + ' · ' + p.status + ' · ' + p.personality.join('/') + ' · ' + p.talent + ' · ' + p.speech + '</span></span><span class="pill">' + p.values[0] + '</span></div>';
      }).join('') : '<div class="small">' + (loaded ? '사람이 없다' : '불러오는 중…') + '</div>') + '</div>' +
      '<div class="card"><h3>성능과 저장</h3><div class="small">저장 ' + Math.round(F.saveBytes / 1024) + '킬로바이트 · 명부 목록 ' + Math.round(F.manifest / 1024) + '킬로바이트 · 받은 나라 ' + F.loaded.length + '곳</div>' +
      '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'peopleLoadTest\')">이 나라 받기 측정</button><button class="btn sm" onclick="A(\'peopleReload\')">명부 다시 받기</button></div>' +
      '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'peopleBenchNow\',10000)">1만</button><button class="btn sm" onclick="A(\'peopleBenchNow\',50000)">5만</button><button class="btn sm" onclick="A(\'peopleBenchNow\',100000)">10만</button><button class="btn sm" onclick="A(\'peopleBenchNow\',500000)">50만</button></div>' +
      '<div class="small mt6">명부는 휴대폰 저장에 넣지 않는다. 다시 들어와도 같은 파일에서 같은 사람이 나온다.</div></div>' +
      '<button class="btn wide mt10" onclick="go(\'dragons\')">용의 둥지로</button>' +
      '<button class="btn ghost wide mt10" onclick="go(\'village\')">돌아간다</button>';
  };
  ACT.peopleNation = function (id) { UI.peopleNation = id; peopleLoadNation(id, function () { render(); }); render(); };
  ACT.peopleReload = function () { MANIFEST = null; CACHE = {}; FAIL = {}; peopleLoadManifest(function () { render(); }); render(); };
  ACT.peopleBenchNow = function (n) {
    var r = peopleBench(n);
    modal('<h3>' + n.toLocaleString('ko-KR') + '명 시험</h3><div class="small">만들기 ' + r.ms + '밀리초 · 메모리 위 ' + Math.round(r.bytes / 1024) + '킬로바이트</div><button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>');
  };
  ACT.peopleLoadTest = function () {
    var kid = UI.peopleNation || 'asis';
    peopleLoadBench(kid, function (r) {
      modal('<h3>' + (r.name || kid) + ' 받기</h3><div class="small">' + (r.ok ? '받는 데 ' + r.ms + '밀리초 · ' + Math.round(r.bytes / 1024) + '킬로바이트 · 사람 ' + r.people.toLocaleString('ko-KR') + '명 · 영지 ' + r.estates + '곳' : (r.err || '받지 못했다')) + '</div><button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>');
    });
  };
  VIEWS.dragons = function (sc) {
    var list = peopleDragons();
    if (!list.length) {
      sc.innerHTML = head('용의 둥지 · 용 30') + '<div class="small">용 명부를 불러오는 중…</div><button class="btn ghost wide mt10" onclick="go(\'peoples\')">사람들로</button>';
      peopleLoadDragons(function () { render(); });
      return;
    }
    sc.innerHTML = head('용의 둥지 · 용 30') +
      '<div class="small">용은 개체마다 이름·나이·성격·보물·영역·인간을 보는 태도가 다르다.</div>' +
      list.map(function (d) {
        return '<div class="card"><div class="row between"><h3>' + d.name + '</h3><span class="pill">' + d.age + '살</span></div>' +
          '<div class="small">' + d.personality + ' · ' + d.temper + '</div>' +
          '<div class="small">보물 · ' + d.hoard + ' · 영역 · ' + d.domain + '</div>' +
          '<div class="small">' + d.attitude + '</div>' +
          '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'dragonMeetNow\',\'' + d.id + '\')">만난다</button><button class="btn sm" onclick="A(\'dragonGiftNow\',\'' + d.id + '\')">금화 30을 바친다</button></div></div>';
      }).join('') +
      '<button class="btn ghost wide mt10" onclick="go(\'peoples\')">사람들로</button>';
  };
  ACT.dragonMeetNow = function (id) { var r = dragonMeet(id); toast(r.msg); render(); };
  ACT.dragonGiftNow = function (id) { var r = dragonGift(id, 30); toast(r.msg); render(); };
})();
