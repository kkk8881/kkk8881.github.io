/* ── 전장 자리 싸움(v31, v32에서 다듬음) ────────────────────
   전장 바닥을 격자로 깔고, 나와 적이 칸을 걸어 자리를 옮겨 싸운다.
   · 걸을 수 있는 칸을 밝혀 주고, 칸을 누르면 그리로 걸어간다
   · 적의 등 뒤에서 치면 크게 들어가고, 옆에서 치면 조금 더 들어간다
   · 아군과 나란히 서면 방패 벽, 아군이 반대쪽에 붙으면 협공
   · 바위·나무·풀숲·모닥불·물웅덩이가 길을 막고 몸을 가려 준다
   기존 전투(공격·비술·마법·포박·지원 아군·승패·효과음)는 그대로 둔다. */
(function () {
  'use strict';

  /* v40: 전장을 넓혔다 — 11×7 격자(전에는 7×5)
     v57: 다시 넓혔다 — 15×9 격자. 11×7은 적 넷이 몰리면 서로 붙어 서고
     내가 돌아설 자리가 모자랐다(주인님 지적). 칸은 화면을 꽉 채우되
     폰에서도 짚을 만한 크기를 지키도록 원근 폭을 조금 펴 두었다. */
  /* v59: 22×14 넓은 전장 — 카메라가 현재 차례를 따라가며 손가락으로 훑는다 */
  var W = 22, H = 14;
  function worldDims(box) {
    /* v61: 상자의 배치 크기(clientHeight)로 잰다 — rect 는 화면에 그려지는
       도중의 값이라 패널이 늦게 커질 때 전장 천이 상자보다 커져 아래 두어
       줄이 잘려 눌리지 않았다 */
    var vw = box.clientWidth || 360, vh = box.clientHeight || 420;
    var big = (vw >= 700 || window.innerWidth >= 1000);
    var ww = Math.round(vw * (big ? 1.34 : 1.56));
    /* v61: 전장 천을 화면 높이와 꼭 맞춘다 — 예전에는 1.55배라 아래 4~5줄이
       화면 밖으로 잘려 그 줄은 눌리지도 않았다(주인님 지적: "아래 다섯 칸까지만
       이동한다"). 이제 열네 줄이 모두 화면 안에 들어와 어디든 짚을 수 있다. */
    var wh = Math.round(vh * 0.94);
    box.__ww = ww; box.__wh = wh; box.__vw = vw; box.__vh = vh;
    box.style.setProperty('--ww', ww + 'px'); box.style.setProperty('--wh', wh + 'px');
    return { w: ww, h: wh, vw: vw, vh: vh, big: big };
  }
  var FIGTREE = 'img/iso/tree-oak.png', FIGPINE = 'img/iso/tree-pine.png', FIGROCK = 'img/iso/rock.png', FIGBUSH = 'img/iso/bush.png';

  var TER = {
    plain: { n: '평지', block: 0, cover: 0 },
    bush: { n: '풀숲', block: 0, cover: 1, d: '몸을 숨긴다 · 적의 칼이 덜 닿는다' },
    rock: { n: '바위', block: 1, cover: 1, d: '길을 막는다 · 곁에 서면 몸을 가린다' },
    tree: { n: '나무', block: 1, cover: 1, d: '길을 막는다 · 곁에 서면 몸을 가린다' },
    fire: { n: '모닥불', block: 0, cover: 0, burn: 1, d: '곁에 서면 불티가 튄다 · 불빛에 드러난다' },
    water: { n: '물웅덩이', block: 1, cover: 0, d: '걸어 들어갈 수 없다' }
  };

  /* 지역 → 전장 바닥 생김새 */
  var THEME = {
    village: 'town', capital: 'town', domain: 'town', town: 'town', camp: 'town',
    forest: 'wood', swamp: 'wood', lake: 'wood',
    port: 'coast', coast: 'coast', sea: 'coast', island: 'coast',
    tomb: 'cave', temple: 'cave', tower: 'cave', ruins: 'cave', dungeon: 'cave',
    cave: 'cave', under: 'cave', ucity: 'cave', mine: 'cave',
    peaks: 'snow', snow: 'snow',
    plains: 'field', canyon: 'field', fortress: 'field', hill: 'field'
  };
  var PROPS = {
    town: [['fire', 1], ['bush', 2], ['rock', 1]],
    wood: [['tree', 3], ['bush', 2]],
    coast: [['water', 2], ['rock', 2], ['bush', 1]],
    cave: [['rock', 3], ['fire', 1]],
    field: [['rock', 2], ['bush', 2], ['fire', 1]],
    snow: [['rock', 2], ['tree', 2], ['bush', 1]]
  };
  function themeOf(B) {
    var p = (G && G.place) || 'plains';
    if (B && B.tower) p = 'tower';
    return THEME[p] || 'field';
  }

  /* ── 격자 만들기 ─────────────────────────────── */
  function fresh(B) {
    var tac = { w: W, h: H, ter: [], hero: { x: 4, y: 7, face: 1 }, allies: [], foes: [], mv: 0, moved0: 0, seen: {} };
    for (var y = 0; y < H; y++) { tac.ter[y] = []; for (var x = 0; x < W; x++) tac.ter[y][x] = 'plain'; }
    /* 처음 서는 자리: 나는 왼쪽, 적은 오른쪽.
       v32: 적은 다섯째 열까지만 선다. 맨 오른쪽 한 줄(W-1)은 비워 두어
       첫 수부터 적의 등 뒤로 돌아갈 칸이 늘 있게 한다. */
    var used = {};
    used['4,7'] = 1;
    var allySpots = [[2, 6], [2, 8], [3, 5], [3, 9], [2, 5], [2, 9], [1, 5], [1, 9], [1, 4], [1, 10], [2, 4], [2, 10]];
    (B.allies || []).forEach(function (a, i) {
      var s = allySpots[i % allySpots.length];
      var c = pickFree(tac, used, [s, [1, 2], [1, 4], [0, 3]]);
      tac.allies.push({ x: c.x, y: c.y, face: 1 }); used[key(c.x, c.y)] = 1;
    });
    /* v40: 넓아진 전장의 오른쪽 절반에 적을 세운다 (맨 오른쪽 한 줄은 비워 둔다) */
    /* v57: 적은 오른쪽 세 줄(11~13열)에 넓게 흩어 세운다 — 맨 오른쪽 한 줄은 등 뒤로 도는 길 */
    var foeSpots = [[14, 7], [14, 5], [14, 9], [13, 6], [13, 8], [15, 7], [15, 5], [15, 9],
      [13, 7], [13, 4], [13, 10], [16, 6], [16, 8], [14, 4], [14, 10], [16, 7]];
    (B.foes || [B.foe]).forEach(function (f, i) {
      var c = pickFree(tac, used, [foeSpots[i % foeSpots.length], [14, 7], [14, 5], [14, 9], [15, 7], [13, 7]]);
      tac.foes.push({ x: c.x, y: c.y, face: -1 }); used[key(c.x, c.y)] = 1;
    });
    /* 지형: 시작 자리와 그 둘레는 비워 둔다 */
    var th = themeOf(B), list = PROPS[th] || PROPS.field;
    var near = {};
    Object.keys(used).forEach(function (k) {
      var p = k.split(','), x = +p[0], y = +p[1];
      near[k] = 1; [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1], [2, 0], [-2, 0], [0, 2], [0, -2]].forEach(function (d) { near[(x + d[0]) + ',' + (y + d[1])] = 1; });
    });
    list.forEach(function (pr) {
      /* v40: 칸이 늘어난 만큼 지형도 넉넉히 (예전 5×7에 맞춘 수를 1.9배로) */
      /* v57: 칸이 77 → 135로 늘어 지형도 그만큼 넉넉히(면적비 1.75) */
      for (var n = 0; n < Math.round(pr[1] * 6.4); n++) {
        var spot = null;
        for (var t = 0; t < 40; t++) {
          var x2 = Math.floor(Math.random() * W), y2 = Math.floor(Math.random() * H);
          if (x2 >= W - 1) continue;              /* 오른쪽 한 줄은 등 뒤로 도는 길로 비운다 */
          if (near[x2 + ',' + y2]) continue;
          spot = { x: x2, y: y2 }; break;
        }
        if (spot) tac.ter[spot.y][spot.x] = pr[0];
      }
    });
    B.tac = tac;
    return tac;
  }
  function pickFree(tac, used, tries) {
    for (var i = 0; i < tries.length; i++) {
      var c = { x: tries[i][0], y: tries[i][1] };
      if (c.x < 0 || c.y < 0 || c.x >= W || c.y >= H) continue;
      if (used[key(c.x, c.y)]) continue;
      if (TER[tac.ter[c.y][c.x]] && TER[tac.ter[c.y][c.x]].block) continue;
      return c;
    }
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      if (used[key(x, y)]) continue;
      if (TER[tac.ter[y][x]] && TER[tac.ter[y][x]].block) continue;
      return { x: x, y: y };
    }
    return { x: 0, y: 0 };
  }
  /* 전투가 이어지는 동안 적 수가 달라지면 자리를 채워 준다 */
  function sync(B) {
    var tac = B.tac; if (!tac) return;
    var used = {};
    used[key(tac.hero.x, tac.hero.y)] = 1;
    tac.allies.forEach(function (a) { used[key(a.x, a.y)] = 1; });
    tac.foes.forEach(function (f) { used[key(f.x, f.y)] = 1; });
    var alive = (B.foes || []);
    while (tac.foes.length < alive.length) {
      var c = pickFree(tac, used, [[14, 7], [14, 6], [14, 8], [13, 7], [15, 7], [15, 6]]);
      tac.foes.push({ x: c.x, y: c.y, face: -1 }); used[key(c.x, c.y)] = 1;
    }
    while (tac.allies.length < (B.allies || []).length) {
      var c2 = pickFree(tac, used, [[3, 7], [3, 6], [3, 8], [2, 7], [4, 7]]);
      tac.allies.push({ x: c2.x, y: c2.y, face: 1 }); used[key(c2.x, c2.y)] = 1;
    }
  }

  function key(x, y) { return x + ',' + y; }
  function terAt(B, x, y) {
    if (!B.tac || x < 0 || y < 0 || x >= W || y >= H) return TER.water;
    return TER[B.tac.ter[y][x]] || TER.plain;
  }
  function unitAt(B, x, y) {
    var t = B.tac; if (!t) return null;
    if (t.hero.x === x && t.hero.y === y) return { kind: 'hero', idx: 0, u: t.hero };
    for (var i = 0; i < t.allies.length; i++) {
      var a = t.allies[i];
      if (a.x === x && a.y === y && (B.allies || [])[i] && (B.allies || [])[i].hp > 0) return { kind: 'ally', idx: i, u: a };
    }
    for (var j = 0; j < (B.foes || []).length; j++) {
      var f = t.foes[j];
      if (f && f.x === x && f.y === y && B.foes[j].hp > 0) return { kind: 'foe', idx: j, u: f };
    }
    return null;
  }
  function passable(B, x, y) {
    if (x < 0 || y < 0 || x >= W || y >= H) return false;
    if (terAt(B, x, y).block) return false;
    return !unitAt(B, x, y);
  }
  function bfs(B, sx, sy, step) {
    var dist = {}, prev = {};
    dist[key(sx, sy)] = 0;
    var q = [[sx, sy]];
    while (q.length) {
      var c = q.shift(), d = dist[key(c[0], c[1])];
      if (d >= step) continue;
      [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (dd) {
        var nx = c[0] + dd[0], ny = c[1] + dd[1];
        if (!passable(B, nx, ny)) return;
        /* 모서리를 비집고 지나가지는 못한다 */
        if (dd[0] && dd[1] && (!passable(B, c[0] + dd[0], c[1]) || !passable(B, c[0], c[1] + dd[1]))) return;
        var k = key(nx, ny);
        if (dist[k] !== undefined) return;
        dist[k] = d + 1; prev[k] = key(c[0], c[1]); q.push([nx, ny]);
      });
    }
    return { dist: dist, prev: prev };
  }
  function pathOf(res, tx, ty) {
    var k = key(tx, ty); if (res.dist[k] === undefined) return null;
    var out = [], guard = 0;
    while (k && guard++ < 40) {
      var p = k.split(','); out.unshift({ x: +p[0], y: +p[1] });
      k = res.prev[k];
    }
    out.shift();
    return out;
  }
  function heroRange(B) {
    var e = window.eff ? eff() : { agi: 6 };
    var a = e.agi || 6;
    var n = Math.max(4, Math.min(6, 4 + (a >= 10 ? 1 : 0) + (a >= 16 ? 1 : 0)));
    if (window.TAC && TAC.moveMod) { try { n += TAC.moveMod(B); } catch (e2) { } }
    return Math.max(2, n);
  }
  /* v70: 대가리 1칸도 '곁'으로 센다 — 대각선으로 붙어도 공격할 수 있다
     (칸 이동은 예전부터 여덟 방향이라 대각선으로 설 수 있었다) */
  function adjacent(a, b) {
    if (!a || !b) return false;
    var dx = Math.abs(a.x - b.x), dy = Math.abs(a.y - b.y);
    return Math.max(dx, dy) === 1;
  }
  function dist2(a, b) { return Math.abs(a.x - b.x) + Math.abs(a.y - b.y); }

  /* ── 자리 관계: 등 뒤 · 측면 · 방패 벽 ────────────── */
  function relTo(att, foe) {
    var dx = att.x - foe.x;
    if (dx !== 0) return (dx * (foe.face || -1) < 0) ? 'back' : 'front';
    return 'side';
  }
  function flankOf(B, fi) {
    var res = { back: 0, side: 0, pincer: 0 };
    var t = B.tac; if (!t) return res;
    var fo = t.foes[fi]; if (!fo) return res;
    var hero = t.hero;
    if (!adjacent(hero, fo)) return res;
    var r = relTo(hero, fo);
    if (r === 'back') res.back = 1; else if (r === 'side') res.side = 1;
    /* 아군이 반대쪽에 붙어 있으면 협공 */
    (t.allies || []).forEach(function (a, i) {
      if (!(B.allies || [])[i] || B.allies[i].hp <= 0) return;
      if (!adjacent(a, fo)) return;
      var side = (a.x - fo.x) * (hero.x - fo.x) <= 0 && (a.y - fo.y) * (hero.y - fo.y) <= 0;
      if (side && !(a.x === hero.x && a.y === hero.y)) res.pincer = 1;
    });
    return res;
  }
  function shieldWall(B) {
    var t = B.tac; if (!t) return 0;
    for (var i = 0; i < t.allies.length; i++) {
      var a = t.allies[i];
      if (!(B.allies || [])[i] || B.allies[i].hp <= 0) continue;
      if (adjacent(a, t.hero)) return 1;
    }
    return 0;
  }
  function coverAt(B, c) {
    if (!c) return 0;
    if (terAt(B, c.x, c.y).cover) return 1;
    var n = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (var i = 0; i < n.length; i++) {
      var t = terAt(B, c.x + n[i][0], c.y + n[i][1]);
      if (t.cover && t.block) return 1;
    }
    return 0;
  }
  function nearFire(B, c) {
    if (!c) return 0;
    var n = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
    for (var i = 0; i < n.length; i++) {
      if (B.tac && B.tac.ter[c.y + n[i][1]] && B.tac.ter[c.y + n[i][1]][c.x + n[i][0]] === 'fire') return 1;
    }
    return 0;
  }

  /* ── 화면 위 자리 계산 ─────────────────────────── */
  function pt(fx, fy, fw, fh, st) {
    var t = Math.max(0, Math.min(1, fy / H));
    /* v40: 11×7 넓은 전장 — 위아래로 더 넓게 펴고(0.402→0.615),
       멀어질수록 좁아지는 정도를 줄여 칸이 답답하지 않게 한다 */
    var span = fw * (0.405 + 0.072 * t);
    var u = (fx - (W - 1) / 2 - 0.5) / ((W - 1) / 2);
    var x = fw / 2 + u * span;
    /* v61: 전장이 화면 높이를 거의 다 쓰도록 세로로 펴 준다(0.615 → 0.90) */
    var y = fh * (1 - (0.030 + 0.900 * Math.pow(1 - t, 1.08)));
    /* 사람마다 조금씩 서 있는 자리를 달리해 겹쳐 보이지 않게 한다 */
    if (st) { x += st.dx * span * 0.06; y += st.dy * (fh * 0.04); }
    /* v60: 원근(먼 곳은 작게)은 아주 미세하게만 — 22×14 전장 어느 칸에 서도
       아군·적·짐승이 같은 크기로 크고 선명하게 보인다. v59는 0.46~0.68로
       위아래 차가 48%나 됐고, 여기에 적 자리 겹침 보정이 겹겹이 붙어
       오른쪽(먼 줄) 적이 점처럼 쪼그라들었다. */
    var big = (window.innerWidth >= 1000);
    var U = (window.V60D && V60D.UNIT) || { base: 0.62, slope: 0.045, kkBig: 1.0, kkSmall: 0.98 };
    var kk = big ? U.kkBig : U.kkSmall;
    return { x: x, y: y, t: t, s: (U.base + U.slope * t) * kk };
  }
  function stance(i) { return { dx: ((i % 3) - 1) * 0.9, dy: (i % 2 ? -0.6 : 0.4) }; }
  /* 옆으로 넓은 짐승은 조금 작게 세워 겹침을 줄인다 */
  var WIDE = { wolf: .80, bear: .8, boar: .78, deer: .78, rabbit: .68, bird: .72, falcon: .72, hare: .68,
    slime: .7, spider: .74, crab: .74, snake: .8, dragon: .94, treant: .96, fish: .7, frog: .78, lizard: .82 };
  function artScale(art) { return WIDE[art] || 1; }
  function cellQuad(x, y, fw, fh) {
    return [pt(x, y, fw, fh), pt(x + 1, y, fw, fh), pt(x + 1, y + 1, fw, fh), pt(x, y + 1, fw, fh)];
  }

  /* ── 그림 그리기 ─────────────────────────────── */
  function paint(B, sc) {
    var cv = sc.querySelector('.btl2 canvas.btlgrid'); if (!cv) return;
    var cam = cv.parentNode;
    var box = (cam && cam.closest ? cam.closest('.btl2 .btlfieldin') : null) || (sc.querySelector('.btl2 .btlfieldin'));
    var ws = worldDims(box); var fw = ws.w, fh = ws.h;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(fw * dpr); cv.height = Math.round(fh * dpr);
    cv.style.width = fw + 'px'; cv.style.height = fh + 'px';
    var c = cv.getContext('2d');
    /* v44: 전장 칸 그림은 그릴 때의 칸 크기로 놓인다. 그 뒤에 단추 줄이 붙어 전장이 줄거나
       늘면 그림만 옛 크기로 남아 사람 발과 격자가 어긋난다(빈 칸 상자가 떠 보이던 원인).
       그릴 때마다 지금 크기를 적어 두고, 어긋나면 다시 그린다. */
    cv.__fw = fw; cv.__fh = fh;
    if (window.TAC) TAC.__painted = { fw: fw, fh: fh };
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, fw, fh);

    var hero = B.tac.hero;
    var reach = {};
    if (!B.done) {
      if (!B.deployed) {
        var DW = (window.V61D && V61D.DEPLOY_W) || 10;
        for (var yy = 0; yy < H; yy++) for (var xx = 0; xx < DW; xx++) if (passable(B, xx, yy)) reach[key(xx, yy)] = 1;
        reach[key(hero.x, hero.y)] = 1;
      } else if (!(B.tac.mv >= 1) && !busy() && !B.waiting) {
        var r = bfs(B, hero.x, hero.y, heroRange(B));
        Object.keys(r.dist).forEach(function (k) { if (k !== key(hero.x, hero.y)) reach[k] = 1; });
      }
    }

    /* 바닥 그늘: 배경과 발을 이어 준다 */
    var g = c.createLinearGradient(0, fh * 0.5, 0, fh);
    g.addColorStop(0, 'rgba(6,5,4,0)'); g.addColorStop(1, 'rgba(6,5,4,.55)');
    c.fillStyle = g; c.fillRect(0, fh * 0.5, fw, fh * 0.5);

    for (var y = 0; y < H; y++) {
      for (var x = 0; x < W; x++) {
        var q = cellQuad(x, y, fw, fh);
        var tt = B.tac.ter[y][x], T = TER[tt] || TER.plain;
        c.beginPath();
        c.moveTo(q[0].x, q[0].y); for (var i = 1; i < 4; i++) c.lineTo(q[i].x, q[i].y);
        c.closePath();
        var fill = 'rgba(18,14,11,.16)';
        if (tt === 'bush') fill = 'rgba(84,116,70,.26)';
        else if (tt === 'water') fill = 'rgba(66,112,148,.42)';
        else if (tt === 'rock' || tt === 'tree') fill = 'rgba(24,20,16,.34)';
        else if (tt === 'fire') fill = 'rgba(190,96,44,.18)';
        c.fillStyle = fill; c.fill();
        if (tt === 'water') {
          c.strokeStyle = 'rgba(190,224,242,.24)'; c.lineWidth = 1;
          for (var wv = 1; wv <= 2; wv++) {
            c.beginPath();
            var a0 = q[0], a1 = q[1];
            c.moveTo(a0.x + (a1.x - a0.x) * .18, a0.y + (a1.y - a0.y) * .18 + (q[3].y - q[0].y) * wv / 3);
            c.quadraticCurveTo((q[0].x + q[2].x) / 2, (q[0].y + q[2].y) / 2 + 2, a1.x + (a0.x - a1.x) * .18, a1.y + (a1.y - a0.y) * .18 + (q[3].y - q[0].y) * wv / 3);
            c.stroke();
          }
        }
        /* 칸 선 */
        c.strokeStyle = reach[key(x, y)] ? 'rgba(176,226,250,.14)' : 'rgba(232,220,196,.10)';
        c.lineWidth = 1; c.stroke();
        if (reach[key(x, y)]) {
          c.save(); c.clip();
          c.strokeStyle = 'rgba(168,222,250,.085)'; c.lineWidth = 1;
          for (var hx = -fh; hx < fw + fh; hx += 9) {
            c.beginPath(); c.moveTo(hx, fh); c.lineTo(hx + fh, 0); c.stroke();
          }
          c.restore();
          c.strokeStyle = 'rgba(190,234,255,.36)'; c.lineWidth = 1.1; c.stroke();
        }
        /* v44: 내가 선 칸 — 예전에는 크림색 테두리만 둘러 칸 안이 비어 보였고(검은 네모),
           칸 크기가 어긋나면 빈 상자처럼 떠 보였다. 이제 따뜻한 빛을 깔고 결을 옅게 그린다. */
        if (x === hero.x && y === hero.y) {
          c.save(); c.clip();
          var hcx = (q[0].x + q[2].x) / 2, hcy = (q[0].y + q[2].y) / 2;
          var rg = c.createRadialGradient(hcx, hcy, 2, hcx, hcy, Math.max(18, fw * .085));
          rg.addColorStop(0, 'rgba(255,214,150,.30)'); rg.addColorStop(1, 'rgba(255,178,88,0)');
          c.fillStyle = rg; c.fill();
          c.strokeStyle = 'rgba(255,204,138,.22)'; c.lineWidth = 1;
          for (var hx2 = -fh; hx2 < fw + fh; hx2 += 9) {
            c.beginPath(); c.moveTo(hx2, fh); c.lineTo(hx2 + fh, 0); c.stroke();
          }
          c.restore();
          c.strokeStyle = 'rgba(255,204,138,.58)'; c.lineWidth = 1.4; c.stroke();
        }
      }
    }
    /* 적 등 뒤 표시 */
    (B.foes || []).forEach(function (f, i) {
      var fo = B.tac.foes[i]; if (!fo || f.hp <= 0) return;
      var fl = flankOf(B, i); if (!fl.back && !fl.side) return;
      var qq = cellQuad(fo.x, fo.y, fw, fh);
      c.beginPath();
      c.moveTo(qq[0].x, qq[0].y); for (var i2 = 1; i2 < 4; i2++) c.lineTo(qq[i2].x, qq[i2].y);
      c.closePath();
      c.strokeStyle = fl.back ? 'rgba(255,138,96,.85)' : 'rgba(255,196,120,.6)';
      c.lineWidth = 2; c.stroke();
    });
    /* v32: 사거리·엄폐 겹그림 (btl32.js) */
    if (window.TAC && TAC.__paint) { try { TAC.__paint(c, B, fw, fh); } catch (e) { } }
  }

  /* ── 지형 물건 ─────────────────────────────── */
  function propsHtml(B, fw, fh) {
    var out = '';
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var tt = B.tac.ter[y][x];
      if (tt === 'plain' || tt === 'water') continue;
      var p = pt(x + 0.5, y + 0.5, fw, fh);
      var hh = Math.round(88 * p.s * (((window.V60D && V60D.UNIT) || {}).propK || 0.84));   /* v60: 물건은 사람 크기와 따로 — 예전 크기 그대로 */
      var left = (p.x / fw * 100).toFixed(2), bot = (100 - p.y / fh * 100).toFixed(2);
      var z = 12 + Math.round(p.t * 40);
      var img = tt === 'tree' ? (G && G.season === '겨울' ? FIGPINE : FIGTREE) : tt === 'bush' ? FIGBUSH : FIGROCK;
      if (tt === 'fire') {
        out += '<span class="pr fire" style="left:' + left + '%;bottom:' + bot + '%;--ph:' + Math.round(hh * 0.42) + 'px;z-index:' + z + '"><i class="st"></i><i class="fl"></i><i class="fl b"></i></span>';
      } else {
        out += '<img class="pr ' + tt + '" src="' + img + '" alt="" style="left:' + left + '%;bottom:' + bot + '%;--ph:' + (tt === 'bush' ? Math.round(hh * 0.5) : hh) + 'px;z-index:' + z + '" decoding="async">';
      }
    }
    return out;
  }

  /* 그림 아래 투명 여백만큼 발을 내려 칸 가운데에 딛게 한다 */
  var PAD = {};
  function padOf(src, cb) {
    if (PAD[src] !== undefined) { cb(PAD[src]); return; }
    var im = new Image();
    im.onload = function () {
      var r = 0.05;
      try {
        var w = Math.min(110, im.width || 64), h = Math.max(8, Math.round((im.height || 64) * w / (im.width || 64)));
        var c = document.createElement('canvas'); c.width = w; c.height = h;
        var x = c.getContext('2d'); x.drawImage(im, 0, 0, w, h);
        var d = x.getImageData(0, 0, w, h).data, bot = h - 1;
        while (bot > 0) {
          var any = false;
          for (var i = 0; i < w; i++) if (d[(bot * w + i) * 4 + 3] > 32) { any = true; break; }
          if (any) break; bot--;
        }
        r = (h - 1 - bot) / h;
      } catch (e) { }
      PAD[src] = Math.max(0, Math.min(.4, r));
      cb(PAD[src]);
    };
    im.onerror = function () { PAD[src] = .05; cb(.05); };
    im.src = src;
  }
  function footFit(el) {
    if (!el) return;
    var im = el.querySelector('img.fig'); if (!im) return;
    padOf(im.getAttribute('src'), function (p) {
      var hh = im.getBoundingClientRect().height || 0;
      if (!hh) return;
      el.style.transform = 'translate(-50%,' + Math.round(p * hh) + 'px)';
    });
  }

  /* ── 걷기 ─────────────────────────────────── */
  function unitEl(sc, kind, idx) {
    var list = sc.querySelectorAll('.btl2 .bunits .unit');
    var foes = [], allies = [], hero = null;
    Array.prototype.forEach.call(list, function (el) {
      if (el.classList.contains('foe')) foes.push(el);
      else if (el.classList.contains('me')) hero = el;
      else allies.push(el);
    });
    if (kind === 'hero') return hero;
    if (kind === 'foe') return foes[idx] || null;
    return allies[idx] || null;
  }
  function setElPos(el, p, fw, fh, foe, sc2) {
    /* ?v=64: 판이 다시 짜여 유닛 상자가 **새로 만들어질 때**는 자리를 정하기 전에
       이미 한 번 그려져(자리 재기·getBoundingClientRect) 왼쪽 아래(0,0)가 '출발점'으로
       잠혀 버린다. 그 위에 제자리를 적으면 CSS transition(left/bottom .19s)이 그
       구석에서 제자리까지 미끄러지는 장면이 된다(주인님: "적 캐릭은 좌측 아래,
       내 캐릭터는 우측 아래에서 자리 잡는다"). 처음 놓는 상자는 transition 을
       끄고 곧바로 제자리에 세운 뒤, 다음 프레임에 다시 켠다. */
    var first = !el.__v64set;
    if (first && !window.V64_FRESH_OFF) {
      try { el.style.transition = 'none'; el.classList.add('v64fresh'); } catch (e) { }
    }
    el.style.left = (p.x / fw * 100).toFixed(2) + '%';
    el.style.bottom = (100 - p.y / fh * 100).toFixed(2) + '%';
    var k = p.s * (sc2 || 1);
    el.style.setProperty('--h', 'calc(var(' + (foe ? '--hF' : '--hA') + ') * ' + k.toFixed(3) + ')');
    /* v60: 겹침 보정(V44.foeSpread)이 제 크기를 몇 번이고 곱해 줄이지 않도록
       원래 크기를 제자리에 적어 둔다 */
    try { el.setAttribute('data-hk', k.toFixed(3)); } catch (e) { }
    el.style.zIndex = 12 + Math.round(p.t * 40);
    if (first) {
      el.__v64set = 1;
      if (!window.V64_FRESH_OFF) {
        /* 제자리로 확정시켜 두고(되돌리기 전에 한 번 재 둔다) 다음 프레임에 transition 복구 */
        try { el.getBoundingClientRect(); } catch (e) { }
        var rel = function () {
          try {
            el.classList.remove('v64fresh');
            if (el.style.transition === 'none') el.style.transition = '';
          } catch (e) { }
        };
        if (window.requestAnimationFrame) requestAnimationFrame(rel); else setTimeout(rel, 16);
      }
    }
  }
  function walk(sc, B, kind, idx, path, cb) {
    var el = unitEl(sc, kind, idx);
    var box = sc.querySelector('.btl2 .btlfieldin') || sc.querySelector('.btl2 .btlfield');
    if (!el || !box || !path || !path.length) { if (cb) cb(); return; }
    /* 걸을 때 판 크기를 다시 재지 않는다 — 이 사이 패널이 접히면 격자 그림과
       판 크기가 어긋나 V44 가 전장을 다시 그려 걷던 몸이 사라진다. */
    var fw = box.__ww || 0, fh = box.__wh || 0;
    if (!fw || !fh) { var ws0 = worldDims(box); fw = ws0.w; fh = ws0.h; }
    /* v59: 한 칸씩 몸을 돌려 걸어간다 — 칸 사이를 부드럽게 이어 걷고(230ms),
       걷는 동안 걸음 결이 흔들린다. 카메라도 걷는 사람을 따라간다. */
    el.style.transition = 'left .23s cubic-bezier(.35,.05,.25,1), bottom .23s cubic-bezier(.35,.05,.25,1)';
    el.classList.add('walking');
    var i = 0;
    var prev = kind === 'foe' ? (B.tac.foes[idx] || null) : (kind === 'hero' ? B.tac.hero : (B.tac.allies[idx] || null));
    var px = prev ? prev.x : null, py = prev ? prev.y : null;
    function step() {
      if (i >= path.length) {
        el.classList.remove('walking');
        if (window.V59F && V59F.endWalk) { try { V59F.endWalk(sc, B, kind, idx); } catch (e0) { } }
        if (cb) cb(); return;
      }
      var c = path[i++];
      if (px != null) {
        var dx = c.x - px;
        if (dx !== 0) {
          var flip = (kind === 'foe') ? (dx > 0) : (dx < 0);
          el.classList.toggle('v59flip', flip);
          if (kind === 'foe') el.style.setProperty('--stepdx', dx > 0 ? '1' : '-1');
        }
      }
      px = c.x; py = c.y;
      if (window.sfx) { try { sfx('걸음'); } catch (e) { } }
      setElPos(el, pt(c.x + 0.5, c.y + 0.5, fw, fh), fw, fh, kind === 'foe', kind === 'foe' ? artScale((B.foes[idx] || {}).art) : 1);
      if (kind === 'foe') placeName(sc, idx, pt(c.x + 0.5, c.y + 0.5, fw, fh), fw, fh);
      if (window.V59F && V59F.followCell) { try { V59F.followCell(c.x, c.y, sc, kind); } catch (e1) { } }
      setTimeout(step, 230);
    }
    step();
  }

  /* ── 화면에 붙이기 ───────────────────────────── */
  /* 적 이름은 사람 그림과 다른 층에 따로 그린다.
     같은 층에 두면 앞에 선 늑대 몸에 이름이 가려진다 (v32). */
  function nameLayer(box) {
    var cam = box.querySelector('.btlcam') || box;
    var L = box.querySelector('.btlnames');
    if (!L) {
      L = document.createElement('div'); L.className = 'btlnames';
      L.setAttribute('aria-hidden', 'true');
      cam.appendChild(L);
    } else if (L.parentNode !== cam) cam.appendChild(L);
    return L;
  }
  function placeName(sc, i, p, fw, fh) {
    var L = sc && sc.querySelector('.btl2 .btlnames'); if (!L) return;
    var el = L.querySelector('[data-fi="' + i + '"]'); if (!el) return;
    el.style.left = (p.x / fw * 100).toFixed(2) + '%';
    el.style.top = (p.y / fh * 100).toFixed(2) + '%';
  }
  function lay(sc) {
    var B = UI.battle; if (!B || !sc) return;
    var box = sc.querySelector('.btl2 .btlfieldin'); if (!box) return;
    if (!B.tac) fresh(B);
    sync(B);
    var root = sc.querySelector('.btl2'); if (root) root.classList.add('tac');
    /* v58: 전술 줄을 전장 크기를 재기 전에 넣는다 — 나중에 넣으면 전장이 줄어
       사람·이름표가 옛 크기로 놓여 몸에서 떠 보인다 */
    try { if (window.V58B && V58B.preRow) V58B.preRow(sc, B); } catch (e58) { }
    var ws = worldDims(box); var fw = ws.w, fh = ws.h;

    /* v59: 카메라 층 — 격자·물건·사람·이름표가 이 안에서 함께 움직인다.
       배경(btlbg)과 안내 띠는 화면에 붙어 있다. */
    var cam = box.querySelector('.btlcam');
    if (!cam) {
      cam = document.createElement('div'); cam.className = 'btlcam';
      var bg0 = box.querySelector('.btlbg');
      if (bg0 && bg0.nextSibling) box.insertBefore(cam, bg0.nextSibling);
      else box.appendChild(cam);
    }
    cam.style.width = fw + 'px'; cam.style.height = fh + 'px';
    var bu0 = box.querySelector('.bunits'); if (bu0 && bu0.parentNode !== cam) cam.appendChild(bu0);

    /* 격자·물건 층 */
    var old = cam.querySelector('.btlgrid'); if (old) old.parentNode.removeChild(old);
    var oldP = cam.querySelector('.btlprops'); if (oldP) oldP.parentNode.removeChild(oldP);
    var cv = document.createElement('canvas');
    cv.className = 'btlgrid'; cv.setAttribute('aria-hidden', 'true');
    var pv = document.createElement('div');
    pv.className = 'btlprops'; pv.setAttribute('aria-hidden', 'true');
    pv.innerHTML = propsHtml(B, fw, fh);
    cam.insertBefore(cv, cam.firstChild); cam.insertBefore(pv, cv.nextSibling);

    /* 사람·짐승 자리 */
    var hst = { dx: 0, dy: 0 };
    var hp = pt(B.tac.hero.x + 0.5, B.tac.hero.y + 0.5, fw, fh, hst);
    var heroes = sc.querySelectorAll('.btl2 .bunits .unit.me');
    var NL = nameLayer(box);
    if (heroes[0]) setElPos(heroes[0], hp, fw, fh, false);
    var foesEl = sc.querySelectorAll('.btl2 .bunits .unit.foe');
    var alliesEl = sc.querySelectorAll('.btl2 .bunits .unit.ally:not(.me)');
    (B.foes || []).forEach(function (f, i) {
      var c = B.tac.foes[i]; if (!c || !foesEl[i]) return;
      var p = pt(c.x + 0.5, c.y + 0.5, fw, fh, stance(i));
      setElPos(foesEl[i], p, fw, fh, true, artScale(f.art));
      /* 여럿일 때도 이름이 보이게 한다 (v32: 이름은 따로 층에 두어 가려지지 않게) */
      var pl = NL.querySelector('[data-fi="' + i + '"]');
      if (!B.done) {
        if (!pl) { pl = document.createElement('div'); pl.setAttribute('data-fi', i); NL.appendChild(pl); }
        pl.className = 'unm tfoenm' + (B.target === i ? ' on' : '');
        /* v33: 이름·차례·단계를 갈라 읽히게 (들늑대 ① · 2단계) */
        pl.innerHTML = (window.V33 && V33.plateHtml) ? V33.plateHtml(f)
          : '<span class="nmn">' + esc(f.shortName || f.name) + '</span><em>' + f.lv + '</em>';
        pl.style.display = '';
        pl.style.left = (p.x / fw * 100).toFixed(2) + '%';
        pl.style.top = (p.y / fh * 100).toFixed(2) + '%';
      } else if (pl) pl.style.display = 'none';
      var old2 = foesEl[i].querySelector('.unm'); if (old2 && old2.parentNode === foesEl[i]) old2.parentNode.removeChild(old2);
      foesEl[i].classList.toggle('v31quiet', !B.done && f.hp >= f.maxHp * 0.999 && B.target !== i);
      var mark = foesEl[i].querySelector('.tacmark'); if (mark) mark.parentNode.removeChild(mark);
      var fl = flankOf(B, i);
      if (!B.done && f.hp > 0 && (fl.back || fl.side)) {
        var mk = document.createElement('i');
        mk.className = 'tacmark ' + (fl.back ? 'back' : 'side');
        mk.textContent = fl.back ? '등 뒤' : '옆';
        foesEl[i].appendChild(mk);
      }
    });
    /* 적 수가 줄면 남은 이름표는 걷어 둔다 */
    Array.prototype.forEach.call(NL.children, function (el) {
      var k = +el.getAttribute('data-fi');
      var gone = B.done || !(B.foes || [])[k] || (B.foes[k] && B.foes[k].hp <= 0);
      if (gone) el.style.display = 'none';
    });
    (B.allies || []).forEach(function (a, i) {
      var c = B.tac.allies[i]; if (!c || !alliesEl[i]) return;
      setElPos(alliesEl[i], pt(c.x + 0.5, c.y + 0.5, fw, fh, stance(i + 1)), fw, fh, false);
    });
    /* 발 위치 맞추기 */
    try {
      if (heroes[0]) footFit(heroes[0]);
      (B.foes || []).forEach(function (f, i) { footFit(foesEl[i]); });
      (B.allies || []).forEach(function (a, i) { footFit(alliesEl[i]); });
    } catch (e) { }

    /* 위쪽 띠: 마력·기백을 여기로 옮겨 아래를 비운다 */
    var top = sc.querySelector('.btl2 .btltop');
    if (top && !B.done && !top.querySelector('.tacres')) {
      var mp = Math.round(G.mp), sp = Math.round(100 - (G.fatigue || 0));
      var pips = ''; for (var i = 0; i < 5; i++) pips += '<i class="' + (i < Math.round(sp / 20) ? 'on' : '') + '"></i>';
      var res = document.createElement('span'); res.className = 'tacres';
      res.innerHTML = '<span class="pips">' + pips + '</span><b>마력 ' + mp + '</b>';
      top.appendChild(res);
    }

    /* 전장 안내: 지금 얻는 이로움 */
    var st = sc.querySelector('.btl2 .tacstat');
    if (st) st.parentNode.removeChild(st);
    if (!B.done) {
      var chips = [];
      var flh = null;
      (B.foes || []).forEach(function (f, i) {
        var fl = flankOf(B, i); if (!fl.back && !fl.side && !fl.pincer) return;
        if (!flh) flh = fl;
      });
      if (flh && flh.back) chips.push('<i class="on back">등 뒤를 잡았다</i>');
      else if (flh && flh.side) chips.push('<i class="on side">옆을 잡았다</i>');
      if (flh && flh.pincer) chips.push('<i class="on pincer">협공</i>');
      if (shieldWall(B)) chips.push('<i class="on wall">방패 벽</i>');
      if (coverAt(B, B.tac.hero)) chips.push('<i class="on cover">몸을 가림</i>');
      if (nearFire(B, B.tac.hero)) chips.push('<i class="on burn">불 곁</i>');
      var sv = document.createElement('div');
      sv.className = 'tacstat';
      sv.innerHTML = chips.join('') || '<i class="hint">' + (B.deployed ? '빛나는 칸을 눌러 걸어간다' : '빛나는 칸에 자리를 잡는다') + '</i>';
      box.appendChild(sv);
    }

    if (!B.tac.hinted && !B.done && !window.V59F) {
      B.tac.hinted = 1;
      setTimeout(function () { try { toast('빛나는 칸을 눌러 자리를 잡는다 · 적의 등 뒤에서 치면 크게 들어간다'); } catch (e) { } }, 260);
    }
    /* 배치 안내 문구를 자리 잡기로 바꾼다 */
    var dh = sc.querySelector('.btl2 .dhint');
    if (dh) dh.innerHTML = '빛나는 칸을 눌러 자리를 잡는다 · 첫 행동을 하면 배치가 끝난다';

    /* 일지 옆에 자리 잡기 단추 */
    var hl = sc.querySelector('.btl2 .hline');
    if (hl && !B.done && !hl.querySelector('.tacbtn')) {
      var b = document.createElement('button');
      b.className = 'hlog tacbtn';
      b.textContent = '등 뒤로';
      b.onclick = function () { ACT.tacFlank(); };
      hl.appendChild(b);
    }
    paint(B, sc);
    /* v32: 이름표·막대 겹침 회피와 사거리·사기 겹그림 (btl32.js) */
    if (window.TAC && TAC.afterLayout) { try { TAC.afterLayout(sc, B); } catch (e) { } }
    /* v59: 카메라 위치 잡기 · 손가락 끌기 · 전장 위 정보 띠 */
    if (window.V59F && V59F.onLayout) { try { V59F.onLayout(sc, B, ws); } catch (e59) { } }
  }

  /* ── 명령: 칸으로 걸어간다 ───────────────────── */
  function canMove(B) {
    if (!B || B.done || busy()) { if (busy()) toast('아직 상대가 움직이는 중이다'); return false; }
    if (B.waiting) { toast('동료의 차례다 · 동료를 누르거나 한 수 쉬어라'); return false; }
    return true;
  }
  function busy() {
    var B = UI.battle;
    return !!(B && (B._pendingEnemy || B._pendingFoe || B._guestBusy || B._tacWalk));
  }
  function afterMove(B, sc, c) {
    /* 옮긴 자리에서 무엇이 달라졌는지 알려 준다 */
    try {
      var tf = B.tac.foes[B.target || 0];
      if (tf) {
        var nf = tf.x >= c.x ? 1 : -1;
        if (B.tac.hero.face !== nf && window.V59F && V59F.faceUnit) V59F.faceUnit(sc, 'hero', 0, nf);
        B.tac.hero.face = nf;
      }
    } catch (ef) { }
    var fr = nearFire(B, c), cv = coverAt(B, c);
    if (fr) {
      var d = 2 + Math.round((hpMax() || 60) * 0.01);
      G.hp = Math.max(1, G.hp - d);
      pushLog('모닥불 곁이라 불티가 튄다 · ' + d + ' 피해', 'sys');
    }
    if (cv) pushLog('몸을 가릴 만한 것 곁에 섰다 · 덜 다친다', 'sys');
    if (B.foes) B.foes.forEach(function (f, i) {
      var fl = flankOf(B, i);
      if (fl.back && f.hp > 0) pushLog('『' + f.name + '』의 등 뒤에 붙었다 · 크게 들어간다', 'me');
    });
    render();
  }
  function doWalk(B, path, sc, cb) {
    if (!path || !path.length) { if (cb) cb(); return; }
    var tac = B.tac;
    B._tacWalk = 1;
    var last = path[path.length - 1];
    walk(sc, B, 'hero', 0, path, function () {
      tac.hero.x = last.x; tac.hero.y = last.y;
      B._tacWalk = 0;
      try { render(); } catch (e) { }
      if (cb) cb();
    });
  }
  window.ACT = window.ACT || {};
  ACT.tacMove = function (gx, gy) {
    var B = UI.battle; if (!B || !B.tac) return;
    if (!canMove(B)) return;
    var sc = document.getElementById('screen');
    var hero = B.tac.hero;
    if (gx === hero.x && gy === hero.y) { toast('이미 그 자리에 서 있다'); return; }
    if (!passable(B, gx, gy)) {
      var T = terAt(B, gx, gy);
      toast(T.block ? T.n + '이라 걸어 들어갈 수 없다' : '다른 사람이 서 있다');
      return;
    }
    if (!B.deployed) {
      var DW2 = (window.V61D && V61D.DEPLOY_W) || 10;
      if (gx > DW2 - 1) { toast('처음에는 왼쪽 ' + DW2 + '줄 안에 선다'); return; }
      var p0 = pathOf(bfs(B, hero.x, hero.y, 9), gx, gy);
      if (!p0) return;
      /* v61: 배치 자리를 잡고 걸어간 뒤에는 곧바로 전투 이동으로 넘어간다
         (예전에는 공격을 하기 전까지 왼쪽 다섯 열에 갇혀 있었다) */
      B.deployed = 1;
      doWalk(B, p0, sc, function () { afterMove(B, sc, B.tac.hero); });
      return;
    }
    if (B.tac.mv >= 1) { toast('이번 수에는 이미 걸었다 · 다음 수에 또 걸을 수 있다'); return; }
    var path = pathOf(bfs(B, hero.x, hero.y, heroRange(B)), gx, gy);
    if (!path) { toast('그 칸까지는 한 수에 닿지 않는다'); return; }
    /* v59: 근접한 적 곁을 빠져나가면 한 번 맞는다 */
    if (window.V59F && V59F.zocGuardMove && !V59F.zocGuardMove(B, path, 'hero', 0)) return;
    B.tac.mv = 1;
    doWalk(B, path, sc, function () { afterMove(B, sc, B.tac.hero); });
  };
  /* 고른 적의 등 뒤로 돌아간다 */
  ACT.tacFlank = function () {
    var B = UI.battle; if (!B || !B.tac) return;
    if (!canMove(B)) return;
    if (B.tac.mv >= 1) { toast('이번 수에는 이미 걸었다'); return; }
    var fi = B.target || 0, fo = B.tac.foes[fi];
    if (!fo) { toast('노릴 적이 없다'); return; }
    var behind = { x: fo.x - (fo.face || -1), y: fo.y };
    var spots = [behind, { x: fo.x, y: fo.y + 1 }, { x: fo.x, y: fo.y - 1 }];
    var sc = document.getElementById('screen');
    for (var i = 0; i < spots.length; i++) {
      var s = spots[i];
      if (!passable(B, s.x, s.y)) continue;
      var path = pathOf(bfs(B, B.tac.hero.x, B.tac.hero.y, heroRange(B)), s.x, s.y);
      if (!path) continue;
      if (window.V59F && V59F.zocGuardMove && !V59F.zocGuardMove(B, path, 'hero', 0)) return;
      B.tac.mv = 1;
      doWalk(B, path, sc, function () { afterMove(B, sc, B.tac.hero); });
      return;
    }
    toast('돌아갈 자리가 없다');
  };

  /* ── 타격에 자리 이로움을 얹는다 ─────────────── */
  function foeIdx() {
    var B = UI.battle; if (!B || !B.foes) return -1;
    var f = window.foeNow ? foeNow() : B.foe;
    return B.foes.indexOf(f);
  }
  if (window.playerDmg) {
    var _pd = window.playerDmg;
    window.playerDmg = function () {
      var r = _pd.apply(null, arguments);
      try {
        var B = UI.battle;
        if (B && B.tac && B.foes) {
          var fi = foeIdx(), fl = flankOf(B, fi), m = 1;
          if (fl.back) m *= 1.35; else if (fl.side) m *= 1.14;
          if (fl.pincer) m *= 1.12;
          var fo = B.tac.foes[fi];
          if (fo && coverAt(B, fo)) m *= .9;
          if (fo && nearFire(B, fo)) m *= 1.08;
          if (m !== 1) r.d = Math.max(1, Math.round(r.d * m));
          r.tacFlank = fl.back ? 'back' : fl.side ? 'side' : (fl.pincer ? 'pincer' : '');
        }
      } catch (e) { }
      return r;
    };
    window.playerDmg.__tac = 1;
  }
  if (window.pDef) {
    var _pdef = window.pDef;
    window.pDef = function () {
      var d = _pdef.apply(null, arguments);
      try {
        var B = UI.battle;
        if (B && B.tac) {
          if (shieldWall(B)) d += 2;
          if (coverAt(B, B.tac.hero)) d += 2;
        }
      } catch (e) { }
      return d;
    };
    window.pDef.__tac = 1;
  }

  /* 공격을 누르면 닿는 자리까지 걸어가서 친다 */
  var _bAttack = ACT.bAttack;
  if (_bAttack) {
    ACT.bAttack = function () {
      var B = UI.battle;
      if (!B || !B.tac || B.done) return _bAttack.apply(this, arguments);
      if (busy() || B.waiting) return _bAttack.apply(this, arguments);
      var fi = foeIdx(), fo = B.tac.foes[fi];
      var f = (B.foes || [])[fi];
      if (!fo || !f || f.hp <= 0) return _bAttack.apply(this, arguments);
      if (adjacent(B.tac.hero, fo)) {
        var fl = flankOf(B, fi);
        if (fl.back) pushLog('『' + f.name + '』의 등 뒤를 잡았다!', 'me');
        else if (fl.side) pushLog('『' + f.name + '』의 옆을 잡았다', 'me');
        if (fl.pincer) pushLog('아군과 함께 둘러쌌다 · 협공', 'me');
        return _bAttack.apply(this, arguments);
      }
      if (B.tac.mv >= 1) { toast('이미 걸었다 · 적 옆까지 걸어가야 칠 수 있다'); return; }
      var spots = []; /* 적의 등 뒤 → 옆 순서로 자리를 찾는다 */
      var back = { x: fo.x - (fo.face || -1), y: fo.y };
      spots.push(back, { x: fo.x, y: fo.y + 1 }, { x: fo.x, y: fo.y - 1 }, { x: fo.x + (fo.face || -1), y: fo.y });
      var res = bfs(B, B.tac.hero.x, B.tac.hero.y, heroRange(B));
      var sc = document.getElementById('screen');
      for (var i = 0; i < spots.length; i++) {
        var s = spots[i];
        if (s.x < 0 || s.y < 0 || s.x >= W || s.y >= H) continue;
        if (!passable(B, s.x, s.y)) continue;
        var path = pathOf(res, s.x, s.y);
        if (!path) continue;
        if (window.V59F && V59F.zocGuardMove && !V59F.zocGuardMove(B, path, 'hero', 0)) return;
        B.tac.mv = 1; B.deployed = 1;
        doWalk(B, path, sc, function () {
          var fl2 = flankOf(B, foeIdx());
          if (fl2.back) pushLog('『' + f.name + '』의 등 뒤로 돌아가 베었다!', 'me');
          else if (fl2.pincer) pushLog('아군과 함께 둘러쌌다 · 협공', 'me');
          _bAttack.apply(this, arguments);
        });
        return;
      }
      toast('적 옆까지 한 수에 닿지 않는다 · 먼저 가까이 걸어가라');
    };
  }

  /* 동료도 적 옆으로 걸어가서 친다 */
  var _allyAct = ACT.allyAct;
  if (_allyAct) {
    ACT.allyAct = function (i) {
      var B = UI.battle;
      if (!B || !B.tac || B.done) return _allyAct.apply(this, arguments);
      var a = B.tac.allies[i], f = (B.foes || [])[B.target || 0], fo = B.tac.foes[B.target || 0];
      if (!a || !fo || !f || f.hp <= 0) return _allyAct.apply(this, arguments);
      if (adjacent(a, fo)) { var fl = flankOf(B, B.target || 0); if (fl.pincer) pushLog('아군이 반대쪽에서 붙었다 · 협공', 'me'); return _allyAct.apply(this, arguments); }
      var sc = document.getElementById('screen');
      var spots = [{ x: fo.x - (fo.face || -1), y: fo.y }, { x: fo.x, y: fo.y + 1 }, { x: fo.x, y: fo.y - 1 }, { x: fo.x + 1, y: fo.y }, { x: fo.x - 1, y: fo.y }];
      /* v59: 동료의 발놀림 — 한 수에 한 칸 더 걸어 적 옆에 붙는다 */
      var stepAl = 4 + ((window.V59 && V59.allyStep && B.allies && B.allies[i]) ? V59.allyStep(B.allies[i]) : 0);
      var res = bfs(B, a.x, a.y, stepAl);
      for (var k = 0; k < spots.length; k++) {
        var s = spots[k];
        if (s.x < 0 || s.y < 0 || s.x >= W || s.y >= H) continue;
        if (s.x === B.tac.hero.x && s.y === B.tac.hero.y) continue;
        if (!passable(B, s.x, s.y)) continue;
        var path = pathOf(res, s.x, s.y);
        if (!path) continue;
        if (window.V59F && V59F.zocGuardMove && !V59F.zocGuardMove(B, path, 'ally', i)) return;
        walk(sc, B, 'ally', i, path, function () {
          a.x = s.x; a.y = s.y;
          if (fo) a.face = (fo.x >= a.x) ? 1 : -1;
          if (window.V59F && V59F.faceUnit) { try { V59F.faceUnit(sc, 'ally', i, a.face); } catch (eaf) { } }
          try { render(); } catch (e) { }
          _allyAct.apply(this, arguments);
        });
        return;
      }
      return _allyAct.apply(this, arguments);
    };
  }

  /* ── 적이 걸어와 친다 ─────────────────────────── */
  function foeRange(f) {
    var mv = (f.moves || [])[0] || {};
    var n = String(mv.n || '');
    if (/활|화살|쏜다|던진다|노래|주문|불길|숨결/.test(n)) return 3;
    return 1;
  }
  /* v59: 22×14 넓은 전장 — 한 수에 네다섯 칸을 성큼성큼 걷는다 */
  function foeStep(f) { return (f.agi || 6) >= 14 ? 5 : 4; }
  function heroSpearWallNow(B) {
    try { var it = (window.ITEMS || {})[G.equip.weapon]; return !!(it && it.cat === '창'); } catch (e) { return false; }
  }
  function inReach(B, f) {
    var i = (B.foes || []).indexOf(f), fo = B.tac.foes[i];
    if (!fo) return 0;
    return dist2(fo, B.tac.hero) <= foeRange(f);
  }
  /* 적 차례가 시작될 때 걸어오게 한다. battle.js 의 enemyTurn 이
     TAC.enter 를 먼저 부르고, 걸을 것이 있으면 애니메이션이 끝난 뒤
     enemyTurn 을 다시 부른다. */
  /* v65: 장애물을 돌아가는 '실제 거리' — 지형(바위·나무·물)만 보고 너비우선으로 잰다.
     유닛은 세지 않는다(이번 차례에 비켜설 수 있으므로). 적이 멀리 있거나
     장애물 뒤에 있을 때 이 거리가 줄어드는 칸으로 꾸준히 다가가는 데 쓴다. */
  function terrainField(B) {
    var fd = {}, q = [[B.tac.hero.x, B.tac.hero.y]];
    fd[key(B.tac.hero.x, B.tac.hero.y)] = 0;
    function open(x, y) {
      if (x < 0 || y < 0 || x >= W || y >= H) return false;
      return !terAt(B, x, y).block;
    }
    while (q.length) {
      var c = q.shift(), d0 = fd[key(c[0], c[1])];
      [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (dd) {
        var nx = c[0] + dd[0], ny = c[1] + dd[1];
        if (!open(nx, ny)) return;
        if (dd[0] && dd[1] && (!open(c[0] + dd[0], c[1]) || !open(c[0], c[1] + dd[1]))) return;
        var k = key(nx, ny); if (fd[k] !== undefined) return;
        fd[k] = d0 + 1; q.push([nx, ny]);
      });
    }
    return fd;
  }
  window.TAC = window.TAC || {};
  window.TAC.terrainField = function () {
    var B = UI.battle; return (B && B.tac) ? terrainField(B) : null;
  };
  /* v65 검사용: 이번 수에 적들이 짠 걸음(장애물 우회 포함)을 들여다본다 */
  window.TAC.enemyPlansList = function () {
    var B = UI.battle; if (!B || !B.tac || B.done) return [];
    try { return enemyPlans(B).map(function (p) { return { i: p.i, steps: (p.path || []).length, flee: !!p.flee, to: (p.path && p.path.length) ? p.path[p.path.length - 1] : null }; }); } catch (e) { return []; }
  };
  function enemyPlans(B) {
    var out = [], taken = {};
    var field = null;
    function fdist() { if (!field) field = terrainField(B); return field; }
    (B.foes || []).forEach(function (f, i) {
      var fo = B.tac.foes[i]; if (!fo) return;
      /* v57: 쓰러진 적이 누워 있는 칸도 찬 칸으로 센다 — 예전에는 그 칸이 비어
         보여 다른 적이 그 자리로 걸어 들어가 두 마리가 겹쳤다. */
      taken[key(fo.x, fo.y)] = 1;
    });
    (B.foes || []).forEach(function (f, i) {
      if (f.hp <= 0) return;
      var fo = B.tac.foes[i]; if (!fo) return;
      /* v32: 사기가 꺾인 적은 싸우지 않고 전장 끝으로 등을 돌린다 */
      if (f.panic) {
        var fr = bfs(B, fo.x, fo.y, foeStep(f) + 1);
        var bestC = null, bestD = dist2(fo, B.tac.hero);
        Object.keys(fr.dist).forEach(function (k) {
          var pp = k.split(','), px = +pp[0], py = +pp[1];
          var dd = Math.abs(px - B.tac.hero.x) + Math.abs(py - B.tac.hero.y);
          if (px >= W - 1 && dd > bestD) { bestC = { x: px, y: py }; bestD = 999; return; }
          if (dd > bestD) { bestD = dd; bestC = { x: px, y: py }; }
        });
        if (bestC && !taken[key(bestC.x, bestC.y)]) {
          taken[key(bestC.x, bestC.y)] = 1;
          var pf = pathOf(fr, bestC.x, bestC.y);
          if (pf && pf.length) out.push({ i: i, fo: fo, path: pf, flee: 1 });
        }
        return;
      }
      var rng = foeRange(f), d = dist2(fo, B.tac.hero);
      /* v70: 근접(1칸)은 대각선으로 붙어도 이미 닿은 것으로 본다 */
      var touchD = Math.max(Math.abs(fo.x - B.tac.hero.x), Math.abs(fo.y - B.tac.hero.y));
      if (rng <= 1 && touchD <= 1) return;          /* 이미 붙어 있으면 그 자리에서 친다 */
      if (d <= rng && rng <= 1) return;
      var res = bfs(B, fo.x, fo.y, foeStep(f));
      /* v42: 적도 안다 — 옆·등 뒤로 돌고, 엄폐물에 몸을 붙이고,
         쏘는 자리는 거리를 벌린다. 갈 수 있는 칸마다 점수를 매긴다.
         지금 자리 점수보다 뚜렷이 나은 곳이 없으면 그대로 선다. */
      var curScore = foeCellScore(B, f, fo.x, fo.y, d, rng);
      var cand = [];
      Object.keys(res.dist).forEach(function (k) {
        var p = k.split(','), x = +p[0], y = +p[1];
        var dd = Math.abs(x - B.tac.hero.x) + Math.abs(y - B.tac.hero.y);
        if (dd === 0) return;
        var sc2 = foeCellScore(B, f, x, y, dd, rng);
        cand.push({ k: k, x: x, y: y, dd: dd, d: res.dist[k], sc: sc2 });
      });
      cand.sort(function (a, b2) {
        if (a.sc !== b2.sc) return b2.sc - a.sc;   /* 점수가 높은 자리 first */
        return a.d - b2.d || a.dd - b2.dd;
      });
      if (cand.length && cand[0].sc > curScore + 6) {
        var pickC = null;
        for (var c = 0; c < cand.length; c++) { if (!taken[cand[c].k]) { pickC = cand[c]; break; } }
        if (pickC) {
          taken[pickC.k] = 1;
          var path = pathOf(res, pickC.x, pickC.y);
          if (path && path.length) { out.push({ i: i, fo: fo, path: path }); return; }
        }
      }
      /* v65: 점수 싸움에서 나아지는 자리가 없으면(적이 멀리 있거나 바위·물 뒤에
         있어 한 수 걸음으로는 점수가 안 오르면) 그냥 서 있던 것을 고친다.
         — 결국은 교전해야 한다. 장애물을 돌아가는 실제 거리(terrainField)가
         줄어드는 칸으로 꾸준히 다가간다. 창(창벽) 앞 정면에서 거리를 재는
         것(d===2)은 그대로 둔다. */
      var nearOk = (rng <= 1) ? (d >= 3) : (d > rng);
      if (!nearOk) return;
      var fd = fdist();
      var curFd = fd[key(fo.x, fo.y)];
      if (curFd == null) return;
      var bestC = null, bestFd = curFd, bestSc = -1e9, bestD = 999;
      Object.keys(res.dist).forEach(function (k) {
        if (k === key(fo.x, fo.y) || taken[k]) return;
        var ff = fd[k]; if (ff == null || ff >= curFd) return;   /* 엄격히 더 가까운 칸만 */
        var pp = k.split(','), x = +pp[0], y = +pp[1];
        var dd2 = Math.abs(x - B.tac.hero.x) + Math.abs(y - B.tac.hero.y);
        if (dd2 === 0) return;
        var sc3 = foeCellScore(B, f, x, y, dd2, rng);
        if (ff < bestFd || (ff === bestFd && (sc3 > bestSc || (sc3 === bestSc && res.dist[k] < bestD)))) {
          bestFd = ff; bestSc = sc3; bestD = res.dist[k]; bestC = { x: x, y: y, k: k };
        }
      });
      if (bestC) {
        taken[bestC.k] = 1;
        var path2 = pathOf(res, bestC.x, bestC.y);
        if (path2 && path2.length) out.push({ i: i, fo: fo, path: path2 });
      }
    });
    return out;
  }
  /* v42: 적 한 마리가 칸 (x,y)에 서면 얼마나 좋은 자리인가
     · 칼 적: 내 옆 · 특히 등 뒤(내가 등을 보이는 쪽)를 노린다
     · 쏘는 적: 사거리 안에서도 거리를 벌리고, 바위·나무에 몸을 붙인다
     · 모두: 모닥불 곁을 피하고, 흩어져 선다 */
  function foeCellScore(B, f, x, y, dd, rng) {
    var h = B.tac.hero, s = 0;
    var shooter = rng > 1;
    if (shooter) {
      if (dd >= 2 && dd <= rng) s += 140 + (rng - dd) * 4;     /* 사거리 안 · 될수록 멀리 */
      else if (dd === 1) s += 10;                              /* 붙으면 몸으로라도 */
      else s += Math.max(0, 72 - (dd - rng) * 18);             /* 닿는 가장 가까운 곳 */
      /* v59: 앞에 칼·방패 동료가 서 있으면 그 뒤에 숨어 쏜다 */
      var screen = 0;
      (B.foes || []).forEach(function (o, j) {
        var oo = B.tac.foes[j]; if (!o || o.hp <= 0 || o === f || !oo) return;
        if (foeRange(o) > 1) return;
        if ((oo.x > h.x && oo.x <= x && x - h.x >= 3) || Math.abs(oo.x - x) <= 1) screen = 1;
      });
      if (screen) s += 16;
      if (y < h.y) s += 8;                                      /* 높은 쪽 자리 */
      /* 사이에 바위·나무가 끼면 조준이 어긋난다(내가 쏠 때) → 피한다 */
      try {
        var blk = 0, x0 = x, y0 = y, hx = h.x, hy = h.y;
        var dxs = Math.abs(hx - x0), dys = Math.abs(hy - y0), sx = x0 < hx ? 1 : -1, sy = y0 < hy ? 1 : -1, err = dxs - dys, guard = 0;
        while ((x0 !== hx || y0 !== hy) && guard++ < 20) {
          var e2 = 2 * err;
          if (e2 > -dys) { err -= dys; x0 += sx; }
          if (e2 < dxs) { err += dxs; y0 += sy; }
          if (x0 === hx && y0 === hy) break;
          var tt = terAt(B, x0, y0);
          if (tt && tt.block && tt.cover) blk++;
        }
        s -= blk * 26;
      } catch (e) { }
    } else {
      var spear = heroSpearWallNow(B);
      if (dd === 1) {
        s += 100;
        /* 내 등 뒤(내가 보지 않는 쪽)가 제일 좋고, 옆이 그다음 */
        var dxr = x - h.x;
        var front = dxr !== 0 && dxr * (h.face || 1) > 0;
        if (dxr !== 0 && dxr * (h.face || 1) < 0) s += 55;       /* 등 뒤 */
        else if (dxr === 0) s += 24;                             /* 옆 */
        else s += 4;                                             /* 정면 */
        /* v59: 창벽 앞 정면은 찔린다 — 방패 든 적이 아니면 주저하고, 옆·뒤를 노린다 */
        if (spear && front) s -= 42;
        /* 이미 동료(다른 적)가 붙어 있으면 협공 자리 */
        var pincer = 0;
        (B.foes || []).forEach(function (o, j) {
          var oo = B.tac.foes[j];
          if (!o || o.hp <= 0 || !oo || (oo.x === x && oo.y === y)) return;
          if (dist2(oo, h) === 1) pincer = 1;
        });
        if (pincer) s += 18;
      } else if (spear && dd === 2) {
        s += 76;                                                 /* 창끝 밖에서 거리를 잰다 */
      } else {
        s += Math.max(0, 42 - dd * 7);                           /* 붙으러 간다 */
      }
    }
    /* 엄폐물: 바위·나무 곁이면 덜 맞는다 (칼 적이 살짝, 쏘는 적은 크게) */
    if (coverAt(B, { x: x, y: y })) s += shooter ? 14 : 10;
    /* 모닥불 곁은 불티에 덮인다 */
    if (nearFire(B, { x: x, y: y })) s -= 22;
    /* 흩어져 선다: 다른 적의 자리에 딱 붙지 않는다 */
    (B.foes || []).forEach(function (o, j) {
      var oo = B.tac.foes[j];
      if (!o || o.hp <= 0 || !oo) return;
      if (dist2(oo, { x: x, y: y }) === 1) s -= 8;
    });
    return s;
  }
  function markFar(B) {
    (B.foes || []).forEach(function (f) {
      if (f.hp > 0 && !inReach(B, f)) f._noReach = 1; else f._noReach = 0;
    });
  }
  window.TAC = window.TAC || {};
  window.TAC.enter = function (next) {
    var B = UI.battle;
    if (!B || !B.tac || B.done) return false;
    if (B._tacAnim) return true;
    (B.foes || []).forEach(function (f) { f._noReach = 0; });
    if (B._tacMoved) { markFar(B); return false; }
    var plans = enemyPlans(B);
    if (!plans.length) { markFar(B); return false; }
    B._tacMoved = 1;
    var sc = document.getElementById('screen');
    B._tacAnim = 1; B._pendingFoe = 1;
    try { render(); } catch (e) { }
    var left = plans.length;
    function finishOne() {
      if (--left === 0) {
        B._tacAnim = 0; B._pendingFoe = 0;
        markFar(B);
        try { render(); } catch (e) { }
        setTimeout(function () { try { if (next) next(); } catch (e) { } }, 260);
      }
    }
    plans.forEach(function (pl, n) {
      setTimeout(function () {
        /* v59: 붙어 있던 적이 내 곁을 빠져나가면 한 번 베인다 */
        var dead = 0;
        try {
          if (window.V59F && V59F.foeOpportunity && !V59F.foeOpportunity(B, pl.fo, pl.i, pl.path)) dead = 1;
        } catch (ez) { }
        if (dead) {
          var ff0 = B.foes[pl.i]; if (ff0) { ff0.hp = 0; ff0.down = 1; }
          finishOne(); return;
        }
        walk(sc, B, 'foe', pl.i, pl.path, function () {
          var last = pl.path[pl.path.length - 1];
          if (!last) { finishOne(); return; }
          pl.fo.x = last.x; pl.fo.y = last.y;
          pl.fo.face = (B.tac.hero.x >= pl.fo.x) ? 1 : -1;
          if (window.V59F && V59F.faceUnit) { try { V59F.faceUnit(sc, 'foe', pl.i, pl.fo.face); } catch (ef) { } }
          if (pl.flee) {
            var ff = B.foes[pl.i];
            if (last.x >= W - 1) {
              if (ff) { ff.hp = 0; ff.down = 1; ff.escaped = 1; }
              pushLog('『' + (ff ? ff.name : '적') + '』' + (window.jp ? jp(ff ? ff.name : '적', '이') : '이(가)') + ' 겁에 질려 전장 밖으로 달아났다', 'sys');
            } else if (ff) {
              pushLog('『' + ff.name + '』' + (window.jp ? jp(ff.name, '이') : '이(가)') + ' 등을 보이며 달아난다', 'sys');
            }
          }
          finishOne();
        });
      }, n * 120);
    });
    return true;
  };
  /* 수가 바뀌면 다시 걸을 수 있다 */
  var _endRound = window.endRound;
  if (_endRound) {
    window.endRound = function () {
      try {
        var B = UI.battle;
        if (B && B.tac) {
          (B.foes || []).forEach(function (f) { f._noReach = 0; });
          B._tacMoved = 0;
          B.tac.mv = 0;
          (B.foes || []).forEach(function (f, i) {
            var fo = B.tac.foes[i]; if (!fo) return;
            if (f.hp <= 0) return;
            var dx = B.tac.hero.x - fo.x;
            if (dx !== 0) fo.face = dx > 0 ? 1 : -1;
          });
        }
      } catch (e) { }
      var r = _endRound.apply(null, arguments);
      return r;
    };
  }


  /* 지원 아군도 적 곁으로 걸어가서 싸운다 */
  var _turnEnd = window.turnEnd;
  if (_turnEnd) {
    window.turnEnd = function () {
      var B = UI.battle;
      if (!B || !B.tac || B.done || B._tacGuestMove) return _turnEnd.apply(this, arguments);
      var gs = [];
      (B.allies || []).forEach(function (a, i) { if (a.kind === 'guest' && a.hp > 0 && !a.acted) gs.push(i); });
      if (!gs.length) return _turnEnd.apply(this, arguments);
      var sc = document.getElementById('screen');
      var moves = [];
      gs.forEach(function (i) {
        var a = B.tac.allies[i]; if (!a) return;
        var near = 0;
        (B.foes || []).forEach(function (f, j) { var fo = B.tac.foes[j]; if (fo && f.hp > 0 && adjacent(a, fo)) near = 1; });
        if (near) return;
        var tgt = null, td = 99;
        (B.foes || []).forEach(function (f, j) {
          var fo = B.tac.foes[j]; if (!fo || f.hp <= 0) return;
          var d = dist2(a, fo); if (d < td) { td = d; tgt = fo; }
        });
        if (!tgt) return;
        var spots = [[tgt.x - 1, tgt.y], [tgt.x + 1, tgt.y], [tgt.x, tgt.y - 1], [tgt.x, tgt.y + 1]];
        var res = bfs(B, a.x, a.y, 4);
        for (var k = 0; k < spots.length; k++) {
          var sx = spots[k][0], sy = spots[k][1];
          if (sx < 0 || sy < 0 || sx >= W || sy >= H) continue;
          if (!passable(B, sx, sy)) continue;
          var path = pathOf(res, sx, sy);
          if (!path) continue;
          moves.push({ i: i, path: path }); return;
        }
        /* 닿지 않으면 있는 힘껏 가까이 */
        var bestK = null, bestD = td;
        Object.keys(res.dist).forEach(function (kk) {
          var pp = kk.split(','), px = +pp[0], py = +pp[1];
          var dd = Math.abs(px - tgt.x) + Math.abs(py - tgt.y);
          if (dd < bestD) { bestD = dd; bestK = kk; }
        });
        if (bestK) {
          var bp = bestK.split(',');
          var path2 = pathOf(res, +bp[0], +bp[1]);
          if (path2 && path2.length) moves.push({ i: i, path: path2 });
        }
      });
      if (!moves.length) return _turnEnd.apply(this, arguments);
      B._tacGuestMove = 1;
      var left = moves.length;
      moves.forEach(function (mv, n) {
        setTimeout(function () {
          walk(sc, B, 'ally', mv.i, mv.path, function () {
            var last = mv.path[mv.path.length - 1];
            if (B.tac.allies[mv.i]) { B.tac.allies[mv.i].x = last.x; B.tac.allies[mv.i].y = last.y; }
            if (--left === 0) {
              B._tacGuestMove = 0;
              try { render(); } catch (e) { }
              setTimeout(function () { try { _turnEnd(); } catch (e) { } }, 140);
            }
          });
        }, n * 110);
      });
      return;
    };
  }

  /* ── 전투 화면에 겹쳐 그리기 ─────────────────── */
  var _view = VIEWS.battle;
  VIEWS.battle = function (sc) {
    _view(sc);
    try { lay(sc); } catch (e) { try { console.error(e); } catch (e2) { } }
  };

  /* 격자 칸 누르기: 칸 하나를 정확히 집어낸다 */
  if (!window.__tacClick) {
    window.__tacClick = 1;
    document.addEventListener('click', function (ev) {
      var et = ev.target;
      var cv = et && et.closest ? et.closest('canvas.btlgrid') : null;
      if (!cv && et && et.closest) {
        /* v65: 내 그림·동료 그림(상자)이 덮은 칸을 짚어도 그 칸으로 걸어간다.
           v59까지는 그림 상자가 클릭을 삼켜, 빛나는 칸을 눌러도 아무 일이
           없거나 엉뚱한 칸이 눌렸다(장기전이 멈춘 원인의 하나).
           적 그림은 그대로 적 고르기(표적)로 둔다. */
        var un = et.closest('.btl2 .bunits .unit');
        if (un && (un.classList.contains('ally') || un.classList.contains('me'))) {
          var c0 = document.querySelector('.btl2 canvas.btlgrid');
          if (c0) cv = c0;
        }
      }
      if (!cv) return;
      var B = UI.battle; if (!B || !B.tac) return;
      var r = cv.getBoundingClientRect();
      var mx = ev.clientX - r.left, my = ev.clientY - r.top;
      var best = null;
      for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
        var q = cellQuad(x, y, r.width, r.height);
        if (inQuad(mx, my, q)) {
          var cx = (q[0].x + q[2].x) / 2, cy = (q[0].y + q[2].y) / 2;
          var d = (mx - cx) * (mx - cx) + (my - cy) * (my - cy);
          if (!best || d < best.d) best = { x: x, y: y, d: d };
        }
      }
      if (!best) {
        /* v57: 칸이 15×9로 촘촘해져 폰에서는 점이 칸 밖으로 살짝 비껴가기 쉽다.
           그때는 가장 가까운 칸 하나를 골라 준다(칸 폭의 0.9배 안). */
        var near = null, lim = (r.width / W) * 0.9;
        for (var y2 = 0; y2 < H; y2++) for (var x2 = 0; x2 < W; x2++) {
          var q2 = cellQuad(x2, y2, r.width, r.height);
          var c2x = (q2[0].x + q2[2].x) / 2, c2y = (q2[0].y + q2[2].y) / 2;
          var d2 = Math.hypot(mx - c2x, my - c2y);
          if (d2 < lim && (!near || d2 < near.d)) near = { x: x2, y: y2, d: d2 };
        }
        if (near) best = near;
      }
      if (best) { ev.preventDefault(); ACT.tacMove(best.x, best.y); }
    }, true);
  }
  function inQuad(px, py, q) {
    var s = 0;
    for (var i = 0; i < 4; i++) {
      var a = q[i], b = q[(i + 1) % 4];
      var cr = (b.x - a.x) * (py - a.y) - (b.y - a.y) * (px - a.x);
      if (cr > 0) s++; else if (cr < 0) s--;
    }
    return Math.abs(s) === 4;
  }

  /* 테스트·확인용 (앞서 붙인 enter 를 지우지 않고 얹는다) */
  var TACX = window.TAC = window.TAC || {};
  var TACDEF = {
    W: W, H: H, TER: TER,
    cellQuad: cellQuad, pt: pt,
    reach: function () {
      var B = UI.battle; if (!B || !B.tac) return {};
      var r = bfs(B, B.tac.hero.x, B.tac.hero.y, heroRange(B)), o = {};
      Object.keys(r.dist).forEach(function (k) { o[k] = r.dist[k]; });
      return o;
    },
    flank: function () { return flankOf(UI.battle, UI.battle ? (UI.battle.target || 0) : 0); },
    wall: function () { return shieldWall(UI.battle); },
    cover: function () { var B = UI.battle; return B && B.tac ? coverAt(B, B.tac.hero) : 0; },
    terrain: function () { var B = UI.battle; return B && B.tac ? B.tac.ter : null; },
    ter: function (x, y) { return terAt(UI.battle, x, y); },
    /* v44: 전장 칸 그림만 다시 그린다 (크기가 바뀌었을 때) */
    repaint: function () {
      var B = UI.battle, sc = document.getElementById('screen');
      if (!B || !B.tac || B.done || !sc) return false;
      try { paint(B, sc); return true; } catch (e) { return false; }
    },
    painted: function () {
      var cv = document.querySelector('.btl2 canvas.btlgrid');
      if (!cv) return null;
      var cam = cv.parentNode;
      var box = (cam && cam.closest ? cam.closest('.btl2 .btlfieldin') : null) || cam;
      var bw = box ? (box.__ww || box.clientWidth) : 0, bh = box ? (box.__wh || box.clientHeight) : 0;
      return { fw: cv.__fw || 0, fh: cv.__fh || 0, bw: bw, bh: bh };
    },
    pass: function (x, y) { var B = UI.battle; return B && B.tac ? passable(B, x, y) : false; },
    dist: function (a, b) { return dist2(a, b); },
    heroRange: function () { return heroRange(UI.battle); },
    pos: function () { var B = UI.battle; return B && B.tac ? { hero: B.tac.hero, allies: B.tac.allies, foes: B.tac.foes } : null; },
    enemyPlans: function () { var B = UI.battle; return B && B.tac && !B.done ? enemyPlans(B) : []; },
    move: function (x, y) { ACT.tacMove(x, y); },
    reset: function () { if (UI.battle) UI.battle.tac = null; }
  };
  Object.keys(TACDEF).forEach(function (k) { TACX[k] = TACDEF[k]; });
})();
