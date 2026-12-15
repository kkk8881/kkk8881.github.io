/* ── 종족별 마을 · 몬스터 부락 · 자유 도시 ─────────────────────
   사람 마을 하나뿐이던 세계에 종족마다 다른 마을을 세운다.
   · 이슬잎 마을(엘프 숲) · 무쇠불 산성(드워프) · 칼날물결 소굴(해적)
   · 피울림 야영지(오크·수인) · 뼈울림 굴(몬스터) · 열린문(자유 도시)
   마을마다 바닥·건물·관문·주민 그림이 다르고, 경비병의 태도도 다르다.
   자유 도시 연방은 모든 종족과 몬스터의 출입·거주를 허락한다. */
(function () {
  'use strict';

  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  /* ── 마을 하나하나의 성격 ─────────────────────
     fare: free(모두 통과) · wary(경계하지만 통과) · hostile(이종족 제지·진압)
     walls: stone · wood · tree · none */
  var T = {
    elfhame: {
      style: 'elf', name: '이슬잎 마을', kind: '엘프 숲 마을', scale: '숲 마을',
      nation: 'elfwood', lv: 4, fare: 'wary', guardName: '엘프 순찰병', guardSrc: 'img/iso/elf-guard.png',
      ground: 'forest', ground2: 'grass', paveKinds: ['plank', 'dirt'], walls: 'tree', gate: 'elf_gate',
      lamp: 'elf_lamp', fountain: 'elf_shrine',
      chief: '숲의 어른 아일린',
      desc: '거대한 나무줄기 사이에 집을 짓고 사는 엘프들의 마을. 바닥은 널빤지 길과 이끼이고, 바람이 잎을 훑는다.',
      noshop: 0
    },
    dwarfhome: {
      style: 'dwarf', name: '무쇠불 산성', kind: '드워프 산성', scale: '산성',
      nation: 'dwarfdeep', lv: 9, fare: 'wary', guardName: '드워프 수문병', guardSrc: 'img/iso/dwarf-guard.png',
      ground: 'rock', ground2: 'stone', paveKinds: ['stone', 'stone'], walls: 'stone', gate: 'dwarf_gate',
      fountain: 'well',
      chief: '씨족장 토르딘',
      desc: '산허리를 깎아 세운 드워프의 성. 거대한 화로의 불이 꺼지지 않고, 쇠 두드리는 소리가 골짜기를 채운다.',
      noshop: 0
    },
    piratecove: {
      style: 'pirate', name: '칼날물결 소굴', kind: '해적 항구', scale: '항구',
      nation: 'geomun', lv: 12, fare: 'free', guardName: '항구 파수꾼', guardSrc: 'img/iso/pirate-sailor.png',
      ground: 'coast', ground2: 'sand', paveKinds: ['plank', 'dirt'], walls: 'none', gate: 'pirate_gate', fountain: 'well',
      chief: '선장 붉은톱니',
      desc: '부두와 판자 길, 검은 돛의 배들이 늘어선 해적들의 항구. 법보다 주먹과 계약이 먼저다.',
      noshop: 0
    },
    orccamp: {
      style: 'orc', name: '피울림 야영지', kind: '오크 부락', scale: '부락',
      nation: 'orcfed', lv: 7, fare: 'wary', guardName: '오크 경비병', guardSrc: 'img/iso/orc-guard.png',
      ground: 'steppe', ground2: 'dirt', paveKinds: ['dirt', 'bone'], walls: 'none', gate: 'bone_gate',
      fountain: 'orc_bonfire',
      chief: '족장 우르카',
      desc: '가죽 천막과 뼈 장식, 한가운데 큰 모닥불이 타는 오크·수인들의 부락. 힘을 보이면 존중받는다.',
      noshop: 0
    },
    monstertown: {
      style: 'monster', name: '뼈울림 굴', kind: '마물 부락', scale: '부락',
      nation: 'geomun', lv: 6, fare: 'monster', guardName: '부락 파수꾼', guardSrc: 'img/iso/orc-guard.png',
      ground: 'ash', ground2: 'dirt', paveKinds: ['bone', 'bone'], walls: 'none', gate: 'bone_gate',
      fountain: 'monster_pit',
      chief: '족장 크라그',
      desc: '큰 뼈로 천막을 세우고 해골을 쌓아 문을 만든 마물들의 부락. 고블린·오크·오거·언데드가 저마다 자리를 잡고 산다.',
      noshop: 0
    },
    freecity: {
      style: 'free', name: '열린문', kind: '자유 도시', scale: '도시',
      nation: 'jayu', lv: 8, fare: 'free', guardName: '자유 도시 경비대', guardSrc: 'img/iso/free-warden.png',
      ground: 'plains', ground2: 'stone', paveKinds: ['cobble', 'stone'], walls: 'stone', gate: 'free_gate',
      chief: '문지기 회장 마를렌',
      desc: '모든 종족과 몬스터가 문을 두드리지 않고 들어오는 자유 도시. 성문에는 어느 나라의 깃발도 걸리지 않고, 시장에는 온갖 말이 섞인다.',
      noshop: 0
    }
  };
  window.RTOWN = T;
  window.rtPlaceStyle = function (place) { return T[place] || null; };
  window.rtStyleOf = function (place) {
    var t = T[place]; return t ? t.style : 'human';
  };
  /* 이 마을로 들어갈 때 경비병의 태도 */
  window.rtFareOf = function (place) {
    var t = T[place];
    if (t) return t.fare;
    if (window.KINGDOM_BY_REGION && KINGDOM_BY_REGION[place] === 'jayu') return 'free';
    return 'hostile';            /* 이름 없는 사람 마을은 이종족에 배타적 */
  };

  /* ── 지역(REG) ─────────────────────────────── */
  function R(id, o) {
    var base = {
      id: id, name: o.name, sub: o.sub, lv: o.lv, art: o.art || o.style, mobs: o.mobs || ['wolf'],
      strong: [], hunts: o.hunts || [], wild: o.wild || [], gathers: o.gathers || {}, nightGathers: o.nightGathers || {},
      shop: o.shop || [], inn: o.inn || 0, forge: o.forge || 0, kitchen: o.kitchen || 0, unlock: 'rg_' + id,
      desc: o.desc, fish: o.fish || [], style: o.style, nation: o.nation, fare: o.fare
    };
    for (var k in o) if (!(k in base)) base[k] = o[k];
    REG[id] = base;
    return base;
  }

  R('elfhame', {
    name: '이슬잎 마을', sub: '나무 위의 엘프 정착지', lv: 4, style: 'elf', nation: 'elfwood', fare: 'wary', art: 'forest',
    desc: T.elfhame.desc,
    mobs: ['wolf', 'bat', 'vine', 'treant'], hunts: ['deer', 'rabbit', 'pheasant'], wild: ['cat', 'hawk'],
    inn: 14, kitchen: 1, forge: 1,
    gathers: { herb: [['herb', 45], ['moonflower', 20], ['silverleaf', 20], ['mandrake', 15]], wood: [['wood', 45], ['hardwood', 30], ['oak', 15], ['pine', 10]], food: [['berry', 45], ['acorn', 30], ['mushroom', 25]] },
    nightGathers: { herb: [['moonflower', 45], ['herb', 25], ['silverleaf', 20], ['mandrake', 10]], wood: [['hardwood', 40], ['thornwood', 30], ['oak', 30]] },
    shop: ['potion', 'antidote', 'herb', 'leather', 'leather2', 'basket1', 'axe1', 'chain'],
    fish: ['carp', 'eel']
  });
  R('dwarfhome', {
    name: '무쇠불 산성', sub: '산속의 드워프 요새', lv: 9, style: 'dwarf', nation: 'dwarfdeep', fare: 'wary', art: 'canyon',
    desc: T.dwarfhome.desc,
    mobs: ['lizard', 'golem', 'stonewolf', 'cavebat'], hunts: ['gosling'], wild: ['goat'],
    inn: 20, kitchen: 1, forge: 1,
    gathers: { ore: [['ore', 40], ['silver', 25], ['coal', 20], ['tin', 10], ['stariron', 5]], stone: [['stone', 75], ['saltrock', 25]], wood: [['wood', 70], ['oak', 30]] },
    nightGathers: { ore: [['ore', 35], ['silver', 30], ['stariron', 15], ['heartstone', 5], ['coal', 15]], stone: [['stone', 70], ['obsidian', 30]] },
    shop: ['potion', 'potion2', 'ore', 'silver', 'chain', 'seal', 'brand', 'a2', 'w8', 'pick2'],
    fish: ['cavefish']
  });
  R('piratecove', {
    name: '칼날물결 소굴', sub: '검은 돛이 모이는 항구', lv: 12, style: 'pirate', nation: 'geomun', fare: 'free', art: 'port',
    desc: T.piratecove.desc,
    mobs: ['snake', 'pirate', 'smuggler', 'drowned'], hunts: ['seal', 'duck'], wild: ['hawk'],
    inn: 18, kitchen: 1, forge: 1,
    gathers: { food: [['fish', 40], ['salt', 25], ['crab', 20], ['seaweed', 15]], wood: [['driftwood', 70], ['wood', 30]], herb: [['herb', 60], ['reed', 25], ['bitter', 15]] },
    nightGathers: { food: [['fish', 50], ['crab', 30], ['salt', 20]], herb: [['moonflower', 35], ['herb', 35], ['viperleaf', 30]] },
    shop: ['potion', 'potion2', 'fish', 'salt', 'chain', 'seal', 'a1', 'w5', 'rod1', 'rope'],
    fish: ['mackerel', 'sea bass', 'tuna', 'shark']
  });
  R('orccamp', {
    name: '피울림 야영지', sub: '오크와 수인이 모인 부락', lv: 7, style: 'orc', nation: 'orcfed', fare: 'wary', art: 'steppe',
    desc: T.orccamp.desc,
    mobs: ['boar', 'wolf', 'goblin2', 'bear'], hunts: ['boar', 'deer'], wild: ['boar', 'fox'],
    inn: 12, kitchen: 1, forge: 1,
    gathers: { herb: [['bitter', 40], ['herb', 30], ['viperleaf', 30]], food: [['grain', 40], ['acorn', 30], ['meat', 30]], ore: [['ore', 60], ['stone', 40]] },
    nightGathers: { herb: [['viperleaf', 45], ['moonflower', 25], ['bitter', 30]], food: [['meat', 50], ['acorn', 50]] },
    shop: ['potion', 'bread', 'meat', 'leather', 'chain', 'w3', 'a2'],
    fish: ['catfish']
  });
  R('monstertown', {
    name: '뼈울림 굴', sub: '마물들이 세운 부락', lv: 6, style: 'monster', nation: 'geomun', fare: 'monster', art: 'swamp',
    desc: T.monstertown.desc,
    mobs: ['goblin2', 'orc', 'wolf', 'skeleton'], hunts: ['boar'], wild: ['boar'],
    inn: 8, kitchen: 1, forge: 1,
    gathers: { herb: [['shadowmoss', 35], ['bitter', 25], ['viperleaf', 25], ['moonflower', 15]], ore: [['ore', 45], ['coal', 25], ['stone', 30]], food: [['meat', 40], ['mushroom', 35], ['acorn', 25]] },
    nightGathers: { herb: [['shadowmoss', 45], ['moonflower', 30], ['viperleaf', 25]], food: [['meat', 55], ['mushroom', 45]] },
    shop: ['potion', 'meat', 'leather', 'bone', 'boneash', 'w3', 'dagger'],
    fish: ['swampfish', 'catfish']
  });
  R('freecity', {
    name: '열린문', sub: '모든 종족이 드나드는 자유 도시', lv: 8, style: 'free', nation: 'jayu', fare: 'free', art: 'capital',
    desc: T.freecity.desc,
    mobs: ['bandit', 'wolf'], hunts: ['deer', 'boar'], wild: ['cat', 'dog'],
    inn: 16, kitchen: 1, forge: 1,
    gathers: { herb: [['herb', 50], ['bitter', 25], ['silverleaf', 25]], food: [['grain', 50], ['apple', 25], ['milk', 25]], ore: [['ore', 50], ['stone', 50]] },
    nightGathers: { herb: [['moonflower', 40], ['herb', 40], ['mandrake', 20]], food: [['grain', 50], ['acorn', 50]] },
    shop: ['potion', 'potion2', 'mana', 'bread', 'salt', 'silk', 'leather', 'chain', 'seal', 'w5', 'a2'],
    fish: ['carp', 'mackerel']
  });

  /* ── 자유 도시 연방 ────────────────────────────
     어느 왕국에도 속하지 않고, 모든 종족·몬스터의 통행과 거주를 허락하는 나라. */
  var FREE = {
    id: 'jayu', name: '자유 도시 연방', form: '도시 연방', capital: '열린문',
    dynasty: '문지기 회의', religion: '모두의 신', law: '열린 문 법 · 모든 종족 통행 자유',
    coin: '연방 은화', army: '경비대 900 · 용병 400', magic: '허용', inherit: '회의 선출',
    tax: 1, tariff: 1,
    desc: '어느 왕국에도 속하지 않는 도시들의 연방. 성문에는 나라 깃발 대신 열린 손 문장이 걸리고, 엘프·드워프·오크·몬스터가 같은 시장에서 값을 부른다. 노예와 수배자도 이름을 버리면 받아 준다.'
  };
  if (window.KINGDOMS && !KINGDOMS.some(function (k) { return k.id === FREE.id; })) KINGDOMS.push(FREE);
  window.FREE_NATION = FREE;
  if (window.KINGDOM_BY_REGION) {
    KINGDOM_BY_REGION.elfhame = 'elfwood';
    KINGDOM_BY_REGION.dwarfhome = 'dwarfdeep';
    KINGDOM_BY_REGION.orccamp = 'orcfed';
    KINGDOM_BY_REGION.piratecove = 'geomun';
    KINGDOM_BY_REGION.monstertown = 'geomun';
    KINGDOM_BY_REGION.freecity = 'jayu';
  }

  /* 이 땅은 몬스터에게 열려 있는가 */
  window.rtOpenToMonster = function (place) {
    var t = T[place];
    var k = window.KINGDOM_BY_REGION && KINGDOM_BY_REGION[place];
    if (t && t.fare === 'free') return true;
    if (t && t.style === 'monster') return true;
    return k === 'jayu';
  };

  /* 몬스터 주민의 이름표 */
  window.rtWordFor = function (place, role) {
    var st = window.rtStyleOf(place), M = {
      elf: { villager: '숲엘프 주민', merchant: '엘프 상인', pilgrim: '엘프 순례자', guard: '엘프 순찰병', traveller: '엘프 마차꾼', smith: '엘프 대장장이' },
      dwarf: { villager: '드워프 주민', merchant: '드워프 상인', pilgrim: '드워프 순례자', guard: '드워프 수문병', traveller: '드워프 마차꾼', smith: '드워프 대장장이' },
      pirate: { villager: '항구 깡패', merchant: '밀수 상인', pilgrim: '뱃사람', guard: '항구 파수꾼', traveller: '마차꾼', smith: '뱃수리공' },
      orc: { villager: '오크 주민', merchant: '오크 장사꾼', pilgrim: '수인 순례자', guard: '오크 경비병', traveller: '부족 마부', smith: '오크 대장장이' },
      monster: { villager: '마물 주민', merchant: '고블린 장사꾼', pilgrim: '떠돌이 마물', guard: '부락 파수꾼', traveller: '뼈 마부', smith: '오거 대장장이' },
      free: { villager: '도시 사람', merchant: '연방 상인', pilgrim: '나그네', guard: '자유 도시 경비대', traveller: '마차꾼', smith: '연방 대장장이' }
    };
    return (M[st] && M[st][role]) || ({ villager: '마을 사람', merchant: '행상인', pilgrim: '순례자', guard: '순찰 경비병', traveller: '마차꾼', smith: '대장장이' })[role] || '사람';
  };

  /* ── 몬스터로 시작할 때의 부락 ───────────────── */
  window.MONSTER_HOME = 'monstertown';
})();
