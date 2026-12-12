/* ── 들판·사냥터: 워테일즈식으로 비스듬히 내려다보는 들판 ─────────
   땅을 비스듬히 내려다보는 화면 위를 일행이 짐수레와 함께 걸어 다니고,
   길 위의 행상인·경비병·여행자·강도·짐승도 제 갈 길을 간다.
   땅을 짚으면 그리로 걷고, 무엇을 짚으면 그 앞까지 걸어가 채집·사냥·
   대화·굴 입장이 이어진다. 오른쪽 위에는 곁지도가 있다. */
(function () {
  'use strict';

  var CRE_H = { wolf: 1.05, bear: 1.75, boar: 1.0, deer: 1.6, hare: 0.45, falcon: 0.5, goblin: 1.2, raider: 1.75, skeleton: 1.6, ghost: 1.75, golem: 2.1, dragon: 2.9, treant: 2.7, slime: 0.7, spider: 0.6 };
  var PROP = {
    herb: { src: 'img/field/herb.webp', n: '약초밭', act: '캔다', h: 0.7 },
    wood: { src: 'img/field/stump.webp', n: '벌목터', act: '벤다', h: 0.6 },
    ore: { src: 'img/field/ore.webp', n: '바위·광맥', act: '캔다', h: 0.95 },
    food: { src: 'img/field/berry.webp', n: '열매덤불', act: '딴다', h: 0.7 },
    lair: { src: 'img/field/cave.webp', n: '굴', act: '들어간다', h: 1.5 }
  };
  var KIND_W = { mob: '몬스터', hunt: '사냥감', wild: '야생' };
  var TREE = { forest: ['iso/tree-oak', 'iso/tree-pine'], plains: ['iso/tree-oak'], steppe: ['iso/tree-oak'], snow: ['iso/tree-pine'], swamp: ['art/prop-tree'], ash: ['art/prop-tree'], tomb: ['art/prop-tree'], ruin: ['art/prop-tree'], canyon: ['iso/rock'], peaks: ['iso/tree-pine'], coast: ['iso/tree-oak'], lake: ['iso/tree-pine'], fortress: ['iso/tree-pine'], capital: ['iso/tree-oak'], temple: ['art/prop-tree'], tower: ['art/prop-tree'], village: ['iso/tree-oak'], domain: ['iso/tree-oak'], desert: ['iso/rock'] };

  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function figOf(id) {
    var m = (window.MON && MON[id]) || null;
    if (window.btl2 && window.btl2.monFig) return window.btl2.monFig(m ? m.art : 'raider');
    return 'img/btl/raider.png';
  }
  function artOf(id) {
    var m = (window.MON && MON[id]) || null;
    if (window.btl2 && window.btl2.monFig) {
      var u = window.btl2.monFig(m ? m.art : 'raider');
      return u.replace(/^.*\//, '').replace(/\.png$/, '');
    }
    return 'raider';
  }
  function nameOf(id) { return (window.MON && MON[id] && MON[id].name) || '짐승'; }
  function hourWord() {
    var h = (G && G.hour !== undefined) ? G.hour : 12;
    if (h >= 5 && h < 10) return '아침';
    if (h >= 10 && h < 16) return '낮';
    if (h >= 16 && h < 20) return '해질녘';
    return '밤';
  }
  function posKey() { return 'hf|' + G.place; }
  function savedPos() { UI.hfPos = UI.hfPos || {}; return UI.hfPos[posKey()]; }
  function storePos(x, y) { UI.hfPos = UI.hfPos || {}; UI.hfPos[posKey()] = { x: x, y: y }; }
  window.hfMeanOf = function () { return UI.hfMean || 'walk'; };

  /* ── 장면 만들기 ─────────────────────────────── */
  function scene() {
    var region = G.place, r = REG[region] || { name: '들' };
    var m = (window.huntMapOf ? huntMapOf(region) : null) || { spots: [], props: [] };
    var W = 62, H = 62;
    var items = [], actors = [];
    (m.spots || []).forEach(function (p, i) {
      var x = cl(p.x / 360 * W, 4, W - 4), y = cl((330 - p.y) / 330 * H, 5, H - 5);
      if (p.k === 'mob' || p.k === 'hunt' || p.k === 'wild') {
        var art = artOf(p.id);
        items.push({
          key: p.k + '|' + p.id + '|' + i, kind: p.k, id: p.id, x: x, y: y,
          src: figOf(p.id), h: (CRE_H[art] || 38), stand: 1.7, mob: p.k !== 'wild',
          label: nameOf(p.id), sub: (KIND_W[p.k] || '') + ' · ' + ((MON[p.id] && MON[p.id].lv) || 1) + '단계',
          miniCol: p.k === 'mob' ? 'rgba(214,116,92,.9)' : p.k === 'hunt' ? 'rgba(224,190,120,.9)' : 'rgba(150,200,160,.9)'
        });
      } else {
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
    var nn = 2 + (R() < 0.6 ? 1 : 0);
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

    /* 나무·바위·풀숲 */
    var trees = TREE[region] || TREE.plains;
    var tn = region === 'forest' ? 26 : region === 'plains' || region === 'village' ? 12 : 16;
    for (var t = 0; t < tn; t++) {
      var isRock = trees[0] === 'iso/rock';
      var srcs = trees[Math.floor(R() * trees.length)];
      var edge = R() < 0.62;
      var tx = edge ? (R() < 0.5 ? 2 + R() * 9 : W - 11 + R() * 9) : 5 + R() * (W - 10);
      var ty = 3 + R() * (H - 6);
      actors.push({
        kind: isRock ? 'rock' : 'tree', src: 'img/' + srcs + '.png',
        x: tx, y: ty, h: isRock ? 0.9 + R() * 0.7 : 4.2 + R() * 3.4, dir: 1, a: 0.96
      });
    }
    for (var b = 0; b < 22; b++) {
      actors.push({ kind: 'bush', src: 'img/iso/bush.png', x: 2 + R() * (W - 4), y: 2 + R() * (H - 4), h: 0.7 + R() * 0.6, dir: 1, a: 0.92 });
    }
    var water = null;
    if (r.fish || /port|coast|swamp|lake/.test(region)) water = [{ x: W * 0.78, y: H * 0.22, r: 9 + R() * 4 }];

    var sp = savedPos() || { x: W * 0.5, y: 8 };
    var town = window.tmIsTown && tmIsTown(region);
    /* 마을 앞 들판: 성벽과 성문, 검문소 */
    if (town) {
      actors.push({ kind: 'build', build: { type: 'wall', len: W * 0.36, h: 2.4, axis: 'x' }, x: 1, y: 0.6, dir: 1 });
      actors.push({ kind: 'build', build: { type: 'wall', len: W * 0.36, h: 2.4, axis: 'x' }, x: W * 0.64, y: 0.6, dir: 1 });
      actors.push({ kind: 'build', build: { type: 'gate', seed: 2 }, x: W * 0.5, y: 0.9, dir: 1 });
      items.push({
        key: 'gate', kind: 'gate', x: W * 0.5, y: 2.4, stand: 1.9, label: '성문', sub: '마을로 들어간다',
        tone: '#f0d8a4', mini: false
      });
      items.push({
        key: 'check', kind: 'check', x: W * 0.5 + 3.2, y: 5.2, stand: 1.8, label: '검문소',
        sub: '경비병이 길을 막는다', tone: '#f2c8a0', mini: false
      });
      actors.push({ kind: 'npc', src: 'img/npc/npc-guard.png', x: W * 0.5 + 3.4, y: 6.1, h: 1.8, dir: -1, wander: .8, speed: .25, moving: 0, phase: 0, home: { x: W * 0.5 + 3.4, y: 6.1 } });
      actors.push({ kind: 'npc', src: 'img/npc/npc-guard.png', x: W * 0.5 + 4.6, y: 5.0, h: 1.8, dir: -1, wander: .6, speed: .2, moving: 0, phase: 0, home: { x: W * 0.5 + 4.6, y: 5.0 } });
      actors.push({ kind: 'build', build: { type: 'signpost' }, x: W * 0.5 - 2.4, y: 3.4, dir: 1 });
      spawnEvent(W, H, items, actors, R);
    } else {
      actors.push({ kind: 'build', build: { type: 'signpost' }, x: W * 0.5 - 2.2, y: 4.2, dir: 1 });
      spawnEvent(W, H, items, actors, R);
    }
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
    return { W: W, H: H, items: items, actors: actors, water: water, start: sp, region: region };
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
      items.push({
        key: 'stray', kind: 'mob', id: 'wolf', x: mx, y: my, stand: 1.7,
        src: figOf('wolf'), h: 1.05, label: nameOf('wolf'), sub: '몬스터 · ' + ((MON.wolf && MON.wolf.lv) || 1) + '단계',
        miniCol: 'rgba(214,116,92,.9)', mob: 1
      });
    }
  }
  function rng2(s) { var x = 0; for (var i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) % 2147483647; if (!x) x = 7; return function () { x = x * 16807 % 2147483647; return (x - 1) / 2147483646; }; }
  function hfMean() { return UI.hfMean || 'walk'; }

  /* ── 화면 ─────────────────────────────────────── */
  var SCN = null;
  function tpl(sc) {
    var region = G.place, r = REG[region] || { name: '들' };
    var mode = UI.view === 'hunt' ? 'hunt' : 'region';
    var place = mode === 'region' ? r.name : r.name + ' 들';
    var d = scene();
    var night = isNight();
    var light = night ? 'night' : (G.hour < 8 ? 'dawn' : (G.hour >= 17 ? 'dusk' : 'day'));
    var html = '<div class="isowrap">' +
      '<section class="isostage" id="isoStage" data-light="' + light + '">' +
      '<div class="isoplate" id="isoPlate" style="max-width:62%">' +
      '<span class="k">' + (night ? '밤' : light === 'dusk' ? '저녁' : '낮') + '의 들판 · ' + es(r.name) + '</span>' +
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
      night: night, dusk: light === 'dusk', light: light, weather: G.weather, clock: 1, speed: 2.7,
      marks: d.items.filter(function (i) { return i.kind === 'gate' || i.kind === 'check' || i.kind === 'battle'; })
        .map(function (i) {
          return { x: i.x, y: i.y, t: i.kind === 'gate' ? 'gate' : i.kind === 'check' ? 'check' : 'battle', label: i.label };
        }),
      party: {
        members: partyMembers()
      },
      onItem: function (it) { arriveAt(it); },
      onGround: function (x, y) { storePos(x, y); },
      onArrive: function (x, y) { storePos(x, y); },
      onTick: function (s) {
        for (var i = 0; i < s.items.length; i++) {
          var it2 = s.items[i];
          if (it2.follow) { it2.x = it2.follow.x; it2.y = it2.follow.y; }
        }
      }
    });
    if (hfMean() === 'horse') ISO.setMount('horse');
  }
  function partyMembers() {
    var mate = [];
    var pf = safeParty();
    if (pf.length) {
      pf.slice(0, 2).forEach(function (p, i) {
        mate.push({ src: p.src || 'img/btl/ally-archer.png', h: 1.72, gap: 1.05 + i * 0.85, dir: 1 });
      });
    } else {
      mate.push({ src: 'img/btl/ally-archer.png', h: 1.72, gap: 1.05, dir: 1 });
    }
    mate.push({ src: 'img/npc/sp-handcart.png', h: 0.85, gap: 2.3, dir: 1, cart: 1 });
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
    var mobs = d.items.filter(function (i) { return i.mob; });
    var props = d.items.filter(function (i) { return PROP[i.kind]; });
    var rows = mobs.map(function (t) {
      return '<button class="isorow" onclick="ACT.hfGoItem(\'' + es(t.key) + '\')">' +
        '<img src="' + figOf(t.id) + '" alt="">' +
        '<span class="nm">' + es(nameOf(t.id)) + '<i>' + (KIND_W[t.kind] || '') + ' · ' + ((MON[t.id] && MON[t.id].lv) || 1) + '단계</i></span>' +
        '<span class="go">다가간다</span></button>';
    }).join('');
    var prs = props.map(function (t) {
      var left = t.kind === 'lair' ? 0 : (window.nodeLeft ? nodeLeft(region, t.kind) : 3);
      return '<button class="isorow sm" onclick="ACT.hfGoItem(\'' + es(t.key) + '\')">' +
        '<img src="' + PROP[t.kind].src + '" alt="">' +
        '<span class="nm">' + es(PROP[t.kind].n) + '<i>' + (t.kind === 'lair' ? '들어가 본다' : '남은 자리 ' + left) + '</i></span>' +
        '<span class="go">' + es(PROP[t.kind].act) + '</span></button>';
    }).join('');
    var mx = Math.round(cl((G.hp || 0) / Math.max(1, (window.eff ? eff().hp : 100)) * 100, 0, 100));
    return '<aside class="isoside">' +
      '<div class="isosh"><span class="k">' + es(r.sub || '들판') + '</span>' +
      '<h3>' + es(r.name || '') + (mode === 'region' ? '' : ' 들') + '</h3>' +
      '<div class="isorem"><b>' + mobs.length + '</b><span>짐승 자리</span><em>' + (hfMean() === 'horse' ? '말을 타고 있다' : '걸어서 다닌다') + '</em></div></div>' +
      '<div class="isosec">이 들판의 짐승</div>' +
      (rows || '<div class="isoempty">지금은 짐승이 보이지 않는다.</div>') +
      '<div class="isosec">거둘 것</div>' + (prs || '<div class="isoempty">거둘 것이 없다.</div>') +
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

  function arriveAt(it) {
    if (!it) return;
    if (it.kind === 'gate') {
      modal('<h3>성문 앞</h3><p class="lead">성문이 열려 있다. 안으로 걸어 들어가면 마을이 이어진다.</p>' +
        '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal();ACT.hfEnterTown()">마을로 들어간다</button>' +
        '<button class="btn ghost" onclick="closeModal()">돌아선다</button></div>');
      return;
    }
    if (it.kind === 'check') { checkpointOpen(); return; }
    if (it.kind === 'battle') { battleChoice(it); return; }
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
    if (PROP[it.kind]) {
      quiet(function () { ACT.gather(it.kind); });
      refreshSide();
      ISO.removeItem(it.key);
      setTimeout(function () {
        if (!SCN) return;
        var d = scene();
        var again = null;
        d.items.forEach(function (x) { if (x.key === it.key) again = x; });
        if (again) ISO.addItem(again);
      }, 4000);
    }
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
    var w = host.offsetWidth || 300;
    host.style.left = cl(pos.x, w / 2 + 8, Math.max(w / 2 + 8, (SCN ? SCN.w : 360) - w / 2 - 8)) + 'px';
    host.style.top = Math.max(56, pos.y - 10) + 'px';
    host.classList.add('on');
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
    if (it.kind === 'hunt') { startBattle(it.id, { hunt: 1, mode: 'hunt', back: UI.view === 'region' ? 'region' : 'hunt' }); return; }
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
    var p = SCN.party, dx = p.x - it.x, dy = p.y - it.y, d = Math.hypot(dx, dy) || 1;
    var st = it.stand || 1.5;
    SCN.pending = it;
    SCN.tx = cl(it.x + dx / d * st, 1, SCN.W - 1);
    SCN.ty = cl(it.y + dy / d * st, 1, SCN.H - 1);
    if (UI.view !== 'hunt' && UI.view !== 'region') { /* 화면 밖에서 부르면 화면을 연다 */ }
  };
  function talk(it) {
    if (window.npcOpen) {
      var line = (it.npc && it.npc.line) || '길은 조용하오. 조심해서 가시오.';
      var role = /경비/.test(it.label || '') ? 'guard' : /행상/.test(it.label || '') ? 'merchant' : /강도/.test(it.label || '') ? 'raider' : 'traveller';
      npcOpen(it.id || it.key, { role: role, name: it.label || '나그네', line: line, placeName: (REG[G.place] && REG[G.place].name) || '' });
      return;
    }
    modal('<h3>' + es(it.label || '나그네') + '</h3><button class="btn gold wide mt10" onclick="closeModal()">알겠다</button>');
  }

  /* ── 검문소 ───────────────────────────────── */
  ACT.hfCheckOpen = function () { checkpointOpen(); };
  ACT.hfBattleTest = function () { battleChoice({}); };
  ACT.hfConvoyTest = function () { convoyOpen(); };
  ACT.hfEnterTown = function () {
    UI.tmEntry = 'gate';
    go('region');
  };
  function checkpointOpen() {
    var key = 'pass|' + G.place + '|' + G.day;
    var wanted = (G.moral && G.moral.wanted) || 0;
    var fee = 3 + Math.round((G.level || 1) * 1.1);
    var claimed = wanted > 0;
    if (G.flags[key]) {
      modal('<h3>검문소</h3><p class="lead">“오늘은 이미 확인했소. 지나가시오.”</p>' +
        '<button class="btn gold wide mt10" onclick="closeModal()">지나간다</button>');
      return;
    }
    if (claimed) fee = fee * 3;
    modal('<h3>검문소</h3>' +
      '<p class="lead">“잠깐. 어디서 와서 어디로 가는 거요?”<br>경비병 둘이 창을 세우고 길을 막았다.</p>' +
      (claimed ? '<div class="warnbox mt8">수배 중인 얼굴이다 · 통행료 ' + fee + '금화를 요구한다</div>' : '<div class="small">통행료 ' + fee + '금화를 요구한다.</div>') +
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
      toast('통행료 ' + fee + '금화를 냈다 · 길이 열렸다');
      render(); return;
    }
    if (how === 'bribe') {
      if (G.gold < fee) { toast('돈이 모자란다'); return; }
      gold(-fee); G.flags[key] = 1;
      try { addRep(placeRepKey(), -1); } catch (e) { }
      toast('슬쩍 건넸다 · 아무도 눈치채지 못했다');
      render(); return;
    }
    if (how === 'id') {
      if (bg === 'soldier' || bg === 'lord' || bg === 'knight') {
        G.flags[key] = 1;
        toast('신분증을 보였다 · 경비병이 길을 빼주었다'); render(); return;
      }
      toast('“근거가 안 되는구려.” 쑤시로 걷힐 것 같지 않다');
      return;
    }
    if (how === 'talk') {
      var p = 0.32 + ((G.moral && G.moral.good) || 0) * 0.004 + (window.jobHas && jobHas('사람') ? .1 : 0);
      if (Math.random() < p) { G.flags[key] = 1; toast('말이 통했다 · 오늘은 그냥 보내준다'); render(); return; }
      toast('경비병이 고개를 갖는다 · “아니오.”');
      return;
    }
    if (how === 'force') {
      try {
        startBattle('bandit', { back: 'hunt' });
        if (UI.battle && UI.battle.foe) { UI.battle.foe.name = '성문 경비병 무리'; }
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
          UI.battle.foe.name = '강도단 무리';
          UI.battle.sideChoice = 'guard';
          UI.battle.allies.push({ kind: 'guest', id: 'g1', name: '마을 경비병', hp: 52, maxHp: 52, atk: 11, def: 4, fig: 'img/btl/ally-guard.png' });
          UI.battle.allies.push({ kind: 'guest', id: 'g2', name: '마을 경비병', hp: 52, maxHp: 52, atk: 11, def: 4, fig: 'img/btl/ally-guard.png' });
        }
      } else {
        startBattle('bandit', { back: 'hunt' });
        if (UI.battle) {
          UI.battle.foe.name = '마을 경비병 무리';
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
    return oldBEnd.apply(this, arguments);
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
