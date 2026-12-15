/* ── 들판 이음길 ────────────────────────────────────────────────
   대륙 지도에 놓인 지역들의 실제 좌표를 보고 이웃을 정한다. 들판 네
   가장자리(동·서·남·북)에 이웃 들판으로 걸어 넘어가는 길을 내고,
   그 끝에 푯말을 세운다. 동쪽 끝으로 나가면 이웃 들판의 서쪽 입구로
   들어서고, 그 들판의 서쪽 끝으로 나오면 다시 이 들판의 동쪽 입구로
   돌아온다. 바다가 가로막은 쪽은 배를 부르는 안내로 바꾼다.
   산길은 바위·나무를 비껴 낸 좁은 오솔길로 낸다. */
(function () {
  'use strict';

  var DIRS = ['n', 'e', 's', 'w'];
  var OPP = { n: 's', s: 'n', e: 'w', w: 'e' };
  var WORD = { n: '북', e: '동', s: '남', w: '서' };
  var ARROW = { n: '↖', e: '↗', s: '↘', w: '↙' };
  /* 들판 좌표에서 바깥으로 나가는 방향 (비스듬히 내려다보는 화면) */
  var OUT = { n: [0, 1], e: [1, 0], s: [0, -1], w: [-1, 0] };
  var FW = 62, FH = 62;
  var TRAIL = {
    mount: '바위 산길', peaks: '눈 산길', snow: '눈 산길', forest: '숲길', swamp: '물길',
    desert: '모래길', ruin: '폐허길', ash: '재길', lake: '호숫가길', coast: '해안길',
    steppe: '들길', plains: '들길'
  };
  function terrainOf(id) {
    var b = byId(id);
    return (b && b.terr) || 'plains';
  }
  function trailWord(id) { return TRAIL[terrainOf(id)] || '들길'; }
  function mountain(id) { return /^(mount|peaks|snow)$/.test(terrainOf(id)); }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function byId(id) { return (window.BIGMAP && window.BIGMAP.byId) ? window.BIGMAP.byId[id] : null; }
  function list() { return (window.BIGMAP && window.BIGMAP.list) ? window.BIGMAP.list : []; }

  /* ── 이웃 정하기 ─────────────────────────────── */
  var LINK = null;
  var MAXKM = 300;
  function overLand(a, b) {
    var f = window.BIGMAP && window.BIGMAP.inLand;
    if (!f) return true;
    for (var i = 1; i < 9; i++) {
      var t = i / 9;
      if (!f(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)) return false;
    }
    return true;
  }
  function build() {
    LINK = {};
    var L = list();
    if (!L.length) return;
    /* 1) 지역마다 네 방향에서 가장 가까운 땅을 후보로 잡는다 */
    var cand = {};
    var all = [];
    L.forEach(function (a) {
      var slots = { n: null, e: null, s: null, w: null };
      for (var i = 0; i < L.length; i++) {
        var b = L[i];
        if (b === a || b.id === a.id) continue;
        var dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d > MAXKM) continue;
        var ang = Math.atan2(dy, dx) * 180 / Math.PI;   /* 0 = 동, 90 = 남 */
        var dir = (ang >= -45 && ang < 45) ? 'e' : (ang >= 45 && ang < 135) ? 's' : (ang >= 135 || ang < -135) ? 'w' : 'n';
        var cur = slots[dir];
        if (!cur || d < cur.d) slots[dir] = { to: b.id, d: d };
      }
      cand[a.id] = slots;
      DIRS.forEach(function (dir) { if (slots[dir]) all.push({ a: a.id, dir: dir, b: slots[dir].to, d: slots[dir].d }); });
    });
    /* 2) 짧은 길부터 서로 마주 보게 짝지어 둔다 (동쪽 끝 → 이웃의 서쪽 입구) */
    var used = {};
    L.forEach(function (a) { used[a.id] = { n: 0, e: 0, s: 0, w: 0 }; });
    all.sort(function (p, q) { return p.d - q.d; });
    for (var k = 0; k < all.length; k++) {
      var c = all[k], od = OPP[c.dir];
      if (!used[c.a] || !used[c.b]) continue;
      if (used[c.a][c.dir] || used[c.b][od]) continue;
      used[c.a][c.dir] = { to: c.b, d: c.d };
      used[c.b][od] = { to: c.a, d: c.d };
    }
    /* 3) 빈 방향은 그 쪽에 있는 다른 땅으로 메운다 (서로 마주 볼 수 있는 땅만) */
    for (var pass2 = 0; pass2 < 3; pass2++) {
      L.forEach(function (a) {
        DIRS.forEach(function (dir) {
          if (used[a.id][dir]) return;
          var best = null;
          for (var i = 0; i < L.length; i++) {
            var b = L[i];
            if (b === a || used[b.id][OPP[dir]]) continue;
            var dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
            if (d > MAXKM) continue;
            var ang = Math.atan2(dy, dx) * 180 / Math.PI;
            var dd = (ang >= -45 && ang < 45) ? 'e' : (ang >= 45 && ang < 135) ? 's' : (ang >= 135 || ang < -135) ? 'w' : 'n';
            if (dd !== dir) continue;
            if (!best || d < best.d) best = { to: b.id, d: d };
          }
          if (best) {
            used[a.id][dir] = { to: best.to, d: best.d };
            used[best.to][OPP[dir]] = { to: a.id, d: best.d };
          }
        });
      });
    }
    L.forEach(function (a) {
      var out = {};
      DIRS.forEach(function (dir) {
        var c = used[a.id][dir];
        if (!c) return;
        var b = byId(c.to); if (!b) return;
        out[dir] = {
          dir: dir, to: b.id, name: b.name, terr: b.terr || 'plains', lv: b.lv || 1,
          km: Math.max(1, Math.round(c.d)), town: !!b.town, sea: !overLand(a, b)
        };
      });
      LINK[a.id] = out;
    });
  }
  function linksOf(id) {
    if (!LINK) build();
    return (LINK && LINK[id]) || {};
  }
  window.FL = {
    W: FW, H: FH, DIRS: DIRS, OPP: OPP, WORD: WORD, ARROW: ARROW,
    linksOf: linksOf,
    paintGround: paintGround,
    exitOf: function (region, dir) {
      var a = window.FL.exitsOf(region);
      for (var i = 0; i < a.length; i++) if (a[i].dir === dir) return a[i];
      return null;
    },
    trailWord: trailWord,
    mountain: function (id) { return mountain(id || (window.G && G.place)); },
    speedOf: function (id) {
      var t = terrainOf(id || (window.G && G.place));
      if (/^(mount|peaks|snow)$/.test(t)) return 2.35;
      if (/^(forest|swamp|ruin)$/.test(t)) return 2.5;
      return 2.7;
    },
    /* 이 들판에서 걸어 나갈 수 있는 길 (들판 화면·곁지도·곁패널이 함께 쓴다) */
    exitsOf: function (region) {
      var L = linksOf(region), out = [], seenTo = {};
      var town = !!(window.tmIsTown && window.tmIsTown(region));
      DIRS.forEach(function (dir) {
        var e0 = L[dir];
        if (e0 && seenTo[e0.to]) e0 = null;
        if (e0) seenTo[e0.to] = 1;
        /* 마을 들판의 남쪽은 성벽과 성문이다: 그 문은 마을 안으로 난다 */
        if (town && dir === 's' && e0) return;
        var px = dir === 'e' ? FW - 1.5 : dir === 'w' ? 1.5 : FW * 0.5;
        var py = dir === 'n' ? FH - 1.5 : dir === 's' ? 1.5 : FH * 0.46;
        var o = { dir: dir, x: px, y: py, vx: OUT[dir][0], vy: OUT[dir][1], word: WORD[dir], arrow: ARROW[dir] };
        if (e0) {
          o.to = e0.to; o.name = e0.name; o.km = e0.km; o.sea = !!e0.sea; o.townTo = !!e0.town;
          if (o.sea) {
            o.label = WORD[dir] + '쪽 바다 · ' + e0.name + ' 앞바다';
            o.sub = '물이 막고 있다 · 배를 부른다 · ' + e0.km + '킬로미터';
          } else {
            o.label = WORD[dir] + '쪽 ' + trailWord(e0.to) + ' · ' + e0.name + ' 방면';
            o.sub = '걸어서 넘어간다 · ' + e0.km + '킬로미터 · 위험 ' + e0.lv + '단계';
          }
        } else {
          o.sea = 0; o.dead = 1; o.to = null;
          o.label = WORD[dir] + '쪽 끝 · 이어진 땅이 없다';
          o.sub = '지도에 이어진 땅이 보이지 않는다';
        }
        out.push(o);
      });
      return out;
    }
  };

  /* ── 들판에 길·푯말을 낸다 ───────────────────── */
  function distSeg(px, py, ax, ay, bx, by) {
    var dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    var t = L ? cl(((px - ax) * dx + (py - ay) * dy) / L, 0, 1) : 0;
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function trailPts(ex) {
    var c = { x: FW * 0.5, y: FH * 0.5 };
    /* 가운데에서 가장자리까지 조금 굽이치는 오솔길 */
    var mx = (c.x + ex.x) / 2, my = (c.y + ex.y) / 2;
    var nx = -(ex.y - c.y), ny = (ex.x - c.x);
    var len = Math.hypot(nx, ny) || 1;
    var bend = 1.5 + (ex.x + ex.y) % 2;
    mx += nx / len * bend; my += ny / len * bend;
    var pts = [];
    for (var i = 0; i <= 8; i++) {
      var t = i / 8, u = 1 - t;
      pts.push([u * u * c.x + 2 * u * t * mx + t * t * ex.x, u * u * c.y + 2 * u * t * my + t * t * ex.y]);
    }
    return pts;
  }
  /* 푯말 그림 */
  function paintExit(g, sc, it, pos) {
    var S = window.ISO ? (window.ISO.scale ? window.ISO.scale() : 24) : 24;
    var ex = it.exit || {};
    var col = ex.sea ? '#8fc0d0' : '#f0d29a';
    var pulse = 0.5 + 0.5 * Math.sin(sc.t * 2.2 + (ex.x || 0));
    g.fillStyle = 'rgba(12,9,6,.26)';
    g.beginPath(); g.ellipse(pos.x, pos.y, S * .55, S * .22, 0, 0, 6.2832); g.fill();
    /* 기둥 */
    g.strokeStyle = '#4a3520'; g.lineWidth = Math.max(2, S * .07);
    g.beginPath(); g.moveTo(pos.x, pos.y); g.lineTo(pos.x, pos.y - S * 1.55); g.stroke();
    /* 널판 */
    var bw = S * 1.25, bh = S * .52;
    var bx = pos.x - bw / 2, by = pos.y - S * 1.95;
    g.fillStyle = ex.sea ? 'rgba(34,52,58,.95)' : ex.dead ? 'rgba(52,44,32,.95)' : 'rgba(74,50,28,.95)';
    g.strokeStyle = col; g.lineWidth = Math.max(1.4, S * .04);
    g.beginPath();
    g.moveTo(bx, by); g.lineTo(bx + bw, by); g.lineTo(bx + bw, by + bh); g.lineTo(bx, by + bh); g.closePath();
    g.fill(); g.stroke();
    /* 방향 화살 */
    var ax2 = ex.arrow === '↖' ? -1 : ex.arrow === '↗' ? 1 : ex.arrow === '↘' ? 1 : -1;
    var ay2 = ex.arrow === '↖' ? -1 : ex.arrow === '↗' ? -1 : ex.arrow === '↘' ? 1 : 1;
    var cxp = pos.x, cyp = by + bh / 2;
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(cxp + ax2 * bw * .28, cyp + ay2 * bh * .22);
    g.lineTo(cxp - ax2 * bw * .06, cyp - ay2 * bh * .2);
    g.lineTo(cxp - ax2 * bw * .06, cyp + ay2 * bh * .2);
    g.closePath(); g.fill();
    /* 길이 이어지는 쪽에 은은한 빛 */
    var gr = g.createRadialGradient(pos.x, pos.y - S * .3, 0, pos.x, pos.y - S * .3, S * 1.5);
    gr.addColorStop(0, 'rgba(255,214,140,' + (0.10 + pulse * .10) + ')');
    gr.addColorStop(1, 'rgba(255,190,90,0)');
    g.fillStyle = gr;
    g.beginPath(); g.arc(pos.x, pos.y - S * .3, S * 1.5, 0, 6.2832); g.fill();
  }
  /* 땅 위에 길을 그린다 (들판 바닥과 같은 변환 위에서) */
  /* 길을 따라 촘촘히 찍어 흙길처럼 잇는다 */
  function resample(pts, step) {
    var out = [];
    for (var i = 1; i < pts.length; i++) {
      var ax = pts[i - 1][0], ay = pts[i - 1][1], bx = pts[i][0], by = pts[i][1];
      var d = Math.hypot(bx - ax, by - ay) || 1, n = Math.max(1, Math.round(d / step));
      for (var k = 0; k < n; k++) out.push([ax + (bx - ax) * k / n, ay + (by - ay) * k / n, i + k / n]);
    }
    out.push([pts[pts.length - 1][0], pts[pts.length - 1][1], pts.length - 1]);
    return out;
  }
  function jit(seed) {
    var x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return (x - Math.floor(x)) - .5;
  }
  function paintGround(g, sc, box) {
    if (!sc || !sc.trails) return;
    var mt = !!sc.mountain;
    g.save();
    /* v49: 구역(청크)을 구울 때는 그 테두리에 걸치는 길만 그린다.
       길 모양은 판마다 같은 자리에 있으므로 한 번 잰 값을 다시 쓴다. */
    var bx0 = box ? box[0] - 3 : -1e9, by0 = box ? box[1] - 3 : -1e9;
    var bx1 = box ? box[2] + 3 : 1e9, by1 = box ? box[3] + 3 : 1e9;
    for (var i = 0; i < sc.trails.length; i++) {
      var tr = sc.trails[i], pts = tr.pts;
      if (!pts || pts.length < 2) continue;
      var tb = tr.__box;
      if (!tb) {
        var tx0 = 1e9, ty0 = 1e9, tx1 = -1e9, ty1 = -1e9;
        for (var tq = 0; tq < pts.length; tq++) {
          if (pts[tq][0] < tx0) tx0 = pts[tq][0]; if (pts[tq][0] > tx1) tx1 = pts[tq][0];
          if (pts[tq][1] < ty0) ty0 = pts[tq][1]; if (pts[tq][1] > ty1) ty1 = pts[tq][1];
        }
        tb = tr.__box = [tx0 - 3, ty0 - 3, tx1 + 3, ty1 + 3];
      }
      if (box && (tb[2] < bx0 || tb[0] > bx1 || tb[3] < by0 || tb[1] > by1)) continue;
      var rs = tr.__rs || (tr.__rs = resample(pts, 0.3));
      /* 길의 중심선을 조금씩 흔들어 자연스럽게 만든다 */
      var line = [];
      for (var s1 = 0; s1 < rs.length; s1++) {
        var a0 = rs[Math.max(0, s1 - 1)], b0 = rs[Math.min(rs.length - 1, s1 + 1)];
        var tx = b0[0] - a0[0], ty = b0[1] - a0[1], tl = Math.hypot(tx, ty) || 1;
        var nx = -ty / tl, ny = tx / tl;
        var off = jit(s1 * 0.7 + i * 3.1) * 0.30;
        line.push([rs[s1][0] + nx * off, rs[s1][1] + ny * off]);
      }
      g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath();
      for (var s2 = 0; s2 < line.length; s2++) { if (s2) g.lineTo(line[s2][0], line[s2][1]); else g.moveTo(line[s2][0], line[s2][1]); }
      g.strokeStyle = mt ? 'rgba(84,80,70,.22)' : 'rgba(86,66,42,.20)'; g.lineWidth = 2.15; g.stroke();
      g.strokeStyle = mt ? 'rgba(178,172,156,.46)' : 'rgba(188,154,104,.44)'; g.lineWidth = 1.42; g.stroke();
      g.strokeStyle = mt ? 'rgba(232,228,214,.16)' : 'rgba(228,204,162,.16)'; g.lineWidth = 0.62; g.stroke();
      /* 길가 잔돌·풀 */
      for (var q3 = 2; q3 < line.length - 1; q3 += 5) {
        var side = (jit(q3 * 3.1 + i) > 0 ? 1 : -1);
        var ax3 = line[q3][0] + side * (0.82 + Math.abs(jit(q3)) * .36);
        var ay3 = line[q3][1] + side * 0.42;
        g.fillStyle = mt ? 'rgba(92,88,78,.45)' : 'rgba(112,92,62,.38)';
        g.beginPath(); g.arc(ax3, ay3, .13, 0, 6.2832); g.fill();
        if (q3 % 15 === 2) {
          g.fillStyle = mt ? 'rgba(214,218,206,.28)' : 'rgba(150,164,110,.26)';
          g.beginPath(); g.arc(ax3 + side * .22, ay3 - .12, .10, 0, 6.2832); g.fill();
        }
      }
    }
    g.restore();
  }

  /* 들판 장면에 길·푯말을 넣는다 */
  window.FL.dress = function (region, W, H, items, actors, opt) {
    opt = opt || {};
    var ex = window.FL.exitsOf(region);
    var town = !!opt.town;
    var wide = town ? 1.9 : 2.2;
    var narrow = mountain(region) ? 0.95 : 1.25;
    var trails = [];
    /* 길을 내며 바위·나무를 비껴 낸다 */
    for (var i = 0; i < ex.length; i++) {
      var e0 = ex[i];
      var pts = trailPts(e0);
      trails.push({ dir: e0.dir, pts: pts, sea: !!e0.sea });
      var rad = (e0.dir === 's' && town) ? wide : narrow;
      for (var a = actors.length - 1; a >= 0; a--) {
        var ac = actors[a];
        if (ac.build || ac.paint || ac.raid) continue;
        if (!ac.solid) continue;
        for (var p = 0; p < pts.length - 1; p++) {
          if (distSeg(ac.x, ac.y, pts[p][0], pts[p][1], pts[p + 1][0], pts[p + 1][1]) < rad + (ac.solidR || .6)) { actors.splice(a, 1); break; }
        }
      }
      for (var b = items.length - 1; b >= 0; b--) {
        var it = items[b];
        if (it.kind !== 'tree' || !it.solid) continue;
        for (var p2 = 0; p2 < pts.length - 1; p2++) {
          if (distSeg(it.x, it.y, pts[p2][0], pts[p2][1], pts[p2 + 1][0], pts[p2 + 1][1]) < rad + (it.solidR || .5)) { items.splice(b, 1); break; }
        }
      }
      /* 길 끝 푯말 */
      var sx = e0.x + (e0.dir === 'e' ? -1.1 : e0.dir === 'w' ? 1.1 : 0);
      var sy = e0.y + (e0.dir === 'n' ? -1.1 : e0.dir === 's' ? 1.1 : 0);
      if (e0.dir === 'e' || e0.dir === 'w') { sx = e0.x + (e0.dir === 'e' ? -1.2 : 1.2); sy = e0.y + 0.4; }
      else { sx = e0.x + 1.2; sy = e0.y + (e0.dir === 'n' ? -1.2 : 1.2); }
      var sign = {
        key: 'exit|' + e0.dir, kind: 'exit', x: sx, y: sy, stand: 1.5, h: 1.9,
        label: e0.label, sub: e0.sub, tone: e0.sea ? '#cfe4ea' : '#ffe0a8',
        mini: false, exit: e0, far: 1, paint: paintExit
      };
      items.push(sign);
    }
    return { exits: ex, trails: trails };
  };

  /* ── 건너가기 ────────────────────────────────── */
  function ensureRegion(b) {
    if (!b) return;
    if (!window.REG[b.id]) {
      var T = (window.BIGMAP && BIGMAP.terrain && BIGMAP.terrain[b.terr]) || { n: '들' };
      var nat = (window.BIGMAP && BIGMAP.natName) ? BIGMAP.natName(b.nation) : '어느 나라';
      REG[b.id] = {
        id: b.id, name: b.name, sub: nat + '의 ' + T.n,
        lv: b.lv, art: b.terr, desc: b.name + '. ' + nat + '의 ' + T.n + '이다.',
        mobs: ['wolf', 'goblin2', 'raider'], hunts: ['deer', 'boar'], wild: ['fox'],
        gathers: { herb: [['herb', 60], ['bitter', 40]], ore: [['ore', 50], ['stone', 50]], food: [['grain', 60], ['berry', 40]] },
        shop: (b.town ? ['potion', 'bread'] : []), inn: b.town ? 10 : 0, unlock: 'rg' + b.id
      };
    }
    G.flags['rg_' + b.id] = 1;
    try {
      if (!G.ww) G.ww = { seen: {} };
      if (!G.ww.seen) G.ww.seen = {};
      G.ww.seen[b.id] = 1;
    } catch (e) { }
  }
  function entryPos(dir) {
    if (dir === 'e') return { x: FW - 4.4, y: FH * 0.46 };
    if (dir === 'w') return { x: 4.4, y: FH * 0.46 };
    if (dir === 'n') return { x: FW * 0.5, y: FH - 4.4 };
    return { x: FW * 0.5, y: 4.4 };
  }
  window.FL.cross = function (ex) {
    if (!ex || !ex.to || !window.G) return;
    if (UI.flBusy) return;
    var b = byId(ex.to); if (!b) { toast('길이 끊겼다'); return; }
    var od = OPP[ex.dir];
    ensureRegion(b);
    UI.hfPos = UI.hfPos || {};
    UI.hfPos['hf|' + b.id] = entryPos(od);
    G.place = b.id;
    G.fatigue = Math.min(100, (G.fatigue || 0) + 3);
    UI.tmEntry = 0;
    UI.flBusy = 1;
    UI.flArrive = od;
    setTimeout(function () { UI.flBusy = 0; }, 800);
    try { closeModal(); } catch (e) { }
    if (window.GAIT) { try { GAIT.reset && GAIT.reset(); } catch (e) { } }
    var w = ex.word || WORD[ex.dir];
    var word = (mountain(b.id) ? '산길' : '길');
    toast(w + '쪽 ' + word + '을 넘어 ' + b.name + '에 닿았다');
    UI.view = 'hunt';
    try { autoSave(); } catch (e) { }
    go('hunt');
  };
  /* 지도에서 이웃 땅으로 바로 걸어 넘어간다 */
  window.FL.step = function (toId, dir) {
    var b = byId(toId); if (!b) return;
    if (window.BIGMAP && BIGMAP.seeRegion) { try { BIGMAP.seeRegion(toId); } catch (e) { } }
    window.FL.cross({ dir: dir, to: toId, word: WORD[dir] });
  };
  window.FL.seaOpen = function (ex) {
    if (!ex) return;
    if (!ex.to) { modal('<h3>' + ex.word + '쪽 끝</h3><p class="lead">' + es(ex.sub) + '</p><button class="btn ghost wide mt10" onclick="closeModal()">돌아선다</button>'); return; }
    var b = byId(ex.to);
    modal('<div class="disc bmr"><div class="sechead"><span>' + ex.word + '쪽 바다</span></div>' +
      '<h3>' + es(b ? b.name : ex.name) + ' 앞바다</h3>' +
      '<p class="lead">' + ex.word + '쪽은 물이 막고 있다. 걸어서는 건널 수 없고, 배를 부르거나 해안을 크게 돌아가야 한다.</p>' +
      '<div class="grid2 mt10">' +
      '<button class="btn gold" onclick="closeModal();FL.seaSail(\'' + ex.to + '\')">배를 부른다</button>' +
      '<button class="btn" onclick="closeModal();FL.seaWalk(\'' + ex.to + '\')">해안을 따라 크게 돌아간다</button></div>' +
      '<button class="btn ghost wide mt8" onclick="closeModal()">물러난다</button></div>');
  };
  window.FL.seaSail = function (id) {
    if (ACT.bmStart) ACT.bmStart(id, 'boat', 1);
  };
  window.FL.seaWalk = function (id) {
    if (ACT.bmStart) ACT.bmStart(id, 'walk', 1);
  };
})();
