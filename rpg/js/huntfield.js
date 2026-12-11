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
      { src: 'img/npc/npc-merchant.png', n: '행상인', h: 1.72, line: '좋은 물건이 들어왔소. 길에서 만나면 값이 싸지.' },
      { src: 'img/npc/npc-guard.png', n: '경비병', h: 1.78, line: '이 길은 요즘 위험하오. 밤에는 다니지 마시오.' },
      { src: 'img/npc/npc-farmer.png', n: '농부', h: 1.68, line: '올해는 곡식이 잘 자랐소. 다만 짐승이 늘었어.' },
      { src: 'img/btl/raider.png', n: '강도', h: 1.75, line: '……지나가라. 오늘은 운이 좋군.' },
      { src: 'img/npc/sp-pilgrim.png', n: '여행자', h: 1.7, line: '먼 길을 걸어왔소. 불 한 줌만 나눌 수 있겠소?' }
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
      actors.push({ kind: 'npc', src: np.src, x: nx, y: ny, h: np.h, wander: 4.5, speed: 0.55, dir: R() < 0.5 ? -1 : 1, moving: 0, phase: R() * 6, label: np.n, home: { x: nx, y: ny } });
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
    return { W: W, H: H, items: items, actors: actors, water: water, start: sp, region: region };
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
    var html = '<div class="isowrap">' +
      '<section class="isostage" id="isoStage" data-light="' + (night ? 'night' : 'day') + '">' +
      '<div class="isoplate" id="isoPlate" style="max-width:62%">' +
      '<span class="k">' + (night ? '밤' : '낮') + '의 들판 · ' + es(r.name) + '</span>' +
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
    SCN = ISO.mount({
      stage: document.getElementById('isoStage'),
      mode: 'field', region: region, w: d.W, h: d.H,
      start: d.start, items: d.items, actors: d.actors, water: d.water,
      night: night, weather: G.weather, clock: 1, speed: 2.7,
      party: {
        members: partyMembers()
      },
      onItem: function (it) { arriveAt(it); },
      onGround: function (x, y) { storePos(x, y); },
      onArrive: function (x, y) { storePos(x, y); }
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
      '</div>' +
      (mode === 'region' ? regionActs(region, r) : '') +
      '<div class="isobtns">' +
      '<div class="grid2"><button class="btn sm" onclick="go(\'fight\')">몬스터 목록</button>' +
      '<button class="btn sm" onclick="A(\'tmTab\',\'글 목록\')">글 목록</button></div>' +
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
  function arriveAt(it) {
    if (!it) return;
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
    var np = it.npc || {};
    var lines = [np.line || '길은 조용하오. 조심해서 가시오.'];
    modal('<h3>' + es(it.label || '나그네') + '</h3><p class="lead">' + es(lines[0]) + '</p>' +
      '<button class="btn gold wide mt10" onclick="closeModal()">알겠다</button>');
  }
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
    var on = UI.view === 'hunt' || (UI.view === 'region' && !(window.tmIsTown && tmIsTown(G.place)));
    document.documentElement.classList.toggle('scenemode', on);
    if (!on && SCN) { try { ISO.unmount(); } catch (e) { } SCN = null; }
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
