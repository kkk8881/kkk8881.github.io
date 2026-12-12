/* ── 건물 안: 문을 지나 들어가면 실내도 비스듬한 화면으로 걸어 다닌다 ──
   여관(침대·탁자·화로·주방), 대장간(모루·화로·무기 거치대), 상점(진열대·
   상자), 관청(집무 탁자·게시물), 신전(제단) 안을 직접 걷고, 사물을 짚어
   잠을 자거나 만들고 사고판다. 남쪽 문으로 나가면 마을로 돌아간다. */
(function () {
  'use strict';
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }

  var ROOM = {
    inn: {
      n: '여관 안', floor: 'plank', W: 19, H: 13, npc: { role: 'villager', name: '여관 주인', src: 'img/btl/villager-f.png', at: [13.4, 8.2] },
      furn: [
        ['counter', 10.6, 9.0, { w: 3.4 }],
        ['bed', 2.2, 8.6, {}], ['bed', 4.0, 8.6, {}], ['bed', 2.2, 6.2, {}], ['bed', 4.0, 6.2, {}],
        ['hearth', 15.4, 10.2, {}], ['table', 8.2, 4.6, {}], ['stool', 7.2, 4.2, {}], ['stool', 9.4, 4.2, {}],
        ['barrel', 16.6, 4.0, {}], ['rug', 12.4, 5.0, { w: 3.0, d: 2.0 }], ['pot', 16.2, 6.0, {}]
      ],
      acts: [
        ['bed', '침대에서 잔다', 'ACT.insideSleep()'],
        ['counter', '여관 주인과 이야기한다', 'ACT.insideInn()'],
        ['hearth', '주방 일손을 돕는다', 'ACT.jobAssist(\'cook\')'],
        ['table', '앉아서 쉰다', 'ACT.insideRest()']
      ]
    },
    shop: {
      n: '상점 안', floor: 'plank', W: 17, H: 12, npc: { role: 'merchant', name: '상인', src: 'img/btl/peddler.png', at: [11.6, 7.6] },
      furn: [
        ['counter', 9.2, 8.4, { w: 3.6 }], ['shelf', 3.0, 9.6, {}], ['shelf', 6.4, 9.8, {}],
        ['chest', 14.2, 4.4, {}], ['barrel', 15.4, 6.2, {}], ['crate', 2.4, 4.0, {}], ['crate', 3.2, 4.2, {}]
      ],
      acts: [
        ['counter', '값을 물어보고 산다', 'go(\'shop\')'],
        ['shelf', '진열대를 살펴본다', 'go(\'shop\')'],
        ['chest', '상자를 연다', 'go(\'shop\')']
      ]
    },
    forge: {
      n: '대장간 안', floor: 'stone', W: 18, H: 12, npc: { role: 'villager', name: '대장장이', src: 'img/btl/smith.png', at: [7.0, 6.6] },
      furn: [
        ['hearth', 4.0, 9.4, {}], ['anvil', 7.4, 5.2, {}], ['rack', 10.6, 9.6, {}],
        ['table', 12.4, 5.4, {}], ['barrel', 15.6, 4.2, {}], ['chest', 16.4, 6.4, {}], ['crate', 2.2, 4.0, {}]
      ],
      acts: [
        ['anvil', '모루에서 벼린다', 'go(\'forge\')'],
        ['hearth', '풀무질을 돕는다', 'ACT.jobAssist(\'smith\')'],
        ['rack', '무기를 살펴본다', 'go(\'forge\')']
      ]
    },
    kitchen: {
      n: '부엌 안', floor: 'plank', W: 16, H: 11, npc: { role: 'villager', name: '주방장', src: 'img/btl/villager-f.png', at: [10.0, 7.0] },
      furn: [
        ['hearth', 4.2, 8.8, {}], ['table', 8.0, 4.6, {}], ['shelf', 2.4, 5.2, {}],
        ['barrel', 13.4, 4.2, {}], ['pot', 12.0, 7.6, {}], ['pot', 13.0, 8.4, {}]
      ],
      acts: [
        ['table', '재료를 다듬는다', 'ACT.jobAssist(\'cook\')'],
        ['hearth', '불을 지핀다', 'go(\'kitchen\')'],
        ['shelf', '찬장을 연다', 'go(\'kitchen\')']
      ]
    },
    hall: {
      n: '관청 안', floor: 'stone', W: 20, H: 13, npc: { role: 'traveller', name: '서기', src: 'img/btl/villager-m.png', at: [10.0, 9.0] },
      furn: [
        ['desk', 8.4, 9.6, {}], ['shelf', 3.0, 10.2, {}], ['shelf', 6.0, 10.2, {}],
        ['table', 14.0, 5.4, {}], ['rug', 10.4, 6.0, { w: 4.2, d: 3.0, col: 'rgba(60,60,96,.75)' }], ['chest', 16.6, 3.8, {}]
      ],
      acts: [
        ['desk', '집무 탁자를 살핀다', 'ACT.insideHall()'],
        ['shelf', '게시물을 읽는다', 'go(\'tmboard\')'],
        ['table', '마을 장부를 본다', 'go(\'village\')']
      ]
    },
    temple: {
      n: '신전 안', floor: 'stone', W: 16, H: 13, npc: { role: 'pilgrim', name: '사제', src: 'img/btl/villager-f.png', at: [8.0, 9.2] },
      furn: [
        ['table', 6.8, 10.2, {}], ['stool', 5.8, 8.8, {}], ['stool', 8.8, 8.8, {}],
        ['shelf', 3.0, 6.0, {}], ['chest', 12.6, 5.0, {}], ['pot', 11.4, 8.6, {}], ['rug', 7.0, 5.2, { w: 3.4, d: 2.6, col: 'rgba(96,72,48,.7)' }]
      ],
      acts: [
        ['table', '기도하고 빌린다', 'go(\'faith\')'],
        ['chest', '헌금함을 연다', 'go(\'faith\')'],
        ['shelf', '경전을 펼친다', 'ACT.insideRest()']
      ]
    },
    store: {
      n: '창고 안', floor: 'plank', W: 16, H: 11, npc: { role: 'villager', name: '창고지기', src: 'img/btl/villager-m.png', at: [9.4, 6.6] },
      furn: [
        ['crate', 3.0, 8.6, {}], ['crate', 4.2, 8.8, {}], ['crate', 3.4, 6.4, {}], ['barrel', 6.6, 8.8, {}],
        ['barrel', 7.6, 6.2, {}], ['chest', 12.4, 5.0, {}], ['shelf', 10.4, 9.4, {}]
      ],
      acts: [['chest', '짐을 맡긴다', 'ACT.insideRest()'], ['crate', '상자를 살핀다', 'ACT.jobAssist(\'gather\')']]
    },
    dock: {
      n: '부두 창고 안', floor: 'plank', W: 16, H: 11, npc: { role: 'villager', name: '뱃사람', src: 'img/btl/villager-m.png', at: [9.0, 6.4] },
      furn: [['crate', 3.2, 8.6, {}], ['barrel', 4.6, 8.8, {}], ['barrel', 5.8, 6.4, {}], ['chest', 12.2, 4.8, {}], ['shelf', 10.0, 9.4, {}]],
      acts: [['chest', '그물과 작살을 챙긴다', 'go(\'fish\')'], ['barrel', '소금 통을 연다', 'go(\'shop\')']]
    }
  };

  var SCN = null;
  function roomKind() { return ROOM[UI.insideKind] ? UI.insideKind : 'inn'; }

  function build(kind) {
    var R = ROOM[kind];
    var W = R.W, H = R.H;
    var actors = [], items = [], sol = [];
    /* 벽: 북쪽·동쪽·서쪽 */
    var wtex = R.floor === 'stone' ? 'stone' : 'plank';
    /* 벽은 토막마다 나눠 세운다: 토막 제자리에서 깊이를 따져
       문·가구와 앞뒤가 엉키지 않는다 */
    function wallRun(x, y, len, axis) {
      var piece = axis === 'x' ? Math.max(3.2, W / 4) : Math.max(3.2, H / 3.4);
      var n = Math.max(1, Math.ceil(len / piece)), step = len / n;
      for (var i = 0; i < n; i++) {
        actors.push({
          kind: 'build', build: { type: 'wall', inner: 1, tex: wtex, len: step * 1.05, h: 3.0, axis: axis },
          x: axis === 'x' ? x + i * step : x, y: axis === 'x' ? y : y + i * step, dir: 1, sortDy: -1.2
        });
      }
    }
    wallRun(0, H - 1.0, W, 'x');
    wallRun(W - 1.0, 0, H, 'y');
    wallRun(0, 0, H, 'y');
    sol.push({ x: 0, y: H - 1.0, w: W, h: 1.0 });
    sol.push({ x: W - 1.0, y: 0, w: 1.0, h: H });

    var acts = {};
    (R.acts || []).forEach(function (a) { acts[a[0]] = a; });
    var byKey = {};
    (R.furn || []).forEach(function (f, i) {
      var t = f[0], x = f[1], y = f[2], o = f[3] || {};
      var b = { type: t };
      if (o.w) b.w = o.w;
      if (o.d) b.d = o.d;
      if (o.col) b.col = o.col;
      actors.push({ kind: 'build', build: b, x: x, y: y, dir: 1 });
      var size = ({ bed: [1.0, 2.05], table: [1.2, .75], hearth: [1.9, .9], anvil: [.75, .55], counter: [o.w || 2.6, .8], rack: [1.6, .25], desk: [1.5, .8], shelf: [1.7, .4], chest: [.9, .6], stool: [.42, .42], barrel: [.45, .45], crate: [.6, .6], pot: [.4, .4], rug: [0, 0] })[t] || [1, 1];
      if (size[0]) sol.push({ x: x, y: y, w: size[0], h: size[1] });
      var act = acts[t];
      if (act && !byKey[t]) {
        byKey[t] = 1;
        items.push({
          key: 'f|' + i, kind: 'furn', furn: t, x: x + size[0] * .5, y: y - 0.55, stand: .95,
          label: act[1], sub: '짚으면 다가간다', tone: '#efdcb2', mini: false
        });
      }
    });
    /* 주인 */
    if (R.npc) {
      actors.push({ kind: 'npc', src: R.npc.src, x: R.npc.at[0], y: R.npc.at[1], h: 1.74, dir: 1, wander: 1.2, speed: .3, moving: 0, phase: 0, home: { x: R.npc.at[0], y: R.npc.at[1] }, key: 'keeper' });
      items.push({ key: 'keeper', kind: 'npc', id: 'inside-' + kind, role: R.npc.role, x: R.npc.at[0], y: R.npc.at[1], stand: 1.2, label: R.npc.name, sub: '말을 건다', tone: '#dfe8f2', mini: false, followKey: 'keeper' });
    }
    /* 나가는 문: 안쪽 벽에 붓그림 나무 문을 세운다 */
    var dx0 = W - Math.min(4.2, W * .26);
    actors.push({ kind: 'build', build: { type: 'door' }, x: dx0, y: H - 1.72, dir: 1, sortDy: 1.6 });
    actors.push({ kind: 'build', build: { type: 'lamp' }, x: dx0 - 1.9, y: H - 1.95, dir: 1, sortDy: 1.2 });
    actors.push({ kind: 'build', build: { type: 'lamp' }, x: dx0 + 1.9, y: H - 1.95, dir: 1, sortDy: 1.2 });
    items.push({ key: 'exit', kind: 'exit', x: dx0, y: H - 2.25, stand: 1.45, label: '출입문', sub: '마을로 나간다', tone: '#ffd9a0', mini: false });
    if (window.attachSecrets) attachSecrets(items, 'inside', (G.place || '') + kind, W, H);
    return { W: W, H: H, actors: actors, items: items, sol: sol, name: R.n, floor: R.floor };
  }

  function partyMembers() {
    var out = [];
    try {
      (G.party || []).slice(0, 2).forEach(function (id, i) {
        var c = (window.COMPS && COMPS[id]) || null;
        if (c && c.fig) out.push({ src: c.fig, h: 1.72, gap: 1.0 + i * .8, dir: 1 });
      });
    } catch (e) { }
    if (!out.length) out.push({ src: 'img/btl/ally-archer.png', h: 1.72, gap: 1.0, dir: 1 });
    return out;
  }

  function tpl(sc) {
    var kind = roomKind();
    if (window.ISOBUILD && ISOBUILD.preload) ISOBUILD.preload();
    var R = build(kind);
    var night = isNight();
    var light = night ? 'night' : (G.hour < 8 ? 'dawn' : (G.hour >= 17 ? 'dusk' : 'day'));
    var place = REG[G.place] ? REG[G.place].name : '마을';
    sc.innerHTML = '<div class="isowrap">' +
      '<section class="isostage" id="isoStage" data-light="' + light + '">' +
      '<div class="isoplate" style="max-width:62%"><span class="k">' + es(R.name) + '</span>' +
      '<b>' + es(UI.insideName || R.name) + '</b><span class="d">' + es(place) + ' · ' +
      (window.hourWord ? hourWord() : '') + ' · 사물을 짚으면 다가간다</span></div>' +
      '<div class="isohelp isoui">침대·모루·탁자·문을 짚으면 그리로 걸어간다</div>' +
      '<div class="isoengage isoui" id="isoEngage"></div></section>' +
      '<aside class="isoside">' +
      '<div class="isosh"><span class="k">' + es(R.name) + '</span><h3>' + es(UI.insideName || R.name) + '</h3>' +
      '<div class="isorem"><b>' + R.items.length + '</b><span>만질 것</span><em>' + es(place) + '</em></div></div>' +
      '<div class="isosec">안에서 할 일</div>' +
      R.items.filter(function (x) { return x.kind !== 'npc'; }).map(function (x) {
        return '<button class="isorow" onclick="ACT.insideGo(\'' + x.key + '\')"><span class="facic">' +
          ({ bed: '▭', table: '▤', hearth: '♨', anvil: '⚒', counter: '▥', rack: '❘', desk: '▦', shelf: '▤', chest: '▣', stool: '○', barrel: '◍', pot: '◔', rug: '▨', exit: '⇱' }[x.furn] || (x.kind === 'exit' ? '⇱' : '◆')) +
          '</span><span class="nm">' + es(x.label) + '<i>' + es(x.sub) + '</i></span><span class="go">다가간다</span></button>';
      }).join('') +
      '<button class="btn ghost wide sm mt8" onclick="ACT.insideLeave()">밖으로 나간다</button>' +
      '</aside></div>';
    SCN = ISO.mount({
      stage: document.getElementById('isoStage'), mode: 'inside', region: G.place,
      W: R.W, H: R.H, items: R.items, actors: R.actors, pave: [{ x: -1, y: -1, w: R.W + 2, h: R.H + 2, kind: R.floor }],
      marks: [], light: light, night: night, clock: 1, speed: 2.2, labels: true, noMini: true, zoom: .92, anchor: .5, backdrop: '#171310',
      start: UI.insideStart || { x: R.W / 2, y: R.H * 0.42 },
      party: { members: partyMembers() },
      onItem: function (it) { insideArrive(it); },
      onTick: function (s) { tickInside(s); }
    });
    UI.insideStart = null;
  }

  function tickInside(s) {
    var p = s.party;
    p.x = cl(p.x, 0.8, s.W - 1.8);
    p.y = cl(p.y, 0.9, s.H - 1.9);
  }
  function insideArrive(it) {
    if (!it) return;
    if (it.kind === 'exit') { ACT.insideLeave(); return; }
    if (it.kind === 'npc') {
      npcOpen(it.id, { role: it.role, name: it.label, place: G.place });
      return;
    }
    if (it.kind === 'secret') { if (window.ACT.secretOpen) ACT.secretOpen(it); return; }
    if (it.kind === 'furn') { ACT.insideUse(it.furn); }
  }
  ACT.insideUse = function (t) {
    var R = ROOM[roomKind()];
    var act = (R.acts || []).filter(function (a) { return a[0] === t; })[0];
    if (!act) { toast('아무 일도 일어나지 않는다'); return; }
    closeModal();
    try { eval(act[2]); } catch (e) { console && console.error && console.error(e); }
    /* eval 뒤에 화면이 바뀌지 않았으면 한 번 더 그린다 */
  };
  ACT.insideGo = function (key) {
    if (!SCN) return;
    for (var i = 0; i < SCN.items.length; i++) {
      var it = SCN.items[i];
      if (it.key === key) {
        var p = SCN.party, dx = p.x - it.x, dy = p.y - it.y, d = Math.hypot(dx, dy) || 1;
        SCN.pending = it;
        SCN.tx = cl(it.x + dx / d * (it.stand || 1.1), .9, SCN.W - 1);
        SCN.ty = cl(it.y + dy / d * (it.stand || 1.1), .9, SCN.H - 1);
        return;
      }
    }
  };
  ACT.insideLeave = function () {
    UI.insideStart = { x: ROOM[roomKind()].W / 2, y: ROOM[roomKind()].H * 0.42 };
    go('region');
  };
  ACT.insideSleep = function () {
    var r = REG[G.place] || {};
    var cost = r.inn || 10;
    modal('<h3>침대</h3><p class="lead">깨끗한 시트는 아니지만 따뜻하다. 하룻밤 값은 ' + cost + '금화다.</p>' +
      '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal();A(\'insideDoSleep\',1)">하룻밤 잔다</button>' +
      '<button class="btn ghost" onclick="closeModal();A(\'insideDoSleep\',0)">잠깐 눕는다</button></div>');
  };
  ACT.insideDoSleep = function (full) {
    var r = REG[G.place] || {};
    if (full) {
      var cost = r.inn || 10;
      if (G.gold < cost) { toast('값이 모자란다 · ' + cost + '금화'); return; }
      gold(-cost);
      advance(8);
      G.hp = window.hpMax ? hpMax() : G.hp;
      G.fatigue = 0; G.hunger = cl((G.hunger || 0) + 8, 0, 100);
      toast('푹 잤다 · 체력이 돌아왔다');
    } else {
      advance(1);
      G.hp = Math.min(window.hpMax ? hpMax() : G.hp, G.hp + 12);
      G.fatigue = cl((G.fatigue || 0) - 14, 0, 100);
      toast('잠깐 눕고 일어났다');
    }
    if (window.autoSave) autoSave();
    render();
  };
  ACT.insideRest = function () {
    advance(1);
    G.fatigue = cl((G.fatigue || 0) - 10, 0, 100);
    G.hp = Math.min(window.hpMax ? hpMax() : G.hp, G.hp + 6);
    toast('잠깐 앉아 숨을 골랐다');
    render();
  };
  ACT.insideInn = function () {
    var r = REG[G.place] || {};
    modal('<h3>여관 주인</h3><p class="lead">“하룻밤에 ' + (r.inn || 10) + '금화요. 끓인 물도 드리지요.”</p>' +
      '<p class="small">여관에서는 잠을 자고, 주방을 빌려 요리할 수 있다.</p>' +
      '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal();ACT.insideSleep()">잠을 청한다</button>' +
      '<button class="btn ghost" onclick="closeModal();go(\'kitchen\')">주방을 쓴다</button></div>' +
      '<button class="btn ghost wide mt6" onclick="closeModal()">돌아간다</button>');
  };
  ACT.insideHall = function () {
    modal('<h3>관청 서기</h3><p class="lead">“이 땅의 의뢰와 현상 수배는 게시판에 붙어 있소. 살림이 궁하면 곁길도 생기지.”</p>' +
      '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal();go(\'tmboard\')">게시판을 본다</button>' +
      '<button class="btn" onclick="closeModal();go(\'townup\')">마을에 공헌한다</button>' +
      '<button class="btn ghost" onclick="closeModal();go(\'village\')">마을 살림</button></div>');
  };

  /* ── 일손 돕기: 직업 숙련을 실제로 올린다 ────────── */
  ACT.jobAssist = function (kind) {
    var names = { cook: ['주방 보조', 'cook'], smith: ['대장간 보조', 'smith'], mine: ['채석 보조', 'miner'], fish: ['부두 일손', 'fisher'], gather: ['창고 일손', 'farmer'], hunt: ['사냥 보조', 'hunter'] };
    var info = names[kind] || ['일손'];
    modal('<h3>' + info[0] + '</h3><p class="lead">두어 시간 손을 보태면 값과 함께 그 일에 익숙해진다.</p>' +
      '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal();ACT.jobAssistDo(\'' + kind + '\')">일을 돕는다</button>' +
      '<button class="btn ghost" onclick="closeModal()">그만둔다</button></div>');
  };
  ACT.jobAssistDo = function (kind) {
    var map = { cook: 'cook', smith: 'smith', mine: 'miner', fish: 'fisher', gather: 'farmer', hunt: 'hunter' };
    var job = map[kind] || 'wanderer';
    if (!G.job) G.job = { main: 'wanderer', side: '', xp: {} };
    G.job.xp[job] = (G.job.xp[job] || 0) + 9;
    if (G.job.main === job) G.job.xp[job] += 3;
    advance(2);
    G.fatigue = cl((G.fatigue || 0) + 8, 0, 100);
    var pay = 6 + Math.round((G.level || 1) * 1.2);
    gold(pay);
    try {
      var bob = (G.board || []).filter(function (b) { return !b.done && b.type === 'job' && b.target === kind; });
      bob.forEach(function (b) {
        b.taken = 1; b.n = Math.min(b.count, b.n + 1);
        if (b.n >= b.count) { b.done = 1; toast('게시판 의뢰 달성 · ' + b.name); }
      });
      questProgress('job', kind, 1);
    } catch (e) { }
    if (window.jobTierCheck) { try { jobTierCheck(job); } catch (e) { } }
    toast(info0(kind) + ' · 숙련이 올랐다 (금화 ' + pay + ')');
    if (window.autoSave) autoSave();
    render();
  };
  function info0(kind) {
    return ({ cook: '주방 일을 도왔다', smith: '대장간 일을 도왔다', mine: '채석을 도왔다', fish: '부두 일을 도왔다', gather: '창고 일을 도왔다', hunt: '사냥을 도왔다' })[kind] || '일을 도왔다';
  }

  VIEWS.inside = function (sc) { tpl(sc); };
  var oldRender = render;
  render = function () {
    oldRender();
    var on = UI.view === 'inside';
    if (!on && SCN) { try { if (window.ISO && ISO.scene() === SCN) ISO.unmount(); } catch (e) { } SCN = null; }
  };
  window.insideKindNow = roomKind;
})();
