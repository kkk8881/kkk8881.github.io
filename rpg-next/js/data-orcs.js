/* ── 오크: 부족 · 계열 · 주술 · 교역과 동맹 ─────────────────── */
(function () {
  var CLANS = [
    { id: 'wolf', name: '회색 늑대 부족', totem: '늑대', region: 'canyon', war: '무리로 몰아 사냥하듯 싸운다', attitude: '약탈', tradition: '늑대 정령에게 사냥의 몫을 바친다', chief: '카르그', desc: '겨울이면 인간 마을 가축을 몰아간다.' },
    { id: 'bear', name: '큰 곰 부족', totem: '곰', region: 'peaks', war: '정면에서 밀어붙인다', attitude: '인간 증오', tradition: '곰의 힘을 빌려 아픔을 견딘다', chief: '우르가', desc: '산길을 막고 지나가는 자를 시험한다.' },
    { id: 'eagle', name: '높은 독수리 부족', totem: '독수리', region: 'peaks', war: '높은 곳에서 던지고 내려온다', attitude: '교역', tradition: '독수리 깃으로 바람을 부른다', chief: '테라', desc: '산 위에서 인간 상인과 깃과 약초를 바꾼다.' },
    { id: 'snake', name: '푸른 뱀 부족', totem: '뱀', region: 'swamp', war: '독과 늪을 쓴다', attitude: '평화', tradition: '뱀의 독으로 병을 낫게 한다', chief: '사린', desc: '늪 깊이 살며 사람과 거의 마주치지 않는다.' },
    { id: 'boar', name: '엄니 부족', totem: '멧돼지', region: 'plains', war: '돌진해 부순다', attitude: '약탈', tradition: '엄니에 이름을 새겨 조상을 부른다', chief: '그로크', desc: '들판을 가로지르며 곡식을 거둬 간다.' },
    { id: 'moon', name: '달그림자 부족', totem: '달', region: 'ruins', war: '밤에 숨어들어 문을 연다', attitude: '인간 증오', tradition: '달이 없는 밤에 조상의 노래를 부른다', chief: '네사', desc: '폐허에 살며 밤마다 국경을 넘는다.' }
  ];
  window.ORC_CLANS = CLANS;
  window.orcClan = function (id) { return byId(CLANS, id); };
  var CLASSES = [
    { id: 'warrior', name: '오크 전사', lv: 8, hp: 95, atk: 16, def: 7, agi: 6, exp: 44, gold: 20, behavior: '정면 돌격', moves: [['atk', '도끼 내려치기', 1.3], ['def', '대방패 세우기', 0]], weak: '불' },
    { id: 'berserk', name: '오크 버서커', lv: 10, hp: 110, atk: 22, def: 4, agi: 7, exp: 58, gold: 26, behavior: '광폭화', moves: [['heavy', '미친 듯 휘두르기', 1.8], ['atk', '이를 물고 덤빈다', 1.2]], weak: '얼음' },
    { id: 'hunter', name: '오크 사냥꾼', lv: 8, hp: 80, atk: 14, def: 5, agi: 14, exp: 46, gold: 22, behavior: '추적·올무', moves: [['atk', '투창', 1.2], ['atk', '올무 던지기', .8]], weak: '불' },
    { id: 'shaman', name: '오크 주술사', lv: 9, hp: 70, atk: 12, def: 5, agi: 8, exp: 60, gold: 34, behavior: '뒤에서 주술', moves: [['magic', '정령의 불', 1.3], ['curse', '아픔 저주', 0]], weak: '은', shaman: 1 },
    { id: 'greatshaman', name: '오크 대주술사', lv: 14, hp: 120, atk: 18, def: 8, agi: 8, exp: 110, gold: 70, behavior: '조상신 부르기', moves: [['magic', '조상의 벼락', 1.5], ['summon', '해골 부르기', 0], ['curse', '병 들이기', 0]], weak: '은', shaman: 1, rank: '우두머리' },
    { id: 'chief', name: '오크 전쟁두목', lv: 15, hp: 180, atk: 24, def: 11, agi: 8, exp: 120, gold: 80, behavior: '부하를 몰아 돌격', moves: [['heavy', '큰 도끼', 1.7], ['summon', '부하 부르기', 0]], weak: '불', rank: '우두머리' },
    { id: 'smith', name: '오크 대장장이', lv: 7, hp: 90, atk: 13, def: 10, agi: 4, exp: 40, gold: 30, behavior: '버티며 때린다', moves: [['heavy', '쇠망치', 1.4], ['def', '모루 뒤로', 0]], weak: '불' },
    { id: 'priest', name: '오크 사제', lv: 9, hp: 80, atk: 11, def: 6, agi: 7, exp: 52, gold: 28, behavior: '축원과 치유', moves: [['heal', '상처를 낫게 한다', 0], ['magic', '부족 신의 불', 1.1]], weak: '빛' },
    { id: 'healer', name: '오크 노파 치유사', lv: 8, hp: 70, atk: 10, def: 5, agi: 6, exp: 44, gold: 24, behavior: '약과 독', moves: [['heal', '약을 먹인다', 0], ['poison', '독을 뿌린다', .9]], weak: '불' },
    { id: 'boy', name: '오크 소년병', lv: 4, hp: 45, atk: 8, def: 3, agi: 8, exp: 18, gold: 6, behavior: '겁이 많다', moves: [['atk', '작은 창', .9], ['def', '숨는다', 0]], weak: '소리' },
    { id: 'gladiator', name: '오크 검투사', lv: 11, hp: 120, atk: 19, def: 8, agi: 10, exp: 68, gold: 40, behavior: '관중을 의식한 싸움', moves: [['atk', '검을 휘두른다', 1.3], ['heavy', '방패로 밀친다', 1.2]], weak: '은' },
    { id: 'slave', name: '오크 노예', lv: 5, hp: 55, atk: 9, def: 3, agi: 6, exp: 22, gold: 4, behavior: '하기 싫어한다', moves: [['atk', '주먹', .8]], weak: '불' }
  ];
  window.ORC_CLASSES = CLASSES;
  window.orcClass = function (id) { return byId(CLASSES, id); };
  /* 몬스터로 등록 */
  CLASSES.forEach(function (c) {
    var moves = c.moves.map(function (m) {
      if (m[0] === 'atk') return ATK(m[1], m[2]);
      if (m[0] === 'heavy') return HVY(m[1], m[2]);
      if (m[0] === 'magic') return MAG(m[1], m[2]);
      if (m[0] === 'def') return DFN(m[1]);
      if (m[0] === 'summon') return SUM(m[1]);
      if (m[0] === 'heal') return HEAL(m[1]);
      if (m[0] === 'poison') return PSN(m[1]);
      if (m[0] === 'curse') return { n: m[1], t: 'fear', m: 1 };
      return ATK(m[1], m[2] || 1);
    });
    MON['orc_' + c.id] = { id: 'orc_' + c.id, name: c.name, lv: c.lv, hp: c.hp, atk: c.atk, def: c.def, agi: c.agi, exp: c.exp, gold: c.gold, moves: moves, drops: [['bone', 1, 40], ['leather', 1, 40]], capturable: true, rank: c.rank || '일반', art: 'orc', family: '오크', behavior: c.behavior, weak: [c.weak], shaman: c.shaman || 0, desc: c.behavior };
  });
  /* 부족 주민 */
  var NAMED = [
    ['wolf', 'warrior', '카르그', '전쟁두목의 아들. 아버지를 앞서고 싶다'], ['wolf', 'shaman', '우르사', '늑대 정령의 꿈을 꾼다고 한다'],
    ['bear', 'chief', '우르가', '산길을 지키는 거대한 오크'], ['bear', 'berserk', '브록', '싸움에서 이기면 하늘을 본다'],
    ['eagle', 'hunter', '테라', '인간 상인과 말이 통한다'], ['eagle', 'shaman', '아라', '깃을 팔아 부족을 먹인다'],
    ['snake', 'healer', '사린', '늪의 약초를 안다'], ['snake', 'priest', '모르', '조용히 조상에게 묻는다'],
    ['boar', 'warrior', '그로크', '곡식을 거둬 가는 자'], ['boar', 'smith', '둑', '오크의 무기를 만든다'],
    ['moon', 'greatshaman', '네사', '달이 없는 밤에만 나온다'], ['moon', 'gladiator', '젠', '인간 투기장에서 살아 돌아왔다']
  ];
  window.ORC_NAMED = NAMED.map(function (x, i) { return { id: 'o' + i, clan: x[0], cls: x[1], name: x[2], story: x[3] }; });
  window.orcInit = function () {
    if (!G.orc) G.orc = {};
    var O = G.orc;
    if (!O.rep) O.rep = {};
    if (!O.met) O.met = {};
    if (!O.ally) O.ally = {};
    if (!O.traded) O.traded = 0;
    if (O.curse === undefined) O.curse = null;
    if (O.learned === undefined) O.learned = 0;
    return O;
  };
  window.orcRep = function (clan) { orcInit(); return G.orc.rep[clan] || 0; };
  window.orcFind = function (clanId) {
    var c = orcClan(clanId); if (!c) return { ok: false, msg: '부족을 찾지 못했다' };
    orcInit();
    if (!G.orc.met[clanId]) { G.orc.met[clanId] = G.day; G.orc.rep[clanId] = 0; }
    advance(1);
    var who = NAMED.filter(function (x) { return x.clan === clanId; });
    return { ok: true, clan: c, people: who.map(function (x) { return { name: x.name, cls: x.cls, story: x.story }; }) };
  };
  /* 주술: 재료·성공·실패 시 자기 몸 */
  var SPELLS = [
    { id: 'spiritfire', name: '정령의 불', mat: [['bone', 1]], fail: .18, effect: '한 번에 큰 불', power: 40 },
    { id: 'curse', name: '아픔 저주', mat: [['feather', 1]], fail: .22, effect: '적의 힘을 깎는다', power: 0 },
    { id: 'rain', name: '비 부르기', mat: [['herb', 1]], fail: .15, effect: '날씨를 바꾼다', power: 0 },
    { id: 'sicken', name: '병 들이기', mat: [['bone', 1]], fail: .24, effect: '독을 옮긴다', power: 0 },
    { id: 'skeleton', name: '해골 부리기', mat: [['bone', 2]], fail: .3, effect: '해골을 세운다', power: 0 },
    { id: 'ancestor', name: '조상의 힘', mat: [['bone', 1]], fail: .2, effect: '힘을 빌린다', power: 0 }
  ];
  window.ORC_SPELLS = SPELLS;
  window.orcSpellCast = function (id, asPlayer) {
    var s = SPELLS.filter(function (x) { return x.id === id; })[0];
    if (!s) return { ok: false, msg: '그런 주술이 없다' };
    var miss = s.mat.filter(function (m) { return !hasItem(m[0], m[1]); });
    if (miss.length) return { ok: false, msg: itemName(miss[0][0]) + ' ' + miss[0][1] + '이(가) 필요하다' };
    s.mat.forEach(function (m) { takeItem(m[0], m[1]); });
    advance(1);
    if (chance(s.fail - (asPlayer ? (G.orc.learned ? .05 : 0) : 0))) {
      G.hp = Math.max(1, G.hp - Math.round(hpMax() * .15));
      return { ok: false, msg: '주술이 어긋나 자기 몸을 해쳤다 · 체력이 줄었다', fail: s.fail };
    }
    if (id === 'rain') { G.weather = '비'; return { ok: true, msg: '비가 내리기 시작했다' }; }
    if (id === 'curse') { G.orc.spellMark = { name: '주술의 액', until: G.day + 3 }; return { ok: true, msg: '상대에게 아픔이 붙었다' }; }
    if (id === 'ancestor') { return { ok: true, msg: '조상의 힘이 팔에 흐른다', buff: { atk: 10 } }; }
    if (id === 'skeleton') { return { ok: true, msg: '해골이 일어났다', summon: 'skeleton' }; }
    if (id === 'sicken') { return { ok: true, msg: '병이 옮겨 갔다', sick: 1 }; }
    return { ok: true, msg: '정령의 불이 일었다', dmg: s.power };
  };
  /* 부족과의 길 */
  window.orcTrade = function (clanId) {
    var c = orcClan(clanId), O = orcInit();
    if (c.attitude === '인간 증오' && (O.rep[clanId] || 0) < 10) return { ok: false, msg: '말을 붙이지도 않는다' };
    advance(1);
    O.traded++;
    O.rep[clanId] = clamp((O.rep[clanId] || 0) + 2, -20, 40);
    var good = c.totem === '독수리' ? ['feather', 4] : c.totem === '뱀' ? ['viperleaf', 2] : ['bone', 3];
    if (G.gold >= 12) { gold(-12); addItem(good[0], good[1]); return { ok: true, msg: c.name + '과 교역했다 · 12금화로 ' + itemName(good[0]) + ' ' + good[1] + '을(를) 받았다' }; }
    return { ok: false, msg: '금화가 모자란다' };
  };
  window.orcAlly = function (clanId) {
    var c = orcClan(clanId), O = orcInit();
    var need = c.attitude === '인간 증오' ? 16 : c.attitude === '약탈' ? 10 : 6;
    if ((O.rep[clanId] || 0) < need) return { ok: false, msg: '아직 믿지 않는다 · 평판이 ' + need + '은 되어야 한다' };
    if (O.ally[clanId]) return { ok: false, msg: '이미 동맹이다' };
    O.ally[clanId] = G.day;
    return { ok: true, msg: c.name + '과 동맹을 맺었다' };
  };
  window.orcGift = function (clanId, amount) {
    var O = orcInit();
    if (G.gold < amount) return { ok: false, msg: '금화가 모자란다' };
    gold(-amount);
    O.rep[clanId] = clamp((O.rep[clanId] || 0) + Math.max(1, Math.round(amount / 8)), -20, 40);
    return { ok: true, msg: '예물을 받았다 · 평판이 올랐다' };
  };
  window.orcLearn = function () {
    var O = orcInit();
    var ally = Object.keys(O.ally).length;
    if (!ally) return { ok: false, msg: '동맹한 부족이 있어야 가르쳐 준다' };
    if (O.learned) return { ok: false, msg: '이미 배웠다' };
    if (G.gold < 200) return { ok: false, msg: '값 200금화가 모자란다' };
    gold(-200);
    O.learned = 1;
    var maxHpDown = 5;
    G.flags.orcshaman = 1;
    G.orc.touched = 1;
    return { ok: true, msg: '오크 주술의 첫 걸음을 배웠다 · 값으로 기력이 조금 줄었다', hpDown: maxHpDown };
  };
  window.orcCursePlayer = function (clanId) {
    G.orc = orcInit();
    var d = 2 + rnd(4);
    G.orc.curse = { name: '부족의 액', days: d, atk: -3 };
    return { ok: true, msg: '주술사가 나를 가리켰다 · ' + d + '일 동안 힘이 빠진다' };
  };
  window.orcCureCurse = function () {
    if (!G.orc || !G.orc.curse) return { ok: false, msg: '액이 없다' };
    if (!hasItem('herb', 2)) return { ok: false, msg: '약초 2가 필요하다' };
    takeItem('herb', 2);
    if (chance(.7)) { G.orc.curse = null; return { ok: true, msg: '주술의 액을 풀었다' }; }
    return { ok: false, msg: '풀지 못했다 · 액이 남았다' };
  };
  window.orcFacts = function () {
    return { clans: CLANS.length, classes: CLASSES.length, named: NAMED.length, spells: SPELLS.length, monsterOrcs: Object.keys(MON).filter(function (k) { return MON[k].family === '오크'; }).length };
  };
  ACT.orcMeet = function (clanId) {
    var r = orcFind(clanId);
    if (!r.ok) { toast(r.msg); return; }
    modal('<h3>' + r.clan.name + '</h3><p class="lead">토템 ' + r.clan.totem + ' · ' + r.clan.war + ' · ' + r.clan.attitude + '<br>' + r.clan.desc + '</p>' +
      r.people.map(function (p) { return '<div class="card"><h3>' + p.name + ' · ' + (orcClass(p.cls) ? orcClass(p.cls).name : '') + '</h3><p class="small">' + p.story + '</p></div>'; }).join('') +
      '<div class="grid2 mt10"><button class="btn" onclick="closeModal();A(\'orcBattle\',\'' + clanId + '\')">싸운다</button><button class="btn" onclick="closeModal();var r=orcTrade(\'' + clanId + '\');toast(r.msg);render()">교역한다</button></div>' +
      '<div class="grid2 mt6"><button class="btn" onclick="closeModal();var r=orcGift(\'' + clanId + '\',20);toast(r.msg);render()">예물 20</button><button class="btn gold" onclick="closeModal();var r=orcAlly(\'' + clanId + '\');toast(r.msg);render()">동맹을 청한다</button></div>' +
      '<button class="btn ghost wide mt10" onclick="closeModal()">물러난다</button>');
  };
  ACT.orcBattle = function (clanId) {
    var c = orcClan(clanId);
    var cls = c.war.indexOf('주술') >= 0 ? 'shaman' : c.war.indexOf('활') >= 0 ? 'hunter' : c.war.indexOf('돌격') >= 0 ? 'berserk' : 'warrior';
    startBattle('orc_' + cls, { back: 'region' });
  };
})();
