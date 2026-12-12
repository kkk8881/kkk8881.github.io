/* ── 열 갈래의 종족 · 지도에 없는 두 거점 ─────────────────────
   새로 시작할 때 고르는 큰 갈래(인간·엘프·드워프·수인족·용인족·
   어인족·자동인형·마인족·몬스터·짐승)를 한곳에 모은다. 갈래마다
   고유 특성·시작 이야기·거점이 있고, 자동인형과 마인족에게는
   지도에 없는 제 거점(잊힌 공방 · 봉인된 탑)을 세워 준다. */
(function () {
  'use strict';

  /* ── 새 종족 둘 ─────────────────────────────── */
  var R = window.RACES;
  function rc(id, name, home, look, age, good, bad, skills, gear, greet, view) {
    var o = { id: id, name: name, home: home, look: look, age: age, good: good, bad: bad, skills: skills, gear: gear, greet: greet, view: view };
    if (R && !R.some(function (x) { return x.id === id; })) R.push(o);
    return o;
  }
  rc('automaton', '자동인형', '지하 공방', '쇠와 톱니로 된 몸, 유리 눈', '태엽이 도는 만큼', '버티기와 기계 다루기', '물과 녹에 약하다',
    ['태엽 되감기', '쇠 몸', '기계 고치기'], '녹슨 쇠 주먹', '태엽이 감겼다', '살아 있는 것을 신기해한다');
  rc('demonkin', '마인족', '봉인된 탑', '뿔과 검붉은 피부, 긴 그림자', '삼백 년', '어둠과 저주 다루기', '햇빛 아래에서 힘이 준다',
    ['어둠 손', '저주 듣기', '그림자 걷기'], '흑철 곡검', '어둠이 반갑다', '사람이 두려워하는 것을 안다');

  /* 종족 그림 */
  var _fig = window.raceFigUrl;
  var NEW_FIG = {
    automaton: 'img/art/race-automaton.png', demonkin: 'img/art/race-demonkin.png',
    beastwolf: 'img/art/race-beastwolf.png', beastfox: 'img/art/race-beastfox.png', beastbird: 'img/art/race-beastbird.png',
    beastcat: 'img/art/race-beastfox.png', beastbear: 'img/art/race-beastwolf.png', beakrabbit: 'img/art/race-beastfox.png',
    beastrabbit: 'img/art/race-beastfox.png', beastturtle: 'img/art/race-beastwolf.png', beastsnake: 'img/art/race-beastbird.png',
    dragonred: 'img/art/race-dragonkin.png', dragonblue: 'img/art/race-dragonkin.png', dragongreen: 'img/art/race-dragonkin.png',
    dragonwhite: 'img/art/race-dragonkin.png', dragonblack: 'img/art/race-dragonkin.png',
    merfolk: 'img/art/race-merfolk.png'
  };
  window.raceFigUrl = function (id) {
    if (NEW_FIG[id] && window.__figReady !== false) return NEW_FIG[id];
    return _fig ? _fig(id) : 'img/btl/hero.png';
  };
  var _big = window.raceBigUrl;
  window.raceBigUrl = function (id) {
    if (NEW_FIG[id]) return NEW_FIG[id];
    return _big ? _big(id) : 'img/map/char-hero.jpg';
  };

  /* ── 열 갈래 ────────────────────────────────── */
  var CAT = [
    {
      id: 'human', name: '인간', sub: '어디에나 사는 사람', art: 'img/btl/hero.png',
      desc: '짧은 목숨 대신 무엇이든 빨리 배운다. 직업 하나를 골라 그 길에서 3차까지 오른다.',
      good: '적응과 교섭', bad: '짧은 수명', races: ['human'], town: null
    },
    {
      id: 'elf', name: '엘프', sub: '숲과 달의 종족', art: 'img/iso/elf-m.png',
      desc: '오래 살아 서두르지 않는다. 숲지기·달빛 궁수·결계술사로 갈라져 숲의 수호자까지 오른다.',
      good: '활과 숲의 눈', bad: '쇠를 두려워한다', races: ['forestelf', 'moonelf', 'snowelf', 'darkelf', 'halfelf'], town: 'elfhame'
    },
    {
      id: 'dwarf', name: '드워프', sub: '산속의 쇠 종족', art: 'img/iso/dwarf-m.png',
      desc: '돌과 쇠를 다룬다. 대장장이·방패병·광맥 탐색꾼으로 갈라져 산의 왕까지 오른다.',
      good: '세공과 광산', bad: '물을 무서워한다', races: ['hilldwarf', 'deepdwarf', 'firedwarf'], town: 'dwarfhome'
    },
    {
      id: 'beastkin', name: '수인족', sub: '짐승의 피가 흐르는 사람', art: 'img/art/race-beastwolf.png',
      desc: '늑대·여우·매의 피를 이었다. 어린 수인에서 늑대 전사·여우 궁수·매 정찰병으로 갈라진다.',
      good: '후각과 빠른 발', bad: '혼자 오래 못 있다', races: ['beastwolf', 'beastfox', 'beastbird', 'beastcat', 'beastbear', 'beastrabbit'], town: 'orccamp'
    },
    {
      id: 'dragonkin', name: '용인족', sub: '비늘과 숨결의 종족', art: 'img/art/race-dragonkin.png',
      desc: '용의 피가 반쯤 남았다. 비늘 방패병·화염 술사로 갈라져 고룡 기사·적룡 대마법사가 된다.',
      good: '숨결과 비늘', bad: '오만하다', races: ['dragonred', 'dragonblue', 'dragongreen', 'dragonwhite', 'dragonblack'], town: 'plains'
    },
    {
      id: 'merfolk', name: '어인족', sub: '물속에서 온 종족', art: 'img/art/race-merfolk.png',
      desc: '물에서 나와 물가를 지킨다. 파도 창병·심해 주술사로 갈라져 산호 수호장·심해 군주가 된다.',
      good: '물과 노래', bad: '마른 곳에서 약하다', races: ['merfolk'], town: 'piratecove'
    },
    {
      id: 'automaton', name: '자동인형', sub: '태엽으로 움직이는 몸', art: 'img/art/race-automaton.png',
      desc: '누가 만들었는지 잊힌 몸. 태엽이 도는 동안은 배고프지도, 늙지도 않는다.',
      good: '버티기와 기계', bad: '물과 녹에 약하다', races: ['automaton'], town: 'gearhall'
    },
    {
      id: 'demonkin', name: '마인족', sub: '어둠의 피를 이은 종족', art: 'img/art/race-demonkin.png',
      desc: '옛 마왕의 피가 흐른다. 어둠이 편하고 빛이 아프다. 그 피를 어떻게 쓸지는 제 몫이다.',
      good: '어둠과 저주', bad: '햇빛에 약하다', races: ['demonkin'], town: 'blackspire'
    },
    {
      id: 'monster', name: '몬스터', sub: '기초 개체에서 시작한다', art: 'img/btl/goblin.png',
      desc: '고블린·오크·해골 병사·슬라임·어린 비룡 가운데 하나로 깨어난다. 잡아먹히지 않으면 진화한다.',
      good: '무리와 본능', bad: '사람들이 경계한다', races: [], town: 'monstertown'
    },
    {
      id: 'beast', name: '짐승', sub: '들판의 기초 개체', art: 'img/btl/wolf.png',
      desc: '들개·어린 늑대·새끼 멧돼지·곰 새끼·산토끼·어린 매·거미로 시작한다. 사냥으로 몸을 키운다.',
      good: '빠른 발과 이빨', bad: '말을 못 한다', races: [], town: 'forest'
    }
  ];
  window.RACE_CAT = CAT;
  window.sfCat = function (id) { for (var i = 0; i < CAT.length; i++) if (CAT[i].id === id) return CAT[i]; return null; };
  window.sfCatOf = function (raceId) {
    for (var i = 0; i < CAT.length; i++) if (CAT[i].races.indexOf(raceId) >= 0) return CAT[i];
    return CAT[0];
  };

  /* ── 갈래마다 고르는 직업·기초 개체 ───────────── */
  window.SF_PICK = {
    human: ['warrior', 'swordsman', 'spearman', 'knight', 'archer', 'hunter', 'thief', 'mage', 'priest', 'healer', 'alchemist', 'smith', 'cook', 'merchant', 'bard', 'farmer', 'miner', 'fisher', 'pirate'],
    elf: ['hunter', 'archer', 'mage', 'healer', 'alchemist', 'bard'],
    dwarf: ['smith', 'warrior', 'miner', 'merchant', 'cook', 'knight'],
    beastkin: ['hunter', 'warrior', 'archer', 'thief', 'shaman', 'shepherd'],
    dragonkin: ['warrior', 'knight', 'mage', 'spearman', 'alchemist'],
    merfolk: ['fisher', 'spearman', 'mage', 'healer', 'merchant'],
    automaton: ['smith', 'warrior', 'miner', 'alchemist', 'merchant'],
    demonkin: ['swordsman', 'mage', 'thief', 'shaman', 'alchemist'],
    monster: ['goblin2', 'orc_boy', 'skel2', 'slime', 'wyvern', 'imp2', 'troll', 'hobgob2'],
    beast: ['wolf', 'dog2', 'boar2', 'bear2', 'rabbit', 'falcon2', 'spider2']
  };
  /* 몬스터·짐승의 기초 개체: 이름 · 붓그림 · 계통 */
  window.SF_BASE = {
    goblin2: { n: '고블린', art: 'img/btl/goblin.png', line: 'goblin', d: '작고 초록빛. 손이 빠르고 숨는 재주가 있다.' },
    hobgob2: { n: '홉고블린 새끼', art: 'img/btl/goblin.png', line: 'goblin', d: '고블린보다 크게 자랄 몸. 아직 이빨이 작다.' },
    orc_boy: { n: '오크 소년병', art: 'img/iso/orc-m.png', line: 'orc', d: '창이 제 키보다 크다. 힘은 아직 반쯤이다.' },
    skel2: { n: '해골 병사', art: 'img/btl/skeleton.png', line: 'skeleton', d: '뼈만 남은 몸. 아프지도 배고프지도 않다.' },
    slime: { n: '슬라임', art: 'img/btl/slime.png', line: 'slime', d: '젤리 같은 몸. 무엇이든 녹여 먹는다.' },
    wyvern: { n: '어린 비룡', art: 'img/btl/dragon.png', line: 'whelp', d: '날개가 아직 몸보다 작다. 숨결에 불티가 섞인다.' },
    imp2: { n: '임프', art: 'img/btl/goblin.png', line: 'imp', d: '작은 악마. 장난과 불로 사람을 괴롭힌다.' },
    troll: { n: '어린 트롤', art: 'img/btl/golem.png', line: 'troll', d: '크고 둔하지만 상처가 빨리 아문다.' },
    wolf: { n: '어린 늑대', art: 'img/btl/wolf.png', line: 'wolf', d: '이빨이 아직 작다. 무리 뒤를 따라다니며 배운다.' },
    dog2: { n: '들개', art: 'img/btl/wolf.png', line: 'dog', d: '마을 밖을 떠도는 들개. 사람 냄새를 기억한다.' },
    boar2: { n: '새끼 멧돼지', art: 'img/btl/boar.png', line: 'boar', d: '줄무늬가 남은 새끼. 겁이 없어 더 위험하다.' },
    bear2: { n: '곰 새끼', art: 'img/btl/bear.png', line: 'bear', d: '겨울잠에서 막 깬 새끼. 어미 냄새를 찾는다.' },
    rabbit: { n: '산토끼', art: 'img/btl/hare.png', line: 'hare', d: '빠른 다리 하나로 산다.' },
    falcon2: { n: '어린 매', art: 'img/btl/falcon.png', line: 'falcon', d: '날개가 짧아 아직 낮게만 난다. 눈은 멀리 본다.' },
    spider2: { n: '거미', art: 'img/btl/spider.png', line: 'spider', d: '여덟 다리로 조용히 기어간다.' }
  };
  /* 몬스터 계통에서 쓰는 세계의 몬스터(임프·트롤)는 따로 세운다 */
  if (window.MON) {
    if (!MON.imp2) MON.imp2 = { id: 'imp2', name: '임프', lv: 3, hp: 30, atk: 7, def: 2, agi: 9, exp: 16, gold: 8, family: '마수', art: 'goblin', moves: [{ n: '불티', t: 'magic', m: 1.1 }], drops: [['ashdust', 1, 40]], capturable: true, desc: '작은 악마. 장난과 불로 사람을 괴롭힌다.' };
  }

  /* ── 지도에 없는 두 거점 ─────────────────────── */
  var T = window.RTOWN || {};
  T.gearhall = {
    style: 'dwarf', name: '잊힌 공방', kind: '자동인형의 거점', scale: '공방', nation: 'jayu', lv: 5,
    fare: 'free', guardName: '무쇠 수호기', guardSrc: 'img/btl/golem.png',
    ground: 'stone', ground2: 'rock', paveKinds: ['stone', 'stone'], walls: 'stone', gate: 'dwarf_gate',
    fountain: 'well', chief: '옛 공방의 주인 · 태엽지기',
    roster: ['img/btl/golem.png', 'img/btl/golem.png', 'img/iso/dwarf-m.png', 'img/btl/golem.png', 'img/btl/golem.png', 'img/btl/golem.png', 'img/btl/golem.png', 'img/btl/golem.png'],
    fname: { inn: '태엽 방', shop: '부품 창고', kitchen: '기름 부엌', hall: '공방의 심장', temple: '톱니 신당', house1: '쇠 움막', house2: '쇠 움막', house3: '쇠 움막', store: '부품 창고', forge: '되감기 방' },
    desc: '땅 밑에 잊힌 공방. 태엽이 돌아가는 소리와 쇠 냄새가 가득하고, 누가 만들었는지 모르는 몸들이 저마다 제 이름을 새겨 살아간다.'
  };
  T.blackspire = {
    style: 'monster', name: '봉인된 탑', kind: '마인족의 거점', scale: '탑', nation: 'jayu', lv: 11,
    fare: 'free', guardName: '탑의 파수꾼', guardSrc: 'img/btl/raider.png',
    ground: 'ash', ground2: 'rock', paveKinds: ['stone', 'dirt'], walls: 'stone', gate: 'bone_gate',
    fountain: 'skull_totem', chief: '탑의 어른 · 검은뿔',
    roster: ['img/btl/raider.png', 'img/iso/orc-f.png', 'img/btl/raider.png', 'img/btl/ghost.png', 'img/btl/raider.png', 'img/iso/orc-guard.png', 'img/iso/orc-guard.png', 'img/btl/raider.png'],
    fname: { inn: '검은 방', shop: '계약 상점', kitchen: '피의 부엌', hall: '탑의 회랑', temple: '봉인 신당', house1: '뿔 움막', house2: '뿔 움막', house3: '뿔 움막', store: '계약 창고', forge: '흑철 공방' },
    desc: '들판에서도 지도에서도 보이지 않는 탑. 문에 걸린 봉인이 아직 풀리지 않았고, 안에서는 어둠이 천천히 숨 쉰다.'
  };
  window.RTOWN = T;
  window.sfHomeOf = function (catId) { var c = sfCat(catId); return c && c.town ? c.town : null; };

  /* 지역(REG)으로도 세운다: 마을·들판·실내가 그대로 돌아간다 */
  function addReg(id, o) {
    if (window.REG && !REG[id]) REG[id] = o;
  }
  addReg('gearhall', {
    id: 'gearhall', name: '잊힌 공방', sub: '지하의 자동인형 거점', lv: 5, art: 'ruin', style: 'dwarf', nation: 'jayu', fare: 'free',
    mobs: ['golem', 'cavebat', 'runegolem'], hunts: ['spider2'], wild: ['bat'], gathers: { ore: [['ore', 45], ['iron', 25], ['coal', 20], ['crystal', 10]], stone: [['stone', 70], ['saltrock', 30]] },
    nightGathers: { ore: [['iron', 40], ['stariron', 15], ['ore', 45]] }, shop: ['potion', 'iron', 'ore', 'chain', 'w8', 'a2'], inn: 10, forge: 1, kitchen: 1, fish: [],
    unlock: 'rg_gearhall', desc: T.gearhall.desc
  });
  addReg('blackspire', {
    id: 'blackspire', name: '봉인된 탑', sub: '들판 밖의 마인족 거점', lv: 11, art: 'tower', style: 'monster', nation: 'jayu', fare: 'free',
    mobs: ['wraith2', 'cursedknight', 'skeleton'], hunts: ['bat'], wild: ['wolf'], gathers: { herb: [['shadowmoss', 40], ['mandrake', 30], ['moonflower', 30]], ore: [['ore', 50], ['crystal', 30], ['obsidian', 20]] },
    nightGathers: { herb: [['shadowmoss', 50], ['mandrake', 50]] }, shop: ['potion', 'potion2', 'mana', 'bone', 'w15', 'a5'], inn: 14, forge: 1, kitchen: 1, fish: [],
    unlock: 'rg_blackspire', desc: T.blackspire.desc
  });
  /* 옛 그림 지도 팔레트에도 올린다 */
  try {
    if (window.TMK && TMK.TYPES) {
      if (!TMK.TYPES.gearhall) TMK.TYPES.gearhall = { kind: '자동인형 공방', scale: '공방', base: { ground: '#4a4640', ground2: '#585040', road: '#7a6a4a', grass: '#3a4436', rock: '#6a6458', water: '#22383c', roof: '#5a4a3a', roof2: '#6e5a44', wall: '#b0a68e', wood: '#54402a', leaf: '#2e3a2a', leaf2: '#3a4a30', fog: 1 } };
      if (!TMK.TYPES.blackspire) TMK.TYPES.blackspire = { kind: '봉인된 탑', scale: '탑', base: { ground: '#33302c', ground2: '#3e3a34', road: '#4e463a', grass: '#2f3a28', rock: '#54504a', water: '#1e3238', roof: '#3e2e30', roof2: '#4e3a3a', wall: '#7a7268', wood: '#3e2e22', leaf: '#25301e', leaf2: '#2e3a22', fog: 1 } };
    }
  } catch (e) { }
  /* 두 거점의 사람 이름: 자동인형과 마인은 제 이름으로 부른다 */
  var _word = window.rtWordFor;
  window.rtWordFor = function (place, role) {
    if (place === 'gearhall') return ({ villager: '태엽 인형', merchant: '부품 장수', pilgrim: '되감긴 자', guard: '무쇠 수호기', traveller: '짐꾼 인형', smith: '되감기 장인' })[role] || '자동인형';
    if (place === 'blackspire') return ({ villager: '마인 주민', merchant: '계약 상인', pilgrim: '봉인 순례자', guard: '탑의 파수꾼', traveller: '뿔 마부', smith: '흑철 장인' })[role] || '마인';
    return _word ? _word(place, role) : '사람';
  };
  /* 경비병의 태도 */
  var _fare = window.rtFareOf;
  window.rtFareOf = function (place) {
    if (T[place] && T[place].fare) return T[place].fare;
    return _fare ? _fare(place) : 'free';
  };

  /* ── 시작 이야기 ────────────────────────────── */
  if (typeof S === 'function') {
    S('sf_elf', 'elfhame', '이슬잎 마을에서', `나무 위 집에서 눈을 떴다. 잎이 이불 대신 덮여 있었다.
어른: 오늘부터 숲의 길을 배운다. 활은 내일부터.
나: 왜 내일인가.
어른: 오늘은 잎이 우는 날이다. 그 소리를 먼저 들어라.`, { next: 'start_00', act: 1 });
    S('sf_dwarf', 'dwarfhome', '무쇠불 산성에서', `산허리를 파 내려간 방에서 쇠 두드리는 소리에 잠을 깼다.
씨족장: 손을 보여라. 굳은살이 없구나. 오늘부터 망치를 쥔다.
나: 무엇을 만드는가.
씨족장: 먼저 너 자신을 벼린다.`, { next: 'start_00', act: 1 });
    S('sf_beastkin', 'orccamp', '피울림 야영지에서', `모닥불 냄새에 코가 먼저 깨어났다. 귀가 제멋대로 움직였다.
족장: 짐승의 피가 반쪽이면 반쪽만 쓸 수 있다고들 하지.
나: 틀린 말인가.
족장: 틀렸다. 둘을 다 쓰는 법을 배우면 한쪽보다 세다.`, { next: 'start_00', act: 1 });
    S('sf_dragonkin', 'plains', '들판의 둥지에서', `비늘이 아침 햇빛에 뜨거웠다. 숨을 내쉬자 작은 불티가 날렸다.
어른: 그 불티는 아직 네 것이 아니다.
나: 언제 내 것이 되나.
어른: 누군가를 지킬 때. 그때까지는 제 몸만 태운다.`, { next: 'start_00', act: 1 });
    S('sf_merfolk', 'piratecove', '칼날물결 물가에서', `파도가 발목을 잡았다가 놓았다. 물소리가 말처럼 들렸다.
어른: 땅에서는 오래 걷지 마라. 발이 마른다.
나: 바다는 어디로든 이어진다던데.
어른: 이어져 있다. 다만 네가 그 길을 기억해야 한다.`, { next: 'start_00', act: 1 });
    S('sf_automaton', 'gearhall', '잊힌 공방에서', `태엽이 마지막 한 칸을 돌고 멈추는 소리에 눈이 켜졌다.
태엽지기: 또 하나 깨어났구나. 이름은 스스로 붙여라. 주인은 없다.
나: 만든 이는 어디 있나.
태엽지기: 잊혔다. 그게 우리가 오래 사는 이유일지도 모르지.`, { next: 'start_00', act: 1 });
    S('sf_demonkin', 'blackspire', '봉인된 탑에서', `탑의 벽이 어둠을 토해 냈다. 뿔이 벽에 부딪혀 작게 울렸다.
검은뿔: 네 피는 옛 왕의 것이다. 그러니 사람들이 두려워한다.
나: 나는 무엇을 해야 하나.
검은뿔: 그 피를 어떻게 쓸지는 네가 정한다. 왕이 될지, 사람이 될지.`, { next: 'start_00', act: 1 });
    S('sf_monster', 'monstertown', '뼈울림 굴에서', `뼈 천막 밑에서 눈을 떴다. 손이 짧고, 이빨이 입 밖으로 나와 있었다.
족장: 살아 있는 놈은 오랜만이군. 굶주렸나.
나: ……먹을 것을 달라.
족장: 말이 통하는 놈이면 쓸 만하지. 살아남아라. 그러면 더 큰 몸이 된다.`, { next: 'start_00', act: 1 });
    S('sf_beast', 'forest', '숲의 굴에서', `좁은 굴에서 몸을 일으켰다. 다리가 아직 제 몸을 잘 모른다.
늙은 늑대: 여기는 내 사냥터다. 살고 싶으면 사냥을 배워라.
나: …….
늙은 늑대: 말을 못 해도 된다. 이빨로 대답해라.`, { next: 'start_00', act: 1 });
  }
  window.SF_STORY = { elf: 'sf_elf', dwarf: 'sf_dwarf', beastkin: 'sf_beastkin', dragonkin: 'sf_dragonkin', merfolk: 'sf_merfolk', automaton: 'sf_automaton', demonkin: 'sf_demonkin', monster: 'sf_monster', beast: 'sf_beast', human: '' };
})();
