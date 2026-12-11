/* ── 영주 · 경비대장 · 성직자 · 천사 ─────────────────────── */
(function () {
  /* 영주와 경비대장: 마을마다 성격·가치관·목표·지갑 */
  var LORDS = [
    { place: 'village', name: '영주 덕만', kind: '악덕', trait: '재산을 거둬들이는 데 밝다', want: '새 저택', wallet: 420, mood: 55, order: 45, tax: 3, act: '세금을 올릴 궁리' },
    { place: 'domain', name: '영주 아셀', kind: '선한', trait: '길과 다리를 놓는다', want: '학교를 세우는 것', wallet: 260, mood: 70, order: 65, tax: 2, act: '다리 공사' },
    { place: 'port', name: '영주 해무', kind: '중간', trait: '장사에 눈이 밝다', want: '항구를 넓히는 것', wallet: 510, mood: 60, order: 55, tax: 3, act: '부두 세를 세는 중' },
    { place: 'capital', name: '영주 에른', kind: '악덕', trait: '귀족 편을 든다', want: '궁정 발언권', wallet: 900, mood: 50, order: 70, tax: 4, act: '궁정에 사람을 보내는 중' },
    { place: 'canyon', name: '영주 바위', kind: '선한', trait: '광부를 아낀다', want: '갱을 안전하게', wallet: 180, mood: 65, order: 50, tax: 2, act: '지지대를 세우는 중' },
    { place: 'swamp', name: '영주 늪지', kind: '악덕', trait: '재소자를 부린다', want: '배수를 공짜로', wallet: 330, mood: 45, order: 35, tax: 3, act: '재소자를 몰아가는 중' },
    { place: 'peaks', name: '영주 눈바람', kind: '중간', trait: '산길을 지킨다', want: '국경을 지키는 것', wallet: 240, mood: 60, order: 60, tax: 2, act: '산길을 순찰하는 중' },
    { place: 'coast', name: '영주 소금', kind: '선한', trait: '염전 사람을 먹인다', want: '치유소', wallet: 200, mood: 72, order: 58, tax: 2, act: '치유소를 짓는 중' }
  ];
  var CAPTAINS = [
    { place: 'village', name: '경비대장 철', trait: '원칙을 지킨다', bribe: 0, patrol: 3, ties: '사제와 가깝다' },
    { place: 'domain', name: '경비대장 곤', trait: '뇌물을 받는다', bribe: 40, patrol: 2, ties: '범죄 조직과 손잡았다' },
    { place: 'port', name: '경비대장 파도', trait: '검문이 깐깐하다', bribe: 20, patrol: 4, ties: '밀수업자와 눈감아 준다' },
    { place: 'capital', name: '경비대장 엄', trait: '법을 앞세운다', bribe: 0, patrol: 5, ties: '영주와 사이가 나쁘다' },
    { place: 'canyon', name: '경비대장 돌', trait: '광산을 지킨다', bribe: 10, patrol: 2, ties: '광부 두목과 친하다' },
    { place: 'swamp', name: '경비대장 물', trait: '게으르다', bribe: 15, patrol: 1, ties: '아무도 모른다' },
    { place: 'peaks', name: '경비대장 눈', trait: '순찰을 게을리하지 않는다', bribe: 0, patrol: 4, ties: '부하에게 존경받는다' },
    { place: 'coast', name: '경비대장 갈매기', trait: '현상금을 챙긴다', bribe: 25, patrol: 3, ties: '현상금 사냥꾼과 거래한다' }
  ];
  window.LORDS = LORDS; window.CAPTAINS = CAPTAINS;
  window.lordHere = function () { for (var i = 0; i < LORDS.length; i++) if (LORDS[i].place === G.place) return LORDS[i]; return LORDS[0]; };
  window.captainHere = function () { for (var i = 0; i < CAPTAINS.length; i++) if (CAPTAINS[i].place === G.place) return CAPTAINS[i]; return CAPTAINS[0]; };
  window.lordInit = function () {
    if (!G.lord) G.lord = { favor: {}, accuse: {}, expelled: {}, bribed: 0 };
    return G.lord;
  };
  window.lordEffect = function (l) {
    return { mood: l.mood, order: l.order, tax: l.tax, price: l.kind === '악덕' ? 1.1 : l.kind === '선한' ? .95 : 1, line: l.kind === '악덕' ? '사람들이 얼굴을 숙인다' : l.kind === '선한' ? '길에 사람이 웃는다' : '평소와 같다' };
  };
  window.lordPetition = function (issue) {
    lordInit();
    var l = lordHere(), ok = false;
    if (issue === '세금') ok = l.kind === '선한' ? chance(.6) : chance(l.kind === '악덕' ? .2 : .4);
    else if (issue === '감옥') ok = l.kind === '악덕' ? chance(.25) : chance(.5);
    else if (issue === '착취') { ok = chance(.3); if (!ok && l.kind === '악덕') { G.rep['마을'] = clamp((G.rep['마을'] || 0) - 3, -100, 100); } }
    else ok = chance(.4);
    if (ok) { l.mood = clamp(l.mood + 4, 0, 100); G.rep['마을'] = clamp((G.rep['마을'] || 0) + 3, -100, 100); return { ok: true, msg: '영주가 받아들였다 · ' + issue }; }
    return { ok: false, msg: '영주가 고개를 저었다 · ' + issue };
  };
  window.lordAccuse = function (why) {
    lordInit();
    var l = lordHere();
    if (chance(.35 + (G.rep['왕도'] || 0) / 400)) {
      l.expelled = G.day;
      G.rep['왕도'] = clamp((G.rep['왕도'] || 0) + 6, -100, 100);
      return { ok: true, msg: l.name + '이(가) 조사를 받고 자리에서 물러났다', expelled: 1 };
    }
    G.lord.favor[l.name] = -20;
    return { ok: false, msg: '고발이 받아들여지지 않았다 · 영주가 나를 의심한다' };
  };
  window.bribeCaptain = function (amount) {
    var c = captainHere();
    if (!c.bribe) return { ok: false, msg: '이 경비대장은 뇌물을 받지 않는다' };
    if (G.gold < amount) return { ok: false, msg: '금화가 모자란다' };
    gold(-amount); lordInit(); G.lord.bribed++;
    if (amount >= c.bribe) return { ok: true, msg: c.name + '이(가) 눈감아 주겠다고 했다' };
    return { ok: false, msg: c.name + '이(가) 돈을 돌려주지 않고 쫓아냈다' };
  };
  window.captainPatrol = function () {
    var c = captainHere(), roll = rnd(10);
    if (roll < c.patrol) return { ok: true, msg: c.name + '의 순찰이 잦다 · 거리가 조용하다', order: 2 };
    return { ok: false, msg: '순찰이 뜸하다 · 거리에 사람이 몰린다' };
  };
  /* 성직자 */
  var CLERGY = [
    { id: 'priest', name: '사제', trait: '독실함', money: '십일조', view: '가난한 자 편', line: '빛이 너를 재 보신다' },
    { id: 'monk', name: '수도사', trait: '형식', money: '수도원 몫', view: '기도가 먼저', line: '말보다 무릎이 빠르다' },
    { id: 'oracle', name: '신탁관', trait: '신비', money: '봉헌', view: '신의 뜻을 판다', line: '신은 조용히 말한다' },
    { id: 'healer', name: '치유사', trait: '자비', money: '치료비', view: '아픈 자 편', line: '상처부터 보자' },
    { id: 'paladin', name: '성기사', trait: '맹세', money: '기사봉', view: '약한 자 편', line: '맹세에 걸고 막겠다' },
    { id: 'greedy', name: '욕심 많은 사제', trait: '욕심', money: '값비싼 봉헌', view: '부자 편', line: '봉헌이 크면 축복도 크다' },
    { id: 'heretic', name: '이단 사제', trait: '이단', money: '숨은 신도', view: '다른 신', line: '그 신만 신은 아니다' },
    { id: 'political', name: '권력에 붙은 사제', trait: '권력 결탁', money: '영주의 몫', view: '영주 편', line: '질서가 신의 뜻이다' }
  ];
  window.CLERGY = CLERGY;
  var ANGELS = [
    { id: 'light', name: '빛의 천사', god: '빛의 신', order: '비추고 밝힌다', tone: '낮고 맑다', wing: '흰빛', power: '정화', view: '너의 죄를 센다', kind: '빛' },
    { id: 'judge', name: '심판의 천사', god: '정의의 신', order: '심판하고 벌한다', tone: '차갑다', wing: '은빛', power: '심판', view: '너를 저울에 올린다', kind: '심판' },
    { id: 'mercy', name: '자비의 천사', god: '생명의 신', order: '용서하고 살린다', tone: '부드럽다', wing: '푸른빛', power: '치유', view: '너의 아픔을 본다', kind: '자비' },
    { id: 'fallen', name: '타락한 천사', god: '잊힌 신', order: '값을 받고 돕는다', tone: '비웃는다', wing: '그을린 빛', power: '속삭임', view: '네가 원하는 것을 안다', kind: '타락' },
    { id: 'exile', name: '추방된 천사', god: '없음', order: '돌아갈 길을 찾는다', tone: '지친다', wing: '빛바랜 빛', power: '기억', view: '너도 쫓겨났나', kind: '추방' },
    { id: 'guardian', name: '수호의 천사', god: '가정의 신', order: '지키고 막는다', tone: '낮게 울린다', wing: '금빛', power: '수호', view: '네 뒤를 지켜보겠다', kind: '수호' }
  ];
  window.ANGELS = ANGELS;
  window.faithInit = function () {
    if (!G.faith) G.faith = { bless: 0, test: 0, punish: 0, seen: {}, angel: null, doctrine: 0 };
    return G.faith;
  };
  window.pray = function (who) {
    var F = faithInit(), c = byId(CLERGY, who || 'priest');
    if (!c) c = CLERGY[0];
    advance(1);
    F.bless++;
    if (c.id === 'greedy') { if (G.gold < 20) return { ok: false, msg: '봉헌이 모자란다' }; gold(-20); }
    if (c.id === 'heretic') { G.flags.heresy = 1; }
    var heal = 10 + rnd(10);
    healHp(heal);
    return { ok: true, msg: c.name + '의 기도 · ' + c.line + ' · 체력 +' + heal, clergy: c };
  };
  window.angelMeet = function (id) {
    var F = faithInit(), a = byId(ANGELS, id);
    if (!a) return { ok: false, msg: '그런 천사가 없다' };
    F.seen[id] = 1; F.angel = id;
    return { ok: true, msg: a.name + ' · ' + a.order + ' · ' + a.view, angel: a };
  };
  window.angelTest = function () {
    var F = faithInit(), a = byId(ANGELS, F.angel || 'light');
    F.test++;
    var trials = ['재물을 내놓으라 한다', '가장 아끼는 것을 버리라 한다', '원수를 용서하라 한다', '검을 내려놓으라 한다', '한 사람을 살리라 한다'];
    var t = pick(trials);
    if (chance(.55)) { G.rep['왕도'] = clamp((G.rep['왕도'] || 0) + 2, -100, 100); return { ok: true, msg: a.name + '의 시험 · ' + t + ' · 통과했다', test: t }; }
    healHp(-Math.round(hpMax() * .1));
    return { ok: false, msg: a.name + '의 시험 · ' + t + ' · 실패해 벌을 받았다', test: t };
  };
  window.doctrineClash = function () {
    var F = faithInit();
    F.doctrine++;
    var lines = ['신전이 다른 신전을 이단이라 불렀다', '축복 값이 두 배로 올랐다', '사제들이 거리에서 말다툼한다', '신도들이 편을 갈랐다'];
    G.faith.blessCost = (G.faith.blessCost || 1) + .2;
    return { ok: true, msg: pick(lines) };
  };
  window.faithDay = function () {
    var F = faithInit();
    if (G.day % 30 === 0 && chance(.5)) doctrineClash();
    return [];
  };
  window.faithFacts = function () {
    faithInit();
    return { clergy: CLERGY.length, angels: ANGELS.length, blessings: G.faith.bless, tests: G.faith.test, doctrine: G.faith.doctrine, angelsSeen: Object.keys(G.faith.seen).length };
  };
})();
