/* ── 장수: 유형·성격·지휘·경쟁과 배신 ───────────────────── */
(function () {
  var TYPES = {
    '정면 돌격': { formation: '방패벽', tactic: '중기병으로 밀어붙인다', casualty: 1.2, loot: 1, mood: -2 },
    '기동': { formation: '날개 진형', tactic: '측면을 찌른다', casualty: .9, loot: .8, mood: 0 },
    '방어': { formation: '성벽 진지', tactic: '지구전으로 버틴다', casualty: .6, loot: .3, mood: 1 },
    '궁병 지휘': { formation: '언덕 진형', tactic: '멀리서 쏘아 흔든다', casualty: .8, loot: .7, mood: 0 },
    '수전': { formation: '배 진형', tactic: '바람을 타고 붙는다', casualty: 1.1, loot: 1.2, mood: -1 },
    '유격': { formation: '흩어진 진형', tactic: '약탈하며 흔든다', casualty: .7, loot: 1.6, mood: -4 },
    '공성': { formation: '공성 진형', tactic: '성을 부순다', casualty: 1.4, loot: 1, mood: -2 },
    '매복': { formation: '숨은 진형', tactic: '기다렸다 덮친다', casualty: .5, loot: 1, mood: 0 }
  };
  var PEOPLE = [
    { name: '장군 아셀', type: '정면 돌격', trait: '병사를 아낀다', age: 44, from: '기사 가문', wound: '한 번 크게 다쳤다', secret: '아들이 적국에 있다' },
    { name: '장군 베른', type: '공성', trait: '병사를 소모품으로 본다', age: 51, from: '공병 출신', wound: '성을 잃은 적이 있다', secret: '공을 가로챈 적이 있다' },
    { name: '장군 카이', type: '기동', trait: '야심이 크다', age: 37, from: '변경 출신', wound: '형이 전사했다', secret: '왕을 노린다' },
    { name: '장군 도로', type: '방어', trait: '충직하다', age: 58, from: '농노 출신', wound: '다리가 불편하다', secret: '왕의 명을 숨기고 있다' },
    { name: '장군 에렌', type: '궁병 지휘', trait: '학식이 있다', age: 40, from: '서기관 출신', wound: '눈이 나쁘다', secret: '적과 편지를 주고받았다' },
    { name: '장군 팔크', type: '유격', trait: '약탈을 즐긴다', age: 33, from: '용병 출신', wound: '귀가 잘린다', secret: '마을 하나를 태웠다' },
    { name: '장군 가렌', type: '수전', trait: '겁이 많다', age: 46, from: '항구 출신', wound: '배가 침몰해 살아남았다', secret: '바다를 두려워한다' },
    { name: '장군 하스', type: '매복', trait: '술수에 빠졌다', age: 39, from: '신전 출신', wound: '동료를 버렸다', secret: '점쟁이에게 전쟁 날짜를 묻는다' },
    { name: '부대장 리온', type: '정면 돌격', trait: '무모하다', age: 26, from: '기사 종자', wound: '없다', secret: '아버지의 이름을 빌린다' },
    { name: '부대장 마르', type: '기동', trait: '병사를 아낀다', age: 35, from: '목동 출신', wound: '팔이 부자연스럽다', secret: '부하에게 빚이 있다' },
    { name: '부대장 노엘', type: '궁병 지휘', trait: '냉정하다', age: 42, from: '사냥꾼 출신', wound: '가족을 잃었다', secret: '적 장수와 친척이다' },
    { name: '부대장 오스', type: '방어', trait: '충직하다', age: 48, from: '농부 출신', wound: '허리가 굽었다', secret: '탈영병을 숨겼다' },
    { name: '부대장 펠', type: '유격', trait: '겁이 많다', age: 29, from: '도적 출신', wound: '손가락이 없다', secret: '아직 도적과 연락한다' },
    { name: '부대장 케인', type: '공성', trait: '학식이 있다', age: 45, from: '석공 출신', wound: '돌에 깔린 적이 있다', secret: '성벽 약점을 판다' },
    { name: '부대장 루', type: '수전', trait: '야심이 크다', age: 31, from: '선원 출신', wound: '익사할 뻔했다', secret: '해적과 거래한다' },
    { name: '부대장 셀', type: '매복', trait: '무모하다', age: 27, from: '사냥꾼 출신', wound: '눈썹이 없다', secret: '상관을 미워한다' }
  ];
  window.CMDR_TYPES = TYPES;
  window.COMMANDERS = PEOPLE;
  window.cmdrInit = function () {
    if (!G.cmdr) G.cmdr = { rel: {}, betrayed: 0, notice: 0, battles: 0 };
    if (!G.cmdr.rel) G.cmdr.rel = {};
    return G.cmdr;
  };
  window.cmdrById = function (name) { for (var i = 0; i < PEOPLE.length; i++) if (PEOPLE[i].name === name) return PEOPLE[i]; return null; };
  window.cmdrBattle = function (name, ourSize) {
    var c = cmdrById(name), C = cmdrInit();
    if (!c) return { ok: false, msg: '그런 장수가 없다' };
    var t = TYPES[c.type], size = ourSize || 100;
    var win = chance(clamp(.5 + (t.casualty < 1 ? .08 : -.02) + (c.trait === '병사를 아낀다' ? .05 : 0), .2, .8));
    var casualty = Math.round(size * (win ? .08 : .22) * t.casualty);
    var mood = t.mood;
    C.battles++;
    advance(2);
    return { ok: true, win: win, formation: t.formation, tactic: t.tactic, casualty: casualty, loot: Math.round(casualty * .3 * t.loot), mood: mood, msg: c.name + '의 지휘 · ' + t.formation + ' · ' + t.tactic + ' · ' + (win ? '이겼다' : '밀렸다') + ' · 사상 ' + casualty + '명' + (t.mood < 0 ? ' · 민심이 상했다' : '') };
  };
  window.cmdrRelation = function (a, b) {
    if (a === b) return '자기 자신';
    if (chance(.4)) return pick(['경쟁', '견제', '원한']);
    if (chance(.6)) return pick(['동맹', '친구', '상관과 부하']);
    return '모르는 사이';
  };
  window.cmdrBetray = function (name) {
    var c = cmdrById(name), C = cmdrInit();
    if (!c) return { ok: false, msg: '그런 장수가 없다' };
    if (c.trait === '충직하다') return { ok: false, msg: c.name + '은(는) 배신하지 않는다' };
    if (chance(c.trait === '야심이 크다' ? .6 : .3)) { C.betrayed++; return { ok: true, msg: c.name + '이(가) 배신을 준비한다 · 부하 몇을 따로 불렀다', prepping: 1 }; }
    return { ok: false, msg: '아직 움직이지 않는다' };
  };
  window.cmdrNotice = function (name) {
    var C = cmdrInit();
    if (chance(.55)) { C.notice++; return { ok: true, msg: '조짐을 알아챘다 · ' + name + '이(가) 밤에 부하를 불렀다' }; }
    return { ok: false, msg: '알아채지 못했다' };
  };
  window.cmdrClash = function () {
    var a = pick(PEOPLE), b = pick(PEOPLE);
    if (a.name === b.name) b = PEOPLE[(PEOPLE.indexOf(a) + 1) % PEOPLE.length];
    var r = cmdrRelation(a.name, b.name);
    G.cmdr.rel[a.name + '|' + b.name] = r;
    if (r === '원한' || r === '경쟁') {
      return { ok: true, msg: a.name + '과(와) ' + b.name + '이(가) ' + r + ' 관계다 · 전투에서 서로를 무시해 진형이 무너질 수 있다', ruin: 1 };
    }
    return { ok: true, msg: a.name + '과(와) ' + b.name + '은(는) ' + r };
  };
  window.cmdrFacts = function () {
    cmdrInit();
    var types = {}; PEOPLE.forEach(function (p) { types[p.type] = (types[p.type] || 0) + 1; });
    return { commanders: PEOPLE.length, types: Object.keys(types).length, battles: G.cmdr.battles, betrayed: G.cmdr.betrayed };
  };
})();
