/* ── 전장 손맛 깊이(v32) ─────────────────────────────────────
   v31의 격자 자리 싸움 위에 네 가지를 얹는다.
   · 원거리: 활·석궁·지팡이·던지기·채찍은 사거리 안이면 걸어가지 않고 쏜다.
     사거리 칸과 조준선을 격자 위에 그려 준다.
   · 엄폐: 바위·나무 뒤에 선 적은 원거리 피해를 덜 받고, 사이에 낀 것도 막는다.
   · 지형 연계: 모닥불 곁은 불티(화상), 물웅덩이 곁은 젖음(불에 강하고 번개에 약하며 발이 느리다).
   · 사기: 맞고 쓰러지는 것을 보며 적의 용기가 꺾이고, 꺾인 적은 등을 돌려
     전장 밖으로 달아난다. 내 사기도 오르내리며 손끝의 힘에 영향을 준다.
   그리고 이름표·체력 막대가 겹치지 않도록 자리를 다듬는다. */
(function () {
  'use strict';
  var TAC = window.TAC = window.TAC || {};
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function es(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function B() { return UI.battle; }
  function busy() {
    var b = B();
    return !!(b && (b._pendingEnemy || b._pendingFoe || b._guestBusy || b._tacWalk || b._tacAnim));
  }

  /* ══ 1. 원거리 사거리 ══════════════════════════════════ */
  var SHOT = {
    '활': '활을 쏘았다', '석궁': '석궁을 쏘았다', '지팡이': '지팡이에서 빛이 뻗었다',
    '투척도': '던져 맞혔다', '채찍': '채찍이 뻗었다', '사슬': '사슬이 날아갔다', '창': '창을 내질렀다'
  };
  function weapon() {
    var id = G && G.equip ? G.equip.weapon : null;
    return (id && window.ITEMS && ITEMS[id]) || null;
  }
  function heroRange() {
    var it = weapon();
    var r = it && it.range ? it.range : 1;
    if (r <= 1 && it && /활|석궁/.test(it.cat || '')) r = 3;
    var out = clamp(Math.round(r), 1, 5);
    /* v57: 안개·밤에는 멀리 보이지 않아 사거리가 한 칸 줄어든다(최소 2칸) */
    if (out > 1 && window.V57 && V57.rangeMod) {
      try { out = Math.max(2, out + V57.rangeMod()); } catch (e) { }
    }
    return out;
  }
  function shotName() {
    var it = weapon();
    return (it && SHOT[it.cat]) || '멀리서 노렸다';
  }
  TAC.heroRange = heroRange;
  /* 사거리 안 칸 (거리 2부터) */
  function rangedCells(b) {
    var out = [], t = b && b.tac; if (!t) return out;
    var R = heroRange(), h = t.hero;
    for (var y = 0; y < 5; y++) for (var x = 0; x < 7; x++) {
      var d = Math.abs(x - h.x) + Math.abs(y - h.y);
      if (d >= 2 && d <= R) out.push({ x: x, y: y, d: d });
    }
    return out;
  }

  /* ══ 2. 엄폐 ══════════════════════════════════════════ */
  function terName(x, y) { var t = TAC.ter ? TAC.ter(x, y) : null; return t ? t.n : ''; }
  function isWall(x, y) { var t = TAC.ter ? TAC.ter(x, y) : null; return !!(t && t.block && t.cover); }
  function coverOf(c) {
    if (!c) return 0;
    if (isWall(c.x, c.y)) return 1;
    return (isWall(c.x + 1, c.y) || isWall(c.x - 1, c.y) || isWall(c.x, c.y + 1) || isWall(c.x, c.y - 1)) ? 1 : 0;
  }
  /* 두 칸 사이를 지나는 칸들 (끝점 제외) */
  function between(a, b) {
    var out = [], x0 = a.x, y0 = a.y, x1 = b.x, y1 = b.y;
    var dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    var sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx - dy, guard = 0;
    while ((x0 !== x1 || y0 !== y1) && guard++ < 20) {
      var e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
      if (x0 === x1 && y0 === y1) break;
      out.push({ x: x0, y: y0 });
    }
    return out;
  }
  /* 원거리 피해에 붙는 몸가림 */
  function aimMod(b, fi) {
    var t = b && b.tac, fo = t && t.foes[fi];
    if (!fo) return { mul: 1, why: '' };
    var mul = 1, why = '';
    if (coverOf(fo)) { mul *= .78; why = '몸을 가려 덜 맞았다'; }
    var blocks = [];
    between(t.hero, fo).forEach(function (c) { if (isWall(c.x, c.y)) blocks.push(c); });
    if (blocks.length) {
      mul *= Math.pow(.85, Math.min(2, blocks.length));
      why = (why ? why + ' · ' : '') + (terName(blocks[0].x, blocks[0].y) || '가림것') + '에 가렸다';
    }
    return { mul: mul, why: why };
  }
  TAC.aim = function () { var b = B(); return aimMod(b, (b && b.target) || 0); };

  /* ══ 3. 지형 연계: 불 · 물 ════════════════════════════ */
  function nearTer(c, kind) {
    if (!c) return 0;
    var n = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
    for (var i = 0; i < n.length; i++) {
      var t = TAC.ter ? TAC.ter(c.x + n[i][0], c.y + n[i][1]) : null;
      if (t && (t.burn && kind === 'fire')) return 1;
      if (t && t.n === '물웅덩이' && kind === 'water') return 1;
    }
    return 0;
  }
  function wetOf(b, c) { return nearTer(c, 'water'); }
  TAC.wet = function () { var b = B(); return b && b.tac ? wetOf(b, b.tac.hero) : 0; };
  /* 젖은 몸: 불에 강하고 번개에 약하며 발이 느리다 */
  TAC.moveMod = function () { return TAC.wet() ? -1 : 0; };
  /* 주문 피해에 지형을 얹는다 (data-magic.js가 부른다) */
  TAC.spellMod = function (s, b) {
    if (!s || !b || !b.tac) return 1;
    var fo = b.tac.foes[b.target || 0];
    if (!fo) return 1;
    var wet = wetOf(b, fo), fire = nearTer(fo, 'fire');
    if (s.elem === '불') return wet ? .55 : (fire ? 1.12 : 1);
    if (s.elem === '번개') return wet ? 1.45 : 1;
    if (s.elem === '얼음') return wet ? .8 : 1;
    return 1;
  };
  /* 적의 일격에 지형·사기를 얹는다 (battle.js가 부른다) */
  TAC.foeHit = function (f, mv, dmg, target) {
    var b = B(); if (!b || !b.tac || target.kind !== 'player') return dmg;
    var n = String((mv && mv.n) || '');
    var wet = TAC.wet(), fire = nearTer(b.tac.hero, 'fire');
    var mul = 1, note = '';
    if (/불|화염|불길|불티|용숨결|숨결/.test(n) && /불/.test(n)) {
      if (wet) { mul = .55; note = '물에 젖어 불이 약해졌다'; }
      else if (fire) { mul = 1.15; note = '모닥불 곁이라 더 뜨겁다'; }
    }
    if (/번개|전격|감전/.test(n) && wet) { mul = 1.4; note = '젖은 몸에 번개가 타고 흐른다'; }
    if (/물|파도|물결/.test(n) && wet) { mul = 1.15; note = '발이 잠겨 피할 수 없다'; }
    dmg = Math.max(1, Math.round(dmg * mul));
    if (note) pushLog(note + ' · ' + dmg + ' 피해', 'foe');
    /* 맞으면 내 사기도 준다 */
    moraleP(-Math.max(2, Math.round(dmg / Math.max(20, hpMax()) * 55)), '');
    return dmg;
  };

  /* ══ 4. 사기 ══════════════════════════════════════════ */
  var MOR = {};
  function initMorale(b) {
    if (!b) return;
    if (b.morale == null) b.morale = 62;
    (b.foes || []).forEach(function (f) {
      if (f.morale == null) {
        var base = 52 + (f.lv || 1) * 1.6 + (f.rank === '강적' ? 12 : f.rank === '일반' ? 0 : 18);
        f.morale = clamp(Math.round(base), 38, 96);
      }
    });
  }
  function worst(a, c) { return a < c ? a : c; }
  function panicLine(f) {
    var lines = [' 겁에 질려 뒷걸음질친다', ' 눈이 흔들린다', ' 고개를 돌려 달아날 곳을 본다', ' 다리가 풀린 듯 비틀거린다'];
    return (f.name || '적') + lines[Math.floor(Math.random() * lines.length)];
  }
  function moraleF(f, d, why) {
    if (!f || f.hp <= 0) return;
    if (f.morale == null) f.morale = 60;
    var was = f.morale;
    f.morale = clamp(f.morale + d, 0, 100);
    if (f.morale <= 0 && !f.panic) {
      /* v70: 사냥감(사냥 모드)은 등을 보이지 않는다 — 첫 사냥이 빈손으로 끝나지 않게 */
      if (window.UI && UI.battle && UI.battle.mode === 'hunt') { f.morale = 4; }
      else {
        f.panic = 1;
        pushLog('『' + f.name + '』' + jp(f.name, '이') + ' 겨눈 칼을 내리고 몸을 돌린다 · 사기가 무너졌다!', 'foe');
      }
    } else if (was > 22 && f.morale <= 22 && !f.panic && d < 0) {
      pushLog(panicLine(f) + ' · 사기가 흔들린다', 'sys');
    }
  }
  function moraleP(d, why) {
    var b = B(); if (!b) return;
    if (b.morale == null) b.morale = 62;
    var was = b.morale;
    b.morale = clamp(b.morale + d, 0, 100);
    if (was > 26 && b.morale <= 26) pushLog('내 손이 떨린다 · 사기가 가라앉았다', 'sys');
    if (was < 70 && b.morale >= 70) pushLog('가슴이 뜨거워진다 · 사기가 올랐다', 'me');
  }
  TAC.morale = function () { var b = B(); return { me: b ? Math.round(b.morale == null ? 62 : b.morale) : 0, foes: b && b.foes ? b.foes.map(function (f) { return { name: f.name, m: Math.round(f.morale == null ? 60 : f.morale), panic: !!f.panic, escaped: !!f.escaped }; }) : [] }; };
  TAC.scare = function (i, n) { var b = B(); if (b && b.foes[i]) moraleF(b.foes[i], n == null ? -60 : n, 'test'); };

  /* 맞은 적의 사기 · 내 사기 (hurtFoe 를 감싼다) */
  var _hurt = window.hurtFoe;
  if (_hurt && !_hurt.__v32) {
    window.hurtFoe = function (d) {
      var b = B();
      var idx = b && b.foes ? (b.target || 0) : -1;
      var f = idx >= 0 ? b.foes[idx] : null;
      var hp0 = f ? f.hp : 0;
      var r = _hurt.apply(null, arguments);
      if (f && b) {
        var lost = Math.max(0, hp0 - f.hp);
        if (lost > 0) {
          var frac = lost / Math.max(1, f.maxHp);
          var drop = -Math.round(frac * 150) - 2;
          var fl = TAC.flank ? TAC.flank() : null;
          if (fl && fl.back) drop -= 4;
          if (fl && fl.pincer) drop -= 3;
          moraleF(f, drop, 'hit');
          if (f.hp > 0 && hp0 > f.maxHp * .3 && f.hp <= f.maxHp * .3) moraleF(f, -8, 'low');
          if (f.hp <= 0) {
            moraleP(9, 'down');
            (b.foes || []).forEach(function (o) { if (o !== f && o.hp > 0) moraleF(o, -11, 'witness'); });
          }
        }
      }
      return r;
    };
    window.hurtFoe.__v32 = 1;
  }

  /* 내 사기가 손끝과 몸에 붙는다 */
  var _pd = window.playerDmg;
  if (_pd && !_pd.__v32) {
    window.playerDmg = function () {
      var r = _pd.apply(null, arguments);
      var b = B();
      if (b && b.tac) {
        var m = b.morale == null ? 62 : b.morale;
        var k = m >= 80 ? 1.09 : m >= 60 ? 1.0 : m >= 40 ? .95 : m >= 25 ? .9 : .84;
        r.d = Math.max(1, Math.round(r.d * k));
        var fo = b.tac.foes[b.target || 0];
        if (m >= 80 && fo && fo.panic) r.d = Math.round(r.d * 1.1);
      }
      return r;
    };
    window.playerDmg.__v32 = 1;
  }
  var _pdef = window.pDef;
  if (_pdef && !_pdef.__v32) {
    window.pDef = function () {
      var d = _pdef.apply(null, arguments);
      var b = B();
      if (b && b.tac) {
        var m = b.morale == null ? 62 : b.morale;
        if (m >= 80) d += 1; else if (m < 25) d -= 1;
      }
      return d;
    };
    window.pDef.__v32 = 1;
  }

  /* ══ 5. 원거리 공격 (걸어가지 않고 쏜다) ══════════════ */
  var _atk = ACT.bAttack;
  if (_atk && !_atk.__v32) {
    ACT.bAttack = function () {
      var b = B();
      if (!b || !b.tac || b.done) return _atk.apply(this, arguments);
      if (busy() || b.waiting) return _atk.apply(this, arguments);
      var R = heroRange();
      if (R <= 1) return _atk.apply(this, arguments);
      var fi = (b.target || 0), fo = b.tac.foes[fi], f = (b.foes || [])[fi];
      if (!fo || !f || f.hp <= 0) return _atk.apply(this, arguments);
      var d = Math.abs(fo.x - b.tac.hero.x) + Math.abs(fo.y - b.tac.hero.y);
      /* v70: 대각선 1칸도 붙은 것으로 본다 (칼로 칠 자리) */
      var touchD = Math.max(Math.abs(fo.x - b.tac.hero.x), Math.abs(fo.y - b.tac.hero.y));
      if (d <= 1 || touchD <= 1) return _atk.apply(this, arguments);          /* 붙어 있으면 칼로 */
      if (d > R) { toast('사거리 밖이다 · ' + R + '칸까지 닿는다'); return; }
      if (b.tac.mv >= 1) { toast('이번 수에는 이미 움직였다 · 다음 수에 쏠 수 있다'); return; }
      var am = aimMod(b, fi), r = playerDmg();
      var dmg = Math.max(1, Math.round(r.d * am.mul));
      b.deployed = 1; b.tac.mv = 1;
      hurtFoe(dmg);
      pushLog(shotName() + '! ' + f.name + '에게 ' + dmg + ' 피해' + (r.crit ? ' (급소!)' : '') +
        (am.why ? ' · ' + am.why : ''), 'me');
      if (window.aliveFoes && !aliveFoes().length) { winBattle(); return; }
      turnEnd();
    };
    ACT.bAttack.__v32 = 1;
  }
  /* 사거리 안의 적을 노리기만 해도 조준선을 보여 준다 */
  TAC.aimLine = function () {
    var b = B(); if (!b || !b.tac) return [];
    var fo = b.tac.foes[b.target || 0]; if (!fo) return [];
    return between(b.tac.hero, fo).map(function (c) { return terName(c.x, c.y); });
  };

  /* ══ 6. 이름표·막대 겹침 회피 ════════════════════════ */
  /* v34: 이름표를 '발밑'이 아니라 '제 몸의 체력 막대 바로 위'에 붙인다.
     그래야 이름표가 제 몸에서 떨어져 떠다니지 않고, 막대를 덮지도 않는다.
     겹칠 때는 ①한 칸 위 ②반 칸 옆 ③한 칸 위·옆 순서로 실제로 놓아 보고,
     체력 막대(아군·적 모두)와 앞서 놓은 이름표·아군 이름을 건드리지 않는 자리
     가운데 제자리에서 가장 가까운 곳을 고른다. */
  function layoutPlates(sc) {
    var L = sc.querySelector('.btl2 .btlnames'); if (!L) return;
    var items = Array.prototype.slice.call(L.children).filter(function (p) {
      return p.style.display !== 'none';
    }).map(function (p) {
      p.style.setProperty('--nmx', '0px');
      p.style.setProperty('--nmy', '0px');
      return { u: null, p: p };
    });
    if (!items.length) return;
    function rectOf(p) { var r = p.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }
    function hit(a, b2) {
      if (!a.w || !b2.w) return false;
      return !(a.x + a.w + 1 <= b2.x || b2.x + b2.w + 1 <= a.x ||
        a.y + a.h + 1 <= b2.y || b2.y + b2.h + 1 <= a.y);
    }
    function area(a, b2) {
      var w = Math.min(a.x + a.w, b2.x + b2.w) - Math.max(a.x, b2.x);
      var h = Math.min(a.y + a.h, b2.y + b2.h) - Math.max(a.y, b2.y);
      return w > 0 && h > 0 ? w * h : 0;
    }
    /* 피해야 할 것: 모든 유닛의 체력 막대와 아군·나의 이름 */
    var obstacles = [];
    Array.prototype.forEach.call(sc.querySelectorAll('.btl2 .bunits .unit .ubars'), function (e) {
      var q = e.getBoundingClientRect();
      if (q.width && getComputedStyle(e).opacity !== '0') obstacles.push({ x: q.left, y: q.top, w: q.width, h: q.height });
    });
    Array.prototype.forEach.call(sc.querySelectorAll('.btl2 .unit .untop, .btl2 .unit.ally .unm, .btl2 .unit.me .unm'), function (e) {
      var q = e.getBoundingClientRect();
      if (q.width && getComputedStyle(e).display !== 'none') obstacles.push({ x: q.left, y: q.top, w: q.width, h: q.height });
    });
    /* v37: 몸에 붙은 작은 딱지(표적·다음 수·기진맥진·달아남·꼬리표)도 이름표가 덮지 않게 한다.
       예전에는 '표적' 딱지가 이름표 밑에 반쯤 깔렸다. */
    Array.prototype.forEach.call(sc.querySelectorAll('.btl2 .unit .tgtmark, .btl2 .unit .utag, .btl2 .unit .tacmark, .btl2 .unit .stagchip, .btl2 .unit .panicmark'), function (e) {
      var q = e.getBoundingClientRect();
      if (q.width && q.height && getComputedStyle(e).display !== 'none' && getComputedStyle(e).opacity !== '0') obstacles.push({ x: q.left, y: q.top, w: q.width, h: q.height });
    });
    var fld = sc.querySelector('.btl2 .btlfieldin');
    var fb = fld ? fld.getBoundingClientRect() : null;
    var stt = sc.querySelector('.btl2 .tacstat');
    var sb = stt ? stt.getBoundingClientRect() : null;
    var lowEdge = fb ? fb.bottom : 1e9;
    if (fb && sb && sb.top > fb.top + 20) lowEdge = Math.min(lowEdge, sb.top);
    var foeUnits = Array.prototype.slice.call(sc.querySelectorAll('.btl2 .bunits .unit.foe'));
    var placed = [];
    items.forEach(function (o) {
      var base = rectOf(o.p); if (!base.w) return;
      /* 제 몸의 체력 막대 바로 위를 제자리로 삼는다 */
      var fi = +o.p.getAttribute('data-fi');
      var u = foeUnits[fi];
      var bx = 0, by = 0;
      if (u) {
        var ur = u.getBoundingClientRect();
        if (ur.width) {
          /* v37: 제 몸 위에 붙은 딱지(표적 등)까지 재고 그 위에 이름표를 얹는다 */
          var uTop = ur.top;
          var tg = u.querySelector('.tgtmark, .utag');
          if (tg) {
            var tr = tg.getBoundingClientRect();
            if (tr.width && tr.height && getComputedStyle(tg).display !== 'none') uTop = Math.min(uTop, tr.top);
          }
          bx = Math.round((ur.left + ur.width / 2) - (base.x + base.w / 2));
          by = Math.round((uTop - 3 - base.h) - base.y);
        }
      }
      /* 전투 시작 직후 유닛이 아직 걸어오는 중이면 잰 값이 어긋난다 → 그럴 땐 제자리(발밑) 기준으로 */
      if (!isFinite(bx) || Math.abs(bx) > ((fb && fb.width ? fb.width : 400) * .14)) bx = 0;
      if (!isFinite(by) || by > 0 || by < -((fb && fb.height ? fb.height : 600) * 1.2)) by = 0;
      var sy = Math.round(base.h + 3), sx = Math.round(base.w * 0.32);
      /* ① 막대 바로 위 ②한 칸씩 위로 ③발밑(몸 아래) ④조금 옆으로 */
      var cands = [[bx, by]];
      [1, 2, 3, 4, 5, 6, 7, 8].forEach(function (k) { cands.push([bx, by - k * sy]); });
      cands.push([bx, 0], [bx, sy], [bx, sy * 2]);
      cands.push([bx + sx, by], [bx - sx, by], [bx + sx * 2, by], [bx - sx * 2, by]);
      [1, 2, 3].forEach(function (k) {
        cands.push([bx + sx, by - k * sy], [bx - sx, by - k * sy]);
      });
      var best = null, bestScore = 1e9, bestRect = null;
      cands.forEach(function (c0) {
        var nx = c0[0], ny = c0[1];
        o.p.style.setProperty('--nmx', nx + 'px');
        o.p.style.setProperty('--nmy', ny + 'px');
        var r = rectOf(o.p);
        /* 전장 밖·아래 띠 밖으로 나가면 안으로 밀어 넣는다 */
        if (fb && fb.width) {
          if (r.x + r.w > fb.right - 2) { nx -= Math.ceil(r.x + r.w - (fb.right - 2)); }
          else if (r.x < fb.left + 2) { nx += Math.ceil(fb.left + 2 - r.x); }
          if (r.y + r.h > lowEdge - 2) ny -= Math.ceil(r.y + r.h - (lowEdge - 2));
          else if (r.y < fb.top + 2) ny += Math.ceil(fb.top + 2 - r.y);
          if (nx !== c0[0] || ny !== c0[1]) {
            o.p.style.setProperty('--nmx', nx + 'px');
            o.p.style.setProperty('--nmy', ny + 'px');
            r = rectOf(o.p);
          }
        }
        var score = 0;
        obstacles.forEach(function (q) { if (hit(r, q)) score += 1200 + area(r, q); });
        placed.forEach(function (q) { if (hit(r, q)) score += 1000 + area(r, q); });
        /* 제 몸에 붙는 쪽을 좋게 본다 (위·아래 모두 몸에 붙은 것으로 센다) */
        var dy0 = (ny > 0) ? Math.abs(ny) * .8 : Math.abs(ny - by) * .45;
        score += Math.abs(nx - bx) * 1.3 + dy0;
        if (score < bestScore) { bestScore = score; best = [nx, ny]; bestRect = r; }
      });
      if (best) {
        o.p.style.setProperty('--nmx', best[0] + 'px');
        o.p.style.setProperty('--nmy', best[1] + 'px');
        /* v37: 고른 뒤 한 번 더 전장 안으로 밀어 넣는다 (글자가 늘거나 줄어
           폭이 바뀌면 오른쪽 끝에서 잘리던 일이 있었다) */
        var fr2 = rectOf(o.p);
        if (fb && fb.width && fr2.w) {
          var dx2 = 0, dy2 = 0;
          if (fr2.x + fr2.w > fb.right - 2) dx2 = -Math.ceil(fr2.x + fr2.w - (fb.right - 2));
          else if (fr2.x < fb.left + 2) dx2 = Math.ceil(fb.left + 2 - fr2.x);
          if (fr2.y + fr2.h > lowEdge - 2) dy2 = -Math.ceil(fr2.y + fr2.h - (lowEdge - 2));
          else if (fr2.y < fb.top + 2) dy2 = Math.ceil(fb.top + 2 - fr2.y);
          if (dx2 || dy2) {
            o.p.style.setProperty('--nmx', (best[0] + dx2) + 'px');
            o.p.style.setProperty('--nmy', (best[1] + dy2) + 'px');
            bestRect = rectOf(o.p);
          }
        }
      }
      placed.push(bestRect || rectOf(o.p));
    });
    /* v42: 여럿이 뭉친 좁은 전장에서는 골랐던 자리끼리도 남은 겹침이 있다.
       다 놓은 뒤 겹친 쌍을 찾아 위로 서로 밀어 내고(세 번까지),
       전장 밖으로 밀려 나가지 않게 다시 안으로 넣는다. */
    try {
      if (fb && fb.width) {
        for (var pass = 0; pass < 3; pass++) {
          var rects = items.map(function (o) { return rectOf(o.p); });
          var movedAny = false;
          for (var a = 0; a < items.length; a++) for (var b = a + 1; b < items.length; b++) {
            if (!hit(rects[a], rects[b])) continue;
            var pb = items[b].p;
            var cby = parseFloat(pb.style.getPropertyValue('--nmy')) || 0;
            var ovH = Math.min(rects[a].y + rects[a].h, rects[b].y + rects[b].h) - Math.max(rects[a].y, rects[b].y);
            cby -= (ovH + 3);
            pb.style.setProperty('--nmy', cby + 'px');
            rects[b] = rectOf(pb);
            movedAny = true;
          }
          for (var c = 0; c < items.length; c++) {
            var pc = items[c].p, rc = rects[c];
            var ny = parseFloat(pc.style.getPropertyValue('--nmy')) || 0;
            var nx = parseFloat(pc.style.getPropertyValue('--nmx')) || 0;
            var fx2 = 0, fy2 = 0;
            if (rc.x + rc.w > fb.right - 2) fx2 = -Math.ceil(rc.x + rc.w - (fb.right - 2));
            else if (rc.x < fb.left + 2) fx2 = Math.ceil(fb.left + 2 - rc.x);
            if (rc.y + rc.h > lowEdge - 2) fy2 = -Math.ceil(rc.y + rc.h - (lowEdge - 2));
            else if (rc.y < fb.top + 2) fy2 = Math.ceil(fb.top + 2 - rc.y);
            if (fx2 || fy2) {
              pc.style.setProperty('--nmx', (nx + fx2) + 'px');
              pc.style.setProperty('--nmy', (ny + fy2) + 'px');
              rects[c] = rectOf(pc);
              movedAny = true;
            }
          }
          if (!movedAny) break;
        }
      }
    } catch (e) { }
  }
  TAC.bars = function () {
    return Array.prototype.map.call(document.querySelectorAll('.btl2 .bunits .unit .ubars'), function (e) {
      var r = e.getBoundingClientRect();
      return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), shown: getComputedStyle(e).opacity !== '0' };
    }).filter(function (x) { return x.w > 0; });
  };
  TAC.plates = function () {
    var sc = document.getElementById('screen'); if (sc) layoutPlates(sc);
    return Array.prototype.map.call(Array.prototype.filter.call(document.querySelectorAll('.btl2 .btlnames .unm'), function (e) { return e.style.display !== 'none'; }), function (p) {
      var r = p.getBoundingClientRect(); return { t: p.textContent, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
    });
  };

  /* ══ 7. 화면 다듬기 ══════════════════════════════════ */
  function chips(sc, b) {
    var st = sc.querySelector('.btl2 .tacstat'); if (!st || !b || b.done) return;
    var add = [];
    var R = heroRange();
    if (R > 1) {
      var fo = b.tac && b.tac.foes[b.target || 0];
      var d = fo ? Math.abs(fo.x - b.tac.hero.x) + Math.abs(fo.y - b.tac.hero.y) : 9;
      add.push('<i class="on' + (d <= R ? ' reach' : ' far') + '">사거리 ' + R + (d <= R ? ' · 닿는다' : '') + '</i>');
      var am = aimMod(b, b.target || 0);
      if (d <= R && am.mul < .99) add.push('<i class="on cover">엄폐 −' + Math.round((1 - am.mul) * 100) + '%</i>');
    }
    if (TAC.wet()) add.push('<i class="on wet">물에 젖음 · 발이 느리다</i>');
    var m = b.morale == null ? 62 : b.morale;
    add.push('<i class="mor' + (m >= 75 ? ' up' : m <= 25 ? ' down' : '') + '">내 사기 ' + Math.round(m) + '</i>');
    var esc = (b.foes || []).filter(function (f) { return f.panic && f.hp > 0; }).length;
    if (esc) add.push('<i class="on rout">달아나는 적 ' + esc + '</i>');
    var old = st.querySelectorAll('.v32chip');
    Array.prototype.forEach.call(old, function (e) { e.parentNode.removeChild(e); });
    add.forEach(function (h) {
      var d2 = document.createElement('i');
      d2.className = 'v32chip';
      d2.innerHTML = h.replace(/^<i class="on ?/, '<i class="');
      st.appendChild(d2);
    });
  }
  function topMorale(sc, b) {
    var bar = sc.querySelector('.btl2 .btmorale'); if (!bar || !b) return;
    var m = b.morale == null ? 62 : b.morale;
    var fill = bar.querySelector('i');
    if (fill) { fill.style.width = Math.round(m) + '%'; }
    var tx = bar.querySelector('.mtx');
    if (!tx) { tx = document.createElement('span'); tx.className = 'mtx'; bar.appendChild(tx); }
    tx.textContent = m >= 80 ? '사기 높다' : m >= 55 ? '사기 보통' : m >= 30 ? '사기 흔들림' : '사기 무너짐';
  }
  function panicMarks(sc, b) {
    if (!b) return;
    Array.prototype.forEach.call(sc.querySelectorAll('.btl2 .unit.foe'), function (u, i) {
      var f = (b.foes || [])[i]; if (!f) return;
      var had = u.querySelector('.panicmark');
      if (f.hp > 0 && f.panic && !had) {
        var k = document.createElement('i'); k.className = 'panicmark'; k.textContent = '달아남';
        u.appendChild(k);
      } else if ((!f.panic || f.hp <= 0) && had) had.parentNode.removeChild(had);
    });
  }
  TAC.afterLayout = function (sc, b) {
    try { initMorale(b); } catch (e) { }
    try { layoutPlates(sc); } catch (e) { }
    /* 걸어와 자리를 잡는 동안 잰 값은 어긋난다 → 잠시 뒤 한 번 더 놓아 바로잡는다 */
    try {
      if (sc.__plT) clearTimeout(sc.__plT);
      sc.__plT = setTimeout(function () { try { layoutPlates(sc); } catch (e) { } }, 380);
    } catch (e) { }
    try { chips(sc, b); } catch (e) { }
    try { topMorale(sc, b); } catch (e) { }
    try { panicMarks(sc, b); } catch (e) { }
  };

  /* ══ 8. 격자 위에 사거리·조준선 그리기 ═══════════════ */
  TAC.__paint = function (c, b, fw, fh) {
    if (!b || b.done || !b.tac || !window.TAC || !TAC.pt) return;
    var R = heroRange();
    if (R > 1) {
      var cells = rangedCells(b);
      c.save();
      cells.forEach(function (q) {
        var p = TAC.pt(q.x + .5, q.y + .5, fw, fh);
        c.beginPath();
        c.arc(p.x, p.y, 2.1, 0, 6.2832);
        c.fillStyle = q.d === R ? 'rgba(246,208,140,.62)' : 'rgba(246,208,140,.34)';
        c.fill();
      });
      /* 지금 고른 적까지 조준선 */
      var fo = b.tac.foes[b.target || 0];
      if (fo) {
        var a = TAC.pt(b.tac.hero.x + .5, b.tac.hero.y + .5, fw, fh);
        var z = TAC.pt(fo.x + .5, fo.y + .5, fw, fh);
        var d = Math.abs(fo.x - b.tac.hero.x) + Math.abs(fo.y - b.tac.hero.y);
        c.setLineDash([4, 4]);
        c.lineWidth = 1.2;
        c.strokeStyle = d <= R ? 'rgba(250,214,150,.5)' : 'rgba(180,150,120,.22)';
        c.beginPath();
        c.moveTo(a.x, a.y - 40); c.lineTo(z.x, z.y - 34);
        c.stroke();
        c.setLineDash([]);
        /* 사이에 낀 바위·나무에 방패 표식 */
        between(b.tac.hero, fo).forEach(function (q) {
          if (!isWall(q.x, q.y)) return;
          var m = TAC.pt(q.x + .5, q.y + .5, fw, fh);
          c.fillStyle = 'rgba(120,150,110,.75)';
          c.beginPath(); c.arc(m.x, m.y, 3.4, 0, 6.2832); c.fill();
        });
      }
      c.restore();
    }
    /* 물에 젖은 칸 표시 (발밑 파란 테) */
    if (TAC.wet()) {
      var h = b.tac.hero, p2 = TAC.pt(h.x + .5, h.y + .5, fw, fh);
      c.save();
      c.strokeStyle = 'rgba(130,196,232,.6)'; c.lineWidth = 1.4;
      c.beginPath(); c.ellipse(p2.x, p2.y, 14, 5.5, 0, 0, 6.2832); c.stroke();
      c.restore();
    }
  };
})();
