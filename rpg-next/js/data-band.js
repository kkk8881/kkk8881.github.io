/* ── 용병단(무리): 고용 · 계약 · 부상 · 야영 · 전술 ───────────── */
(function () {
  var NAMES = ['무쇠', '돌가슴', '바람발', '붉은수염', '검은눈', '재빛', '긴그림자', '작은곰', '서리칼', '들불', '한쪽눈', '말많은', '조용한', '늑대이빨', '쇠주먹', '밤사냥꾼', '푸른창', '누런이', '잿더미', '세번째', '한팔', '찢긴귀', '굽은등', '흰머리', '빠른손', '단단한', '말탄', '북방', '남쪽바람', '노을'];
  var ORIGINS = ['잿불 평야', '안개 숲', '소금 항구', '바위 협곡', '얼음 봉우리', '검은 호수', '수렁 늪', '달빛 해안', '옛 유적', '검은 성채', '왕도 뒷골목', '버려진 성'];
  var PERSON = ['말이 적다', '웃음이 많다', '돈을 밝힌다', '의리를 지킨다', '싸움을 즐긴다', '겁이 많다', '고집이 세다', '남을 챙긴다', '술을 좋아한다', '노래를 부른다', '약속을 지킨다', '의심이 많다'];
  var SPEC = ['검', '창', '활', '방패', '비술', '단검', '도끼', '치유', '정찰', '사격', '함정', '말타기'];
  var WAGE = [22, 30, 38, 46, 55, 66, 80];
  var RANKS = ['품팔이', '무리의 일원', '숙련 용병', '계약의 달인', '무리의 기둥'];

  function mk(i) {
    return {
      id: 'm' + i, name: NAMES[i % NAMES.length] + (i >= NAMES.length ? ' ' + (Math.floor(i / NAMES.length) + 1) : ''),
      origin: ORIGINS[(i * 7) % ORIGINS.length], person: PERSON[(i * 5) % PERSON.length],
      spec: SPEC[(i * 3) % SPEC.length], wage: WAGE[i % WAGE.length],
      atk: 6 + (i % 7), def: 3 + (i % 5), hp: 40 + (i % 6) * 8, injury: 0, trust: 30, morale: 60, lv: 1, exp: 0
    };
  }
  window.BAND_POOL = [];
  for (var i = 0; i < 24; i++) BAND_POOL.push(mk(i));
  window.BAND_RANKS = RANKS;
  window.bandInit = function () {
    if (!G.band) G.band = { members: [], cap: 4, food: 20, water: 20, gold: 0, contracts: [], morale: 60, events: [], rivals: {} };
    if (!G.band.contracts) G.band.contracts = [];
    if (!G.band.members) G.band.members = [];
    if (!G.band.camp) G.band.camp = { fire: 0, watch: '', rests: 0 };
  };
  window.bandMember = function (id) { bandInit(); return byId(G.band.members, id, 'id'); };
  window.bandPower = function () {
    bandInit();
    var p = 0;
    G.band.members.forEach(function (m) { if (m.injury < 3) p += m.atk * 2 + m.def + m.hp * .15; });
    p *= 1 + (G.band.morale - 50) * .004;
    return Math.round(p);
  };
  ACT.bandHire = function (idx) {
    bandInit();
    var c = BAND_POOL[idx]; if (!c) return;
    if (G.band.members.length >= G.band.cap) { toast('무리 인원이 가득 찼다 · 상한을 늘려라'); return; }
    if (G.gold < c.wage * 3) { toast('고용하려면 금화 ' + (c.wage * 3) + '이 필요하다 (급여 세 달치)'); return; }
    gold(-c.wage * 3);
    var m = JSON.parse(JSON.stringify(c));
    m.id = 'bm' + Date.now() + rnd(99); m.joined = G.day;
    G.band.members.push(m);
    G.stats.hired = (G.stats.hired || 0) + 1;
    toast(c.name + '을(를) 무리에 들였다 · 급여 ' + c.wage);
    achCheck(); render();
  };
  ACT.bandRelease = function (id) {
    bandInit();
    var m = bandMember(id); if (!m) return;
    G.band.members = G.band.members.filter(function (x) { return x.id !== id; });
    if (m.trust > 60) addRep(placeRepKey(), 2);
    toast(m.name + '과(와) 헤어졌다'); render();
  };
  ACT.bandWage = function () {
    bandInit();
    var sum = 0; G.band.members.forEach(function (m) { sum += m.wage; });
    if (!sum) { toast('무리가 없다'); return; }
    if (G.gold < sum) { G.band.morale = clamp(G.band.morale - 15, 0, 100); toast('급여를 주지 못했다 · 사기가 떨어졌다'); render(); return; }
    gold(-sum); G.band.morale = clamp(G.band.morale + 5, 0, 100);
    toast('급여 ' + sum + '금화를 주었다'); render();
  };
  ACT.bandExpand = function () {
    bandInit();
    if (G.band.cap >= 12) { toast('더 늘릴 수 없다'); return; }
    var cost = 300 + G.band.cap * 150;
    if (G.gold < cost) { toast('금화 ' + cost + '이 필요하다'); return; }
    gold(-cost); G.band.cap++;
    toast('무리 상한 ' + G.band.cap + '명'); render();
  };
  /* 계약 */
  window.BAND_CONTRACT_TYPES = [
    ['호위', 'kill', 3, '상단을 안전히 호위한다.'], ['토벌', 'kill', 4, '도적과 몬스터를 없앤다.'],
    ['수색', 'gather', 5, '잃어버린 사람과 물건을 찾는다.'], ['배달', 'gather', 4, '물건을 먼 곳까지 나른다.'],
    ['방어', 'kill', 3, '성을 지키고 습격을 막는다.'], ['정찰', 'gather', 3, '적의 움직임을 살핀다.']
  ];
  window.bandMakeContracts = function () {
    bandInit();
    if (G.band.contracts.length >= 4) return;
    while (G.band.contracts.length < 4) {
      var t = pick(BAND_CONTRACT_TYPES);
      var grade = pick(['보통', '보통', '어려움', '매우 어려움']);
      var mult = { '보통': 1, '어려움': 1.6, '매우 어려움': 2.4 }[grade];
      var days = 3 + rnd(5);
      G.band.contracts.push({
        id: 'bc' + Date.now() + rnd(999), type: t[0], mode: t[1],
        target: t[1] === 'kill' ? pick(['wolf', 'bandit', 'pirate', 'skeleton', 'boar']) : pick(['herb', 'ore', 'wood', 'fish', 'salt']),
        need: t[2], done: 0, grade: grade, reward: { gold: Math.round(80 * mult), rep: Math.round(2 * mult), exp: Math.round(50 * mult) },
        left: days, reg: G.place, desc: t[3]
      });
    }
  };
  ACT.bandTake = function (id) {
    bandMakeContracts();
    var c = byId(G.band.contracts, id, 'id'); if (!c) return;
    c.taken = 1; c.n = 0;
    toast('계약을 받았다 · ' + c.type + ' · 기한 ' + c.left + '일'); render();
  };
  ACT.bandFinish = function (id) {
    var c = byId(G.band.contracts, id, 'id'); if (!c || !c.taken) return;
    if ((c.n || 0) < c.need) { toast('아직 조건을 채우지 못했다 · ' + (c.n || 0) + '/' + c.need); return; }
    gold(c.reward.gold); gainExp(c.reward.exp); addRep(placeRepKey(), c.reward.rep);
    G.stats.contracts = (G.stats.contracts || 0) + 1;
    G.band.contracts = G.band.contracts.filter(function (x) { return x.id !== id; });
    G.band.morale = clamp(G.band.morale + 5, 0, 100);
    checkTitles(); toast('계약을 마쳤다 · 금화 ' + c.reward.gold); achCheck(); render();
  };
  ACT.bandAbandon = function (id) {
    var c = byId(G.band.contracts, id, 'id'); if (!c) return;
    G.band.contracts = G.band.contracts.filter(function (x) { return x.id !== id; });
    addRep(placeRepKey(), -4); G.band.morale = clamp(G.band.morale - 8, 0, 100);
    toast('계약을 깼다 · 평판이 떨어졌다'); render();
  };
  window.bandContractProgress = function (mode, key, n) {
    if (!G.band) return;
    bandInit();
    G.band.contracts.forEach(function (c) {
      if (!c.taken || c.done) return;
      if (c.mode === mode && (c.target === key || mode === 'gather')) {
        c.n = Math.min(c.need, (c.n || 0) + n);
        if (c.n >= c.need) { c.done = 1; toast('계약 조건을 채웠다 · ' + c.type); }
      }
    });
  };
  window.bandDaily = function () {
    bandInit();
    if (!G.band.members.length) return;
    if (G.band.food > 0) { G.band.food -= Math.ceil(G.band.members.length / 3); } else { G.band.morale = clamp(G.band.morale - 8, 0, 100); }
    G.band.contracts.forEach(function (c) { c.left--; if (c.left < 0 && !c.done) { toast('계약 기한이 지났다 · ' + c.type); addRep(placeRepKey(), -3); } });
    G.band.contracts = G.band.contracts.filter(function (c) { return c.left >= 0 || c.done; });
    G.band.members.forEach(function (m) { if (m.injury > 0 && chance(.25)) m.injury--; m.morale = clamp(m.morale + (G.band.morale > 60 ? 2 : -2), 0, 100); });
    if (chance(.2)) bandEvent();
    bandMakeContracts();
  };
  /* 부상 */
  window.bandInjure = function (m, level) {
    if (!m) return;
    m.injury = clamp((m.injury || 0) + (level || 1), 0, 5);
    m.hp = Math.max(1, Math.round(m.hp * .4));
    toast(m.name + '이(가) 다쳤다 · 부상 ' + m.injury);
    if (m.injury >= 5) {
      if (G.settings.death === 0) { m.injury = 4; toast(m.name + '이(가) 쓰러졌지만 죽지 않았다 (죽지 않음 설정)'); }
      else {
        toast(m.name + '이(가) 죽었다');
        G.band.members = G.band.members.filter(function (x) { return x.id !== m.id; });
      }
    }
  };
  ACT.bandTreat = function (id) {
    var m = bandMember(id); if (!m) return;
    if (m.injury <= 0) { toast('다친 곳이 없다'); return; }
    if (!hasItem('herb', 2)) { toast('약초 2가 필요하다'); return; }
    takeItem('herb', 2); m.injury--; m.hp = Math.round(m.hp + 15);
    toast(m.name + '의 상처를 치료했다 · 부상 ' + m.injury); render();
  };
  ACT.bandRest = function (id) {
    var m = bandMember(id); if (!m) return;
    advance(4); m.hp = Math.round(m.hp + 20); if (chance(.4) && m.injury > 0) m.injury--;
    toast(m.name + '이(가) 쉬었다'); render();
  };
  ACT.bandFood = function () {
    bandInit();
    if (!hasItem('cookedmeat', 1) && !hasItem('bread2', 1) && !hasItem('fish', 1)) { toast('먹을 것이 없다'); return; }
    takeItem(hasItem('cookedmeat', 1) ? 'cookedmeat' : (hasItem('bread2', 1) ? 'bread2' : 'fish'), 1);
    G.band.food += 3; G.band.morale = clamp(G.band.morale + 4, 0, 100);
    toast('무리의 식량을 채웠다 · ' + G.band.food); render();
  };
  /* 야영 */
  ACT.bandCamp = function () {
    bandInit();
    advance(6);
    G.band.food = Math.max(0, G.band.food - 2); G.band.water = Math.max(0, G.band.water - 2);
    G.fatigue = clamp(G.fatigue - 20, 0, 100);
    G.band.camp.rests++;
    var lines = ['불을 피우고 둘러앉았다.'];
    if (G.band.camp.fire) lines.push('장작이 타오른다. 손이 따뜻해진다.');
    if (G.band.camp.watch) lines.push(G.band.camp.watch + '이(가) 경계를 선다.');
    var heal = 0;
    G.band.members.forEach(function (m) { m.hp = Math.min(m.hp + 12, 40 + (m.lv || 1) * 8); m.morale = clamp(m.morale + 4, 0, 100); if (m.injury > 0 && chance(.3)) m.injury--; heal++; });
    lines.push('무리 ' + heal + '명이 조금 회복했다.');
    if (G.band.food <= 0) { lines.push('식량이 떨어졌다. 사기가 내려간다.'); G.band.morale = clamp(G.band.morale - 10, 0, 100); }
    if (chance(.3)) { var e = bandEvent(); if (e) lines.push(e); }
    modal('<h3>야영</h3><div class="leader">' + lines.map(function (l) { return '<p class="line">' + l + '</p>'; }).join('') + '</div>' +
      '<div class="small">식량 ' + G.band.food + ' · 물 ' + G.band.water + ' · 사기 ' + Math.round(G.band.morale) + '</div>' +
      '<button class="btn gold wide mt10" onclick="closeModal();render()">잠든다</button>');
  };
  ACT.bandCampFire = function () {
    bandInit();
    if (!hasItem('wood', 2)) { toast('장작 2가 필요하다'); return; }
    takeItem('wood', 2); G.band.camp.fire = 1; G.band.morale = clamp(G.band.morale + 5, 0, 100);
    toast('불을 피웠다 · 사기가 올랐다'); render();
  };
  ACT.bandCampWatch = function (m) {
    bandInit();
    if (m && bandMember(m)) G.band.camp.watch = bandMember(m).name;
    else G.band.camp.watch = '무리';
    toast('경계를 세웠다 · 습격을 미리 안다'); render();
  };
  ACT.bandCook = function () {
    bandInit();
    if (!hasItem('meat', 2)) { toast('고기 2가 필요하다'); return; }
    takeItem('meat', 2); G.band.food += 5; G.band.morale = clamp(G.band.morale + 8, 0, 100);
    toast('무리 몫으로 고기를 구웠다 · 식량 ' + G.band.food); render();
  };
  window.bandEvent = function () {
    bandInit();
    if (G.band.members.length < 2) return null;
    var a = pick(G.band.members), b = pick(G.band.members.filter(function (x) { return x.id !== a.id; }));
    if (!b) return null;
    var k = rnd(3);
    if (k === 0) { a.trust = clamp(a.trust + 6, 0, 100); b.trust = clamp(b.trust + 6, 0, 100); G.band.morale = clamp(G.band.morale + 4, 0, 100); return a.name + '과(와) ' + b.name + '이(가) 밤새 이야기를 나눴다. 사이가 가까워졌다.'; }
    if (k === 1) { a.morale = clamp(a.morale - 10, 0, 100); G.band.morale = clamp(G.band.morale - 5, 0, 100); G.band.rivals[a.id] = b.id; return a.name + '과(와) ' + b.name + '이(가) 다퉜다. 사기가 조금 떨어졌다.'; }
    a.trust = clamp(a.trust + 3, 0, 100); return a.name + '이(가) ' + b.name + '의 장비를 고쳐 주었다.';
  };
  /* 전술 전투: 위치·방향·지형 */
  window.TERRAINS = {
    plain: { n: '들판', mod: 1, desc: '평평하다. 진형이 중요하다.' },
    hill: { n: '높은 땅', mod: 1.2, desc: '높은 곳에서 내려다본다. 공격이 유리하다.' },
    swamp: { n: '습지', mod: .85, desc: '발이 빠진다. 움직임이 느리다.' },
    bush: { n: '수풀', mod: 1.1, desc: '몸을 숨기기 좋다. 기습에 유리하다.' },
    snow: { n: '눈밭', mod: .9, desc: '눈이 눈을 부신다.' }
  };
  window.startBandBattle = function (terrain) {
    bandInit();
    var t = TERRAINS[terrain] || TERRAINS.plain;
    var foes = [];
    var n = 1 + rnd(3);
    for (var i = 0; i < n; i++) {
      var base = pick(['bandit', 'wolf', 'skeleton', 'pirate']);
      var m = MON[base];
      foes.push({ id: base, name: m.name, hp: Math.round(m.hp * 1.2), maxHp: Math.round(m.hp * 1.2), atk: m.atk, def: m.def, facing: '앞', pos: i === 0 ? '앞줄' : '뒷줄' });
    }
    UI.bandBattle = { foes: foes, round: 1, terrain: terrain, log: ['무리가 ' + t.n + '에서 적과 마주쳤다.'], done: false, formation: '어린진' };
    go('bandbattle');
  };
  window.bandBattleDmg = function (target) {
    var B = UI.bandBattle; if (!B || B.done) return;
    var power = bandPower();
    var t = TERRAINS[B.terrain];
    var back = target.facing === '뒤' ? 1.5 : 1;
    var form = B.formation === '학익진' ? 1.15 : B.formation === '어린진' ? 1.2 : 1;
    var d = Math.max(1, Math.round((power * .35 + 6) * t.mod * back * form));
    target.hp = Math.max(0, target.hp - d);
    B.log.push('무리가 ' + target.name + '을(를) 공격! ' + d + ' 피해' + (back > 1 ? ' (등 뒤!)' : ''));
    return d;
  };
  window.bandBattlePlayer = function (targetIdx) {
    return targetIdx;
  };
  ACT.bbAttack = function (i) {
    var B = UI.bandBattle; if (!B || B.done) return;
    var t = B.foes[i]; if (!t || t.hp <= 0) { toast('이미 쓰러졌다'); return; }
    bandBattleDmg(t);
    if (B.foes.every(function (x) { return x.hp <= 0; })) { bbWin(); return; }
    bbTurn();
  };
  ACT.bbPush = function (i) {
    var B = UI.bandBattle; if (!B || B.done) return;
    var t = B.foes[i]; if (!t || t.hp <= 0) return;
    t.pos = t.pos === '앞줄' ? '뒷줄' : '앞줄'; t.facing = '뒤';
    B.log.push(t.name + '을(를) 밀쳐냈다. 등 뒤를 잡았다.');
    bandBattleDmg(t); bbTurn();
  };
  ACT.bbBind = function (i) {
    var B = UI.bandBattle; if (!B || B.done) return;
    var t = B.foes[i]; if (!t || t.hp <= 0) return;
    if (!hasItem('rope', 1)) { toast('밧줄이 필요하다'); return; }
    takeItem('rope', 1); t.bound = 1;
    B.log.push(t.name + '을(를) 묶었다. 다음 공격에 약해진다.');
    bbTurn();
  };
  ACT.bbFormation = function (f) { if (UI.bandBattle) { UI.bandBattle.formation = f; toast('진형 · ' + f); render(); } };
  ACT.bbFlee = function () {
    var B = UI.bandBattle; if (!B || B.done) return;
    if (chance(.55)) { B.done = 1; B.log.push('무리를 이끌고 물러났다.'); render(); }
    else { B.log.push('물러나지 못했다.'); bbTurn(); }
  };
  function bbTurn() {
    var B = UI.bandBattle; if (!B || B.done) return;
    B.foes.forEach(function (f) {
      if (f.hp <= 0) return;
      var alive = G.band.members.filter(function (m) { return m.injury < 5; });
      if (!alive.length) return;
      var m = pick(alive);
      var d = Math.max(1, Math.round(f.atk * (f.bound ? .6 : 1) - m.def * .5));
      m.hp = Math.max(0, m.hp - d);
      B.log.push(f.name + '의 공격! ' + m.name + '이(가) ' + d + ' 피해.');
      if (m.hp <= 0) { bandInjure(m, 1); m.hp = 1; }
    });
    B.round++;
    if (G.band.members.every(function (m) { return m.hp <= 0 || m.injury >= 5; })) { B.done = 1; B.log.push('무리가 무너졌다.'); }
    render();
  }
  function bbWin() {
    var B = UI.bandBattle; B.done = 1;
    var g = 40 + B.foes.length * 25;
    gold(g); gainExp(30 * B.foes.length);
    B.log.push('이겼다! 금화 ' + g + '을 얻었다.');
    G.band.morale = clamp(G.band.morale + 8, 0, 100);
    G.stats.wins = (G.stats.wins || 0) + 1;
    autoSave(); achCheck(); render();
  }
  ACT.bbEnd = function () { UI.bandBattle = null; go('band'); };
})();
