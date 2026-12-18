/* ── v57 전장: 넓힌 격자(15×9) 위에서 · 적이 닿는 자리 보기 · 걸어가서 치기 ──
   주인님이 전투 화면에서 지적한 세 가지를 이 파일이 맡는다.

   ① 격자는 btl31.js 에서 15×9로 넓혔다(칸 수 77 → 135). 적은 오른쪽 세 줄에
      흩어 서고, 맨 오른쪽 한 줄은 등 뒤로 도는 길로 비워 둔다.
   ② 적을 짚으면(또는 '살피기') 그 적이 **이번 차례에 걸어갈 수 있는 칸**을
      주황 테로, **걸어간 뒤 칼이 닿는 위협 칸**을 붉은 빗금으로 격자 위에 깐다.
      다시 짚거나 빈 칸을 누르면 걷는다.
   ③ 공격은 사거리까지 실제로 걸어간 뒤에 친다 — 나·동료 모두. 적도 걸어온
      뒤에야 친다(닿지 않으면 허공을 치지 않는다). 겹침·순간이동이 없도록
      걸을 자리는 비어 있는 칸만 고른다. */
(function () {
  'use strict';
  var V57B = window.V57B = window.V57B || {};
  function B() { return window.UI ? UI.battle : null; }
  function key(x, y) { return x + ',' + y; }
  function T() { return window.TAC || null; }
  function grid() {
    var t = (T() && TAC.terrain) ? TAC.terrain() : null;
    if (!t || !t.length || !t[0]) return { w: 0, h: 0 };
    return { w: t[0].length, h: t.length };
  }
  function ter(x, y) { try { return TAC.ter(x, y) || {}; } catch (e) { return {}; } }
  function free(x, y) { try { return !!(TAC.pass && TAC.pass(x, y)); } catch (e) { return false; } }

  /* ══ 1. 적이 닿는 자리 — 걸어갈 칸과 위협 칸 ═════════════════ */
  V57B.stepOf = function (f) { return ((f && f.agi) || 6) >= 14 ? 3 : 2; };
  V57B.reachOf = function (f) {
    var mv = ((f && f.moves) || [])[0] || {}, n = String(mv.n || '');
    return /활|화살|쏜다|석궁|던진다|노래|주문|마법|불길|숨결/.test(n) ? 3 : 1;
  };
  V57B.scoutData = function (b, i) {
    if (!b || !b.tac) return null;
    var f = (b.foes || [])[i], fo = b.tac.foes[i];
    if (!f || !fo || f.hp <= 0) return null;
    var g = grid(), step = V57B.stepOf(f), rng = V57B.reachOf(f);
    var dist = {}, prev = {}, q = [[fo.x, fo.y]];
    dist[key(fo.x, fo.y)] = 0;
    var DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    while (q.length) {
      var c = q.shift(), d = dist[key(c[0], c[1])];
      if (d >= step) continue;
      for (var n = 0; n < DIRS.length; n++) {
        var dd = DIRS[n], nx = c[0] + dd[0], ny = c[1] + dd[1];
        if (nx < 0 || ny < 0 || nx >= g.w || ny >= g.h) continue;
        if (ter(nx, ny).block) continue;
        if (dd[0] && dd[1] && (!free(c[0] + dd[0], c[1]) || !free(c[0], c[1] + dd[1]))) continue;
        if (!free(nx, ny)) continue;
        if (dist[key(nx, ny)] !== undefined) continue;
        dist[key(nx, ny)] = d + 1; prev[key(nx, ny)] = key(c[0], c[1]);
        q.push([nx, ny]);
      }
    }
    var move = {}, threat = {};
    move[key(fo.x, fo.y)] = 0;
    Object.keys(dist).forEach(function (k) { move[k] = dist[k]; });
    Object.keys(move).forEach(function (k) {
      var p = k.split(','), mx = +p[0], my = +p[1];
      for (var y = 0; y < g.h; y++) for (var x = 0; x < g.w; x++) {
        var d = Math.abs(x - mx) + Math.abs(y - my);
        if (d < 1 || d > rng) continue;
        if (ter(x, y).block) continue;
        threat[key(x, y)] = 1;
      }
    });
    /* 지금 그 적이 설 수 있는 자리도 위협에서 덜어 낸다(내가 선 칸은 붉게 보인다) */
    var hero = b.tac.hero;
    return {
      i: i, name: f.shortName || f.name, step: step, rng: rng,
      move: move, threat: threat, from: { x: fo.x, y: fo.y },
      heroInThreat: !!threat[key(hero.x, hero.y)],
      heroInReach: dist[key(hero.x, hero.y)] !== undefined
    };
  };
  V57B.set = function (b, i) {
    var d = V57B.scoutData(b, i);
    if (!d) return null;
    b.v57scout = i; b.v57scoutData = d;
    try { render(); } catch (e) { }
    return d;
  };
  V57B.clear = function (b) {
    b = b || B(); if (!b) return;
    b.v57scout = null; b.v57scoutData = null;
    try { render(); } catch (e) { }
  };
  V57B.toggle = function (i) {
    var b = B(); if (!b || !b.tac || b.done) return null;
    if (b.v57scout === i) { V57B.clear(b); return null; }
    return V57B.set(b, i);
  };

  /* 적을 짚으면 표적이 되고, 한 번 더 짚으면 그 적의 닿는 자리를 보여 준다 */
  if (window.ACT && ACT.btlTarget && !ACT.btlTarget.__v57) {
    var _tg = ACT.btlTarget;
    ACT.btlTarget = function (i) {
      var r = _tg.apply(this, arguments);
      try { V57B.toggle(i); } catch (e) { }
      return r;
    };
    ACT.btlTarget.__v57 = 1;
  }
  if (window.ACT) {
    ACT.v57scout = function () {
      var b = B(); if (!b || !b.tac || b.done) return;
      V57B.toggle(b.target || 0);
    };
  }
  /* 빈 칸을 누르면 걷는다 (보던 자리도 함께 걷는다) */
  if (window.ACT && ACT.tacMove && !ACT.tacMove.__v57) {
    var _mv = ACT.tacMove;
    ACT.tacMove = function (x, y) {
      var b = B();
      try {
        if (b && b.v57scout != null) {
          var d = b.v57scoutData;
          if (d && d.move && d.move[key(x, y)] !== undefined && !(b.tac.hero.x === x && b.tac.hero.y === y)) {
            /* 적이 닿는 자리를 보던 중 그 칸을 짚으면 '그 자리로 걸어간다'가 먼저다 */
            b.v57scout = null; b.v57scoutData = null;
          } else {
            b.v57scout = null; b.v57scoutData = null;
          }
        }
      } catch (e) { }
      return _mv.apply(this, arguments);
    };
    ACT.tacMove.__v57 = 1;
  }

  /* ══ 2. 격자 위에 그리기 ═══════════════════════════════════ */
  function quad(c, x, y, fw, fh) {
    var a = TAC.pt(x, y, fw, fh), b2 = TAC.pt(x + 1, y, fw, fh),
      c2 = TAC.pt(x + 1, y + 1, fw, fh), d = TAC.pt(x, y + 1, fw, fh);
    c.beginPath();
    c.moveTo(a.x, a.y); c.lineTo(b2.x, b2.y); c.lineTo(c2.x, c2.y); c.lineTo(d.x, d.y);
    c.closePath();
  }
  if (window.TAC && TAC.__paint && !TAC.__paint.__v57) {
    var _paint = TAC.__paint;
    TAC.__paint = function (c, b, fw, fh) {
      try { _paint.apply(null, arguments); } catch (e) { }
      try { V57B.paintScout(c, b, fw, fh); } catch (e2) { }
    };
    TAC.__paint.__v57 = 1;
  }
  V57B.paintScout = function (c, b, fw, fh) {
    if (!b || b.done || b.v57scout == null || !b.v57scoutData) return;
    var sf = (b.foes || [])[b.v57scout];
    if (!sf || sf.hp <= 0) return;                 /* 쓰러진 적의 자리는 그리지 않는다 */
    var d = b.v57scoutData, g = grid();
    c.save();
    /* ① 걸어갈 수 있는 칸 — 주황 */
    Object.keys(d.move).forEach(function (k) {
      var p = k.split(','), x = +p[0], y = +p[1];
      quad(c, x, y, fw, fh);
      c.fillStyle = 'rgba(246,176,72,.14)'; c.fill();
      c.strokeStyle = 'rgba(250,198,110,.72)'; c.lineWidth = 1.3; c.stroke();
    });
    /* ② 칼이 닿는 위협 칸 — 붉은 빗금 */
    Object.keys(d.threat).forEach(function (k) {
      var p = k.split(','), x = +p[0], y = +p[1];
      if (d.move[k] !== undefined) return;
      quad(c, x, y, fw, fh);
      c.save(); c.clip();
      c.strokeStyle = 'rgba(226,86,62,.34)'; c.lineWidth = 1.2;
      var q0 = TAC.pt(x, y, fw, fh), q2 = TAC.pt(x + 1, y + 1, fw, fh);
      var w = q2.x - q0.x, h = q2.y - q0.y;
      for (var t = -h; t < w; t += 7) {
        c.beginPath(); c.moveTo(q0.x + t, q0.y + h); c.lineTo(q0.x + t + h, q0.y); c.stroke();
      }
      c.restore();
      quad(c, x, y, fw, fh);
      c.strokeStyle = 'rgba(232,96,68,.62)'; c.lineWidth = 1.3; c.stroke();
    });
    /* ③ 그 적이 선 칸 — 노란 테 */
    quad(c, d.from.x, d.from.y, fw, fh);
    c.strokeStyle = 'rgba(255,224,140,.95)'; c.lineWidth = 2; c.stroke();
    c.restore();
  };

  /* 공격하거나 수가 바뀌면 보던 자리를 걷는다 (죽은 적의 자리가 남지 않게) */
  if (window.ACT && ACT.bAttack && !ACT.bAttack.__v57b) {
    var _atk = ACT.bAttack;
    ACT.bAttack = function () {
      var b = B();
      try { if (b && b.v57scout != null) { b.v57scout = null; b.v57scoutData = null; } } catch (e) { }
      return _atk.apply(this, arguments);
    };
    ACT.bAttack.__v57b = 1;
  }
  if (window.endRound && !window.endRound.__v57b) {
    var _er = window.endRound;
    window.endRound = function () {
      var b = B();
      try { if (b) { b.v57scout = null; b.v57scoutData = null; } } catch (e) { }
      var r = _er.apply(this, arguments);
      try { if (b) V57B.deStack(b); } catch (e2) { }
      return r;
    };
    window.endRound.__v57b = 1;
  }
  /* 적이 다 걸은 뒤에도 겹침을 한 번 훑는다 */
  if (window.TAC && TAC.enter && !TAC.enter.__v57bstack) {
    var _en2 = TAC.enter;
    TAC.enter = function (next) {
      var b = B();
      if (!b || !b.tac || !next) return _en2.apply(this, arguments);
      return _en2.call(this, function () {
        try { V57B.deStack(b); } catch (e) { }
        try { next(); } catch (e) { }
      });
    };
    TAC.enter.__v57bstack = 1;
  }

  /* ══ 3. 안내 띠 — 살피기 · 이동 표시 ═══════════════════════ */
  if (window.TAC && TAC.afterLayout && !TAC.afterLayout.__v57b) {
    var _al = TAC.afterLayout;
    TAC.afterLayout = function (sc, b) {
      try { _al.apply(null, arguments); } catch (e) { }
      try { V57B.lay(sc, b); } catch (e2) { }
    };
    TAC.afterLayout.__v57b = 1;
  }
  V57B.lay = function (sc, b) {
    if (!sc || !b) return;
    /* 그리는 순간에도 두 사람이 같은 칸에 서 있지 않게 한 번 훑는다 */
    try { if (!b.done && b.tac) V57B.deStack(b, 1); } catch (e0) { }
    /* 살피기·등 뒤로 단추 */
    var hl = sc.querySelector('.btl2 .hline');
    if (hl && !b.done) {
      if (!hl.querySelector('.v57scoutbtn')) {
        var btn = document.createElement('button');
        btn.className = 'hlog v57scoutbtn';
        btn.textContent = '살피기';
        btn.onclick = function () { ACT.v57scout(); };
        hl.appendChild(btn);
      }
    }
    /* 지금 얻는 이로움에 이동·살피기 표식 */
    var st = sc.querySelector('.btl2 .tacstat');
    if (st) {
      Array.prototype.forEach.call(st.querySelectorAll('.v57mchip'), function (n) { n.parentNode.removeChild(n); });
      var add = '';
      if (!b.done && b.deployed && !b.waiting && b.tac) {
        add += '<i class="on ' + (b.tac.mv >= 1 ? 'moved' : 'movenow') + ' v57mchip">'
          + (b.tac.mv >= 1 ? '이동 마침 · 이번 수에 더 못 걷는다' : '이동 남음') + '</i>';
      }
      if (b.v57scout != null && b.v57scoutData) {
        var d = b.v57scoutData;
        add += '<i class="on scoutchip v57mchip">' + esc(d.name) + ' · 이동 ' + d.step + '칸 · 위협 ' + d.rng + '칸</i>';
        if (d.heroInThreat) add += '<i class="on danger v57mchip">내가 위협 안에 있다</i>';
      }
      if (add) st.insertAdjacentHTML('beforeend', add);
    }
  };
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* ══ 4. 동료도 적 옆까지 걸어가서 친다 ════════════════════ */
  /* 그 동료가 지금 그 적을 칠 수 있는가 (닿지 않으면 까닭을 돌려준다) */
  V57B.allyGap = function (b, i, tf) {
    if (!b || !b.tac || !tf) return null;
    var pa = b.tac.allies[i], a = (b.allies || [])[i];
    if (!pa || !a) return null;
    var fi = (b.foes || []).indexOf(tf), fo = b.tac.foes[fi];
    if (!fo) return null;
    if (Math.abs(pa.x - fo.x) + Math.abs(pa.y - fo.y) <= 1) return null;
    return josa(a.name, '은') + ' 적까지 닿지 못해 이번 수를 거른다';
  };
  /* 근접하는 적이 그 동료를 칠 수 있는가 (곁에 서 있어야 한다) */
  V57B.foeReachAlly = function (f, a) {
    var b = B(); if (!b || !b.tac || !a) return true;
    var fi = (b.foes || []).indexOf(f); if (fi < 0) return true;
    if (V57B.reachOf(f) > 1) return true;              /* 쏘는 적은 멀리서도 */
    var fo = b.tac.foes[fi]; if (!fo) return true;
    var ai = (b.allies || []).indexOf(a); if (ai < 0) return true;
    var pa = b.tac.allies[ai]; if (!pa) return true;
    return Math.abs(pa.x - fo.x) + Math.abs(pa.y - fo.y) <= 1;
  };
  function josa(n, k) {
    try { if (window.josa) return josa(n, k); } catch (e) { }
    var t = String(n || ''), c = t.charCodeAt(t.length - 1);
    if (!(c >= 0xAC00 && c <= 0xD7A3)) return t + (k === '은' ? '은(는)' : '이(가)');
    var has = ((c - 0xAC00) % 28) !== 0;
    return t + (k === '은' ? (has ? '은' : '는') : (has ? '이' : '가'));
  }
  function nearFoe(b, c) {
    for (var i = 0; i < (b.foes || []).length; i++) {
      var f = b.foes[i], fo = b.tac.foes[i];
      if (!f || !fo || f.hp <= 0) continue;
      if (Math.abs(c.x - fo.x) + Math.abs(c.y - fo.y) === 1) return 1;
    }
    return 0;
  }
  function nearestFoe(b, c) {
    var best = null, bd = 999;
    (b.foes || []).forEach(function (f, i) {
      var fo = b.tac.foes[i];
      if (!f || !fo || f.hp <= 0) return;
      var d = Math.abs(c.x - fo.x) + Math.abs(c.y - fo.y);
      if (d < bd) { bd = d; best = { i: i, fo: fo, d: d }; }
    });
    return best;
  }
  function pathToNear(b, from, tgt, step) {
    var g = grid();
    var dist = {}, prev = {}, q = [[from.x, from.y]];
    dist[key(from.x, from.y)] = 0;
    var DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    while (q.length) {
      var c = q.shift(), d = dist[key(c[0], c[1])];
      if (d >= step) continue;
      for (var n = 0; n < DIRS.length; n++) {
        var dd = DIRS[n], nx = c[0] + dd[0], ny = c[1] + dd[1];
        if (nx < 0 || ny < 0 || nx >= g.w || ny >= g.h) continue;
        if (ter(nx, ny).block) continue;
        if (dd[0] && dd[1] && (!free(c[0] + dd[0], c[1]) || !free(c[0], c[1] + dd[1]))) continue;
        if (!free(nx, ny)) continue;
        var k = key(nx, ny);
        if (dist[k] !== undefined) continue;
        dist[k] = d + 1; prev[k] = key(c[0], c[1]); q.push([nx, ny]);
      }
    }
    /* 목표에 인접한 칸 가운데 가장 가까운 곳 */
    var best = null;
    Object.keys(dist).forEach(function (k) {
      var p = k.split(','), x = +p[0], y = +p[1];
      if (Math.abs(x - tgt.x) + Math.abs(y - tgt.y) !== 1) return;
      if (!best || dist[k] < best.d) best = { k: k, d: dist[k] };
    });
    if (!best) return null;
    var out = [], k2 = best.k, guard = 0;
    while (k2 && guard++ < 20) {
      var pp = k2.split(',');
      out.unshift({ x: +pp[0], y: +pp[1] });
      k2 = prev[k2];
    }
    out.shift();
    return out.length ? out : null;
  }
  function allyEl(sc, i) {
    var list = sc.querySelectorAll('.btl2 .bunits .unit.ally:not(.me)');
    return list[i] || null;
  }
  function walkEl(sc, el, path, cb) {
    var box = sc.querySelector('.btl2 .btlfieldin'); if (!box || !el) { if (cb) cb(); return; }
    var fw = box.__ww || box.clientWidth || 360, fh = box.__wh || box.clientHeight || 420;
    el.style.transition = 'left .23s cubic-bezier(.35,.05,.25,1), bottom .23s cubic-bezier(.35,.05,.25,1)';
    var i = 0;
    function step() {
      if (i >= path.length) { if (cb) cb(); return; }
      var c = path[i++];
      var p = TAC.pt(c.x + 0.5, c.y + 0.5, fw, fh);
      el.style.left = (p.x / fw * 100).toFixed(2) + '%';
      el.style.bottom = (100 - p.y / fh * 100).toFixed(2) + '%';
      el.style.zIndex = 12 + Math.round(p.t * 40);
      setTimeout(step, 180);
    }
    step();
  }
  if (window.turnEnd && !window.turnEnd.__v57b) {
    var _te = window.turnEnd;
    window.turnEnd = function () {
      var b = B();
      if (!b || !b.tac || b.done || b._v57amove) return _te.apply(null, arguments);
      var sc = document.getElementById('screen');
      if (!sc) return _te.apply(null, arguments);
      var moves = [], claimed = {};
      (b.allies || []).forEach(function (a, i) {
        if (a.kind === 'guest' || a.hp <= 0 || a.retreated) return;   /* 손님은 btl31이 맡는다 */
        if (a.hunger != null && a.hunger < 15) return;                /* 굶은 짐승은 말을 듣지 않는다 */
        if (a.loyalty != null && a.loyalty < 25) return;
        var pa = b.tac.allies[i]; if (!pa) return;
        if (nearFoe(b, pa)) return;
        var tgt = nearestFoe(b, pa); if (!tgt) return;
        /* v59: 동료의 발놀림 — 한 수에 한 칸 더 */
        var stepAl = 3 + ((window.V59 && V59.allyStep) ? V59.allyStep(a) : 0);
        var path = pathToNear(b, pa, tgt.fo, stepAl);
        if (!path || !path.length) return;
        var lastK = key(path[path.length - 1].x, path[path.length - 1].y);
        if (claimed[lastK]) return;              /* 다른 동료가 먼저 그 칸을 잡았다 */
        claimed[lastK] = 1;
        moves.push({ i: i, path: path, pa: pa });
      });
      if (!moves.length) return _te.apply(null, arguments);
      b._v57amove = 1;
      var left = moves.length;
      moves.forEach(function (m, n) {
        setTimeout(function () {
          var el = allyEl(sc, m.i);
          walkEl(sc, el, m.path, function () {
            var last = m.path[m.path.length - 1];
            m.pa.x = last.x; m.pa.y = last.y;
            if (--left === 0) {
              b._v57amove = 0;
              try { V57B.deStack(b); } catch (e) { }
              try { render(); } catch (e) { }
              setTimeout(function () { try { _te.apply(null, arguments); } catch (e) { } }, 160);
            }
          });
        }, n * 120);
      });
      return;
    };
    window.turnEnd.__v57b = 1;
  }

  /* 같은 칸에 둘이 서면(걷는 도중 자리가 엇갈린 경우) 한 명을 빈 옆 칸으로 비켜 세운다 */
  V57B.deStack = function (b, silent) {
    b = b || B(); if (!b || !b.tac) return 0;
    var g = grid(), used = {}, moved = 0;
    var all = [];
    (b.tac.foes || []).forEach(function (f, i) {
      if (b.foes && b.foes[i] && b.foes[i].hp <= 0) return;
      all.push({ k: 'foe', o: f });
    });
    (b.tac.allies || []).forEach(function (a, i) {
      if (b.allies && b.allies[i] && b.allies[i].hp <= 0) return;
      all.push({ k: 'ally', o: a });
    });
    all.push({ k: 'hero', o: b.tac.hero });
    all.forEach(function (u) {
      var k = key(u.o.x, u.o.y);
      if (!used[k]) { used[k] = 1; return; }
      /* 겹쳤다 — 빈 옆 칸을 찾아 비켜 세운다 */
      function freeStackCell(nx, ny) {
        if (nx < 0 || ny < 0 || nx >= g.w || ny >= g.h) return false;
        if (ter(nx, ny).block) return false;
        if (used[key(nx, ny)]) return false;
        var occ = false;
        (b.tac.foes || []).forEach(function (f) { if (f.x === nx && f.y === ny) occ = true; });
        (b.tac.allies || []).forEach(function (a2) { if (a2.x === nx && a2.y === ny) occ = true; });
        if (b.tac.hero.x === nx && b.tac.hero.y === ny) occ = true;
        return !occ;
      }
      var DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
      for (var n = 0; n < DIRS.length; n++) {
        var nx = u.o.x + DIRS[n][0], ny = u.o.y + DIRS[n][1];
        if (!freeStackCell(nx, ny)) continue;
        u.o.x = nx; u.o.y = ny; used[key(nx, ny)] = 1; moved++;
        return;
      }
      /* ?v=66: 이웃 여덟 칸이 모두 막힌 좁은 자리(전투가 붙은 한가운데)에서는
         둘레 2~6칸까지 넓혀 가장 가까운 빈 칸으로 비켜 세운다.
         예전에는 갈 곳이 없으면 그대로 겹친 채 남아 자동 전투 검사와 실제
         전장에서 두 몸이 한 칸에 포개졌다. */
      for (var rad = 2; rad <= 6; rad++) {
        for (var dy = -rad; dy <= rad; dy++) {
          for (var dx = -rad; dx <= rad; dx++) {
            if (Math.max(Math.abs(dx), Math.abs(dy)) !== rad) continue;
            var x2 = u.o.x + dx, y2 = u.o.y + dy;
            if (!freeStackCell(x2, y2)) continue;
            u.o.x = x2; u.o.y = y2; used[key(x2, y2)] = 1; moved++;
            return;
          }
        }
      }
    });
    if (moved && !silent) { try { render(); } catch (e) { } }
    return moved;
  };

  /* ══ 5. 검사에 답한다 ═════════════════════════════════════ */
  V57B.facts = function () {
    var b = B(), g = grid();
    var out = { w: g.w, h: g.h, scout: b ? b.v57scout : null };
    if (b && b.tac) {
      var cells = {};
      b.tac.foes.forEach(function (f) { cells[key(f.x, f.y)] = (cells[key(f.x, f.y)] || 0) + 1; });
      b.tac.allies.forEach(function (a) { cells[key(a.x, a.y)] = (cells[key(a.x, a.y)] || 0) + 1; });
      cells[key(b.tac.hero.x, b.tac.hero.y)] = (cells[key(b.tac.hero.x, b.tac.hero.y)] || 0) + 1;
      out.stack = Object.keys(cells).filter(function (k) { return cells[k] > 1; });
      out.here = { hero: [b.tac.hero.x, b.tac.hero.y], mv: b.tac.mv };
    }
    if (b && b.v57scoutData) {
      out.scoutN = Object.keys(b.v57scoutData.move).length;
      out.threatN = Object.keys(b.v57scoutData.threat).length;
    }
    return out;
  };
  V57B.scoutFacts = function (i) {
    var b = B(); if (!b || !b.tac) return null;
    var d = V57B.scoutData(b, i);
    return d ? { name: d.name, step: d.step, rng: d.rng,
      move: Object.keys(d.move), threat: Object.keys(d.threat),
      heroInThreat: d.heroInThreat } : null;
  };
  window.V57B = V57B;
})();
