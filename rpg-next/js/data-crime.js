/* ── 범죄 조직 · 납치 · 투기장 · 현상금 ───────────────────── */
(function () {
  var GANGS = [
    ['검은 손', '인신매매', 'port', '값을 매겨 사람을 파는 자들', '가짜 일자리'],
    ['붉은 사슬', '노예 상인', 'port', '사슬을 전문으로 다룬다', '약에 탄 음식'],
    ['밤의 수레', '납치', 'capital', '수레에 실어 성 밖으로 빼낸다', '밤길'],
    ['조용한 문', '납치', 'village', '마을 사람을 모른 척 데려간다', '축제 소란'],
    ['은빛 그물', '밀수', 'port', '세관을 피해 짐을 옮긴다', '뇌물'],
    ['재의 형제', '도적', 'ruins', '폐허를 거점으로 삼는다', '습격'],
    ['돌의 주먹', '보호비', 'canyon', '광부에게서 돈을 걷는다', '협박'],
    ['푸른 등잔', '창관', 'capital', '빚으로 사람을 묶는다', '빚'],
    ['늪의 손', '납치', 'swamp', '늪길로 사람을 빼낸다', '길을 막는다'],
    ['황금 이빨', '사기', 'capital', '값을 속여 돈을 뜯는다', '위조'],
    ['검은 깃', '암살', 'capital', '값을 받고 사람을 지운다', '독'],
    ['말 없는 배', '인신매매', 'coast', '배에 실어 먼 곳에 판다', '항구'],
    ['붉은 등', '도적', 'fortress', '성 아래 길을 막는다', '습격'],
    ['잿더미 아이들', '거리 아이', 'village', '부모 없는 아이들이 모였다', '소매치기'],
    ['은빛 사슬', '노예 상인', 'capital', '귀족의 하수인', '귀족 명령'],
    ['돌아온 자', '도적', 'peaks', '산길에서 사라졌다 나타난다', '눈보라'],
    ['깊은 물', '밀수', 'lake', '물길로 짐을 옮긴다', '배'],
    ['빛바랜 성표', '사기', 'temple', '성표를 위조해 돈을 걷는다', '신앙'],
    ['검은 모래', '도적', 'coast', '모래에 묻어 두고 기다린다', '매복'],
    ['남은 불', '보호비', 'domain', '영주의 하수인 노릇을 한다', '영주']
  ];
  window.GANGS = GANGS.map(function (x, i) { return { id: 'g' + i, name: x[0], kind: x[1], region: x[2], desc: x[3], method: x[4], heat: rnd(3) }; });
  var VICTIMS = [
    { name: '순희', age: 22, family: '어머니', story: '장에 갔다가 돌아오지 않았다.', dream: '동생을 학교에 보내는 것' },
    { name: '만복', age: 9, family: '아버지', story: '우물가에서 사라졌다.', dream: '말을 타 보는 것' },
    { name: '영자', age: 26, family: '남편과 아이', story: '밤길에 수레 소리를 들었다고 한다.', dream: '집을 짓는 것' },
    { name: '돌이', age: 12, family: '할머니', story: '축제 날 사라졌다.', dream: '검을 배우는 것' },
    { name: '가희', age: 31, family: '아버지', story: '약을 먹고 정신을 잃었다고 한다.', dream: '약방을 여는 것' },
    { name: '봉수', age: 18, family: '누나', story: '일자리를 찾아 나갔다가 소식이 끊겼다.', dream: '배를 타는 것' },
    { name: '미란', age: 35, family: '아들 둘', story: '빚을 대신 갚겠다는 말에 따라갔다.', dream: '빚을 갚는 것' },
    { name: '재동', age: 15, family: '어머니', story: '부두에서 짐을 나르다 사라졌다.', dream: '고향으로 돌아가는 것' }
  ];
  window.KIDNAP_VICTIMS = VICTIMS;
  window.crimeInit = function () {
    if (!G.crime) G.crime = { cases: {}, gangsKnown: {}, heat: 0, rescued: 0, failed: 0, bounty: 0 };
    var C = G.crime;
    if (!C.cases) C.cases = {};
    if (!C.gangsKnown) C.gangsKnown = {};
    return C;
  };
  window.kidnapCase = function (idx) {
    var C = crimeInit();
    var v = VICTIMS[idx % VICTIMS.length];
    var gang = pick(window.GANGS);
    var id = 'k' + (Object.keys(C.cases).length + 1);
    var clues = [
      { id: 'c1', name: '버려진 수레', found: 0, text: '수레 바퀴에 진흙이 묻어 있다. 성 밖으로 나간 자국이다.' },
      { id: 'c2', name: '수상한 사람', found: 0, text: '낯선 사내가 장날마다 사람을 살핀다.' },
      { id: 'c3', name: '소문', found: 0, text: '밤에 수레가 성문을 지나갔다는 말이 돈다.' },
      { id: 'c4', name: '실종자 목록', found: 0, text: '경비대 장부에 이름이 몇 개 적혀 있다.' }
    ];
    C.cases[id] = { id: id, victim: v, gang: gang.id, clues: clues, traced: 0, den: 0, done: 0, day: G.day, ransom: 120 + rnd(120) };
    return C.cases[id];
  };
  window.traceClue = function (caseId) {
    var C = crimeInit(), c = C.cases[caseId];
    if (!c) return { ok: false, msg: '사건이 없다' };
    advance(2);
    var left = c.clues.filter(function (x) { return !x.found; });
    if (!left.length) return { ok: true, msg: '더 찾을 흔적이 없다', done: 1 };
    var cl = pick(left);
    cl.found = 1; c.traced++;
    var found = c.clues.filter(function (x) { return x.found; }).length;
    if (found >= 2 && !c.den) { c.den = 1; return { ok: true, msg: cl.name + ' · ' + cl.text + ' · 소굴을 찾았다!', den: 1 }; }
    return { ok: true, msg: cl.name + ' · ' + cl.text, found: found };
  };
  window.kidnapAct = function (caseId, how) {
    var C = crimeInit(), c = C.cases[caseId];
    if (!c) return { ok: false, msg: '사건이 없다' };
    if (how === '습격') {
      if (!c.den) return { ok: false, msg: '소굴을 아직 모른다' };
      if (chance(.6)) { c.done = 1; C.rescued++; G.rep['마을'] = clamp((G.rep['마을'] || 0) + 6, -100, 100); return { ok: true, msg: c.victim.name + '을(를) 구출했다' }; }
      G.hp = Math.max(1, G.hp - Math.round(hpMax() * .2)); c.gangAlert = 1;
      return { ok: false, msg: '습격이 실패했다 · 나도 다쳤고 조직이 경계를 세웠다' };
    }
    if (how === '몸값') {
      if (G.gold < c.ransom) return { ok: false, msg: '몸값 ' + c.ransom + '금화가 모자란다' };
      gold(-c.ransom); c.done = 1; C.rescued++; return { ok: true, msg: c.victim.name + '을(를) 몸값으로 되찾았다 · 조직은 웃으며 떠났다' };
    }
    if (how === '고발') {
      if (chance(.5)) { c.done = 1; C.rescued++; return { ok: true, msg: '경비대가 소굴을 급습했다 · ' + c.victim.name + '을(를) 찾았다' }; }
      C.heat++; G.flags.wanted = 1; return { ok: false, msg: '고발이 새어 나갔다 · 조직이 나를 노린다' };
    }
    if (how === '거래') {
      if (G.gold < c.ransom * .7) return { ok: false, msg: '거래에 ' + Math.round(c.ransom * .7) + '금화가 필요하다' };
      gold(-Math.round(c.ransom * .7)); c.done = 1; C.rescued++;
      return { ok: true, msg: '조직과 거래해 ' + c.victim.name + '을(를) 넘겨받았다 · 대신 조직과 엮였다' };
    }
    return { ok: false, msg: '그런 길이 없다' };
  };
  window.kidnapFail = function (caseId) {
    var C = crimeInit(), c = C.cases[caseId];
    if (!c) return;
    c.missed = G.day; C.failed++;
    c.victim.lost = 1;
    return { ok: true, msg: c.victim.name + '의 흔적이 사라졌다 · 가족이 나를 원망한다' };
  };
  window.crimeDay = function () {
    var C = crimeInit();
    for (var id in C.cases) {
      var c = C.cases[id];
      if (c.done || c.missed) continue;
      if (G.day - c.day > 6 && chance(.25)) kidnapFail(id);
    }
  };
  /* 투기장 */
  window.arenaInit = function () {
    if (!G.arena) G.arena = { wins: 0, losses: 0, rank: 0, purse: 0, fame: 0 };
    return G.arena;
  };
  var RANKS = ['모래 위의 새내기', '투기장의 검', '관중의 총아', '투기장의 왕'];
  window.arenaFight = function () {
    var A = arenaInit();
    var foeLv = 3 + A.rank * 4 + rnd(3);
    var win = chance(clamp(.45 + (G.level - foeLv) * .04, .15, .8));
    advance(1);
    if (win) {
      var purse = 20 + A.rank * 25 + rnd(20);
      gold(purse); A.wins++; A.purse += purse; A.fame += 2;
      if (A.wins >= [3, 8, 15][A.rank] && A.rank < 3) A.rank++;
      return { ok: true, msg: '이겼다 · 상금 ' + purse + '금화 · 관중이 이름을 부른다', foeLv: foeLv };
    }
    A.losses++; G.hp = Math.max(1, Math.round(G.hp * .4));
    return { ok: false, msg: '졌다 · 정신을 차려 보니 모래 위였다', foeLv: foeLv };
  };
  window.arenaRankName = function () { return RANKS[arenaInit().rank]; };
  /* 현상금 사냥 */
  window.bountyHunt = function () {
    var C = crimeInit();
    var target = pick(['도적 두목', '밀수업자', '납치범', '탈옥수']);
    var roll = chance(.55);
    advance(3);
    if (roll) { var reward = 60 + rnd(80); gold(reward); C.bounty++; return { ok: true, msg: target + '을(를) 잡아 현상금 ' + reward + '금화를 받았다' }; }
    G.hp = Math.max(1, G.hp - Math.round(hpMax() * .15));
    return { ok: false, msg: target + '을(를) 놓쳤다 · 도리어 다쳤다' };
  };
  /* 종교 20 */
  var RELIGIONS = [
    ['빛의 신전', '빛', '비추고 정화한다', '촛불'], ['심판의 신전', '정의', '저울로 잰다', '저울'], ['생명의 신전', '생명', '살리고 기른다', '푸른 가지'],
    ['달의 신전', '달', '숨은 것을 비춘다', '달빛'], ['불의 신전', '불', '태우고 새로 낸다', '횃불'], ['바람의 신전', '바람', '부는 대로 따른다', '깃'],
    ['바다의 신전', '바다', '빼앗고 돌려준다', '조개'], ['땅의 신전', '땅', '버티고 기억한다', '돌'], ['가정의 신전', '가정', '지키고 이어 준다', '실타래'],
    ['대장간의 신', '쇠', '두드려 만든다', '망치'], ['수확의 신', '곡식', '거두고 나눈다', '낫'], ['사냥의 신', '사냥', '필요한 만큼만 잡는다', '이빨'],
    ['잊힌 신', '기억', '잊지 않는다', '빈 그릇'], ['별의 신', '별', '길을 알린다', '별'], ['죽음의 신', '죽음', '끝을 지킨다', '뼈'],
    ['노래의 신', '노래', '기억을 옮긴다', '류트'], ['불꽃 신', '재', '남은 것에서 다시 낸다', '재'], ['강의 신', '강', '흐르게 한다', '물'],
    ['숲의 신', '숲', '베면 다시 심는다', '잎'], ['모래의 신', '모래', '덮고 감춘다', '모래']
  ];
  window.RELIGIONS = RELIGIONS.map(function (x, i) { return { id: 'rel' + i, name: x[0], domain: x[1], tenet: x[2], symbol: x[3] }; });
  window.crimeFacts = function () {
    var C = crimeInit();
    return { gangs: GANGS.length, religions: RELIGIONS.length, cases: Object.keys(C.cases).length, rescued: C.rescued, failed: C.failed, arenaWins: arenaInit().wins, bounty: C.bounty };
  };
})();
