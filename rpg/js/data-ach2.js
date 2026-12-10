/* ── 업적 300+ · 훈장 · 칭호 60+ · 상장첩 ───────────────── */
(function () {
  var A = ACHS;
  function ac(id, name, desc, cond, medal) { A.push({ id: id, name: name, desc: desc, cond: cond, medal: medal || '동', reward: {} }); }

  /* 전투 */
  [1, 5, 10, 25, 50, 100, 200, 300].forEach(function (n, i) {
    ac('w' + n, '싸움 ' + n + '번', '전투에서 ' + n + '번 이겼다.', { stat: 'wins', n: n }, i >= 4 ? '금' : i >= 2 ? '은' : '동');
  });
  Object.keys(MON).forEach(function (id, i) {
    var m = MON[id];
    ac('k_' + id, m.name + ' 사냥꾼', m.name + '을(를) 10번 쓰러뜨렸다.', { kill: id, n: 10 }, m.rank === '우두머리' ? '명예' : m.rank === '중간 우두머리' ? '금' : '동');
  });
  /* 사냥·채집 */
  [1, 10, 30, 60, 100, 200].forEach(function (n, i) { ac('h' + n, '사냥 ' + n + '번', '짐승을 ' + n + '번 사냥했다.', { stat: 'hunts', n: n }, i >= 4 ? '금' : i >= 2 ? '은' : '동'); });
  [1, 10, 30, 60, 100, 200, 400].forEach(function (n, i) { ac('g' + n, '채집 ' + n + '번', '채집을 ' + n + '번 했다.', { stat: 'gathered', n: n }, i >= 4 ? '금' : i >= 2 ? '은' : '동'); });
  ['herb', 'ore', 'wood', 'silver', 'moonflower', 'iceflower', 'ashdust', 'boneash', 'stariron', 'rune', 'jade'].forEach(function (id) {
    if (!ITEMS[id]) return;
    ac('m_' + id, ITEMS[id].name + ' 수집가', ITEMS[id].name + '을(를) 20개 모았다.', { gather: id, n: 20 }, '은');
  });
  [1, 10, 30].forEach(function (n) { ac('c' + n, '제작 ' + n + '번', '만들기를 ' + n + '번 했다.', { stat: 'crafted', n: n }, n >= 30 ? '금' : n >= 10 ? '은' : '동'); });
  [1, 10, 30].forEach(function (n) { ac('ck' + n, '요리 ' + n + '번', '요리를 ' + n + '번 했다.', { stat: 'cooked', n: n }, n >= 30 ? '금' : n >= 10 ? '은' : '동'); });
  [1, 10, 30, 60].forEach(function (n) { ac('f' + n, '낚시 ' + n + '번', '물고기를 ' + n + '마리 낚았다.', { stat: 'fished', n: n }, n >= 60 ? '금' : n >= 10 ? '은' : '동'); });
  Object.keys(FISH).forEach(function (id) { ac('fs_' + id, FISH[id].name, FISH[id].name + '을(를) 낚았다.', { fish: id, n: 1 }, FISH[id].rarity === '희귀' ? '금' : '은'); });
  /* 동물·노예 */
  [1, 3, 6].forEach(function (n) { ac('t' + n, '길든 동물 ' + n, '동물을 ' + n + '마리 길들였다.', { stat: 'tamed', n: n }, n >= 6 ? '금' : n >= 3 ? '은' : '동'); });
  Object.keys(BEASTSP).forEach(function (id) { ac('bs_' + id, BEASTSP[id].name + '의 벗', BEASTSP[id].name + '을(를) 길들였다.', { beast: id, n: 1 }, '은'); });
  [1, 3, 6].forEach(function (n) { ac('s' + n, '노예 ' + n, '몬스터 ' + n + '마리를 노예로 삼았다.', { stat: 'slaves', n: n }, n >= 6 ? '금' : n >= 3 ? '은' : '동'); });
  [1, 3, 6].forEach(function (n) { ac('su' + n, '노예 강화 ' + n, '노예를 ' + n + '번 강화했다.', { stat: 'slaveUp', n: n }, '은'); });
  ac('evo1', '각성', '동물 한 마리를 각성시켰다.', { stat: 'evolved', n: 1 }, '금');
  /* 도시·내정 */
  [1, 5, 15, 30, 50].forEach(function (n) { ac('b' + n, '건설 ' + n + '번', '건물을 ' + n + '번 지었다.', { stat: 'builds', n: n }, n >= 30 ? '금' : n >= 5 ? '은' : '동'); });
  [1, 3, 6].forEach(function (n) { ac('cv' + n, '점령 ' + n + '곳', '도시 ' + n + '곳을 점령했다.', { stat: 'conquests', n: n }, n >= 6 ? '명예' : n >= 3 ? '금' : '은'); });
  ['wall', 'market', 'farm', 'mine', 'pasture', 'barracks', 'temple', 'forge', 'inn', 'house', 'kennel', 'arena'].forEach(function (id) {
    var b = byId(BUILDINGS, id); if (!b) return;
    ac('bd_' + id, b.name + ' 주인', b.name + '을(를) 3단계까지 올렸다.', { building: id, n: 3 }, '은');
  });
  [50, 100, 200].forEach(function (n) { ac('pop' + n, '인구 ' + n, '영지 인구가 ' + n + '명이 되었다.', { stat: 'popNow', n: n }, n >= 200 ? '금' : '은'); });
  [70, 90].forEach(function (n) { ac('mood' + n, '민심 ' + n, '민심이 ' + n + '이 되었다.', { stat: 'moodNow', n: n }, n >= 90 ? '금' : '은'); });
  /* 전쟁·계략 */
  [1, 3, 6].forEach(function (n) { ac('sg' + n, '공성 ' + n + '번', '성을 ' + n + '번 함락했다.', { stat: 'sieges', n: n }, n >= 6 ? '명예' : n >= 3 ? '금' : '은'); });
  [1, 3, 6].forEach(function (n) { ac('dl' + n, '일대일 ' + n + '번', '장수와 ' + n + '번 맞붙어 이겼다.', { stat: 'duels', n: n }, n >= 6 ? '금' : '은'); });
  [1, 3, 6].forEach(function (n) { ac('pl' + n, '계략 ' + n + '번', '계략을 ' + n + '번 성공시켰다.', { stat: 'stratagems', n: n }, n >= 6 ? '금' : '은'); });
  [1, 3, 6].forEach(function (n) { ac('dp' + n, '외교 ' + n + '번', '외교를 ' + n + '번 성사시켰다.', { stat: 'diplomacy', n: n }, n >= 6 ? '금' : '은'); });
  /* 항해 */
  [1, 5, 15, 30].forEach(function (n) { ac('vy' + n, '항해 ' + n + '번', '바다로 ' + n + '번 나갔다.', { stat: 'voyages', n: n }, n >= 30 ? '금' : n >= 5 ? '은' : '동'); });
  [1, 3, 10].forEach(function (n) { ac('nv' + n, '해전 ' + n + '번', '해전에서 ' + n + '번 이겼다.', { stat: 'navalWins', n: n }, n >= 10 ? '금' : '은'); });
  [1, 5, 10].forEach(function (n) { ac('shp' + n, '배 ' + n + '척', '배를 ' + n + '척 가졌다.', { stat: 'shipsOwned', n: n }, n >= 10 ? '금' : '은'); });
  ac('shipbuild', '조선공', '배를 처음 지었다.', { stat: 'shipsBuilt', n: 1 }, '은');
  ac('shipcap', '나포', '배를 처음 나포했다.', { stat: 'shipsCaptured', n: 1 }, '은');
  /* 무리 */
  [1, 4, 8, 12].forEach(function (n) { ac('hr' + n, '무리 ' + n + '명', '무리에 ' + n + '명을 들였다.', { stat: 'hired', n: n }, n >= 12 ? '금' : '은'); });
  [1, 5, 15, 30].forEach(function (n) { ac('ct' + n, '계약 ' + n + '건', '계약을 ' + n + '건 마쳤다.', { stat: 'contracts', n: n }, n >= 30 ? '금' : '은'); });
  /* 후궁·가문 */
  [1, 2, 4].forEach(function (n) { ac('cons' + n, '후궁 ' + n + '명', '후궁을 ' + n + '명 맞이했다.', { stat: 'consorts', n: n }, n >= 4 ? '명예' : '은'); });
  [1, 2, 4].forEach(function (n) { ac('ch' + n, '자녀 ' + n + '명', '자녀를 ' + n + '명 두었다.', { stat: 'children', n: n }, n >= 4 ? '금' : '은'); });
  ac('wed', '혼례', '혼례를 올렸다.', { stat: 'weddings', n: 1 }, '금');
  ac('heir', '후계 지명', '후계를 지명했다.', { stat: 'heirNamed', n: 1 }, '명예');
  /* 연애 */
  [1, 3, 6].forEach(function (n) { ac('lv' + n, '인연 ' + n, '호감도 60 이상인 사람이 ' + n + '명이다.', { stat: 'loveDeep', n: n }, n >= 6 ? '금' : '은'); });
  [1, 3, 6].forEach(function (n) { ac('cf' + n, '고백 ' + n, '고백해 연인이 ' + n + '명이다.', { stat: 'lovers', n: n }, n >= 6 ? '금' : '은'); });
  ac('lvEnd', '한 사람과의 끝', '인연 결말을 보았다.', { flag: 'loveEndAny', n: 1 }, '금');
  /* 탐험·유물·도감 */
  [3, 6, 10, 16].forEach(function (n) { ac('rg' + n, '지역 ' + n + '곳', '지역 ' + n + '곳을 열었다.', { stat: 'regionsNow', n: n }, '은'); });
  [1, 5, 10, 20, 40].forEach(function (n) { ac('rl' + n, '유물 ' + n + '개', '유물을 ' + n + '개 찾았다.', { stat: 'relicNow', n: n }, n >= 20 ? '금' : '은'); });
  [10, 30, 50, 60].forEach(function (n) { ac('cx' + n, '몬스터 도감 ' + n, '몬스터 도감을 ' + n + '종 채웠다.', { stat: 'codexMon', n: n }, n >= 60 ? '금' : '은'); });
  [10, 25, 40].forEach(function (n) { ac('cfish' + n, '물고기 도감 ' + n, '물고기 도감을 ' + n + '종 채웠다.', { stat: 'codexFish', n: n }, '은'); });
  [1, 10, 20, 30, 50, 100].forEach(function (n, i) { ac('tw' + n, '탑 ' + n + '층', '시련의 탑 ' + n + '층에 올랐다.', { stat: 'tower', n: n }, i >= 4 ? '금' : i >= 2 ? '은' : '동'); });
  [10, 30, 100, 300].forEach(function (n) { ac('cvd' + n, '던전 ' + n, '던전을 ' + n + '번 들어갔다.', { stat: 'dungeons', n: n }, n >= 300 ? '명예' : '은'); });
  /* 의뢰·평판·직업·진급 */
  [1, 10, 30, 60].forEach(function (n) { ac('q' + n, '의뢰 ' + n + '건', '의뢰를 ' + n + '건 마쳤다.', { stat: 'quests', n: n }, n >= 60 ? '금' : '은'); });
  [300, 600, 900, 1200].forEach(function (n) { ac('mer' + n, '전공 ' + n, '전공을 ' + n + ' 쌓았다.', { stat: 'merit', n: n }, n >= 1200 ? '명예' : '은'); });
  Object.keys(RANKS).forEach(function (k, i) { ac('rank' + i, RANKS[i].n, RANKS[i].n + '이 되었다.', { rank: i, n: 1 }, i >= 4 ? '금' : '은'); });
  ['lord', 'wander', 'soldier'].forEach(function (p) { ac('path_' + p, PATHS[p].name, PATHS[p].name + '으로 살아간다.', { path: p, n: 1 }, '동'); });
  ac('ng2', '두 번째 이야기', '두 번째 회차를 시작했다.', { stat: 'ng', n: 2 }, '금');
  ac('end1', '이야기의 끝', '한 가지 결말을 보았다.', { ending: 1, n: 1 }, '은');
  [2, 4, 6].forEach(function (n) { ac('ends' + n, '결말 ' + n + '종', '결말을 ' + n + '가지 보았다.', { stat: 'endingsSeen', n: n }, '명예'); });
  /* 직업 숙련 */
  [1, 5, 15, 30].forEach(function (n) { ac('jb' + n, '직업 ' + n + '종', '직업 ' + n + '종을 익혔다.', { stat: 'jobsTried', n: n }, n >= 30 ? '금' : '은'); });
  ac('jm1', '달인의 길', '직업 하나가 달인 단계에 올랐다.', { stat: 'jobMaster', n: 1 }, '금');
  /* 시설·흥정 */
  [1, 10, 30].forEach(function (n) { ac('hag' + n, '흥정 ' + n + '번', '값을 ' + n + '번 깎았다.', { stat: 'haggles', n: n }, '은'); });
  /* 칭호 획득 자체 */
  ac('title1', '이름을 얻다', '첫 칭호를 얻었다.', { stat: 'titlesNow', n: 1 }, '은');
  [5, 15, 30].forEach(function (n) { ac('titleN' + n, '칭호 ' + n + '개', '칭호를 ' + n + '개 모았다.', { stat: 'titlesNow', n: n }, '금'); });

  /* 훈장 */
  window.MEDALS = [
    { id: 'bronze', name: '동훈장', need: 0, desc: '가장 낮은 훈장. 그래도 기록이다.' },
    { id: 'silver', name: '은훈장', need: 20, desc: '스무 가지 업적을 세운 자에게 준다.' },
    { id: 'gold', name: '금훈장', need: 50, desc: '쉰 가지 업적. 이름이 돌기 시작한다.' },
    { id: 'honor', name: '명예훈장', need: 100, desc: '백 가지 업적. 이야기에 이름이 남는다.' }
  ];
  function medalOf(n) { var m = 'bronze'; MEDALS.forEach(function (x) { if (n >= x.need) m = x.id; }); return m; }

  /* 칭호 60+ */
  var T = [];
  function ti(id, name, need, desc, eff, line) { T.push({ id: id, name: name, need: need, desc: desc, eff: eff || {}, line: line || '' }); }
  ti('t_novice', '들어온 자', function () { return G.level >= 3; }, '3단계에 올랐다.', { rep: 0 }, '…낯선 검 하나가 마을에 들어왔다.');
  ti('t_sword', '검을 쥔 자', function () { return (G.stats.wins || 0) >= 10; }, '전투에서 10번 이겼다.', { rep: 1, shop: 1 }, '…요즘 길에서 그 검 이야기가 돈다.');
  ti('t_hunter', '사냥의 손', function () { return (G.stats.hunts || 0) >= 20; }, '사냥을 20번 했다.', { rep: 1 }, '…숲의 짐승들이 이 냄새를 기억한다.');
  ti('t_gather', '풀을 아는 자', function () { return (G.stats.gathered || 0) >= 40; }, '채집을 40번 했다.', { shop: 2 }, '…이 사람이 만진 풀은 약이 된다더라.');
  ti('t_smith', '불의 손', function () { return (G.stats.crafted || 0) >= 20; }, '제작을 20번 했다.', { shop: 2 }, '…쇠를 다루는 소리가 멀리까지 들린다.');
  ti('t_cook', '부엌의 이름', function () { return (G.stats.cooked || 0) >= 20; }, '요리를 20번 했다.', { rep: 1 }, '…그 집 밥 냄새를 기억하는 사람이 많다.');
  ti('t_fish', '물가의 벗', function () { return (G.stats.fished || 0) >= 30; }, '물고기를 30마리 낚았다.', { rep: 1 }, '…낚싯대가 물을 알고 있다.');
  ti('t_tamer', '짐승의 벗', function () { return (G.stats.tamed || 0) >= 3; }, '동물을 3마리 길들였다.', { rep: 2 }, '…짐승이 먼저 다가가는 사람이다.');
  ti('t_slave', '굴복시킨 자', function () { return (G.stats.slaves || 0) >= 3; }, '노예를 3마리 만들었다.', { rep: -1, atkTitle: 2 }, '…그 앞에서는 몬스터도 고개를 숙인다.');
  ti('t_lord', '영지의 주인', function () { return G.city.founded; }, '영지를 세웠다.', { rep: 3, shop: 3 }, '…잿불 골짜기의 이름이 지도에 올랐다.');
  ti('t_builder', '성을 쌓는 자', function () { return (G.stats.builds || 0) >= 10; }, '건물을 10번 지었다.', { rep: 2 }, '…성벽이 하루가 다르게 높아진다.');
  ti('t_conq', '성문을 연 자', function () { return (G.stats.conquests || 0) >= 1; }, '도시를 점령했다.', { rep: 3, atkTitle: 1 }, '…성을 넘은 자의 이름은 오래 돈다.');
  ti('t_king3', '세 성의 주인', function () { return (G.stats.conquests || 0) >= 3; }, '도시 3곳을 점령했다.', { rep: 5, shop: 5 }, '…세 성이 같은 깃발을 걸었다.');
  ti('t_merit', '전공을 세운 자', function () { return (G.merit || 0) >= 100; }, '전공 100을 쌓았다.', { rep: 2 }, '…군영에서 그 이름이 오른다.');
  ti('t_rank', '계급장', function () { return (G.rank || 0) >= 1; }, '십장이 되었다.', { rep: 1 }, '…계급장이 하나 늘었다.');
  ti('t_gen', '장수의 자리', function () { return (G.rank || 0) >= 4; }, '부장이 되었다.', { rep: 4, atkTitle: 1 }, '…부대가 그를 따른다.');
  ti('t_taesu', '한 땅의 태수', function () { return G.flags.taesu; }, '태수 자리를 받았다.', { rep: 4, shop: 2 }, '…맡겨진 땅의 이름이 그를 부른다.');
  ti('t_wander', '떠도는 검', function () { return (G.rep.마을 || 0) >= 20; }, '마을 평판 20을 쌓았다.', { rep: 2 }, '…길 위의 검은 이름을 남기지 않아도 기억된다.');
  ti('t_relic', '유물을 찾는 자', function () { return Object.keys(G.relics || {}).length >= 5; }, '유물을 5개 찾았다.', { shop: 2 }, '…옛것이 그를 알아본다.');
  ti('t_tower', '탑을 오르는 자', function () { return (G.tower || 0) >= 10; }, '탑 10층에 올랐다.', { rep: 2 }, '…탑의 기록에 이름이 새겨졌다.');
  ti('t_love', '한 사람의 사람', function () { return Object.keys(G.love || {}).some(function (k) { return (G.love[k] || {}).confessed; }); }, '연인이 되었다.', { rep: 1 }, '…그의 곁에는 늘 한 사람이 있다.');
  ti('t_captain', '배의 주인', function () { return (G.stats.shipsOwned || 0) >= 1; }, '배를 가졌다.', { rep: 1 }, '…뱃머리가 그의 이름을 안다.');
  ti('t_admiral', '바다의 이름', function () { return (G.stats.navalWins || 0) >= 5; }, '해전에서 5번 이겼다.', { rep: 4 }, '…바다에서 그 이름이 바람처럼 돈다.');
  ti('t_pirate', '해적의 길', function () { return (G.sea && G.sea.rank >= 3); }, '해적 단계가 올랐다.', { rep: -2, shop: 2 }, '…해적들이 그를 형님이라 부른다.');
  ti('t_merchant', '값을 아는 자', function () { return (G.stats.haggles || 0) >= 10; }, '흥정을 10번 했다.', { shop: 4 }, '…그와 값을 다투면 진다.');
  ti('t_band', '무리의 기둥', function () { return (G.band && G.band.members.length) >= 4; }, '무리에 4명을 들였다.', { rep: 1 }, '…무리가 그를 믿고 따른다.');
  ti('t_contract', '계약을 지키는 자', function () { return (G.stats.contracts || 0) >= 10; }, '계약을 10건 마쳤다.', { rep: 3, shop: 2 }, '…계약서에 그 이름이 있으면 안심한다.');
  ti('t_general2', '천부장의 깃', function () { return (G.rank || 0) >= 3; }, '천부장이 되었다.', { rep: 3 }, '…천 명이 같은 깃을 본다.');
  ti('t_saint', '빛의 벗', function () { return jobHas('성광'); }, '성기사의 길을 걸었다.', { rep: 3 }, '…빛이 그를 감싼다.');
  ti('t_shadow', '그림자', function () { return jobHas('암살'); }, '암살자의 길을 걸었다.', { rep: -2 }, '…그가 지나간 자리에는 소리만 남는다.');
  ti('t_sailor', '돛을 아는 자', function () { return jobHas('항해'); }, '항해의 길을 걸었다.', { rep: 1 }, '…바람이 그의 편이다.');
  ti('t_arch', '성을 설계하는 자', function () { return jobHas('건축'); }, '건축가의 길을 걸었다.', { rep: 2 }, '…그가 그린 성이 서 있다.');
  ti('t_judge', '저울의 사람', function () { return jobHas('판결'); }, '판관의 길을 걸었다.', { rep: 3 }, '…그의 판결은 뒤집히지 않는다.');
  ti('t_scribe', '기록하는 자', function () { return jobHas('기록'); }, '서기관의 길을 걸었다.', { rep: 1 }, '…그의 장부에는 거짓이 없다.');
  ti('t_beast', '무리의 주인', function () { return jobHas('사육'); }, '사육사의 길을 걸었다.', { rep: 2 }, '…짐승이 그의 발소리를 안다.');
  ti('t_bard', '이야기의 왕', function () { return jobHas('평판'); }, '음유시인의 길을 걸었다.', { rep: 4 }, '…그의 이야기는 노래가 된다.');
  ti('t_glad', '관중의 왕', function () { return (G.stats.duels || 0) >= 3; }, '일대일에서 3번 이겼다.', { rep: 3 }, '…모래밭이 그의 이름을 외친다.');
  ti('t_strat', '계략의 사람', function () { return (G.stats.stratagems || 0) >= 3; }, '계략을 3번 성공시켰다.', { rep: 2 }, '…그의 머리에는 늘 두 개의 길이 있다.');
  ti('t_diplo', '사신의 벗', function () { return (G.stats.diplomacy || 0) >= 3; }, '외교를 3번 성사시켰다.', { rep: 3, shop: 2 }, '…그가 가면 문이 열린다.');
  ti('t_consort', '가문을 세운 자', function () { return (G.stats.consorts || 0) >= 1; }, '후궁을 맞이했다.', { rep: 2 }, '…그의 집에 불이 밝다.');
  ti('t_father', '아비의 이름', function () { return (G.stats.children || 0) >= 1; }, '자녀를 두었다.', { rep: 2 }, '…아이의 웃음소리가 성에 돈다.');
  ti('t_heir', '뒤를 잇는 자', function () { return G.flags.heirNamed; }, '후계를 지명했다.', { rep: 3 }, '…다음 이름이 정해졌다.');
  ti('t_lvl10', '10단계의 사람', function () { return G.level >= 10; }, '10단계가 되었다.', { rep: 1 }, '');
  ti('t_lvl20', '20단계의 사람', function () { return G.level >= 20; }, '20단계가 되었다.', { rep: 2 }, '');
  ti('t_lvl30', '30단계의 사람', function () { return G.level >= 30; }, '30단계가 되었다.', { rep: 3 }, '');
  ti('t_lvl40', '40단계의 사람', function () { return G.level >= 40; }, '40단계가 되었다.', { rep: 4 }, '');
  ti('t_lvl50', '50단계의 사람', function () { return G.level >= 50; }, '50단계가 되었다.', { rep: 5 }, '');
  ti('t_kind', '풀어 준 자', function () { return (G.stats.freed || 0) >= 1; }, '포로를 풀어 주었다.', { rep: 3 }, '…은혜를 갚으려는 사람이 있다.');
  ti('t_trust', '신뢰를 얻은 자', function () { return (G.stats.trusted || 0) >= 1; }, '포로의 신뢰를 얻었다.', { rep: 2 }, '…한때 포로였던 사람이 그를 부른다.');
  ti('t_endA', '불꽃을 잇는 자', function () { return G.flags.ending_A; }, '불을 이었다.', { rep: 6 }, '');
  ti('t_endB', '재로 돌린 자', function () { return G.flags.ending_B; }, '불을 껐다.', { rep: 5 }, '');
  ti('t_endC', '불씨를 나눈 자', function () { return G.flags.ending_C; }, '불을 나누었다.', { rep: 7 }, '');
  ti('t_endW', '길 위의 전설', function () { return G.flags.ending_W; }, '떠도는 검의 끝을 보았다.', { rep: 5 }, '');
  ti('t_endS', '부대의 이름', function () { return G.flags.ending_S; }, '계급의 끝을 보았다.', { rep: 5 }, '');
  ti('t_endT', '백성이 부른 이름', function () { return G.flags.ending_T; }, '다스림의 끝을 보았다.', { rep: 6 }, '');
  ti('t_endL', '한 사람과의 새벽', function () { return G.flags.loveEndAny; }, '사랑의 끝을 보았다.', { rep: 4 }, '');
  ti('t_endN', '자유를 준 자', function () { return G.flags.ending_N; }, '포로와의 인연을 끝까지 갔다.', { rep: 6 }, '');
  ti('t_endP', '바다의 끝', function () { return G.flags.ending_P; }, '바다의 끝을 보았다.', { rep: 5 }, '');
  ti('t_ng', '두 번째 삶', function () { return (G.ng || 1) >= 2; }, '두 번째 회차를 시작했다.', { rep: 3 }, '');
  ti('t_allround', '팔방미인', function () { return jobMasterCount() >= 3; }, '직업 세 가지가 달인 단계다.', { rep: 4, shop: 4 }, '');
  ti('t_rich', '금화의 주인', function () { return G.gold >= 5000; }, '금화 5,000을 모았다.', { shop: 5 }, '');
  ti('t_codex', '도감의 주인', function () { return Object.keys(G.codex.mon).length >= 40; }, '몬스터 도감 40종을 채웠다.', { rep: 2 }, '');
  ti('t_explorer', '길을 아는 자', function () { return Object.keys(REG).filter(function (r) { return G.flags['rg_' + r]; }).length >= 12; }, '지역 12곳을 열었다.', { rep: 2 }, '');
  ti('t_holder', '성을 지키는 자', function () { return G.city.founded && G.city.buildings.wall >= 3; }, '성벽을 3단계까지 올렸다.', { rep: 3 }, '');
  ti('t_peace', '다스리는 자', function () { return G.city.founded && G.city.mood >= 85; }, '민심 85를 얻었다.', { rep: 4 }, '');
  window.TITLES = T;
  window.TITLE_MAP = {}; T.forEach(function (x) { TITLE_MAP[x.id] = x; });
  window.medalOf = medalOf;
  window.jobMasterCount = function () {
    var n = 0; if (!G.job) return 0;
    [G.job.main, G.job.side].forEach(function (j) { if (j && jobRankIdx(j) >= 3) n++; });
    return n;
  };
  /* 칭호 획득 검사 */
  window.checkTitles = function () {
    if (!G.titles) G.titles = {};
    var got = 0;
    T.forEach(function (t) {
      if (G.titles[t.id]) return;
      var ok = false; try { ok = !!t.need(); } catch (e) { ok = false; }
      if (ok) { G.titles[t.id] = 1; got++; }
    });
    if (got) { toast('새 칭호를 얻었다 · 칭호 ' + Object.keys(G.titles).length + '개'); }
    return got;
  };
  window.titleName = function () { return G.title && TITLE_MAP[G.title] ? TITLE_MAP[G.title].name : ''; };
  window.titleEff = function (k) { var t = G.title && TITLE_MAP[G.title]; return t ? (t.eff[k] || 0) : 0; };

  /* 업적 조건 */
  window.achCondMet = function (a) {
    var c = a.cond || {}, n = c.n || 1;
    try {
      if (c.stat) {
        var v = 0;
        if (c.stat === 'popNow') v = G.city ? G.city.pop : 0;
        else if (c.stat === 'moodNow') v = G.city ? G.city.mood : 0;
        else if (c.stat === 'relicNow') v = Object.keys(G.relics || {}).length;
        else if (c.stat === 'regionsNow') v = Object.keys(REG).filter(function (r) { return G.flags['rg_' + r]; }).length;
        else if (c.stat === 'codexMon') v = Object.keys(G.codex.mon || {}).length;
        else if (c.stat === 'codexFish') v = Object.keys(G.codex.fish || {}).length;
        else if (c.stat === 'loveDeep') v = Object.keys(G.love || {}).filter(function (k) { return (G.love[k] || {}).a >= 60; }).length;
        else if (c.stat === 'lovers') v = Object.keys(G.love || {}).filter(function (k) { return (G.love[k] || {}).confessed; }).length;
        else if (c.stat === 'jobsTried') v = G.job ? Object.keys(G.job.xp || {}).length : 0;
        else if (c.stat === 'jobMaster') v = jobMasterCount();
        else if (c.stat === 'titlesNow') v = Object.keys(G.titles || {}).length;
        else if (c.stat === 'endingsSeen') v = Object.keys(G.ach || {}).filter(function (k) { return k.indexOf('end') === 0; }).length;
        else if (c.stat === 'merit') v = G.merit || 0;
        else if (c.stat === 'tower') v = G.tower || 0;
        else if (c.stat === 'shipsOwned') v = (G.sea && G.sea.ships) ? G.sea.ships.length : 0;
        else if (c.stat === 'ng') v = G.ng || 1;
        else v = G.stats[c.stat] || 0;
        return v >= n;
      }
      if (c.kill) return (G.kills[c.kill] || 0) >= n;
      if (c.gather) return (G.gathers[c.gather] || 0) >= n;
      if (c.fish) return !!(G.codex.fish && G.codex.fish[c.fish]);
      if (c.beast) return hasBeastKind(c.beast);
      if (c.building) return (G.city.buildings[c.building] || 0) >= n;
      if (c.rank) return (G.rank || 0) >= c.rank;
      if (c.path) return !!G.flags[c.path + 'path'];
      if (c.ending) return !!G.ending;
      if (c.flag) return !!G.flags[c.flag];
    } catch (e) { return false; }
    return false;
  };
  /* 업적 검사·알림: 상장 모양 카드 */
  var ACH_TIMER = 0;
  window.achCheck = function () {
    if (!G) return;
    var got = null;
    for (var i = 0; i < A.length; i++) {
      var a = A[i];
      if (G.ach[a.id]) continue;
      if (achCondMet(a)) { got = a; break; }
    }
    if (!got) return;
    G.ach[got.id] = { day: G.day, at: Date.now() };
    if (got.reward) { if (got.reward.gold) gold(got.reward.gold); if (got.reward.exp) gainExp(got.reward.exp); }
    showCertificate(got.id);
    setTimeout(function () { achCheck(); }, 350);
  };
  window.showCertificate = function (id) {
    var a = byId(A, id); if (!a) return;
    var m = document.getElementById('modal'); if (!m) return;
    var n = Object.keys(G.ach).length;
    m.innerHTML = '<div class="sheet certsheet"><div class="cert"><div class="cert-top">상 장</div>' +
      '<div class="cert-name">' + a.name + '</div>' +
      '<div class="cert-desc">' + a.desc + '</div>' +
      '<div class="cert-row"><span>' + esc(G.name) + '</span><span>' + G.day + '일째 · ' + G.season + '</span></div>' +
      '<div class="cert-medal">' + (MEDALS.filter(function (x) { return x.id === medalOf(n); })[0] || MEDALS[0]).name + '</div>' +
      '<div class="cert-sign">잿불의 서 · 기록의 방</div></div>' +
      '<div class="grid2 mt10"><button class="btn gold" onclick="downloadCert(\'' + id + '\')">그림으로 내려받기</button><button class="btn" onclick="closeModal();go(\'certs\')">상장첩 보기</button></div>' +
      '<button class="btn ghost wide mt10" onclick="closeModal()">닫는다</button></div>';
    m.classList.add('on'); m.scrollTop = 0;
    beep(880, .12); if (G.settings.vib && navigator.vibrate) try { navigator.vibrate(30); } catch (e) {}
  };
  /* 상장 그림 파일: 캔버스로 그려 내려받기 */
  window.downloadCert = function (id) {
    var a = byId(A, id); if (!a) return;
    try {
      var cv = document.createElement('canvas'); cv.width = 900; cv.height = 640;
      var x = cv.getContext('2d');
      x.fillStyle = '#f6ead2'; x.fillRect(0, 0, 900, 640);
      x.strokeStyle = '#8a5a2b'; x.lineWidth = 10; x.strokeRect(24, 24, 852, 592);
      x.lineWidth = 2; x.strokeRect(44, 44, 812, 552);
      x.fillStyle = '#5b3a1c'; x.textAlign = 'center';
      x.font = 'bold 64px "Batang", serif'; x.fillText('상 장', 450, 130);
      x.font = 'bold 46px "Batang", serif'; x.fillText(a.name, 450, 230);
      x.font = '28px "Batang", serif'; x.fillText(a.desc, 450, 300);
      x.font = '26px "Batang", serif'; x.fillText(esc(G.name) + ' · ' + G.day + '일째 · ' + G.season, 450, 380);
      x.font = '30px "Batang", serif'; x.fillText((MEDALS.filter(function (m2) { return m2.id === medalOf(Object.keys(G.ach).length); })[0] || MEDALS[0]).name, 450, 470);
      x.font = '22px "Batang", serif'; x.fillText('잿불의 서 · 기록의 방', 450, 560);
      var url = cv.toDataURL('image/png');
      var link = document.createElement('a'); link.href = url; link.download = '상장-' + a.name + '.png';
      document.body.appendChild(link); link.click(); document.body.removeChild(link);
      toast('상장 그림을 내려받았다');
    } catch (e) { toast('그림으로 만들지 못했다 · 화면에서 크게 보세요'); }
  };
})();
