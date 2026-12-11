/* ── 바다의 것들: 얕은 바다에서 해구까지 ─────────────────────
   깊이와 때에 따라 다른 것이 나온다. 배 위에서, 물속에서, 배를
   노리는 습격으로 싸움이 갈린다. 몸에서 나온 것이 값과 제작으로 이어진다. */
(function () {
  var ZONES = [
    { id: 'shallow', n: '얕은 바다', depth: 1 }, { id: 'reef', n: '암초', depth: 2 },
    { id: 'deep', n: '심해', depth: 4 }, { id: 'trench', n: '해구', depth: 6 },
    { id: 'cave', n: '수중 동굴', depth: 5 }, { id: 'wreck', n: '난파선', depth: 3 }
  ];
  var MON = [
    ['멸치 떼', 'shallow', '언제나', '언제나', 1, 15, '은빛으로 몰려와 배를 채운다', ['비늘', '기름']], ['물고기 떼', 'shallow', '언제나', '언제나', 1, 20, '떼로 몰려와 배를 가득 채운다', ['비늘', '기름']],
    ['가오리', 'shallow', '낮', '여름', 2, 30, '바닥에 숨어 있다가 쏜다', ['가오리 꼬리', '비늘']],
    ['게 떼', 'shallow', '밤', '여름', 2, 25, '집게로 배 밑을 긁는다', ['단단한 껍질', '고기']],
    ['문어', 'reef', '밤', '가을', 3, 45, '바위에 붙어 있다가 다리를 뻗는다', ['문어 먹물', '고기']],
    ['상어', 'reef', '낮', '여름', 5, 90, '피 냄새를 맡고 돈다', ['상어 이빨', '비늘', '기름']],
    ['백상어', 'deep', '낮', '여름', 9, 200, '한 번에 배를 들이받는다', ['큰 이빨', '비늘', '기름']],
    ['참치', 'reef', '새벽', '가을', 4, 120, '빠르게 지나가며 줄을 끊는다', ['참치 고기', '기름']],
    ['청새치', 'deep', '낮', '여름', 7, 160, '창 같은 주둥이로 배를 찌른다', ['창뼈', '비늘']],
    ['창우', 'deep', '밤', '여름', 8, 180, '물 위로 솟아 배를 넘어뜨린다', ['창뼈', '기름']],
    ['거대 새우', 'deep', '밤', '겨울', 6, 100, '집게로 키를 부순다', ['단단한 껍질', '고기']],
    ['크랭큰', 'trench', '밤', '언제나', 15, 600, '배를 감아 끌어내린다', ['거대 먹물', '심해 비늘', '마력']],
    ['바다뱀', 'deep', '밤', '여름', 10, 260, '뱀대가리로 배를 감는다', ['뱀 비늘', '독', '마력']],
    ['해룡', 'trench', '언제나', '겨울', 16, 700, '물기둥을 일으킨다', ['용 비늘', '용의 심장', '마력']],
    ['인어', 'reef', '밤', '봄', 4, 80, '노래로 뱃사람을 홀린다', ['인어 비늘', '진주']],
    ['세이렌', 'deep', '밤', '여름', 8, 140, '노래로 키를 놓게 한다', ['목소리 결정', '진주']],
    ['심해어', 'trench', '언제나', '언제나', 9, 150, '등불로 눈을 멀게 한다', ['등불 기관', '이빨']],
    ['등불새치', 'deep', '밤', '겨울', 11, 220, '빛을 내며 창처럼 든다', ['등불 기관', '창뼈']],
    ['거대 조개', 'reef', '언제나', '여름', 3, 70, '입을 닫아 다리를 끼운다', ['진주', '조개 껍질']],
    ['산호 수호자', 'reef', '낮', '봄', 6, 130, '산호로 길을 막는다', ['산호 가지', '진주']],
    ['해파리 떼', 'shallow', '밤', '여름', 3, 35, '닿으면 저리다', ['해파리 독', '젤리']],
    ['물의 정령', 'cave', '언제나', '언제나', 7, 120, '물을 휘어 길을 바꾼다', ['물의 정수', '마력']],
    ['바다 마귀', 'deep', '밤', '언제나', 9, 170, '배 밑에서 소리로 유인한다', ['마귀 뿔', '마력']],
    ['익사자', 'wreck', '밤', '언제나', 6, 90, '난파선 사이에서 손을 뻗는다', ['젖은 옷', '은화']],
    ['난파선의 유령 선원', 'wreck', '밤', '언제나', 8, 130, '키를 잡고 배를 돌린다', ['유령의 나침반', '은화']],
    ['심해의 눈', 'trench', '언제나', '언제나', 14, 400, '바라보면 숨이 멎는다', ['심해의 눈', '마력']],
    ['거북 왕', 'reef', '낮', '봄', 7, 250, '등껍질로 배를 밀어낸다', ['거북 등껍질', '진주']],
    ['거대 문어', 'deep', '밤', '가을', 9, 230, '여덟 다리로 배를 붙든다', ['문어 먹물', '고기']],
    ['날치 떼', 'shallow', '낮', '여름', 2, 20, '날아올라 얼굴을 친다', ['날개 비늘', '고기']],
    ['전기뱀장어', 'cave', '언제나', '언제나', 6, 90, '물속에 전류를 흘린다', ['전기 기관', '고기']],
    ['산호뱀', 'reef', '낮', '언제나', 3, 50, '산호 사이로 미끄러진다', ['산호 조각', '독']], ['해마', 'reef', '낮', '언제나', 1, 15, '꼬리로 산호를 붙든다', ['해마 비늘', '진주']], ['불가사리', 'reef', '언제나', '언제나', 2, 30, '바위에 붙어 떨어지지 않는다', ['별가시', '진주']], ['산호 게', 'reef', '낮', '여름', 4, 60, '산호 사이로 숨는다', ['산호 조각', '단단한 껍질']],
    ['심해 성게 떼', 'trench', '언제나', '언제나', 5, 40, '가시를 세워 다가오지 못하게 한다', ['성게 가시', '독']],
    ['바다 거미', 'trench', '밤', '겨울', 8, 110, '긴 다리로 배를 붙든다', ['거미 다리', '독']],
    ['푸른 고래', 'deep', '낮', '봄', 6, 500, '거대한 몸으로 길을 막는다', ['고래 기름', '수염']],
    ['범고래', 'deep', '새벽', '겨울', 8, 210, '무리로 배를 에워싼다', ['이빨', '기름']],
    ['불가사리 왕', 'reef', '밤', '가을', 5, 80, '바위에 붙어 배를 못 가게 한다', ['별가시', '진주']],
    ['심해 등불게', 'cave', '언제나', '언제나', 4, 50, '빛으로 눈을 속인다', ['등불 집게', '껍질']]
  ].map(function (x, i) { return { id: 'm' + i, n: x[0], zone: x[1], time: x[2], season: x[3], danger: x[4], hp: x[5], behavior: x[6], drops: x[7] }; });
  window.SEA_ZONES = ZONES; window.SEA_MONSTERS = MON;
  function J(n, k) { return window.josa ? josa(n, k) : n; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function chance(p) { return Math.random() < p; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function S() {
    if (!G.sea2) G.sea2 = { caught: {}, fame: 0, raids: 0, fights: 0, wins: 0, pollute: 0, log: [], day: 0 };
    if (!G.sea2.caught) G.sea2.caught = {};
    if (!G.sea2.log) G.sea2.log = [];
    return G.sea2;
  }
  window.sea2Init = S;
  window.seaPool = function (zone) {
    var t = window.timeName ? timeName() : '낮';
    function timeOk(mt) { if (mt === '언제나') return true; if (t === '아침') return mt === '새벽' || mt === '낮'; if (t === '저녁') return mt === '낮' || mt === '밤'; return mt === t; }
    return MON.filter(function (m) {
      if (zone && m.zone !== zone) return false;
      if (!timeOk(m.time)) return false;
      if (m.season !== '언제나' && m.season !== G.season) return false;
      return true;
    });
  };
  window.seaEncounter = function (zone) {
    var S2 = S(), pool = seaPool(zone);
    if (!pool.length) return { ok: false, msg: '지금은 조용하다' };
    var m = pick(pool), d = (MON.filter(function (x) { return x.id === m.id; })[0] || m);
    var mul = 1 + S2.pollute / 10;
    S2.pending = { id: m.id, n: m.n, zone: m.zone, danger: Math.round(m.danger * mul), hp: Math.round(m.hp * mul), drops: m.drops };
    return { ok: true, msg: J(m.n,'이') + ' 나타났다 · 위험 ' + S2.pending.danger + ' · ' + m.behavior, mon: S2.pending };
  };
  window.seaFight = function (mode) {
    var S2 = S(), p = S2.pending; if (!p) return { ok: false, msg: '싸울 것이 없다' };
    mode = mode || 'boat';
    S2.fights++;
    var power = (G.level || 1) * 2 + (G.equip && G.equip.weapon ? 6 : 0) + (mode === 'boat' ? 8 : 2);
    var win = Math.random() < clamp(.35 + (power - p.danger) * .03, .15, .85);
    if (win) {
      S2.wins++; S2.caught[p.n] = (S2.caught[p.n] || 0) + 1; S2.fame += Math.max(1, Math.round(p.danger / 2));
      var got = [];
      for (var i = 0; i < p.drops.length; i++) { if (chance(.7)) { var d = p.drops[i]; if (!G.bag[d]) G.bag[d] = 0; G.bag[d]++; got.push(d); } }
      S2.pending = null;
      if (window.doDeed) doDeed(p.n + '을(를) 바다에서 잡았다', 1);
      S2.log.push({ day: G.day, text: p.n + '을(를) 잡았다 · ' + got.join(' · ') });
      return { ok: true, msg: J(p.n,'을') + ' 잡았다 · ' + (got.join(' · ') || '남은 것이 없다'), drops: got, mode: mode };
    }
    var hurt = 6 + rnd(10);
    G.hp = Math.max(1, G.hp - hurt);
    if (mode === 'underwater') { G.hp = Math.max(1, G.hp - 4); }
    S2.log.push({ day: G.day, text: p.n + '에게 당했다 · ' + hurt + '만큼 다쳤다' });
    return { ok: false, msg: (mode === 'underwater' ? '물속에서는 무기가 느리다 · ' : '') + p.n + '에게 당해 ' + hurt + '만큼 다쳤다', mode: mode };
  };
  window.seaRaid = function () {
    var S2 = S();
    if (!chance(.35)) return { ok: false, msg: '배를 노리는 것이 없다' };
    S2.raids++;
    var kinds = ['뱀대가리가 배를 감았다', '배 밑이 새기 시작했다', '키를 노리고 달려들었다', '닻줄이 끊겼다', '배 위로 올라왔다'];
    var k = pick(kinds), dmg = 8 + rnd(15);
    G.hp = Math.max(1, G.hp - Math.round(dmg * .5));
    gold(-Math.min(G.gold, 10));
    S2.log.push({ day: G.day, text: k + ' · 배가 흔들렸다' });
    return { ok: true, msg: k + ' · 배가 흔들리고 짐이 젖었다', kind: k, dmg: dmg };
  };
  window.seaPollute = function () {
    var S2 = S(); S2.pollute = clamp(S2.pollute + 1, 0, 10);
    if (S2.pollute >= 6) return { ok: true, msg: '바다가 더러워졌다 · 몬스터가 마을로 몰려온다', raid: 1 };
    return { ok: true, msg: '바다가 조금 더러워졌다 · 물고기가 줄어든다' };
  };
  window.seaSell = function (item, n) {
    n = n || 1; if (!(G.bag[item] >= n)) return { ok: false, msg: '가진 것이 모자란다' };
    var val = (12 + rnd(30)) * n; G.bag[item] -= n; gold(val);
    return { ok: true, msg: item + '을(를) 팔아 ' + val + '금화를 받았다' };
  };
  window.seaFacts = function () {
    var S2 = S(), zones = {};
    MON.forEach(function (m) { zones[m.zone] = (zones[m.zone] || 0) + 1; });
    return { types: MON.length, zones: zones, caught: Object.keys(S2.caught).length, fame: S2.fame, raids: S2.raids, fights: S2.fights, wins: S2.wins, pollute: S2.pollute, log: S2.log.slice(-6), pending: S2.pending };
  };

  function head(t) { return '<div class="pad"><div class="sechead"><span>' + t + '</span></div>'; }
  VIEWS.seamonsters = function (sc) {
    var S2 = S(), F = seaFacts();
    var zone = UI.seaZone || 'reef';
    sc.innerHTML = head('바다의 것들 · ' + F.types + '종') +
      '<div class="small">얕은 바다·암초·심해·해구·수중 동굴·난파선마다 다른 것이 산다. 깊을수록 크고 위험하고 보물이 많다.</div>' +
      '<div class="card"><h3>바다 고르기</h3><div class="grid3 mt6">' + ZONES.map(function (z) {
        return '<button class="btn sm ' + (zone === z.id ? 'gold' : '') + '" onclick="A(\'seaZoneNow\',\'' + z.id + '\')">' + z.n + '<br><span class="small">깊이 ' + z.depth + ' · ' + (F.zones[z.id] || 0) + '종</span></button>';
      }).join('') + '</div></div>' +
      '<div class="card"><h3>' + (ZONES.filter(function (z) { return z.id === zone; })[0] || {}).n + '</h3>' +
      (S2.pending ? '<div class="warnbox">' + S2.pending.n + ' · 위험 ' + S2.pending.danger + '</div><div class="grid3 mt6"><button class="btn sm" onclick="A(\'seaFightNow\',\'boat\')">배 위에서 싸운다</button><button class="btn sm" onclick="A(\'seaFightNow\',\'underwater\')">물속에서 싸운다</button><button class="btn sm" onclick="A(\'seaFightNow\',\'spear\')">작살로 찌른다</button></div>' : '<button class="btn gold wide mt6" onclick="A(\'seaFindNow\')">바다를 살핀다</button>') +
      '<button class="btn wide mt6" onclick="A(\'seaRaidNow\')">배를 노리는 습격을 본다</button></div>' +
      '<div class="card"><h3>사는 것</h3>' + MON.filter(function (m) { return m.zone === zone; }).map(function (m) {
        return '<div class="row between mt6"><span>' + (S2.caught[m.n] ? m.n : '모르는 것') + '<br><span class="small">' + m.time + ' · ' + m.season + ' · 위험 ' + m.danger + ' · ' + m.behavior + '</span></span><span class="pill">' + (S2.caught[m.n] || 0) + '</span></div>';
      }).join('') + '</div>' +
      '<div class="card"><h3>바다의 형편</h3><div class="small">잡은 종 ' + F.caught + ' · 이름 ' + F.fame + ' · 싸움 ' + F.fights + '승 ' + F.wins + ' · 배 습격 ' + F.raids + ' · 오염 ' + F.pollute + '/10</div>' +
      '<button class="btn wide mt6" onclick="A(\'seaPolluteNow\')">바다를 더럽힌다 (값이 오르지만 몬스터가 몰려온다)</button></div>' +
      (F.log.length ? '<div class="card"><h3>기록</h3>' + F.log.slice().reverse().map(function (l) { return '<div class="small mb6">' + l.day + '일째 · ' + l.text + '</div>'; }).join('') + '</div>' : '') +
      '<button class="btn ghost wide mt10" onclick="go(\'village\')">돌아간다</button>';
  };
  ACT.seaZoneNow = function (z) { UI.seaZone = z; render(); };
  ACT.seaFindNow = function () { var r = seaEncounter(UI.seaZone || 'reef'); toast(r.msg); render(); };
  ACT.seaFightNow = function (m) { var r = seaFight(m); toast(r.msg); render(); };
  ACT.seaRaidNow = function () { var r = seaRaid(); toast(r.msg); render(); };
  ACT.seaPolluteNow = function () { var r = seaPollute(); toast(r.msg); render(); };
})();
