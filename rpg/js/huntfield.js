/* ── 들판·사냥터: 워테일즈식 필드 걷기 ─────────────────────────
   큰 붓그림 배경 위를 일행이 실제로 걸어 다닌다. 화면은 들판의 한 폭만
   보여 주고(카메라), 걸어가면 시야가 따라 움직인다. 땅을 짚으면 그 자리로
   걸어가고, 짐승·약초밭·벌목터·광맥·굴·행인에게 다가가면(또는 짚으면)
   사냥·채집·입장·대화가 열린다. 동그란 배지나 조잡한 도형은 쓰지 않고
   전부 붓그림 전신 그림을 땅 위에 세운다. */
(function () {
  'use strict';

  /* 지형 → 배경 그림 (모두 붓그림) */
  var ART = {
    forest: 'img/bg/forest.jpg', swamp: 'img/art/swamp.jpg', plains: 'img/bg/plains.jpg',
    peaks: 'img/bg/snow.jpg', coast: 'img/art/coast.jpg', lake: 'img/art/lake.jpg',
    canyon: 'img/art/mount.jpg', ruins: 'img/art/ruin.jpg', tomb: 'img/bg/dungeon.jpg',
    tower: 'img/art/ash.jpg', temple: 'img/bg/orient-temple.jpg', fortress: 'img/bg_castle.jpg',
    village: 'img/bg/plains.jpg', port: 'img/bg/harbor.jpg', capital: 'img/bg/castle.jpg',
    domain: 'img/bg_castle.jpg', cave: 'img/bg/dungeon.jpg', snow: 'img/bg/snow.jpg',
    desert: 'img/art/desert.jpg', steppe: 'img/art/steppe.jpg', ash: 'img/art/ash.jpg'
  };
  var ART_POS = {
    plains: '50% 66%', village: '50% 66%', forest: '50% 60%', swamp: '50% 64%',
    peaks: '50% 60%', coast: '50% 62%', lake: '50% 62%', canyon: '50% 62%',
    ruins: '50% 62%', tomb: '50% 60%', tower: '50% 62%', port: '50% 62%'
  };
  /* 채집물 그림 */
  var PROP = {
    herb: { src: 'img/field/herb.webp', n: '약초밭', act: '캔다', s: 0.92 },
    wood: { src: 'img/field/stump.webp', n: '벌목터', act: '벤다', s: 0.92 },
    ore: { src: 'img/field/ore.webp', n: '바위·광맥', act: '캔다', s: 0.8 },
    food: { src: 'img/field/berry.webp', n: '열매덤불', act: '딴다', s: 0.92 },
    lair: { src: 'img/field/cave.webp', n: '굴', act: '들어간다', s: 1.15 }
  };
  var KIND_W = { mob: '몬스터', hunt: '사냥감', wild: '야생' };
  /* 들판 배치: [가로, 바닥에서] — 세계는 화면보다 넓고, 카메라가 따라간다 */
  var SLOT_CREATURE = [[7, 13], [21, 9.5], [33, 16], [57, 10], [67, 15.5], [82, 9.5], [93, 14], [31, 5.5]];
  var SLOT_PROP = [[14, 22], [26, 25], [60, 22.5], [72, 20], [86, 25], [38, 26]];
  var LAIR = [96, 27];
  var NPC_SLOT = [[12, 30], [66, 31]];
  var GROUND_TOP = 40;          /* 걸을 수 있는 땅의 맨 위(바닥에서 %) */
  var GROUND_BOT = 4;
  var TRIG = 86;                /* 다가갔다고 보는 거리(px) */

  function es(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function figOf(id) {
    var m = (window.MON && MON[id]) || null;
    if (window.btl2 && window.btl2.monFig) return window.btl2.monFig(m ? m.art : 'raider');
    return 'img/btl/raider.png';
  }
  function nameOf(id) { return (window.MON && MON[id] && MON[id].name) || '짐승'; }
  function hourWord() {
    var h = (G && G.hour !== undefined) ? G.hour : 12;
    if (h >= 5 && h < 10) return '아침';
    if (h >= 10 && h < 16) return '낮';
    if (h >= 16 && h < 20) return '해질녘';
    return '밤';
  }
  /* 좁은 화면에서는 땅이 더 많이 보이게 그림을 위로 올린다 */
  function bgPos(region) {
    var p = (ART_POS[region] || '50% 56%').split(' ');
    var y = parseInt(p[1], 10) || 56;
    if (window.innerWidth < 900) y += 12;
    return p[0] + ' ' + Math.min(86, y) + '%';
  }
  function viewW() { return window.innerWidth >= 900 ? 58 : 37; }   /* 한 화면에 보이는 세계 폭 % */

  /* ── 화면에 세울 것들 ─────────────────────── */
  function sceneOf(region) {
    var m = (window.huntMapOf ? huntMapOf(region) : null) || { spots: [] };
    var list = [], ci = 0, pi = 0;
    (m.spots || []).forEach(function (p) {
      var slot;
      if (p.k === 'lair') slot = LAIR;
      else if (p.k === 'mob' || p.k === 'hunt' || p.k === 'wild') slot = SLOT_CREATURE[ci++ % SLOT_CREATURE.length];
      else slot = SLOT_PROP[pi++ % SLOT_PROP.length];
      list.push({ k: p.k, id: p.id || '', x: slot[0], y: slot[1] });
    });
    for (var i = 0; i < NPC_SLOT.length; i++) {
      list.push({ k: 'npc', id: 'n' + i, x: NPC_SLOT[i][0], y: NPC_SLOT[i][1], ph: i * 2.1 + (AI(region) % 3), wander: 1 });
    }
    list.forEach(function (t) {
      t.key = t.k + '|' + t.id + '|' + Math.round(t.x * 10);
      t.n = (t.k === 'mob' || t.k === 'hunt' || t.k === 'wild') ? nameOf(t.id) : PROP[t.k] ? PROP[t.k].n : '';
    });
    return { list: list, mobs: list.filter(function (t) { return t.k === 'mob' || t.k === 'hunt' || t.k === 'wild'; }) };
  }
  function AI(region) { var h = 0; for (var i = 0; i < region.length; i++) h = (h * 31 + region.charCodeAt(i)) % 997; return h; }

  /* 깊이에 따른 크기(화면 높이 %) */
  function sizeOf(y) {
    var f = window.innerWidth >= 900 ? 1 : 0.92;
    return cl(21 - (y / 30) * 11, 7, 22) * f;
  }

  /* ── 화면 ─────────────────────────────────── */
  function tpl(sc, mode) {
    var region = G.place, r = REG[region] || { name: '들' };
    var place = mode === 'region' ? r.name : r.name + ' 들';
    var scn = sceneOf(region);
    var art = ART[region] || ART.plains;
    var night = isNight();
    var band = (window.bandNow ? bandNow() : (night ? 'night' : 'day'));

    var beasts = scn.list.slice().sort(function (a, b) { return b.y - a.y; }).map(function (t) {
      var src = t.k === 'npc' ? 'img/field/npc' + (t.id === 'n1' ? 2 : 1) + '.webp'
        : (PROP[t.k] ? PROP[t.k].src : figOf(t.id));
      var h = sizeOf(t.y) * (t.k === 'npc' ? 1.5 : PROP[t.k] ? PROP[t.k].s : 1);
      var lbl = t.k === 'npc' ? (t.id === 'n1' ? '지나가는 아낙' : '나그네') : t.n;
      var sub = t.k === 'npc' ? '말을 건다' : (KIND_W[t.k] || (PROP[t.k] ? PROP[t.k].act : ''));
      return '<button class="hft" data-k="' + t.k + '" data-id="' + es(t.id) + '" data-x="' + t.x + '" data-y="' + t.y + '"' +
        ' style="left:' + t.x + '%;bottom:' + t.y + '%;--h:' + h.toFixed(2) + '%">' +
        '<img src="' + src + '" alt="" draggable="false">' +
        '<span class="hflbl">' + es(lbl) + '<i>' + es(sub) + '</i></span></button>';
    }).join('');

    var html = '<div class="hfwrap">' +
      '<section class="hfstage" id="hfStage" data-light="' + (band === 'night' ? 'night' : band === 'dusk' ? 'dusk' : 'day') + '" data-wx="' + es(G.weather || '맑음') + '">' +
      '<div class="hfbg" id="hfBg" style="background-image:url(' + art + ');background-position:' + bgPos(region) + '"></div>' +
      '<div class="hfhaze"></div><div class="hfwarm"></div>' +
      '<div class="hfworld" id="hfWorld">' +
      '<div class="hfbeasts" id="hfBeasts">' + beasts + '</div>' +
      '<div class="hfmark" id="hfMark"></div>' +
      '<div class="hfengage" id="hfEngage"></div>' +
      '<div class="hfparty" id="hfParty"><img class="pfig hfhero" src="' + (window.heroFigUrl ? heroFigUrl() : 'img/btl/hero.png') + '" alt=""><img class="pfig hfmate a" src="img/btl/ally-archer.png" alt=""><img class="pfig hfmate g" src="img/btl/ally-guard.png" alt=""><img class="pfig hfride" src="img/art/mount-horse.png" alt=""></div>' +
      '</div>' +
      '<div class="hfwx" id="hfWx"></div><div class="hfvig"></div>' +
      '<div class="hfplate"><span class="k">' + (night ? '밤' : '낮') + '의 들판 · ' + es(r.name) + '</span>' +
      '<b>' + es(place) + '</b>' +
      '<span class="d">' + G.day + '일째 · ' + hourWord() + ' · ' + es(G.weather || '맑음') + ' · 짐승 <i>' + scn.mobs.length + '</i>자리</span></div>' +
      '<div class="hfedge l" id="hfEdgeL"></div><div class="hfedge r" id="hfEdgeR"></div>' +
      '<div class="hfhelp" id="hfHelp">땅을 짚으면 그리로 걸어간다 · 짐승에게 다가가면 사냥이 열린다</div>' +
      '<div class="hfmean" id="hfMean"><button class="' + (hfMean() === 'walk' ? 'on' : '') + '" onclick="A(\'hfSetMean\',\'walk\')">걸어서</button>' +
      '<button class="' + (hfMean() === 'horse' ? 'on' : '') + '" onclick="A(\'hfSetMean\',\'horse\')">말 타고</button></div>' +
      '</section>' +
      sideHtml(region, r, scn, mode) +
      '</div>';

    sc.innerHTML = html;
    fitSprites();
    layout();
    placeParty(true);
    bindStage();
    wx();
    startLoop();
  }

  /* 그림이 가로로 긴 짐승(뱀·용)은 키를 줄여 다른 짐승과 눈높이를 맞춘다 */
  function fitSprites() {
    var imgs = document.querySelectorAll('#hfBeasts .hft img');
    for (var i = 0; i < imgs.length; i++) (function (img) {
      var btn = img.parentNode;
      var h = parseFloat((btn.style.getPropertyValue('--h') || '0').replace('%', ''));
      if (!h) return;
      function apply() {
        if (!img.naturalWidth || !img.naturalHeight) return;
        var r = img.naturalWidth / img.naturalHeight;
        var f = r > 2.4 ? 0.6 : r > 1.7 ? 0.76 : r > 1.25 ? 0.9 : 1;
        if (f < 1) btn.style.setProperty('--h', (h * f).toFixed(2) + '%');
      }
      if (img.complete) apply(); else img.addEventListener('load', apply);
    })(imgs[i]);
  }

  function sideHtml(region, r, scn, mode) {
    var rows = scn.mobs.map(function (t) {
      var m = MON[t.id] || {};
      return '<button class="hfr" onclick="A(\'hfWalk\',\'' + es(t.k) + '\',\'' + es(t.id) + '\')">' +
        '<img src="' + figOf(t.id) + '" alt="">' +
        '<span class="nm">' + es(nameOf(t.id)) + '<i>' + (KIND_W[t.k] || '') + ' · ' + (m.lv || 1) + '단계</i></span>' +
        '<span class="go">다가간다</span></button>';
    }).join('');
    var props = scn.list.filter(function (t) { return !!PROP[t.k]; }).map(function (t) {
      var left = t.k === 'lair' ? 0 : (window.nodeLeft ? nodeLeft(region, t.k) : 3);
      return '<button class="hfr sm" onclick="A(\'hfWalk\',\'' + es(t.k) + '\',\'\')">' +
        '<img src="' + PROP[t.k].src + '" alt="">' +
        '<span class="nm">' + PROP[t.k].n + '<i>' + (t.k === 'lair' ? '들어가 본다' : '남은 자리 ' + left) + '</i></span>' +
        '<span class="go">' + PROP[t.k].act + '</span></button>';
    }).join('');
    return '<aside class="hfside">' +
      '<div class="hfhead"><span class="k">' + es((REG[region] || {}).sub || '들판') + '</span>' +
      '<h3>' + es((REG[region] || {}).name || '') + (mode === 'region' ? '' : ' 들') + '</h3>' +
      '<div class="hfrem"><b>' + scn.mobs.length + '</b><span>짐승 자리</span><em>' + (hfMean() === 'horse' ? '말을 타고 있다' : '걸어서 다닌다') + '</em></div></div>' +
      '<div class="hfsec">이 들판의 짐승</div>' +
      (rows || '<div class="hfempty">지금은 짐승이 보이지 않는다.</div>') +
      '<div class="hfsec">거둘 것</div>' +
      (props || '<div class="hfempty">거둘 것이 없다.</div>') +
      '<div class="hfsec">몸</div>' +
      '<div class="hfbars">' +
      '<div class="hfb"><span>체력</span><i><b class="hp" style="width:' + Math.round(cl((G.hp || 0) / Math.max(1, (window.eff ? eff().hp : 100)) * 100, 0, 100)) + '%"></b></i><em>' + Math.round(G.hp) + '</em></div>' +
      '<div class="hfb"><span>마력</span><i><b class="mp" style="width:' + Math.round(cl((G.mp || 0) / Math.max(1, (window.eff ? eff().mp : 30)) * 100, 0, 100)) + '%"></b></i><em>' + Math.round(G.mp || 0) + '</em></div>' +
      '<div class="hfb"><span>배부름</span><i><b class="hg" style="width:' + Math.round(cl(G.hunger || 0, 0, 100)) + '%"></b></i><em>' + Math.round(G.hunger || 0) + '</em></div>' +
      '</div>' +
      (mode === 'region' ? regionActs(region, r) : '') +
      '<div class="hfbtns">' +
      '<div class="grid2"><button class="btn sm" onclick="go(\'fight\')">몬스터 목록</button>' +
      '<button class="btn sm" onclick="A(\'tmTab\',\'글 목록\')">글 목록</button></div>' +
      '<div class="grid2 mt6"><button class="btn ghost sm" onclick="A(\'bwEnterField\')">블록 세계로</button>' +
      '<button class="btn ghost sm" onclick="go(\'region\')">마을로</button></div>' +
      '</div></aside>';
  }

  /* 이 땅에서 할 수 있는 다른 일 (마을 밖 지역 화면) */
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
    return '<div class="hfsec">이 땅에서</div>' +
      (b.length ? '<div class="grid1" style="display:grid;gap:5px">' + b.join('') + '</div>' : '') +
      '<div class="grid2" style="gap:5px">' + g.join('') + '</div>';
  }

  /* ── 자리·카메라 ─────────────────────────────── */
  function hfPos(region) {
    UI.hfPos = UI.hfPos || {};
    if (!UI.hfPos[region]) UI.hfPos[region] = { x: 46, y: 7 };
    return UI.hfPos[region];
  }
  function hfMean() { return UI.hfMean || 'walk'; }
  window.hfMeanOf = hfMean;

  function layout() {
    var w = document.getElementById('hfWorld'); if (!w) return;
    var vw = viewW();
    w.style.width = (100 / vw * 100) + '%';
    UI.hfWW = 100 / vw;
    moveCam(1);
  }
  function moveCam(snap) {
    var w = document.getElementById('hfWorld'); if (!w) return;
    var vw = viewW(), pos = hfPos(G.place);
    var want = cl(pos.x - vw / 2, 0, 100 - vw);
    if (snap) UI.hfCam = want;
    else UI.hfCam += (want - UI.hfCam) * (snap === 1 ? 1 : 0.14);
    var k = (UI.hfWW || (100 / vw));
    w.style.left = (-(UI.hfCam || 0) * k) + '%';
    var bg = document.getElementById('hfBg');
    if (bg) bg.style.transform = 'translateX(' + (-(UI.hfCam || 0) * 0.16).toFixed(2) + '%) scale(1.04)';
    edgeMarks();
  }
  /* 화면 밖에 있는 짐승을 가장자리에 살짝 알려 준다 */
  function edgeMarks() {
    var L = document.getElementById('hfEdgeL'), R = document.getElementById('hfEdgeR');
    if (!L || !R) return;
    var vw = viewW(), cam = UI.hfCam || 0, pos = hfPos(G.place);
    var lm = null, rm = null, ld = 1e9, rd = 1e9;
    sceneOf(G.place).list.forEach(function (t) {
      if (!(t.k === 'mob' || t.k === 'hunt' || t.k === 'wild')) return;
      if (t.x < cam - 0.5 && pos.x - t.x < ld) { ld = pos.x - t.x; lm = t; }
      if (t.x > cam + vw + 0.5 && t.x - pos.x < rd) { rd = t.x - pos.x; rm = t; }
    });
    L.innerHTML = lm ? '<i>‹</i>' + es(nameOf(lm.id)) : '';
    R.innerHTML = rm ? es(nameOf(rm.id)) + '<i>›</i>' : '';
    L.classList.toggle('on', !!lm);
    R.classList.toggle('on', !!rm);
  }
  function placeParty(snap) {
    var el = document.getElementById('hfParty'); if (!el) return;
    var pos = hfPos(G.place);
    var h = sizeOf(pos.y) * 1.34;
    el.style.left = pos.x + '%';
    el.style.bottom = pos.y + '%';
    el.style.setProperty('--ph', h.toFixed(2) + '%');
    el.classList.toggle('ride', hfMean() === 'horse');
    el.classList.toggle('left', UI.hfDir < 0);
    moveCam(snap ? 1 : 0);
  }
  function wx() {
    var host = document.getElementById('hfWx'); if (!host) return;
    var w = G.weather || '맑음';
    host.innerHTML = w === '비' ? '<div class="rain"></div>'
      : w === '눈' ? '<div class="snow"></div>'
        : w === '안개' ? '<div class="fog"></div><div class="fog b"></div>'
          : '<div class="fog b" style="opacity:.35"></div>';
  }

  /* ── 걷기 ─────────────────────────────────── */
  var raf = 0, lastT = 0;
  function startLoop() {
    if (raf) cancelAnimationFrame(raf);
    lastT = 0; raf = requestAnimationFrame(step);
  }
  function stopLoop() { if (raf) cancelAnimationFrame(raf); raf = 0; }

  function stageSize() {
    var st = document.getElementById('hfStage'); if (!st) return { w: 360, h: 400 };
    var r = st.getBoundingClientRect();
    return { w: r.width || 360, h: r.height || 400 };
  }
  function pxDist(a, b) {
    var s = stageSize(), k = UI.hfWW || 1;
    return Math.hypot((a.x - b.x) / 100 * s.w * k, (a.y - b.y) / 100 * s.h);
  }

  function step(ts) {
    if (UI.view !== 'hunt' && UI.view !== 'region') { raf = 0; return; }
    var st = document.getElementById('hfStage');
    if (!st) { raf = 0; return; }
    if (!lastT) lastT = ts;
    var dt = Math.min(0.05, (ts - lastT) / 1000); lastT = ts;
    var pos = hfPos(G.place), el = document.getElementById('hfParty');

    wander(dt);

    if (UI.hfTx != null && el) {
      var s = stageSize(), k = UI.hfWW || 1;
      var dx = UI.hfTx - pos.x, dy = UI.hfTy - pos.y;
      var dpx = Math.hypot(dx / 100 * s.w * k, dy / 100 * s.h);
      var spd = (hfMean() === 'horse' ? 44 : 24) * (s.w > 900 ? 1.5 : 1);
      if (dpx < 3) {
        pos.x = UI.hfTx; pos.y = UI.hfTy; UI.hfTx = null; UI.hfTy = null;
        el.classList.remove('walk');
        placeParty();
        checkArrive();
      } else {
        var stepPx = Math.min(dpx, spd * s.w * k / 100 * dt);
        pos.x += dx * stepPx / dpx; pos.y += dy * stepPx / dpx;
        if (Math.abs(dx) > 0.8) UI.hfDir = dx < 0 ? -1 : 1;
        el.classList.add('walk');
        el.style.left = pos.x + '%';
        el.style.bottom = pos.y + '%';
        el.style.setProperty('--ph', (sizeOf(pos.y) * 1.34).toFixed(2) + '%');
        el.classList.toggle('left', UI.hfDir < 0);
        moveCam(0);
      }
    } else if (el) {
      moveCam(0);
      nearCheck();
    }
    raf = requestAnimationFrame(step);
  }

  function nearest() {
    var pos = hfPos(G.place), best = null, bd = 1e9;
    var list = sceneOf(G.place).list;
    for (var i = 0; i < list.length; i++) {
      var t = list[i]; if (t.k === 'npc') continue;
      var d = pxDist(pos, t);
      if (d < bd) { bd = d; best = t; }
    }
    return best ? { t: best, d: bd } : null;
  }
  function nearCheck() {
    if (!UI.hfArmed) return;
    var n = nearest();
    if (!n) { hideEngage(); return; }
    if (n.d > TRIG * 1.15) {
      if (UI.hfCool === n.t.key) UI.hfCool = null;
      if (UI.hfPend) return;
      return;
    }
    if (UI.hfCool === n.t.key) return;
    if (n.t.k === 'mob' || n.t.k === 'hunt') { engage(n.t); return; }
    UI.hfCool = n.t.key;
    doAct(n.t);
  }

  /* 코앞의 짐승: 곧바로 싸우지 않고 '사냥한다'를 내민다 */
  function engage(t) {
    var host = document.getElementById('hfEngage'); if (!host) return;
    if (UI.hfEngage === t.key && host.classList.contains('on')) return;
    UI.hfEngage = t.key;
    host.innerHTML = '<img src="' + figOf(t.id) + '" alt="">' +
      '<span class="tx"><b>' + es(nameOf(t.id)) + '</b><i>코앞에 있다</i></span>' +
      '<button class="go" onclick="A(\'hfEngage\')">' + (t.k === 'hunt' ? '사냥한다' : '싸운다') + '</button>' +
      '<button class="back" onclick="A(\'hfLeave\')">물러난다</button>';
    var pos = hfPos(G.place), ph = sizeOf(pos.y) * 1.34, vw = viewW(), cam = UI.hfCam || 0;
    var ss = stageSize(), pw = host.offsetWidth || 320;
    var centerPx = (pos.x - cam) / vw * ss.w;
    var lx = cl(centerPx, pw / 2 + 10, Math.max(pw / 2 + 10, ss.w - pw / 2 - 10));
    host.style.left = (cam + lx / ss.w * vw) + '%';
    host.style.bottom = (pos.y + ph + 2).toFixed(1) + '%';
    host.classList.add('on');
    var node = document.querySelector('#hfBeasts .hft[data-k="' + t.k + '"][data-id="' + t.id + '"]');
    if (node) node.classList.add('near');
  }
  function hideEngage() {
    var host = document.getElementById('hfEngage');
    if (host) host.classList.remove('on');
    var lit = document.querySelectorAll('#hfBeasts .hft.near');
    for (var i = 0; i < lit.length; i++) lit[i].classList.remove('near');
  }
  ACT.hfEngage = function () {
    var key = UI.hfEngage; if (!key) return;
    var t = sceneOf(G.place).list.filter(function (o) { return o.key === key; })[0];
    hideEngage();
    UI.hfCool = key;
    if (t) doAct(t);
  };
  ACT.hfLeave = function () {
    hideEngage();
    UI.hfCool = UI.hfEngage; UI.hfEngage = null;
    var pos = hfPos(G.place);
    UI.hfTx = cl(pos.x + (pos.x > 50 ? 8 : -8), 4, 96);
    UI.hfTy = cl(pos.y + 3, GROUND_BOT + 1, GROUND_TOP - 2);
  };
  function checkArrive() {
    if (UI.hfPend) {
      var t = UI.hfPend; UI.hfPend = null; UI.hfCool = t.key;
      if (t.k === 'mob' || t.k === 'hunt') { engage(t); return; }
      doAct(t); return;
    }
    nearCheck();
  }

  function bindStage() {
    var st = document.getElementById('hfStage'); if (!st) return;
    st.onclick = function (e) {
      var t = e.target;
      while (t && t !== st) {
        if (t.classList && t.classList.contains('hft')) { walkTo(t); return; }
        t = t.parentNode;
      }
      var r = st.getBoundingClientRect();
      var vw = viewW();
      var x = cl((UI.hfCam || 0) + (e.clientX - r.left) / r.width * vw, 3, 97);
      var y = cl((1 - (e.clientY - r.top) / r.height) * 100, GROUND_BOT + 1, GROUND_TOP - 2);
      mark(x, y);
      hideEngage();
      UI.hfArmed = 1;
      var hp = document.getElementById('hfHelp'); if (hp) hp.classList.add('off');
      UI.hfPend = null; UI.hfCool = null;
      UI.hfTx = x; UI.hfTy = y;
    };
  }
  function walkTo(node) {
    var k = node.getAttribute('data-k'), id = node.getAttribute('data-id');
    var t = sceneOf(G.place).list.filter(function (o) { return o.k === k && (o.id === id || !id); })[0];
    if (!t) return;
    var tx = cl(t.x + (t.x > 50 ? -5 : 5), 4, 96);
    var ty = cl(t.y - 6, GROUND_BOT + 1, GROUND_TOP - 2);
    mark(t.x, t.y);
    hideEngage();
    UI.hfArmed = 1;
    UI.hfPend = { k: t.k, id: t.id, key: t.key };
    UI.hfCool = null; UI.hfTx = tx; UI.hfTy = ty;
  }
  function mark(x, y) {
    var m = document.getElementById('hfMark'); if (!m) return;
    m.style.left = x + '%'; m.style.bottom = y + '%';
    m.classList.remove('on'); void m.offsetWidth; m.classList.add('on');
  }

  /* 행인: 천천히 오가며 걷는다 */
  function wander(dt) {
    var scn = sceneOf(G.place);
    var nodes = document.querySelectorAll('#hfBeasts .hft[data-k="npc"]');
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i], id = n.getAttribute('data-id');
      var t = scn.list.filter(function (o) { return o.k === 'npc' && o.id === id; })[0];
      if (!t) continue;
      t.ph = (t.ph || 0) + dt * 0.5;
      t.x = cl(t.x + Math.sin(t.ph) * 1.5 * dt, 5, 95);
      n.style.left = t.x + '%';
      n.classList.add('walk');
      n.style.transform = 'translateX(-50%)';
      var im = n.querySelector('img');
      if (im) im.style.transform = 'scaleX(' + (Math.cos(t.ph) < 0 ? -1 : 1) + ')';
      n.setAttribute('data-x', t.x);
    }
  }

  /* ── 동작 ─────────────────────────────────── */
  function doAct(t) {
    if (!t) return;
    if (t.k === 'mob') { startBattle(t.id, { back: 'hunt' }); return; }
    if (t.k === 'hunt') { startBattle(t.id, { hunt: 1, mode: 'hunt', back: 'hunt' }); return; }
    if (t.k === 'wild') { go('tame'); return; }
    if (t.k === 'npc') { talk(t); return; }
    if (t.k === 'lair') {
      modal('<h3>굴</h3><p class="lead">바위 밑에 뚫린 굴이다. 안에서 짐승 냄새가 난다.</p>' +
        '<div class="grid2 mt10"><button class="btn" onclick="closeModal();go(\'fight\')">들어가 본다</button>' +
        '<button class="btn ghost" onclick="closeModal()">나간다</button></div>');
      return;
    }
    if (PROP[t.k]) { ACT.gather(t.k); }
  }
  function talk(t) {
    var lines = [
      '이 들판엔 해가 지면 안개가 내려앉소. 그때는 길을 잃지 말구려.',
      '약초는 바위 그늘에 많이 돋아요. 뿌리까지 뽑아야 값이 나가요.',
      '굴에는 들짐승이 들었소. 혼자 들어가진 마시오.',
      '요즘 늑대가 자주 보여요. 아이들은 해 지기 전에 들어가라고 했어요.',
      '들판을 가로질러 가면 마을까지 반나절이오.'
    ];
    var i = (G.day + (t.id === 'n1' ? 2 : 0)) % lines.length;
    modal('<h3>' + es(t.id === 'n1' ? '지나가는 아낙' : '나그네') + '</h3><p class="lead">' + es(lines[i]) + '</p>' +
      '<button class="btn gold wide mt10" onclick="closeModal()">알겠다</button>');
  }

  ACT.hfSetMean = function (m) {
    UI.hfMean = (m === 'horse') ? 'horse' : 'walk';
    toast(UI.hfMean === 'horse' ? '말에 올랐다 · 빨리 다닌다' : '말에서 내렸다');
    render();
  };
  ACT.hfWalk = function (k, id) {
    var t = sceneOf(G.place).list.filter(function (o) { return o.k === k && (o.id === id || !id); })[0];
    if (!t) return;
    var hp = document.getElementById('hfHelp'); if (hp) hp.classList.add('off');
    var tx = cl(t.x + (t.x > 50 ? -5 : 5), 4, 96), ty = cl(t.y - 6, GROUND_BOT + 1, GROUND_TOP - 2);
    mark(t.x, t.y);
    hideEngage();
    UI.hfArmed = 1;
    UI.hfPend = { k: t.k, id: t.id, key: t.key };
    UI.hfCool = null; UI.hfTx = tx; UI.hfTy = ty;
    if (UI.view !== 'hunt' && UI.view !== 'region') go('hunt');
  };
  ACT.hfGo = function (x, y) { UI.hfArmed = 1; UI.hfPend = null; UI.hfCool = null; UI.hfTx = x; UI.hfTy = y; };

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
      stopLoop();
      return;
    }
    tpl(sc);
  };

  /* 마을 밖 지역에서는 이 들판 화면이 곧 그 지역 화면이다 */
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
      stopLoop();
      return;
    }
    tpl(sc, 'region');
  };

  /* 넓은 화면에서 화면을 꽉 쓰게 */
  var oldRender = render;
  render = function () {
    var on = UI.view === 'hunt' || (UI.view === 'region' && !(window.tmIsTown && tmIsTown(G.place)));
    document.documentElement.classList.toggle('scenemode', on);
    oldRender();
  };

  /* '이 지역 걷기': 마을 안이면 마을, 들이면 이 들판 화면으로 */
  window.hfWalkTo = function () {
    var town = window.tmIsTown && tmIsTown(G.place);
    if (town) { go('region'); return; }
    if (UI.view === 'hunt') return;
    go('hunt');
  };

  window.hfSceneOf = sceneOf;
})();
