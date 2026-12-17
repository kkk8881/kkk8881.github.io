/* ── v61: 주인님이 ?v=60을 해 보시고 짚은 네 가지 ───────────────────
   ① 전투 카메라가 적이 걸을 때마다 따라 움직여 어지럽다
      → 기본은 가만히. 손가락으로 끌 때만 움직이고, 보려는 사람이
        화면 밖으로 완전히 벗어났을 때만 최소한으로 밀어 준다.
   ② 걸을 수 있는 칸이 어두운 바닥에 묻혀 안 보인다
      → 밝은 하늘빛 바닥 + 또렷한 테두리 + 가운데 점. 적 표식(주황)과 갈린다.
   ③ 전투에서 아래 몇 줄까지만 움직인다
      → 배치 제한을 왼쪽 다섯 열에서 열 칸으로 풀고, 배치가 끝나면 곧바로
        전투 이동이 되게 한다. 한 수에 닿지 않는 칸을 누르면 닿는 데까지 간다.
   ④ 전장 위아래의 칩·문구가 산만하다
      → 정보 띠는 한 줄로 줄이고, 겹치는 칩 줄·표적 줄은 감춘다(style-v61.css). */
(function () {
  'use strict';
  var V61 = window.V61 = window.V61 || {};
  V61.VER = 61;
  function D() { return window.V61D || {}; }
  function B() { return window.UI ? UI.battle : null; }
  function sc() { return document.getElementById('screen'); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function box() { var s = sc(); return s ? s.querySelector('.btl2 .btlfieldin') : null; }
  function busyNow() { try { return !!(window.busy && busy()); } catch (e) { return false; } }

  /* ══ ① 카메라 — 가만히 있다가, 화면 밖으로 나갈 때만 최소한으로 ══ */
  /* 이 칸이 지금 화면 안(가장자리 여백 안쪽)에 있으면 아무것도 하지 않는다 */
  function ensureVisible(gx, gy) {
    var b = B(), bx = box();
    if (!b || !b.tac || !bx || !b.__cam59 || !window.TAC || !TAC.pt) return 0;
    var ww = bx.__ww || 0, wh = bx.__wh || 0;
    if (!ww || !wh) return 0;
    var p = TAC.pt(gx + .5, gy + .5, ww, wh);
    var vw = bx.clientWidth || ww, vh = bx.clientHeight || wh;
    var st = b.__cam59;
    if (st.x == null) return 0;
    var m = (D().CAM_MARGIN == null ? .10 : D().CAM_MARGIN);
    var nx = st.x, ny = st.y, moved = 0;
    if (p.x < st.x + vw * m) { nx = p.x - vw * m; moved = 1; }
    else if (p.x > st.x + vw * (1 - m)) { nx = p.x - vw * (1 - m); moved = 1; }
    if (p.y < st.y + vh * m) { ny = p.y - vh * m; moved = 1; }
    else if (p.y > st.y + vh * (1 - m)) { ny = p.y - vh * (1 - m); moved = 1; }
    if (!moved) return 0;
    try { V59F.applyCam(sc(), nx, ny, false); } catch (e) { }
    return 1;
  }
  V61.ensureVisible = ensureVisible;

  function installCam() {
    var F = window.V59F; if (!F) return;
    /* 걷는 사람을 따라가지 않는다 — 한 칸 걸을 때마다 화면이 들썩이던 원인.
       적이 걸어도, 적이 나를 쳐도 화면은 그대로 둔다(주인님 지적).
       화면은 처음 한 번 자리를 잡은 뒤 손가락으로 끌 때만 움직인다. */
    F.followCell = function () { };
    F.focusEnemy = function () { };
    F.focusHero = function (b) {
      if (!b || !b.tac || !b.tac.hero) return;
      ensureVisible(b.tac.hero.x, b.tac.hero.y);
    };
    /* 판이 처음 열릴 때 한 번만 — 나와 노린 적이 함께 보이게 자리를 잡는다 */
    F.framePlayer = function (b) {
      if (!b || !b.tac || b.cam61Done) return;
      var bx = box(); if (!bx || !window.TAC || !TAC.pt) return;
      var ww = bx.__ww || 0, wh = bx.__wh || 0;
      if (!ww || !wh) return;
      b.cam61Done = 1;
      var h = b.tac.hero, fi = b.target || 0, fo = b.tac.foes[fi];
      var hp = TAC.pt(h.x + .5, h.y + .5, ww, wh);
      var tp = fo ? TAC.pt(fo.x + .5, fo.y + .5, ww, wh) : hp;
      var mx = hp.x * .45 + tp.x * .55, my = hp.y * .55 + tp.y * .45;
      try { V59F.applyCam(sc(), mx - bx.clientWidth * .5, my - bx.clientHeight * .55, false); } catch (e) { }
      try { alignBoard(b); } catch (e2) { }
    };
    /* '한 번만 자리 잡기'는 판(B)마다 하나 — 새 전투가 열리면 새 B 라서
       다시 한 번 자리를 잡는다. 적 차례마다 다시 잡지 않는다. */
  }
  installCam();

  /* 판이 세로로 다 들어오면 아래 끝을 화면 아래에 맞춘다 — 아래 두어 줄이
     화면 밖으로 밀려 눌리지 않던 것을 없앤다. 판이 화면보다 크면 손대지 않는다. */
  function alignBoard(b) {
    var bx = box(); if (!bx || !b || !b.__cam59) return 0;
    var ww = bx.__ww || 0, wh = bx.__wh || 0;
    var vw = bx.clientWidth || 0, vh = bx.clientHeight || 0;
    if (!ww || !wh || !vw || !vh) return 0;
    var bTop = wh * 0.355, bBot = wh * 0.970;
    var st = b.__cam59, moved = 0;
    if (bBot - bTop <= vh + 1) {
      var ny = clamp(bBot - vh, 0, Math.max(0, wh - vh));
      if (Math.abs(ny - (st.y || 0)) > 1) { st.y = ny; moved = 1; }
    }
    var bL = ww * 0.02, bR = ww * 0.98;
    if (bR - bL <= vw + 1) {
      var nx = clamp((bL + bR) / 2 - vw / 2, 0, Math.max(0, ww - vw));
      if (Math.abs(nx - (st.x || 0)) > 1) { st.x = nx; moved = 1; }
    }
    if (moved) { try { V59F.applyCam(sc(), st.x, st.y, false); } catch (e) { } }
    return moved;
  }
  V61.alignBoard = alignBoard;

  /* 전장 크기가 바뀔 때마다(패널이 접히고 펴질 때) 한 번 맞춘다 */
  (function () {
    var F = window.V59F; if (!F || !F.onLayout || F.onLayout.__v61) return;
    var _ol = F.onLayout;
    F.onLayout = function (s2, b2, ws2) {
      var r = _ol.apply(this, arguments);
      try { alignBoard(b2); } catch (e) { }
      return r;
    };
    F.onLayout.__v61 = 1;
  })();

  /* 전장 화면이 다 그려진 뒤(자동 전투·진형 줄까지 붙은 뒤) 천 크기를 한 번 더
     맞춘다 — 그 줄들이 나중에 붙어 전장이 줄면 천이 상자보다 커져 아래 한두 줄이
     잘려 눌리지 않았다. */
  (function () {
    if (!window.VIEWS || !VIEWS.battle || VIEWS.battle.__v61fit) return;
    var _vb = VIEWS.battle;
    VIEWS.battle = function (s2) {
      var r = _vb.apply(this, arguments);
      try {
        var bx = s2.querySelector('.btl2 .btlfieldin');
        var cv = bx && bx.querySelector('canvas.btlgrid');
        var bb = window.UI && UI.battle;
        if (bx && cv && !VIEWS.battle.__v61in && bb && !bb.__v61fitDone && !bb._tacWalk && !bb._tacAnim && !bb.busy61) {
          var rh = bx.clientHeight || 0, ch = parseFloat(cv.style.height) || 0;
          if (ch > 0 && rh > 0 && Math.abs(rh - ch) > 8) {
            bb.__v61fitDone = 1;
            VIEWS.battle.__v61in = 1;
            try { _vb.call(this, s2); } finally { VIEWS.battle.__v61in = 0; }
          }
        }
        try { tidy(); } catch (e2) { }
      } catch (e) { VIEWS.battle.__v61in = 0; try { tidy(); } catch (e3) { } }
      return r;
    };
    VIEWS.battle.__v61fit = 1;
  })();

  /* ══ ② 걸을 수 있는 칸 — 또렷하게 ══════════════════════════ */
  function reachGrid(b) {
    var g = {};
    if (!b || !b.tac || b.done) return g;
    var h = b.tac.hero, W = TAC.W, H = TAC.H;
    if (!b.deployed) {
      var lim = Math.min(W, D().DEPLOY_W || 10);
      for (var y = 0; y < H; y++) for (var x = 0; x < lim; x++) if (TAC.pass(x, y)) g[x + ',' + y] = 1;
      g[h.x + ',' + h.y] = 1;
      return g;
    }
    if (b.tac.mv >= 1 || b.waiting || busyNow()) return g;
    var R = {};
    try { R = TAC.reach() || {}; } catch (e) { R = {}; }
    Object.keys(R).forEach(function (k) { if (k !== (h.x + ',' + h.y)) g[k] = 1; });
    return g;
  }
  V61.reachGrid = reachGrid;

  function paintReach(c, b, fw, fh) {
    var g = reachGrid(b);
    var keys = Object.keys(g);
    if (!keys.length) return 0;
    var R = D().REACH || {};
    var i;
    /* 1) 바닥 빛 — 칸 안을 밝게 */
    for (i = 0; i < keys.length; i++) {
      var p = keys[i].split(','), x = +p[0], y = +p[1];
      var q = TAC.cellQuad(x, y, fw, fh);
      c.beginPath();
      c.moveTo(q[0].x, q[0].y); c.lineTo(q[1].x, q[1].y); c.lineTo(q[2].x, q[2].y); c.lineTo(q[3].x, q[3].y);
      c.closePath();
      c.fillStyle = R.fill || 'rgba(126,208,255,.2)';
      c.fill();
    }
    /* 2) 테두리 — 걸을 수 있는 무리의 바깥 변만 굵게 (범위가 한눈에) */
    c.lineWidth = 1.7; c.lineJoin = 'round';
    c.strokeStyle = R.edgeOut || 'rgba(120,206,255,.55)';
    for (i = 0; i < keys.length; i++) {
      p = keys[i].split(','); x = +p[0]; y = +p[1];
      var qq = TAC.cellQuad(x, y, fw, fh);
      var sides = [[0, 1, x, y - 1], [1, 2, x + 1, y], [2, 3, x, y + 1], [3, 0, x - 1, y]];
      for (var s = 0; s < 4; s++) {
        var sd = sides[s];
        if (g[sd[2] + ',' + sd[3]]) continue;
        if (sd[2] < 0 || sd[3] < 0 || sd[2] >= TAC.W || sd[3] >= TAC.H) continue;
        var a0 = qq[sd[0]], a1 = qq[sd[1]];
        c.beginPath(); c.moveTo(a0.x, a0.y); c.lineTo(a1.x, a1.y); c.stroke();
      }
    }
    /* 3) 가운데 작은 점 — 칸 하나하나가 짚을 만한 자리임을 알린다 */
    c.fillStyle = R.dot || 'rgba(236,252,255,.85)';
    for (i = 0; i < keys.length; i++) {
      p = keys[i].split(','); x = +p[0]; y = +p[1];
      var pp = TAC.pt(x + .5, y + .5, fw, fh);
      c.beginPath(); c.arc(pp.x, pp.y, (R.dotR || 2.2), 0, 6.2832); c.fill();
    }
    return keys.length;
  }

  /* btl32 가 놓은 사거리 표식(TAC.__paint) 뒤에 얹는다 — 적 표식은 그대로 보인다 */
  function installPaint() {
    if (!window.TAC || !TAC.__paint) return;
    if (TAC.__paint.__v61) return;
    var _p = TAC.__paint;
    TAC.__paint = function (c, b, fw, fh) {
      var r;
      try { r = _p.apply(this, arguments); } catch (e) { }
      try { paintReach(c, b, fw, fh); } catch (e2) { }
      return r;
    };
    TAC.__paint.__v61 = 1;
  }
  installPaint();

  /* ══ ③ 이동 — 배치 제한을 풀고, 닿지 않으면 닿는 데까지 ══════ */
  if (window.ACT && ACT.tacMove) {
    var _tm = ACT.tacMove;
    if (!_tm.__v61) {
      ACT.tacMove = function (gx, gy) {
        var b = B();
        if (!b || !b.tac || b.done) return _tm.apply(this, arguments);
        var h = b.tac.hero;
        if (gx === h.x && gy === h.y) return _tm.apply(this, arguments);
        /* 배치 구역(왼쪽 열 칸) 밖을 눌렀다 — 배치를 마치고 한 수로 친다 */
        if (!b.deployed && gx > (D().DEPLOY_W || 10) - 1) {
          b.deployed = 1;
        }
        /* 걸어간 뒤에는 배치가 끝난 것으로 본다 (예전에는 공격을 하기 전까지
           왼쪽 다섯 열에 갇혀 있었다) */
        var wasDeploy = !b.deployed;
        if (!wasDeploy && D().WALK_NEAR) {
          var R = {};
          try { R = TAC.reach() || {}; } catch (e) { R = {}; }
          var k = gx + ',' + gy;
          var reachable = R[k] !== undefined;
          if (!reachable) {
            var bestK = null, bestD = 1e9;
            Object.keys(R).forEach(function (kk) {
              var q = kk.split(','), dd = Math.abs(+q[0] - gx) + Math.abs(+q[1] - gy);
              if (dd < bestD) { bestD = dd; bestK = kk; }
            });
            if (bestK) {
              var bp = bestK.split(',');
              if (+bp[0] === h.x && +bp[1] === h.y) {
                try { toast('한 수에 닿지 않는다 · 이번 수에는 그 칸까지 걸을 수 없다'); } catch (e3) { }
                return;
              }
              try { toast('한 수에 닿지 않는다 · 닿는 데까지 걸어간다'); } catch (e2) { }
              return _tm.call(this, +bp[0], +bp[1]);
            }
          }
        }
        var out = _tm.apply(this, arguments);
        if (wasDeploy && b.tac && !b.done) {
          /* 배치 자리를 잡았으면 그대로 전투 이동으로 넘어간다 */
          setTimeout(function () {
            try { var bb = B(); if (bb && bb.tac && !bb.done && !bb.deployed) { bb.deployed = 1; render(); } } catch (e3) { }
          }, 260);
        }
        return out;
      };
      ACT.tacMove.__v61 = 1;
    }
  }

  /* ══ ④ 화면 정리 — 겹치는 칩·문구를 걷어 전장에 시선이 가게 ══ */
  function tidy() {
    var s = sc(); if (!s) return 0;
    var fld = s.querySelector('.btl2 .btlfield'); if (!fld) return 0;
    var n = 0;
    /* 위 정보 띠는 한 줄짜리 작은 판으로 (style-v61.css) */
    var ti = fld.querySelector('.v59tinfo');
    if (ti) { ti.classList.add('v61mini'); n++; }
    /* 전장 아래 겹겹이 붙던 안내 칩 줄 — 값은 남기고 화면에서만 감춘다 */
    var st = fld.querySelector('.tacstat');
    if (st) { st.classList.add('v61hide'); n++; }
    /* 끌어 보라는 안내는 처음 4초만 (v59 그대로) — 글자만 짧게 */
    var hint = fld.querySelector('.v59camhint');
    if (hint && hint.textContent !== '끌어서 둘러보기') { hint.textContent = '끌어서 둘러보기'; n++; }
    return n;
  }
  V61.tidy = tidy;

  /* 화면이 다시 그려질 때마다 한 번씩 (전투 화면일 때만) */
  (function tick61() {
    try { if (window.UI && UI.view === 'battle' && UI.battle) tidy(); } catch (e) { }
    setTimeout(tick61, 420);
  })();


  /* 전장 상자와 천 크기가 어긋나면(패널이 늦게 커지거나 배율이 풀리면) 한 번
     다시 그린다 — 어긋난 채로 두면 아래 두어 줄이 잘려 눌리지 않는다 */
  (function () {
    var last = 0;
    setInterval(function () {
      try {
        if (!(window.UI && UI.view === 'battle' && UI.battle && !UI.battle.done)) return;
        var b = UI.battle;
        if (busyNow() || b._tacWalk || b._tacAnim || b._tacGuestMove || b.waiting) return;
        var bx = box(); if (!bx) return;
        var cv = bx.querySelector('canvas.btlgrid'); if (!cv) return;
        var rh = bx.getBoundingClientRect().height || 0;
        var ch = parseFloat(cv.style.height) || 0;
        if (ch > 0 && rh > 0 && Math.abs(rh - ch) > 8 && Date.now() - last > 900
            && (b.__v61fixN || 0) < 3) {
          last = Date.now(); b.__v61fixN = (b.__v61fixN || 0) + 1;
          try { render(); } catch (e) { }
        }
      } catch (e2) { }
    }, 500);
  })();

  V61.facts = function () {
    var b = B();
    var F = window.V59F || {};
    return {
      ver: V61.VER,
      deployW: D().DEPLOY_W || 0,
      camFont: /^function\s*\(\s*\)\s*\{\s*\}$/.test(String(F.followCell).trim()),
      camStill: /^function\s*\(\s*\)\s*\{\s*\}$/.test(String(F.focusEnemy).trim()),
      frameOnce: String(F.framePlayer).indexOf('cam61Done') >= 0,
      reachCells: b ? Object.keys(reachGrid(b)).length : 0,
      walkNear: !!D().WALK_NEAR
    };
  };
  (function () {
    var s = document.createElement('style'); s.setAttribute('data-v61', '1');
    s.textContent = '/* v61 */';
    document.head.appendChild(s);
  })();
})();
