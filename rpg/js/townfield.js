/* ── 입체 마을·도시: 들판과 같은 비스듬한 화면으로 걸어 다닌다 ─────
   성벽과 성문, 포석 길, 여관·대장간·상점·관청·신전·부두, 광장의
   분수와 우물·가로등·시장 좌판, 의뢰 게시판과 마차꾼까지 한 화면에
   세우고, 문 앞까지 걸어가 짚으면 그 시설이 열린다. 주민·상인·
   순찰 경비병·수레가 살아 움직이고 밤에는 등불이 켜진다. */
(function () {
  'use strict';

  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function hash(s) { var x = 2166136261; s = String(s || ''); for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = (x * 16777619) >>> 0; } return x >>> 0; }
  function rngOf(seed) { var x = (seed || 1) % 2147483647; if (x <= 0) x += 2147483646; return function () { x = x * 16807 % 2147483647; return (x - 1) / 2147483646; }; }
  function num(n) { return Math.round(n || 0).toLocaleString('ko-KR'); }
  function isTown(place) { return !!(window.tmIsTown && tmIsTown(place)); }
  function townPal(place) {
    var T = (window.TMK && TMK.TYPES && TMK.TYPES[place]) || null;
    var b = (T && T.base) || {};
    return {
      wall: b.wall || '#cdbb95', roof: b.roof || '#7a4632', roof2: b.roof2 || '#8d5a2e',
      wood: b.wood || '#5a4128', kind: (T && T.kind) || '마을'
    };
  }

  /* ── 마을 배치 ─────────────────────────────── */
  var CACHE = {};
  function build(place) {
    if (CACHE[place]) return CACHE[place];
    var P0 = townPal(place);
    if (place === 'mytown' && window.buildMyTown) {
      var LM = window.buildMyTown(P0);
      CACHE[place] = LM;
      return LM;
    }
    var R = rngOf(hash('town|' + place));
    var W = 46, H = 42, cx = 23;
    var ST = (window.rtPlaceStyle && rtPlaceStyle(place)) || null;
    var style = ST ? ST.style : 'human';
    var theme = (ST && ST.theme) || null;
    var PAVE0 = ST && ST.paveKinds ? ST.paveKinds[0] : 'cobble';
    var PAVE1 = ST && ST.paveKinds && ST.paveKinds[1] ? ST.paveKinds[1] : PAVE0;
    var walls = ST ? (ST.walls || 'stone') : 'stone';
    var gateArt = (ST && ST.gate) || 'gate';
    var gateSpan = { gate: 8.6, elf_gate: 9.2, dwarf_gate: 9.4, pirate_gate: 9.0, bone_gate: 9.2, free_gate: 9.4 }[gateArt] || 8.6;
    var L = {
      W: W, H: H, pave: [], items: [], actors: [], water: null, marks: [],
      road: [[cx, 3.2], [cx, 17]],
      pal: P0, kind: P0.kind, facs: [], sol: [], gate: { x: cx, y: 3.6 },
      style: style, gateArt: gateArt, T: ST,
      groundTex: (ST && ST.ground) || null, groundTex2: (ST && ST.ground2) || null, theme: theme,
      /* v40: 마물·오크 부락은 땅도 부락의 어두운 결로 깐다 */ darkGround: (style === 'monster' || style === 'orc') ? 1 : 0,
      backdrop: style === 'monster' ? 'rgba(18,14,11,.28)' : (style === 'elf' ? 'rgba(24,32,20,.16)' : null)
    };
    var reg = (window.REG && REG[place]) || {};
    var GATE_WORD = ({ gate: '성문', elf_gate: '숲 관문', dwarf_gate: '산문', pirate_gate: '항구 관문', bone_gate: '부락 대문', free_gate: '열린문' })[gateArt] || '성문';

    /* 길·광장 */
    L.pave.push({ x: cx - 3.0, y: 3, w: 6.0, h: 15, kind: PAVE0 });
    L.pave.push({ x: 5.0, y: 12.0, w: 36, h: 6.2, kind: PAVE0 });
    L.pave.push({ x: 12.6, y: 11.0, w: 20.8, h: 14.0, kind: PAVE1 });

    /* 성벽·울타리: 남쪽은 관문 자리를 비우고, 관문 폭에 딱 맞춰 잇는다 */
    var gh = gateSpan * 0.78 / 2 - 0.35;
    if (walls === 'tree') {
      /* 엘프: 살아 있는 나무가 성벽을 대신한다 */
      for (var et = 0; et < 26; et++) {
        var eu = et / 26 * 4;
        var ex, ey;
        if (eu < 1) { ex = 2.4 + eu * 41; ey = 3.0; }
        else if (eu < 2) { ex = 43.4; ey = 3.0 + (eu - 1) * 36; }
        else if (eu < 3) { ex = 43.4 - (eu - 2) * 41; ey = 39.0; }
        else { ex = 2.4; ey = 39.0 - (eu - 3) * 36; }
        if (Math.abs(ex - cx) < gh + 1.2 && ey < 8) continue;
        L.actors.push({ kind: 'tree', src: et % 3 === 0 ? 'img/iso/tree-pine.png' : 'img/iso/tree-oak.png', x: ex, y: ey, h: 4.6 + R() * 2.6, dir: 1, a: .96 });
      }
    } else if (walls === 'none' && style === 'monster') {
      /* 마물 부락: 성벽 대신 검은 바위와 해골 기둥 */
      for (var mb = 0; mb < 20; mb++) {
        var mu = mb / 20 * 4, mx2, my2;
        if (mu < 1) { mx2 = 3.0 + mu * 40; my2 = 3.2; }
        else if (mu < 2) { mx2 = 43.0; my2 = 3.2 + (mu - 1) * 35; }
        else if (mu < 3) { mx2 = 43.0 - (mu - 2) * 40; my2 = 38.4; }
        else { mx2 = 3.0; my2 = 38.4 - (mu - 3) * 35; }
        if (Math.abs(mx2 - cx) < gh + 1.4 && my2 < 8) continue;
        if (mb % 4 === 0) L.actors.push({ kind: 'build', build: { type: 'stall', art: 'skull_totem' }, x: mx2, y: my2, dir: 1 });
        else L.actors.push({ kind: 'rock', src: 'img/iso/rock.png', x: mx2, y: my2, h: 1.1 + R() * 1.4, dir: 1, a: .97 });
      }
    } else if (walls === 'none') {
      /* 성벽 없는 자유지: 바위·수레·광석 더미가 길을 막아 마을 테두리를 만든다 */
      var ringArt = theme === 'mine' ? ['rock_ore', 'rock_a', 'rock_crystal'] :
        theme === 'ruin' ? ['rock_a', 'rock_b', null] :
        theme === 'camp' ? ['rock_b', null, 'orc_totem'] : ['rock_a', null, 'barrel'];
      for (var nb = 0; nb < 14; nb++) {
        var nu = nb / 14 * 4, nx2, ny2;
        if (nu < 1) { nx2 = 3.0 + nu * 40; ny2 = 3.4; }
        else if (nu < 2) { nx2 = 43.0; ny2 = 3.4 + (nu - 1) * 34; }
        else if (nu < 3) { nx2 = 43.0 - (nu - 2) * 40; ny2 = 37.6; }
        else { nx2 = 3.0; ny2 = 37.6 - (nu - 3) * 34; }
        if (Math.abs(nx2 - cx) < gh + 1.4 && ny2 < 8) continue;
        var ra = ringArt[nb % ringArt.length];
        if (ra) L.actors.push({ kind: 'build', build: { type: 'stall', art: ra }, x: nx2, y: ny2, dir: 1 });
        else L.actors.push({ kind: 'rock', src: 'img/iso/rock.png', x: nx2, y: ny2, h: .9 + R() * 1.1, dir: 1, a: .95 });
        if (theme === 'port' && nb % 3 === 0) L.actors.push({ kind: 'build', build: { type: 'stall', art: 'barrel' }, x: nx2 + .6, y: ny2 + .5, dir: 1 });
      }
    } else {
      var wallTex = walls === 'wood' ? 'plank' : '';
      var wallH = walls === 'wood' ? 2.0 : 2.2;
      /* 성벽은 한 토막씩 나눠 세운다: 토막마다 제자리에서 깊이를 따지므로
         성문·건물과 앞뒤가 엉키지 않고, 이음매도 겹쳐 이어진다. */
      function wallRun(x, y, len, axis) {
        if (len <= .6) return;
        /* 붓그림 벽 토막 하나가 덮는 길이(성벽 높이에 비례)에 딱 맞춰
           이어 붙인다: 토막 사이에 틈이나 겹친 자리가 생기지 않는다. */
        var segW = wallH * 1.16 * 1.5 / 0.88 * 0.94;
        var n = Math.max(1, Math.ceil(len / segW));
        for (var i = 0; i < n; i++) {
          L.actors.push({
            kind: 'build', build: { type: 'wall', len: segW * 1.06, h: wallH, axis: axis, tex: wallTex },
            x: axis === 'x' ? x + i * segW : x, y: axis === 'x' ? y : y + i * segW, dir: 1, hideMini: true, sortDy: -6
          });
        }
      }
      var gx0 = cx - gh, gx1 = cx + gh;
      wallRun(2.6, 2.7, gx0 - 2.6, 'x');
      wallRun(gx1, 2.7, 40.6 - gx1, 'x');
      wallRun(2.6, 39.2, 38.4, 'x');
      wallRun(41.0, 2.6, 36.8, 'y');
      wallRun(2.6, 2.6, 36.8, 'y');
      /* 모서리와 성문 옆: 성벽이 끊긴 자리에 망루를 세워 매끄럽게 잇는다 */
      [[2.6, 2.6], [41.0, 2.6], [2.6, 39.2], [41.0, 39.2]].forEach(function (cp) {
        L.actors.push({ kind: 'build', build: { type: 'guardpost' }, x: cp[0], y: cp[1], dir: 1, sortDy: -2, hideMini: true });
      });

    }
    /* 성문 옆: 성벽 토막이 잘린 자리를 망루가 덮어 성벽과 성문이 이어진다 */
    L.actors.push({ kind: 'build', build: { type: 'guardpost', scale: .82 }, x: gx0 - .5, y: 2.7, dir: 1, sortDy: -2, hideMini: true });
    L.actors.push({ kind: 'build', build: { type: 'guardpost', scale: .82 }, x: gx1 + .5, y: 2.7, dir: 1, sortDy: -2, hideMini: true });
    L.actors.push({ kind: 'build', build: { type: 'gate', art: gateArt, seed: 3 }, x: cx, y: 2.7, dir: 1, sortDy: -3.5 });
    L.items.push({
      key: 'gate', kind: 'fac', fac: 'gate', x: cx, y: 3.9, stand: 1.5, label: GATE_WORD, sub: '마을 밖 들판으로 나간다',
      tone: '#f0d8a4', mini: false
    });
    L.marks.push({ x: cx, y: 3.6, t: 'gate', label: GATE_WORD });
    L.sol.push({ x: cx - 2.6, y: 3.4, w: 5.2, h: 1.2 });

    /* 종족별 건물 그림: 같은 시설이라도 마을마다 다른 붓그림을 쓴다 */
    var ART0 = {
      elf: { inn: 'elf_house', shop: 'elf_house', kitchen: 'elf_house', hall: 'elf_house', temple: 'elf_shrine', house1: 'elf_house', house2: 'elf_house', house3: 'elf_house', store: 'elf_house', dock: 'elf_house', forge: 'elf_house' },
      dwarf: { inn: 'dwarf_hall', shop: 'dwarf_forge', kitchen: 'dwarf_forge', hall: 'dwarf_hall', temple: 'dwarf_hall', house1: 'dwarf_house', house2: 'dwarf_house', house3: 'dwarf_house', store: 'store', forge: 'dwarf_forge' },
      pirate: { inn: 'pirate_tavern', shop: 'pirate_tavern', kitchen: 'pirate_tavern', hall: 'pirate_tavern', temple: 'pirate_tavern', house1: 'house_c', house2: 'pirate_tavern', house3: 'house_c', store: 'store', dock: 'house_c' },
      orc: { inn: 'orc_hut', shop: 'orc_hut', kitchen: 'orc_hut', hall: 'orc_hut', temple: 'orc_hut', house1: 'orc_hut', house2: 'orc_hut', house3: 'orc_hut', store: 'orc_hut', forge: 'orc_hut', dock: 'orc_hut' },
      monster: { inn: 'bone_hut', shop: 'bone_hut', kitchen: 'bone_hut', hall: 'bone_hut', temple: 'bone_hut', house1: 'bone_hut', house2: 'bone_hut', house3: 'bone_hut', store: 'bone_hut', forge: 'bone_hut', dock: 'bone_hut' },
      free: { inn: 'inn', shop: 'shop', kitchen: 'house_a', hall: 'hall', temple: 'temple', house1: 'house_b', house2: 'elf_house', house3: 'orc_hut', store: 'store', forge: 'smith' }
    }[style] || {};
    var ART = ART0;
    if (ST && ST.art) { ART = {}; for (var ak in ART0) ART[ak] = ART0[ak]; for (var ak2 in ST.art) ART[ak2] = ST.art[ak2]; }
    /* 종족별 시설 이름 */
    var FNAME0 = {
      elf: { train: '활터 · 훈련장', inn: '여관 「이슬잎 잠자리」', shop: '잎새 상점', kitchen: '숲의 부엌', hall: '숲의 회랑', temple: '이슬 신전', house1: '나무집', house2: '나무집', house3: '나무집', store: '잎새 창고', forge: '잎새 대장간' },
      dwarf: { train: '연습장', inn: '여관 「무쇠 등불」', shop: '쇠붙이 상점', kitchen: '산성 부엌', hall: '씨족의 회당', temple: '불과 쇠의 신당', house1: '돌집', house2: '돌집', house3: '돌집', store: '광석 창고', forge: '큰 대장간' },
      pirate: { train: '갑판 연습장', inn: '선술집 「검은 돛」', shop: '밀수 상점', kitchen: '부두 부엌', hall: '선장들의 방', temple: '뱃사람 신당', house1: '판잣집', house2: '판잣집', house3: '판잣집', store: '장물 창고', forge: '뱃수리소', dock: '부두 창고' },
      orc: { train: '싸움판 · 훈련장', inn: '여관 「피 묻은 가죽천막」', shop: '장물 좌판', kitchen: '불구덩이 부엌', hall: '족장의 천막', temple: '조상 신당', house1: '가죽 천막', house2: '가죽 천막', house3: '가죽 천막', store: '전리품 창고', forge: '야전 대장간' },
      monster: { train: '싸움터 · 훈련장', inn: '뼈와 가죽 천막', shop: '고블린 잡화', kitchen: '구덩이 부엌', hall: '족장의 움막', temple: '해골 신당', house1: '뼈 움막', house2: '가죽 움막', house3: '해골 움막', store: '전리품 굴', forge: '오거 대장간' },
      free: { hall: '연방 회관', temple: '모두의 신전', house1: '연방 민가', house2: '엘프 여관', house3: '오크 천막' }
    }[style] || {};
    var FNAME = FNAME0;
    if (ST && ST.fname) { FNAME = {}; for (var fk in FNAME0) FNAME[fk] = FNAME0[fk]; for (var fk2 in ST.fname) FNAME[fk2] = ST.fname[fk2]; }
    function put(kindName, bx, by, opt) {
      opt = opt || {};
      if (ART[kindName]) opt = Object.assign({}, opt, { art: ART[kindName], type: opt.type || 'house' });
      if (FNAME[kindName]) opt = Object.assign({}, opt, { name: FNAME[kindName] });
      var b = {
        type: 'house', w: opt.w || 4.0, d: opt.d || 3.4, h: opt.h || 2.6, rh: opt.rh || 1.5,
        wall: opt.wall || P0.wall, roof: opt.roof || P0.roof, wood: P0.wood,
        roofType: opt.roofType || 'gable', sign: opt.sign || null, door: 'R',
        wallTex: opt.wallTex || (opt.stone ? 'stone' : 'plaster'), roofTex: opt.roofTex || 'tile',
        awning: opt.awning || null, chimney: opt.chimney === undefined ? (opt.type === 'house' ? 1 : 0) : opt.chimney,
        frame: opt.frame, lit: opt.lit, banner: opt.banner, crenel: opt.crenel,
        art: opt.art || opt.type
      };
      if (opt.mirror) { b.mirror = 1; var t = b.w; b.w = b.d; b.d = t; }
      L.actors.push({ kind: 'build', build: b, x: bx, y: by, dir: 1 });
      var fw = b.w, fd = b.d;
      L.sol.push({ x: bx, y: by, w: fw, h: fd });
      if (opt.name) {
        var doorU = opt.doorU || 0.72;
        var dx = opt.mirror ? bx - 0.75 : bx + fw * doorU;
        var dy = opt.mirror ? by + fd * 0.3 : by - 0.8;
        L.items.push({
          key: 'fac|' + kindName, kind: 'fac', fac: kindName, x: dx, y: dy, stand: 1.2,
          label: opt.name, sub: opt.sub || '문을 두드린다', tone: '#efdcb2', mini: false
        });
        L.facs.push({ kind: kindName, name: opt.name });
      }
    }

    /* ── 북쪽 줄: 광장을 등지고 남쪽을 향한 문 ── */
    put('inn', 4.6, 24.4, {
      type: 'inn', w: 5.6, d: 4.2, h: 3.3, rh: 1.8, sign: 'mug',
      name: '여관 「' + (place === 'village' ? '잠든 고양이' : place === 'port' ? '소금등불' : '길손의 불') + '」',
      sub: '잠을 청한다 · ' + (reg.inn || 10) + '금화', lit: 1, chimney: 1
    });
    put('shop', 10.6, 24.4, {
      type: 'shop', w: 4.4, d: 3.8, h: 2.8, rh: 1.4, sign: 'coin', awning: 'rgba(150,58,48,.9)',
      name: '잡화 상점', sub: '물건을 사고판다', frame: 1
    });
    put('kitchen', 15.4, 24.4, { type: 'house', art: 'house_a', w: 3.6, d: 3.2, h: 2.5, rh: 1.3, name: '부엌 · 주방', sub: '요리와 재료 손질', chimney: 1, sign: 'mug2' });
    put('hall', 19.4, 24.6, {
      type: 'hall', w: 6.4, d: 5.0, h: 3.9, rh: 1.9, roofType: 'hip', stone: 1,
      name: '관청', sub: '마을 살림 · 게시물', banner: 1, roofTex: 'slate', frame: 0
    });
    put('temple', 26.4, 24.4, {
      type: 'temple', w: 4.6, d: 4.4, h: 3.3, rh: 1.7, roofType: 'hip', stone: 1, roofTex: 'slate',
      name: '신전', sub: '기도하고 빌린다', frame: 0
    });
    put('house1', 31.6, 24.4, { type: 'house', art: 'house_b', w: 3.6, d: 3.2, h: 2.5, name: '주민의 집', sub: '노크한다' });
    put('house3', 35.8, 24.4, { type: 'house', art: 'house_c', w: 3.4, d: 3.0, h: 2.4, name: '주민의 집', sub: '노크한다' });
    /* 교습소: 초급 기술을 금화로 가르치는 연습장 */
    put('train', 5.2, 14.6, {
      type: 'house', art: 'house_a', w: 3.8, d: 3.4, h: 2.6, rh: 1.3, wallTex: 'plank', sign: 'anvil',
      name: '교습소 · 훈련장', sub: '초급 기술을 배운다 · 금화'
    });

    /* ── 동쪽 줄: 광장을 향해 서쪽을 향한 문 ── */
    put('forge', 33.2, 6.4, {
      type: 'smith', w: 5.0, d: 4.2, h: 2.6, rh: 1.3, mirror: 1, sign: 'anvil', chimney: 1,
      name: '대장간', sub: '쇠를 두들긴다 · 제작', wall: '#b9a888'
    });
    put('store', 33.2, 14.4, { type: 'house', art: 'store', w: 4.4, d: 4.0, h: 2.9, mirror: 1, wallTex: 'plank', name: '창고', sub: '짐을 맡긴다' });
    put('house2', 33.2, 20.0, { type: 'house', art: 'house_a', w: 3.4, d: 3.0, mirror: 1, name: '주민의 집', sub: '노크한다' });

    /* 부두(항구) */
    if (reg.fish && reg.fish.length) {
      put('dock', 38.6, 33.4, {
        type: 'house', art: 'house_c', w: 3.8, d: 3.2, h: 2.4, rh: 1.1, wallTex: 'plank', sign: 'fish',
        name: '부두 창고', sub: '배를 띄운다 · 낚시'
      });
      L.water = [{ x: 38.5, y: 39.5, r: 4.2 }];
      L.actors.push({ kind: 'build', build: { type: 'boat' }, x: 37.2, y: 38.6, dir: 1 });
    }

    /* 광장 */
    var PLZ = (ST && ST.fountain) || null;
    if (PLZ) L.actors.push({ kind: 'build', build: { type: 'stall', art: PLZ }, x: cx, y: 17.4, dir: 1 });
    else L.actors.push({ kind: 'build', build: { type: 'fountain' }, x: cx, y: 17.4, dir: 1 });
    L.marks.push({ x: cx, y: 17.4, t: 'quest', label: style === 'monster' ? '투기장' : '광장' });
    if (style !== 'orc' && style !== 'monster') [[13.6, 12.4], [32.4, 12.4], [13.6, 22.6], [32.4, 22.6]].forEach(function (lp) {
      if (style === 'elf') L.actors.push({ kind: 'build', build: { type: 'stall', art: 'elf_lamp' }, x: lp[0], y: lp[1], dir: 1 });
      else L.actors.push({ kind: 'build', build: { type: 'lamp' }, x: lp[0], y: lp[1], dir: 1 });
    });
    if (style === 'pirate' || style === 'monster' || style === 'orc') {
      [[14.2, 13.0], [31.6, 13.4], [15.0, 21.8], [31.0, 22.0]].forEach(function (bp) {
        L.actors.push({ kind: 'build', build: { type: 'stall', art: 'orc_bonfire' }, x: bp[0], y: bp[1], dir: 1 });
      });
    }
    L.actors.push({ kind: 'build', build: { type: 'stall', awning: 'rgba(150,58,48,.95)' }, x: 28.0, y: 14.6, dir: 1 });
    L.actors.push({ kind: 'build', build: { type: 'stall', awning: 'rgba(56,86,120,.95)' }, x: 16.0, y: 20.2, dir: 1 });

    /* 마을 성격에 맞는 장식 */
    if (style === 'orc') {
      [[20.0, 13.2], [26.0, 21.4]].forEach(function (tp) {
        L.actors.push({ kind: 'build', build: { type: 'stall', art: 'orc_totem' }, x: tp[0], y: tp[1], dir: 1 });
      });
    } else if (style === 'monster') {
      [[19.4, 12.6], [27.2, 21.0]].forEach(function (tp) {
        L.actors.push({ kind: 'build', build: { type: 'stall', art: 'skull_totem' }, x: tp[0], y: tp[1], dir: 1 });
      });
      L.actors.push({ kind: 'rock', src: 'img/iso/rock.png', x: 38.4, y: 30.0, h: 1.6, dir: 1, a: .97 });
      L.actors.push({ kind: 'rock', src: 'img/iso/rock.png', x: 7.2, y: 30.4, h: 1.3, dir: 1, a: .97 });
    } else if (style === 'elf') {
      [[10.4, 18.0], [36.2, 18.6]].forEach(function (tp) {
        L.actors.push({ kind: 'build', build: { type: 'stall', art: 'elf_lamp' }, x: tp[0], y: tp[1], dir: 1 });
      });
      L.actors.push({ kind: 'build', build: { type: 'stall', art: 'elf_house' }, x: 38.6, y: 32.6, dir: 1 });
    } else if (style === 'dwarf') {
      L.actors.push({ kind: 'build', build: { type: 'stall', art: 'anvil' }, x: 30.6, y: 9.2, dir: 1 });
      L.actors.push({ kind: 'build', build: { type: 'stall', art: 'crate' }, x: 37.4, y: 11.6, dir: 1 });
    } else if (style === 'pirate') {
      [[37.6, 6.4], [39.2, 12.0], [8.0, 27.0]].forEach(function (bp) {
        L.actors.push({ kind: 'build', build: { type: 'stall', art: 'barrel' }, x: bp[0], y: bp[1], dir: 1 });
      });
    } else if (style === 'free') {
      L.actors.push({ kind: 'build', build: { type: 'stall', art: 'stall2' }, x: 21.0, y: 20.4, dir: 1 });
      themeDecor(theme, L, R);
      L.actors.push({ kind: 'build', build: { type: 'stall', art: 'elf_lamp' }, x: 34.4, y: 15.4, dir: 1 });
      /* 다른 종족 구역: 엘프 나무집·오크 천막·마물 움막이 한 골목에 섞여 있다 */
      L.actors.push({ kind: 'build', build: { type: 'stall', art: 'bone_hut' }, x: 36.6, y: 30.4, dir: 1 });
      L.actors.push({ kind: 'build', build: { type: 'stall', art: 'orc_totem' }, x: 39.0, y: 27.6, dir: 1 });
      L.items.push({
        key: 'fac|otherquarter', kind: 'fac', fac: 'shop', x: 36.2, y: 31.6, stand: 1.3,
        label: '다른 종족 구역', sub: '몬스터·이종족도 값을 부른다', tone: '#cfe8dc', mini: false
      });
      L.marks.push({ x: 36.4, y: 31.0, t: 'house', label: '다른 종족 구역', col: '#8fd0b0' });
    }
    L.items.push({ key: 'stall1', kind: 'fac', fac: 'shop', x: 28.6, y: 15.0, stand: 1.4, label: '시장 좌판', sub: '물건을 고른다', tone: '#efdcb2', mini: false });
    L.facs.push({ kind: 'shop', name: '시장 좌판' });

    L.actors.push({ kind: 'build', build: { type: 'board', seed: 5 }, x: 17.2, y: 22.0, dir: 1 });
    var BOARD_N = (ST && ST.badge) || ({ elf: '숲의 의뢰잎', dwarf: '씨족 게시판', pirate: '선원 모집판', orc: '부족의 의뢰판', monster: '부락의 의뢰판', free: '연방 의뢰판' })[style] || '의뢰 · 현상금 게시판';
    L.items.push({
      key: 'board', kind: 'fac', fac: 'board', x: 18.4, y: 22.0, stand: 1.2,
      label: BOARD_N, sub: '붙은 종이를 읽는다', tone: '#f2dc9e', mini: false
    });
    L.facs.push({ kind: 'board', name: BOARD_N });
    L.marks.push({ x: 18.4, y: 22.0, t: 'board', label: '게시판' });

    /* 마차꾼 */
    L.actors.push({ kind: 'build', build: { type: 'coach' }, x: 27.4, y: 21.4, dir: 1 });
    L.marks.push({ x: 27.4, y: 21.4, t: 'coach', label: '마차' });
    L.items.push({
      key: 'coach', kind: 'fac', fac: 'coach', x: 26.2, y: 21.0, stand: 1.5,
      label: '마차꾼', sub: '마차를 빌린다 · 요금을 낸다', tone: '#f0dcb2', mini: false
    });
    L.facs.push({ kind: 'coach', name: '마차꾼' });

    /* 나무·덤불 */
    var trees = ['img/iso/tree-oak.png', 'img/iso/tree-pine.png'];
    for (var i = 0; i < 14; i++) {
      var tx = 4.4 + R() * 34, ty = 6 + R() * 31;
      if (tx > 11 && tx < 34 && ty > 10 && ty < 26) continue;
      if (L.sol.some(function (s) { return tx > s.x - 1.4 && tx < s.x + s.w + 1.4 && ty > s.y - 1.4 && ty < s.y + s.h + 1.4; })) continue;
      if (Math.abs(tx - cx) < 4.2) continue;
      L.actors.push({ kind: 'tree', src: trees[Math.floor(R() * trees.length)], x: tx, y: ty, h: 4.2 + R() * 2.4, dir: 1, a: .97 });
    }
    for (var k = 0; k < 12; k++) {
      var bx2 = 4.4 + R() * 33, by2 = 5 + R() * 30;
      if (bx2 > 12 && bx2 < 33 && by2 > 11 && by2 < 25) continue;
      if (L.sol.some(function (s) { return bx2 > s.x - .6 && bx2 < s.x + s.w + .6 && by2 > s.y - .6 && by2 < s.y + s.h + .6; })) continue;
      L.actors.push({ kind: 'bush', src: 'img/iso/bush.png', x: bx2, y: by2, h: .65 + R() * .45, dir: 1, a: .93 });
    }
    L.pave.push({ x: 4.4, y: 28.6, w: 8.4, h: 9.4, kind: 'dirt' });
    L.pave.push({ x: 33.0, y: 24.4, w: 7.0, h: 8.0, kind: 'dirt' });

    /* 사람들: 마을 성격에 맞는 종족 그림 */
    var GS = (ST && ST.guardSrc) || 'img/npc/npc-guard.png';
    var ROSTER0 = {
      elf: ['img/iso/elf-m.png', 'img/iso/elf-f.png', 'img/iso/elf-m.png', 'img/iso/elf-m.png', 'img/iso/elf-f.png', 'img/iso/elf-guard.png', 'img/iso/elf-guard.png', 'img/iso/elf-m.png'],
      dwarf: ['img/iso/dwarf-m.png', 'img/iso/dwarf-guard.png', 'img/iso/dwarf-m.png', 'img/iso/dwarf-m.png', 'img/iso/dwarf-m.png', 'img/iso/dwarf-guard.png', 'img/iso/dwarf-guard.png', 'img/iso/dwarf-m.png'],
      pirate: ['img/iso/pirate-sailor.png', 'img/btl/pirate-f.png', 'img/btl/peddler.png', 'img/btl/peddler.png', 'img/btl/pirate.png', 'img/iso/pirate-sailor.png', 'img/iso/pirate-sailor.png', 'img/btl/pirate.png'],
      orc: ['img/iso/orc-m.png', 'img/iso/orc-f.png', 'img/iso/goblin-vendor.png', 'img/iso/goblin-vendor.png', 'img/iso/orc-f.png', 'img/iso/orc-guard.png', 'img/iso/orc-guard.png', 'img/iso/orc-m.png'],
      monster: ['img/iso/orc-m.png', 'img/iso/goblin-vendor.png', 'img/iso/goblin-vendor.png', 'img/iso/orc-f.png', 'img/iso/bone-guard.png', 'img/iso/orc-guard.png', 'img/iso/bone-guard.png', 'img/iso/ogre-smith.png'],
      free: ['img/btl/villager-m.png', 'img/iso/elf-m.png', 'img/iso/goblin-vendor.png', 'img/iso/dwarf-m.png', 'img/iso/orc-f.png', 'img/iso/free-warden.png', 'img/iso/free-warden.png', 'img/iso/ogre-smith.png']
    }[style] || null;
    var ROSTER = (ST && ST.roster) ? ST.roster : ROSTER0;
    var HS = (ST && ST.roster) ? 1.78 : ({ elf: 1.95, dwarf: 1.42, pirate: 1.76, orc: 1.95, monster: 1.9, free: 1.75 }[style] || 1.7);
    var npcs = [
      { id: 'npc-towner1', role: 'villager', src: 'img/btl/villager-m.png', h: 1.7, home: [19.4, 16.0], wander: 5.5 },
      { id: 'npc-towner2', role: 'villager', src: 'img/btl/villager-f.png', h: 1.68, home: [26.6, 12.4], wander: 5 },
      { id: 'npc-merchant1', role: 'merchant', src: 'img/btl/peddler.png', h: 1.74, home: [27.4, 15.2], wander: 1.1 },
      { id: 'npc-merchant2', role: 'merchant', src: 'img/btl/peddler.png', h: 1.72, home: [16.6, 20.6], wander: 1.0 },
      { id: 'npc-pilgrim1', role: 'pilgrim', src: 'img/btl/villager-f.png', h: 1.7, home: [27.6, 23.2], wander: 3.2 },
      { id: 'npc-guard1', role: 'guard', src: GS, h: 1.8, home: [24.6, 6.4], wander: 2.4 },
      { id: 'npc-guard2', role: 'guard', src: GS, h: 1.8, home: [13.2, 15.4], wander: 6.5 },
      { id: 'npc-coach', role: 'traveller', src: 'img/btl/villager-m.png', h: 1.74, home: [25.8, 20.8], wander: .6 }
    ];
    if (ROSTER) npcs.forEach(function (n, i) { n.src = ROSTER[i] || n.src; n.h = HS; });
    /* 사람 마을에도 다른 종족이 섞여 산다 (마을마다 제각각) */
    var MINOR = null;
    if (!ST) {
      var mh = hash('minor|' + place) % 100;
      if (mh < 62) {
        var who = [
          { src: 'img/iso/elf-m.png', h: 1.95, label: '엘프 약초꾼', line: '귀를 가리고 살아요. 그래도 이 마을 사람들이 나쁘진 않아요.' },
          { src: 'img/iso/dwarf-m.png', h: 1.44, label: '드워프 대장장이', line: '인간 쇠는 무르지만, 값은 정확하지. 그거면 됐어.' },
          { src: 'img/iso/orc-f.png', h: 1.92, label: '오크 일꾼', line: '여기선 힘만 쓰면 굶지 않아. 눈빛은 아직 차갑지만.' },
          { src: 'img/iso/elf-guard.png', h: 1.92, label: '반혈 사냥꾼', line: '어느 쪽도 아니라고들 해요. 그래서 여기서 살아요.' }
        ][mh % 4];
        MINOR = { idx: 4 + (mh % 3), who: who };
      }
    }
    if (MINOR) {
      var nn2 = npcs[MINOR.idx];
      nn2.src = MINOR.who.src; nn2.h = MINOR.who.h; nn2.minor = MINOR.who;
    }
    /* 종족 마을의 족장·어른 */
    if (ST && ST.chief) {
      var ch = npcs[0];
      ch.chief = ST.chief;
      if (ROSTER) { ch.src = ROSTER[0] || ch.src; ch.h = HS; }
    }
    npcs.forEach(function (n) {
      var nm = (window.rtWordFor ? rtWordFor(place, n.role) : null) || ({ villager: '마을 사람', merchant: '행상인', pilgrim: '순례자', guard: '순찰 경비병', traveller: '마차꾼' })[n.role] || '사람';
      if (n.minor) nm = n.minor.label;
      if (n.chief) nm = n.chief;
      var it = {
        key: 'npc|' + n.id, kind: 'npc', id: n.id, role: n.role, x: n.home[0], y: n.home[1],
        stand: 1.5, label: nm, sub: n.chief ? '족장 · 마을의 어른' : '말을 건다', tone: '#dfe8f2', mini: false, w: 1, d: 1, minor: n.minor || null, chief: n.chief || null
      };
      L.items.push(it);
      var ac = {
        kind: 'npc', src: n.src, x: n.home[0], y: n.home[1], h: n.h, dir: 1,
        wander: n.wander, speed: n.wander > 3 ? .62 : .3, moving: 0, phase: 0,
        home: { x: n.home[0], y: n.home[1] }, key: n.id
      };
      L.actors.push(ac);
      it.followKey = n.id;
    });
    if (L.water) { L.items.push({ key: 'water', kind: 'fac', fac: 'dock', x: 37.4, y: 38.2, stand: 1.6, label: '부두', sub: '낚시 · 뱃길', tone: '#cfe6ef', mini: false }); L.marks.push({ x: 37.8, y: 37.4, t: 'board', label: '부두' }); }
    L.marks.push({ x: 24.6, y: 6.4, t: 'npc', label: (window.rtWordFor ? rtWordFor(place, 'guard') : '경비병') });
    L.marks.push({ x: 13.2, y: 15.4, t: 'npc', label: (window.rtWordFor ? rtWordFor(place, 'guard') : '경비병') });

    CACHE[place] = L;
    return L;
  }

  /* ── 자유 도시 연방: 마을마다 다른 살림 ────────────
     광산 자유지엔 광석 더미와 수레, 숲 교역지엔 나무와 등불,
     폐허 교역지엔 무너진 벽과 잔해, 교역 초소엔 천막과 모닥불. */
  function themeDecor(theme, L, R) {
    if (!theme) return;
    function prop(art, x, y) { L.actors.push({ kind: 'build', build: { type: 'stall', art: art }, x: x, y: y, dir: 1 }); }
    if (theme === 'mine') {
      [[8.6, 8.2], [9.6, 33.6], [38.2, 14.2], [6.4, 20.2], [37.0, 27.2]].forEach(function (p, i) {
        prop(i % 2 ? 'rock_ore' : (i === 2 ? 'rock_crystal' : 'rock_a'), p[0], p[1]);
      });
      prop('crate', 12.2, 28.0); prop('barrel', 30.0, 26.4);
      L.marks.push({ x: 9.1, y: 8.4, t: 'board', label: '광석 더미' });
    } else if (theme === 'port') {
      [[34.6, 30.0], [35.8, 33.2], [33.6, 35.6], [8.0, 9.0]].forEach(function (p, i) { prop(i % 2 ? 'barrel' : 'crate', p[0], p[1]); });
      L.actors.push({ kind: 'build', build: { type: 'stall', art: 'pirate_ship' }, x: 34.0, y: 41.0, dir: 1 });
      L.marks.push({ x: 34.4, y: 39.6, t: 'board', label: '배' });
      /* 강나루: 마을 아래쪽에 물길을 내고 배를 띄운다 */
      if (!L.water) L.water = [];
      L.water.push({ x: 12.0, y: 38.6, r: 5.2 });
      L.actors.push({ kind: 'build', build: { type: 'boat' }, x: 10.4, y: 37.6, dir: 1 });
      L.items.push({ key: 'water2', kind: 'fac', fac: 'dock', x: 12.0, y: 36.4, stand: 1.6, label: '나루', sub: '낚시 · 뱃길', tone: '#cfe6ef', mini: false });
      L.marks.push({ x: 12.0, y: 35.8, t: 'board', label: '나루' });
    } else if (theme === 'forest') {
      [[6.8, 12.4], [7.8, 17.0], [36.8, 8.4], [38.0, 21.0], [10.4, 33.0]].forEach(function (p, i) {
        L.actors.push({ kind: 'tree', src: i % 2 ? 'img/iso/tree-oak.png' : 'img/iso/tree-pine.png', x: p[0], y: p[1], h: 4.4 + R() * 2.2, dir: 1, a: .96 });
      });
      prop('elf_lamp', 9.2, 14.2); prop('elf_lamp', 36.0, 26.0);
    } else if (theme === 'ruin') {
      [[8.0, 8.0], [36.8, 8.6], [8.2, 30.2], [37.2, 29.4]].forEach(function (p) {
        L.actors.push({ kind: 'build', build: { type: 'wall', len: 3.4, h: 1.25, axis: (p[0] > 20 ? 'y' : 'x'), tex: 'stone' }, x: p[0], y: p[1], dir: 1 });
      });
      [[10.6, 9.2], [34.0, 10.0], [11.4, 31.0], [35.2, 31.8]].forEach(function (p, i) { prop(i % 2 ? 'rock_b' : 'rock_a', p[0], p[1]); });
      prop('crate', 12.4, 28.6);
    } else if (theme === 'camp') {
      [[9.0, 10.0], [36.4, 10.8], [9.6, 29.6], [35.6, 28.8]].forEach(function (p) {
        L.actors.push({ kind: 'build', build: { type: 'stall', art: 'orc_hut' }, x: p[0], y: p[1], dir: 1 });
      });
      prop('orc_bonfire', 12.4, 12.0); prop('orc_bonfire', 33.0, 27.0);
      prop('orc_totem', 11.8, 27.6);
    } else if (theme === 'temple') {
      prop('elf_shrine', 8.4, 11.0); prop('elf_lamp', 34.4, 10.2); prop('elf_lamp', 9.8, 27.4);
      prop('board', 33.2, 27.8);
    } else if (theme === 'monastery') {
      prop('well', 9.2, 11.8); prop('elf_lamp', 35.0, 11.0); prop('elf_lamp', 10.0, 28.2);
      L.actors.push({ kind: 'tree', src: 'img/iso/tree-pine.png', x: 36.4, y: 31.0, h: 5.2, dir: 1, a: .96 });
    } else if (theme === 'pagoda') {
      prop('board', 9.2, 11.4); prop('elf_lamp', 35.2, 11.2); prop('crate', 10.2, 28.0);
      L.actors.push({ kind: 'tree', src: 'img/iso/tree-oak.png', x: 37.0, y: 32.0, h: 4.8, dir: 1, a: .96 });
    } else if (theme === 'fort') {
      prop('guardpost', 9.0, 9.2); prop('guardpost', 36.0, 9.4);
      prop('rack', 12.0, 12.4); prop('barrel', 34.0, 27.4); prop('crate', 12.6, 27.2);
    } else if (theme === 'town') {
      prop('stall', 9.2, 10.2); prop('stall2', 35.4, 10.6);
    } else if (theme === 'village') {
      prop('barrel', 10.2, 12.0); prop('crate', 34.2, 12.2); prop('stall', 9.4, 27.6);
    }
  }

  /* ── 화면 ───────────────────────────────────── */
  var SCN = null;
  function scene(place) {
    var L = build(place);
    var items = L.items.map(function (x) { var c = {}; for (var k in x) c[k] = x[k]; return c; });
    var actors = L.actors.map(function (x) { var c = {}; for (var k in x) c[k] = x[k]; return c; });
    var byKey = {};
    actors.forEach(function (a) { if (a.key) byKey[a.key] = a; });
    items.forEach(function (it) { if (it.followKey && byKey[it.followKey]) it.follow = byKey[it.followKey]; });
    var gate = L.gate;
    var save = (UI.tmPos && UI.tmPos[place]) || null;
    var entry = UI.tmEntry;
    UI.tmEntry = 0;
    var start = save || { x: gate.x, y: gate.y + 8.2 };
    if (entry === 'gate') { start = { x: gate.x, y: gate.y + 8.2 }; }
    if (window.attachSecrets) attachSecrets(items, 'town', place, L.W, L.H);
    return {
      W: L.W, H: L.H, items: items, actors: actors, pave: L.pave, water: L.water,
      marks: L.marks, start: { x: start.x, y: start.y }, facs: L.facs, sol: L.sol,
      style: L.style, groundTex: L.groundTex, groundTex2: L.groundTex2, backdrop: L.backdrop
    };
  }

  function partyMembers() {
    var out = [];
    try {
      (G.party || []).slice(0, 2).forEach(function (id, i) {
        var c = (window.COMPS && COMPS[id]) || null;
        if (c && c.fig) out.push({ src: c.fig, h: 1.72, gap: 1.05 + i * .85, dir: 1 });
      });
    } catch (e) { }
    if (!out.length) out.push({ src: 'img/btl/ally-archer.png', h: 1.72, gap: 1.05, dir: 1 });
    return out;
  }

  function tpl(sc) {
    var place = G.place, r = REG[place] || { name: '마을' };
    if (window.ISOBUILD && ISOBUILD.preload) ISOBUILD.preload();
    var d = scene(place);
    var night = isNight();
    var light = night ? 'night' : (G.hour < 8 ? 'dawn' : (G.hour >= 17 ? 'dusk' : 'day'));
    var hour = hourWordC();
    var html = '<div class="isowrap">' +
      '<section class="isostage" id="isoStage" data-light="' + light + '">' +
      '<div class="isoplate" id="isoPlate" style="max-width:62%">' +
      '<span class="k">' + (night ? '밤' : '낮') + '의 ' + es((window.tmKindOf && tmKindOf(place)) || '마을') + '</span>' +
      '<b>' + es(r.name) + '</b>' +
      '<span class="d">' + G.day + '일째 · ' + hour + ' · ' + es(G.weather || '맑음') + ' · 건물 <i>' + d.facs.length + '</i>곳</span></div>' +
      '<div class="isohelp isoui" id="isoHelp">건물 문 앞을 짚으면 그리로 걸어가 시설이 열린다</div>' +
      '<div class="isoengage isoui" id="isoEngage"></div>' +
      '</section>' + sideHtml(place, r, d, light) + '</div>';
    sc.innerHTML = html;
    SCN = ISO.mount({
      stage: document.getElementById('isoStage'),
      mode: 'town', region: place, w: d.W, h: d.H,
      start: d.start, items: d.items, actors: d.actors, water: d.water,
      pave: d.pave, marks: d.marks, night: night, dusk: light === 'dusk',
      groundTex: d.groundTex, groundTex2: d.groundTex2, backdrop: d.backdrop, darkGround: d.darkGround,
      light: light, weather: G.weather, clock: 1, speed: 4.0, labels: true,
      party: { members: partyMembers() },
      onItem: function (it) { arriveAt(it); },
      onGround: function (x, y) { },
      onArrive: function (x, y) { if (UI.tmPos) UI.tmPos[place] = { x: x, y: y }; },
      onTick: function (s, dt) { tickTown(s, dt); }
    });
    pushMarks();
  }
  function hourWordC() {
    var h = (G && G.hour !== undefined) ? G.hour : 12;
    if (h >= 5 && h < 10) return '아침';
    if (h >= 10 && h < 17) return '낮';
    if (h >= 17 && h < 20) return '저녁';
    return '밤';
  }
  function pushMarks() {
    if (!SCN || !window.ISO) return;
    var L = build(G.place);
    var marks = L.marks.slice();
    /* 진행 중인 이야기·의뢰 */
    var n = (window.curNode ? curNode() : null);
    if (n && n.place === G.place) marks.push({ x: 25, y: 26.6, t: 'quest', label: '이야기' });
    if (G.board && G.board.some(function (b) { return b.done && b.taken; }))
      marks.push({ x: 21.4, y: 29.6, t: 'quest', label: '받을 보상', col: '#ffe08a' });
    ISO.setMarks(marks);
  }

  /* 걸어 다니는 주민·경비병이 제자리에 있는 물건 표식을 따라가게 한다 */
  function tickTown(s, dt) {
    var items = s.items, actors = s.actors;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.follow) { it.x = it.follow.x; it.y = it.follow.y; }
    }
    /* 성벽·건물에 막힌다 */
    var p = s.party;
    p.x = cl(p.x, 5.0, s.W - 4.6); p.y = cl(p.y, 5.2, s.H - 3.2);
    var L = build(G.place);
    for (var k = 0; k < L.sol.length; k++) {
      var r0 = L.sol[k];
      if (p.x > r0.x - .35 && p.x < r0.x + r0.w + .35 && p.y > r0.y - .35 && p.y < r0.y + r0.h + .35) {
        var dL = Math.abs(p.x - (r0.x - .35)), dR = Math.abs((r0.x + r0.w + .35) - p.x);
        var dB = Math.abs(p.y - (r0.y - .35)), dT = Math.abs((r0.y + r0.h + .35) - p.y);
        var mn = Math.min(dL, dR, dB, dT);
        if (mn === dL) p.x = r0.x - .4; else if (mn === dR) p.x = r0.x + r0.w + .4;
        else if (mn === dB) p.y = r0.y - .4; else p.y = r0.y + r0.h + .4;
      }
    }
  }

  function sideHtml(place, r, d, light) {
    var rows = d.facs.map(function (f) {
      return '<button class="isorow" onclick="ACT.tmFacGo(\'' + f.kind + '\')">' +
        '<span class="facic">' + facGlyph(f.kind) + '</span>' +
        '<span class="nm">' + es(f.name) + '<i>' + facSub(f.kind, place) + '</i></span>' +
        '<span class="go">들어간다</span></button>';
    }).join('');
    var e = window.eff ? eff() : { hp: 100, mp: 30 };
    return '<aside class="isoside">' +
      '<div class="isosh"><span class="k">' + es(d.kind) + '</span>' +
      '<h3>' + es(r.name) + '</h3>' +
      '<div class="isorem"><b>' + d.facs.length + '</b><span>들어갈 곳</span><em>' + hourWordC() + ' · ' + es(G.weather || '맑음') + '</em></div></div>' +
      '<div class="isosec">문을 두드린다</div>' + (rows || '<div class="isoempty">열린 곳이 없다</div>') +
      '<div class="isosec">내 몸</div><div class="isobars">' +
      bar('hp', '체력', G.hp, e.hp) + bar('mp', '마력', G.mp || 0, e.mp) + bar('hg', '배부름', G.hunger || 0, 100) +
      '</div>' + regionActs(place, r) +
      '<div class="isobtns"><div class="grid2"><button class="btn sm" onclick="ACT.tmPeople()">마을 사람들</button>' +
      '<button class="btn sm" onclick="A(\'tmTravel\')">길 떠나기</button></div>' +
      '<button class="btn ghost wide sm mt6" onclick="ACT.tmLeave()">성문 밖 들판으로</button></div></aside>';
  }
  function chiefLine(style) {
    return ({
      elf: '숲은 오래 기억한다. 네가 무엇을 하든 잎이 보고 있지.',
      dwarf: '돌은 거짓말을 하지 않는다. 네 일도 그렇게 하라.',
      pirate: '내 배에 오르려면 값을 내든지, 목숨을 걸든지 해라.',
      orc: '힘을 보여라. 말은 그다음이다.',
      monster: '사람은 문 앞에서 막힌다. 하지만 같은 부락 것이면 내 식구다.',
      free: '이 문에는 나라가 없다. 다투지만 않으면 누구든 손님이다.'
    })[style] || '천천히 둘러보게.';
  }
  function raceStance(place) {
    var T = window.rtPlaceStyle && rtPlaceStyle(place);
    if (T) {
      if (T.style === 'monster') return '마물의 부락 · 사람은 경계하고, 몬스터는 같은 식구로 받는다.';
      if (T.fare === 'free') return '모든 종족과 몬스터가 값을 부르는 땅 · 문에서 종족을 묻지 않는다.';
      return T.guardName + '이 문을 지킨다 · 이종족에게는 눈이 날카롭다.';
    }
    if (window.KINGDOM_BY_REGION && KINGDOM_BY_REGION[place] === 'jayu') return '자유 도시 연방 · 모든 종족이 드나든다.';
    return '사람의 마을 · 이종족은 눈에 띄고, 몬스터는 문 앞에서 막힌다.';
  }
  function facGlyph(k) {
    return ({ inn: '⌂', shop: '▤', forge: '⚒', kitchen: '♨', hall: '⚑', temple: '☩', board: '▥', coach: '◎', dock: '≈', store: '▣' })[k] || '◆';
  }
  function facSub(k, place) {
    var r = REG[place] || {};
    return ({
      inn: '잠 · 휴식 ' + (r.inn || 10) + '금화', shop: '사고팔기', forge: '제작 · 수리',
      kitchen: '요리 · 재료', hall: '살림 · 민심', temple: '기도 · 회복', board: '의뢰 · 현상금',
      coach: '마차로 먼 길', dock: '낚시 · 뱃길', store: '짐 보관'
    })[k] || '문을 연다';
  }
  function bar(cls, label, cur, max) {
    var p = Math.round(cl((cur || 0) / Math.max(1, max) * 100, 0, 100));
    return '<div class="isob"><span>' + label + '</span><i><b class="' + cls + '" style="width:' + p + '%"></b></i><em>' + Math.round(cur || 0) + '</em></div>';
  }
  function regionActs(place, r) {
    var b = [], g = [];
    var n = (window.curNode ? curNode() : null);
    if (n && n.place === place) b.push('<button class="btn gold wide sm" onclick="go(\'story\')">이야기 계속 · ' + es(n.title) + '</button>');
    var sides = (window.SIDE || []).filter(function (s) { return s.place === place && (!s.showIf || cond(s.showIf)) && !(s.repeat ? false : G.seen[s.id]); });
    sides.slice(0, 2).forEach(function (s2) {
      b.push('<button class="btn ghost wide sm" onclick="enterStory(\'' + s2.id + '\',{side:1})">곁길 · ' + es(s2.title) + '</button>');
    });
    if (r.fish && r.fish.length) g.push('<button class="btn ghost sm" onclick="go(\'fish\')">낚시</button>');
    g.push('<button class="btn ghost sm" onclick="go(\'board\')">의뢰</button>');
    g.push('<button class="btn ghost sm" onclick="go(\'bounty\')">현상금</button>');
    g.push('<button class="btn ghost sm" onclick="A(\'towerEnter\',1)">시련의 탑</button>');
    return '<div class="isoempty" style="padding:3px 2px 7px">' + es(raceStance(place)) + '</div>' +
      '<div class="isosec">이 땅에서</div>' + (b.length ? '<div class="isoblk">' + b.join('') + '</div>' : '') +
      '<div class="grid2" style="gap:5px">' + g.join('') + '</div>';
  }

  /* ── 다가가기 ───────────────────────────────── */
  function arriveAt(it) {
    if (!it) return;
    if (it.kind === 'fac') {
      if (it.fac === 'gate') { ACT.tmLeave(); return; }
      if (it.fac === 'coach') { coachOpen(); return; }
      if (it.fac === 'board') { go('tmboard'); return; }
      if (it.fac === 'train') { try { sfx('door'); } catch (e) { } UI.insideKind = 'train'; UI.insideName = it.label || '교습소'; go('inside'); return; }
      enterFac(it.fac, it.label);
      return;
    }
    if (it.kind === 'secret') { if (window.ACT.secretOpen) ACT.secretOpen(it); return; }
    if (it.kind === 'plot' || it.kind === 'plan') { ACT.myTownPlan(); return; }
    if (it.kind === 'found') { ACT.foundTown(); return; }
    if (it.kind === 'npc') {
      try { window.__v42talked = 1; } catch (e) { }
      var L0 = build(G.place);
      var style = L0.style || 'human';
      var LINES = {
        elf: ['잎이 오늘 유난히 떨린다. 무슨 일이 있으려나.', '숲은 낯선 이를 오래 기억한다오.', '활을 다루면 숲이 길을 열어 주지.', '인간 마을은 급해서 싫어. 여긴 느려서 좋아.'],
        dwarf: ['쇠가 잘 붙는 날이오. 화로에 불이 좋아.', '돌은 거짓말을 하지 않는다. 사람은 하지.', '표면 사람은 믿기 어렵지만, 값은 정확히 받지.', '수염을 다듬는 동안 이 이야기를 하세.'],
        pirate: ['닻을 올릴 때가 됐군. 바람이 좋아.', '법은 저 바다 건너에 두고 왔어.', '장물이면 값이 싸지. 출처는 묻지 마.', '검문? 여기선 통행료 대신 술 한 잔이면 돼.'],
        orc: ['힘을 보여야 말이 통하지. 그게 우리 법이야.', '투기장에서 이기면 고기 두 배, 지면 뼈 하나.', '인간은 약하다지만 대장간은 부럽지.', '달이 뜨면 사냥이 시작된다.'],
        monster: ['뼈를 씹으면 이가 튼튼해진다.', '투기장에서 이기면 고기가 두 배다.', '사람 냄새가 나는군. 새로 왔나?', '족장은 저 뼈 움막에 있다. 조심해서 들어가.'],
        free: ['여기선 종족을 묻지 않소. 값만 정확하면 되오.', '엘프 약초도, 드워프 쇠도, 고블린 장물도 다 있어.', '성문에 깃발이 없는 이유? 어느 나라도 이 문을 정하지 못했지.', '수배자도 이름을 버리면 받아 주오. 대신 다투면 안 되지.']
      };
      var pool = LINES[style] || ['오늘 장에 사람이 많소.', '성문 검문이 깐깐해졌다오.', '요즘 들에서 짐승이 늘었어.', '마차를 부르면 먼 길도 하루면 가오.'];
      var line = pool;
      if (it.minor) line = [it.minor.line, it.minor.line];
      if (it.chief) line = [chiefLine(style), chiefLine(style)];
      var role = it.role || 'villager';
      if (/도적|강도|산적/.test(it.label || '')) role = 'raider';
      npcOpen(it.id, {
        role: role, name: it.label, place: G.place, placeName: (REG[G.place] && REG[G.place].name) || '',
        line: line[hash(it.id + G.day) % line.length]
      });
      return;
    }
  }
  function enterFac(kind, name) {
    /* 문 앞에 서서 안으로 들어간다 */
    try { sfx('door'); } catch (e) { }
    UI.insideKind = kind;
    UI.insideName = name || '';
    go('inside');
  }

  ACT.tmFacGo = function (kind) {
    for (var i = 0; i < SCN.items.length; i++) {
      var it = SCN.items[i];
      if (it.kind === 'fac' && it.fac === kind) {
        SCN.pending = it;
        var p = SCN.party, dx = p.x - it.x, dy = p.y - it.y, dd = Math.hypot(dx, dy) || 1;
        SCN.tx = cl(it.x + dx / dd * 1.35, 1, SCN.W - 1);
        SCN.ty = cl(it.y + dy / dd * 1.35, 1, SCN.H - 1);
        return;
      }
    }
  };
  ACT.tmPeople = function () { go('village'); };
  ACT.tmCoachOpen = function () { coachOpen(); };
  ACT.tmNpcTest = function (id) { npcOpen(id || 'npc-towner1', { role: 'villager', name: '마을 사람', place: G.place }); };
  ACT.tmLeave = function () {
    UI.tmEntry = 0;
    var T = (window.rtPlaceStyle && rtPlaceStyle(G.place)) || null;
    var word = T ? (T.gate === 'elf_gate' ? '숲 관문' : T.gate === 'dwarf_gate' ? '산문' : T.gate === 'pirate_gate' ? '항구 관문' : T.gate === 'bone_gate' ? '부락 대문' : T.gate === 'free_gate' ? '열린문' : '성문') : '성문';
    toast(word + '을 지나 들판으로 나간다');
    UI.view = 'hunt';
    try { closeModal(); } catch (e) { }
    go('hunt');
  };
  function gateAsk() { ACT.tmLeave(); }

  /* ── 마차꾼 ─────────────────────────────────── */
  function dests() {
    var out = [];
    var L = (window.BIGMAP && BIGMAP.list) || [];
    var from = (window.BIGMAP && BIGMAP.byId) ? BIGMAP.byId[G.place] : null;
    if (!from) return out;
    L.forEach(function (r) {
      if (!r || r.id === from.id) return;
      var dist = Math.hypot(r.x - from.x, r.y - from.y);
      if (dist > 260) return;
      var known = (window.seenSet ? seenSet()[r.id] : 1);
      out.push({ id: r.id, name: known ? r.name : '이름을 모르는 땅', dist: dist, lv: r.lv, known: known });
    });
    out.sort(function (a, b) { return a.dist - b.dist; });
    return out.slice(0, 8);
  }
  function coachFee(km) { return Math.max(6, Math.round(km * 0.55)); }
  function coachOpen() {
    var list = dests();
    var rows = list.map(function (d, i) {
      var fee = coachFee(d.dist);
      var can = G.gold >= fee;
      return '<div class="coachrow"><div class="grow"><b>' + es(d.name) + '</b>' +
        '<span class="small">' + Math.round(d.dist / 2.5) + '리 · 위험 ' + d.lv + '단계</span></div>' +
        '<span class="fee">' + fee + '금화</span>' +
        '<button class="btn sm ' + (can ? '' : 'ghost') + '" onclick="ACT.tmCoachGo(\'' + d.id + '\')">' + (can ? '탄다' : '돈이 모자란다') + '</button></div>';
    }).join('');
    modal('<div class="coachw"><div class="sechead"><span>마차꾼 · 먼 길</span></div>' +
      '<h3>“말이 쉬고 있소. 값을 치르면 함께 가겠소.”</h3>' +
      '<div class="small">마차를 타면 걸어가는 것보다 훨씬 빠르고 몸도 덜 지친다. 값은 거리에 따라 받는다. 걸어가면 여러 날 걸릴 땅도 마차면 하루면 닿는다.</div>' +
      '<div class="coachlist">' + (rows || '<div class="isoempty">지금 다닐 만한 곳이 없다</div>') + '</div>' +
      '<div class="small mt8">가진 돈 · ' + num(G.gold) + '금화</div>' +
      '<button class="btn ghost wide mt10" onclick="closeModal()">나중에</button></div>');
  }
  ACT.tmCoachGo = function (id) {
    var list = dests(), d = null;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) d = list[i];
    if (!d) return;
    var fee = coachFee(d.dist);
    if (G.gold < fee) { toast('값이 모자란다 · ' + fee + '금화가 든다. 걸어가야 한다'); return; }
    gold(-fee);
    var hours = Math.max(2, Math.round(d.dist / 40));
    advance(hours);
    G.fatigue = cl((G.fatigue || 0) - 20, 0, 100);
    try { unlockRegion(id); } catch (e) { }
    G.place = id;
    UI.tmPos = {};
    closeModal();
    if (window.autoSave) autoSave();
    toast(d.name + '에 닿았다 · 마차 삯 ' + fee + '금화');
    UI.tmEntry = 'gate';
    go('region');
  };

  /* ── 화면 등록 ─────────────────────────────── */
  var oldRegion = VIEWS.region;
  VIEWS.region = function (sc) {
    if (!isTown(G.place)) { if (oldRegion) return oldRegion(sc); return; }
    if (UI.tmTab === '글 목록') { if (oldRegion) { oldRegion(sc); return; } }
    tpl(sc);
  };
  var oldVillage = VIEWS.village;
  VIEWS.village = function (sc) {
    if (oldVillage) oldVillage(sc);
  };

  /* 화면을 떠나면 걷던 화면을 지운다 */
  var oldRender = render;
  render = function () {
    oldRender();
    var on = UI.view === 'region' && isTown(G.place);
    if (!on && SCN) { try { if (window.ISO && ISO.scene() === SCN) ISO.unmount(); } catch (e) { } SCN = null; }
    try {
      var host = document.getElementById('minimapHost');
      if (host) host.style.display = (on || UI.view === 'hunt') ? 'none' : '';
    } catch (e) { }
  };

  window.tmKindOf = function (place) {
    var T = (window.TMK && TMK.TYPES && TMK.TYPES[place]) || null;
    return (T && T.kind) || '마을';
  };
  window.tmSceneOf = scene;
  window.tmClearCache = function (place) { try { delete CACHE[place]; } catch (e) { CACHE[place] = null; } };
  window.tmRefresh = function () { if (UI.view === 'region' && isTown(G.place)) render(); };
})();
