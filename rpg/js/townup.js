/* ── 마을에 공헌하고, 들판에 내 마을을 세운다 ──────────────
   관청에서 금화와 재료를 내면 여관·상점·대장간·경비·성벽의 단계가
   오르고, 그 혜택이 실제 값과 회복·전투에 붙는다. 들판의 빈터를
   짚으면 내 마을이 서고, 그 안에서 건물을 하나씩 올린다. */
(function () {
  'use strict';
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(n) { return Math.round(n || 0).toLocaleString('ko-KR'); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function have(k, n) { return ((G.bag && G.bag[k]) || 0) >= n; }
  function take(k, n) { try { takeItem(k, n); } catch (e) { } }

  var LINES = {
    inn: { n: '여관', max: 3, cost: [[140, { wood: 6, stone: 2 }], [320, { wood: 12, stone: 6 }], [640, { wood: 20, stone: 12, ore: 4 }]],
      fx: ['잠이 깊어져 체력이 더 찬다', '값이 10% 싸진다', '아침에 기력이 온전히 돌아온다'] },
    shop: { n: '상점', max: 3, cost: [[120, { wood: 5, stone: 2 }], [300, { wood: 10, cloth: 2 }], [600, { wood: 16, silk: 4 }]],
      fx: ['값을 3% 깎아 준다', '귀한 물건이 들어온다', '값을 6% 더 깎아 준다'] },
    forge: { n: '대장간', max: 3, cost: [[160, { ore: 6, wood: 4 }], [360, { ore: 14, silver: 2 }], [700, { ore: 24, silver: 6, stariron: 1 }]],
      fx: ['만들다 실패할 확률이 줄어든다', '강화가 잘 된다', '명품이 나올 확률이 오른다'] },
    guard: { n: '경비초소', max: 3, cost: [[130, { wood: 6, ore: 3 }], [300, { wood: 10, ore: 8 }], [620, { wood: 14, ore: 14, silver: 2 }]],
      fx: ['검문 통행료가 20% 싸진다', '경비병이 전투에서 더 강하다', '수배자를 쫓는 눈이 밝아진다'] },
    wall: { n: '성벽', max: 3, cost: [[180, { stone: 10, wood: 4 }], [400, { stone: 22, wood: 8 }], [780, { stone: 36, wood: 14, ore: 6 }]],
      fx: ['성벽이 높아진다', '망루가 늘어 마을이 안전해진다', '성문에 철문이 내려온다'] }
  };
  function lvOf(place, k) {
    if (!G.townLv) G.townLv = {};
    if (!G.townLv[place]) G.townLv[place] = {};
    return G.townLv[place][k] || 0;
  }
  window.townLv = lvOf;
  window.townProsper = function (place) {
    var s = 0;
    Object.keys(LINES).forEach(function (k) { s += lvOf(place, k); });
    return s;
  };

  function render(sc) {
    var place = G.place;
    var head = '<div class="pad"><div class="sechead"><span>마을 공헌 · ' + es((REG[place] && REG[place].name) || '') + '</span></div>' +
      '<div class="card"><div class="row between"><b>마을 번영 ' + townProsper(place) + '단계</b><span class="pill gold">공헌 ' + (G.contribute || 0) + '</span></div>' +
      '<div class="small">금화와 재료를 내면 시설이 자란다. 자란 만큼 값·회복·전투가 실제로 좋아진다.</div></div>';
    var body = Object.keys(LINES).map(function (k) {
      var L = LINES[k], lv = lvOf(place, k);
      var cost = lv < L.max ? L.cost[lv] : null;
      var can = cost && G.gold >= cost[0] && Object.keys(cost[1]).every(function (m) { return have(m, cost[1][m]); });
      return '<div class="card"><div class="row between"><h3>' + L.n + '</h3><span class="pill ' + (lv >= L.max ? 'ok' : '') + '">' + (lv >= L.max ? '가득 참' : lv + ' / ' + L.max + '단계') + '</span></div>' +
        '<div class="lvbar">' + [0, 1, 2].map(function (i) { return '<i class="' + (i < lv ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
        '<div class="small mt4">' + (lv ? '지금 · ' + L.fx[Math.min(L.fx.length - 1, lv - 1)] : '아직 손대지 않았다') + '</div>' +
        (cost ? '<div class="small mt4">다음 · ' + num(cost[0]) + '금화' + Object.keys(cost[1]).map(function (m) {
          return ' · ' + (window.ITEMS && ITEMS[m] ? ITEMS[m].name : m) + ' ' + cost[1][m];
        }).join('') + '</div>' : '') +
        (cost ? '<button class="btn ' + (can ? 'gold' : 'ghost') + ' wide sm mt6" onclick="ACT.townGive(\'' + k + '\')">' + (can ? '공헌한다' : '재료가 모자란다') + '</button>' : '') +
        '</div>';
    }).join('');
    sc.innerHTML = head + body +
      '<div class="grid2 mt10"><button class="btn ghost" onclick="ACT.insideLeave();">마을로 나간다</button>' +
      '<button class="btn ghost" onclick="go(\'tmboard\')">게시판</button></div></div>';
  }
  VIEWS.townup = render;
  ACT.townGive = function (k) {
    var place = G.place, L = LINES[k];
    if (!L) return;
    var lv = lvOf(place, k);
    if (lv >= L.max) { toast('더 올릴 수 없다'); return; }
    var cost = L.cost[lv];
    if (G.gold < cost[0]) { toast('금화가 모자란다'); return; }
    for (var m in cost[1]) if (!have(m, cost[1][m])) { toast((ITEMS[m] ? ITEMS[m].name : m) + '이(가) 모자란다'); return; }
    gold(-cost[0]);
    for (var m2 in cost[1]) take(m2, cost[1][m2]);
    G.townLv[place][k] = lv + 1;
    G.contribute = (G.contribute || 0) + cost[0];
    if (window.addRep) addRep(placeRepKey(), 4);
    if (window.skillUp) skillUp('trade', 1);
    toast(L.n + '이(가) ' + (lv + 1) + '단계가 되었다 · ' + L.fx[Math.min(L.fx.length - 1, lv)]);
    if (window.autoSave) autoSave();
    render();
  };

  /* 혜택: 값·회복·전투 */
  if (window.priceOf) {
    /* 매수 시 상점 단계만큼 되돌려 준다 */
    if (window.ACT && ACT.buy) {
      var oldBuy = ACT.buy;
      ACT.buy = function (id) {
        var before = G.gold;
        var r = oldBuy.apply(this, arguments);
        if (G.gold < before) {
          var lv = lvOf(G.place, 'shop');
          var back = Math.floor((before - G.gold) * (lv >= 3 ? .06 : lv >= 1 ? .03 : 0));
          if (back > 0) gold(back);
        }
        return r;
      };
    }
  }
  if (window.ACT && ACT.insideDoSleep) {
    var oldSleep = ACT.insideDoSleep;
    ACT.insideDoSleep = function (full) {
      var lv = lvOf(G.place, 'inn');
      var r = oldSleep.apply(this, arguments);
      if (full && lv) {
        G.hp = Math.min(window.hpMax ? hpMax() : G.hp, G.hp + Math.round((window.hpMax ? hpMax() : 100) * .08 * lv));
        if (lv >= 3) G.fatigue = 0;
      }
      return r;
    };
  }
  /* 검문 통행료 */
  if (window.ACT && ACT.hfPass) { }

  /* ── 내 마을 세우기 ─────────────────────────── */
  var MY_BUILD = {
    hut: { n: '오두막', cost: [0, {}], desc: '불을 피우고 잘 수 있는 작은 집' },
    inn: { n: '여관', cost: [260, { wood: 12, stone: 4 }], desc: '사람이 머물고 값이 돈다' },
    forge: { n: '대장간', cost: [300, { wood: 10, ore: 8 }], desc: '쇠를 벼려 팔 수 있다' },
    store: { n: '창고', cost: [200, { wood: 14, stone: 4 }], desc: '짐을 쌓아 두고 무역한다' },
    guard: { n: '경비초소', cost: [240, { wood: 8, ore: 6 }], desc: '경비병이 서고 검문이 생긴다' },
    wall: { n: '성벽', cost: [320, { stone: 20, wood: 6 }], desc: '마을을 둘러친다' }
  };
  window.myTownInit = function () {
    if (!G.myTown) G.myTown = { name: '내 마을', built: { hut: 1 }, pop: 6, day: G.day, place: 'mytown' };
    return G.myTown;
  };
  ACT.myTownFound = function () {
    if (G.myTown) { toast('이미 마을이 있다'); return; }
    var cost = [300, { wood: 16, stone: 8 }];
    if (G.gold < cost[0]) { toast('금화 300이 필요하다'); return; }
    for (var m in cost[1]) if (!have(m, cost[1][m])) { toast((ITEMS[m] ? ITEMS[m].name : m) + ' ' + cost[1][m] + '개가 필요하다'); return; }
    gold(-cost[0]);
    for (var m2 in cost[1]) take(m2, cost[1][m2]);
    myTownInit();
    registerMyTown();
    G.place = 'mytown';
    UI.tmPos = {};
    UI.tmEntry = 'gate';
    toast('들판에 내 마을이 섰다 · 오두막 하나, 사람 몇');
    if (window.autoSave) autoSave();
    go('region');
  };
  function registerMyTown() {
    if (!REG.mytown) {
      REG.mytown = {
        id: 'mytown', name: '내 마을', sub: '내가 세운 땅', lv: 1, art: 'village', mobs: [], hunts: [], wild: [],
        gathers: { herb: [['herb', 70], ['berry', 30]], wood: [['wood', 80], ['pine', 20]] },
        nightGathers: {}, shop: ['bread', 'potion', 'herb'], inn: 8, forge: 1, kitchen: 1, fish: [], desc: '내가 세운 마을.'
      };
    }
    if (window.TMK && TMK.TYPES && !TMK.TYPES.mytown) {
      var b = TMK.TYPES.village.base;
      TMK.TYPES.mytown = { kind: '내 마을', scale: '마을', base: b };
    }
  }
  window.myTownRegister = registerMyTown;
  ACT.myTownBuild = function (k) {
    var B = MY_BUILD[k], t = myTownInit();
    if (!B) return;
    var cost = B.cost;
    if (G.gold < cost[0]) { toast('금화가 모자란다'); return; }
    for (var m in cost[1]) if (!have(m, cost[1][m])) { toast((ITEMS[m] ? ITEMS[m].name : m) + '이(가) 모자란다'); return; }
    gold(-cost[0]);
    for (var m2 in cost[1]) take(m2, cost[1][m2]);
    t.built[k] = 1;
    if (window.tmClearCache) tmClearCache('mytown');
    t.pop = (t.pop || 0) + (k === 'inn' ? 8 : k === 'store' ? 4 : k === 'guard' ? 3 : 2);
    if (window.skillUp) skillUp('craft', 2);
    toast(B.n + '을(를) 세웠다 · 마을이 자란다');
    if (window.autoSave) autoSave();
    render();
  };

  /* 내 마을 배치: 광장 하나와 여섯 자리 */
  window.buildMyTown = function (P0) {
    var W = 40, H = 34, cx = 20;
    var L = {
      W: W, H: H, pave: [], items: [], actors: [], water: null, marks: [],
      road: [[cx, 3], [cx, 16]], pal: P0, kind: '내 마을', facs: [], sol: [], gate: { x: cx, y: 3.2 }
    };
    var t = myTownInit();
    L.pave.push({ x: cx - 3, y: 3, w: 6, h: 13, kind: 'dirt' });
    L.pave.push({ x: 12.4, y: 10.4, w: 15.2, h: 10.4, kind: 'dirt' });
    L.actors.push({ kind: 'build', build: { type: 'wall', len: 15.4, h: 2.0, axis: 'x' }, x: 2.6, y: 2.6, dir: 1, hideMini: true });
    L.actors.push({ kind: 'build', build: { type: 'wall', len: 12.4, h: 2.0, axis: 'x' }, x: 25.0, y: 2.6, dir: 1, hideMini: true });
    L.actors.push({ kind: 'build', build: { type: 'gate', seed: 1, scale: .85 }, x: cx, y: 2.8, dir: 1 });
    L.items.push({ key: 'gate', kind: 'fac', fac: 'gate', x: cx, y: 4.6, stand: 1.4, label: '울타리 문', sub: '들판으로 나간다', tone: '#f0d8a4', mini: false });
    L.marks.push({ x: cx, y: 3.4, t: 'gate', label: '내 마을' });

    function put(kindName, bx, by, opt) {
      opt = opt || {};
      var b = {
        type: opt.type || 'house', w: opt.w || 4.0, d: opt.d || 3.4, h: opt.h || 2.6, rh: opt.rh || 1.5,
        wall: '#cdbb95', roof: '#7a4632', wood: '#5a4128', roofType: opt.roofType || 'gable',
        sign: opt.sign || null, door: 'R', wallTex: opt.wallTex || 'plaster', roofTex: 'tile',
        chimney: opt.chimney || 0, lit: opt.lit, art: opt.art || opt.type
      };
      if (opt.mirror) { b.mirror = 1; var tt = b.w; b.w = b.d; b.d = tt; }
      L.actors.push({ kind: 'build', build: b, x: bx, y: by, dir: 1 });
      L.sol.push({ x: bx, y: by, w: b.w, h: b.d });
      if (opt.name) {
        var dx = opt.mirror ? bx - 0.75 : bx + b.w * 0.72;
        var dy = opt.mirror ? by + b.d * 0.3 : by - 0.8;
        L.items.push({ key: 'fac|' + kindName, kind: 'fac', fac: kindName, x: dx, y: dy, stand: 1.2, label: opt.name, sub: opt.sub || '', tone: '#efdcb2', mini: false });
        L.facs.push({ kind: kindName, name: opt.name });
      }
    }
    /* 오두막 */
    put('hut', 15.0, 14.4, { type: 'house', art: 'house_a', w: 3.6, d: 3.2, h: 2.4, rh: 1.3, name: '오두막', sub: '쉬어 간다', chimney: 1 });
    /* 자리: 아직 안 세운 것 */
    var plots = [
      ['inn', 9.0, 14.4, { w: 5.0, d: 4.2, h: 3.2, rh: 1.7, sign: 'mug', name: '여관', sub: '잠을 청한다', lit: 1, chimney: 1 }],
      ['forge', 26.4, 14.4, { w: 5.0, d: 4.2, h: 2.6, rh: 1.3, sign: 'anvil', name: '대장간', sub: '쇠를 두들긴다', chimney: 1 }],
      ['store', 9.2, 6.4, { w: 4.4, d: 4.0, h: 2.9, wallTex: 'plank', name: '창고', sub: '짐을 맡긴다' }],
      ['guard', 26.6, 6.4, { w: 3.4, d: 3.4, h: 3.8, rh: 1.0, roofType: 'flat', crenel: 1, stone: 1, name: '경비초소', sub: '경비병이 선다' }]
    ];
    plots.forEach(function (p, i) {
      var k = p[0];
      if (t.built[k]) {
        var o = p[3];
        put(k, p[1], p[2], { type: o.type || (k === 'forge' ? 'smith' : 'house'), art: k === 'forge' ? 'smith' : k === 'guard' ? 'guardpost' : k, w: o.w, d: o.d, h: o.h, rh: o.rh, sign: o.sign, name: o.name, sub: o.sub, lit: o.lit, chimney: o.chimney, wallTex: o.wallTex, roofType: o.roofType, crenel: o.crenel });
      } else {
        L.items.push({
          key: 'plot|' + k, kind: 'plot', plot: k, x: p[1] + 2, y: p[2] - 0.6, stand: 1.2,
          label: '빈터 · ' + MY_BUILD[k].n, sub: '여기에 세운다', tone: '#e8d8b0', mini: false,
          paint: function (g, sc, it, pos) {
            var S = window.ISO ? ISO.scale() : 22;
            /* 다져진 흙바닥 */
            var gr = g.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, S * 1.15);
            gr.addColorStop(0, 'rgba(120,94,62,.55)');
            gr.addColorStop(.6, 'rgba(104,84,56,.30)');
            gr.addColorStop(1, 'rgba(104,84,56,0)');
            g.fillStyle = gr;
            g.beginPath(); g.ellipse(pos.x, pos.y, S * 1.15, S * .52, 0, 0, 6.2832); g.fill();
            g.fillStyle = 'rgba(158,140,110,.20)';
            for (var i = 0; i < 5; i++) {
              g.beginPath();
              g.ellipse(pos.x + Math.cos(i * 1.9) * S * (.4 + i * .1), pos.y + Math.sin(i * 2.3) * S * .18, S * .1, S * .05, 0, 0, 6.2832);
              g.fill();
            }
            /* 세울 자리 표지: 작은 나무 팻말 */
            if (window.ISOBUILD) window.ISOBUILD.town(g, sc, {}, { x: pos.x, y: pos.y - S * .1 }, 'board', 0, 0);
          }
        });
      }
    });
    /* 주민·경비 */
    var npcN = 2 + Math.min(3, Math.floor((t.pop || 0) / 6));
    for (var i = 0; i < npcN; i++) {
      var hx = 14 + (i * 2.4) % 10, hy = 8 + (i * 3.1) % 8;
      L.actors.push({ kind: 'npc', src: i % 2 ? 'img/btl/villager-f.png' : 'img/btl/villager-m.png', x: hx, y: hy, h: 1.7, dir: 1, wander: 5, speed: .55, moving: 0, phase: i });
      L.items.push({ key: 'npc|my' + i, kind: 'npc', id: 'my-npc' + i, role: 'villager', x: hx, y: hy, stand: 1.4, label: '내 마을 사람', sub: '말을 건다', tone: '#dfe8f2', mini: false, followKey: 'my' + i });
    }
    if (t.built.guard) {
      L.actors.push({ kind: 'npc', src: 'img/npc/npc-guard.png', x: cx + 2, y: 5.0, h: 1.8, dir: 1, wander: 1.4, speed: .3, moving: 0, phase: 0 });
    }
    L.items.push({ key: 'plan', kind: 'plan', x: cx + 2.6, y: 17.4, stand: 1.2, label: '마을 살림', sub: '건물을 올린다', tone: '#f2dc9e', mini: false });
    L.actors.push({ kind: 'build', build: { type: 'board', seed: 2 }, x: cx + 1.2, y: 17.6, dir: 1 });
    L.marks.push({ x: cx + 1.2, y: 17.6, t: 'board', label: '살림' });
    return L;
  };

  /* 들판의 빈터 */
  window.myTownSpot = function (W, H) {
    if (G.myTown) return null;
    if (!/plains|village|steppe|capital|domain|coast/.test(G.place || '')) return null;
    return { key: 'found', kind: 'found', x: W * 0.36, y: H * 0.72, stand: 1.6, label: '빈터', sub: '여기에 내 마을을 세운다', tone: '#e8d29a', mini: false };
  };
  ACT.foundTown = function () {
    modal('<h3>빈터</h3><p class="lead">길에서 조금 벗어난 빈 땅이다. 물이 가깝고 나무가 넉넉하다.<br>여기에 내 마을을 세울 수 있다.</p>' +
      '<div class="small">드는 것 · 금화 300 · 목재 16 · 돌 8</div>' +
      '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal();ACT.myTownFound()">마을을 세운다</button>' +
      '<button class="btn ghost" onclick="closeModal()">아직 두고 본다</button></div>');
  };
  ACT.myTownPlan = function () {
    var t = myTownInit();
    var rows = Object.keys(MY_BUILD).map(function (k) {
      var B = MY_BUILD[k], done = !!t.built[k];
      var cost = B.cost;
      return '<div class="card tight"><div class="row between"><b>' + B.n + '</b><span class="pill ' + (done ? 'ok' : '') + '">' + (done ? '지음' : '빈터') + '</span></div>' +
        '<div class="small">' + B.desc + '</div>' +
        (done ? '' : '<div class="small mt4">' + num(cost[0]) + '금화' + Object.keys(cost[1]).map(function (m) { return ' · ' + (ITEMS[m] ? ITEMS[m].name : m) + ' ' + cost[1][m]; }).join('') + '</div>' +
          '<button class="btn wide sm mt6" onclick="ACT.myTownBuild(\'' + k + '\')">세운다</button>') + '</div>';
    }).join('');
    modal('<h3>내 마을 살림</h3><div class="small">사람 ' + (t.pop || 0) + '명 · 지은 것 ' + Object.keys(t.built).length + '곳</div>' + rows +
      '<button class="btn ghost wide mt10" onclick="closeModal()">닫는다</button>');
  };
})();
