/* ── 들판·사냥터: 워테일즈식으로 비스듬히 내려다보는 들판 ─────────
   땅을 비스듬히 내려다보는 화면 위를 일행이 짐수레와 함께 걸어 다니고,
   길 위의 행상인·경비병·여행자·강도·짐승도 제 갈 길을 간다.
   땅을 짚으면 그리로 걷고, 무엇을 짚으면 그 앞까지 걸어가 채집·사냥·
   대화·굴 입장이 이어진다. 오른쪽 위에는 곁지도가 있다. */
(function () {
  'use strict';

  var CRE_H = { wolf: 1.05, bear: 1.75, boar: 1.0, deer: 1.6, hare: 0.45, falcon: 0.5, goblin: 1.2, raider: 1.75, skeleton: 1.6, ghost: 1.75, golem: 2.1, dragon: 2.9, treant: 2.7, slime: 0.7, spider: 0.6 };
  /* v51: 새로 그린 그림도 제 키로 선다 (표에 없으면 사람 키 — 예전에는 38미터였다) */
  function creH(art) {
    var H = (window.V51D && V51D.H) || {};
    var h = CRE_H[art] != null ? CRE_H[art] : H[art];
    return h == null ? 1.7 : h;
  }
  /* 그림 이름(갈래)으로도 — v51의 그림표를 거쳐 키를 찾는다 */
  function creHArt(art) {
    return creH(window.V51 && V51.figKey ? V51.figKey(art) : art);
  }
  var PROP = {
    herb: { src: 'img/field/herb.webp', n: '약초밭', act: '캔다', h: 0.7 },
    wood: { src: 'img/field/stump.webp', n: '벌목터', act: '벤다', h: 0.6 },
    ore: { src: 'img/field/ore.webp', n: '바위·광맥', act: '캔다', h: 0.95 },
    food: { src: 'img/field/berry.webp', n: '열매덤불', act: '딴다', h: 0.7 },
    mushroom: { src: 'img/field/mushroom.webp', n: '버섯무리', act: '딴다', h: 0.5 },
    lair: { src: 'img/field/cave.webp', n: '굴', act: '들어간다', h: 1.5 }
  };
  var KIND_W = { mob: '몬스터', hunt: '사냥감', wild: '야생' };
  var TREE = { forest: ['iso/tree-oak', 'iso/tree-pine'], plains: ['iso/tree-oak'], steppe: ['iso/tree-oak'], snow: ['iso/tree-pine'], swamp: ['art/prop-tree'], ash: ['art/prop-tree'], tomb: ['art/prop-tree'], ruin: ['art/prop-tree'], canyon: ['iso/rock'], peaks: ['iso/tree-pine'], coast: ['iso/tree-oak'], lake: ['iso/tree-pine'], fortress: ['iso/tree-pine'], capital: ['iso/tree-oak'], temple: ['art/prop-tree'], tower: ['art/prop-tree'], village: ['iso/tree-oak'], domain: ['iso/tree-oak'], desert: ['iso/rock'],
    /* v51: 다른 세계 — 지옥·저승·심연·다른 세계에는 나무가 아니라 돌이 선다 */
    hell: ['iso/rock'], abyss: ['iso/rock'], underworld: ['iso/rock'], otherworld: ['iso/rock'],
    skyisle: ['iso/tree-pine'], dream: ['art/prop-tree'] };

  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  /* v51: 길들일 야생 동물도 제 그림·제 이름으로 (예전에는 사람으로 섰다) */
  function wildOf(id) { return ((window.V51D && V51D.WILD) || {})[id] || null; }
  function monArtOf(id) {
    var m = (window.MON && MON[id]) || null;
    if (m) return m.art;
    var w = wildOf(id);
    return w ? w.art : null;
  }
  function figOf(id) {
    if (window.btl2 && window.btl2.monFig) return window.btl2.monFig(monArtOf(id));
    return 'img/btl/raider.png';
  }
  function artOf(id) {
    if (window.btl2 && window.btl2.monFig) {
      var u = window.btl2.monFig(monArtOf(id));
      return u.replace(/^.*\//, '').replace(/\.png$/, '');
    }
    return 'raider';
  }
  function nameOf(id) {
    if (window.MON && MON[id] && MON[id].name) return MON[id].name;
    var w = wildOf(id);
    return w ? w.n : '짐승';
  }
  function josaI(n) { var t = String(n || ''), c = t.charCodeAt(t.length - 1); if (!(c >= 0xAC00 && c <= 0xD7A3)) return '이(가)'; return ((c - 0xAC00) % 28) ? '이' : '가'; }
  function hourWord() {
    var h = (G && G.hour !== undefined) ? G.hour : 12;
    if (h >= 5 && h < 10) return '아침';
    if (h >= 10 && h < 16) return '낮';
    if (h >= 16 && h < 20) return '해질녘';
    return '밤';
  }
  function posKey() { return 'hf|' + G.place; }
  /* v68: 들판 위치를 기록(G)에도 적어 새로고침·전투 복귀에도 남긴다 */
  function savedPos() {
    UI.hfPos = UI.hfPos || {};
    var k = posKey();
    return UI.hfPos[k] || ((G.hfPos && G.hfPos[k]) || null);
  }
  function storePos(x, y) {
    UI.hfPos = UI.hfPos || {};
    var k = posKey();
    UI.hfPos[k] = { x: x, y: y };
    try { G.hfPos = G.hfPos || {}; G.hfPos[k] = { x: x, y: y }; } catch (e) { }
  }
  window.hfMeanOf = function () { return UI.hfMean || 'walk'; };

  /* ── 장면 만들기 ─────────────────────────────── */
  function scene() {
    var region = G.place, r = REG[region] || { name: '들' };
    var m = (window.huntMapOf ? huntMapOf(region) : null) || { spots: [], props: [] };
    var W = 112, H = 112;   /* v42: 들판을 가로·세로 1.8배 넓혔다 (면적은 세 배 이상) */
    var items = [], actors = [];
    (m.spots || []).forEach(function (p, i) {
      var x = cl(p.x / 360 * W, 4, W - 4), y = cl((330 - p.y) / 330 * H, 5, H - 5);
      if (p.k === 'mob' || p.k === 'hunt' || p.k === 'wild') {
        /* v42: 방금 쓰러뜨린 자리는 재등장 대기(리젠) 중이면 비워 둔다 */
        try { if (window.V42 && V42.spotCooling && V42.spotCooling(region, p.k + '|' + p.id + '|' + i)) return; } catch (e) { }
        var art = artOf(p.id);
        var tp = temperOf(p.id, p.k);
        /* 사나운 개체: 같은 무리라도 저마다 성질이 달라 먼저 덤비는 이가 있다 */
        if (tp === 'guard' && p.k !== 'hunt' && Math.random() < .34) tp = 'aggro';
        items.push({
          key: p.k + '|' + p.id + '|' + i, kind: p.k, id: p.id, x: x, y: y,
          src: figOf(p.id), h: creH(art), stand: 1.7, mob: p.k !== 'wild',
          label: nameOf(p.id), sub: (KIND_W[p.k] || '') + ' · ' + ((MON[p.id] && MON[p.id].lv) || 1) + '단계 · ' + TEMPER_W[tp],
          ai: tp, home: { x: x, y: y }, spd: tp === 'timid' ? 2.5 : tp === 'aggro' ? 1.7 : 0.5,
          miniCol: p.k === 'mob' ? 'rgba(214,116,92,.9)' : p.k === 'hunt' ? 'rgba(224,190,120,.9)' : 'rgba(150,200,160,.9)'
        });
      } else {
        /* v53: 특수 고장은 그 땅의 채집물만 선다 — 지도가 남긴 약초밭·광맥 자리는 건너뛴다
           v54: 일반 고장(해안·설원·늪…)도 그 땅의 채집물이 서므로, 지도 자리를 건너뛰는 것은
           덤불조차 자라지 않는 특수 고장뿐이다 (V54.isBare) */
        var bareHere = (window.V54 && V54.isBare) ? V54.isBare(region)
          : !!(window.V53 && V53.gatherOf && V53.gatherOf(region));
        if (bareHere && p.k !== 'lair') return;
        /* v56: 그 땅의 채집물이 서는 판에서는 지도가 남긴 옛 자원 자리표(약초밭·
           광맥·열매덤불·버섯무리·벌목터)를 세우지 않는다 — 그 땅의 채집물 옆에
           옛 이름표가 하나 더 뜨는 자리였다. 벌목터는 아래에서 따로 한 번 선다. */
        if (VG && (p.k === 'herb' || p.k === 'ore' || p.k === 'food' || p.k === 'mushroom' || p.k === 'wood')) return;
        var pr = PROP[p.k]; if (!pr) return;
        items.push({
          key: p.k + '|' + i, kind: p.k, id: '', x: x, y: y, src: pr.src, h: pr.h, stand: 1.3,
          label: pr.n, sub: p.k === 'lair' ? '들어가 본다' : pr.act, tone: '#e9d9b4', miniCol: 'rgba(190,210,170,.85)'
        });
      }
    });
    /* 길 위의 사람들: 행상인·경비병·여행자·강도 */
    var R = rng2(region);
    var npcPool = [
      { src: 'img/btl/peddler.png', n: '행상인', h: 1.72, line: '좋은 물건이 들어왔소. 길에서 만나면 값이 싸지.' },
      { src: 'img/npc/npc-guard.png', n: '경비병', h: 1.78, line: '이 길은 요즘 위험하오. 밤에는 다니지 마시오.' },
      { src: 'img/btl/villager-m.png', n: '농부', h: 1.68, line: '올해는 곡식이 잘 자랐소. 다만 짐승이 늘었어.' },
      { src: 'img/btl/raider.png', n: '강도', h: 1.75, line: '……지나가라. 오늘은 운이 좋군.' },
      { src: 'img/btl/villager-f.png', n: '여행자', h: 1.7, line: '먼 길을 걸어왔소. 불 한 줌만 나눌 수 있겠소?' }
    ];
    var nn = 3 + (R() < 0.5 ? 1 : 0);
    for (var i = 0; i < nn; i++) {
      var np = npcPool[Math.floor(R() * npcPool.length)];
      var nx = 14 + R() * (W - 28), ny = 12 + R() * (H - 24);
      var it = {
        key: 'npc|' + i, kind: 'npc', id: 'n' + i, x: nx, y: ny, src: np.src, h: np.h,
        stand: 1.6, label: np.n, sub: '말을 건다', tone: '#dbe7f0', mini: false, npc: np
      };
      items.push(it);
      var npcActor = { kind: 'npc', src: np.src, x: nx, y: ny, h: np.h, wander: 4.5, speed: 0.55, dir: R() < 0.5 ? -1 : 1, moving: 0, phase: R() * 6, label: np.n, home: { x: nx, y: ny } };
      actors.push(npcActor);
      it.follow = npcActor;
    }

    /* ── 나무·바위·풀숲 ─────────────────────────────
       숲은 나무를 촘촘히 세워 울창하게 하고, 길이 될 자리(가운데
       오솔길과 관문 앞, 걸어 들어오는 자리)는 비워 둔다. 세운 나무는
       모두 짚어서 벨 수 있고, 벤 자리는 그루터기가 남는다. */
    var trees = TREE[region] || TREE.plains;
    var isForest = /forest|swamp|village|domain|park/.test(region);
    /* v42: 넓어진 들판에 나무·덤불·바위도 널리 널리 */
    var tn = isForest ? 300 : (region === 'plains' ? 60 : 86);
    var roadX = function (y) { return W * 0.5 + Math.sin(y / H * 3.14) * W * 0.1; };
    var placed = [];
    function farFrom(x, y, list, gap) {
      for (var q = 0; q < list.length; q++) {
        if (Math.hypot(list[q][0] - x, list[q][1] - y) < gap) return false;
      }
      return true;
    }
    for (var t = 0; t < tn; t++) {
      var isRock = trees[0] === 'iso/rock';
      var srcs = trees[Math.floor(R() * trees.length)];
      var tx, ty, tries = 0;
      do {
        tries++;
        var edge = R() < 0.5;
        tx = edge ? (R() < 0.5 ? 2 + R() * 11 : W - 13 + R() * 11) : 4 + R() * (W - 8);
        ty = 3 + R() * (H - 6);
      } while (tries < 24 && (
        Math.abs(tx - roadX(ty)) < (isForest ? 2.4 : 2.4) ||          /* 오솔길 비우기 */
        (ty < 12 && Math.abs(tx - W * 0.5) < 6.5) ||                   /* 들어오는 자리 */
        !farFrom(tx, ty, placed, isForest ? 1.8 : 3.0)
      ));
      placed.push([tx, ty]);
      if (isRock) {
        /* v53: 지옥의 돌은 잿빛 회색 바위가 아니라 화산 바위 */
        var hsrc = (region === 'hell') ? 'img/iso/hell-rock.png' : ('img/' + srcs + '.png');
        actors.push({ kind: 'rock', src: hsrc, x: tx, y: ty, h: (region === 'hell' ? 1.1 + R() * 1.1 : 0.9 + R() * 0.7), dir: 1, a: 0.96, solid: 1, solidR: .8 });
        continue;
      }
      var pine = /pine|prop-tree/.test(srcs) && R() < .55;
      /* v53: 지옥의 돌 자리는 화산 바위로 서고 베지 않는다 */
      var isHellRock = (region === 'hell');
      items.push({
        key: 'tree|' + t, kind: isHellRock ? 'rock' : 'tree', id: '', x: tx, y: ty, src: 'img/' + srcs + '.png',
        h: isHellRock ? (2.2 + R() * 1.8) : (4.2 + R() * 3.2), stand: 1.5,
        label: isHellRock ? '화산 바위' : (pine ? '소나무' : '참나무'),
        sub: isHellRock ? '잿불이 밴 돌' : '벌목 · 도끼로 벤다',
        tone: '#dfe9c8', miniCol: isHellRock ? 'rgba(120,86,68,.9)' : 'rgba(120,150,96,.8)',
        tree: pine ? 1 : 0, solid: 1, solidR: .5
      });
    }
    /* 덤불·바위·이끼: 숲 바닥을 채운다 */
    /* v53: 다른 세계의 땅에는 덤불이 자라지 않는다 (재밭에 초록 덤불이 서던 것) */
    var bareWorld = (window.V54 && V54.isBare) ? V54.isBare(region)
      : !!(window.V53 && V53.gatherOf && V53.gatherOf(region));
    for (var b = 0; b < (bareWorld ? 0 : (isForest ? 240 : 62)); b++) {
      var bx2 = 2 + R() * (W - 4), by2 = 2 + R() * (H - 4);
      if (Math.abs(bx2 - roadX(by2)) < 2.6) continue;
      actors.push({ kind: 'bush', src: 'img/iso/bush.png', x: bx2, y: by2, h: 0.7 + R() * 0.7, dir: 1, a: 0.92 });
    }
    var rockSrc = (window.V53 && V53.hellProps && region === 'hell') ? 'img/iso/hell-rock.png' : 'img/iso/rock.png';
    for (var rk2 = 0; rk2 < (isForest ? 26 : 14); rk2++) {
      actors.push({ kind: 'rock', src: rockSrc, x: 3 + R() * (W - 6), y: 3 + R() * (H - 6), h: 0.5 + R() * 0.9, dir: 1, a: .95 });
    }
    /* ── 채집물: 약초·열매·버섯을 곳곳에 ───────────── */
    function gameSpot(kind, n, h) {
      for (var g = 0; g < n; g++) {
        var gx2 = 3 + R() * (W - 6), gy2 = 3 + R() * (H - 6), tr = 0;
        while (tr++ < 16 && (Math.abs(gx2 - roadX(gy2)) < 1.2 || !farFrom(gx2, gy2, placed, 1.0))) {
          gx2 = 3 + R() * (W - 6); gy2 = 3 + R() * (H - 6);
        }
        placed.push([gx2, gy2]);
        var pr2 = PROP[kind];
        items.push({
          key: kind + '|g' + g, kind: kind, id: '', x: gx2, y: gy2, src: pr2.src, h: h || pr2.h,
          stand: 1.05, label: pr2.n, sub: pr2.act + ' · 자리 ' + (n - g), tone: '#e9d9b4', miniCol: 'rgba(178,214,150,.9)'
        });
      }
    }
    var gset = (r.gathers || {});
    /* v53: 특수 고장이면 그 땅의 채집물만 세운다 (재밭에 초록 약초밭이 돋지 않게) */
    var VG = (window.V53 && V53.gatherOf) ? V53.gatherOf(region) : null;
    if (VG) {
      var spots = V53.gatherSpots(region, W, H, roadX);
      /* v57: 채집물 자리를 나무·덤불·바위가 덮지 않게 그 둘레를 비운다.
         (나무는 채집물보다 먼저 서므로, 큰 나무 밑에 채집물이 들어가 이름표만
          뜨고 물건은 가려지던 자리가 있었다) */
      for (var ci = 0; ci < spots.length; ci++) {
        var sx0 = spots[ci].x, sy0 = spots[ci].y;
        for (var ii = items.length - 1; ii >= 0; ii--) {
          var itc = items[ii];
          if (itc.vreg || itc.paint || (itc.kind !== 'tree' && itc.kind !== 'rock')) continue;
          /* 나무는 잎이 넓게 덮으므로 조금 더 멀리까지 비운다 */
          if (Math.hypot(itc.x - sx0, itc.y - sy0) < (itc.kind === 'tree' ? 2.9 : 1.7)) items.splice(ii, 1);
        }
        for (var ai2 = actors.length - 1; ai2 >= 0; ai2--) {
          var ac2 = actors[ai2];
          if (ac2.hellprop) continue;
          if (Math.hypot(ac2.x - sx0, ac2.y - sy0) < 1.5) actors.splice(ai2, 1);
        }
      }
      for (var vi = 0; vi < spots.length; vi++) {
        var sp0 = spots[vi], vp = V53.propOf(region, sp0.kind);
        if (!vp) continue;
        placed.push([sp0.x, sp0.y]);
        items.push({
          key: sp0.kind + '|g' + vi, kind: sp0.kind, id: '', x: sp0.x, y: sp0.y, src: vp.src,
          h: vp.h, stand: 1.05, label: vp.n, sub: vp.act, tone: '#e9d9b4',
          miniCol: 'rgba(178,214,150,.9)', vreg: region,
          /* v56: 밤에 바닥에 묻히는 어두운 채집물은 달빛 반사광을 한 겹 받는다 */
          nightSheen: (window.V56 && V56.darkProp && V56.darkProp(sp0.kind)) ? 1 : 0
        });
      }
    }
    /* v54: 그 땅의 채집물이 서는 판(일반 고장)에서도 벌목터는 남긴다 —
       숲·항구에서 나무를 베는 자리가 사라지면 생활이 끊긴다. 특수 고장에는 두지 않는다. */
    if (VG && !bareWorld && gset.wood) {
      items.push({ key: 'wood|g0', kind: 'wood', id: '', x: W * 0.78, y: H * 0.34, src: PROP.wood.src, h: PROP.wood.h, stand: 1.2, label: PROP.wood.n, sub: PROP.wood.act, tone: '#e9d9b4', miniCol: 'rgba(190,210,170,.85)' });
      placed.push([W * 0.78, H * 0.34]);
    }
    if (!VG) gameSpot('herb', isForest ? 17 : 11, 0.65);
    if (!VG) {
      if (gset.food || /forest|plains|village|domain/.test(region)) gameSpot('food', isForest ? 11 : 8, 0.7);
      if (/forest|swamp/.test(region) || R() < .5) gameSpot('mushroom', isForest ? 9 : 4, 0.5);
      if (gset.ore || gset.stone) items.push({ key: 'ore|g0', kind: 'ore', id: '', x: W * 0.20, y: H * 0.62, src: PROP.ore.src, h: PROP.ore.h, stand: 1.2, label: PROP.ore.n, sub: PROP.ore.act, tone: '#e9d9b4', miniCol: 'rgba(190,200,180,.9)' });
      if (gset.wood) items.push({ key: 'wood|g0', kind: 'wood', id: '', x: W * 0.78, y: H * 0.34, src: PROP.wood.src, h: PROP.wood.h, stand: 1.2, label: PROP.wood.n, sub: PROP.wood.act, tone: '#e9d9b4', miniCol: 'rgba(190,210,170,.85)' });
    }
    /* v53: 지옥 들판에는 화산 바위·뾰족바위·불타는 균열을 땅에 세운다 */
    var HP = (window.V53 && V53.hellSpots) ? V53.hellSpots(region, W, H) : [];
    for (var hi = 0; hi < HP.length; hi++) {
      var hs = HP[hi];
      actors.push({
        kind: hs.vent ? 'vent' : 'rock', src: hs.src, x: hs.x, y: hs.y, h: hs.h,
        dir: R() < .5 ? 1 : -1, a: .98, solid: hs.solid, solidR: hs.solidR,
        vent: hs.vent, miniCol: hs.miniCol, hellprop: hs.kind
      });
    }
    var water = null;
    if (r.fish || /port|coast|swamp|lake/.test(region)) water = [{ x: W * 0.78, y: H * 0.22, r: 9 + R() * 4 }];

    var sp = savedPos() || { x: W * 0.5, y: 8 };
    var town = window.tmIsTown && tmIsTown(region);
    /* 마을 앞 들판: 울타리·성벽과 관문, 검문소 */
    if (town) {
      var ST = (window.rtPlaceStyle && rtPlaceStyle(region)) || null;
      var fare = (window.rtFareOf ? rtFareOf(region) : (ST ? ST.fare : 'hostile'));
      var gArt = (ST && ST.gate) || 'gate';
      var gSpan = { gate: 8.6, elf_gate: 9.2, dwarf_gate: 9.4, pirate_gate: 9.0, bone_gate: 9.2, free_gate: 9.4 }[gArt] || 8.6;
      var gh = gSpan * 0.78 / 2 - .35, gx = W * 0.5;
      var GWORD = ({ gate: '성문', elf_gate: '숲 관문', dwarf_gate: '산문', pirate_gate: '항구 관문', bone_gate: '부락 대문', free_gate: '열린문' })[gArt] || '성문';
      var wallStyle = ST ? ST.walls : 'stone';
      if (wallStyle === 'stone' || wallStyle === 'wood') {
        var wtex = wallStyle === 'wood' ? 'plank' : '';
        actors.push({ kind: 'build', build: { type: 'wall', len: (gx - gh) - 1, h: 2.4, axis: 'x', tex: wtex }, x: 1, y: 0.7, dir: 1 });
        actors.push({ kind: 'build', build: { type: 'wall', len: (W - 1) - (gx + gh), h: 2.4, axis: 'x', tex: wtex }, x: gx + gh, y: 0.7, dir: 1 });
      } else if (wallStyle === 'tree') {
        for (var wt = 0; wt < 16; wt++) {
          var wx = 1 + wt * (W - 2) / 15;
          if (Math.abs(wx - gx) < gh + 1) continue;
          actors.push({ kind: 'tree', src: wt % 3 === 0 ? 'img/iso/tree-pine.png' : 'img/iso/tree-oak.png', x: wx, y: 0.8 + R() * 1.2, h: 4.4 + R() * 2.6, dir: 1, a: .96 });
        }
      } else if (wallStyle === 'none') {
        for (var wr = 0; wr < 8; wr++) {
          var wrx = 1 + wr * (W - 2) / 7;
          if (Math.abs(wrx - gx) < gh + 1) continue;
          actors.push({ kind: 'rock', src: 'img/iso/rock.png', x: wrx, y: 0.9 + R() * 1.4, h: 1 + R() * 1.2, dir: 1, a: .95 });
        }
      }
      actors.push({ kind: 'build', build: { type: 'gate', art: gArt, seed: 2 }, x: gx, y: 0.7, dir: 1 });
      items.push({
        key: 'gate', kind: 'gate', x: gx, y: 2.4, stand: 1.9, label: GWORD,
        sub: fare === 'free' ? '모든 종족이 드나든다' : (ST && ST.style === 'monster' ? '마물의 부락으로 들어간다' : '경비병의 검문을 받고 들어간다'),
        tone: '#f0d8a4', mini: false
      });
      var GS = (ST && ST.guardSrc) || 'img/npc/npc-guard.png';
      if (fare !== 'free') {
        items.push({
          key: 'check', kind: 'check', x: gx + 3.2, y: 5.2, stand: 1.8, label: '검문소',
          sub: '경비병이 길을 막는다', tone: '#f2c8a0', mini: false
        });
        actors.push({ kind: 'npc', src: GS, x: gx + 3.4, y: 6.1, h: 1.8, dir: -1, wander: .8, speed: .25, moving: 0, phase: 0, home: { x: gx + 3.4, y: 6.1 } });
        actors.push({ kind: 'npc', src: GS, x: gx + 4.6, y: 5.0, h: 1.8, dir: -1, wander: .6, speed: .2, moving: 0, phase: 0, home: { x: gx + 4.6, y: 5.0 } });
      } else {
        actors.push({ kind: 'npc', src: GS, x: gx + 3.0, y: 4.6, h: 1.8, dir: -1, wander: 1.4, speed: .35, moving: 0, phase: 0, home: { x: gx + 3.0, y: 4.6 } });
        items.push({
          key: 'welcome', kind: 'gate', x: gx + 2.4, y: 4.2, stand: 1.6, label: '열린 손 표지',
          sub: '모든 종족 출입 자유', tone: '#cfe8dc', mini: false
        });
      }
      actors.push({ kind: 'build', build: { type: 'signpost' }, x: gx - 2.4, y: 3.4, dir: 1 });
      spawnEvent(W, H, items, actors, R);
      spawnRaid(W, H, items, actors, R, ST, fare);
    } else {
      actors.push({ kind: 'build', build: { type: 'signpost' }, x: W * 0.5 - 2.2, y: 4.2, dir: 1 });
      spawnEvent(W, H, items, actors, R);
    }
    /* 서로 다른 종족이 마주치면 스스로 붙는다 */
    var clash = spawnClash(W, H, items, actors, R, region);
    /* 수배범이 이 들판에 숨어 있으면 세운다 */
    if (G.flags && G.flags.bhunt) {
      var o = window.outlawById ? outlawById(G.flags.bhunt) : null;
      if (o && o.region === region) {
        items.push({
          key: 'bounty', kind: 'bounty', id: o.id, x: W * 0.68, y: H * 0.42, stand: 1.8,
          src: 'img/btl/raider.png', h: 1.78, label: o.name, sub: '현상 수배 · 위험 ' + o.danger + '단계',
          tone: '#ffb48a', miniCol: 'rgba(255,120,90,.95)', mob: 1
        });
      }
    }
    if (window.myTownSpot) { var sp0 = myTownSpot(W, H); if (sp0) items.push(sp0); }
    if (window.attachSecrets) attachSecrets(items, 'field', region, W, H);
    var dress = { exits: [], trails: [] };
    try { if (window.FL) dress = FL.dress(region, W, H, items, actors, { town: !!town }); } catch (e) { }
    return { W: W, H: H, items: items, actors: actors, water: water, start: sp, region: region, clash: clash,
      exits: dress.exits, trails: dress.trails };
  }

  /* 길 위의 사건: 침공·전투·호송 */
  function spawnEvent(W, H, items, actors, R) {
    var hour = (G && G.hour !== undefined) ? G.hour : 12;
    var roll = R();
    /* 죄수 호송 */
    if (roll < 0.3) {
      var cx0 = 16 + R() * (W - 34), cy0 = 14 + R() * (H - 30);
      for (var i = 0; i < 3; i++) {
        actors.push({ kind: 'npc', src: i < 2 ? 'img/npc/sp-soldiers.png' : 'img/btl/raider.png', x: cx0 + i * .8, y: cy0 + (i % 2) * .6, h: 1.76, dir: 1, wander: .5, speed: .22, moving: 0, phase: i });
      }
      items.push({
        key: 'convoy', kind: 'convoy', x: cx0 + .8, y: cy0 - 1.2, stand: 1.7, label: '죄수 호송',
        sub: '사슬에 묶인 무리', tone: '#e8d4b0', miniCol: 'rgba(210,180,140,.95)', w: 1, d: 1
      });
      actors.push({ kind: 'build', build: { type: 'crate' }, x: cx0 - 1.2, y: cy0 + .4, dir: 1 });
      return;
    }
    /* 경비병과 강도의 전투 */
    if (roll < 0.62 && hour >= 7 && hour < 21) {
      var bx = 12 + R() * (W - 26), by = 16 + R() * (H - 30);
      actors.push({ kind: 'npc', src: 'img/npc/npc-guard.png', x: bx - 1.0, y: by, h: 1.8, dir: 1, wander: 0, moving: 1, phase: 0 });
      actors.push({ kind: 'npc', src: 'img/npc/npc-guard.png', x: bx - 1.0, y: by + .9, h: 1.8, dir: 1, wander: 0, moving: 1, phase: 2 });
      actors.push({ kind: 'npc', src: 'img/btl/raider.png', x: bx + 1.4, y: by + .3, h: 1.78, dir: -1, wander: 0, moving: 1, phase: 3 });
      actors.push({ kind: 'npc', src: 'img/btl/raider.png', x: bx + 1.4, y: by + 1.2, h: 1.78, dir: -1, wander: 0, moving: 1, phase: 1 });
      items.push({
        key: 'battle', kind: 'battle', x: bx, y: by + .6, stand: 1.9, label: '전투 중',
        sub: '경비병과 강도가 맞부딪쳤다', tone: '#ffc48a', miniCol: 'rgba(255,150,70,.98)', w: 1, d: 1
      });
      return;
    }
    /* 어슬렁거리는 몬스터 무리 */
    if (roll < 0.86) {
      var mx = 10 + R() * (W - 20), my = 12 + R() * (H - 24);
      /* v53: 그 땅에 정한 짐승이 있으면 그것이 어슬렁거린다 (지옥에 들늑대가 뜨던 것) */
      var stub = (window.V51D && V51D.WORLD && V51D.WORLD[G.place]) || null;
      var sid = stub ? stub[Math.floor(R() * stub.length) % stub.length] : 'wolf';
      if (!MON[sid]) sid = 'wolf';
      items.push({
        key: 'stray', kind: 'mob', id: sid, x: mx, y: my, stand: 1.7,
        src: figOf(sid), h: creH(artOf(sid)), label: nameOf(sid), sub: '몬스터 · ' + ((MON[sid] && MON[sid].lv) || 1) + '단계',
        miniCol: 'rgba(214,116,92,.9)', mob: 1
      });
    }
  }
  function rng2(s) { var x = 0; for (var i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) % 2147483647; if (!x) x = 7; return function () { x = x * 16807 % 2147483647; return (x - 1) / 2147483646; }; }

  /* ── 마을 앞 습격: 몬스터가 몰려오고 경비병이 달려 나가 진압한다 ──
     관문 밖 길목에서 창과 이빨이 부딪치는 자리를 세운다. 그 자리를
     짚으면 경비병 편에 붙어 함께 싸우거나, 몬스터 편에 설 수 있다. */
  function spawnRaid(W, H, items, actors, R, ST, fare) {
    if (fare === 'free') return;
    var hour = (G && G.hour !== undefined) ? G.hour : 12;
    if (hour < 6 || hour >= 22) return;
    var rr = rng2('raid|' + G.place + '|' + G.day);
    if (rr() > .78) return;
    var gx = W * 0.5, side = rr() < .5 ? -1 : 1;
    var cx2 = gx + side * (5 + rr() * 5), cy2 = 8 + rr() * 5;
    var mobPool = ((REG[G.place] && REG[G.place].mobs) || ['wolf']).filter(function (id) { return MON[id] && !/human|bandit|guard/i.test(id); });
    if (!mobPool.length) mobPool = ['wolf'];
    var lead = mobPool[Math.floor(rr() * mobPool.length)];
    var GS = (ST && ST.guardSrc) || 'img/npc/npc-guard.png';
    var GW = (ST && ST.guardName) || '마을 경비병';
    var an = ['r1', 'r2', 'r3'];
    for (var i = 0; i < 3; i++) {
      actors.push({
        kind: 'npc', src: figOf(lead), x: cx2 + (i - 1) * 1.3, y: cy2 + 4.6 + (i % 2) * .8, h: creH(artOf(lead)) * 1.1,
        dir: 1, wander: 0, speed: .9, moving: 1, phase: i, raid: 1,
        tx: cx2 + (i - 1) * 1.1, ty: cy2 + .8 + (i % 2) * .5
      });
    }
    for (var j = 0; j < 2; j++) {
      actors.push({
        kind: 'npc', src: GS, x: gx + (j ? 1.6 : -1.4), y: 4.4 + j * .9, h: 1.8,
        dir: 1, wander: 0, speed: 1.1, moving: 1, phase: j + 2, raid: 1,
        tx: cx2 + (j ? 1.4 : -1.0), ty: cy2 + 2.0 + j * .6
      });
    }
    items.push({
      key: 'raid', kind: 'raid', x: cx2, y: cy2 + 1.6, stand: 2.0, label: '경비병이 진압 중',
      sub: nameOf(lead) + ' 무리가 마을로 몰려왔다', tone: '#ffc48a', miniCol: 'rgba(255,140,60,.98)',
      w: 1, d: 1, raidLead: lead, guardSpr: GS, guardWord: GW, W: W
    });
    actors.push({ kind: 'build', build: { type: 'signpost' }, x: cx2 - 2.0, y: cy2 - 1.4, dir: 1 });
  }

  /* 습격 표식에 붙는다 */
  function raidOpen(it) {
    var lead = (it && it.raidLead) || 'wolf';
    modal('<h3>마을 앞 전투</h3><p class="lead">' + esc(nameOf(lead)) + ' 무리가 관문으로 몰려오고, ' + esc((it && it.guardWord) || '경비병') + '들이 창을 들고 달려 나갔다.<br>이빨과 창이 부딪치는 소리가 길게 이어진다.<br>어느 편에 붙을 것인가.</p>' +
      '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal();ACT.hfRaidSide(\'guard\')">경비병 편에 붙는다</button>' +
      '<button class="btn ember" onclick="closeModal();ACT.hfRaidSide(\'mob\')">몬스터 편에 붙는다</button></div>' +
      '<button class="btn ghost wide mt8" onclick="closeModal();ACT.hfRaidSide(\'pass\')">지나친다</button>');
  }
  ACT.hfRaidSide = function (side) {
    if (side === 'pass') { toast('몰려오는 무리를 비켜 지나갔다'); return; }
    var it = findItem('raid');
    var lead = (it && it.raidLead) || 'wolf';
    var GS = (it && it.guardSpr) || 'img/npc/npc-guard.png';
    var GW = (it && it.guardWord) || '마을 경비병';
    try {
      if (side === 'guard') {
        startBattle(lead, { back: UI.view === 'region' ? 'region' : 'hunt', raidSide: 'guard' });
        if (UI.battle) {
          window.btlRaidTitle && btlRaidTitle(nameOf(lead) + ' 무리');
          UI.battle.raidSide = 'guard';
          UI.battle.allies.push({ kind: 'guest', id: 'rg1', name: GW, hp: 54, maxHp: 54, atk: 12, def: 5, fig: GS });
          UI.battle.allies.push({ kind: 'guest', id: 'rg2', name: GW, hp: 54, maxHp: 54, atk: 12, def: 5, fig: GS });
        }
      } else {
        startBattle('guard', { back: UI.view === 'region' ? 'region' : 'hunt', raidSide: 'mob' });
        if (UI.battle) {
          window.btlRaidTitle && btlRaidTitle('마을 경비병 무리', 'human');
          UI.battle.foe.art = 'human';
          UI.battle.raidSide = 'mob';
          UI.battle.allies.push({ kind: 'guest', id: 'rm1', name: nameOf(lead), hp: 46, maxHp: 46, atk: 11, def: 3, fig: figOf(lead) });
          UI.battle.allies.push({ kind: 'guest', id: 'rm2', name: nameOf(lead), hp: 46, maxHp: 46, atk: 11, def: 3, fig: figOf(lead) });
        }
      }
    } catch (e) { toast('전투가 붙었다'); }
  };
  function clearRaid(win) {
    var sc = ISO.scene(); if (!sc) return;
    for (var i = sc.items.length - 1; i >= 0; i--) if (sc.items[i].kind === 'raid') sc.items.splice(i, 1);
    for (var j = sc.actors.length - 1; j >= 0; j--) if (sc.actors[j].raid) sc.actors.splice(j, 1);
    if (win && window.ISO) { try { ISO.burst(sc.party.x, sc.party.y - 1, win === 'guard' ? '#ffd9a0' : '#c86a4a', 14); } catch (e) { } }
  }
  window.hfClearRaid = clearRaid;
  function hfMean() { return UI.hfMean || 'walk'; }

  /* ══ 짐승의 성향: 선공·반격·회피 ══════════════════
     선공형은 일정 거리 안으로 들어오면 먼저 달려들고,
     반격형은 건드렸을 때만 받아치며, 회피형은 다가가면 달아난다. */
  var TEMPER_W = { aggro: '먼저 덤빈다', guard: '건드리면 받아친다', timid: '다가가면 달아난다' };
  var TEMPER_ART = {
    wolf: 'aggro', wolfalpha: 'aggro', raider: 'aggro', bandit: 'aggro', goblin: 'aggro',
    skeleton: 'aggro', spider: 'aggro', ghost: 'aggro', orc: 'aggro', troll: 'aggro',
    slime: 'guard', bear: 'guard', boar: 'guard', golem: 'guard', treant: 'guard', dragon: 'guard',
    deer: 'timid', hare: 'timid', falcon: 'timid'
  };
  /* 사나운 짐승과 사람을 해치는 것들: 무리로 다니며 먼저 덤빈다 */
  var AGGRO_NAME = /wolf|cat|worm|snake|serpent|lizard|spider|troll|ogre|orc|goblin|hobgoblin|kobold|skeleton|wraith|ghost|ghoul|mummy|specter|bandit|raider|outlaw|pirate|smuggler|assassin|griffin|harpy|wyvern|minotaur|cyclops|centaur|golem|dragon|demon|imp|fiend|zombie/;
  var AGGRO_ART = /wolf|cat|snake|spider|lizard|troll|orc|goblin|skeleton|wraith|ghost|raider|pirate|dragon|golem|demon/;
  function temperOf(id, kind) {
    var m0 = (window.MON && MON[id]) || {};
    var a0 = m0.art || '';
    if (m0.behavior && /도망|겁|숨|회피/.test(m0.behavior)) return 'timid';
    if (kind === 'hunt') {
      if (TEMPER_ART[a0] === 'timid' || /deer|hare|falcon|bird|fox|pheasant|duck|gull|goat|rabbit|elk/.test(String(id))) return 'timid';
      return 'guard';
    }
    if (TEMPER_ART[a0] === 'timid') return 'timid';
    if (TEMPER_ART[a0] === 'aggro') return 'aggro';
    /* 그림이 수수해도 이름이나 생김새가 사나우면 먼저 덤빈다 */
    if (AGGRO_NAME.test(String(id || '')) || AGGRO_ART.test(a0)) return 'aggro';
    return TEMPER_ART[a0] || 'guard';
  }

  /* ── 들판 위 짐승의 움직임 ───────────────────── */
  function tickMobs(s, dt) {
    if (!s || !s.items) return;
    if (s.t < 2.2) return;   /* 들판에 들어선 직후 바로 덮치지는 않는다 */
    var p = s.party;
    var busyModal = false;
    try { var mo = document.getElementById('modal'); busyModal = !!(mo && mo.classList.contains('on')); } catch (e) { }
    var eng = document.getElementById('isoEngage');
    var engaging = !!(eng && eng.classList.contains('on'));
    for (var i = 0; i < s.items.length; i++) {
      var it = s.items[i];
      if (!it || it.gone || !it.ai || it.dead) continue;
      if (it.kind !== 'mob' && it.kind !== 'hunt' && it.kind !== 'wild') continue;
      var dx = p.x - it.x, dy = p.y - it.y, d = Math.hypot(dx, dy) || 0.001;
      it.moving = 0;
      if (it.ai === 'aggro') {
        if (d < 9.8 && !it.hunt) {
          it.hunt = 1;
          it.alert = 1; it.alertAt = Date.now();
          toast(nameOf(it.id) + josaI(nameOf(it.id)) + ' 기척을 느끼고 달려든다');
          try { if (window.sfxCry) sfxCry((window.MON && MON[it.id] && MON[it.id].art) || it.id); } catch (e) { }
        }
        if (it.hunt && d > 14) { it.hunt = 0; it.alert = 0; it.warned = 0; }
        /* v42: 겹치기 직전의 자연스러운 교전 거리에서 멈춰 선다.
           가까워지면 느낌표로 짐작하고, 잠깐 도약한 뒤에 전투로 넘어간다. */
        var ENGAGE = 1.9;
        if (it.hunt && d > ENGAGE) {
          var sp = (it.spd || 1.8) * dt;
          var stepA = Math.min(d - ENGAGE, sp);
          it.x += dx / d * stepA;
          it.y += dy / d * stepA;
          it.moving = 1;
          if (window.GAIT) GAIT.gait(it, stepA);
          if (Math.abs(dx - dy) > 0.1) it.dir = (dx - dy) < 0 ? -1 : 1;
          /* 멀지 않으면 한 번 짐작하게 — 느낌표 연출 */
          if (d < 4.6 && !it.warned) {
            it.warned = 1; it.alert = 1; it.alertAt = Date.now();
            try { ISO.burst(it.x, it.y - 1, '#ffd98a', 7, .45); } catch (e) { }
            toast((window.josa ? josa(nameOf(it.id), '이') : nameOf(it.id) + '가(이)') + ' 노려본다!');
          }
        } else if (it.hunt && d <= ENGAGE && !busyModal && !engaging && !it.fighting) {
          /* 도약의 한 박: 느낌표를 띄우고 잠깐 멈춘 뒤 전투 */
          it.fighting = 1; it.alert = 0;
          try { ISO.burst(it.x, it.y - 1, '#ffcf8a', 10, .5); } catch (e) { }
          var foeName = nameOf(it.id);
          var spotKey = it.key, spotHome = it.home;
          setTimeout(function () {
            try {
              if (window.V42 && V42.noteSpot) V42.noteSpot(spotKey, spotHome);
              startBattle(it.id, { back: UI.view === 'region' ? 'region' : 'hunt', ambush: 1, spotKey: spotKey });
            } catch (e) { }
          }, 430);
          return;
        }
      } else if (it.ai === 'timid') {
        /* 겁이 많은 짐승은 한참 달아나다 지챈다: 끝없이 쫓기만 하는 일이 없다 */
        var tired = !!(it.tiredAt && Date.now() - it.tiredAt < 6000);
        if (d < 5.2 && !tired) {
          if (!it.fleeAt) it.fleeAt = Date.now();
          if (Date.now() - it.fleeAt > 2400) { it.tiredAt = Date.now(); it.fleeAt = 0; it.fleeing = 0; }
          else {
            it.fleeing = 1;
            var fs = (it.spd || 2.5) * dt;
            it.x = cl(it.x - dx / d * fs, 1, s.W - 1);
            it.y = cl(it.y - dy / d * fs, 1, s.H - 1);
            it.moving = 1;
            if (window.GAIT) GAIT.gait(it, fs);
            it.dir = (dx - dy) < 0 ? 1 : -1;
          }
        } else it.fleeing = 0;
      }
      /* 제자리 근처를 어슬렁거린다 */
      if (!it.moving) {
        if (!it.wt || it.wt <= 0) {
          it.wx = cl((it.home ? it.home.x : it.x) + (Math.random() - .5) * 4, 1, s.W - 1);
          it.wy = cl((it.home ? it.home.y : it.y) + (Math.random() - .5) * 4, 1, s.H - 1);
          it.wt = 1.2 + Math.random() * 2.8;
        }
        it.wt -= dt;
        var wdx = it.wx - it.x, wdy = it.wy - it.y, wd = Math.hypot(wdx, wdy);
        if (wd > 0.2) {
          var ws = 0.55 * dt;
          it.x += wdx / wd * Math.min(wd, ws); it.y += wdy / wd * Math.min(wd, ws);
          it.moving = 1;
          if (window.GAIT) GAIT.gait(it, Math.min(wd, ws));
          if (Math.abs(wdx - wdy) > 0.08) it.dir = (wdx - wdy) < 0 ? -1 : 1;
        }
      }
    }
  }

  /* ══ 종족끼리의 싸움 ═════════════════════════════
     늑대 무리와 사슴·멧돼지, 오크와 경비병, 해골과 들짐승처럼
     서로 적대하는 무리가 마주치면 스스로 붙어 싸운다. 이긴 쪽은
     그 자리에 남고, 진 쪽은 시체와 전리품을 남긴다. */
  var CLASH_SETS = {
    forest: [['wolf', 3, '늑대 무리'], ['deer', 3, '사슴 떼']],
    swamp: [['wolf', 2, '늑대 무리'], ['boar', 3, '멧돼지 떼']],
    plains: [['orc_warrior', 2, '오크 순찰대'], ['guard', 2, '마을 경비병']],
    village: [['wolf', 3, '들늑대 무리'], ['deer', 2, '사슴 떼']],
    domain: [['bandit', 2, '강도단'], ['guard', 2, '영지 경비병']],
    tomb: [['skeleton', 3, '해골 무리'], ['wolf', 2, '들늑대']],
    ruin: [['skeleton', 2, '해골 무리'], ['bandit', 2, '유적 털이꾼']],
    canyon: [['troll', 1, '산 트롤'], ['orc_hunter', 3, '오크 사냥꾼']],
    peaks: [['troll', 2, '산 트롤'], ['golem', 2, '돌 골렘']]
  };
  function spawnClash(W, H, items, actors, R, region) {
    var set = CLASH_SETS[region];
    if (!set) {
      /* v51: 다른 세계(지옥·저승·하늘섬…)에는 그 땅의 짐승만 선다 —
         갈래가 없어 숲·들판의 사슴 떼가 대신 서던 것을 막는다 */
      if (((window.V51D && V51D.WORLD) || {})[region]) return null;
      set = R() < .5 ? CLASH_SETS.forest : CLASH_SETS.plains;
    }
    if (!window.MON || !MON[set[0][0]] || !MON[set[1][0]]) return null;
    var hour = (G && G.hour !== undefined) ? G.hour : 12;
    if (hour < 6 || hour > 22) return null;
    if (R() > 0.72) return null;
    var cx = W * (0.3 + R() * 0.4), cy = H * (0.28 + R() * 0.4);
    if (Math.abs(cx - W * 0.5) < 4 && cy < 14) cy += 10;
    var sides = [];
    for (var sI = 0; sI < 2; sI++) {
      var spec = set[sI], m = MON[spec[0]];
      var side = { id: spec[0], n: spec[2], hp: 40 + (m.lv || 1) * 6, maxHp: 40 + (m.lv || 1) * 6, actors: [] };
      for (var k = 0; k < spec[1]; k++) {
        var ax = cx + (sI ? 1 : -1) * (2.2 + R() * .8) + (k - 1) * 1.1;
        var ay = cy + (sI ? 3.4 : -3.4) + (k % 2) * .9;
        var a = {
          kind: 'npc', src: figOf(spec[0]), x: cl(ax, 2, W - 2), y: cl(ay, 2, H - 2),
          h: creHArt((m && m.art) || 'raider') * 1.05, dir: sI ? 1 : -1, phase: R() * 6,
          moving: 1, clashSide: sI + 1, clashHome: { x: ax, y: ay }
        };
        actors.push(a);
        side.actors.push(a);
      }
      sides.push(side);
    }
    return { a: sides[0], b: sides[1], cx: cx, cy: cy, hit: 0, done: 0, cd: 4 + Math.floor(R() * 5), t: 0 };
  }
  function tickClash(s, dt) {
    var C = s && s.clash;
    if (!C || C.done) return;
    C.t += dt;
    function center(side) {
      var x = 0, y = 0;
      side.actors.forEach(function (a) { x += a.x; y += a.y; });
      return { x: x / side.actors.length, y: y / side.actors.length };
    }
    var ca = center(C.a), cb = center(C.b);
    var dx = cb.x - ca.x, dy = cb.y - ca.y, d = Math.hypot(dx, dy) || .001;
    function step(side, toward, sp) {
      side.actors.forEach(function (a, i) {
        var tx = toward.x + (i - 1) * .9, ty = toward.y + (i % 2 ? .7 : -.7);
        var ax = tx - a.x, ay = ty - a.y, ad = Math.hypot(ax, ay);
        if (ad > 1.1) {
          var clStep = Math.min(ad - 1.0, sp * dt);
          a.x += ax / ad * clStep; a.y += ay / ad * clStep;
          a.moving = 1;
          if (window.GAIT) GAIT.gait(a, clStep);
        } else { a.moving = 0; a.phase = (a.phase || 0) + dt * 0.9; }
        a.dir = (a.x < toward.x) ? 1 : -1;
      });
    }
    if (d > 2.4) { step(C.a, cb, 1.35); step(C.b, ca, 1.35); }
    else if (!C.done) {
      /* 붙었다: 서로 때리고, 정해진 때가 되면 승부가 난다 */
      C.hit -= dt;
      if (C.hit <= 0) {
        C.hit = .34 + Math.random() * .3;
        var pts = [[ca.x, ca.y], [cb.x, cb.y]];
        var pt = pts[Math.floor(Math.random() * 2)];
        try { ISO.burst(pt[0], pt[1], Math.random() < .5 ? '#ffcf8a' : '#c8503a', 4, .22); } catch (e) { }
      }
      C.t2 = (C.t2 || 0) + dt;
      if (C.t2 > C.cd) resolveClash(s, C);
    }
  }
  function resolveClash(s, C) {
    C.done = 1;
    var win = Math.random() < .5 ? C.a : C.b;
    var lose = win === C.a ? C.b : C.a;
    /* 이긴 쪽은 얼굴에 피를 묻히고, 진 쪽은 쓰러져 전리품이 된다 */
    lose.actors.forEach(function (a) {
      a.down = 1; a.rot = -1.15; a.clashSide = 0;
      s.items.push({
        key: 'loot|' + Math.round(a.x * 10) + '|' + Math.round(a.y * 10), kind: 'loot', id: lose.id,
        x: a.x, y: a.y, src: a.src, h: 0.75, stand: 1.2, rot: -1.15, alpha: .95,
        label: '전리품', sub: '거둬 간다', tone: '#ffdca8', miniCol: 'rgba(255,190,120,.95)'
      });
    });
    win.actors.forEach(function (a, i) {
      a.home = { x: a.x, y: a.y };
      a.wander = 1.4 + Math.random(); a.speed = .35; a.winMark = 1;
      if (i === 0) {
        s.items.push({
          key: 'clashwin|' + Math.round(a.x * 10), kind: 'clashwin', x: a.x, y: a.y, stand: 1.5,
          label: win.n, sub: lose.n + '을(를) 이겼다', tone: '#ffd0a0', miniCol: 'rgba(230,140,90,.95)',
          src: figOf(win.id), h: 1.5, paint: null, mob: 1, id: win.id, ai: 'guard'
        });
      }
    });
    try { ISO.burst(C.cx, C.cy, '#ffd9a0', 14, .22); } catch (e) { }
    toast(win.n + '이(가) ' + lose.n + '을(를) 이겼다 · 시체 곁에 전리품이 남았다');
    try { if (window.pushLog) pushLog ? 0 : 0; } catch (e) { }
    G.flags['clash|' + G.place + '|' + G.day] = 1;
  }

  /* ══ 나무 베기 ════════════════════════════════ */
  function axeName() {
    var t = (G.tools && G.tools.wood) || 0;
    if (G.bag && (G.bag.axe2 || 0)) return '은 도끼';
    if (G.bag && (G.bag.axe1 || 0)) return '무쇠 도끼';
    if (G.bag && (G.bag.axe0 || 0)) return '낡은 도끼';
    return '';
  }
  function chopTree(it) {
    if (!it || it.gone) return;
    var ax = axeName();
    try { sfx('chop'); } catch (e) { }
    if ((G.fatigue || 0) >= 96) { toast('기력이 바닥나 도끼를 들 수 없다 · 쉬어야 한다'); return; }
    var tier = (G.tools && G.tools.wood) || (ax ? 1 : 0);
    var fills = [];
    var n = 1 + (Math.random() < .35 + tier * .12 ? 1 : 0) + (tier >= 2 && Math.random() < .25 ? 1 : 0);
    for (var i = 0; i < n; i++) fills.push('wood');
    if (it.tree && Math.random() < .5) fills.push(it.tree ? 'pine' : 'oak');
    else if (Math.random() < .3) fills.push('oak');
    fills.forEach(function (k) { if (ITEMS[k]) addItem(k, 1); });
    G.fatigue = cl((G.fatigue || 0) + 4 + (tier ? 0 : 3), 0, 100);
    try { if (window.masteryUp) masteryUp('wood'); } catch (e) { }
    try { G.stats.chopped = (G.stats.chopped || 0) + 1; } catch (e) { }
    try { questProgress('gather', 'wood', 1); } catch (e) { }
    if (it.follow) it.follow.hidden = 1;
    /* 벤 자리: 그루터기로 바뀐다 */
    it.src = 'img/field/stump.webp';
    it.h = 0.62; it.kind = 'stump'; it.label = '그루터기'; it.sub = '베어 낸 자리'; it.tone = '#d9c9a8'; it.miniCol = 'rgba(150,130,96,.8)';
    it.stand = 1.0; it.gone = 0;
    try { ISO.burst(it.x, it.y, '#c8a06a', 12, .28); } catch (e) { }
    toast((ax ? ax + '로 ' : '맨손으로 ') + '베었다 · ' + fills.map(function (k) { return itemName(k); }).join(', ') + ' · 기력 -' + (4 + (tier ? 0 : 3)));
    refreshSide();
    try { autoSave(); } catch (e) { }
  }
  /* ── 채집: 눈에 보이는 약초·열매·버섯을 거둔다 ── */
  var SPOT_ITEM = { herb: 'herb', food: 'berry', mushroom: 'mushroom', ore: 'ore', wood: 'wood' };
  function gatherSpot(it) {
    var k = it.kind, item = SPOT_ITEM[k] || 'herb';
    /* v53: 그 땅의 채집물은 그 땅의 것을 거둔다 (잿불 광석 → 불씨돌) */
    var vy = (window.V53 && it.vreg && V53.yieldOf) ? V53.yieldOf(it.vreg, k) : null;
    if (vy) {
      var main = vy[0], extra = vy[1], p0 = vy[2] || 0;
      if (!ITEMS[main]) main = 'herb';
      if ((G.fatigue || 0) >= 96) { toast('기력이 바닥나 손이 안 움직인다 · 쉬어야 한다'); return; }
      var tier0 = (G.tools && G.tools[k === 'ore' ? 'mine' : 'gather']) || 1;
      var cnt = 1 + (Math.random() < .3 + tier0 * .1 ? 1 : 0);
      var got0 = [];
      for (var q = 0; q < cnt; q++) { addItem(main, 1); got0.push(itemName(main)); }
      if (extra && ITEMS[extra] && Math.random() < p0) { addItem(extra, 1); got0.push(itemName(extra)); }
      G.fatigue = cl((G.fatigue || 0) + 2, 0, 100);
      try { if (window.masteryUp) masteryUp(k === 'ore' ? 'mine' : 'gather'); } catch (e) { }
      try { questProgress('gather', main, 1); } catch (e) { }
      toast(got0.join(', ') + '을(를) 거뒀다');
      it.gone = 1;
      try { ISO.removeItem(it.key); } catch (e) { }
      refreshSide();
      return;
    }
    if (!ITEMS[item]) item = 'herb';
    if ((G.fatigue || 0) >= 96) { toast('기력이 바닥나 손이 안 움직인다 · 쉬어야 한다'); return; }
    var tier = (G.tools && G.tools[k === 'ore' ? 'mine' : 'gather']) || 1;
    var n = 1 + (Math.random() < .3 + tier * .1 ? 1 : 0);
    var got = [];
    for (var i = 0; i < n; i++) { addItem(item, 1); got.push(itemName(item)); }
    if (k === 'herb' && Math.random() < .22) { addItem('moonflower', 1); got.push('달꽃'); }
    if (k === 'food' && Math.random() < .2) { addItem('acorn', 1); got.push('도토리'); }
    if (k === 'ore') { addItem('stone', 1); got.push('석재'); }
    G.fatigue = cl((G.fatigue || 0) + 2, 0, 100);
    try { if (window.masteryUp) masteryUp(k === 'ore' ? 'mine' : 'gather'); } catch (e) { }
    try { questProgress('gather', item, 1); } catch (e) { }
    toast(got.join(', ') + '을(를) 거뒀다');
    it.gone = 1;
    try { ISO.removeItem(it.key); } catch (e) { }
    refreshSide();
  }

  /* ── 화면 ─────────────────────────────────────── */
  var SCN = null;
  function tpl(sc) {
    var region = G.place, r = REG[region] || { name: '들' };
    var mode = UI.view === 'hunt' ? 'hunt' : 'region';
    /* v52: 다른 세계는 「지옥 들」이 아니라 그 땅의 이름으로 (재의 들·죽은 자의 들) */
    var vName = (window.V52 && V52.fieldName) ? V52.fieldName(region) : null;
    var place = mode === 'region' ? r.name : (vName || r.name + ' 들');
    var d = scene();
    var night = isNight();
    var light = night ? 'night' : (G.hour < 8 ? 'dawn' : (G.hour >= 17 ? 'dusk' : 'day'));
    var html = '<div class="isowrap">' +
      '<section class="isostage" id="isoStage" data-light="' + light + '">' +
      '<div class="isoplate" id="isoPlate" style="max-width:62%">' +
      '<span class="k">' + (window.V52 && V52.timeWord && V52.timeWord(region, light) ? V52.timeWord(region, light) : (night ? '밤' : light === 'dusk' ? '저녁' : '낮') + '의 들판') + ' · ' + es(r.name) + '</span>' +
      '<b>' + es(place) + '</b>' +
      '<span class="d">' + G.day + '일째 · ' + hourWord() + ' · ' + es(G.weather || '맑음') + ' · 짐승 <i>' + d.items.filter(function (i) { return i.mob; }).length + '</i>자리</span></div>' +
      '<div class="isoctl isoui"><button class="' + (hfMean() === 'walk' ? 'on' : '') + '" onclick="A(\'hfSetMean\',\'walk\')">걸어서</button>' +
      '<button class="' + (hfMean() === 'horse' ? 'on' : '') + '" onclick="A(\'hfSetMean\',\'horse\')">말 타고</button></div>' +
      '<div class="isohelp isoui" id="isoHelp">땅을 짚으면 그리로 걸어간다 · 짐승을 짚으면 다가가 사냥한다</div>' +
      '<div class="isoengage isoui" id="isoEngage"></div>' +
      '</section>' +
      sideHtml(region, r, d, mode) +
      '</div>';

    sc.innerHTML = html;
    prepMarks(d);
    SCN = ISO.mount({
      stage: document.getElementById('isoStage'),
      mode: 'field', region: region, w: d.W, h: d.H,
      start: d.start, items: d.items, actors: d.actors, water: d.water,
      night: night, dusk: light === 'dusk', light: light, weather: G.weather, clock: 1,
      speed: (window.FL ? FL.speedOf(region) : 2.7),
      exits: d.exits, trails: d.trails, mountain: (window.FL ? FL.mountain(region) : 0),
      paintGround: (window.FL ? FL.paintGround : null),
      onEdge: function (ex0) { return hfEdgeGo(ex0); },
      marks: d.items.filter(function (i) { return i.kind === 'gate' || i.kind === 'check' || i.kind === 'battle' || i.kind === 'raid'; })
        .map(function (i) {
          return { x: i.x, y: i.y, t: i.kind === 'gate' ? 'gate' : i.kind === 'check' ? 'check' : 'battle', label: i.label };
        }),
      party: {
        members: partyMembers()
      },
      onItem: function (it) { arriveAt(it); },
      onGround: function (x, y) { storePos(x, y); },
      onArrive: function (x, y) { storePos(x, y); },
      onTick: function (s, dt) {
        for (var i = 0; i < s.items.length; i++) {
          var it2 = s.items[i];
          if (it2.follow) { it2.x = it2.follow.x; it2.y = it2.follow.y; }
        }
        tickMobs(s, dt);
        tickClash(s, dt);
        /* v53: 불타는 균열 가까이에 있으면 그 자리에서만 불티가 오른다 */
        if (s.__ventT == null) s.__ventT = 0;
        s.__ventT += dt;
        if (s.__ventT > 0.22) {
          s.__ventT = 0;
          var px0 = s.party.x, py0 = s.party.y;
          for (var vi2 = 0; vi2 < s.actors.length; vi2++) {
            var va = s.actors[vi2];
            if (!va.vent) continue;
            if (Math.abs(va.x - px0) > 14 || Math.abs(va.y - py0) > 14) continue;
            try { ISO.spark(va.x + (Math.random() - .5) * .8, va.y + (Math.random() - .5) * .5, .25, '#ffb060', 1, .6); } catch (e) { }
          }
        }
        /* 습격: 몬스터는 관문으로, 경비병은 몬스터에게 달려간다 */
        for (var k = 0; k < s.actors.length; k++) {
          var a = s.actors[k];
          if (!a.raid || a.tx == null) continue;
          var dx2 = a.tx - a.x, dy2 = a.ty - a.y, d2 = Math.hypot(dx2, dy2);
          if (d2 > 1.1) {
            var sp2 = (a.speed || .9) * dt;
            a.x += dx2 / d2 * Math.min(d2, sp2); a.y += dy2 / d2 * Math.min(d2, sp2);
            a.moving = 1; a.dir = (dx2 - dy2) < 0 ? -1 : 1;
            if (window.GAIT) GAIT.gait(a, Math.min(d2, sp2));
          } else {
            a.moving = 0; a.phase = (a.phase || 0) + dt * 0.9;
            if (Math.random() < dt * 2.2) {
              try { ISO.burst(a.x, a.y, Math.random() < .5 ? '#ffcf8a' : '#d86a4a', 3, .22); } catch (e) { }
            }
          }
        }
      }
    });
    if (SCN) { SCN.clash = d.clash || null; SCN.region = region; }
    if (hfMean() === 'horse') ISO.setMount('horse');
  }
  function partyMembers() {
    var mate = [];
    var pf = safeParty();
    /* v59: 실제로 영입한 동료가 있을 때만 따라온다 — 새 게임엔 나 혼자다 */
    if (pf.length) {
      pf.slice(0, 2).forEach(function (p, i) {
        mate.push({ src: p.src, h: 1.72, gap: 1.05 + i * 0.85, dir: 1 });
      });
      mate.push({ src: 'img/npc/sp-handcart.png', h: 0.85, gap: 2.6, dir: 1, cart: 1 });
    }
    return mate;
  }
  function safeParty() {
    try {
      var out = [];
      (G.party || []).forEach(function (m) {
        var c = (window.COMPS && COMPS[m]) || null;
        if (c && c.fig) out.push({ src: c.fig });
      });
      return out;
    } catch (e) { return []; }
  }

  function sideHtml(region, r, d, mode) {
    var vName = (window.V52 && V52.fieldName) ? V52.fieldName(region) : null;
    var mobs = d.items.filter(function (i) { return i.mob; });
    var props = d.items.filter(function (i) { return PROP[i.kind] || i.vreg; });
    /* 같은 이름의 짐승·채집물은 한 줄로 묶는다 (같은 이름이 여러 번 뜨던 목록) */
    var px = ISO.scene() ? ISO.scene().party : { x: d.W / 2, y: d.H / 2 };
    function groupsOf(list, keyOf) {
      var map = {}, out = [];
      list.forEach(function (t) {
        var k = keyOf(t);
        var g = map[k];
        if (!g) { g = map[k] = { k: k, first: t, items: [], d: 1e9 }; out.push(g); }
        g.items.push(t);
        var dd = Math.hypot(t.x - px.x, t.y - px.y);
        if (dd < g.d) { g.d = dd; g.first = t; }
      });
      out.sort(function (a, b) { return a.d - b.d; });
      return out;
    }
    var mGroups = groupsOf(mobs, function (t) { return t.kind + '|' + t.id; });
    var rows = mGroups.map(function (g) {
      var t = g.first, n = g.items.length;
      return '<button class="isorow" onclick="ACT.hfGoItem(\'' + es(t.key) + '\')">' +
        '<img src="' + figOf(t.id) + '" alt="">' +
        '<span class="nm">' + es(nameOf(t.id)) + '<i>' + (KIND_W[t.kind] || '') + ' · ' + ((MON[t.id] && MON[t.id].lv) || 1) + '단계' + (n > 1 ? ' · ' + n + '마리' : '') + '</i></span>' +
        '<span class="go">다가간다</span></button>';
    }).join('');
    var trees = d.items.filter(function (i) { return i.kind === 'tree'; });
    var treeRows = '';
    if (trees.length && ISO.scene()) {
      var px0 = ISO.scene().party.x, py0 = ISO.scene().party.y;
      var tGroups = groupsOf(trees, function (t) { return t.label; });
      treeRows = tGroups.slice(0, 4).map(function (g) {
        var t = g.first;
        return '<button class="isorow sm" onclick="ACT.hfGoItem(\'' + es(t.key) + '\')">' +
          '<img src="' + t.src + '" alt=""><span class="nm">' + es(t.label) + '<i>벌목 · 목재를 얻는다' + (g.items.length > 1 ? ' · 이 근처 ' + g.items.length + '그루' : '') + '</i></span>' +
          '<span class="go">벤다</span></button>';
      }).join('');
    }
    var prGroups = groupsOf(props, function (t) { return t.label || t.kind; });
    var prs = prGroups.map(function (g) {
      var t = g.first;
      var vp0 = (t.vreg && window.V53) ? V53.propOf(t.vreg, t.kind) : null;
      var P0 = vp0 || PROP[t.kind] || { src: t.src, n: t.label || '거둘 것', act: '거둔다' };
      var left = t.kind === 'lair' ? 0 : (window.nodeLeft ? nodeLeft(region, t.kind) : 3);
      return '<button class="isorow sm" onclick="ACT.hfGoItem(\'' + es(t.key) + '\')">' +
        '<img src="' + P0.src + '" alt="">' +
        '<span class="nm">' + es(P0.n) + '<i>' + (t.kind === 'lair' ? '들어가 본다' : (vp0 ? P0.act : '남은 자리 ' + left) + (g.items.length > 1 ? ' · 이 근처 ' + g.items.length + '곳' : '')) + '</i></span>' +
        '<span class="go">' + es(P0.act) + '</span></button>';
    }).join('');
    var mx = Math.round(cl((G.hp || 0) / Math.max(1, (window.eff ? eff().hp : 100)) * 100, 0, 100));
    return '<aside class="isoside">' +
      '<div class="isosh"><span class="k">' + es(r.sub || '들판') + '</span>' +
      '<h3>' + es(mode === 'region' ? (r.name || '') : (vName || (r.name || '') + ' 들')) + '</h3>' +
      '<div class="isorem"><b>' + mobs.length + '</b><span>짐승 자리</span><em>' + (hfMean() === 'horse' ? '말을 타고 있다' : '걸어서 다닌다') + '</em></div></div>' +
      '<div class="isosec">이 들판의 짐승</div>' +
      (rows || '<div class="isoempty">지금은 짐승이 보이지 않는다.</div>') +
      '<div class="isosec">가까운 나무 · 채집물 <i style="opacity:.6">' + trees.length + '그루 · ' + props.length + '자리</i></div>' +
      (treeRows || '') + (prs || '<div class="isoempty">거둘 것이 없다.</div>') +
      exitRows(region) +
      '<div class="isosec">몸</div>' +
      '<div class="isobars">' +
      bar('hp', '체력', G.hp, (window.eff ? eff().hp : 100)) +
      bar('mp', '마력', G.mp || 0, (window.eff ? eff().mp : 30)) +
      bar('hg', '배부름', G.hunger || 0, 100) +
      (window.vigorBar ? vigorBar() : '') +
      '</div>' +
      (mode === 'region' ? regionActs(region, r) : '') +
      '<div class="isobtns">' +
      '<div class="grid2"><button class="btn sm" onclick="go(\'fight\')">몬스터 목록</button>' +
      '<button class="btn sm" onclick="ACT.setCamp()">진지 야영</button></div>' +
      '<div class="grid2 mt6"><button class="btn ghost sm" onclick="A(\'bwEnterField\')">블록 세계로</button>' +
      '<button class="btn ghost sm" onclick="go(\'region\')">마을로</button></div>' +
      '</div></aside>';
  }
  function exitRows(region) {
    if (!window.FL) return '';
    var ex = [];
    try { ex = FL.exitsOf(region); } catch (e) { return ''; }
    var rows = ex.map(function (e0) {
      var act = e0.sea ? ("FL.seaOpen(FL.exitOf(G.place,'" + e0.dir + "'))") : ("ACT.hfExit('" + e0.dir + "')");
      return '<button class="isorow sm" onclick="' + act + '">' +
        '<span class="facic">' + e0.arrow + '</span>' +
        '<span class="nm">' + es(e0.label) + '<i>' + es(e0.sub) + '</i></span>' +
        '<span class="go">' + (e0.sea ? '배를 부른다' : '넘어간다') + '</span></button>';
    }).join('');
    /* 마을 들판의 남쪽은 성문이다: 그 문은 마을 안으로 난다 */
    if (window.tmIsTown && tmIsTown(region) && !ex.filter(function (q) { return q.dir === 's'; }).length) {
      var gword = '성문';
      try { var ST = (window.rtPlaceStyle && rtPlaceStyle(region)) || null; gword = ({ gate: '성문', elf_gate: '숲 관문', dwarf_gate: '산문', pirate_gate: '항구 관문', bone_gate: '부락 대문', free_gate: '열린문' }[ST && ST.gate]) || '성문'; } catch (e) { }
      rows = '<button class="isorow sm" onclick="ACT.hfGoItem(\'gate\')">' +
        '<span class="facic">↘</span>' +
        '<span class="nm">남쪽 · ' + gword + ' 안 ' + es((REG[region] && REG[region].name) || '마을') + '<i>문을 지나 마을로 들어간다 · 들판으로 나가려면 동·서·북쪽 길</i></span>' +
        '<span class="go">들어간다</span></button>' + rows;
    }
    return '<div class="isosec">이어지는 길 <i style="opacity:.6">가장자리로 나가면 이웃 들판</i></div>' +
      (rows || '<div class="isoempty">이어지는 땅이 보이지 않는다.</div>');
  }
  function bar(cls, label, cur, max) {
    var p = Math.round(cl((cur || 0) / Math.max(1, max) * 100, 0, 100));
    return '<div class="isob"><span>' + label + '</span><i><b class="' + cls + '" style="width:' + p + '%"></b></i><em>' + Math.round(cur || 0) + '</em></div>';
  }
  function regionActs(region, r) {
    var b = [];
    var n = (window.curNode ? curNode() : null);
    if (n && n.place === region) b.push('<button class="btn gold wide sm" onclick="go(\'story\')">이야기 계속 · ' + es(n.title) + '</button>');
    var sides = (window.SIDE || []).filter(function (s) { return s.place === region && (!s.showIf || cond(s.showIf)) && !(s.repeat ? false : G.seen[s.id]); });
    var g = [];
    if (r.fish && r.fish.length) g.push('<button class="btn ghost sm" onclick="go(\'fish\')">낚시</button>');
    if (r.inn) g.push('<button class="btn ghost sm" onclick="A(\'inn\')">여관 · ' + r.inn + '금화</button>');
    if (r.forge) g.push('<button class="btn ghost sm" onclick="go(\'forge\')">대장간</button>');
    if (r.kitchen) g.push('<button class="btn ghost sm" onclick="go(\'kitchen\')">부엌</button>');
    if (r.shop && r.shop.length) g.push('<button class="btn ghost sm" onclick="go(\'shop\')">상점</button>');
    g.push('<button class="btn ghost sm" onclick="go(\'board\')">의뢰 게시판</button>');
    g.push('<button class="btn ghost sm" onclick="A(\'towerEnter\',1)">시련의 탑</button>');
    g.push('<button class="btn ghost sm" onclick="A(\'tmTravel\')">길 떠나기</button>');
    sides.slice(0, 2).forEach(function (s2) {
      b.push('<button class="btn ghost wide sm" onclick="enterStory(\'' + s2.id + '\',{side:1})">곁길 · ' + es(s2.title) + '</button>');
    });
    return '<div class="isosec">이 땅에서</div>' +
      (b.length ? '<div class="isoblk">' + b.join('') + '</div>' : '') +
      '<div class="grid2" style="gap:5px">' + g.join('') + '</div>';
  }

  /* ── 다가가기·동작 ─────────────────────────── */
  /* ── 다가가기·동작 ─────────────────────────── */
  function prepMarks(d) {
    d.items.forEach(function (it) {
      if (it.kind === 'gate') it.paint = function () { };
      else if (it.kind === 'check') it.paint = paintCheck;
      else if (it.kind === 'battle') it.paint = paintBattle;
      else if (it.kind === 'raid') it.paint = paintRaid;
      else if (it.kind === 'convoy') it.paint = paintConvoy;
    });
  }
  function paintBattle(g, sc, it, pos) {
    var S = window.ISO ? ISO.scale() : 24;
    var pulse = 0.5 + 0.5 * Math.sin(sc.t * 4);
    var gr = g.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, S * 1.9);
    gr.addColorStop(0, 'rgba(255,140,60,' + (0.30 + pulse * 0.16) + ')');
    gr.addColorStop(1, 'rgba(255,120,40,0)');
    g.fillStyle = gr;
    g.beginPath(); g.ellipse(pos.x, pos.y, S * 1.9, S * 1.9 * .55, 0, 0, 6.2832); g.fill();
    g.strokeStyle = 'rgba(255,170,90,' + (0.5 + pulse * .4) + ')'; g.lineWidth = Math.max(1.5, S * .06);
    g.beginPath(); g.ellipse(pos.x, pos.y, S * (1.0 + pulse * .35), S * (.45 + pulse * .16), 0, 0, 6.2832); g.stroke();
    var cy = pos.y - S * 2.1;
    g.save();
    g.translate(pos.x, cy);
    g.fillStyle = 'rgba(24,16,10,.85)';
    g.beginPath(); g.arc(0, 0, S * .62, 0, 6.2832); g.fill();
    g.strokeStyle = 'rgba(255,176,96,.95)'; g.lineWidth = Math.max(1.5, S * .07); g.stroke();
    g.strokeStyle = '#f4e2bc'; g.lineWidth = Math.max(2, S * .085); g.lineCap = 'round';
    g.beginPath(); g.moveTo(-S * .3, S * .3); g.lineTo(S * .3, -S * .3);
    g.moveTo(S * .26, S * .32); g.lineTo(-S * .26, -S * .28); g.stroke();
    g.strokeStyle = 'rgba(120,80,40,.95)'; g.lineWidth = Math.max(2, S * .06);
    g.beginPath(); g.moveTo(-S * .34, S * .38); g.lineTo(-S * .26, S * .26); g.moveTo(S * .3, S * .38); g.lineTo(S * .24, S * .26); g.stroke();
    g.fillStyle = 'rgba(255,200,110,' + (0.5 + pulse * .4) + ')';
    for (var i = 0; i < 3; i++) {
      var a = sc.t * 2 + i * 2.1;
      g.beginPath(); g.arc(Math.cos(a) * S * .34, Math.sin(a) * S * .2 - S * .2, S * .055, 0, 6.2832); g.fill();
    }
    g.restore();
    for (var k = 0; k < 3; k++) {
      var ph = (sc.t * .5 + k / 3) % 1;
      g.fillStyle = 'rgba(120,110,100,' + (0.14 * (1 - ph)) + ')';
      g.beginPath(); g.arc(pos.x + Math.sin(sc.t + k) * S * .2, cy - ph * S * 1.8, S * (.2 + ph * .45), 0, 6.2832); g.fill();
    }
  }
  /* 습격 표식: 붉은 테두리에 뿔 달린 해골 */
  function paintRaid(g, sc, it, pos) {
    var S = window.ISO ? ISO.scale() : 24;
    var pulse = 0.5 + 0.5 * Math.sin(sc.t * 3.4);
    var gr = g.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, S * 2.1);
    gr.addColorStop(0, 'rgba(214,70,50,' + (0.32 + pulse * 0.18) + ')');
    gr.addColorStop(1, 'rgba(200,60,40,0)');
    g.fillStyle = gr;
    g.beginPath(); g.ellipse(pos.x, pos.y, S * 2.1, S * 2.1 * .55, 0, 0, 6.2832); g.fill();
    g.strokeStyle = 'rgba(255,120,90,' + (0.55 + pulse * .35) + ')'; g.lineWidth = Math.max(1.6, S * .07);
    g.beginPath(); g.ellipse(pos.x, pos.y, S * (1.1 + pulse * .4), S * (.5 + pulse * .18), 0, 0, 6.2832); g.stroke();
    var cy = pos.y - S * 2.0;
    g.save();
    g.translate(pos.x, cy);
    g.fillStyle = 'rgba(22,12,9,.9)';
    g.beginPath(); g.arc(0, 0, S * .68, 0, 6.2832); g.fill();
    g.strokeStyle = 'rgba(255,150,110,.95)'; g.lineWidth = Math.max(1.6, S * .07); g.stroke();
    /* 뿔 */
    g.fillStyle = '#efe2c2';
    g.beginPath(); g.moveTo(-S * .56, -S * .34); g.lineTo(-S * .82, -S * .92); g.lineTo(-S * .26, -S * .56); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(S * .56, -S * .34); g.lineTo(S * .82, -S * .92); g.lineTo(S * .26, -S * .56); g.closePath(); g.fill();
    /* 해골 얼굴 */
    g.fillStyle = '#f2e4c6';
    g.beginPath(); g.ellipse(0, -S * .05, S * .34, S * .38, 0, 0, 6.2832); g.fill();
    g.fillStyle = '#2a1a12';
    g.beginPath(); g.arc(-S * .13, -S * .1, S * .09, 0, 6.2832); g.fill();
    g.beginPath(); g.arc(S * .13, -S * .1, S * .09, 0, 6.2832); g.fill();
    g.fillRect(-S * .08, S * .12, S * .16, S * .1);
    g.restore();
    for (var k = 0; k < 3; k++) {
      var ph = (sc.t * .55 + k / 3) % 1;
      g.fillStyle = 'rgba(150,80,60,' + (0.16 * (1 - ph)) + ')';
      g.beginPath(); g.arc(pos.x + Math.sin(sc.t + k) * S * .22, cy - ph * S * 1.9, S * (.2 + ph * .5), 0, 6.2832); g.fill();
    }
  }
  function paintCheck(g, sc, it, pos) {
    var S = window.ISO ? ISO.scale() : 24;
    g.fillStyle = 'rgba(14,10,6,.24)';
    g.beginPath(); g.ellipse(pos.x, pos.y, S * .9, S * .34, 0, 0, 6.2832); g.fill();
    g.strokeStyle = 'rgba(60,42,26,.95)'; g.lineWidth = Math.max(2, S * .08);
    g.beginPath(); g.moveTo(pos.x - S * .8, pos.y - S * .55); g.lineTo(pos.x + S * .8, pos.y - S * .55); g.stroke();
    g.fillStyle = '#c8443a';
    g.fillRect(pos.x - S * .7, pos.y - S * .68, S * .4, S * .24);
    g.fillStyle = '#f0e4c8';
    g.fillRect(pos.x - S * .3, pos.y - S * .68, S * .4, S * .24);
    g.fillStyle = '#c8443a';
    g.fillRect(pos.x + S * .1, pos.y - S * .68, S * .4, S * .24);
    g.strokeStyle = 'rgba(60,42,26,.95)'; g.lineWidth = Math.max(1.5, S * .05);
    g.strokeRect(pos.x - S * .7, pos.y - S * .68, S * 1.2, S * .24);
  }
  function paintConvoy(g, sc, it, pos) {
    var S = window.ISO ? ISO.scale() : 24;
    var pulse = 0.5 + 0.5 * Math.sin(sc.t * 3);
    g.strokeStyle = 'rgba(230,210,170,' + (0.4 + pulse * .3) + ')'; g.lineWidth = Math.max(1.5, S * .05);
    g.beginPath(); g.ellipse(pos.x, pos.y, S * .9, S * .4, 0, 0, 6.2832); g.stroke();
  }

  /* ── 들판 가장자리: 이웃 들판으로 걸어 넘어간다 ─────────────
     경계에 닿으면 잠깐 뒤에 다음 들판으로 이어 걸음한다. 바다 쪽은
     배를 부르는 안내를 연다. */
  function hfEdgeGo(ex) {
    if (!ex || UI.flGoing) return false;
    if (ex.sea) { try { FL.seaOpen(ex); } catch (e) { } return false; }
    if (!ex.to) return false;
    UI.flGoing = 1;
    setTimeout(function () { UI.flGoing = 0; try { FL.cross(ex); } catch (e) { } }, 60);
    return true;
  }
  ACT.hfExit = function (dir) {
    var ex = (window.FL ? FL.exitOf(G.place, dir) : null);
    if (ex) hfEdgeGo(ex);
  };
  function arriveAt(it) {
    if (!it) return;
    if (it.kind && it.kind.indexOf('v27') === 0 && window.V27 && V27.arrive) { try { V27.arrive(it); } catch (e) { } return; }
    if (it.kind === 'exit') { hfEdgeGo(it.exit); return; }
    if (it.kind === 'gate') { hfGateOpen(); return; }
    if (it.kind === 'check') { checkpointOpen(); return; }
    if (it.kind === 'battle') { battleChoice(it); return; }
    if (it.kind === 'raid') { raidOpen(it); return; }
    if (it.kind === 'convoy') { convoyOpen(); return; }
    if (it.kind === 'bounty') { if (window.bountyMeet) bountyMeet(it.id); return; }
    if (it.kind === 'secret') { if (window.ACT.secretOpen) ACT.secretOpen(it); return; }
    if (it.kind === 'found') { ACT.foundTown(); return; }
    if (it.kind === 'mob' || it.kind === 'hunt') { openEngage(it); return; }
    if (it.kind === 'wild') { go('tame'); return; }
    if (it.kind === 'npc') { talk(it); return; }
    if (it.kind === 'lair') {
      modal('<h3>굴</h3><p class="lead">바위 밑에 뚫린 굴이다. 안에서 짐승 냄새가 난다.</p>' +
        '<div class="grid2 mt10"><button class="btn" onclick="closeModal();go(\'fight\')">들어가 본다</button>' +
        '<button class="btn ghost" onclick="closeModal()">나간다</button></div>');
      return;
    }
    if (it.kind === 'tree') { chopTree(it); return; }
    if (it.kind === 'stump') { toast('그루터기다 · 여기서 나무를 베었다'); return; }
    if (it.kind === 'loot') { takeLoot(it); return; }
    if (it.kind === 'clashwin') { openEngage(it); return; }
    if (PROP[it.kind] || it.vreg) { gatherSpot(it); return; }
  }
  /* 진 쪽이 남긴 전리품을 거둔다 */
  function takeLoot(it) {
    if (!it || it.gone) return;
    var got = [];
    var kindOf = { deer: ['meat', 'leather'], boar: ['meat', 'leather'], wolf: ['fur', 'fang'], wolfalpha: ['fur', 'fang'], bear: ['bearhide', 'meat'], goblin2: ['bone', 'leather'], bandit: ['leather', 'bone'], guard: ['leather', 'bone'], skeleton: ['bone', 'boneash'], orc_warrior: ['leather', 'fang'], orc_hunter: ['leather', 'fang'], troll: ['thickleather', 'bone'], golem: ['stone', 'heartstone'], deer2: ['meat', 'leather'] }[it.id] || ['meat', 'leather'];
    kindOf.forEach(function (k) { if (ITEMS[k]) { addItem(k, 1); got.push(itemName(k)); } });
    toast('전리품을 거뒀다 · ' + got.join(', '));
    it.gone = 1;
    try { ISO.removeItem(it.key); } catch (e) { }
    refreshSide();
  }
  function quiet(fn) {
    UI.isoGathering = 1;
    try { fn(); } finally { UI.isoGathering = 0; }
  }
  function openEngage(it) {
    var host = document.getElementById('isoEngage'); if (!host) return;
    var pos = ISO.toScreen(it.x, it.y);
    host.innerHTML = '<img src="' + it.src + '" alt="">' +
      '<span class="tx"><b>' + es(it.label) + '</b><i>' + es(it.sub) + '</i></span>' +
      '<button class="go" onclick="A(\'hfEngage\',\'' + es(it.key) + '\')">' + (it.kind === 'hunt' ? '사냥한다' : '싸운다') + '</button>' +
      '<button class="back" onclick="A(\'hfLeave\')">물러난다</button>';
    /* ?v=69: 감춰진 채(display:none) 잰 폭은 0이라 판이 화면 밖으로 나가고 단추가 잘렸다.
       먼저 보이게 한 뒤 실제 폭으로 자리를 잡는다. */
    host.classList.add('on');
    var w = host.offsetWidth || 300;
    var stageW = (SCN ? SCN.w : 360);
    host.style.left = cl(pos.x, w / 2 + 8, Math.max(w / 2 + 8, stageW - w / 2 - 8)) + 'px';
    host.style.top = Math.max(56, pos.y - 10) + 'px';
    /* 글꼴·그림이 늦게 붙거나 좁은 화면에서 transform 이 달라도 판 전체가 화면 안에 남게 한다 */
    requestAnimationFrame(function () {
      var st = host.parentElement; if (!st) return;
      var sr = st.getBoundingClientRect(), hr = host.getBoundingClientRect();
      var dx = 0;
      if (hr.right > sr.right - 8) dx = (sr.right - 8) - hr.right;
      else if (hr.left < sr.left + 8) dx = (sr.left + 8) - hr.left;
      if (dx) host.style.left = ((parseFloat(host.style.left || '0') || 0) + dx) + 'px';
    });
    UI.hfEngageKey = it.key;
  }
  function hideEngage() {
    var host = document.getElementById('isoEngage');
    if (host) host.classList.remove('on');
    UI.hfEngageKey = null;
  }
  ACT.hfEngage = function (key) {
    var it = findItem(key); hideEngage();
    if (!it) return;
    if (it.kind === 'hunt') {
      /* ?v=67: 들판 목록의 '꿩 · 2마리'와 실제 전투에 서는 마릿수를 맞춘다.
         같은 사냥감 자리가 여럿이면 그 수만큼 한 전투에 등장한다. */
      var n = 1;
      try {
        var sc = ISO.scene();
        if (sc && sc.items) {
          var c = 0;
          for (var i = 0; i < sc.items.length; i++) {
            var x = sc.items[i];
            if (x && !x.gone && x.kind === 'hunt' && x.id === it.id) c++;
          }
          if (c > 0) n = c;
        }
      } catch (e) { }
      n = Math.max(1, Math.min(6, n));
      startBattle(it.id, { hunt: 1, mode: 'hunt', count: n, back: UI.view === 'region' ? 'region' : 'hunt' });
      return;
    }
    startBattle(it.id, { back: UI.view === 'region' ? 'region' : 'hunt' });
  };
  ACT.hfLeave = function () {
    hideEngage();
    if (!SCN) return;
    var p = SCN.party;
    var back = { x: p.x, y: p.y - 4 };
    ISO.scene().tx = back.x; ISO.scene().ty = Math.max(2, back.y);
  };
  function findItem(key) {
    var list = ISO.scene() ? ISO.scene().items : [];
    for (var i = 0; i < list.length; i++) if (list[i].key === key) return list[i];
    return null;
  }
  ACT.hfGoItem = function (key) {
    var it = findItem(key); if (!it || !SCN) return;
    if (window.ISO && ISO.walkToItem) { ISO.walkToItem(it); return; }
    var p = SCN.party, dx = p.x - it.x, dy = p.y - it.y, d = Math.hypot(dx, dy) || 1;
    var st = it.stand || 1.5;
    SCN.pending = it;
    SCN.tx = cl(it.x + dx / d * st, 1, SCN.W - 1);
    SCN.ty = cl(it.y + dy / d * st, 1, SCN.H - 1);
  };
  function talk(it) {
    try { window.__v42talked = 1; } catch (e) { }
    if (window.npcOpen) {
      var line = (it.npc && it.npc.line) || '길은 조용하오. 조심해서 가시오.';
      var role = /경비|순찰|징집/.test(it.label || '') ? 'guard' : /행상|약재|노점/.test(it.label || '') ? 'merchant' : /도적|강도|산적/.test(it.label || '') ? 'raider' : 'traveller';
      npcOpen(it.id || it.key, { role: role, name: it.label || '나그네', line: line, placeName: (REG[G.place] && REG[G.place].name) || '' });
      return;
    }
    modal('<h3>' + es(it.label || '나그네') + '</h3><button class="btn gold wide mt10" onclick="closeModal()">알겠다</button>');
  }

  /* ── 관문: 짚어 걸어가면 검문을 받고 마을로 들어간다 ───────── */
  function hfGateOpen() {
    var ST = (window.rtPlaceStyle && rtPlaceStyle(G.place)) || null;
    var fare = (window.rtFareOf ? rtFareOf(G.place) : (ST ? ST.fare : 'hostile'));
    var gword = ST ? ({ gate: '성문', elf_gate: '숲 관문', dwarf_gate: '산문', pirate_gate: '항구 관문', bone_gate: '부락 대문', free_gate: '열린문' }[ST.gate] || '성문') : '성문';
    var passed = G.flags['pass|' + G.place + '|' + G.day];
    var mon = !!(G.monster);
    if (ST && ST.style === 'monster') {
      if (mon) {
        modal('<h3>' + esc(gword) + ' 앞</h3><p class="lead">파수꾼이 뼈 창을 세웠다가, 네 냄새를 맡고 비켜선다.<br>“……같은 부락 것이군. 들어가라.”</p>' +
          '<button class="btn gold wide mt10" onclick="closeModal();ACT.hfEnterTown()">부락으로 들어간다</button>');
      } else {
        modal('<h3>' + esc(gword) + ' 앞 · 파수꾼</h3><p class="lead">해골을 꿴 창이 길을 막는다. 파수꾼이 낮게 웃는다.<br>“사람 냄새가 나는군. 무엇을 가지러 왔나.”</p>' +
          '<div class="small">부락의 파수꾼은 힘을 보이거나 값을 내면 길을 비켜 준다.</div>' +
          '<div class="grid2 mt10">' +
          '<button class="btn gold" onclick="closeModal();ACT.hfPass(\'monfee\',' + (4 + (G.level || 1)) + ')">값을 낸다 · ' + (4 + (G.level || 1)) + '금화</button>' +
          '<button class="btn" onclick="closeModal();ACT.hfPass(\'monfight\',0)">힘을 보인다</button>' +
          '<button class="btn ghost" onclick="closeModal();ACT.hfPass(\'montalk\',0)">말로 설득한다</button>' +
          '<button class="btn ghost" onclick="closeModal()">돌아선다</button></div>');
      }
      return;
    }
    if (fare === 'free') {
      modal('<h3>' + esc(gword) + ' 앞</h3><p class="lead">문에는 어느 왕국 깃발도 없다. 대신 열린 손을 새긴 나무패가 걸려 있다.<br>경비대가 고개를 끄덕인다.<br>“종족은 묻지 않소. 무기만 들고 다투지 마시오.”</p>' +
        '<div class="small">자유 도시 연방 · 모든 종족과 몬스터의 출입이 허락된 땅이다.</div>' +
        '<button class="btn gold wide mt10" onclick="closeModal();ACT.hfEnterTown()">' + esc(gword) + '을 지나 들어간다</button>');
      return;
    }
    if (mon) {
      modal('<h3>' + esc(gword) + ' 앞 · 경비병</h3><p class="lead">창끝이 일제히 너를 향한다. 경비병이 뒤로 물러서며 소리친다.<br>“몬스터다! 문을 닫아라!”<br>이 마을은 너 같은 것을 들이지 않는다.</p>' +
        '<div class="grid2 mt10">' +
        '<button class="btn gold" onclick="closeModal();ACT.hfMonHide()">모습을 감추고 몰래 들어간다</button>' +
        '<button class="btn ember" onclick="closeModal();ACT.hfMonFight()">경비병을 밀어붙인다</button></div>' +
        '<button class="btn ghost wide mt8" onclick="closeModal()">물러난다</button>');
      return;
    }
    if (passed) {
      modal('<h3>' + esc(gword) + ' 앞</h3><p class="lead">경비병이 손을 흔든다. “오늘은 이미 확인했소. 들어가시오.”</p>' +
        '<button class="btn gold wide mt10" onclick="closeModal();ACT.hfEnterTown()">마을로 들어간다</button>');
      return;
    }
    checkpointOpen(function () { ACT.hfEnterTown(); }, gword);
  }
  ACT.hfMonHide = function () {
    var p = 0.32 + ((G.moral && G.moral.good) || 0) * 0.003;
    if (Math.random() < p) { toast('낮은 자세로 성벽 그늘을 지나 마을에 들었다'); ACT.hfEnterTown(); return; }
    toast('경비병이 발소리를 들었다 · 창이 겨눠진다');
    G.flags.wanted = 1;
    try { if (window.moralInit) { var m = moralInit(); m.wanted = Math.min(5, m.wanted + 1); m.bounty = (m.bounty || 0) + 25; } } catch (e) { }
    ACT.hfMonFight();
  };
  ACT.hfMonFight = function () {
    try {
      startBattle('guard', { back: UI.view === 'region' ? 'region' : 'hunt', raidSide: 'mob' });
      if (UI.battle) {
        window.btlRaidTitle && btlRaidTitle('마을 경비병 무리', 'human');
        UI.battle.foe.art = 'human';
        UI.battle.allies.push({ kind: 'guest', id: 'mk1', name: '내 무리', hp: 44, maxHp: 44, atk: 10, def: 3, fig: figOf(MON && G.monster && G.monster.art ? G.monster.art : 'goblin') });
      }
      G.flags.wanted = 1;
      try { addRep(placeRepKey(), -4); } catch (e) { }
    } catch (e) { toast('경비병과 부딪쳤다'); }
  };

  /* ── 검문소 ───────────────────────────────── */
  ACT.hfCheckOpen = function () { checkpointOpen(); };
  ACT.hfBattleTest = function () { battleChoice({}); };
  ACT.hfConvoyTest = function () { convoyOpen(); };
  ACT.hfEnterTown = function () {
    UI.tmEntry = 'gate';
    UI.tmPos = UI.tmPos || {};
    go('region');
  };
  function passOn() {
    var f = UI.hfPassNext; UI.hfPassNext = null;
    if (f) { try { f(); } catch (e) { ACT.hfEnterTown(); } return; }
    ACT.hfEnterTown();
  }
  window.hfPassOn = passOn;
  function checkpointOpen(after, gword) {
    var key = 'pass|' + G.place + '|' + G.day;
    var wanted = (G.moral && G.moral.wanted) || 0;
    var fee = 3 + Math.round((G.level || 1) * 1.1);
    var claimed = wanted > 0;
    var ST = (window.rtPlaceStyle && rtPlaceStyle(G.place)) || null;
    var word = gword || '검문소';
    UI.hfPassNext = after || null;
    if (G.monster) { /* 몬스터는 검문에서 곧바로 제지된다 */ hfGateOpen(); return; }
    if (G.flags[key]) {
      modal('<h3>' + esc(word) + '</h3><p class="lead">“오늘은 이미 확인했소. 지나가시오.”</p>' +
        '<button class="btn gold wide mt10" onclick="closeModal();ACT.hfEnterTown()">마을로 들어간다</button>');
      return;
    }
    if (claimed) fee = fee * 3;
    var who = (ST && ST.guardName) || '경비병';
    modal('<h3>' + esc(word) + '</h3>' +
      '<p class="lead">“잠깐. 어디서 와서 어디로 가는 거요?”<br>' + esc(who) + ' 둘이 창을 세우고 길을 막았다.</p>' +
      (claimed ? '<div class="warnbox mt8">수배 중인 얼굴이다 · 통행료 ' + fee + '금화를 요구한다</div>' : '<div class="small">통행료 ' + fee + '금화를 요구한다.</div>') +
      (ST ? '<div class="small">' + esc(ST.name) + ' · ' + (ST.fare === 'wary' ? '이종족에게는 눈이 날카롭다' : '문이 좁다') + '</div>' : '') +
      '<div class="grid2 mt10">' +
      '<button class="btn gold" onclick="closeModal();ACT.hfPass(\'fee\',' + fee + ')">통행료를 낸다</button>' +
      '<button class="btn" onclick="closeModal();ACT.hfPass(\'id\',0)">신분을 밝힌다</button>' +
      '<button class="btn" onclick="closeModal();ACT.hfPass(\'talk\',0)">말로 설득한다</button>' +
      '<button class="btn ghost" onclick="closeModal();ACT.hfPass(\'bribe\',' + (fee * 2) + ')">뇌물을 준다</button>' +
      '</div><button class="btn ember wide mt8" onclick="closeModal();ACT.hfPass(\'force\',0)">돌파한다</button>' +
      '<button class="btn ghost wide mt6" onclick="closeModal()">물러난다</button>');
  }
  ACT.hfPass = function (how, fee) {
    var key = 'pass|' + G.place + '|' + G.day;
    var bg = G.startBg;
    if (how === 'fee') {
      if (G.gold < fee) { toast('돈이 모자란다 · ' + fee + '금화'); return; }
      gold(-fee); G.flags[key] = 1;
      toast('통행료 ' + fee + '금화를 냈다 · ' + '길이 열렸다');
      passOn(); return;
    }
    if (how === 'monfee') {
      if (G.gold < fee) { toast('값이 모자란다 · ' + fee + '금화'); return; }
      gold(-fee); G.flags[key] = 1;
      toast('값을 냈다 · 파수꾼이 문을 비켜 준다');
      passOn(); return;
    }
    if (how === 'montalk') {
      var pm = .3 + ((G.moral && G.moral.good) || 0) * .003;
      if (Math.random() < pm) { G.flags[key] = 1; toast('말이 통했다 · 파수꾼이 어깨를 으쓱한다'); passOn(); return; }
      toast('“말은 필요 없다. 힘을 보여라.”');
      return;
    }
    if (how === 'monfight') {
      G.flags[key] = 1;
      toast('힘을 보였다 · 파수꾼이 길을 비켜 준다');
      try { gold(6); } catch (e) { }
      passOn(); return;
    }
    if (how === 'bribe') {
      if (G.gold < fee) { toast('돈이 모자란다'); return; }
      gold(-fee); G.flags[key] = 1;
      try { addRep(placeRepKey(), -1); } catch (e) { }
      toast('슬쩍 건넸다 · 아무도 눈치채지 못했다');
      passOn(); return;
    }
    if (how === 'id') {
      if (bg === 'soldier' || bg === 'lord' || bg === 'knight') {
        G.flags[key] = 1;
        toast('신분증을 보였다 · 경비병이 길을 빼주었다'); passOn(); return;
      }
      toast('“근거가 안 되는구려.” 쑤시로 걷힐 것 같지 않다');
      return;
    }
    if (how === 'talk') {
      var p = 0.32 + ((G.moral && G.moral.good) || 0) * 0.004 + (window.jobHas && jobHas('사람') ? .1 : 0);
      if (Math.random() < p) { G.flags[key] = 1; toast('말이 통했다 · 오늘은 그냥 보내준다'); passOn(); return; }
      toast('경비병이 고개를 갖는다 · “아니오.”');
      return;
    }
    if (how === 'force') {
      try {
        startBattle('bandit', { back: 'hunt' });
        if (UI.battle && UI.battle.foe) { window.btlRaidTitle && btlRaidTitle('성문 경비병 무리', 'human'); }
        if (UI.battle) UI.battle.passKey = key;
        if (window.moralInit) { var m = moralInit(); m.wanted = Math.min(5, m.wanted + 1); m.bounty = (m.bounty || 0) + 20; }
        G.flags.wanted = 1;
        try { addRep(placeRepKey(), -3); } catch (e) { }
      } catch (e) { toast('길을 열었다'); }
    }
  };

  /* ── 전투 중인 자리에 붙는다 ───────────────── */
  function battleChoice(it) {
    modal('<h3>전투 중</h3><p class="lead">길에서 경비병 둘과 강도 둘이 맞부닷졌다. 칼이 부닥치는 소리가 길게 남는다.<br>어느 편에 붙을 것인가.</p>' +
      '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal();ACT.hfSide(\'guard\')">경비병 편에 붙는다</button>' +
      '<button class="btn ember" onclick="closeModal();ACT.hfSide(\'raid\')">강도 편에 붙는다</button></div>' +
      '<button class="btn ghost wide mt8" onclick="closeModal();ACT.hfSide(\'pass\')">지나친다</button>');
  }
  ACT.hfSide = function (side) {
    if (side === 'pass') { toast('싸움을 비켜 지나갔다'); return; }
    try {
      if (side === 'guard') {
        startBattle('bandit', { back: 'hunt' });
        if (UI.battle) {
          window.btlRaidTitle && btlRaidTitle('강도단 무리');
          UI.battle.sideChoice = 'guard';
          UI.battle.allies.push({ kind: 'guest', id: 'g1', name: '마을 경비병', hp: 52, maxHp: 52, atk: 11, def: 4, fig: 'img/btl/ally-guard.png' });
          UI.battle.allies.push({ kind: 'guest', id: 'g2', name: '마을 경비병', hp: 52, maxHp: 52, atk: 11, def: 4, fig: 'img/btl/ally-guard.png' });
        }
      } else {
        startBattle('bandit', { back: 'hunt' });
        if (UI.battle) {
          window.btlRaidTitle && btlRaidTitle('마을 경비병 무리', 'human');
          UI.battle.foe.art = 'human';
          UI.battle.sideChoice = 'raid';
          UI.battle.allies.push({ kind: 'guest', id: 'r1', name: '강도', hp: 46, maxHp: 46, atk: 10, def: 2, fig: 'img/btl/raider.png' });
          UI.battle.allies.push({ kind: 'guest', id: 'r2', name: '강도', hp: 46, maxHp: 46, atk: 10, def: 2, fig: 'img/btl/raider.png' });
        }
      }
    } catch (e) { toast('전투가 붙었다'); }
  };
  var oldBEnd = ACT.bEnd;
  ACT.bEnd = function () {
    var B = UI.battle;
    var preSide = B && B.raidSide, prePass = B && B.passKey;
    if (B && B.sideChoice && G.hp > 0) {
      if (B.sideChoice === 'guard') {
        gold(34); try { addRep(placeRepKey(), 3); } catch (e) { }
        toast('경비병을 돕어 강도를 쫓았다 · 사례 34금화 · 평판이 올랐다');
      } else {
        gold(46);
        if (window.moralInit) { var m = moralInit(); m.wanted = Math.min(5, m.wanted + 2); m.bounty = (m.bounty || 0) + 30; }
        G.flags.wanted = 1;
        try { addRep(placeRepKey(), -4); } catch (e) { }
        toast('강도와 함께 경비병을 밀었다 · 46금화 · 수배가 올랐다');
      }
      B.sideChoice = null;
    }
    var r = oldBEnd.apply(this, arguments);
    if (preSide && G.hp > 0) {
      if (preSide === 'guard') {
        gold(38); try { addRep(placeRepKey(), 3); } catch (e) { }
        toast('경비병과 함께 습격을 막았다 · 사례 38금화 · 평판이 올랐다');
      } else {
        gold(52);
        try { if (window.moralInit) { var m2 = moralInit(); m2.wanted = Math.min(5, m2.wanted + 2); m2.bounty = (m2.bounty || 0) + 34; } } catch (e) { }
        G.flags.wanted = 1;
        try { addRep(placeRepKey(), -4); } catch (e) { }
        toast('몬스터와 함께 경비병을 밀었다 · 52금화 · 수배가 올랐다');
      }
      clearRaid(preSide);
    }
    if (prePass && G.hp > 0) G.flags[prePass] = 1;
    return r;
  };

  /* ── 죄수 호송 ─────────────────────────────── */
  function convoyOpen() {
    modal('<h3>죄수 호송</h3><p class="lead">경비병 둘이 사슬로 이은 무리를 끌고 간다. 모두 얼굴이 검게 지쳤다.<br>한 사람이 나를 본다.</p>' +
      '<div class="grid2 mt10"><button class="btn" onclick="closeModal();ACT.hfConvoy(\'free\')">사슬을 끊어 준다</button>' +
      '<button class="btn ghost" onclick="closeModal();ACT.hfConvoy(\'watch\')">지켜본다</button></div>' +
      '<button class="btn ember wide mt8" onclick="closeModal();ACT.hfConvoy(\'take\')">경비병을 밀고 데려간다</button>');
  }
  ACT.hfConvoy = function (how) {
    if (how === 'watch') { toast('말없이 지나쳤다'); return; }
    if (how === 'free') {
      if (Math.random() < .55) {
        try { addRep(placeRepKey(), 2); } catch (e) { }
        if (window.moralInit) moralInit().good += 4;
        toast('사슬을 끊었다 · 무리가 흩어져 숨었다');
      } else {
        toast('경비병이 먼저 알아챘다');
        startBattle('bandit', { back: 'hunt' });
        if (UI.battle) { UI.battle.foe.name = '호송 경비병'; if (window.moralInit) { var m = moralInit(); m.wanted = Math.min(5, m.wanted + 1); } }
      }
      return;
    }
    startBattle('bandit', { back: 'hunt' });
    if (UI.battle) { UI.battle.foe.name = '호송 경비병'; UI.battle.sideChoice = 'take'; }
    if (window.moralInit) { var m2 = moralInit(); m2.wanted = Math.min(5, m2.wanted + 2); m2.bounty = (m2.bounty || 0) + 35; }
    try { addRep(placeRepKey(), -4); } catch (e) { }
  };
  ACT.hfSetMean = function (m) {
    UI.hfMean = (m === 'horse') ? 'horse' : 'walk';
    if (SCN) ISO.setMount(UI.hfMean);
    toast(UI.hfMean === 'horse' ? '말에 올랐다 · 빨리 다닌다' : '말에서 내렸다');
    refreshSide();
  };
  function refreshSide() {
    var host = document.querySelector('.isoside'); if (!host) return;
    var region = G.place, r = REG[region] || { name: '들' };
    var d = scene();
    host.outerHTML = sideHtml(region, r, d, UI.view === 'hunt' ? 'hunt' : 'region');
    var hud = document.getElementById('hud'); if (hud && window.hudHtml) hud.innerHTML = hudHtml();
  }
  ACT.hfPosSave = function (x, y) { storePos(x, y); };

  /* ── 화면 붙이기 ─────────────────────────────── */
  var oldHunt = VIEWS.hunt;
  VIEWS.hunt = function (sc) {
    var region = G.place;
    if (!REG[region]) { if (oldHunt) oldHunt(sc); return; }
    if (UI.tmTab === '글 목록') {
      sc.dataset.hfList = '1';
      if (oldHunt) oldHunt(sc);
      sc.innerHTML = '<div class="pad" style="padding-bottom:0"><div class="tmseg">' +
        '<button class="pill" onclick="A(\'tmTab\',\'들판\')">들판</button>' +
        '<button class="pill gold" onclick="A(\'tmTab\',\'글 목록\')">글 목록</button></div></div>' + sc.innerHTML;
      return;
    }
    tpl(sc);
  };
  var oldRegion = VIEWS.region;
  VIEWS.region = function (sc) {
    if (window.tmIsTown && tmIsTown(G.place)) { if (oldRegion) oldRegion(sc); return; }
    if (!REG[G.place]) { if (oldRegion) oldRegion(sc); return; }
    if (UI.tmTab === '글 목록') {
      sc.dataset.hfList = '1';
      if (oldRegion) oldRegion(sc);
      sc.innerHTML = '<div class="pad" style="padding-bottom:0"><div class="tmseg">' +
        '<button class="pill" onclick="A(\'tmTab\',\'들판\')">들판</button>' +
        '<button class="pill gold" onclick="A(\'tmTab\',\'글 목록\')">글 목록</button></div></div>' + sc.innerHTML;
      return;
    }
    tpl(sc);
  };

  var oldRender = render;
  render = function () {
    var on = UI.view === 'hunt' || UI.view === 'region';
    document.documentElement.classList.toggle('scenemode', on);
    if (!on && SCN) { try { if (window.ISO && ISO.scene() === SCN) ISO.unmount(); } catch (e) { } SCN = null; }
    if (UI.isoGathering) return;
    oldRender();
  };

  window.hfWalkTo = function () {
    var town = window.tmIsTown && tmIsTown(G.place);
    if (town) { go('region'); return; }
    if (UI.view === 'hunt') return;
    go('hunt');
  };
  window.hfSceneOf = scene;
  window.hfRefreshSide = refreshSide;
})();
