/* ── v33: 이름표·아군 사기·동료 사연·마을 소동 ───────────────
   1) 전장 이름표: `들늑대 1 2`처럼 붙어 읽히던 것을 `들늑대 ① · 2단계`로
      갈라 읽히게 하고 글자를 키운다 (btl31.js·style-v33.css와 함께).
   2) 아군·동료의 사기: 크게 꺾이면 흔들리고 겁에 질려 손이 멈춘다.
   3) 동료의 사연: 영입한 지 며칠 지나면 저마다 작은 부탁을 꺼낸다.
   4) 마을 소동: 마을 안에서도 드물게 소매치기·무법자 소동이 벌어져
      경비병과 맞붙고 수배가 붙는다. 화면 밖에서도 경비병이 수배자를 잡는다.
   5) 새로 시작하면 동료 없이 혼자 선다 (기존 저장·연습은 건드리지 않는다). */
(function () {
  'use strict';
  var V33 = window.V33 = window.V33 || {};
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function day() { return (G && G.day) || 1; }
  function r1(v) { return Math.round(v * 10) / 10; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function B() { return window.UI && UI.battle; }
  function V27() { try { return window.V27; } catch (e) { return null; } }
  function W() { try { return (window.V27 && V27.world) ? V27.world() : null; } catch (e) { return null; } }

  /* ══ 1. 이름표의 차례 숫자 ═════════════════════════════ */
  var CIRC = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳';
  V33.ord = function (n) {
    n = Math.round(n);
    return (n >= 1 && n <= 20) ? CIRC.charAt(n - 1) : '(' + n + ')';
  };
  /* 이름표에 쓸 이름: 습격·검문처럼 무리 이름을 새로 붙였으면 그것을 쓴다 */
  V33.plateName = function (f) {
    if (!f) return '';
    var base = String(f.baseName || '').replace(/\s+\d+$/, '').trim();
    var sh = f.shortName ? String(f.shortName).trim() : '';
    if (sh && base && sh.indexOf(base) !== 0) return sh;
    if (sh) return sh;
    if (base) return base;
    return String(f.name || '').replace(/\s+\d+$/, '').trim();
  };
  V33.plateHtml = function (f) {
    var nm = V33.plateName(f);
    var n = (f && f.total > 1) ? (f.posIdx || 0) + 1 : 0;
    return '<span class="nmn">' + es(nm) + '</span>' +
      (n ? '<i class="nmo">' + V33.ord(n) + '</i>' : '') +
      '<em class="nml">' + (f.lv || 1) + '단계</em>';
  };

  /* ══ 2. 아군·동료의 사기 ═══════════════════════════════ */
  function allies() { var b = B(); return (b && b.allies) ? b.allies : []; }
  function pushLog(t, c) { try { if (window.pushLog && UI.battle) pushLog(t, c || 'sys'); } catch (e) { } }
  var FLINCH = ['손이 떨려 칼끝이 흔들린다', '숨을 몰아쉬며 뒤를 돌아본다', '다리에 힘이 풀린 듯 비틀거린다', '이를 악물고 버티지만 얼굴이 하얗다'];
  function initAllies(b) {
    if (!b) return;
    (b.allies || []).forEach(function (a) {
      if (a.morale == null) a.morale = a.kind === 'comp' ? 70 : 62;
      var cid = compUidOf(a);
      if (cid && window.G && G.bond && G.bond[cid]) a.morale = Math.min(100, a.morale + Math.min(12, (G.bond[cid].n || 0) * 3));
    });
  }
  function compUidOf(a) {
    if (!a) return '';
    if (a.kind !== 'comp') return '';
    var id = String(a.id || '');
    return id.indexOf('v27_') === 0 ? id : '';
  }
  V33.moraleAlly = function (a, d) {
    if (!a || a.hp <= 0) return;
    var was = a.morale == null ? (a.morale = 64) : a.morale;
    a.morale = cl(was + d, 0, 100);
    if (was > 30 && a.morale <= 30 && d < 0) pushLog(a.name + '의 ' + pick(FLINCH) + ' · 사기가 흔들린다', 'sys');
    if (was > 12 && a.morale <= 12 && d < 0 && !a.panic) {
      a.panic = 1;
      pushLog(J(a.name, '이') + ' 겁에 질렸다 · 더는 앞으로 나서지 못한다', 'sys');
      try { if (window.sfx) sfx('block', { gain: .5 }); } catch (e) { }
    }
    if (a.morale > 34 && a.panic) a.panic = 0;
  };
  /* 겁에 질린 동료는 이따금 손을 놓는다 */
  V33.allyHesitates = function (a) {
    if (!a || !a.morale) return false;
    if (a.morale > 15) return false;
    if (Math.random() > .55) return false;
    pushLog(J(a.name, '이') + ' 손을 놓고 뒤로 물러선다', 'sys');
    try { if (window.sfx) sfx('block', { gain: .4 }); } catch (e) { }
    return true;
  };
  /* 사기와 사연이 손끝에 붙는다 */
  V33.allyK = function (a) {
    var m = (a && a.morale != null) ? a.morale : 64;
    var k = m >= 85 ? 1.1 : m >= 60 ? 1.02 : m >= 40 ? .95 : m >= 22 ? .86 : .74;
    var cid = compUidOf(a);
    if (cid && G.bond && G.bond[cid]) k += Math.min(.1, (G.bond[cid].n || 0) * .025);
    return k;
  };
  /* 적을 쓰러뜨리면 아군의 사기가 오른다 */
  var _hurt = window.hurtFoe;
  if (_hurt && !_hurt.__v33) {
    window.hurtFoe = function (d) {
      var b = B(), f = b && b.foes ? b.foes[b.target || 0] : null;
      var hp0 = f ? f.hp : 0;
      var r = _hurt.apply(null, arguments);
      if (f && hp0 > 0 && f.hp <= 0) (b.allies || []).forEach(function (a) { if (a.hp > 0) V33.moraleAlly(a, 5); });
      return r;
    };
    window.hurtFoe.__v33 = 1;
  }
  /* 적 턴이 끝나면 아군이 얼마나 얻어맞았는지로 사기를 깎는다 */
  var _et = window.enemyTurn;
  if (_et && !_et.__v33) {
    window.enemyTurn = function () {
      var b = B();
      var snap = (b && b.allies ? b.allies : []).map(function (a) { return a.hp; });
      var r = _et.apply(null, arguments);
      try {
        if (!b) return r;
        initAllies(b);
        (b.allies || []).forEach(function (a, i) {
          var loss = Math.max(0, (snap[i] || 0) - a.hp);
          if (!loss && a.hp > 0) return;
          if (a.hp <= 0) {
            V33.moraleAlly(a, -40);
            (b.allies || []).forEach(function (o) { if (o !== a && o.hp > 0) V33.moraleAlly(o, -9); });
            pushLog(J(a.name, '이') + ' 쓰러졌다 · 아군의 사기가 가라앉는다', 'sys');
          } else {
            V33.moraleAlly(a, -Math.max(3, Math.round(loss / Math.max(1, a.maxHp) * 90)));
          }
        });
      } catch (e) { }
      return r;
    };
    window.enemyTurn.__v33 = 1;
  }
  /* 사기가 오를 때: 첫 수·치료·이김 */
  function allyFlinchMarks(sc, b) {
    if (!b) return;
    Array.prototype.forEach.call(sc.querySelectorAll('.btl2 .bunits .unit.ally:not(.me)'), function (u, i) {
      var a = (b.allies || [])[i];
      var old = u.querySelector('.v33flinch');
      if (old) old.parentNode.removeChild(old);
      u.classList.remove('v33low');
      if (!a || a.hp <= 0) return;
      var m = a.morale == null ? 64 : a.morale;
      if (m > 30) return;
      u.classList.add('v33low');
      var k = document.createElement('i');
      k.className = 'v33flinch' + (m <= 12 ? ' panic' : '');
      k.textContent = m <= 12 ? '겁먹음' : '흔들림';
      /* 이름표에 붙여 이름을 가리지 않는다: '세린 · 흔들림' */
      var nmEl = u.querySelector('.untop') || u.querySelector('.unm');
      if (nmEl) { k.textContent = '· ' + k.textContent; nmEl.appendChild(k); }
      else u.appendChild(k);
    });
  }
  if (window.TAC && TAC.afterLayout && !TAC.afterLayout.__v33) {
    var _after = TAC.afterLayout;
    TAC.afterLayout = function (sc, b) {
      var r = _after.apply(this, arguments);
      try { initAllies(b); allyFlinchMarks(sc, b); } catch (e) { }
      return r;
    };
    TAC.afterLayout.__v33 = 1;
  }
  V33.allyFacts = function () {
    var b = B();
    return b && b.allies ? b.allies.map(function (a) { return { name: a.name, kind: a.kind, hp: a.hp, morale: Math.round(a.morale == null ? 64 : a.morale), panic: !!a.panic }; }) : [];
  };

  /* ══ 3. 동료의 사연 · 작은 부탁 ════════════════════════ */
  function bond(cid) {
    if (!G.bond) G.bond = {};
    if (!G.bond[cid]) G.bond[cid] = { n: 0, since: day(), asked: 0, told: 0 };
    return G.bond[cid];
  }
  V33.bond = bond;
  function compRecs() {
    var out = [];
    (G.party || []).forEach(function (cid) {
      if (typeof cid !== 'string') return;
      var m = window.COMPS && COMPS[cid]; if (!m) return;
      var p = null;
      try {
        if (m.uid && V27() && V27.profileOf) p = V27.profileOf(m.uid);
        if (!p && window.G.comps && G.comps[cid] && G.comps[cid].uid && V27() && V27.profileOf) p = V27.profileOf(G.comps[cid].uid);
        if (!p && V27() && V27.world) {
          var w0 = V27.world();
          if (w0 && w0.npcs) Object.keys(w0.npcs).forEach(function (k) {
            if (!p && w0.npcs[k] && w0.npcs[k].name === m.name) p = w0.npcs[k];
          });
        }
      } catch (e) { p = null; }
      out.push({ cid: cid, m: m, p: p });
    });
    return out;
  }
  /* v34: 사연·부탁은 V34가 맡는다. 여기서는 그쪽으로 넘기고,
     없으면 최소한의 카드만 그린다 (예전 직업별 세 마디 표는 걷어냈다). */
  V33.askHtml = function (cid) {
    if (window.V34 && V34.askHtml) return V34.askHtml(cid);
    return '';
  };
  V33.listen = function (cid) { if (window.V34 && V34.listenAsk) V34.listenAsk(cid); };
  V33.give = function (cid) { if (window.V34 && V34.giveAsk) V34.giveAsk(cid); };
  V33.tales = function () { return ['hunter', 'woodman', 'herbalist', 'miner', 'smith', 'cook', 'trader', 'soldier', 'archer', 'priest', 'thief', 'adventurer', 'villager']; };
  var _nd = window.newDay;
  if (_nd && !_nd.__v33) {
    window.newDay = function () {
      var r = _nd.apply(this, arguments);
      try {
        var list = compRecs();
        list.forEach(function (x) {
          var b = bond(x.cid);
          if (!b.since) b.since = day();
          if (!b.wait) b.wait = day() + 1 + Math.floor(Math.random() * 2);
        });
        if (list.length) {
          var ready = list.filter(function (x) { var b = bond(x.cid); return b.wait <= day() && !(window.V34 && V34.askOf && V34.askOf(x.cid, x.p) && V34.askOf(x.cid, x.p).done); });
          if (ready.length && Math.random() < .8) toast(J(ready[0].m.name, '이') + ' 무언가 말하려 한다 · 일행 창에서 들어 준다');
        }
      } catch (e) { }
      return r;
    };
    window.newDay.__v33 = 1;
  }
  var _party = window.VIEWS && VIEWS.party;
  if (_party && !_party.__v33) {
    VIEWS.party = function (sc) {
      var r = _party.apply(this, arguments);
      try {
        var list = compRecs();
        if (!list.length) {
          sc.insertAdjacentHTML('beforeend',
            '<div class="pad"><div class="card"><h3>아직 혼자다</h3>' +
            '<div class="small">들판·마을에서 부탁을 들어주거나 값을 치러야 사람이 따라온다. 사흘마다 품삯을 물어야 한다.</div>' +
            '<div class="small mt4">· 사냥꾼은 말린 고기, 나무꾼은 목재, 약초꾼은 약초를 원한다.<br>· 행상인·기사는 마을 평판을 먼저 본다.</div></div></div>');
          return r;
        }
        var h = '<div class="pad"><div class="sechead"><span>동료의 사연</span></div>';
        list.forEach(function (x) { h += V33.askHtml(x.cid); });
        h += '</div>';
        sc.insertAdjacentHTML('beforeend', h);
      } catch (e) { }
      return r;
    };
    VIEWS.party.__v33 = 1;
  }
  /* ══ 4. 마을 소동: 소매치기 · 무법자 ═══════════════════ */
  var TC = null;
  function tcInit(sc) {
    if (!sc.__v33crime) sc.__v33crime = { phase: 'idle', t: 12 + Math.random() * 18, sc: sc };
    TC = sc.__v33crime;
    return TC;
  }
  function npcActors(sc) {
    var R = sc.__v27;
    return (R && R.npcs) ? R.npcs : [];
  }
  function spawnBad(sc) {
    var R = sc.__v27; if (!R) return null;
    var cand = R.npcs.filter(function (w) {
      if (!w || w.gone || w.a.hidden || w.a.w27gone) return false;
      if (w.town === 1 && w.state === 'work') return false;
      return /villager|merchant|traveller|herbalist|cook|pilgrim/.test(w.p.job || '');
    });
    var guard = R.npcs.filter(function (w) {
      if (!w || w.gone || w.a.hidden || w.a.w27gone) return false;
      return /soldier|archer/.test(w.p.job || '');
    })[0];
    if (!cand.length || !guard) return null;
    var vic = cand[Math.floor(Math.random() * cand.length)];
    var uid = 'v33bad|' + G.place + '|' + day();
    var sx = cl(vic.a.x + (vic.a.x < sc.W / 2 ? -9 : 9), 4, sc.W - 4);
    var sy = cl(vic.a.y + 5, 10, sc.H - 3);
    var a = {
      kind: 'npc', src: 'img/btl/raider.png', x: sx, y: sy, h: 1.76, dir: 1,
      wander: 0, speed: .8, moving: 0, phase: 0, home: { x: sx, y: sy },
      w27: 1, uid: uid, paint: (window.V27 && V27.npcPaint) || null
    };
    sc.actors.push(a);
    var it = {
      key: 'v33bad|' + uid, kind: 'npc', id: 'v33bad|' + uid, x: sx, y: sy, stand: 1.4, src: '',
      label: '수상한 사내', sub: '말을 건다', tone: '#f0cdc0', mini: false, w27: 1, follow: a, h: 1.76
    };
    sc.items.push(it);
    TC = TC || {};
    TC.bad = { a: a, it: it, uid: uid, name: '무법자 ' + (Math.random() < .5 ? '검은손' : '외팔이') };
    TC.vic = vic; TC.guard = guard;
    return TC.bad;
  }
  function moveTo(a, x, y, sp, dt) {
    var dx = x - a.x, dy = y - a.y, d = Math.hypot(dx, dy) || .001;
    if (d < .18) { a.moving = 0; return true; }
    var st = Math.min(d, sp * dt);
    a.x += dx / d * st; a.y += dy / d * st;
    a.moving = 1; a.phase = (a.phase || 0) + dt * 9;
    if (Math.abs(dx - dy) > .06) a.dir = (dx - dy) < 0 ? -1 : 1;
    try { if (window.GAIT) GAIT.gait(a, st); } catch (e) { }
    return false;
  }
  function endCrime(sc) {
    try {
      var C = sc.__v33crime;
      if (!C) return;
      if (C.bad) {
        C.bad.a.hidden = 1; C.bad.a.w27gone = 1;
        if (C.bad.it) C.bad.it.gone = 1;
      }
      C.phase = 'idle'; C.bad = null; C.vic = null; C.guard = null;
      C.t = 26 + Math.random() * 34;
    } catch (e) { }
  }
  V33.townTick = function (sc, dt) {
    if (!sc || sc.mode !== 'town' || !sc.__v27 || !sc.__v27.town) return;
    if (!G || G.battle || (UI.view !== 'region')) return;
    var C = tcInit(sc);
    C.t -= dt;
    if (C.phase === 'idle') {
      if (C.t > 0) return;
      if (G.flags['v33crime|' + G.place + '|' + day()]) { C.t = 30; return; }
      if (!window.V32) { C.t = 30; return; }
      if (Math.random() > .55) { C.t = 18 + Math.random() * 22; return; }
      var b = spawnBad(sc);
      if (!b) { C.t = 30; return; }
      G.flags['v33crime|' + G.place + '|' + day()] = 1;
      C.phase = 'walk'; C.t = 3.4;
      try { toast('저잣거리가 술렁인다 · 수상한 사내가 누군가의 뒤를 밟는다'); } catch (e) { }
      return;
    }
    var bad = C.bad; if (!bad) { endCrime(sc); return; }
    var ba = bad.a;
    if (C.phase === 'walk') {
      var v = C.vic;
      if (!v || v.gone) { endCrime(sc); return; }
      var arrived = moveTo(ba, v.a.x + .9, v.a.y + .3, 1.5, dt);
      if (arrived || C.t <= 0) {
        C.phase = 'rob'; C.t = 2.2;
        try {
          ISO.burst(v.a.x, v.a.y - .4, '#ffd27a', 8, .5);
          ISO.spark(v.a.x, v.a.y, .9, '#ffe9b0', 6, .7);
          sfx('coin', { gain: .7 });
        } catch (e) { }
        try {
          toast(J(bad.name, '이') + ' ' + (v.p.name || '주민') + '의 전대를 낚아챘다 · 저잣거리가 술렁인다');
          V32.npcCrime(bad.uid, G.place, 45, (v.p.name || '주민') + '의 전대를 털었다', bad.name);
          if (bad.it) bad.it.label = '수배자 ' + bad.name;
        } catch (e) { }
        v.a.fleeFrom = { x: ba.x, y: ba.y };
        try { v.state = 'flee'; v.t = 2.6; } catch (e) { }
      }
      return;
    }
    if (C.phase === 'rob') {
      if (C.guard && !C.guard.gone) moveTo(C.guard.a, ba.x + 1.1, ba.y + .2, 1.7, dt);
      if (!C.asked) {
        var pp = sc.party;
        if (pp && Math.hypot(pp.x - ba.x, pp.y - ba.y) < 4.0) { C.asked = 1; V33.crimePrompt(sc); }
      }
      if (C.t <= 0) { C.phase = 'fight'; C.t = 4.2; C.hits = 0; }
      return;
    }
    if (C.phase === 'fight') {
      var g = C.guard;
      if (g && !g.gone) {
        moveTo(g.a, ba.x + 1.0, ba.y, 1.2, dt);
        var d = Math.hypot(g.a.x - ba.x, g.a.y - ba.y);
        if (d < 1.8) {
          ba.moving = 0; g.a.moving = 0;
          ba.dir = ba.x < g.a.x ? 1 : -1; g.a.dir = g.a.x < ba.x ? 1 : -1;
          ba.swing = (ba.swing || 0) + dt; g.a.swing = (g.a.swing || 0) + dt;
          var hitT = Math.floor(ba.swing / .7);
          if (hitT > (C.hits || 0)) {
            C.hits = hitT;
            try {
              ISO.spark((ba.x + g.a.x) / 2, (ba.y + g.a.y) / 2, .9, '#ffd9a0', 8, .8);
              ISO.ring((ba.x + g.a.x) / 2, (ba.y + g.a.y) / 2, { r0: .2, r1: 1.1, c: '#ffc46a', a: .6, life: .3, w: 2 });
              sfx(pick(['sword', 'block', 'hit']), { gain: .55 });
            } catch (e) { }
            try { ba.recoil = .4; g.a.recoil = .4; } catch (e) { }
          }
        }
      }
      /* 가까이 있으면 한 번 물어본다 */
      if (!C.asked) {
        var p = sc.party;
        if (p && Math.hypot(p.x - ba.x, p.y - ba.y) < 4.0) {
          C.asked = 1;
          V33.crimePrompt(sc);
        }
      }
      if (C.t <= 0) {
        /* 누가 이기는가: 경비병이 대개 이기지만 무법자도 이따금 빠져나간다 */
        var guardWin = Math.random() < .62;
        C.phase = 'over'; C.t = 4;
        try {
          if (guardWin) {
            ba.hidden = 1; ba.w27gone = 1; if (bad.it) bad.it.gone = 1;
            try { if (window.V34 && V34.onCaught) V34.onCaught(bad.uid, '경비병'); } catch (e) { }
            try {
              var nw = V32.npcWanted(bad.uid);
              if (nw) { V32.crime(G.place, 4, '경비병에게 붙잡혔다', '(경비병)'); delete G.npcWanted[bad.uid]; }
            } catch (e) { }
            toast('경비병이 ' + J(bad.name, '을') + ' 붙잡아 끌고 갔다');
            ISO.burst(ba.x, ba.y - .4, '#c9b48c', 8, .35);
            sfx('doorClose', { gain: .5 });
          } else {
            C.phase = 'flee'; C.t = 3;
            g.a.down = 1; g.a.rot = -1.2;
            try { if (window.V34 && V34.onEscape) V34.onEscape(bad, G.place); } catch (e) { }
            toast(J(bad.name, '이') + ' 경비병을 눕히고 달아난다 · ' + ((REG[G.place] && REG[G.place].name) || '마을') + '에 수배가 붙었다');
            ISO.burst(g.a.x, g.a.y, '#c0503a', 10, .35);
            sfx('hit', { gain: .7 });
            setTimeout(function () { try { g.a.down = 0; g.a.rot = 0; } catch (e) { } }, 4200);
          }
        } catch (e) { }
      }
      return;
    }
    if (C.phase === 'flee') {
      var edge = ba.x < sc.W / 2 ? 1.5 : sc.W - 1.5;
      moveTo(ba, edge, cl(ba.y + 2, 6, sc.H - 3), 2.2, dt);
      if (C.t <= 0) { endCrime(sc); }
      return;
    }
    if (C.phase === 'over') {
      if (C.t <= 0) endCrime(sc);
      return;
    }
  };
  V33.crimePrompt = function (sc) {
    var C = sc.__v33crime; if (!C || !C.bad) return;
    var bad = C.bad;
    modal('<h3>저잣거리의 칼부림</h3>' +
      '<p class="lead">' + es(J(bad.name, '이')) + ' 경비병과 맞붙었소. 사람들이 좌판을 엎고 달아난다.<br>전대를 턴 자에게 이 마을의 수배가 붙었소.</p>' +
      '<div class="small">덤비면 그를 베어 넘길 수 있소. 넘기면 현상금이 나오지. 다만 목숨을 잃으면 아무것도 없다.</div>' +
      '<div class="grid2 mt10">' +
      '<button class="btn ember" onclick="closeModal();V33.badFight()">그 수배자를 덮친다</button>' +
      '<button class="btn ghost" onclick="closeModal()">모른 척 지나간다</button>' +
      '</div>');
  };
  V33.badFight = function () {
    var sc = window.SCENE, C = sc && sc.__v33crime;
    if (!C || !C.bad) { toast('이미 끝난 소동이다'); return; }
    var bad = C.bad;
    try {
      startBattle('bandit', { back: UI.view === 'region' ? 'region' : 'hunt', count: 1 });
      if (UI.battle) {
        UI.battle.v27 = { uid: bad.uid, name: bad.name, from: 'v33town' };
        if (window.btlRaidTitle) btlRaidTitle(bad.name, 'human');
        if (UI.battle.foe) UI.battle.foe.art = 'human';
      }
      bad.a.hidden = 1; bad.a.w27gone = 1; if (bad.it) bad.it.gone = 1;
      C.phase = 'idle'; C.t = 30; C.bad = null;
    } catch (e) { toast('칼을 뽑았지만 상대가 사라졌다'); }
  };
  /* 수상한 사내에게 말을 걸면 */
  if (window.npcOpen && !window.npcOpen.__v33) {
    var _npc = window.npcOpen;
    window.npcOpen = function (id, o) {
      var sid = String(id || '');
      if (sid.indexOf('v33bad|') === 0) {
        var uid = sid.replace(/^v33bad\|/, '');
        var nw = null; try { nw = window.V32 ? V32.npcWanted(uid) : null; } catch (e) { }
        modal('<h3>수상한 사내</h3>' +
          '<p class="lead">' + (nw ? '허리춤에 남의 전대가 매달려 있다. 눈이 마주치자 손이 칼자루로 간다.' : '사내가 낮게 웃는다. “무슨 일이오, 나그네.”') + '</p>' +
          (nw ? '<div class="warnbox mt8">이 마을 수배 · 현상금 ' + (V32.npcBounty ? V32.npcBounty(uid) : 40) + '금화</div>' : '') +
          '<div class="grid2 mt10">' +
          (nw ? '<button class="btn ember" onclick="closeModal();V33.badFight()">덮친다</button>' : '<button class="btn" onclick="closeModal()">길을 묻는다</button>') +
          '<button class="btn ghost" onclick="closeModal()">물러난다</button></div>');
        return;
      }
      return _npc.apply(this, arguments);
    };
    window.npcOpen.__v33 = 1;
  }
  /* 마을 화면을 떠나면 소동도 정리한다 */
  var _mount = window.ISO && ISO.mount;
  if (_mount && !_mount.__v33) {
    ISO.mount = function (o) {
      var sc = _mount.apply(ISO, arguments);
      try {
        if (sc && sc.mode === 'town') {
          var f = sc.onTick;
          sc.onTick = function (s, dt) {
            if (f) { try { f(s, dt); } catch (e) { } }
            try { V33.townTick(s, dt); } catch (e) { }
          };
        }
      } catch (e) { }
      return sc;
    };
    ISO.mount.__v33 = 1;
  }
  V33.crimeFacts = function () {
    var sc = window.SCENE, C = sc && sc.__v33crime;
    return C ? { phase: C.phase, bad: C.bad ? C.bad.name : '', uid: C.bad ? C.bad.uid : '', t: r1(C.t) } : null;
  };
  V33.spawnCrime = function () {
    var sc = window.SCENE; if (!sc || !sc.__v27) return false;
    var C = tcInit(sc);
    if (C.phase !== 'idle') return false;
    var b = spawnBad(sc);
    if (!b) return false;
    C.phase = 'walk'; C.t = 3.4;
    return true;
  };

  /* ══ 5. 화면 밖에서도 경비병이 수배자를 잡는다 ═════════ */
  V33.scanWanted = function () {
    var sc = window.SCENE;
    var R = sc && sc.__v27;
    if (!R || !R.npcs || !R.npcs.length || !window.V32) return 0;
    var wanted = [], guards = [];
    R.npcs.forEach(function (w) {
      if (!w || w.gone || w.a.w27gone) return;
      var nw = V32.npcWanted(w.p.uid);
      if (nw) { wanted.push(w); return; }
      if (/soldier|archer/.test(w.p.job || '') && !(w.rival || (w.p && window.isEnemy && isEnemy(w.p.faction, (window.V27 && V27.world && V27.world().home) || '')))) guards.push(w);
    });
    if (!wanted.length || !guards.length) return 0;
    var made = 0;
    wanted.forEach(function (w) {
      if (w.__v33arrest) return;
      var g = null, best = 1e9;
      guards.forEach(function (gg) {
        var d = Math.hypot(gg.a.x - w.a.x, gg.a.y - w.a.y);
        if (d < best) { best = d; g = gg; }
      });
      /* 화면 밖에서도: 멀어도 마을 안이면 경비병이 찾아 나선다 */
      if (!g || best > 30) return;
      w.__v33arrest = 1; made++;
      if (best < 12) {
        try { toast('경비병이 수배자 ' + J(w.p.name, '을') + ' 찾아 나선다'); } catch (e) { }
        try { g.a.state = 'engage'; } catch (e) { }
      }
      var hold = best > 12 ? 9000 : 5200;
      setTimeout(function () {
        try {
          var ww = W();
          if (!(ww && ww.recruited && ww.recruited[w.p.uid]) && !w.a.w27gone && V32.npcWanted(w.p.uid)) {
            w.a.hidden = 1; w.a.w27gone = 1;
            if (w.it) w.it.gone = 1;
            w.gone = 1;
            var nw2 = V32.npcWanted(w.p.uid);
            V32.crime(nw2.place, 6, '경비병에게 붙잡혔다', '(경비병)');
            delete G.npcWanted[w.p.uid];
            try { V27().facts && 0; } catch (e) { }
            toast('경비병이 ' + J(w.p.name, '을') + ' 붙잡아 끌고 갔다 · 현상금은 관청으로 들어갔다');
            try { ISO.burst(w.a.x, w.a.y, '#c9b48c', 8, .3); } catch (e) { }
          }
        } catch (e) { }
      }, hold);
    });
    return made;
  };
  function J(n, k) { try { if (window.josa) return josa(n, k); } catch (e) { } return n + (k || ''); }

  /* ══ 6. 현상금 게시판에 마을 수배자 ════════════════════ */
  var _bounty = window.VIEWS && VIEWS.bounty;
  if (_bounty && !_bounty.__v33) {
    VIEWS.bounty = function (sc) {
      var r = _bounty.apply(this, arguments);
      try {
        var w = (G && G.npcWanted) || {};
        var list = Object.keys(w).filter(function (k) { return w[k] && w[k].n > 0 && !(window.V34 && V34.isFugitive && V34.isFugitive(k)); });
        if (!list.length) return r;
        var h = '<div class="pad"><div class="card"><h3>마을에 수배가 붙은 자</h3>' +
          '<div class="small">이 마을에서 죄를 지은 자들이다. 제압해 넘기면 값이 나온다.</div>' +
          list.slice(0, 6).map(function (k) {
            var x = w[k];
            return '<div class="row between"><span>' + es(x.name || '이름 모를 자') + ' · ' + es((x.crimes && x.crimes[x.crimes.length - 1] && x.crimes[x.crimes.length - 1].what) || '죄목 모름') + '</span>' +
              '<b>' + (window.V32 && V32.npcBounty ? V32.npcBounty(k) : Math.round(x.n)) + '금화</b></div>';
          }).join('') + '</div></div>';
        sc.insertAdjacentHTML('beforeend', h);
      } catch (e) { }
      return r;
    };
    VIEWS.bounty.__v33 = 1;
  }

  /* ══ 7. 새로 시작하면 동료 없이 혼자 ═══════════════════ */
  /* 기존 저장·연습하기는 이 갈고리를 지나지 않는다 (새로 시작 흐름만 지난다) */
  function soloStart(k) {
    if (!window.ACT || !ACT[k]) return;
    var o = ACT[k];
    if (o.__v33solo) return;
    ACT[k] = function () {
      var r = o.apply(this, arguments);
      try {
        G.party = [];
        G.comps = {};
        G.wages = {};
        G.bond = {};
      } catch (e) { }
      return r;
    };
    ACT[k].__v33solo = 1;
  }
  soloStart('crStart'); soloStart('sfBegin');
  V33.soloCheck = function () {
    try { return { party: (G.party || []).slice(), comps: Object.keys(G.comps || {}) }; } catch (e) { return null; }
  };

  /* ══ 8. 전투 문구 다듬기 (battle.js가 부른다) ═══════════ */
  /* '방어구가 1을 받아냈다' → '방어구가 1만큼 막아냈다 · 남은 방어구 3' */
  V33.armorLine = function (who, ab, left) {
    var nm = String(who == null ? '' : who).trim();
    var s = (nm ? '『' + nm + '』의 ' : '') + '방어구가 ' + ab + '만큼 막아냈다' + (left != null ? ' · 남은 방어구 ' + Math.max(0, left) : '');
    return s;
  };
  V33.facts = function () {
    return {
      plates: typeof V33.plateHtml === 'function', bond: !!(G && G.bond), party: (G && G.party || []).length,
      crime: V33.crimeFacts(), tales: V33.tales().length
    };
  };
})();
