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
  function h01(seed) { return jit(seed) + .5; }

  /* ── ?v=56 흙길: 띠 하나로 채우고 가장자리에 흙·잔돌·풀을 흩는다 ─────
     예전에는 같은 선을 굵기만 달리해 세 번 그었다(2.15 · 1.42 · 0.62m).
     선을 0.3m마다 흰 잡음으로 흔들었더니 가장자리가 물결처럼 부풀었고,
     바탕 얼룩의 둥근 자국까지 겹쳐 "반투명 원을 찍은" 것처럼 보였다.
     이제는 중심선을 부드럽게 다듬어 천천히 굽이치게 하고, 폭이 조금씩
     달라지는 한 폭의 띠로 채운 뒤(안쪽으로 여섯 겹), 가장자리에 잔돌·
     풀포기·잔가지를 흩어 손으로 닦은 옛 가도처럼 만든다.
     길은 청크를 구울 때 한 번만 그리므로 프레임 값은 늘지 않는다. */
  function trailShape(pts, idx, wmul) {
    wmul = wmul || 1.0;
    var rs = resample(pts, 0.45), n = rs.length, i, pass;
    var px = [], py = [], qx = [], qy = [];
    for (i = 0; i < n; i++) { px.push(rs[i][0]); py.push(rs[i][1]); }
    /* 세 번 다듬어 잡음을 걷어 낸다 */
    for (pass = 0; pass < 3; pass++) {
      for (i = 0; i < n; i++) {
        var a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1);
        qx[i] = (px[a] + px[i] * 2 + px[b]) / 4;
        qy[i] = (py[a] + py[i] * 2 + py[b]) / 4;
      }
      for (i = 0; i < n; i++) { px[i] = qx[i]; py[i] = qy[i]; }
    }
    var S = [], nx = [], ny = [], tx = [], ty = [], acc = 0;
    for (i = 0; i < n; i++) {
      var a2 = Math.max(0, i - 1), b2 = Math.min(n - 1, i + 1);
      var dx = px[b2] - px[a2], dy = py[b2] - py[a2], dl = Math.hypot(dx, dy) || 1;
      tx.push(dx / dl); ty.push(dy / dl); nx.push(-dy / dl); ny.push(dx / dl);
      if (i) acc += Math.hypot(px[i] - px[i - 1], py[i] - py[i - 1]);
      S.push(acc);
    }
    var ph = idx * 2.71 + 1.37;
    function hw(s) { return wmul * (1.02 + 0.15 * Math.sin(s * 0.42 + ph) + 0.07 * Math.sin(s * 1.13 + ph * 1.7)); }
    function cxAt(s) { return wmul * (0.26 * Math.sin(s * 0.31 + ph * 1.3) + 0.11 * Math.sin(s * 0.83 + ph * 2.1)); }
    function rag(s, side) {
      var p = ph + (side > 0 ? 2.1 : 4.7);
      return wmul * (0.052 * Math.sin(s * 5.1 + p) + 0.032 * Math.sin(s * 9.7 + p * 2.3) + 0.018 * Math.sin(s * 19.3 + p));
    }
    return {
      n: n, px: px, py: py, S: S, nx: nx, ny: ny, tx: tx, ty: ty, len: acc, hw: hw, cxAt: cxAt, rag: rag,
      iOf: function (s) { return Math.max(0, Math.min(n - 1, Math.round(s / 0.45))); },
      /* 거리 s, 옆으로 lat(중심선 기준 m, +면 오른쪽) 지점 */
      at: function (s, lat) {
        var j = Math.max(0, Math.min(n - 1, Math.round(s / 0.45)));
        var o = cxAt(s) + lat;
        return [px[j] + nx[j] * o, py[j] + ny[j] * o, j];
      },
      edge: function (j, k, side) {
        var s = S[j], o = cxAt(s) + side * (hw(s) * k + rag(s, side) * (0.35 + 0.65 * k));
        return [px[j] + nx[j] * o, py[j] + ny[j] * o];
      }
    };
  }

  /* 한 겹의 띠(양쪽 가장자리를 이은 폐곡선) */
  function trailBand(g, B, k, i0, i1) {
    var j, p;
    g.beginPath();
    p = B.edge(i0, k, -1); g.moveTo(p[0], p[1]);
    for (j = i0 + 1; j <= i1; j++) { p = B.edge(j, k, -1); g.lineTo(p[0], p[1]); }
    for (j = i1; j >= i0; j--) { p = B.edge(j, k, 1); g.lineTo(p[0], p[1]); }
    g.closePath();
  }

  /* 옆으로 비껴 놓은 좁은 띠 (수레바퀴 자국처럼) */
  function trailOffsetBand(g, B, lat0, wt, i0, i1) {
    var j, p;
    g.beginPath();
    p = B.at(B.S[i0], lat0 - wt); g.moveTo(p[0], p[1]);
    for (j = i0 + 1; j <= i1; j++) { p = B.at(B.S[j], lat0 - wt); g.lineTo(p[0], p[1]); }
    for (j = i1; j >= i0; j--) { p = B.at(B.S[j], lat0 + wt); g.lineTo(p[0], p[1]); }
    g.closePath();
  }

  /* ── ?v=57 길의 사연: 젖은 진흙 자리 · 풀 덮인 옛길 ─────────────
     ?v=56까지 길은 한 가지 흙이었다(바닥색만 섞어 땅마다 달랐다). 이제 길을
     9m 남짓 마디로 나눠 마디마다 결을 달리한다 — 비 온 뒤 젖은 진흙, 풀이
     덮인 옛길, 수레가 깊이 판 자리. 마디의 결은 해시로 정해 늘 같고, 청크를
     구울 때 한 번만 그리므로 프레임 값은 늘지 않는다. */
  var MOOD_LEN = 9.0;
  /* 마디의 결은 다섯 칸을 도는 차례표로 정한다 — 어느 45m를 보아도 젖은 자리·
     풀 덮인 옛길·수레 판 자리가 한 번씩은 나오게(해시만 쓰면 짧은 길에서 한 가지로
     끝나는 일이 있었다). 길마다 조금씩 다른 자리에서 시작하도록 B.n 으로 상을 돌린다. */
  var MOOD_CYCLE = ['dry', 'wet', 'dry', 'grass', 'worn'];
  function moodAt(s, ph) {
    var k = Math.floor(s / MOOD_LEN) + (ph || 0);
    return MOOD_CYCLE[((k % 5) + 5) % 5];
  }
  function trailPhase(B) { return (B && B.n ? B.n % 5 : 0); }
  /* 마디 양 끝을 부드럽게 잇는 그라데이션 — 마디 경계가 직선으로 잘려
     '블록'처럼 보이던 것을 없앤다(길은 굽이치므로 두 끝을 잇는 곧은 선을 따라
     투명→진하게→투명으로 준다). */
  function segGrad(g, B, s0, s1, rgba) {
    var a = B.at(s0, 0), b = B.at(s1, 0);
    var m = /rgba\(([^)]+)\)/.exec(rgba);
    var base = m ? m[1] : '0,0,0,.2';
    var parts = base.split(',');
    var col = parts[0] + ',' + parts[1] + ',' + parts[2];
    var al = parts.length > 3 ? parts[3] : '.2';
    var gr = g.createLinearGradient(a[0], a[1], b[0], b[1]);
    gr.addColorStop(0, 'rgba(' + col + ',0)');
    gr.addColorStop(0.18, 'rgba(' + col + ',' + al + ')');
    gr.addColorStop(0.82, 'rgba(' + col + ',' + al + ')');
    gr.addColorStop(1, 'rgba(' + col + ',0)');
    return gr;
  }
  /* 젖은 진흙 — 길이 어둡고 푸르게 젖고, 고인 물에 하늘이 비친다 */
  function wetPart(g, B, mt, s0, s1, j0, j1, bx0, by0, bx1, by1) {
    g.save();
    trailBand(g, B, 0.99, j0, j1);
    g.fillStyle = segGrad(g, B, s0, s1, mt ? 'rgba(30,34,34,.20)' : 'rgba(34,32,24,.22)');
    g.fill();
    trailBand(g, B, 0.70, j0, j1);
    g.fillStyle = segGrad(g, B, s0, s1, mt ? 'rgba(26,32,36,.16)' : 'rgba(26,30,30,.15)');
    g.fill();
    g.restore();
    /* 고인 물 — 길을 따라 길게 눕힌 작은 물자리와 그 위의 옅은 빛 */
    for (var s = B.S[j0] + 0.9; s < B.S[j1] - 0.4; s += 1.55) {
      var h = h01(s * 5.1 + 2.7), w = B.hw(s);
      var p = B.at(s, (h01(s * 3.3 + 6.1) - .5) * w * 1.15);
      if (p[0] < bx0 || p[0] > bx1 || p[1] < by0 || p[1] > by1) continue;
      var j = p[2], ang = Math.atan2(B.ty[j], B.tx[j]);
      g.save(); g.translate(p[0], p[1]); g.rotate(ang);
      g.fillStyle = 'rgba(14,18,20,.30)';
      g.beginPath(); g.ellipse(0, 0, .22 + h * .28, .09 + h * .11, 0, 0, 6.2832); g.fill();
      g.fillStyle = 'rgba(176,196,208,.13)';
      g.beginPath(); g.ellipse(-.05, -.03, .12 + h * .15, .035 + h * .045, 0, 0, 6.2832); g.fill();
      g.restore();
    }
    /* 진흙이 눌린 자리 */
    for (var s2 = B.S[j0] + 0.3; s2 < B.S[j1]; s2 += 0.5) {
      var h2 = h01(s2 * 8.3 + 4.1), w2 = B.hw(s2);
      var p2 = B.at(s2, (h01(s2 * 2.7 + 9.3) - .5) * w2 * 1.7);
      if (p2[0] < bx0 || p2[0] > bx1 || p2[1] < by0 || p2[1] > by1) continue;
      var j2 = p2[2], a2 = Math.atan2(B.ty[j2], B.tx[j2]) + (h2 - .5) * .5;
      g.save(); g.translate(p2[0], p2[1]); g.rotate(a2); g.scale(1, .5 + h2 * .3);
      g.fillStyle = h2 < .5 ? 'rgba(12,14,12,.16)' : 'rgba(186,196,190,.07)';
      g.beginPath(); g.arc(0, 0, .10 + h2 * .13, 0, 6.2832); g.fill();
      g.restore();
    }
  }
  /* 풀 덮인 옛길 — 길 한가운데로도 풀이 넘어와 흙이 초록으로 덮인다 */
  function grassPart(g, B, mt, s0, s1, j0, j1, bx0, by0, bx1, by1) {
    g.save();
    trailBand(g, B, 0.97, j0, j1);
    g.fillStyle = segGrad(g, B, s0, s1, mt ? 'rgba(78,88,66,.17)' : 'rgba(62,78,42,.17)');
    g.fill();
    trailBand(g, B, 0.62, j0, j1);
    g.fillStyle = segGrad(g, B, s0, s1, mt ? 'rgba(92,104,74,.13)' : 'rgba(74,92,48,.14)');
    g.fill();
    g.restore();
    /* 길을 가로질러 자란 풀포기 — 가장자리가 아니라 안쪽에도 선다 */
    for (var s = B.S[j0] + 0.3; s < B.S[j1]; s += 0.62) {
      var n = 2 + Math.floor(h01(s * 7.7 + 1.9) * 3);
      var w = B.hw(s), j = B.iOf(s), ang0 = Math.atan2(B.ty[j], B.tx[j]);
      for (var b = 0; b < n; b++) {
        var lat = (h01(s * (2.3 + b) + b * 1.7) - .5) * w * 1.72;
        var p = B.at(s + h01(s * 3.1 + b * 2.1) * .4, lat);
        if (p[0] < bx0 || p[0] > bx1 || p[1] < by0 || p[1] > by1) continue;
        var lean = (h01(s * 4.9 + b * 3.3) - .5) * .5;
        var ln = .10 + h01(s * 6.1 + b * 1.1) * .17;
        g.strokeStyle = mt ? 'rgba(104,110,84,.34)' : 'rgba(60,78,36,.36)';
        g.lineWidth = .034;
        g.beginPath();
        g.moveTo(p[0], p[1]);
        g.quadraticCurveTo(p[0] + Math.cos(ang0) * ln * .4 + lean * .2, p[1] - ln * .5,
          p[0] + Math.cos(ang0) * ln * .2 + lean * .4, p[1] - ln);
        g.stroke();
        if (h01(s * 9.1 + b) > .86) {           /* 마른 풀 한 줌 */
          g.strokeStyle = mt ? 'rgba(198,196,176,.22)' : 'rgba(166,156,96,.22)';
          g.lineWidth = .028;
          g.beginPath(); g.moveTo(p[0], p[1]);
          g.quadraticCurveTo(p[0] + lean * .5, p[1] - ln * .7, p[0] + lean, p[1] - ln * 1.2);
          g.stroke();
        }
      }
    }
  }
  /* 수레가 깊이 판 자리 — 두 줄로 눌린 골 */
  function wornPart(g, B, mt, s0, s1, j0, j1) {
    for (var side = -1; side <= 1; side += 2) {
      g.fillStyle = segGrad(g, B, s0, s1, mt ? 'rgba(40,40,36,.14)' : 'rgba(46,36,24,.16)');
      trailOffsetBand(g, B, side * B.hw(B.S[j0]) * .34, .22, j0, j1); g.fill();
      g.fillStyle = segGrad(g, B, s0, s1, mt ? 'rgba(226,228,220,.07)' : 'rgba(214,196,158,.07)');
      trailOffsetBand(g, B, side * B.hw(B.S[j0]) * .34 + side * .20, .10, j0, j1); g.fill();
    }
  }
  function moodParts(g, B, mt, i0, i1, bx0, by0, bx1, by1) {
    var k0 = Math.floor(B.S[i0] / MOOD_LEN), k1 = Math.floor(B.S[i1] / MOOD_LEN);
    var ph = trailPhase(B);
    for (var k = k0; k <= k1; k++) {
      var mem = moodAt(k * MOOD_LEN + .01, ph);
      if (mem === 'dry') continue;
      var s0 = k * MOOD_LEN, s1 = Math.min(B.len, (k + 1) * MOOD_LEN);
      var j0 = Math.max(i0, B.iOf(s0)), j1 = Math.min(i1, B.iOf(s1));
      if (j1 - j0 < 1) continue;
      if (mem === 'wet') wetPart(g, B, mt, s0 + .2, s1 - .2, j0, j1, bx0, by0, bx1, by1);
      else if (mem === 'grass') grassPart(g, B, mt, s0 + .2, s1 - .2, j0, j1, bx0, by0, bx1, by1);
      else wornPart(g, B, mt, s0 + .2, s1 - .2, j0, j1);
    }
  }

  function paintTrail(g, B, mt, opt, i0, i1, bx0, by0, bx1, by1) {
    /* 여섯 겹: 바깥은 어둡게(흙이 바탕에 번지는 자리), 안쪽은 볕에 바랜 흙빛 */
    var road = !!(opt && opt.road);
    var LAY = mt
      ? [[1.0, 'rgba(74,72,64,.17)'], [0.94, 'rgba(132,130,120,.16)'], [0.83, 'rgba(176,172,160,.19)'],
      [0.66, 'rgba(196,192,180,.15)'], [0.46, 'rgba(212,210,202,.12)'], [0.26, 'rgba(226,226,222,.10)']]
      : road
        ? [[1.0, 'rgba(40,32,22,.20)'], [0.95, 'rgba(78,64,44,.17)'], [0.86, 'rgba(104,86,62,.16)'],
        [0.70, 'rgba(120,100,74,.12)'], [0.50, 'rgba(132,112,84,.09)'], [0.28, 'rgba(142,122,92,.07)']]
        : [[1.0, 'rgba(92,76,54,.17)'], [0.94, 'rgba(138,116,84,.15)'], [0.83, 'rgba(176,148,108,.20)'],
        [0.66, 'rgba(194,168,126,.15)'], [0.46, 'rgba(206,184,144,.12)'], [0.26, 'rgba(218,198,158,.10)']];
    /* ?v=56: 길의 흙빛을 그 땅 바닥색에 조금 섞는다 — 잿불 들에 베이지 길,
       눈밭에 노란 길이 남지 않게(먼 곳까지 같은 여섯 겹 색을 그대로 쓴다) */
    var mix = (opt && opt.mixRGB) ? opt.mixRGB : null;
    if (mix && !mt) {
      LAY = LAY.map(function (L, li) {
        var m = /rgba\((\d+),(\d+),(\d+),([.\d]+)\)/.exec(L[1]);
        if (!m) return L;
        /* ?v=57: 바탕색을 조금 덜 섞는다 — 32~44%로 섞으면 초록 들판에서 길이
           거의 같은 초록이 되어 '길의 사연'(젖은 자리·풀 덮인 옛길)이 읽히지 않았다.
           잿불 들·눈밭에서 베이지가 남지 않을 만큼만(24~34%) 섞는다. */
        var k = road ? (li < 2 ? .36 : .44) : (li < 2 ? .24 : .34);
        var r = Math.round(+m[1] * (1 - k) + mix[0] * k);
        var gg = Math.round(+m[2] * (1 - k) + mix[1] * k);
        var b = Math.round(+m[3] * (1 - k) + mix[2] * k);
        return [L[0], 'rgba(' + r + ',' + gg + ',' + b + ',' + m[4] + ')'];
      });
    }
    g.save();
    g.lineJoin = 'round';
    for (var q = 0; q < LAY.length; q++) {
      trailBand(g, B, LAY[q][0], i0, i1);
      g.fillStyle = LAY[q][1];
      g.fill();
    }
    /* ?v=57: 마디마다 다른 결 (젖은 진흙·풀 덮인 옛길·수레가 판 자리) */
    if (opt && opt.mood !== 0) { try { moodParts(g, B, mt, i0, i1, bx0, by0, bx1, by1); } catch (e) { } }
    if (road) {
      /* 수레바퀴 두 줄 — 폭이 고른 점선이 아니라, 길을 따라 길게 눌린 자리.
         ?v=57: 1440@2배에서 흐릿하던 자국을 조금 진하고 넓게(0.13→0.20, 0.30→0.34m)
         누르고, 골 옆에 바랜 흙 능선을 한 줄 세워 자국이 도드라지게 했다. */
      for (var rs = -1; rs <= 1; rs += 2) {
        g.fillStyle = 'rgba(20,17,11,.20)';
        trailOffsetBand(g, B, rs * B.hw(B.S[i0]) * .42, .34, i0, i1); g.fill();
        g.fillStyle = 'rgba(28,24,16,.13)';
        trailOffsetBand(g, B, rs * B.hw(B.S[i0]) * .42, .16, i0, i1); g.fill();
        g.fillStyle = 'rgba(206,190,152,.09)';
        trailOffsetBand(g, B, rs * (B.hw(B.S[i0]) * .42 + .30), .11, i0, i1); g.fill();
      }
      g.fillStyle = 'rgba(196,178,142,.06)';
      trailOffsetBand(g, B, 0, .26, i0, i1); g.fill();
    }
    /* 길 안쪽의 옅은 얼룩(닳은 자리·젖은 자리) — 크게 찍으면 도장이 되므로 작고 촘촘하게 */
    for (var s1 = 0.4; s1 < B.len; s1 += 0.92) {
      var h = h01(s1 * 3.7 + 11.1);
      var w = B.hw(s1);
      var pp = B.at(s1 + h * .4, (h01(s1 * 5.3 + 4.2) - .5) * w * 1.2);
      if (pp[0] < bx0 || pp[0] > bx1 || pp[1] < by0 || pp[1] > by1) continue;
      var jj = pp[2], ang = Math.atan2(B.ty[jj], B.tx[jj]) + (h - .5) * .8;
      g.save(); g.translate(pp[0], pp[1]); g.rotate(ang); g.scale(1, .42 + h * .34);
      g.fillStyle = h < .5 ? (mt ? 'rgba(96,94,88,.055)' : 'rgba(96,78,54,.055)') : (mt ? 'rgba(232,230,222,.05)' : 'rgba(230,212,172,.05)');
      g.beginPath(); g.arc(0, 0, .13 + h * .17, 0, 6.2832); g.fill();
      g.restore();
    }
    /* 흙 부스러기 — 길 안쪽에 아주 작게 흩뿌린다 */
    for (var s2 = 0.2; s2 < B.len; s2 += 0.34) {
      var h2 = h01(s2 * 7.1 + 2.3);
      var pw = B.hw(s2);
      var p2 = B.at(s2, (h01(s2 * 2.9 + 8.7) - .5) * pw * 1.7);
      if (p2[0] < bx0 || p2[0] > bx1 || p2[1] < by0 || p2[1] > by1) continue;
      g.fillStyle = h2 < .5 ? (mt ? 'rgba(78,76,70,.16)' : 'rgba(74,58,38,.16)') : (mt ? 'rgba(238,238,232,.13)' : 'rgba(232,214,176,.12)');
      g.beginPath(); g.arc(p2[0], p2[1], .022 + h2 * .035, 0, 6.2832); g.fill();
    }
    /* 길가 잔돌 — 가장자리에 걸쳐 놓아 경계를 끊는다 */
    for (var s3 = 0.45; s3 < B.len; s3 += 0.66) {
      var h3 = h01(s3 * 4.3 + 6.1), h4 = h01(s3 * 9.7 + 1.9);
      var side3 = h3 < .5 ? -1 : 1;
      var w3 = B.hw(s3);
      var lat3 = side3 * w3 * (.82 + h4 * .26);
      var p3 = B.at(s3, lat3);
      if (p3[0] < bx0 || p3[0] > bx1 || p3[1] < by0 || p3[1] > by1) continue;
      var r3 = .045 + h4 * .075;
      g.fillStyle = mt ? 'rgba(66,64,58,.42)' : 'rgba(78,62,42,.40)';
      g.beginPath(); g.ellipse(p3[0], p3[1], r3, r3 * .62, 0, 0, 6.2832); g.fill();
      g.fillStyle = mt ? 'rgba(226,228,224,.30)' : 'rgba(206,186,148,.26)';
      g.beginPath(); g.ellipse(p3[0] - r3 * .18, p3[1] - r3 * .34, r3 * .62, r3 * .34, 0, 0, 6.2832); g.fill();
      if (h4 > .82) {            /* 한 뼘 큰 돌 */
        g.fillStyle = mt ? 'rgba(60,58,52,.5)' : 'rgba(70,56,38,.46)';
        g.beginPath(); g.ellipse(p3[0] + side3 * .05, p3[1] + .03, r3 * 1.5, r3 * .9, 0, 0, 6.2832); g.fill();
      }
    }
    /* 풀포기 — 길 가장자리를 넘어 자란 풀결 */
    for (var s4 = 0.9; s4 < B.len; s4 += 1.05) {
      var h5 = h01(s4 * 6.7 + 3.3), h6 = h01(s4 * 12.1 + 5.5);
      var side4 = h5 < .5 ? -1 : 1;
      var w4 = B.hw(s4);
      var p4 = B.at(s4, side4 * w4 * (.94 + h6 * .16));
      if (p4[0] < bx0 - 1 || p4[0] > bx1 + 1 || p4[1] < by0 - 1 || p4[1] > by1 + 1) continue;
      var j4 = p4[2], ang4 = Math.atan2(B.ty[j4], B.tx[j4]);
      var nb = 3 + Math.floor(h6 * 3);
      g.strokeStyle = mt ? 'rgba(92,94,78,.34)' : 'rgba(52,64,36,.34)';
      g.lineWidth = .045;
      g.beginPath();
      for (var b = 0; b < nb; b++) {
        var lean = (h01(s4 * (3 + b) + b * 2.7) - .5) * .55;
        var ln = .16 + h01(s4 * 5 + b * 1.3) * .24;
        var ox = Math.cos(ang4) * ln * side4 * .55 + Math.sin(ang4) * lean * .3;
        var oy = Math.sin(ang4) * ln * side4 * .55 - Math.cos(ang4) * lean * .3;
        g.moveTo(p4[0] + Math.cos(ang4) * (b - nb / 2) * .05, p4[1] + Math.sin(ang4) * (b - nb / 2) * .05);
        g.quadraticCurveTo(p4[0] + ox * .6 + lean * .25, p4[1] + oy * .6 - .05, p4[0] + ox + lean * .4, p4[1] + oy - ln * .45);
      }
      g.stroke();
      if (h6 > .78) {            /* 마른 풀 한 줌 */
        g.strokeStyle = mt ? 'rgba(214,212,196,.26)' : 'rgba(176,164,104,.22)';
        g.lineWidth = .035;
        g.beginPath();
        g.moveTo(p4[0], p4[1]);
        g.quadraticCurveTo(p4[0] + side4 * .18, p4[1] - .16, p4[0] + side4 * .26, p4[1] - .26);
        g.stroke();
      }
    }
    /* 잔가지 — 가장자리를 비스듬히 가로지른다 */
    for (var s5 = 2.1; s5 < B.len; s5 += 3.3) {
      var h7 = h01(s5 * 8.3 + 9.1);
      var side5 = h7 < .5 ? -1 : 1;
      var w5 = B.hw(s5);
      var p5 = B.at(s5, side5 * w5 * (.7 + h7 * .45));
      if (p5[0] < bx0 || p5[0] > bx1 || p5[1] < by0 || p5[1] > by1) continue;
      var j5 = p5[2], ang5 = Math.atan2(B.ty[j5], B.tx[j5]) + (h7 - .5) * 1.4;
      var ln5 = .22 + h7 * .3;
      g.strokeStyle = mt ? 'rgba(66,62,56,.32)' : 'rgba(48,38,24,.32)';
      g.lineWidth = .035;
      g.beginPath(); g.moveTo(p5[0], p5[1]);
      g.lineTo(p5[0] + Math.cos(ang5) * ln5, p5[1] + Math.sin(ang5) * ln5);
      g.stroke();
    }
    g.restore();
  }

  /* 그 땅 바닥색(16진수)을 rgb 로 — 길의 흙빛에 섞는다 */
  function baseRGB(sc) {
    var m = /^#([0-9a-fA-F]{6})$/.exec((sc && sc.base) || '');
    if (!m) return null;
    var n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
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
      var B = tr.__shape || (tr.__shape = trailShape(pts, i));
      /* 이 구역(청크)에 걸치는 구간만 그린다 */
      var i0 = B.n, i1 = -1;
      for (var q = 0; q < B.n; q++) {
        var X = B.px[q], Y = B.py[q];
        if (X < bx0 || X > bx1 || Y < by0 || Y > by1) continue;
        if (q < i0) i0 = q;
        if (q > i1) i1 = q;
      }
      if (i1 < 0) continue;
      i0 = Math.max(0, i0 - 7); i1 = Math.min(B.n - 1, i1 + 7);
      paintTrail(g, B, mt, { mixRGB: baseRGB(sc) }, i0, i1, bx0, by0, bx1, by1);
    }
    g.restore();
  }

  /* ── ?v=56 큰길(옛 가도): 점선 도장을 걷고 같은 띠 그리기로 그린다 ────
     예전에는 큰길을 세 번 굵게 그은 뒤 `setLineDash([0.6,1.6])`으로 마지막
     한 번을 찍었다. 둥근 끝(round cap)이라 점선 하나하나가 길을 가로지른
     둥근 캡슐로 남아, 들판에 옅은 타원을 일정한 간격으로 찍은 것처럼 보였다.
     이제 흙길과 같은 띠로 그리고 수레바퀴 자국을 길게 눌러 준다. */
  function paintRoad(g, sc, box, dy) {
    if (!sc || !sc.road || sc.road.length < 2) return;
    var pts = sc.road.map(function (p) { return [p.x, p.y]; });
    var B = sc.__roadShape;
    if (!B || B.n !== pts.length) B = sc.__roadShape = trailShape(pts, 7, 2.05);
    var bx0 = box ? box[0] - 3 : -1e9, by0 = box ? box[1] - 3 : -1e9;
    var bx1 = box ? box[2] + 3 : 1e9, by1 = box ? box[3] + 3 : 1e9;
    var i0 = B.n, i1 = -1;
    for (var q = 0; q < B.n; q++) {
      if (B.px[q] < bx0 || B.px[q] > bx1 || B.py[q] < by0 || B.py[q] > by1) continue;
      if (q < i0) i0 = q;
      if (q > i1) i1 = q;
    }
    if (i1 < 0) return;
    i0 = Math.max(0, i0 - 7); i1 = Math.min(B.n - 1, i1 + 7);
    g.save();
    if (dy) g.translate(0, dy);
    paintTrail(g, B, !!sc.mountain, { road: 1, mixRGB: baseRGB(sc) }, i0, i1, bx0, by0, bx1, by1);
    g.restore();
  }
  window.FL.paintRoad = paintRoad;
  /* 검사에 답한다 — 길의 마디(젖은 진흙·풀 덮인 옛길·수레가 판 자리) */
  window.FL.moodAt = moodAt;
  window.FL.MOOD_LEN = MOOD_LEN;
  window.FL.moodFacts = function (len) {
    var out = { wet: 0, grass: 0, worn: 0, dry: 0, segs: [], len: Math.round(len || 0) };
    var ph = (len > 0 ? Math.round(len) % 5 : 0);
    for (var s = 0; s < (len || 0); s += MOOD_LEN) {
      var m = moodAt(s + .01, ph);
      out[m] = (out[m] || 0) + 1;
      if (m !== 'dry') out.segs.push({ t: m, s0: Math.round(s), s1: Math.round(Math.min(len, s + MOOD_LEN)) });
    }
    return out;
  };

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
