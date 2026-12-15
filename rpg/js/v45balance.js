/* ── v45: 직업별 초반 밸런스 — 실제 수치로 굴려 보고 조율한다 ──────
   전투 계산은 게임이 쓰는 것을 그대로 부른다. 내 피해는 playerDmg(),
   내 방어는 pDef(), 적은 makeFoe()가 만든 것을 쓴다. 굴리는 쪽은
   battle.js의 합(合) 진행을 그대로 옮겨 적은 것이다. */
(function () {
  'use strict';
  var V45B = window.V45B = window.V45B || {};
  V45B.quiet = 1;
  V45B.noTune = 0;   /* 직업 보정을 끈다 (재기 전후 비교용) */
  V45B.noEarly = 0;  /* 초반 짐승 보정을 끈다 */

  function D() { return window.V45D || {}; }
  function TUNE() { return D().JOBTUNE || {}; }

  /* ══ 1. 직업 보정을 실제 능력치에 얹는다 ═══════════════════════
     직업 기본값에만 작게 더한다(기존 계산식은 건드리지 않는다). */
  try {
    if (window.eff && !eff.__v45b) {
      var _e = window.eff;
      window.eff = function () {
        var o = _e.apply(this, arguments);
        try {
          if (!V45B.noTune && G && G.job && o) {
            var t = TUNE()[G.job.main];
            if (t) {
              if (t.addAtk) o.atk = (o.atk || 0) + t.addAtk;
              if (t.addDef) o.def = (o.def || 0) + t.addDef;
              if (t.addHp) o.hp = (o.hp || 0) + t.addHp;
              if (t.addMp) o.mp = (o.mp || 0) + t.addMp;
              if (t.addAgi) o.agi = (o.agi || 0) + t.addAgi;
            }
          }
        } catch (e) { }
        return o;
      };
      window.eff.__v45b = 1;
    }
  } catch (e) { }

  /* ══ 2. 초반 짐승이 너무 물러서지 않게 — 3단계 이하의 짐승만 ═══ */
  V45B.EARLY = { hp: 1.22, atk: 1.35, lvMax: 3, regMax: 5 };
  try {
    if (window.makeFoe && !makeFoe.__v45b) {
      var _mf = window.makeFoe;
      window.makeFoe = function (monId, base, opt, lvScale, lv, idx, count) {
        var f = _mf.apply(this, arguments);
        try {
          if (!V45B.noEarly && f && lv <= V45B.EARLY.lvMax &&
            window.REG && G && REG[G.place] && (REG[G.place].lv || 1) <= V45B.EARLY.regMax) {
            f.maxHp = Math.max(6, Math.round(f.maxHp * V45B.EARLY.hp));
            f.hp = f.maxHp;
            f.atk = Math.max(2, Math.round(f.atk * V45B.EARLY.atk));
          }
        } catch (e) { }
        return f;
      };
      makeFoe.__v45b = 1;
    }
  } catch (e) { }

  /* ══ 3. 한 판을 굴린다 ═══════════════════════════════════════ */
  function jobKit(jobId) { return (window.JOB_KIT && JOB_KIT[jobId]) || 'w0'; }

  /* 내 능력치·적을 게임 그대로 만들어 두고, 합을 옮겨 적어 굴린다 */
  V45B.setup = function (jobId, lv, monId, count, place) {
    var bak = {
      level: G.level, place: G.place, job: G.job, equip: G.equip, hp: G.hp, mp: G.mp,
      qual: G.qual, enh: G.enh, buff: G.buff, hunger: G.hunger, fatigue: G.fatigue
    };
    G.level = lv; G.place = place || 'village';
    G.job = { main: jobId, side: '', xp: {} };
    G.equip = { weapon: jobKit(jobId), armor: 'a0', charm: '' };
    G.qual = {}; G.enh = {}; G.buff = null; G.hunger = 80; G.fatigue = 0;
    var e = eff();
    var me = { hp: e.hp, mp: e.mp, atk: e.atk, def: e.def, agi: e.agi };
    var base = MON[monId];
    var lv2 = foeLevelFor(base, {});
    var lvScale = Math.max(.18, base.lv ? lv2 / base.lv : 1);
    var foes = [];
    for (var i = 0; i < count; i++) foes.push(makeFoe(monId, base, {}, lvScale, lv2, i, count));
    return { me: me, foes: foes, bak: bak };
  };
  V45B.restore = function (bak) {
    G.level = bak.level; G.place = bak.place; G.job = bak.job; G.equip = bak.equip;
    G.hp = bak.hp; G.mp = bak.mp; G.qual = bak.qual; G.enh = bak.enh;
    G.buff = bak.buff; G.hunger = bak.hunger; G.fatigue = bak.fatigue;
  };

  function avgMult(f) {
    var mv = (f.moves || []).filter(function (m) { return m && (m.t === 'atk' || m.t === 'heavy' || m.t === 'mag' || m.t === 'poison' || m.t === 'burn' || m.m); });
    if (!mv.length) return 1;
    var s = 0;
    mv.forEach(function (m) { s += (m.m || 1); });
    return s / mv.length;
  }

  /* 실제 playerDmg()를 부르기 위한 가짜 전장 */
  function fakeBattle(foes) {
    return {
      foes: foes, foe: foes[0], target: 0, tac: null, allies: [], status: {},
      armorMax: undefined, armor: undefined, round: 1, deployed: 1, foeAt: 0
    };
  }

  V45B.one = function (setup, runs) {
    var stat = { wins: 0, rounds: 0, lost: 0, runs: 0 };
    var real = window.playerDmg, realPD = window.pDef;
    for (var r = 0; r < runs; r++) {
      var foes = JSON.parse(JSON.stringify(setup.foes));
      var me = setup.me;
      var B = fakeBattle(foes);
      var bakB = UI.battle;
      UI.battle = B;
      var hp = me.hp, padef = 0, round = 0, won = false;
      var def0 = 0;
      try { def0 = pDef(); } catch (e) { def0 = me.def; }
      foes.forEach(function (f) { f.armor = Math.max(4, Math.round(f.def * 2 + 4)); f.armorMax = f.armor; });
      var pArmor = Math.max(6, Math.round(def0 * 2 + 4));
      for (round = 1; round <= 14; round++) {
        /* 내 한 수 — 실제 playerDmg */
        B.target = 0;
        for (var i = 0; i < foes.length; i++) if (foes[i].hp > 0) { B.target = i; break; }
        var f0 = foes[B.target];
        B.foe = f0;
        var dmg = 1;
        try { var pd = playerDmg(); dmg = pd.d || 1; } catch (e) { dmg = Math.max(1, Math.round(me.atk * 1.15 - f0.def * .6)); }
        var rest = dmg - Math.min(f0.armor, dmg); f0.armor = Math.max(0, f0.armor - Math.min(f0.armor, dmg));
        f0.hp = Math.max(0, f0.hp - Math.max(0, rest));
        var alive = foes.filter(function (f) { return f.hp > 0; });
        if (!alive.length) { won = true; break; }
        /* 적의 한 수 — battle.js의 식 그대로 (합 배율은 기술 평균) */
        for (var j = 0; j < alive.length; j++) {
          var f = alive[j], mv = avgMult(f);
          var raw = f.atk * mv * (0.9 + Math.random() * .2);
          var d = Math.max(1, Math.round(raw - def0 * 0.55));
          var ab = Math.min(pArmor, d); pArmor -= ab; d -= ab;
          hp -= d;
          if (hp <= 0) { won = false; break; }
        }
        if (hp <= 0) break;
      }
      UI.battle = bakB;
      stat.runs++;
      if (won) stat.wins++;
      stat.rounds += round;
      stat.lost += Math.max(0, Math.round(me.hp - Math.max(0, hp)));
    }
    window.playerDmg = real; window.pDef = realPD;
    return {
      runs: stat.runs, winRate: +(stat.wins / Math.max(1, stat.runs)).toFixed(2),
      rounds: +(stat.rounds / Math.max(1, stat.runs)).toFixed(2),
      lost: +(stat.lost / Math.max(1, stat.runs)).toFixed(1)
    };
  };

  /* ══ 4. 직업 여섯을 같은 자리에서 견준다 ═════════════════════ */
  V45B.JOBS = ['warrior', 'archer', 'mage', 'thief', 'priest', 'swordsman'];
  V45B.table = function (runs) {
    runs = runs || 120;
    var out = [];
    var plan = [
      { lv: 1, mon: 'wolf', count: 2, place: 'village' },
      { lv: 3, mon: 'wolf', count: 2, place: 'village' },
      { lv: 3, mon: 'bandit', count: 2, place: 'forest' },
      { lv: 5, mon: 'bandit', count: 3, place: 'forest' }
    ];
    V45B.JOBS.forEach(function (jb) {
      plan.forEach(function (p) {
        var s = V45B.setup(jb, p.lv, p.mon, p.count, p.place);
        var r = V45B.one(s, runs);
        V45B.restore(s.bak);
        out.push({ job: jb, lv: p.lv, mon: MON[p.mon] ? MON[p.mon].name : p.mon, count: p.count, win: r.winRate, rounds: r.rounds, lost: r.lost });
      });
    });
    return out;
  };
  /* 검사용: 한 직업·한 자리 */
  V45B.probe = function (jobId, lv, monId, count, place, runs) {
    var s = V45B.setup(jobId, lv || 1, monId || 'wolf', count || 2, place || 'village');
    var r = V45B.one(s, runs || 80);
    var st = { atk: Math.round(s.me.atk), def: Math.round(s.me.def), hp: Math.round(s.me.hp), agi: Math.round(s.me.agi) };
    V45B.restore(s.bak);
    return { job: jobId, lv: lv, stat: st, res: r };
  };
  V45B.facts = function () {
    return {
      on: !!window.V45D && !!V45D.JOBTUNE,
      tune: TUNE(),
      early: V45B.EARLY,
      noTune: !!V45B.noTune, noEarly: !!V45B.noEarly
    };
  };
  window.V45B = V45B;
})();
