/* ── v40: 갑판 백병전만의 규칙 (《대항해시대》식 배 위 손맛) ──────────
   뭍의 격자 전투를 그대로 쓰던 갑판전에 바다·배의 규칙을 얹는다.
   · 난간: 배 양옆 가장자리 칸. 난간에 선 적을 밀어 바다로 떨어뜨린다.
   · 파도 흔들림: 한 수마다 갑판이 기운다 — 먼 곳(활·지팡이)은 덜 맞고
     가까운 곳(칼)은 더 들어간다.
   · 선장 1:1 결투: 적 선장과 단둘이 맞서면 서로 크게 주고받는다.
   · 화약통: 갑판에 놓인 통을 건드리면 곁에 선 모두가 휩쓸린다. */
(function () {
  'use strict';
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var V40 = window.V40 = window.V40 || {};
  function B() { return window.UI && UI.battle; }
  function onDeck(b) { return !!(b && b.v39deck); }
  function D(b) { b = b || B(); return b && b.v40deck; }
  function k(x, y) { return x + ',' + y; }

  /* ── 갑판 세우기: 난간·화약통·선장 ─────────────────── */
  function setup(b) {
    if (!b || b.v40deck || !onDeck(b) || !b.tac) return;
    var t = b.tac, W = t.w || 11, H = t.h || 7;
    var d = { rail: {}, barrels: [], wave: 0, duel: 0, pushed: 0, boom: 0 };
    /* 난간 = 배 양옆 가장자리 두 줄 */
    for (var y = 0; y < H; y++) { d.rail[k(0, y)] = 1; d.rail[k(W - 1, y)] = 1; }
    for (var x = 0; x < W; x++) d.rail[k(x, 0)] = 1;
    /* 화약통 둘: 비어 있는 가운데 칸 */
    var used = {};
    used[k(t.hero.x, t.hero.y)] = 1;
    (t.foes || []).forEach(function (f) { if (f) used[k(f.x, f.y)] = 1; });
    (t.allies || []).forEach(function (a) { if (a) used[k(a.x, a.y)] = 1; });
    var tries = 0;
    while (d.barrels.length < 2 && tries++ < 60) {
      var bx = 3 + Math.floor(Math.random() * Math.max(1, W - 6));
      var by = 1 + Math.floor(Math.random() * Math.max(1, H - 2));
      if (used[k(bx, by)]) continue;
      used[k(bx, by)] = 1;
      d.barrels.push({ x: bx, y: by, live: 1 });
    }
    /* 선장: 가장 튼튼한 적 하나 */
    var best = -1, bh = -1;
    (b.foes || []).forEach(function (f, i) {
      if (!f || f.hp <= 0) return;
      if ((f.maxHp || 0) > bh) { bh = f.maxHp || 0; best = i; }
    });
    d.captain = best;
    if (best >= 0 && b.foes[best]) {
      var f = b.foes[best];
      f.v40cap = 1;
      f.baseName = f.baseName || f.name;
      f.shortName = '적 선장';
      f.name = '적 선장 ' + (f.name || '').replace(/^해적 갑판병\s*/, '').replace(/^군선 수병\s*/, '').replace(/^상선 선원\s*/, '').replace(/^바다 괴물\s*/, '');
      f.atk = Math.round((f.atk || 8) * 1.12);
      f.maxHp = Math.round((f.maxHp || 20) * 1.25); f.hp = Math.min(f.hp, f.maxHp);
      f.moves = (f.moves || []).concat([{ n: '선장의 일격', t: 'atk', m: 1.22 }]);
    }
    b.v40deck = d;
    try {
      pushLog('갑판 가장자리가 난간이다 · 난간에 몰아 밀어 버릴 수 있다', 'sys');
      if (d.barrels.length) pushLog('갑판에 화약통이 놓여 있다 · 곁에서 터지면 모두 휩쓸린다', 'sys');
      if (best >= 0) pushLog('적 선장이 앞에 섰다 · 그와 단둘이 맞서면 결투가 열린다', 'foe');
    } catch (e) { }
  }
  V40.deckSetup = setup;

  /* 난간에 선 적 (내가 옆에 있다) */
  function pushTarget(b) {
    var d = D(b), t = b && b.tac;
    if (!d || !t) return null;
    var out = null;
    (b.foes || []).forEach(function (f, i) {
      var fo = t.foes[i];
      if (!f || f.hp <= 0 || !fo) return;
      if (!d.rail[k(fo.x, fo.y)]) return;
      if (Math.abs(fo.x - t.hero.x) + Math.abs(fo.y - t.hero.y) !== 1) return;
      out = { i: i, f: f, fo: fo };
    });
    return out;
  }
  V40.pushTarget = function () { return pushTarget(B()); };
  ACT.v40Push = function () {
    var b = B(), d = D(b);
    if (!b || !d || b.done) { toast('갑판 싸움이 아니다'); return; }
    var t = pushTarget(b);
    if (!t) { toast('난간에 선 적이 옆에 없다 · 먼저 난간 쪽으로 몰아라'); return; }
    if ((b.tac.mv || 0) >= 1) { toast('이번 수에는 이미 움직였다 · 다음 수에 민다'); return; }
    var ok = Math.random() < .58 + (window.eff ? cl((eff().agi || 6) * .012, 0, .18) : 0);
    b.tac.mv = 1;
    try { if (window.sfx) sfx('hit', { gain: .6 }); } catch (e) { }
    if (ok) {
      t.f.hp = 0; t.f.down = 1; t.f.escaped = 1;
      d.pushed++;
      try {
        pushLog('『' + t.f.name + '』' + jp(t.f.name, '을') + ' 난간 너머로 밀어냈다 · 바다로 떨어진다!', 'me');
      } catch (e) { }
      try { toast('난간 너머로 밀어냈다 · 첨벙, 바다로 떨어졌다'); } catch (e) { }
    } else {
      var dmg = Math.max(3, Math.round((window.eff ? eff().atk : 10) * .55));
      try { if (window.hurtFoe) { b.target = t.i; hurtFoe(dmg); } } catch (e) { }
      try { pushLog('밀었지만 버텼다 · ' + dmg + ' 피해', 'me'); } catch (e) { }
      try { toast('밀어냈지만 난간을 붙잡았다'); } catch (e) { }
    }
    try { render(); } catch (e) { }
    try { if (!t.f.hp && window.aliveFoes && !aliveFoes().length) { winBattle(); return; } } catch (e) { }
    try { turnEnd(); } catch (e) { }
  };

  /* ── 파도 흔들림 ─────────────────────────────── */
  function sway(b) {
    var d = D(b);
    if (!d || b.done) return;
    d.wave = (d.wave || 0) + 1;
    d.sway = Math.random() < .55;
    if (d.sway) {
      try { pushLog('파도가 갑판을 흔든다 · 발이 밀리고 먼 곳은 겨누기 어렵다', 'sys'); } catch (e) { }
    }
  }
  V40.deckSway = function () { sway(B()); };
  /* 먼 곳(원거리)은 파도에 덜 맞고, 붙어서 치는 칼은 더 들어간다 */
  try {
    if (window.playerDmg && !window.playerDmg.__v40sea) {
      var _pd = window.playerDmg;
      window.playerDmg = function () {
        var r = _pd.apply(null, arguments);
        try {
          var b = B(), d = D(b);
          if (d && b.tac) {
            var fo = b.tac.foes[b.target || 0], h = b.tac.hero;
            var dist = fo ? Math.abs(fo.x - h.x) + Math.abs(fo.y - h.y) : 1;
            var k2 = 1;
            if (d.sway) k2 *= (dist >= 2 ? .78 : 1.10);
            if (d.duel && (b.target || 0) === d.duel) k2 *= 1.20;
            if (fo && d.barrels.some(function (x) { return x.live && x.x === fo.x && x.y === fo.y; })) k2 *= 1.35;
            if (k2 !== 1) r.d = Math.max(1, Math.round(r.d * k2));
          }
        } catch (e) { }
        return r;
      };
      window.playerDmg.__v40sea = 1;
    }
  } catch (e) { }

  /* ── 선장 1:1 결투 ───────────────────────────── */
  function duelCheck(b) {
    var d = D(b);
    if (!d || d.captain == null || d.captain < 0) return;
    var t = b.tac, cap = t.foes[d.captain], f = b.foes[d.captain];
    if (!cap || !f || f.hp <= 0) { d.duel = 0; return; }
    var adj = Math.abs(cap.x - t.hero.x) + Math.abs(cap.y - t.hero.y) === 1;
    /* 다른 적이 곁에 붙어 있으면 결투가 아니다 */
    var others = 0;
    (b.foes || []).forEach(function (o, i) {
      if (i === d.captain || !o || o.hp <= 0) return;
      var fo = t.foes[i]; if (!fo) return;
      if (Math.abs(fo.x - t.hero.x) + Math.abs(fo.y - t.hero.y) <= 1) others++;
    });
    var was = d.duel;
    d.duel = (adj && others === 0) ? d.captain : 0;
    if (d.duel && !was) {
      try { pushLog('적 선장과 단둘이 맞선다 · 결투가 열렸다!', 'me'); } catch (e) { }
      try { toast('선장과 1:1 결투 · 서로 크게 주고받는다'); } catch (e) { }
      try { if (b.morale != null) b.morale = cl(b.morale + 4, 0, 100); } catch (e) { }
    }
  }
  V40.deckDuel = function () { var b = B(); if (b) duelCheck(b); return D(b) ? D(b).duel : 0; };

  /* ── 화약통 ─────────────────────────────────── */
  function boom(b, barrel) {
    var d = D(b); if (!d || !barrel || !barrel.live) return 0;
    barrel.live = 0;
    d.boom = (d.boom || 0) + 1;
    var t = b.tac, hit = 0;
    try { if (window.sfx) sfx('fire', { gain: .8 }); } catch (e) { }
    (b.foes || []).forEach(function (f, i) {
      var fo = t.foes[i];
      if (!f || f.hp <= 0 || !fo) return;
      if (Math.abs(fo.x - barrel.x) + Math.abs(fo.y - barrel.y) <= 1) {
        b.target = i;
        try { hurtFoe(14 + Math.floor(Math.random() * 6)); } catch (e) { }
        hit++;
      }
    });
    if (Math.abs(t.hero.x - barrel.x) + Math.abs(t.hero.y - barrel.y) <= 1) {
      var hd = 8 + Math.floor(Math.random() * 5);
      G.hp = Math.max(0, G.hp - hd);
      try { pushLog('화약통이 터져 내 몸에도 불티가 옮았다 · ' + hd + ' 피해', 'sys'); } catch (e) { }
      hit++;
    }
    try { pushLog('화약통이 터진다! 갑판이 울리고 곁에 선 자들이 휩쓸린다', 'sys'); } catch (e) { }
    try { toast('화약통이 터졌다 · 곁에 선 모두가 휩쓸렸다'); } catch (e) { }
    return hit;
  }
  /* 적이 화약통 곁에서 맞으면 통이 터진다 */
  try {
    if (window.hurtFoe && !window.hurtFoe.__v40sea) {
      var _hf = window.hurtFoe;
      window.hurtFoe = function (dmg) {
        var b = B(), d = D(b);
        var bx = null;
        try {
          if (d) {
            var fo = b.tac ? b.tac.foes[b.target || 0] : null;
            d.barrels.forEach(function (x) { if (x.live && fo && x.x === fo.x && x.y === fo.y) bx = x; });
          }
        } catch (e) { }
        var r = _hf.apply(this, arguments);
        if (bx) boom(b, bx);
        return r;
      };
      window.hurtFoe.__v40sea = 1;
    }
  } catch (e) { }

  /* 적의 일격에도 파도·결투가 붙는다 */
  try {
    if (window.TAC && TAC.foeHit && !TAC.foeHit.__v40sea) {
      var _fh = TAC.foeHit;
      TAC.foeHit = function (f, mv, dmg, target) {
        try {
          var b = B(), d = D(b);
          if (d && b.tac) {
            var h = b.tac.hero;
            var cap = d.duel && f && f.v40cap;
            var dist = f && b.tac.foes.indexOf(f) >= 0 ? null : null;
            if (cap) dmg = Math.max(1, Math.round(dmg * 1.20));
            if (d.sway && target && target.kind === 'player') dmg = Math.max(1, Math.round(dmg * 1.06));
          }
        } catch (e) { }
        return _fh.call(this, f, mv, dmg, target);
      };
      TAC.foeHit.__v40sea = 1;
    }
  } catch (e) { }

  /* 한 수마다 파도와 결투를 살핀다 */
  try {
    if (window.turnEnd && !window.turnEnd.__v40sea) {
      var _te = window.turnEnd;
      window.turnEnd = function () {
        try {
          var b = B();
          if (onDeck(b) && !b.done) { sway(b); duelCheck(b); }
        } catch (e) { }
        return _te.apply(this, arguments);
      };
      window.turnEnd.__v40sea = 1;
    }
  } catch (e) { }

  /* ── 갑판 화면: 난간·화약통 단추와 칩 ─────────────── */
  function deckBar(sc) {
    var b = B(), d = D(b);
    var old = sc && sc.querySelector('.v40dkbar');
    if (!d || !b || b.done) { if (old && old.parentNode) old.parentNode.removeChild(old); return; }
    var host = sc.querySelector('.btl2 .btlpanel') || sc.querySelector('.btlpanel');
    if (!host) return;
    var hg = host.querySelector('.hgrid');
    var tgt = pushTarget(b);
    if (!old) {
      old = document.createElement('div');
      old.className = 'v40dkbar';
      if (hg && hg.parentNode === host) host.insertBefore(old, hg);
      else host.appendChild(old);
    }
    old.innerHTML = '<span class="v40dklab">갑판</span>' +
      (tgt ? '<button class="v40dkb" onclick="A(\'v40Push\')"><i>⇱</i><b>난간으로 민다</b><s>' + es(tgt.f.name) + '을 바다로</s></button>' : '') +
      (d.duel ? '<span class="v40dkchip duel">선장 결투</span>' : '') +
      (d.sway ? '<span class="v40dkchip sway">파도 흔들림</span>' : '') +
      (d.barrels.some(function (x) { return x.live; }) ? '<span class="v40dkchip boom">화약통</span>' : '');
  }
  try {
    if (window.VIEWS && VIEWS.battle && !VIEWS.battle.__v40sea) {
      var _vb = VIEWS.battle;
      VIEWS.battle = function (sc) {
        var r = _vb.apply(this, arguments);
        try { if (onDeck(B())) { setup(B()); deckBar(sc); } } catch (e) { window.__v40seaUi = String(e && e.message || e); }
        return r;
      };
      VIEWS.battle.__v40sea = 1;
    }
  } catch (e) { }
  /* 화약통은 캔버스에 그린다 */
  try {
    var _p = window.TAC && TAC.__paint;
    if (_p && !_p.__v40sea) {
      window.TAC.__paint = function (c, b, fw, fh) {
        _p.apply(this, arguments);
        try { paintDeck(c, b, fw, fh); } catch (e) { }
      };
      window.TAC.__paint.__v40sea = 1;
    }
  } catch (e) { }
  function paintDeck(c, b, fw, fh) {
    var d = D(b);
    if (!d || !b.tac || !window.TAC || !TAC.pt) return;
    /* 난간 */
    c.save();
    c.strokeStyle = 'rgba(198,160,110,.55)';
    c.lineWidth = 1.6;
    Object.keys(d.rail).forEach(function (kk) {
      var p = kk.split(','), x = +p[0], y = +p[1];
      var q = TAC.cellQuad ? TAC.cellQuad(x, y, fw, fh) : null;
      if (!q) return;
      c.beginPath();
      c.moveTo(q[3].x, q[3].y);
      c.lineTo(q[2].x, q[2].y);
      c.stroke();
    });
    /* 화약통 */
    d.barrels.forEach(function (bb) {
      if (!bb.live) return;
      var p = TAC.pt(bb.x + .5, bb.y + .5, fw, fh);
      var r = Math.max(3, (fw || 360) * .011);
      c.beginPath(); c.ellipse(p.x, p.y - r * .6, r, r * .55, 0, 0, 6.2832);
      c.fillStyle = '#5a3a1c'; c.fill();
      c.strokeStyle = 'rgba(240,200,120,.7)'; c.lineWidth = 1; c.stroke();
      c.beginPath(); c.ellipse(p.x, p.y - r * .6, r * .55, r * .3, 0, 0, 6.2832);
      c.fillStyle = 'rgba(20,14,9,.85)'; c.fill();
    });
    c.restore();
  }

  V40.deckFacts = function () {
    var b = B(), d = D(b);
    if (!d) return { deck: false };
    return {
      deck: true, rail: Object.keys(d.rail).length, barrels: d.barrels.filter(function (x) { return x.live; }).length,
      captain: d.captain, duel: d.duel, sway: !!d.sway, pushed: d.pushed || 0, boom: d.boom || 0,
      bar: !!document.querySelector('.v40dkbar'), canPush: !!pushTarget(b),
      chips: Array.prototype.map.call(document.querySelectorAll('.v40dkchip'), function (e) { return e.textContent; })
    };
  };
  window.V40 = V40;
})();
