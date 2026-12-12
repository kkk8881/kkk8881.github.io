/* ── 자유 도시 연방 24곳: 저마다 다른 입체 마을·도시 ──────────────
   어느 왕국에도 속하지 않는 자유 도시 연방의 땅은 스물네 곳이다.
   그중 수도 '열린문'만 도시였고 나머지는 들판 화면이었다. 이제
   스물네 곳 모두 지형과 이름에 맞는 입체 마을·도시로 들어가
   걸어 다닐 수 있다. 항구 자유지·광산 자유지·숲 교역지·황무지
   교역지·폐허 교역지·사찰 자유지마다 건물·바닥·주민 구성이 다르고,
   모든 곳에 엘프·드워프·오크·몬스터가 값을 부르러 드나든다. */
(function () {
  'use strict';
  if (!window.BIGMAP || !window.BIGMAP.list) return;
  var BIG = window.BIGMAP.list;
  var F = {};
  window.FTOWN = F;

  function hash(s) { var x = 2166136261; s = String(s || ''); for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = (x * 16777619) >>> 0; } return x >>> 0; }
  function pick(arr, n) { return arr[Math.abs(n | 0) % arr.length]; }

  /* ── 테마: 마을의 성격 ───────────────────────── */
  var THEMES = {
    town: {
      key: 'town', kind: '자유 도시', scale: '도시', pal: 'capital',
      walls: 'stone', gate: 'free_gate', ground: 'plains', ground2: 'stone', pave: ['cobble', 'stone'],
      fountain: 'fountain', badge: '연방 의뢰판',
      art: { inn: 'inn', shop: 'shop', hall: 'hall', temple: 'temple', house1: 'house_b', house2: 'elf_house', house3: 'orc_hut', store: 'store', forge: 'smith', dock: 'house_c' },
      fname: { inn: '여관 「열린 잔」', shop: '연방 잡화점', kitchen: '공동 부엌', hall: '연방 회관', temple: '모두의 신전', house1: '연방 민가', house2: '이웃 종족 집', house3: '오크 천막', store: '연방 창고', forge: '연방 대장간', dock: '부두 창고' },
      roster: ['img/btl/villager-m.png', 'img/iso/elf-m.png', 'img/iso/goblin-vendor.png', 'img/iso/dwarf-m.png', 'img/iso/orc-f.png', 'img/iso/free-warden.png', 'img/iso/free-warden.png', 'img/iso/ogre-smith.png'],
      shops: ['potion', 'potion2', 'bread', 'salt', 'leather', 'chain', 'seal', 'w5', 'a2'],
      fish: ['carp', 'mackerel'], inn: 16
    },
    port: {
      key: 'port', kind: '항구 자유지', scale: '항구', pal: 'port',
      walls: 'none', gate: 'free_gate', ground: 'lake', ground2: 'sand', pave: ['plank', 'dirt'],
      fountain: 'well', badge: '선원 모집판',
      art: { inn: 'pirate_tavern', shop: 'shop', hall: 'hall', temple: 'temple', house1: 'house_c', house2: 'house_c', house3: 'house_c', store: 'store', forge: 'smith', dock: 'house_c' },
      fname: { inn: '선술집 「소금바람」', shop: '항구 잡화점', kitchen: '부두 부엌', hall: '연방 항무소', temple: '뱃사람 신당', house1: '판잣집', house2: '뱃사공 집', house3: '창고 판잣집', store: '장물 창고', forge: '뱃수리소', dock: '부두 창고' },
      roster: ['img/iso/pirate-sailor.png', 'img/btl/pirate-f.png', 'img/btl/peddler.png', 'img/iso/orc-m.png', 'img/iso/elf-m.png', 'img/iso/free-warden.png', 'img/btl/pirate.png', 'img/iso/ogre-smith.png'],
      shops: ['potion', 'potion2', 'fish', 'salt', 'chain', 'rope', 'a1', 'w5', 'rod1'],
      fish: ['mackerel', 'sea bass', 'tuna', 'shark'], inn: 14
    },
    mine: {
      key: 'mine', kind: '광산 자유지', scale: '광산 마을', pal: 'canyon',
      walls: 'none', gate: 'gate', ground: 'rock', ground2: 'stone', pave: ['dirt', 'stone'],
      fountain: 'well', badge: '광부 의뢰판',
      art: { inn: 'dwarf_hall', shop: 'dwarf_forge', hall: 'dwarf_hall', temple: 'dwarf_hall', house1: 'dwarf_house', house2: 'dwarf_house', house3: 'house_c', store: 'store', forge: 'dwarf_forge', dock: 'house_c' },
      fname: { inn: '광부 여관 「무쇠 등불」', shop: '쇠붙이 상점', kitchen: '광부 부엌', hall: '광산 사무소', temple: '불과 쇠의 신당', house1: '돌집', house2: '돌집', house3: '판잣집', store: '광석 창고', forge: '대장간', dock: '부두 창고' },
      roster: ['img/iso/dwarf-m.png', 'img/iso/dwarf-guard.png', 'img/iso/orc-m.png', 'img/iso/goblin-vendor.png', 'img/iso/ogre-smith.png', 'img/iso/free-warden.png', 'img/btl/villager-m.png', 'img/iso/elf-m.png'],
      shops: ['potion', 'ore', 'silver', 'coal', 'pick2', 'chain', 'seal', 'a2', 'w8'],
      fish: ['cavefish'], inn: 12
    },
    forest: {
      key: 'forest', kind: '숲 교역지', scale: '숲 마을', pal: 'forest',
      walls: 'tree', gate: 'gate', ground: 'forest', ground2: 'grass', pave: ['plank', 'dirt'],
      fountain: 'elf_shrine', badge: '숲의 의뢰잎',
      art: { inn: 'elf_house', shop: 'elf_house', hall: 'elf_house', temple: 'elf_shrine', house1: 'elf_house', house2: 'elf_house', house3: 'house_a', store: 'elf_house', forge: 'smith', dock: 'house_c' },
      fname: { inn: '여관 「이슬잠」', shop: '숲 교역소', kitchen: '숲의 부엌', hall: '교역지 회관', temple: '이슬 신전', house1: '나무집', house2: '나무집', house3: '사냥꾼 오두막', store: '잎새 창고', forge: '숲 대장간', dock: '부두 창고' },
      roster: ['img/iso/elf-m.png', 'img/iso/elf-f.png', 'img/iso/elf-m.png', 'img/iso/dwarf-m.png', 'img/btl/villager-m.png', 'img/iso/elf-guard.png', 'img/iso/elf-guard.png', 'img/iso/goblin-vendor.png'],
      shops: ['potion', 'antidote', 'herb', 'leather', 'basket1', 'axe1', 'chain', 'bread', 'salt'],
      fish: ['carp', 'eel'], inn: 14
    },
    ruin: {
      key: 'ruin', kind: '폐허 교역지', scale: '폐허 마을', pal: 'ruins',
      walls: 'none', gate: 'gate', ground: 'ruin', ground2: 'stone', pave: ['stone', 'dirt'],
      fountain: 'well', badge: '유물 의뢰판',
      art: { inn: 'house_c', shop: 'house_a', hall: 'house_b', temple: 'temple', house1: 'house_c', house2: 'house_c', house3: 'house_c', store: 'store', forge: 'smith', dock: 'house_c' },
      fname: { inn: '여관 「무너진 탑」', shop: '유물 노점', kitchen: '터전 부엌', hall: '유물 감정소', temple: '옛 신당', house1: '기운 집', house2: '무너진 집', house3: '덮개 막사', store: '유물 창고', forge: '녹슨 대장간', dock: '부두 창고' },
      roster: ['img/btl/villager-m.png', 'img/iso/goblin-vendor.png', 'img/iso/orc-f.png', 'img/iso/elf-m.png', 'img/btl/peddler.png', 'img/iso/free-warden.png', 'img/iso/bone-guard.png', 'img/iso/dwarf-m.png'],
      shops: ['potion', 'potion2', 'seal', 'chain', 'torch', 'rope', 'w3', 'a1', 'bread'],
      fish: [], inn: 12
    },
    temple: {
      key: 'temple', kind: '사찰 자유지', scale: '성지 마을', pal: 'temple',
      walls: 'stone', gate: 'free_gate', ground: 'plains', ground2: 'stone', pave: ['stone', 'cobble'],
      fountain: 'elf_shrine', badge: '순례 의뢰판',
      art: { inn: 'house_b', shop: 'house_a', hall: 'hall', temple: 'temple', house1: 'house_b', house2: 'house_b', house3: 'house_a', store: 'store', forge: 'smith', dock: 'house_c' },
      fname: { inn: '순례자 여관', shop: '향초 상점', kitchen: '공양 부엌', hall: '성지 회관', temple: '큰 신전', house1: '순례자 집', house2: '사제 집', house3: '향초 공방', store: '공양 창고', forge: '종 수리소', dock: '부두 창고' },
      roster: ['img/btl/ally-priest.png', 'img/btl/villager-f.png', 'img/iso/elf-m.png', 'img/iso/dwarf-m.png', 'img/iso/orc-f.png', 'img/iso/free-warden.png', 'img/btl/villager-m.png', 'img/iso/goblin-vendor.png'],
      shops: ['potion', 'mana', 'herb', 'torch', 'seal', 'bread', 'salt', 'w5', 'a2'],
      fish: [], inn: 16
    },
    fort: {
      key: 'fort', kind: '수비 자유지', scale: '산채', pal: 'fortress',
      walls: 'stone', gate: 'free_gate', ground: 'rock', ground2: 'stone', pave: ['stone', 'cobble'],
      fountain: 'well', badge: '경비 의뢰판',
      art: { inn: 'hall', shop: 'smith', hall: 'hall', temple: 'temple', house1: 'house_b', house2: 'house_b', house3: 'house_c', store: 'store', forge: 'smith', dock: 'house_c' },
      fname: { inn: '병사 여관', shop: '군수 상점', kitchen: '병영 부엌', hall: '산채 사령부', temple: '전사 신당', house1: '병사 막사', house2: '병사 막사', house3: '수레 막사', store: '군수 창고', forge: '무기 수리소', dock: '부두 창고' },
      roster: ['img/iso/free-warden.png', 'img/iso/free-warden.png', 'img/iso/elf-guard.png', 'img/iso/dwarf-guard.png', 'img/iso/orc-guard.png', 'img/btl/villager-m.png', 'img/iso/goblin-vendor.png', 'img/btl/peddler.png'],
      shops: ['potion', 'potion2', 'chain', 'seal', 'a2', 'w5', 'rope', 'bread', 'salt'],
      fish: [], inn: 14
    },
    monastery: {
      key: 'monastery', kind: '수도 자유지', scale: '수도원', pal: 'peaks',
      walls: 'stone', gate: 'free_gate', ground: 'snow', ground2: 'stone', pave: ['stone', 'cobble'],
      fountain: 'well', badge: '수도원 의뢰판',
      art: { inn: 'house_b', shop: 'house_a', hall: 'hall', temple: 'temple', house1: 'house_b', house2: 'house_b', house3: 'house_a', store: 'store', forge: 'smith', dock: 'house_c' },
      fname: { inn: '수도원 객실', shop: '약초 상점', kitchen: '수도원 부엌', hall: '수도원 회랑', temple: '설산 예배당', house1: '수도사 방', house2: '수도사 방', house3: '서고', store: '양초 창고', forge: '종 수리소', dock: '부두 창고' },
      roster: ['img/btl/ally-priest.png', 'img/btl/villager-f.png', 'img/btl/villager-m.png', 'img/iso/elf-m.png', 'img/iso/dwarf-m.png', 'img/iso/free-warden.png', 'img/iso/orc-f.png', 'img/iso/goblin-vendor.png'],
      shops: ['potion', 'mana', 'herb', 'torch', 'seal', 'bread', 'salt', 'a1', 'w5'],
      fish: [], inn: 15
    },
    pagoda: {
      key: 'pagoda', kind: '서당 자유지', scale: '서당 마을', pal: 'lake',
      walls: 'wood', gate: 'gate', ground: 'forest', ground2: 'grass', pave: ['plank', 'dirt'],
      fountain: 'well', badge: '서당 의뢰판',
      art: { inn: 'house_b', shop: 'house_a', hall: 'hall', temple: 'temple', house1: 'house_b', house2: 'house_a', house3: 'house_b', store: 'store', forge: 'smith', dock: 'house_c' },
      fname: { inn: '객주 「글방」', shop: '서책 상점', kitchen: '서당 부엌', hall: '서당 회관', temple: '글 신당', house1: '서생 집', house2: '훈장 집', house3: '서고', store: '책 창고', forge: '먹방', dock: '부두 창고' },
      roster: ['img/npc/sp-eastman.jpg', 'img/npc/npc-eastwoman.jpg', 'img/iso/elf-m.png', 'img/btl/peddler.png', 'img/iso/dwarf-m.png', 'img/iso/free-warden.png', 'img/btl/villager-m.png', 'img/iso/goblin-vendor.png'],
      shops: ['potion', 'herb', 'bread', 'salt', 'seal', 'a1', 'w5', 'rope', 'torch'],
      fish: ['carp'], inn: 14
    },
    camp: {
      key: 'camp', kind: '황무지 교역지', scale: '교역 초소', pal: 'village',
      walls: 'none', gate: 'gate', ground: 'steppe', ground2: 'dirt', pave: ['dirt', 'stone'],
      fountain: 'orc_bonfire', badge: '교역 의뢰판',
      art: { inn: 'orc_hut', shop: 'house_c', hall: 'house_c', temple: 'orc_hut', house1: 'orc_hut', house2: 'orc_hut', house3: 'house_c', store: 'store', forge: 'smith', dock: 'house_c' },
      fname: { inn: '천막 여관', shop: '교역 좌판', kitchen: '모닥불 부엌', hall: '교역 초소', temple: '조상 신당', house1: '가죽 천막', house2: '가죽 천막', house3: '수레 막사', store: '교역 창고', forge: '야전 대장간', dock: '부두 창고' },
      roster: ['img/iso/orc-m.png', 'img/iso/orc-f.png', 'img/iso/goblin-vendor.png', 'img/btl/peddler.png', 'img/iso/elf-m.png', 'img/iso/orc-guard.png', 'img/iso/dwarf-m.png', 'img/btl/villager-m.png'],
      shops: ['potion', 'bread', 'meat', 'leather', 'salt', 'chain', 'rope', 'w3', 'a2'],
      fish: [], inn: 10
    },
    village: {
      key: 'village', kind: '연방 마을', scale: '마을', pal: 'village',
      walls: 'wood', gate: 'gate', ground: 'plains', ground2: 'grass', pave: ['dirt', 'cobble'],
      fountain: 'well', badge: '연방 의뢰판',
      art: { inn: 'inn', shop: 'shop', hall: 'hall', temple: 'temple', house1: 'house_a', house2: 'house_b', house3: 'house_c', store: 'store', forge: 'smith', dock: 'house_c' },
      fname: { inn: '여관 「길손의 불」', shop: '연방 잡화점', kitchen: '마을 부엌', hall: '마을 회관', temple: '모두의 신당', house1: '민가', house2: '민가', house3: '오두막', store: '마을 창고', forge: '마을 대장장이', dock: '부두 창고' },
      roster: ['img/btl/villager-m.png', 'img/btl/villager-f.png', 'img/iso/elf-m.png', 'img/iso/dwarf-m.png', 'img/iso/orc-f.png', 'img/iso/free-warden.png', 'img/btl/peddler.png', 'img/iso/goblin-vendor.png'],
      shops: ['potion', 'bread', 'salt', 'herb', 'leather', 'chain', 'rope', 'w3', 'a1'],
      fish: ['carp'], inn: 12
    }
  };

  function themeOf(r) {
    /* 이름에 물가가 들어간 마을은 강나루 항구 자유지로 꾸민다 */
    if (/물가|나루|항구/.test(r.name || '')) return 'port';
    var k = r.kind, t = r.terr;
    if (k === 'port') return 'port';
    if (k === 'mine') return 'mine';
    if (k === 'fort') return 'fort';
    if (k === 'temple') return 'temple';
    if (k === 'monastery') return 'monastery';
    if (k === 'pagoda') return 'pagoda';
    if (k === 'ruin') return 'ruin';
    if (k === 'camp') return 'camp';
    if (k === 'town') return 'town';
    if (t === 'coast' || t === 'lake') return 'port';
    if (t === 'mount' || t === 'snow') return 'mine';
    if (t === 'forest') return 'forest';
    if (t === 'swamp' || t === 'ash' || t === 'desert' || t === 'steppe') return 'camp';
    return 'village';
  }

  /* ── 산물·먹거리: 지형에 맞춘다 ─────────────── */
  var GATHER = {
    plains: { herb: [['herb', 55], ['bitter', 25], ['silverleaf', 20]], food: [['grain', 55], ['apple', 25], ['milk', 20]], ore: [['ore', 50], ['stone', 50]] },
    forest: { herb: [['herb', 45], ['moonflower', 20], ['silverleaf', 20], ['mandrake', 15]], wood: [['wood', 45], ['hardwood', 30], ['oak', 15], ['pine', 10]], food: [['berry', 45], ['acorn', 30], ['mushroom', 25]] },
    mount: { ore: [['ore', 45], ['silver', 20], ['coal', 20], ['tin', 10], ['stariron', 5]], stone: [['stone', 75], ['saltrock', 25]], herb: [['bitter', 60], ['herb', 40]] },
    rock: { ore: [['ore', 55], ['silver', 20], ['coal', 25]], stone: [['stone', 80], ['obsidian', 20]] },
    snow: { ore: [['ore', 40], ['silver', 25], ['stariron', 10], ['coal', 25]], herb: [['silverleaf', 50], ['bitter', 50]], food: [['meat', 50], ['mushroom', 50]] },
    coast: { food: [['fish', 45], ['salt', 25], ['crab', 20], ['seaweed', 10]], wood: [['driftwood', 70], ['wood', 30]], herb: [['herb', 60], ['reed', 25], ['bitter', 15]] },
    lake: { food: [['fish', 55], ['crab', 25], ['seaweed', 20]], herb: [['reed', 50], ['herb', 50]], wood: [['wood', 70], ['driftwood', 30]] },
    swamp: { herb: [['shadowmoss', 40], ['bitter', 30], ['viperleaf', 30]], food: [['meat', 40], ['mushroom', 35], ['acorn', 25]], ore: [['ore', 40], ['coal', 30], ['stone', 30]] },
    ruin: { herb: [['moonflower', 40], ['herb', 35], ['mandrake', 25]], ore: [['stone', 60], ['silver', 20], ['obsidian', 20]], food: [['mushroom', 60], ['berry', 40]] },
    steppe: { herb: [['bitter', 40], ['herb', 30], ['viperleaf', 30]], food: [['grain', 40], ['acorn', 30], ['meat', 30]], ore: [['ore', 60], ['stone', 40]] },
    ash: { herb: [['shadowmoss', 50], ['viperleaf', 50]], ore: [['coal', 50], ['ore', 30], ['obsidian', 20]], food: [['meat', 50], ['mushroom', 50]] },
    desert: { herb: [['bitter', 60], ['viperleaf', 40]], ore: [['saltrock', 50], ['stone', 50]], food: [['grain', 60], ['meat', 40]] }
  };
  var MOBS = {
    plains: ['wolf', 'bandit', 'boar'], forest: ['wolf', 'goblin2', 'treant'], mount: ['lizard', 'golem', 'stonewolf'],
    rock: ['lizard', 'golem'], snow: ['stonewolf', 'cavebat'], coast: ['snake', 'pirate', 'smuggler'],
    lake: ['snake', 'drowned'], swamp: ['goblin2', 'skeleton', 'wolf'], ruin: ['skeleton', 'bandit', 'ghost'],
    steppe: ['boar', 'wolf', 'orc'], ash: ['skeleton', 'golem', 'wolf'], desert: ['bandit', 'lizard']
  };
  var HUNTS = { plains: ['deer', 'boar', 'rabbit'], forest: ['deer', 'rabbit', 'pheasant'], mount: ['goat', 'gosling'], coast: ['duck', 'seal'], lake: ['duck'], steppe: ['boar', 'deer'], snow: ['goat'] };
  var WILD = { plains: ['fox', 'hare'], forest: ['fox', 'hawk'], coast: ['hawk'], lake: ['duck'], steppe: ['boar', 'fox'], mount: ['goat'] };

  var CHIEF_A = ['마를렌', '도른', '이벨린', '코르단', '샤이라', '브루노', '탈린', '오네스', '그리다', '한드렉', '네리사', '바르톨'];
  var CHIEF_B = ['회장', '대표', '지기', '어른', '집사', '관장'];

  function regFor(id, r, T) {
    if (window.REG && REG[id]) return REG[id];
    var t = r.terr;
    var g = GATHER[t] || GATHER.plains;
    var out = {
      id: id, name: r.name, sub: '자유 도시 연방의 ' + T.kind, lv: r.lv, art: t,
      desc: r.name + '. ' + T.kind + '이다. 성문에 나라 깃발 대신 열린 손 문장이 걸려 있고, 엘프·드워프·오크·몬스터가 같은 좌판에서 값을 부른다.',
      mobs: MOBS[t] || MOBS.plains, hunts: HUNTS[t] || HUNTS.plains, wild: WILD[t] || WILD.plains,
      gathers: JSON.parse(JSON.stringify(g)), nightGathers: {},
      shop: T.shops.slice(), inn: T.inn, forge: 1, kitchen: 1, unlock: 'rg_' + id,
      fish: T.fish.slice(), nation: 'jayu'
    };
    REG[id] = out;
    return out;
  }

  (BIG || []).forEach(function (r) {
    if (r.nation !== 'jayu') return;
    var key = themeOf(r);
    var T = THEMES[key] || THEMES.village;
    var base = (window.TMK && TMK.TYPES && TMK.TYPES[T.pal]) ? TMK.TYPES[T.pal].base : null;
    var h = hash(r.id + '|' + r.name);
    var chief = pick(CHIEF_B, h >>> 7) + ' ' + pick(CHIEF_A, h >>> 3);

    /* 마을 그림 지도(TMK)에도 등록해, 들판이 아니라 마을 화면이 열리게 한다 */
    if (window.TMK && TMK.TYPES && !TMK.TYPES[r.id]) {
      TMK.TYPES[r.id] = {
        kind: T.kind, scale: T.scale,
        base: base ? JSON.parse(JSON.stringify(base)) : { wall: '#cdbb95', roof: '#7a4632', roof2: '#8d5a2e', wood: '#5a4128' }
      };
    }

    var reg = regFor(r.id, r, T);
    F[r.id] = {
      style: 'free', theme: key, name: r.name, kind: T.kind, scale: T.scale,
      nation: 'jayu', lv: r.lv, fare: 'free',
      guardName: '연방 경비대', guardSrc: 'img/iso/free-warden.png',
      ground: T.ground, ground2: T.ground2, paveKinds: T.pave, walls: T.walls, gate: T.gate,
      fountain: T.fountain, chief: chief,
      desc: reg.desc, art: T.art, fname: T.fname, roster: T.roster, badge: T.badge,
      inn: T.inn, shops: T.shops, fish: T.fish, terr: r.terr, towns: 1
    };
  });

  /* townfield 쪽에서 묻는 마을 성격: 자유 도시 연방 24곳을 먼저 본다 */
  var oldStyle = window.rtPlaceStyle;
  window.rtPlaceStyle = function (place) {
    if (F[place]) return F[place];
    return oldStyle ? oldStyle(place) : null;
  };
  var oldStyleOf = window.rtStyleOf;
  window.rtStyleOf = function (place) {
    if (F[place]) return 'free';
    return oldStyleOf ? oldStyleOf(place) : 'human';
  };
  window.ftIsFree = function (place) { return !!F[place]; };
  window.ftList = function () { return Object.keys(F); };
  window.ftCount = function () { return Object.keys(F).length; };
})();
