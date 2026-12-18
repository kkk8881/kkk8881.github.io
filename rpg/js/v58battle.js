/* ── v58 전장: 병장기 전술 · 명중률 · 방어구 내구도 · 사기 동요 ──
   《배틀 브라더스》·《워테일즈》 참고에서 주인님이 짚은 것들:

   ① 방패 올리기 · 차례 미루기(기다리기) — 매 수마다 수를 읽는 맛
   ② 무기별 고유 수 — 도끼 방패 부수기 · 둔기 중갑 부수기·차례 밀기
      · 창 창벽(다가오는 적 견제) · 단검 틈새 찌르기 · 검 겨루기
   ③ 명중률 — 정통으로 맞는가, 스치고 지나가는가. 적 방패·엄폐·등 뒤가
      모두 명중에 붙고, 방패를 부수면 확 올라간다
   ④ 방어구 내구도 — 깎이다 부서지면 그 뒤로 더 아프다
   ⑤ 사기 — 적 방패가 부서질 때, 아군·적이 쓰러질 때 오르내린다
   ⑥ 인접 교전에서 체력 막대와 딱지(기진맥진·표적)가 겹치던 것을 푼다 */
(function () {
  'use strict';
  var V58B = window.V58B = window.V58B || {};
  function D() { return window.V58D || {}; }
  function A() { return window.V58D || {}; }
  function B() { return window.UI ? UI.battle : null; }
  function V58() { return window.V58 || null; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function josa(n, k) {
    try { if (window.josa) return josa(n, k); } catch (e) { }
    return String(n == null ? '' : n) + (k === '은' ? '은' : k === '이' ? '이' : '을');
  }
  /* 받침에 따라 '으로/로', '이/가' */
  function ro(n) {
    var t = String(n || ''), c = t.charCodeAt(t.length - 1);
    if (!(c >= 0xAC00 && c <= 0xD7A3)) return '로';
    return ((c - 0xAC00) % 28) ? '으로' : '로';
  }
  function iga(n) {
    var t = String(n || ''), c = t.charCodeAt(t.length - 1);
    if (!(c >= 0xAC00 && c <= 0xD7A3)) return '이';
    return ((c - 0xAC00) % 28) ? '이' : '가';
  }
  function log(t, c) { try { pushLog(t, c || 'me'); } catch (e) { } }

  /* ══ 0. 한 판의 상태 ═══════════════════════════════════════ */
  V58B.ensure = function (b) {
    b = b || B(); if (!b) return null;
    if (!b.v58) b.v58 = { guard: 0, wait: 0, wall: 0, parry: 0, aim: 0, hits: {}, last: null, stand: 0, shove: 0 };
    var s = b.v58;
    if (!s.hits) s.hits = {};
    /* 적의 방패 — 사람 모양 적은 방패를 든다 */
    var F = D().FOE || {};
    (b.foes || []).forEach(function (f, i) {
      if (!f || f.hp <= 0) return;
      if (f.shieldHp === undefined) {
        var nm = String(f.art || '') + ' ' + String(f.name || '');
        var human = false;
        (F.art || []).forEach(function (a) { if (String(f.art || '') === a) human = true; });
        if (!human && /약탈|기사|해적|경비|병사|고블린|오크|해골/.test(nm)) human = true;
        if (human && (f.lv || 1) >= 2) {
          var hp = Math.round((F.hp || 10) + (F.hpPerLv || 2.4) * (f.lv || 1));
          f.shieldHp = hp; f.shieldMax = hp;
        } else { f.shieldHp = 0; f.shieldMax = 0; }
      }
    });
    return s;
  };

  /* ══ 1. 명중률 ════════════════════════════════════════════ */
  V58B.accOf = function (b, fi) {
    var ACC = D().ACC || {};
    b = b || B(); if (!b || !b.tac) return { acc: ACC.hero || 88, parts: {} };
    var f = (b.foes || [])[fi], fo = b.tac.foes[fi];
    if (!f || !fo) return { acc: ACC.hero || 88, parts: {} };
    var parts = {}, acc = ACC.hero || 88;
    /* 등 뒤·옆·협공 */
    var fl = (window.TAC && TAC.flank) ? TAC.flank() : null;
    if (fl) {
      if (fl.back) { parts['등 뒤'] = ACC.back || 12; acc += ACC.back || 12; }
      else if (fl.side) { parts['옆'] = ACC.side || 5; acc += ACC.side || 5; }
      if (fl.pincer) { parts['협공'] = ACC.pincer || 4; acc += ACC.pincer || 4; }
    }
    /* 적 방패 */
    if ((f.shieldHp || 0) > 0) { parts['적 방패'] = ACC.foeShield || -12; acc += ACC.foeShield || -12; }
    /* 엄폐 */
    try {
      if (window.TAC && TAC.aim) {
        var am = TAC.aim();
        if (am && am.mul < .9) { parts['엄폐'] = -6; acc -= 6; }
      }
    } catch (e) { }
    /* 날씨·때 */
    try {
      if (window.V57 && V57.env && V57.isShot && V57.isShot(b)) {
        var env = V57.env(), k = (env.heroRanged || 1) - 1;
        if (Math.abs(k) > .001) { parts['날씨'] = Math.round((ACC.ranged || -6) * k * 10) / 1; acc += (ACC.ranged || -6) * k * 10; }
      }
    } catch (e2) { }
    /* 재능 */
    try {
      if (V58()) {
        var hb = V58().hitBonus() * 100;
        if (hb) { parts['재능'] = Math.round(hb); acc += hb; }
        var wb = V58().waitBonus() * 100;
        if (b.v58 && b.v58.wait) { parts['겨룸'] = Math.round(ACC.wall ? 12 : 12); acc += 12; }
        if (b.v58 && b.v58.aim) { parts['겨눔'] = 16; acc += 16; }
      }
    } catch (e3) { }
    acc = clamp(Math.round(acc), ACC.min || 25, ACC.max || 97);
    return { acc: acc, parts: parts };
  };
  /* 한 번의 일격 — 정통인가, 스치는가 */
  V58B.roll = function (b, fi) {
    var r = V58B.accOf(b, fi);
    var roll = 1 + Math.floor(Math.random() * 100);
    return { acc: r.acc, parts: r.parts, roll: roll, hit: roll <= r.acc };
  };

  /* 내 일격: 명중이 낮으면 스친다 (피해 45%) */
  if (window.playerDmg && !window.playerDmg.__v58) {
    var _pd = window.playerDmg;
    window.playerDmg = function () {
      var r = _pd.apply(null, arguments);
      try {
        var b = B();
        if (!b || !b.tac) return r;
        var s = V58B.ensure(b);
        var fi = b.target || 0, f = (b.foes || [])[fi];
        if (!f) return r;
        var ACC = D().ACC || {};
        var roll = V58B.roll(b, fi);
        var who = 'hero';
        var hits = s.hits[f.uid || f.name] || 0;
        s.hits[f.uid || f.name] = hits + 1;
        /* 재능 — 피해·급소·적응 */
        if (V58()) {
          var dk = 1 + V58().dmgBonus();
          dk *= V58().adaptK(who, hits);
          if (s.wait) dk *= 1.10;                                 /* 차례 미루기 */
          if (s.aim) dk *= 1.10;                                  /* 겨눠 쏘기 */
          if (roll.parts && roll.parts['등 뒤'] && V58().backBonus()) dk *= 1.06;
          r.d = Math.max(1, Math.round(r.d * dk));
          var cb = V58().critBonus();
          if (cb && !r.crit && Math.random() < cb) { r.crit = 1; }
        }
        if (s.wait) { s.wait = 0; }
        if (s.aim) { s.aim = 0; }
        if (roll.hit) {
          if (r.crit) r.d = Math.round(r.d * 1.6);
        } else {
          r.d = Math.max(1, Math.round(r.d * (ACC.graze || .45)));
          r.graze = 1;
        }
        r.acc = roll.acc;
        s.last = { acc: roll.acc, hit: roll.hit, graze: !!r.graze, parts: roll.parts };
      } catch (e) { }
      return r;
    };
    window.playerDmg.__v58 = 1;
  }

  /* 공격 기록에 '스쳤다'를 남긴다 (원래 문장은 screens.js 가 만든다) */
  if (window.ACT && ACT.bAttack && !ACT.bAttack.__v58) {
    var _atk = ACT.bAttack;
    ACT.bAttack = function () {
      var b = B();
      if (!b || b.done) return _atk.apply(this, arguments);
      V58B.ensure(b);
      var r = _atk.apply(this, arguments);
      try {
        var s = b.v58;
        if (s && s.last && s.last.graze) {
          var L = b.log || [];
          for (var i = L.length - 1; i >= 0 && i >= L.length - 3; i--) {
            if (L[i] && /^(?:검을 휘둘렀다|도끼를 내리쳤다|창으로 찔렀다|둔기를 후려쳤다|단검으로 찔렀다|지팡이를 내리쳤다|휘둘러 쳤다)/.test(L[i].t)) {
              L[i].t = L[i].t.replace(' 피해', ' 피해 · 스치고 지나갔다');
              break;
            }
          }
          try { render(); } catch (e) { }
        }
      } catch (e2) { }
      return r;
    };
    ACT.bAttack.__v58 = 1;
  }

  /* ══ 2. 적의 일격 — 방패 올리기·겨루기·창벽이 명중을 떨어뜨린다 ══ */
  V58B.enemyHit = function (f, mv, dmg, target) {
    var b = B(); if (!b || !b.tac) return null;
    var s = V58B.ensure(b);
    var ACC = D().ACC || {};
    /* v59: 적이 차례를 미뤄 둔 일격인가 — 명중·피해가 붙는다 (동료를 칠 때도) */
    var em = null;
    try { if (window.V59B && V59B.foeHitMod) em = V59B.foeHitMod(f, mv, target); } catch (e59) { }
    /* 맞는 상대가 나일 때만 내 방패·자세가 붙는다 */
    if (!target || target.kind !== 'player') {
      if (em && em.hitOnly) return { acc: 100, roll: 1, miss: 0, dmg: Math.max(1, Math.round(dmg * (em.dmgK || 1))) };
      return null;
    }
    var acc = ACC.foe || 80, why = '';
    if (em && em.acc) acc += em.acc;
    var melee = !(window.V57 && V57.foeShoots && V57.foeShoots(f, mv));
    if (s.guard) { acc += ACC.shieldUp || -20; why = '방패 올리기'; }
    if (s.wall && melee) { acc += -8; why = why || '창벽'; }
    if (s.parry && melee) { acc += -6; why = why || '겨루기'; }
    try {
      if (window.TAC && TAC.wall && TAC.wall()) { acc += ACC.wall || -4; }
      if (window.TAC && TAC.cover && TAC.cover()) { acc += ACC.cover || -8; }
      if (window.TAC && TAC.wet && TAC.wet()) { acc += ACC.wet || -3; }
    } catch (e) { }
    if (window.V58 && V58()) {
      var extra = V58().shieldCutExtra() * 100;   /* 방패 전문가 — 적의 명중을 더 떨어뜨린다 */
      if (s.guard && extra) acc -= extra * .6;
    }
    acc = clamp(Math.round(acc), 30, 96);
    var roll = 1 + Math.floor(Math.random() * 100);
    var out = { acc: acc, roll: roll, miss: 0, dmg: dmg };
    /* 겨루기·창벽 — 한 수에 한 번 되친다 (빗나가도 창벽은 막아 세운다) */
    if (melee && (s.parry || s.wall) && !s.spent) {
      s.spent = 1;
      try {
        var base = window.playerDmg ? playerDmg() : { d: 4 };
        var k = s.wall ? (((D().WEP || {})['창'] || {}).counter || .5) : ((((D().WEP || {})['검'] || {}).counter) || .45);
        var cd = Math.max(1, Math.round(base.d * k * (1 + (window.V58 ? V58().wPow() : 0))));
        var keep = b.target;
        b.target = (b.foes || []).indexOf(f);
        hurtFoe(cd);
        b.target = keep;
        log((s.wall ? '창벽 너머로 되찌르았다' : '검으로 받아 내고 되쳤다') + ' · ' + cd + ' 피해', 'me');
      } catch (e) { }
    }
    if (roll > acc) {
      out.miss = 1;
      out.line = '『' + (f.name || '적') + '』' + (ACC.foeMiss || '의 일격을 비켜 세웠다') + (why ? ' · ' + why : '');
      out.dmg = 0;
      s.lastFoe = { acc: acc, roll: roll, miss: 1 };
      return out;
    }
    /* v59: 적의 차례 미룸 — 노린 일격은 조금 더 아프다 */
    if (em && em.dmgK) { dmg = Math.max(1, Math.round(dmg * em.dmgK)); out.dmg = dmg; }
    /* 방패 올리기·창벽·겨루기는 맞아도 덜 아프다 */
    var cut = 0;
    if (s.guard) cut += .35 + (window.V58 ? V58().shieldCutExtra() : 0);
    if (s.wall && melee) cut += ((D().WEP || {})['창'] || {}).cut + (window.V58 ? Math.min(.2, V58().fxSum('hero', 'pow') * .6) : 0);
    if (s.parry && melee) cut += ((D().WEP || {})['검'] || {}).cut;
    if (cut > 0) {
      cut = Math.min(.7, cut);
      dmg = Math.max(1, Math.round(dmg * (1 - cut)));
      out.dmg = dmg;
      if (why) log(why + ro(why) + ' 받아 냈다 · ' + dmg + ' 피해', 'sys');
    }
    s.lastFoe = { acc: acc, roll: roll, miss: 0, dmg: dmg };
    return out;
  };

  /* ══ 3. 내 차례의 전술 — 방패 올리기 · 차례 미루기 · 무기 수 ══ */
  function busy() {
    var b = B();
    return !!(b && (b._pendingEnemy || b._pendingFoe || b._guestBusy || b._tacWalk || b._tacAnim || b._v57amove));
  }
  function guardOk() {
    var b = B();
    if (!b || b.done) return 0;
    if (busy()) { try { toast('아직 상대가 움직이는 중이다'); } catch (e) { } return 0; }
    if (b.waiting) { try { toast('동료의 차례다'); } catch (e) { } return 0; }
    return 1;
  }
  function endTurnNow() {
    var b = B(); if (!b) return;
    (b.allies || []).forEach(function (a) { if (a.hp > 0 && a.kind !== 'guest') a.acted = 1; });
    b._allActed = 1;
    try { turnEnd(); } catch (e) { }
    b._allActed = 0;
  }
  ACT.v58ShieldUp = function () {
    var b = B(); if (!b || !guardOk()) return;
    if (!(window.V57 && V57.hasShield())) { toast('방패를 들어야 올릴 수 있다'); return; }
    var s = V58B.ensure(b);
    s.guard = 1; s.parry = 0; s.wall = 0;
    b.deployed = 1;
    try { G.fatigue = clamp((G.fatigue || 0) - 6, 0, 100); } catch (e) { }
    log('방패를 얼굴 앞으로 올렸다 · 이번 수에 받는 피해가 크게 줄고 적의 칼이 덜 닿는다', 'me');
    try { if (window.sfx) sfx('걸음'); } catch (e) { }
    endTurnNow();
  };
  ACT.v58Delay = function () {
    var b = B(); if (!b || !guardOk()) return;
    var s = V58B.ensure(b);
    s.wait = 1; s.guard = 0;
    b.deployed = 1;
    try { G.fatigue = clamp((G.fatigue || 0) - 8, 0, 100); healMp(6); } catch (e) { }
    log('차례를 미뤘다 · 적의 움직임을 살핀다 · 다음 일격이 더 잘 맞는다', 'me');
    endTurnNow();
  };
  /* 무기마다 다른 수 */
  V58B.wmoveOf = function () {
    try { return V58().wmove(); } catch (e) { return null; }
  };
  V58B.targetAdj = function (b) {
    var fi = b.target || 0, fo = b.tac.foes[fi], f = (b.foes || [])[fi];
    if (!fo || !f || f.hp <= 0) return null;
    if (Math.abs(fo.x - b.tac.hero.x) + Math.abs(fo.y - b.tac.hero.y) !== 1) return null;
    return { f: f, fo: fo, fi: fi };
  };
  ACT.v58Weapon = function () {
    var b = B(); if (!b || !guardOk()) return;
    var mv = V58B.wmoveOf();
    if (!mv) { toast('무기가 없다'); return; }
    var cat = V58().wcat();
    b.deployed = 1;
    var s = V58B.ensure(b);
    /* 창벽·겨루기 — 적을 기다리는 자세 */
    if (mv.id === 'spear' || mv.id === 'sword') {
      s.wall = mv.id === 'spear' ? 1 : 0;
      s.parry = mv.id === 'sword' ? 1 : 0;
      s.guard = 0; s.spent = 0;
      log(mv.line + ' · 이번 수에 받는 피해가 줄고 한 번 되친다', 'me');
      endTurnNow();
      return;
    }
    if (mv.id === 'bow') {
      s.aim = 1;
      log(mv.line + ' · 다음 사격의 명중과 피해가 오른다', 'me');
      endTurnNow();
      return;
    }
    if (mv.id === 'staff') {
      try { healMp(mv.mp || 6); } catch (e) { }
      s.aim = 1;
      log(mv.line + ' · 마력이 돌아온다', 'me');
      endTurnNow();
      return;
    }
    /* 때리는 수 — 적 옆에 서 있어야 한다 */
    var t = V58B.targetAdj(b);
    if (!t) { toast('적 바로 옆에 서야 쓸 수 있다 · 먼저 걸어가라'); return; }
    var f = t.f;
    var base = window.playerDmg ? playerDmg() : { d: 4 };
    var pow = (mv.pow || .8) * (1 + (V58().wPow ? V58().wPow() : 0));
    var dmg = Math.max(1, Math.round(base.d * pow));
    var ACC = D().ACC || {};
    /* 틈새 찌르기 — 명중이 조금 낮은 대신 갑옷을 지나친다 */
    if (mv.acc && Math.random() * 100 > clamp(88 + mv.acc, 25, 97)) {
      log(mv.line + ' · 그러나 틈이 보이지 않았다', 'sys');
      endTurnNow(); return;
    }
    log(mv.line, 'me');
    var armorK = (mv.armorDmg || 1) * (V58().armorDmgK ? V58().armorDmgK() : 1);
    if (mv.pierce) {
      /* 방어구를 지나쳐 살에 닿는다 */
      var keep = f.armor || 0;
      f.armor = 0;
      hurtFoe(dmg);
      f.armor = Math.round(Math.max(0, keep - Math.max(1, Math.round(dmg * .5 * armorK))));
      if (f.shieldHp > 0) f.shieldHp = Math.max(0, f.shieldHp - Math.round(dmg * armorK));
    } else if (f.shieldHp > 0 && cat === '도끼') {
      /* 도끼 — 방패를 쳐부순다 */
      var sd = Math.round(dmg * (mv.shieldDmg || 2.6) * (1 + (V58().wPow ? V58().wPow() : 0)));
      f.shieldHp = Math.max(0, f.shieldHp - sd);
      hurtFoe(dmg);
      if (f.shieldHp <= 0) {
        log('『' + f.name + '』의 방패가 부서졌다 · 이제 칼이 제대로 닿는다', 'me');
        V58B.moraleFoe(b, t.fi, -((D().MOR || {}).shieldBreak || 14));
        (b.foes || []).forEach(function (o, j) {
          if (j !== t.fi && o.hp > 0) V58B.moraleFoe(b, j, -((D().MOR || {}).shieldBreakNear || 5));
        });
      } else {
        log('방패가 이지러졌다 · 남은 방패 ' + f.shieldHp, 'sys');
      }
      f.armor = Math.max(0, (f.armor || 0) - Math.round(dmg * armorK));
    } else {
      /* 둔기 — 갑옷을 으스러뜨린다 */
      var keep2 = f.armor || 0;
      var pierce = mv.pierce || 0;
      var byp = Math.round(dmg * pierce);
      f.armor = Math.max(0, keep2 - Math.round(dmg * armorK));
      var broke = keep2 > 0 && f.armor <= 0;
      hurtFoe(dmg + byp);
      if (broke) {
        log('『' + f.name + '』' + ((D().ARM || {}).lineFoeBreak || '의 방어구가 부서졌다'), 'me');
        V58B.moraleFoe(b, t.fi, -((D().MOR || {}).breakFoe || 8));
      }
    }
    if (window.aliveFoes && !aliveFoes().length) { try { winBattle(); } catch (e) { } return; }
    endTurnNow();
  };
  /* 둔기 — 차례 밀기 */
  ACT.v58Shove = function () {
    var b = B(); if (!b || !guardOk()) return;
    var t = V58B.targetAdj(b);
    if (!t) { toast('적 바로 옆에 서야 밀 수 있다'); return; }
    var s = V58B.ensure(b);
    var dx = t.fo.x - b.tac.hero.x, dy = t.fo.y - b.tac.hero.y;
    var nx = t.fo.x + Math.sign(dx), ny = t.fo.y + Math.sign(dy);
    var ok = false;
    try { ok = TAC.pass(nx, ny); } catch (e) { }
    var base = window.playerDmg ? playerDmg() : { d: 3 };
    var dmg = Math.max(1, Math.round(base.d * .45));
    log('어깨로 밀어냈다', 'me');
    if (ok) {
      t.fo.x = nx; t.fo.y = ny;
      log('『' + t.f.name + '』' + iga(t.f.name) + ' 한 칸 밀려났다 · 이번 수에 제대로 서지 못한다', 'me');
      t.f.stagger = Math.max(t.f.stagger || 0, 1);
      V58B.moraleFoe(b, t.fi, -4);
    } else {
      log('밀어냈으나 뒤가 막혀 발을 붙였다', 'sys');
    }
    hurtFoe(dmg);
    if (window.aliveFoes && !aliveFoes().length) { try { winBattle(); } catch (e) { } return; }
    endTurnNow();
  };
  V58B.moraleFoe = function (b, i, d) {
    try {
      var f = (b.foes || [])[i];
      if (!f) return;
      f.morale = clamp((f.morale == null ? 60 : f.morale) + d, 0, 100);
      if (f.morale <= 0 && !f.panic) {
        /* v70: 사냥감은 겁에 질려도 등을 보이지 않는다 (첫 사냥 빈손 방지) */
        if (b && b.mode === 'hunt') { f.morale = 4; return; }
        f.panic = 1;
        log('『' + f.name + '』' + (window.jp ? jp(f.name, '이') : '이') + ' 겨눈 칼을 내리고 몸을 돌린다 · 사기가 무너졌다!', 'foe');
      }
    } catch (e) { }
  };
  /* 아군이 쓰러지면 — 내 사기가 떨어지고 적은 기세를 올린다 */
  V58B.allyDown = function (a) {
    var b = B(); if (!b) return;
    var M = D().MOR || {};
    try {
      b.morale = clamp((b.morale == null ? 62 : b.morale) + (M.allyDownMe || -12), 0, 100);
      log(josa(a && a.name, '이') + ' 쓰러졌다 · 내 사기가 가라앉는다', 'sys');
      (b.foes || []).forEach(function (f) { if (f.hp > 0) f.morale = clamp((f.morale == null ? 60 : f.morale) + (M.allyDownFoe || 6), 0, 100); });
    } catch (e) { }
  };
  /* 구사일생 — 쓰러질 만한 일격을 한 번 버틴다 */
  V58B.lastStand = function () {
    var b = B(); if (!b) return 0;
    var s = V58B.ensure(b);
    var has = false;
    try { has = !!(window.V58 && V58().lastStand()); } catch (e) { has = false; }
    if (!has || s.stand) return 0;
    s.stand = 1;
    G.hp = 1;
    log('정신이 아찔했지만 이를 악물고 버텼다 · 구사일생', 'me');
    try { bountyLog && bountyLog('구사일생으로 살아났다'); } catch (e) { }
    return 1;
  };

  /* ══ 4. 방어구 내구도 — 부서지면 더 아프다 ═════════════════ */
  V58B.armorK = function (b) {
    b = b || B(); if (!b) return 1;
    var K = (D().ARM || {}).breakK || 1.12;
    return (!b.armor || b.armor <= 0) ? K : 1;
  };
  V58B.foeArmorK = function (f) {
    var K = (D().ARM || {}).breakK || 1.12;
    return (f && (f.armor || 0) <= 0) ? K : 1;
  };
  /* 내가 맞을 때 — 방어구가 부서졌으면 더 아프다 */
  if (window.TAC && TAC.foeHit && !TAC.foeHit.__v58) {
    var _fh = TAC.foeHit;
    TAC.foeHit = function (f, mv, dmg, target) {
      var out = _fh.apply(null, arguments);
      try {
        var b = B();
        if (b && b.armorMax !== undefined && b.armor <= 0) out = Math.max(1, Math.round(out * ((D().ARM || {}).breakK || 1.12)));
      } catch (e) { }
      return out;
    };
    TAC.foeHit.__v58 = 1;
  }
  /* 적이 맞을 때 — 방어구가 부서졌으면 더 아프다 */
  if (window.hurtFoe && !window.hurtFoe.__v58) {
    var _hf = window.hurtFoe;
    window.hurtFoe = function (d) {
      var b = B();
      try {
        var f = b && b.foes ? b.foes[b.target || 0] : null;
        if (f && (f.armorMax || 0) > 0 && (f.armor || 0) <= 0) d = Math.max(1, Math.round(d * ((D().ARM || {}).breakK || 1.12)));
      } catch (e) { }
      return _hf.call(this, d);
    };
    window.hurtFoe.__v58 = 1;
  }

  /* ══ 5. 화면 — 전술 줄과 딱지 겹침 풀기 ═══════════════════ */
  V58B.tacticsHtml = function (b) {
    if (!b || b.done) return '';
    var out = [];
    var mv = V58B.wmoveOf();
    var shield = window.V57 && V57.hasShield && V57.hasShield();
    if (shield) {
      out.push({ t: '방패 올리기', d: '이번 수를 써서 방패를 얼굴 앞으로 올린다 · 받는 피해가 크게 줄고 적의 칼이 덜 닿는다', fn: "A('v58ShieldUp')" });
    }
    out.push({ t: '차례 미루기', d: '이번 수를 미뤄 적의 움직임을 본다 · 다음 일격의 명중과 피해가 오른다', fn: "A('v58Delay')" });
    if (mv) out.push({ t: mv.k, d: mv.d, fn: "A('v58Weapon')" });
    if (mv && mv.id === 'mace') out.push({ t: '차례 밀기', d: '어깨로 밀어 한 칸 물러나게 한다 · 밀린 적은 이번 수에 제대로 서지 못한다', fn: "A('v58Shove')" });
    return '<div class="v58acts">' + out.map(function (x) {
      return '<button class="v58act" data-d="' + esc(x.d) + '" onclick="' + x.fn + '"><b>' + esc(x.t) + '</b></button>';
    }).join('') + '</div>';
  };

  /* 체력 막대·딱지·표적 겹침 — 실제로 놓아 보고 서로 밀어 낸다 */
  function rest(el) { var r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }
  function hit2(a, b2) {
    if (!a.w || !b2.w) return false;
    return !(a.x + a.w + 1 <= b2.x || b2.x + b2.w + 1 <= a.x || a.y + a.h + 1 <= b2.y || b2.y + b2.h + 1 <= a.y);
  }
  function area2(a, b2) {
    var w = Math.min(a.x + a.w, b2.x + b2.w) - Math.max(a.x, b2.x);
    var h = Math.min(a.y + a.h, b2.y + b2.h) - Math.max(a.y, b2.y);
    return (w > 0 && h > 0) ? w * h : 0;
  }
  /* ?v=62: 체력 막대(.ubars)는 비켜 세우지 않는다 — 제 몸 위에 붙어 있어야
     한다(주인님 검수: 위쪽 가운데에 막대 하나가 몸과 떨어져 혼자 떠 보였다).
     자리만 재어 두고(fix) 밀지는 않는다. */
  var MARK = [
    { sel: '.ubars', vx: '--brx', vy: '--bry', fix: 1 },
    { sel: '.stagchip', vx: '--mcx', vy: '--mcy' },
    { sel: '.tgtmark', vx: '--tgx', vy: '--tgy' },
    { sel: '.utag', vx: '--utx', vy: '--uty' },
    { sel: '.v59est', vx: '--ecx', vy: '--ecy' },
    { sel: '.tacmark', vx: '--tkx', vy: '--tky' }
  ];
  V58B.layoutMarks = function (sc) {
    sc = sc || document.getElementById('screen');
    if (!sc) return 0;
    var b = B(); if (!b || b.done) return 0;
    var box = sc.querySelector('.btl2 .btlfieldin'); if (!box) return 0;
    var fw = box.__ww || box.clientWidth || 390, fh = box.__wh || box.clientHeight || 420;
    var p0 = null, p1 = null;
    try {
      p0 = TAC.pt(0, 4, fw, fh); p1 = TAC.pt(1, 4, fw, fh);
    } catch (e) { }
    var cell = (p0 && p1) ? Math.abs(p1.x - p0.x) : Math.max(18, fw * 0.062);
    /* 막대 폭을 칸에 맞춰 줄인다 — v59: 평소에는 간결한 두 줄만 보이게 */
    var bw = Math.round(clamp(cell * 1.10, 22, window.innerWidth >= 1000 ? 68 : 30));
    var units = Array.prototype.slice.call(sc.querySelectorAll('.btl2 .bunits .unit'));
    var items = [];
    units.forEach(function (u, ui) {
      u.style.setProperty('--brw', bw + 'px');
      var prio = u.classList.contains('me') ? 0 : (u.classList.contains('foe') ? 1 : 2);
      MARK.forEach(function (m, mi) {
        var el = u.querySelector(m.sel); if (!el) return;
        var st = getComputedStyle(el);
        if (st.display === 'none' || st.opacity === '0') return;
        if (u.classList.contains('down') && m.sel !== '.ubars') return;
        /* ?v=67: 체력 막대(fix)는 V62.bars·V67.easeBars 가 제자리에 둔다.
           layoutMarks 가 0 으로 되돌리거나 옆으로 밀면(예전엔 fix 를 안 넘겨 밀렸다)
           막대가 몸에서 떨어지거나 인접 칸 막대끼리 다시 겹친다. */
        if (!m.fix) { el.style.setProperty(m.vx, '0px'); el.style.setProperty(m.vy, '0px'); }
        var r = rest(el);
        if (!r.w || !r.h) return;
        items.push({ el: el, vx: m.vx, vy: m.vy, base: r, ui: ui, mi: mi, unit: u, prio: prio * 10 + mi, fix: m.fix ? 1 : 0 });
      });
    });
    if (!items.length) return 0;
    /* 피해야 할 것: 몸 위에 붙은 이름(작은 이름표)만. 큰 적 이름표(.btlnames)는
       그 층이 따로 위에 얹히고 스스로 막대를 피해 자리를 잡으므로, 여기서 또
       피하게 하면 이름표와 막대가 서로 밀어내며 위로 흘러간다(★ v58에서 확인). */
    var obstacles = [];
    Array.prototype.forEach.call(sc.querySelectorAll('.btl2 .unit .untop'), function (e) {
      if (getComputedStyle(e).display === 'none') return;
      var r = rest(e); if (r.w) obstacles.push(r);
    });
    /* 남의 몸(그림)도 피한다 — 막대·딱지가 앞사람 몸에 반쯤 가리던 것을 줄인다 */
    var bodies = [];
    Array.prototype.forEach.call(sc.querySelectorAll('.btl2 .bunits .unit'), function (u) {
      var fw2 = u.querySelector('.figwrap'); if (!fw2) return;
      var r = rest(fw2); if (r.w > 4 && r.h > 4) bodies.push({ r: r, u: u });
    });
    var fb = rest(box);
    items.sort(function (a, b2) { return (a.prio - b2.prio) || (a.base.x - b2.base.x); });
    var placed = [], moved = 0;
    var stepY = 14, stepX = Math.round(clamp(cell * .7, 7, 18));
    items.forEach(function (o) {
      /* 막대는 제자리 그대로 — 밀지 않고 자리만 차지하게 둔다 */
      if (o.fix) { placed.push(o.base); return; }
      /* 옆으로 먼저 비켜 보고, 그다음 아래로, 마지막에 위로 (위로 밀면 이름표가
         그만큼 또 밀려 올라가 이름표가 몸에서 떨어져 보인다) */
      var cands = [[0, 0]];
      [1, 2, 3, 4].forEach(function (k) {
        cands.push([stepX * k, 0]); cands.push([-stepX * k, 0]);
      });
      [1, 2, 3].forEach(function (k) {
        cands.push([0, stepY * k]);
        cands.push([stepX * k, stepY * k]); cands.push([-stepX * k, stepY * k]);
      });
      [1, 2].forEach(function (k) {
        cands.push([0, -stepY * k]);
        cands.push([stepX * k, -stepY * k]); cands.push([-stepX * k, -stepY * k]);
      });
      var best = [0, 0], bestScore = 1e9, bestRect = null;
      cands.forEach(function (c) {
        var nx = c[0], ny = c[1];
        var r = { x: o.base.x + nx, y: o.base.y + ny, w: o.base.w, h: o.base.h };
        /* 전장 밖으로 나가면 안 된다 */
        if (r.x < fb.x + 1) { nx += Math.ceil(fb.x + 1 - r.x); r.x = fb.x + 1; }
        if (r.x + r.w > fb.x + fb.w - 1) { nx -= Math.ceil(r.x + r.w - (fb.x + fb.w - 1)); r.x = fb.x + fb.w - 1 - r.w; }
        if (r.y < fb.y + 1) { ny += Math.ceil(fb.y + 1 - r.y); r.y = fb.y + 1; }
        if (r.y + r.h > fb.y + fb.h - 2) { ny -= Math.ceil(r.y + r.h - (fb.y + fb.h - 2)); r.y = fb.y + fb.h - 2 - r.h; }
        var score = Math.abs(nx) * 1.4 + Math.abs(ny) * 1.0;
        obstacles.forEach(function (q) { if (hit2(r, q)) score += 900 + area2(r, q); });
        placed.forEach(function (q) { if (hit2(r, q)) score += 1200 + area2(r, q); });
        bodies.forEach(function (bd) {
          if (bd.u === o.unit) return;                 /* 제 몸 위는 괜찮다 */
          if (hit2(r, bd.r)) score += 420 + area2(r, bd.r) * .5;
        });
        if (score < bestScore) { bestScore = score; best = [nx, ny]; bestRect = r; }
      });
      o.el.style.setProperty(o.vx, best[0] + 'px');
      o.el.style.setProperty(o.vy, best[1] + 'px');
      if (best[0] || best[1]) moved++;
      placed.push(bestRect || o.base);
    });
    return moved;
  };
  /* 검사용: 겹친 막대·딱지 수 */
  V58B.markFacts = function () {
    var sc = document.getElementById('screen');
    var out = { overlap: [], n: 0, bars: 0 };
    if (!sc) return out;
    try { V58B.layoutMarks(sc); } catch (e) { }
    var rects = [];
    Array.prototype.forEach.call(sc.querySelectorAll('.btl2 .bunits .unit'), function (u) {
      if (u.classList.contains('down')) return;
      var um = u.querySelector('.unm'); if (um) { /* 이름표는 따로 센다 */ }
      MARK.forEach(function (m) {
        var el = u.querySelector(m.sel); if (!el) return;
        var st = getComputedStyle(el);
        if (st.display === 'none' || st.opacity === '0') return;
        var r = rest(el); if (!r.w || !r.h) return;
        if (m.sel === '.ubars') out.bars++;
        rects.push({ r: r, t: (u.className + ' ' + m.sel) });
      });
    });
    /* 적 이름표도 함께 센다 — 막대·딱지가 이름표를 덮지 않는지 */
    Array.prototype.forEach.call(sc.querySelectorAll('.btl2 .btlnames .unm'), function (p) {
      /* v60: 평소엔 숨겨 둔(투명·안 보임) 이름표는 겹침으로 세지 않는다 */
      var sp = getComputedStyle(p);
      if (sp.display === 'none' || sp.visibility === 'hidden' || parseFloat(sp.opacity) === 0) return;
      var r = rest(p); if (!r.w || !r.h) return;
      out.plates = (out.plates || 0) + 1;
      rects.push({ r: r, t: '이름표' });
    });
    out.n = rects.length;
    for (var i = 0; i < rects.length; i++) for (var j = i + 1; j < rects.length; j++) {
      if (hit2(rects[i].r, rects[j].r) && area2(rects[i].r, rects[j].r) > 6) {
        out.overlap.push([rects[i].t, rects[j].t]);
      }
    }
    return out;
  };

  /* ══ 6. 화면 갈고리 ═══════════════════════════════════════ */
  if (window.TAC && TAC.afterLayout && !TAC.afterLayout.__v58) {
    var _al = TAC.afterLayout;
    TAC.afterLayout = function (sc, b) {
      try { _al.apply(null, arguments); } catch (e) { }
      try { V58B.ensure(b); } catch (e2) { }
      try { V58B.lay(sc, b); } catch (e3) { }
    };
    TAC.afterLayout.__v58 = 1;
  }
  /* 전술 줄 — 전장 크기를 재기 전(btl31.lay 초입)에 넣는다 */
  V58B.preRow = function (sc, b) {
    if (!sc) return;
    var panel = sc.querySelector('.btl2 .btlpanel');
    if (!panel) return;
    var old = panel.querySelector('.v58acts');
    if (b && b.done) { if (old) old.parentNode.removeChild(old); return; }
    var h = V58B.tacticsHtml(b);
    if (!h) { if (old) old.parentNode.removeChild(old); return; }
    var row = old;
    if (!row) {
      var d = document.createElement('div');
      d.innerHTML = h;
      row = d.firstChild;
      var grid = panel.querySelector('.hgrid');
      var host = panel.querySelector('.hline');
      if (grid && grid.parentNode === panel) panel.insertBefore(row, grid);
      else if (host && host.parentNode === panel) panel.insertBefore(row, host.nextSibling);
      else panel.appendChild(row);
    } else {
      row.innerHTML = h.replace(/^<div[^>]*>/, '').replace(/<\/div>$/, '');
    }
    /* 설명은 일지 줄에 띄운다 */
    if (!row.__v58bound) {
      row.__v58bound = 1;
      row.addEventListener('mouseover', function (ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest('.v58act') : null;
        if (!btn) return;
        var dd = btn.getAttribute('data-d');
        var help = panel.querySelector('#btlhelp');
        if (help && dd) help.textContent = dd;
      });
    }
  };
  V58B.lay = function (sc, b) {
    if (!sc || !b) return;
    var box = sc.querySelector('.btl2 .btlfieldin'); if (!box) return;
    if (!b.done) {
      try { V58B.preRow(sc, b); } catch (e0) { }
      /* 지금 걸린 자세를 띠에 적는다 */
      var st = sc.querySelector('.btl2 .tacstat');
      if (st) {
        Array.prototype.forEach.call(st.querySelectorAll('.v58chip'), function (n) { n.parentNode.removeChild(n); });
        var s = b.v58 || {}, add = '';
        if (s.guard) add += '<i class="on guard v58chip">방패 올림 · 적 명중 −20</i>';
        if (s.wall) add += '<i class="on wall v58chip">창벽 · 되치기 준비</i>';
        if (s.parry) add += '<i class="on parry v58chip">겨루기 · 되치기 준비</i>';
        if (s.wait) add += '<i class="on wait v58chip">차례 미룸 · 다음 일격 명중 +12</i>';
        if (s.aim) add += '<i class="on aim v58chip">겨눔 · 다음 일격 +16</i>';
        try {
          var acc = V58B.accOf(b, b.target || 0);
          add += '<i class="v58chip acc">명중 ' + acc.acc + '%</i>';
        } catch (e) { }
        if (add) st.insertAdjacentHTML('beforeend', add);
      }
    }
    try { V58B.layoutMarks(sc); } catch (e4) { }
    /* 막대·딱지를 옮긴 뒤 이름표를 다시 놓는다 — 이름표가 마지막 막대 자리를
       보고 제자리를 잡아야 몸에서 떨어져 뜨지 않는다 */
    try { if (window.TAC && TAC.plates) TAC.plates(); } catch (e4b) { }
    try {
      if (sc.__v58t) clearTimeout(sc.__v58t);
      sc.__v58t = setTimeout(function () { try { V58B.layoutMarks(document.getElementById('screen')); } catch (e5) { } }, 360);
    } catch (e6) { }
  };
  /* 수가 바뀌면 자세를 걷는다 */
  if (window.endRound && !window.endRound.__v58) {
    var _er = window.endRound;
    window.endRound = function () {
      var b = B();
      try {
        if (b && b.v58) { b.v58.guard = 0; b.v58.wall = 0; b.v58.parry = 0; b.v58.spent = 0; }
      } catch (e) { }
      return _er.apply(null, arguments);
    };
    window.endRound.__v58 = 1;
  }

  /* ══ 7. 검사에 답한다 ════════════════════════════════════ */
  V58B.facts = function () {
    var b = B();
    var out = {
      on: !!(window.V58D && V58D.WEP && V58D.ACC),
      ver: D().VER || 58,
      wcat: (window.V58 ? V58().wcat() : ''),
      wmove: (V58B.wmoveOf() || {}).k || '',
      shield: !!(window.V57 && V57.hasShield && V57.hasShield())
    };
    if (b && b.v58) {
      out.state = { guard: b.v58.guard, wall: b.v58.wall, parry: b.v58.parry, wait: b.v58.wait, aim: b.v58.aim, stand: b.v58.stand };
      out.last = b.v58.last;
      out.lastFoe = b.v58.lastFoe;
    }
    if (b && b.foes) {
      out.foeShields = b.foes.map(function (f) { return { n: f.shortName || f.name, hp: f.shieldHp | 0, max: f.shieldMax | 0, armor: f.armor | 0 }; });
    }
    if (b && b.tac) out.acc = V58B.accOf(b, b.target || 0);
    return out;
  };
  window.V58B = V58B;
})();
