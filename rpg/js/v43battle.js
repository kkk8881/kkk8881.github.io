/* ── v43 · 2: 전장의 표적 · 진형 · 이름표 ──────────────────────
   · 적이 나만 노리지 않는다 — 동료·지원군·약한 후열까지 위협도와 체력을 따져 고른다
   · 전투를 열 때 아군 진형(앞줄·뒷줄·넓게)을 고르고, 칸을 서로 바꿀 수 있다
   · 적 이름표가 아군 체력 막대를 살짝 덮던 자리를 밀어 내 비켜 세운다 */
(function () {
  'use strict';
  var V43 = window.V43 = window.V43 || {};
  function BT() { return (window.UI && UI.battle) || null; }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /* ══ 1. 적의 표적 고르기 ═══════════════════════════════════ */
  /* 위협도: 때리는 힘 + (사제·약초꾼처럼 무리를 살리는 손이면 크게) */
  function threatOf(a) {
    var role = '', heal = 0, s = 0;
    try {
      var m = (window.COMPS && a && a.id) ? COMPS[a.id] : null;
      if (m) { role = String(m.role || ''); heal = m.heal || 0; }
    } catch (e) { }
    s = 8 + (a.atk || 0) * 1.15 + (a.def || 0) * 0.25;
    if (heal) s += 24;
    if (/사제|약초|비술|치유|성직/.test(role)) s += 16;
    if (a.kind === 'guest') s += 5;                 /* 지원군은 새로 온 얼굴이라 눈에 띈다 */
    return s;
  }
  /* 적이 (행, 열)에서 본 아군 한 사람의 값 */
  function cellScore(B, a, pos, hero) {
    var hpR = (a.maxHp ? a.hp / a.maxHp : 1);
    var s = threatOf(a);
    s += (1 - cl(hpR, 0, 1)) * 46;                  /* 약한 쪽을 노린다 */
    if (hpR <= 0.35) s += 14;
    if (a.retreated) s -= 40;
    if (a.panic) s -= 18;                           /* 겁먹은 이는 놓아 둔다 */
    var m = a.morale == null ? 64 : a.morale;
    if (m <= 25) s += 8;                            /* 무너진 사기는 더 쉽게 꺾인다 */
    /* 자리: 뒷줄(내 쪽에서 먼 쪽)에 선 약한 유닛이 좋은 먹잇감 */
    if (pos) {
      var back = pos.x <= 2;
      if (back) s += hpR < 0.6 ? 16 : 6;
      if (hero) {
        var d = Math.abs(pos.x - hero.x) + Math.abs(pos.y - hero.y);
        s += d === 1 ? 12 : 0;                      /* 이미 붙은 쪽은 마무리하기 쉽다 */
      }
    }
    return s;
  }
  V43.targetTable = function () {
    var B = BT(); if (!B || !B.tac) return [];
    var out = [];
    try {
      var patk = 12;
      try { patk = window.pAtk ? pAtk() : (window.eff ? eff().atk : 12); } catch (e) { }
      var hs = 16 + (patk || 12) * 0.8;
      if (B.tac.hero) hs += 6;
      out.push({ who: '나', kind: 'player', score: Math.round(hs), hp: G.hp, max: (window.hpMax ? hpMax() : G.hp) });
    } catch (e) { }
    (B.allies || []).forEach(function (a, i) {
      if (!a || a.hp <= 0 || a.retreated) return;
      var pos = B.tac.allies[i] || null;
      out.push({ who: a.name, kind: 'ally', i: i, score: Math.round(cellScore(B, a, pos, B.tac.hero)), hp: a.hp, max: a.maxHp });
    });
    return out;
  };
  /* battle.js 의 pickTarget 을 갈아 끼운다: 무작위 반반이 아니라 값으로 고른다 */
  function pickSmart() {
    var B = BT();
    if (!B) return { kind: 'player' };
    var table = V43.targetTable();
    if (!table.length) return { kind: 'player' };
    var sum = 0, i;
    for (i = 0; i < table.length; i++) { table[i].w = Math.max(1, table[i].score); sum += table[i].w; }
    var r = Math.random() * sum;
    for (i = 0; i < table.length; i++) {
      r -= table[i].w;
      if (r <= 0) {
        var t = table[i];
        if (t.kind === 'player') return { kind: 'player' };
        return { kind: 'ally', a: B.allies[t.i] };
      }
    }
    return { kind: 'player' };
  }
  try {
    if (window.pickTarget && !window.pickTarget.__v43) {
      var _pt = window.pickTarget;
      window.pickTarget = function () {
        try {
          var t = pickSmart();
          if (t && (t.kind === 'player' || (t.a && t.a.hp > 0))) return t;
        } catch (e) { }
        return _pt.apply(this, arguments);
      };
      window.pickTarget.__v43 = 1;
    }
  } catch (e) { }
  V43.targetFacts = function () { return { table: V43.targetTable(), on: !!(window.pickTarget && window.pickTarget.__v43) }; };
  /* 검사용: 여러 번 굴려 누가 얼마나 뽑히는지 */
  V43.rollTargets = function (n) {
    var out = {};
    for (var i = 0; i < (n || 100); i++) {
      var t = pickSmart();
      var k = t.kind === 'player' ? '나' : (t.a && t.a.name) || '동료';
      out[k] = (out[k] || 0) + 1;
    }
    return out;
  };

  /* ══ 2. 진형 ═══════════════════════════════════════════════ */
  var FORM = {
    front: { n: '앞줄', d: '동료가 나와 나란히 앞에 선다' },
    back: { n: '뒷줄', d: '동료가 나를 뒤에서 받쳐 준다' },
    wide: { n: '넓게', d: '동료가 위아래로 널리 서서 둘러싸이지 않는다' }
  };
  V43.FORM = FORM;
  V43.formation = 'front';
  function occMap(B) {
    var m = {};
    if (B.tac.hero) m[B.tac.hero.x + ',' + B.tac.hero.y] = 'h';
    (B.tac.allies || []).forEach(function (p, i) { if (p) m[p.x + ',' + p.y] = 'a' + i; });
    (B.tac.foes || []).forEach(function (p) { if (p) m[p.x + ',' + p.y] = 'f'; });
    return m;
  }
  function blocked(B, x, y) {
    try {
      var t = (window.TAC && TAC.ter) ? TAC.ter(x, y) : null;
      if (t && t.block) return true;
    } catch (e) { }
    if (x < 0 || y < 0 || x > 10 || y > 6) return true;
    return false;
  }
  function cellsFor(B, kind) {
    var h = B.tac.hero || { x: 1, y: 3 };
    var out = [];
    /* 가장자리 줄(0·6)은 그림 밖으로 나가 보여 쓰지 않는다 */
    var ys0 = [h.y, h.y - 1, h.y + 1, h.y - 2, h.y + 2, h.y - 3, h.y + 3, 1, 5, 2, 4, 3];
    var ys = [];
    ys0.forEach(function (y) { var v = cl(y, 1, 5); if (ys.indexOf(v) < 0) ys.push(v); });
    if (kind === 'front') {
      ys.forEach(function (y) { out.push({ x: cl(h.x + 1, 2, 3), y: y }); });
      ys.forEach(function (y) { out.push({ x: cl(h.x + 2, 3, 4), y: y }); });
    } else if (kind === 'back') {
      ys.forEach(function (y) { out.push({ x: cl(h.x - 1, 0, 1), y: y }); });
      ys.forEach(function (y) { out.push({ x: 0, y: y }); });
    } else {
      /* 넓게: 위아래로 벌리는 것이 먼저다 — 홀수는 왼쪽, 짝수는 오른쪽 */
      var alt = 0;
      ys.forEach(function (y) {
        out.push({ x: alt % 2 === 0 ? 0 : 2, y: y });
        out.push({ x: alt % 2 === 0 ? cl(h.x + 1, 1, 2) : 0, y: y });
        alt++;
      });
    }
    return out;
  }
  V43.setFormation = function (kind, quiet) {
    var B = BT();
    if (!B || !B.tac) return false;
    if (!FORM[kind]) return false;
    var occ = occMap(B);
    var cells = cellsFor(B, kind);
    var h = B.tac.hero || { x: 1, y: 3 };
    var taken = [];
    var used = { };
    (B.tac.allies || []).forEach(function (p) { if (p) used[p.x + ',' + p.y] = 1; });
    (B.allies || []).forEach(function (a, i) {
      var p = B.tac.allies[i]; if (!p) return;
      var home = p.x + ',' + p.y;
      var best = null, bestScore = -1e9;
      for (var k = 0; k < cells.length; k++) {
        var c = cells[k], key = c.x + ',' + c.y;
        if (occ[key] && key !== home) continue;
        if (blocked(B, c.x, c.y)) continue;
        if (used[key] && key !== home) continue;
        var sc;
        if (kind === 'wide') {
          /* 이미 선 사람과 가장 멀리 떨어지는 칸을 고른다 */
          var gap = 9;
          for (var t = 0; t < taken.length; t++) gap = Math.min(gap, Math.abs(taken[t].y - c.y));
          if (!taken.length) gap = Math.abs(c.y - h.y) + 1;
          sc = gap * 20 - Math.abs(c.y - h.y) * 2 - Math.abs(c.x - h.x);
        } else {
          sc = -Math.abs(c.y - h.y) * 2 - Math.abs(c.x - (kind === 'front' ? h.x + 1 : Math.max(0, h.x - 1)));
          sc -= (2 - Math.min(2, Math.abs(c.y - h.y))) * 16;   /* 나와 같은 줄에 붙어 서지 않게 */
          /* 앞줄·뒷줄은 앞사람과 따로 서게 */
          for (var t2 = 0; t2 < taken.length; t2++) {
            var gap2 = Math.min(2, Math.abs(taken[t2].y - c.y));
            sc -= (2 - gap2) * 14;                 /* 두 사람이 겹쳐 서지 않게 */
          }
        }
        if (sc > bestScore) { bestScore = sc; best = c; }
      }
      if (!best) return;
      delete occ[home];
      p.x = best.x; p.y = best.y; p.face = 1;
      occ[best.x + ',' + best.y] = 'a' + i;
      used[best.x + ',' + best.y] = 1;
      taken.push({ x: best.x, y: best.y });
    });
    V43.formation = kind;
    if (!quiet) { try { toast('진형 · ' + FORM[kind].n + ' — ' + FORM[kind].d); } catch (e) { } }
    try { render(); } catch (e) { }
    return true;
  };
  /* 칸 바꾸기: i, j 는 아군 번호, -1 은 나 */
  V43.swap = function (i, j) {
    var B = BT(); if (!B || !B.tac) return false;
    var A = i === -1 ? B.tac.hero : (B.tac.allies || [])[i];
    var C = j === -1 ? B.tac.hero : (B.tac.allies || [])[j];
    if (!A || !C) return false;
    var ax = A.x, ay = A.y;
    A.x = C.x; A.y = C.y; C.x = ax; C.y = ay;
    try { toast('자리를 바꿨다'); } catch (e) { }
    try { render(); } catch (e) { }
    return true;
  };
  V43.formFacts = function () {
    var B = BT();
    return {
      kind: V43.formation, bar: !!document.querySelector('.v43formbar'),
      allies: B && B.tac ? (B.tac.allies || []).map(function (p) { return { x: p.x, y: p.y }; }) : [],
      hero: B && B.tac ? { x: B.tac.hero.x, y: B.tac.hero.y } : null
    };
  };
  /* 전장 화면에 진형 줄을 붙인다 */
  function formBar(sc) {
    var B = BT();
    var old = sc.querySelector('.v43formbar');
    if (!B || B.done) { if (old && old.parentNode) old.parentNode.removeChild(old); return; }
    /* 진형은 첫 전장 그림이 서면 한 번 입혀 둔다 */
    if (B.tac && V43.formation && !B._v43formed) {
      B._v43formed = 1;
      try { V43.setFormation(V43.formation, true); return; } catch (e) { }
    }
    var host = sc.querySelector('.btl2 .btlpanel') || sc.querySelector('.btlpanel');
    if (!host) return;
    if (!old) {
      old = document.createElement('div');
      old.className = 'v43formbar';
      var hg = host.querySelector('.hgrid');
      if (hg && hg.parentNode === host) host.insertBefore(old, hg); else host.appendChild(old);
    }
    var allyN = (B.allies || []).filter(function (a) { return a.hp > 0; }).length;
    old.innerHTML = '<span class="v43flab">진형</span>' +
      Object.keys(FORM).map(function (k) {
        return '<button class="v43fb' + (V43.formation === k ? ' on' : '') + '" onclick="V43.setFormation(\'' + k + '\')">' + FORM[k].n + '</button>';
      }).join('') +
      '<button class="v43fb swapbtn" onclick="V43.swapPick()" title="동료와 칸을 바꾼다">칸 바꾸기</button>' +
      (allyN ? '' : '<span class="v43fno">동료가 없어 나 혼자 선다</span>');
  }
  window.ACT = (window.ACT = window.ACT || {});
  ACT.v43Form = function (k) { V43.setFormation(k); };
  /* 자리 바꾸기: 두 번 눌러 짝을 고른다 */
  V43.swapPick = function () {
    var B = BT(); if (!B || !B.tac) return;
    var n = (B.allies || []).length;
    if (!n) { toast('바꿀 동료가 없다'); return; }
    V43._swap = null;
    var h = '<h3>자리를 바꾼다</h3><p class="lead">먼저 한 사람을 고른다.</p><div class="v43swapgrid">';
    h += '<button class="btn sm" onclick="closeModal();V43.swapDo(-1)">나</button>';
    (B.allies || []).forEach(function (a, i) {
      h += '<button class="btn sm" onclick="closeModal();V43.swapDo(' + i + ')">' + (a.name || ('동료 ' + (i + 1))) + '</button>';
    });
    h += '</div><button class="btn ghost wide mt8" onclick="closeModal()">닫기</button>';
    try { modal(h); } catch (e) { }
  };
  V43.swapDo = function (i) {
    if (V43._swap == null) { V43._swap = i; V43.swapPick2(i); return; }
    var a = V43._swap; V43._swap = null;
    if (a === i) { toast('같은 사람이다'); return; }
    V43.swap(a, i);
  };
  V43.swapPick2 = function (first) {
    var B = BT(); if (!B || !B.tac) return;
    var h = '<h3>자리를 바꾼다</h3><p class="lead">누구와 자리를 바꿀까.</p><div class="v43swapgrid">';
    if (first !== -1) h += '<button class="btn sm" onclick="closeModal();V43.swapDo(-1)">나</button>';
    (B.allies || []).forEach(function (a, i) {
      if (i === first) return;
      h += '<button class="btn sm" onclick="closeModal();V43.swapDo(' + i + ')">' + (a.name || ('동료 ' + (i + 1))) + '</button>';
    });
    h += '</div><button class="btn ghost wide mt8" onclick="closeModal();V43._swap=null">닫기</button>';
    try { modal(h); } catch (e) { }
  };

  /* ══ 3. 이름표가 아군 체력 막대를 덮지 않게 밀어 낸다 ═════════ */
  function boxes(el) {
    return Array.prototype.map.call(el.querySelectorAll('.btl2 .bunits .unit'), function (u) {
      var bar = u.querySelector('.ubars');
      if (!bar) return null;
      var r = bar.getBoundingClientRect();
      if (!r.width) return null;
      return { ally: !u.classList.contains('foe'), x: r.left, y: r.top, w: r.width, h: r.height };
    }).filter(Boolean);
  }
  function overlap(a, b) {
    var w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
    var h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
    return (w > 0.6 && h > 0.6) ? { w: w, h: h } : null;
  }
  V43.pushPlates = function (sc) {
    var B = BT(); if (!B || B.done) return 0;
    sc = sc || document.getElementById('screen'); if (!sc) return 0;
    var fld = sc.querySelector('.btl2 .btlfieldin') || sc.querySelector('.btl2 .btlfield');
    if (!fld) return 0;
    var fb = fld.getBoundingClientRect();
    var bars = boxes(sc).filter(function (b2) { return b2.ally; });
    if (!bars.length) return 0;
    var plates = Array.prototype.slice.call(sc.querySelectorAll('.btl2 .btlnames .unm')).filter(function (p) {
      return p.style.display !== 'none';
    });
    var moved = 0;
    for (var pass = 0; pass < 3; pass++) {
      var any = 0;
      plates.forEach(function (p) {
        var pr = p.getBoundingClientRect();
        var rect = { x: pr.left, y: pr.top, w: pr.width, h: pr.height };
        for (var i = 0; i < bars.length; i++) {
          var o = overlap(rect, bars[i]);
          if (!o) continue;
          var ny = parseFloat(p.style.getPropertyValue('--nmy')) || 0;
          var nx = parseFloat(p.style.getPropertyValue('--nmx')) || 0;
          /* 막대 위로 밀어 올린다. 전장 위 끝에 닿으면 옆으로 비켜 세운다 */
          var lift = Math.ceil(o.h + 3);
          if (rect.y - lift < fb.top + 2) {
            p.style.setProperty('--nmx', (nx + (rect.x + rect.w / 2 > fb.left + fb.width / 2 ? -Math.ceil(rect.w * 0.55) : Math.ceil(rect.w * 0.55))) + 'px');
          } else {
            p.style.setProperty('--nmy', (ny - lift) + 'px');
          }
          pr = p.getBoundingClientRect();
          rect = { x: pr.left, y: pr.top, w: pr.width, h: pr.height };
          any++; moved++;
          if (moved > 90) break;
        }
      });
      if (!any) break;
    }
    return moved;
  };
  V43.plateFacts = function () {
    var B = BT(); if (!B) return { allyBarHits: 0, plates: 0 };
    var sc = document.getElementById('screen'); if (!sc) return { allyBarHits: 0, plates: 0 };
    var bars = boxes(sc).filter(function (b2) { return b2.ally; });
    var plates = Array.prototype.map.call(sc.querySelectorAll('.btl2 .btlnames .unm'), function (p) {
      if (p.style.display === 'none') return null;
      var r = p.getBoundingClientRect();
      return { x: r.left, y: r.top, w: r.width, h: r.height };
    }).filter(Boolean);
    var hits = 0;
    plates.forEach(function (p) { bars.forEach(function (b2) { if (overlap(p, b2)) hits++; }); });
    return { allyBarHits: hits, plates: plates.length, bars: bars.length };
  };
  try {
    if (window.VIEWS && VIEWS.battle && !VIEWS.battle.__v43form) {
      var _vb = VIEWS.battle;
      VIEWS.battle = function (sc) {
        var r = _vb.apply(this, arguments);
        try { formBar(sc); } catch (e) { }
        return r;
      };
      VIEWS.battle.__v43form = 1;
    }
  } catch (e) { }
  try {
    if (window.TAC && TAC.afterLayout && !TAC.afterLayout.__v43) {
      var _al = TAC.afterLayout;
      TAC.afterLayout = function (sc, b) {
        var r = _al.apply(this, arguments);
        try { V43.pushPlates(sc); } catch (e) { }
        return r;
      };
      TAC.afterLayout.__v43 = 1;
    }
  } catch (e) { }
  window.V43 = V43;
})();
