/* ── 나라 안의 정파와 사파: 나라마다 다른 구성 ─────────────
   어떤 나라는 정파가 성하고, 어떤 나라는 사파만 판을 치고,
   어떤 나라는 마교가 국교에 가깝다. 나라마다 구성이 다르다. */
(function () {
  var KIND = ['정파', '사파', '마교', '신전파', '상인 길드', '귀족 가문', '비밀 결사', '도적단', '민중 봉기', '변방 군별'];
  var NAMES = ['청운', '백학', '흑룡', '무영', '적하', '금강', '소림', '화산', '종남', '곤륜', '아미', '무당', '혈마', '흑풍', '백골', '홍련', '자하', '청풍', '만독', '천마'];
  var SUF = { '정파': ['문', '파', '검문', '도장'], '사파': ['회', '문', '단', '방'], '마교': ['교', '천', '궁'], '신전파': ['성전', '신전', '수도원'], '상인 길드': ['상단', '상회', '길드'], '귀족 가문': ['가문', '공가', '후가'], '비밀 결사': ['결사', '회', '그림자'], '도적단': ['도적단', '산채', '녹림'], '민중 봉기': ['봉기군', '의군', '민회'], '변방 군별': ['군영', '변군', '철기'] };
  var DOCT = { '정파': ['의를 지킨다', '수련으로 강해진다', '약한 자를 돕는다', '문규를 지킨다'], '사파': ['이익이 먼저다', '수단을 가리지 않는다', '값을 받고 움직인다', '약육강식'], '마교': ['마공으로 세상을 바꾼다', '사람을 회유해 세를 늘린다', '정파를 꺾는다', '혼돈이 곧 자유다'], '신전파': ['신의 뜻을 따른다', '이단을 정화한다', '가난한 자를 돕는다'], '상인 길드': ['값을 지배한다', '길을 쥐고 나라를 흔든다', '이익은 나눈다'], '귀족 가문': ['가문의 명예', '혈통이 곧 권리', '땅을 지킨다'], '비밀 결사': ['아무도 모르게 움직인다', '그림자에서 왕을 바꾼다'], '도적단': ['부자에게서 빼앗는다', '산길은 우리 것이다'], '민중 봉기': ['굶는 자가 일어난다', '세금을 거둔다'], '변방 군별': ['칼이 곧 법이다', '국경을 지킨다'] };
  var ART = ['내공 심법', '검법', '도법', '권법', '독공', '환술', '부적술', '마공', '치유술', '경공', '암기', '진법'];
  function J(n, k) { return window.josa ? josa(n, k) : n; }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; } return h >>> 0; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function chance(p) { return Math.random() < p; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function S() {
    if (!G.sects) G.sects = { byK: {}, rel: {}, day: 0, log: [], player: { sect: '', rank: 0 }, next: 0 };
    if (!G.sects.byK) G.sects.byK = {};
    if (!G.sects.rel) G.sects.rel = {};
    if (!G.sects.log) G.sects.log = [];
    return G.sects;
  }
  window.sectsInit = S;
  function profile(K) {
    var form = K.form || '왕국', h = hash(K.id), list = [];
    function add(kind, n) { for (var i = 0; i < n; i++) list.push(kind); }
    if (form === '제국') { add('정파', 1 + h % 2); add('사파', 1); add('귀족 가문', 2); add('상인 길드', 1); if (h % 3 === 0) add('마교', 1); }
    else if (form === '신정국가') { add('신전파', 2); add('정파', 1); add('마교', 1); add('귀족 가문', 1); }
    else if (form === '도시국가') { add('상인 길드', 2 + h % 2); add('정파', 1); add('사파', 1); add('비밀 결사', 1); }
    else if (form === '부족연맹') { add('사파', 1); add('민중 봉기', 1); add('변방 군별', 1); if (h % 2) add('정파', 1); }
    else if (form === '연방') { add('상인 길드', 1); add('정파', 1); add('귀족 가문', 1); if (h % 3 === 0) add('사파', 1); }
    else if (form === '공국' || form === '왕국') { add('정파', 1); add('사파', 1); add('귀족 가문', 1); if (h % 2) add('상인 길드', 1); if (h % 4 === 0) add('마교', 1); }
    else { add('정파', 1); add('사파', 1); }
    if ((K.faith || '').indexOf('마법') >= 0 || (K.law || '').indexOf('마법') >= 0) { list = list.filter(function (x) { return x !== '마교'; }); }
    return list;
  }
  function mkSect(K, kind, i) {
    var S0 = S(), h = hash(K.id + kind + i);
    S0.next++;
    var n = NAMES[(h + i * 3) % NAMES.length] + ' ' + SUF[kind][h % SUF[kind].length];
    return {
      id: 'sc' + S0.next, kingdom: K.id, n: n, kind: kind, leader: pick(['문주', '교주', '가주', '단주', '수장']) + ' ' + pick(['김', '이', '박', '최', '정', '한', '윤', '장']) + pick(['무극', '청산', '흑운', '백운', '철수', '영호']),
      doctrine: DOCT[kind][h % DOCT[kind].length], base: pick(['산문', '지하 동굴', '사당', '저잣거리', '성벽 밖', '비밀 별장']),
      wealth: 20 + h % 50, power: 20 + (h >>> 4) % 60, fame: 10 + (h >>> 8) % 70, art: ART[(h >>> 12) % ART.length],
      alive: 1, fallen: 0, generation: 1, members: 10 + h % 200, grudge: 0
    };
  }
  window.sectNation = function (kid) {
    var S0 = S(), K = (window.KINGDOMS || []).filter(function (k) { return k.id === kid; })[0];
    if (!K) return [];
    if (!S0.byK[kid]) {
      var kinds = profile(K); S0.byK[kid] = kinds.map(function (k, i) { return mkSect(K, k, i); });
      var arr = S0.byK[kid];
      arr.forEach(function (a) { arr.forEach(function (b) { if (a.id < b.id) S0.rel[a.id + '|' + b.id] = { state: ['동맹', '견제', '적대', '전쟁', '사제 다툼'][rnd(5)], trust: 20 + rnd(60) }; }); });
    }
    return S0.byK[kid];
  };
  window.sectProfile = function (kid) {
    var arr = sectNation(kid), count = {};
    KIND.forEach(function (k) { count[k] = 0; });
    arr.forEach(function (x) { count[x.kind] = (count[x.kind] || 0) + 1; });
    return count;
  };
  window.sectConflict = function (aId, bId) {
    var S0 = S(), all = []; Object.keys(S0.byK).forEach(function (k) { S0.byK[k].forEach(function (x) { all.push(x); }); });
    var A = all.filter(function (x) { return x.id === aId; })[0], B = all.filter(function (x) { return x.id === bId; })[0];
    if (!A || !B) return { ok: false, msg: '없는 문파' };
    var ra = A.power + A.wealth / 2 + rnd(20), rb = B.power + B.wealth / 2 + rnd(20);
    var rel = S0.rel[aId < bId ? aId + '|' + bId : bId + '|' + aId] || (S0.rel[aId + '|' + bId] = { state: '적대', trust: 10 });
    rel.state = '전쟁'; rel.trust = 0;
    if (ra >= rb) { A.power += 6; A.fame += 4; B.power = Math.max(1, B.power - 8); B.fallen = B.power <= 3 ? 1 : 0; B.members = Math.max(1, Math.round(B.members * .7)); if (B.fallen) { B.generation++; B.fallenDay = G.day; B.power = 5; } return { ok: true, msg: A.n + '이(가) 이겼다 · ' + B.n + '이(가) 쇠했다', win: A.id, fallen: B.fallen }; }
    B.power += 6; B.fame += 4; A.power = Math.max(1, A.power - 8); A.fallen = A.power <= 3 ? 1 : 0; A.members = Math.max(1, Math.round(A.members * .7)); if (A.fallen) { A.generation++; A.fallenDay = G.day; A.power = 5; }
    return { ok: true, msg: B.n + '이(가) 이겼다 · ' + A.n + '이(가) 쇠했다', win: B.id, fallen: A.fallen };
  };
  window.sectDay = function () {
    var S0 = S(), lines = [];
    if (S0.day === G.day) return [];
    S0.day = G.day;
    Object.keys(S0.byK).forEach(function (kid) {
      var arr = S0.byK[kid];
      arr.forEach(function (x) {
        x.wealth = clamp(x.wealth + rnd(5) - 2, 0, 100);
        x.power = clamp(x.power + (x.wealth > 50 ? 1 : -1) + rnd(3) - 1, 1, 100);
        x.fame = clamp(x.fame + (x.power > 50 ? 1 : -1), 0, 100);
        if (x.fallen && G.day - (x.fallenDay || G.day) > 20) { x.fallen = 0; x.power = 8; x.generation++; lines.push(x.n + '이(가) ' + x.generation + '대 만에 다시 일어섰다'); }
      });
      if (arr.length > 1 && chance(.25)) { var a = pick(arr), b = pick(arr); if (a !== b && !a.fallen && !b.fallen) { var r = sectConflict(a.id, b.id); lines.push(r.msg); } }
      // 정권 교체
      var strong = arr.filter(function (x) { return !x.fallen && x.power > 70 && x.kind !== '정파'; })[0];
      if (strong && chance(.08)) {
        var K = (window.KINGDOMS || []).filter(function (k) { return k.id === kid; })[0];
        if (K) { K.coup = (K.coup || 0) + 1; K.leader = strong.leader; lines.push(strong.n + '이(가) 정권을 잡았다 · ' + K.name + '의 수장이 바뀌었다'); }
      }
    });
    S0.log = S0.log.concat(lines.map(function (l) { return { day: G.day, text: l }; })).slice(-60);
    return lines;
  };
  window.sectJoin = function (id) {
    var S0 = S(), all = []; Object.keys(S0.byK).forEach(function (k) { S0.byK[k].forEach(function (x) { all.push(x); }); });
    var x = all.filter(function (y) { return y.id === id; })[0]; if (!x) return { ok: false, msg: '없는 문파' };
    S0.player.sect = id; S0.player.rank = 1;
    return { ok: true, msg: x.n + '에 입문했다 · 제자 · ' + x.doctrine };
  };
  window.sectPromote = function () {
    var S0 = S(); if (!S0.player.sect) return { ok: false, msg: '먼저 입문해야 한다' };
    if (S0.player.rank >= 3) return { ok: false, msg: '이미 문주다' };
    if ((G.level || 1) < 3 + S0.player.rank * 3) return { ok: false, msg: '수련이 모자란다' };
    S0.player.rank++;
    return { ok: true, msg: ['', '제자', '장로', '문주'][S0.player.rank] + '가 되었다' };
  };
  window.sectFound = function (name) {
    var S0 = S(); if (G.gold < 150) return { ok: false, msg: '값이 모자란다' };
    gold(-150); S0.next++;
    var x = { id: 'sc' + S0.next, kingdom: G.place, n: name || '내 문파', kind: '정파', leader: G.name || '나', doctrine: '내가 정한 규칙', base: '산문', wealth: 10, power: 10, fame: 5, art: '내공 심법', alive: 1, fallen: 0, generation: 1, members: 3 };
    if (!S0.byK[G.place]) S0.byK[G.place] = [];
    S0.byK[G.place].push(x); S0.player.sect = x.id; S0.player.rank = 3;
    return { ok: true, msg: x.n + '을(를) 세웠다 · 문주가 되었다' };
  };
  window.sectFacts = function () {
    var S0 = S(), total = 0, fallen = 0, kinds = {};
    Object.keys(S0.byK).forEach(function (k) { S0.byK[k].forEach(function (x) { total++; if (x.fallen) fallen++; kinds[x.kind] = (kinds[x.kind] || 0) + 1; }); });
    return { kingdoms: Object.keys(S0.byK).length, total: total, fallen: fallen, kinds: kinds, player: S0.player, log: S0.log.slice(-6) };
  };

  function head(t) { return '<div class="pad"><div class="sechead"><span>' + t + '</span></div>'; }
  VIEWS.sects = function (sc) {
    var S0 = S(), F = sectFacts();
    var kids = Object.keys(S0.byK);
    if (!kids.length) { kids = ['asis', 'eren', 'has', 'kain']; kids.forEach(sectNation); }
    var cur = UI.sectK || kids[0];
    var arr = sectNation(cur);
    sc.innerHTML = head('나라 안의 정파 · ' + F.total + '곳') +
      '<div class="small">나라마다 구성이 다르다. 정파만 성한 곳, 사파만 판치는 곳, 마교가 국교에 가까운 곳, 문파 없이 귀족 가문이 그 역할을 하는 곳이 있다.</div>' +
      '<div class="card"><h3>나라 고르기</h3><div class="grid3 mt6">' + kids.map(function (k) { var K = (window.KINGDOMS || []).filter(function (x) { return x.id === k; })[0] || { name: k }; return '<button class="btn sm ' + (cur === k ? 'gold' : '') + '" onclick="A(\'sectKNation\',\'' + k + '\')">' + K.name + '<br><span class="small">' + arr.length + '곳</span></button>'; }).join('') + '</div></div>' +
      '<div class="card"><h3>' + ((window.KINGDOMS || []).filter(function (x) { return x.id === cur; })[0] || {}).name + '의 세력 구성</h3>' +
      KIND.map(function (k) { var n = arr.filter(function (x) { return x.kind === k; }).length; return '<div class="row between mt6"><span>' + k + '</span><span class="pill">' + n + '곳</span></div>'; }).join('') + '</div>' +
      arr.map(function (x) {
        return '<div class="card ' + (x.fallen ? 'warnbox' : '') + '"><div class="row between"><h3>' + x.n + ' · ' + x.kind + '</h3><span class="pill">' + (x.fallen ? '숨음' : '힘 ' + x.power) + '</span></div>' +
          '<div class="small">' + x.leader + ' · ' + x.doctrine + ' · 본거지 ' + x.base + ' · 재산 ' + x.wealth + ' · 명망 ' + x.fame + '</div>' +
          '<div class="small">비술 ' + x.art + ' · 문도 ' + x.members + '명 · ' + x.generation + '대</div>' +
          '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'sectJoinNow\',\'' + x.id + '\')">입문한다</button><button class="btn sm" onclick="A(\'sectFightNow\',\'' + x.id + '\')">다른 파와 싸운다</button></div></div>';
      }).join('') +
      '<div class="card"><h3>내 자리</h3><div class="small">' + (S0.player.sect ? '문파 ' + S0.player.sect + ' · ' + ['', '제자', '장로', '문주'][S0.player.rank] : '아직 문파가 없다') + '</div>' +
      '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'sectPromoteNow\')">승급한다</button><button class="btn sm" onclick="A(\'sectFoundNow\')">문파를 세운다 (150)</button></div></div>' +
      (F.log.length ? '<div class="card"><h3>기록</h3>' + F.log.slice().reverse().map(function (l) { return '<div class="small mb6">' + l.day + '일째 · ' + l.text + '</div>'; }).join('') + '</div>' : '') +
      '<button class="btn ghost wide mt10" onclick="go(\'village\')">돌아간다</button>';
  };
  ACT.sectKNation = function (k) { UI.sectK = k; sectNation(k); render(); };
  ACT.sectJoinNow = function (id) { var r = sectJoin(id); toast(r.msg); render(); };
  ACT.sectPromoteNow = function () { var r = sectPromote(); toast(r.msg); render(); };
  ACT.sectFoundNow = function () { var r = sectFound(); toast(r.msg); render(); };
  ACT.sectFightNow = function (id) { var S0 = S(), all = []; Object.keys(S0.byK).forEach(function (k) { S0.byK[k].forEach(function (x) { all.push(x); }); }); var other = all.filter(function (x) { return x.id !== id && !x.fallen; })[0]; if (!other) { toast('싸울 파가 없다'); return; } var r = sectConflict(id, other.id); toast(r.msg); render(); };
})();
