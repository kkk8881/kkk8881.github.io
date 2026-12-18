/* ── 전투 ─────────────────────────────────── */
var BSTAT = { poison: ['중독', '독이 퍼진다'], burn: ['화상', '불티가 붙었다'], freeze: ['빙결', '얼어붙었다'], bleed: ['출혈', '피가 흐른다'] };

/* ── 여럿이 싸운다: 적 하나가 아니라 적 여럿이 저마다 서서 ─────
   저마다 위치·체력·방어구·차례를 가진다. 표적을 골라 때리고,
   하나씩 쓰러뜨리며, 기진맥진한 개체를 골라 포박한다. */
function packSizeOf(monId, base, opt) {
  if (opt.count) return Math.max(1, Math.min(6, opt.count | 0));
  if (opt.boss || opt.hunt) return 1;
  if (opt.raidSide) return 3;
  if ((base.rank || '일반') !== '일반') return 1;
  var s = String(monId || '') + ' ' + String(base.art || '');
  var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; }
  var regLv = (window.REG && REG[G.place] && REG[G.place].lv) || 1;
  if (regLv <= 2) return 2 + (h % 2);                     /* 첫 마을: 둘셋이면 넉넉하다 */
  if (/wolf|bandit|raider|human|goblin|skeleton|pirate|guard|blacksmith|orc|smuggler/i.test(s)) return 2 + (h % 3);   /* 2~4 */
  if (/bat|slime|bug|rat|frog|spider|wisp/i.test(s)) return 3 + (h % 3);                                            /* 3~5 */
  return 1 + (h % 2);
}
/* 지역 난이도와 내 단계에 맞춘 적 단계: 초반 땅에 22단계가 튀어나오지 않는다 */
function foeLevelFor(base, opt) {
  var regLv = (window.REG && REG[G.place] && REG[G.place].lv) || 1;
  var plv = G.level || 1;
  var cap = Math.max(regLv, plv + 2);
  cap = Math.min(cap, plv + 5);                                         /* 내 단계에서 너무 멀리 튀지 않는다 */
  if (regLv <= 5) cap = Math.min(cap, Math.max(4, plv + 1));        /* 마을 주변·초반 땅: 1~4단계 */
  if (opt.floor) cap = Math.max(cap, plv + 1 + opt.floor * 2);       /* 던전은 내려갈수록 강해진다 */
  if (opt.boss) cap += 3;
  if (opt.keepLv) cap = 999;
  return Math.max(1, Math.min(base.lv || 1, cap));
}

function makeFoe(monId, base, opt, lvScale, lv, idx, count) {
  var hp = Math.round(base.hp * lvScale * (opt.elite ? 1.4 : 1));
  var atk = Math.round(base.atk * lvScale), def = Math.round(base.def * lvScale);
  var pack = count > 1 ? (1 + (count - 1) * 0.22) : 1;
  hp = Math.max(6, Math.round(hp / pack));
  atk = Math.max(2, Math.round(atk / (1 + (count - 1) * 0.10)));
  def = Math.max(0, Math.round(def / (1 + (count - 1) * 0.06)));
  var armorMax = Math.max(2, Math.round(def * 2 + 4));
  var nm = base.name;
  if (count > 1) nm = base.name + ' ' + (idx + 1);
  return {
    id: monId, uid: 'f' + idx, name: nm, baseName: base.name, lv: lv, hp: hp, maxHp: hp,
    atk: atk, def: def, agi: base.agi, moves: base.moves || [ATK('공격')], rank: base.rank || '일반',
    capturable: base.capturable !== false, art: base.art, drops: base.drops || [],
    exp: Math.max(1, Math.round(base.exp * lvScale)), gold: Math.max(1, Math.round(base.gold * lvScale)),
    elem: base.elem, hunt: !!opt.hunt, floor: opt.floor || 0, family: base.family, heads: base.heads,
    weak: base.weak, elemWeak: base.elemWeak || base.weak, behavior: base.behavior, regen: base.regen, rule: base.rule,
    shaman: base.shaman, desc: base.desc, armor: armorMax, armorMax: armorMax,
    stagger: 0, defending: 0, status: {}, next: null, captured: false, down: false,
    posIdx: idx, total: count
  };
}

function startBattle(monId, opt) {
  UI.btlArmorSeed = 1;
  opt = opt || {};
  var base = MON[monId];
  if (!base) { toast('몬스터를 찾지 못했다'); return; }
  var n = packSizeOf(monId, base, opt);
  var lv = foeLevelFor(base, opt);
  var lvScale = (base.lv ? lv / base.lv : 1) * (opt.floor ? 1 + opt.floor * 0.0 : 1);
  lvScale = Math.max(.18, lvScale);
  var foes = [];
  for (var fi = 0; fi < n; fi++) foes.push(makeFoe(monId, base, opt, lvScale, lv, fi, n));
  var allies = [];
  (G.party || []).forEach(function (id) {
    if (!COMPS[id]) return;
    var st = compStat(id);
    allies.push({ kind: 'comp', id: id, name: COMPS[id].name, hp: st.hp, maxHp: st.hp, atk: st.atk, def: st.def });
  });
  activeBeastObjs().forEach(function (b) {
    var st = beastStat(b), sp = BEASTSP[b.sp];
    allies.push({ kind: 'beast', id: b.id, name: beastName(b), hp: Math.max(0, b.hp), maxHp: st.hp, atk: st.atk, def: st.def, sp: b.sp, hunger: b.hunger, mood: b.mood, down: b.down });
  });
  activeSlaveObjs().forEach(function (s) {
    var st = slaveStat(s), sp = SLAVESP[s.sp];
    allies.push({ kind: 'slave', id: s.id, name: slaveName(s), hp: Math.max(1, s.hp), maxHp: st.hp, atk: st.atk, def: st.def, sp: s.sp, loyalty: s.loyalty });
  });
  var B = {
    foes: foes, target: 0, log: [], round: 1, allies: allies, guard: 0, shield: 0,
    status: {}, mode: opt.mode || (opt.hunt ? 'hunt' : 'battle'),
    boss: !!opt.boss, tower: opt.floor || 0, done: false, enraged: 0, lost: false,
    nextMove: null, reward: { exp: 0, gold: 0, items: [] }, back: opt.back || 'region',
    turn: 0, packN: n, foeSum: base.name
  };
  /* B.foe 는 늘 지금 고른 표적을 가리킨다 (예전 전투 코드와도 맞물린다) */
  Object.defineProperty(B, 'foe', { get: function () { return this.foes[this.target] || this.foes[0]; }, enumerable: true, configurable: true });
  Object.defineProperty(B, 'foeStagger', {
    get: function () { var f = this.foes[this.target]; return f ? f.stagger : 0; },
    set: function (v) { var f = this.foes[this.target]; if (f) f.stagger = v; }, configurable: true
  });
  Object.defineProperty(B, 'foeArmor', {
    get: function () { var f = this.foes[this.target]; return f ? f.armor : 0; },
    set: function (v) { var f = this.foes[this.target]; if (f) f.armor = v; }, configurable: true
  });
  Object.defineProperty(B, 'foeArmorMax', {
    get: function () { var f = this.foes[this.target]; return f ? f.armorMax : 1; },
    set: function (v) { var f = this.foes[this.target]; if (f) f.armorMax = v; }, configurable: true
  });
  Object.defineProperty(B, 'foeStatus', {
    get: function () { var f = this.foes[this.target]; return f ? f.status : {}; },
    set: function (v) { var f = this.foes[this.target]; if (f) f.status = v; }, configurable: true
  });
  Object.defineProperty(B, 'foeDefending', {
    get: function () { var f = this.foes[this.target]; return f ? f.defending : 0; },
    set: function (v) { var f = this.foes[this.target]; if (f) f.defending = v; }, configurable: true
  });
  foes.forEach(function (f) { f.next = chooseMove(f); });
  B.nextMove = foes[0].next;
  UI.battle = B;
  B.order = battleOrder();
  pushLog(n > 1 ? '『' + base.name + '』 ' + numKo(n) + ' 마리가 나타났다.' : '『' + base.name + '』' + jp(base.name, '이') + ' 나타났다.', 'sys');
  codexMon(monId);
  G.hp = clamp(G.hp, 1, hpMax());
  G.stats.battles++;
  go('battle');
}
function aliveFoes() { var B = UI.battle; return B && B.foes ? B.foes.filter(function (f) { return f.hp > 0; }) : []; }
function foeNow() {
  var B = UI.battle; if (!B) return null;
  if (!B.foes) return B.foe;
  var f = B.foes[B.target];
  if (f && f.hp > 0) return f;
  for (var i = 0; i < B.foes.length; i++) if (B.foes[i].hp > 0) { B.target = i; return B.foes[i]; }
  return f || B.foes[0];
}
function foePickNext() {
  var B = UI.battle; if (!B || !B.foes) return;
  for (var i = 0; i < B.foes.length; i++) if (B.foes[i].hp > 0) { B.target = i; return; }
}
window.foeNow = foeNow; window.aliveFoes = aliveFoes;
/* 무리 전체의 이름을 한꺼번에 바꾼다 (습격·검문에서 '강도단 무리'처럼) */
window.btlRaidTitle = function (name, art) {
  var B = UI.battle; if (!B) return;
  (B.foes || [B.foe]).forEach(function (f, i) {
    f.shortName = name;
    f.name = name + ((B.foes && B.foes.length > 1) ? ' ' + (i + 1) : '');
    if (art) f.art = art;
  });
};
function chooseMove(foe) {
  var pool = foe.moves && foe.moves.length ? foe.moves : [ATK('공격')];
  return pick(pool);
}
function pushLog(t, cls) {
  if (!UI.battle) return;
  UI.battle.log.push({ t: t, c: cls || '' });
  if (UI.battle.log.length > 60) UI.battle.log.shift();
  if (G.settings.sound && cls === 'me' ) beep(440, .03);
}

/* 이름 끝소리에 맞춘 조사 (v33: '새을(를)'·'들늑대 1이(가)' 같은 옛 문장 다듬기) */
window.jp = window.jp || function (n, k) {
  try { if (window.josa) { var s = josa(n, k); return s.slice(String(n == null ? '' : n).length); } } catch (e) { }
  return ({ '이': '이(가)', '은': '은(는)', '을': '을(를)', '와': '와(과)' })[k] || '';
};
/* 수를 우리말로: 다섯 마리 */
window.numKo = window.numKo || function (n) {
  var w = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
  return (n >= 1 && n <= 10) ? w[n] : String(n);
};
function battleLine(html) { var l = document.getElementById('blog'); if (l) { l.innerHTML = UI.battle.log.map(function (x) { return '<p class="' + x.c + '">' + x.t + '</p>'; }).join(''); l.scrollTop = l.scrollHeight; } }
function foeMoveName() { return UI.battle && UI.battle.nextMove ? UI.battle.nextMove.n : ''; }

function pAtk() { return eff().atk; }
function pDef() { return eff().def; }
function playerDmg() {
  var e = eff(), B = UI.battle, f = foeNow() || B.foe;
  var spd = battleSpeed({ kind: 'player' }), fspd = battleSpeed({ kind: 'foe', agi: f.agi });
  var slow = clamp((fspd - spd) * .04, -.35, .55);
  var crit = chance(clamp(0.08 + (spd - fspd) * 0.012, 0.03, 0.35));
  var wpn = 0;
  Object.keys(G.equip || {}).forEach(function (k) { if (k === 'weapon') { var it = ITEMS[G.equip[k]]; if (it) wpn = (it.weight || 1); } });
  var d = Math.max(1, Math.round((e.atk * 1.15 * (1 + slow) + wpn * 1.5 - f.def * Math.max(.15, .6 - slow * .5)) * (0.9 + Math.random() * 0.2)));
  if (crit) d = Math.round(d * 1.7);
  return { d: d, crit: crit, slow: slow, spd: spd, fspd: fspd };
}
function hurtFoe(d) {
  var B = UI.battle; if (!B) return;
  var f = foeNow(); if (!f) return;
  var nm = f.name;
  if (f.defending) { d = Math.max(1, Math.round(d * .5)); f.defending = 0; }
  if (f.armorMax === undefined) { f.armorMax = Math.max(4, Math.round(f.def * 2 + 4)); f.armor = f.armorMax; }
  if (f.armor > 0) {
    var ab = Math.min(f.armor, d); f.armor -= ab; d -= ab;
    if (ab > 0) pushLog((window.V33 && V33.armorLine) ? V33.armorLine(nm, ab, f.armor) : nm + '의 방어구가 ' + ab + '만큼 막아냈다.', 'sys');
  }
  var before = f.hp;
  f.hp = Math.max(0, f.hp - d);
  /* 크게 얻어맞거나 방어구가 부서지면 비틀거린다 (포박의 기회) */
  if (f.hp > 0 && (d >= f.maxHp * .18 || (before > f.maxHp * .32 && f.hp <= f.maxHp * .32))) {
    f.stagger = Math.max(f.stagger || 0, 2);
    pushLog('『' + nm + '』' + jp(nm, '이') + ' 비틀거린다 · 지금 포박할 수 있다!', 'sys');
  }
  if (f.hp <= 0) {
    f.down = true;
    pushLog('『' + nm + '』' + jp(nm, '이') + ' 쓰러졌다.' + (aliveFoes().length ? ' 남은 적 ' + aliveFoes().length + '명.' : ''), 'sys');
    foePickNext();
  }
}
function battleWeight() {
  var w = 0;
  Object.keys(G.equip || {}).forEach(function (k) { var id = G.equip[k], it = ITEMS[id]; if (it) w += it.weight || 1; });
  return w;
}
function battleSpeed(u) {
  if (u.kind === 'player') {
    var sp = eff().agi * 2 - battleWeight() * .8;
    var race = (G.monster && G.monster.n) || G.race || '';
    if (race.indexOf('엘프') >= 0 || race.indexOf('고양이') >= 0) sp += 4;
    if (race.indexOf('골렘') >= 0 || race.indexOf('거인') >= 0) sp -= 4;
    if (UI.battle && UI.battle.status.freeze) sp -= 8;
    if (G.place === 'swamp' || G.season === '겨울') sp -= 2;
    return Math.max(1, sp);
  }
  var base = (u.agi || 6) * 2;
  if (u.kind === 'beast') base += 2;
  if (u.kind === 'slave') base -= 1;
  if (u.hp <= 0) base -= 20;
  return Math.max(1, base);
}
function battleOrder() {
  var B = UI.battle; if (!B) return [];
  var list = [{ name: '나', kind: 'player', spd: battleSpeed({ kind: 'player' }) }];
  B.allies.forEach(function (a) { list.push({ name: a.name, kind: a.kind, spd: battleSpeed(a), uid: a.id }); });
  (B.foes || [B.foe]).forEach(function (f, i) {
    if (f.hp <= 0) return;
    list.push({ name: f.name, kind: 'foe', spd: battleSpeed({ kind: 'foe', agi: f.agi }), uid: f.uid || i });
  });
  list.sort(function (a, b) { return b.spd - a.spd; });
  return list;
}
function battleOrderHtml() {
  var B = UI.battle; if (!B || !B.order) return '';
  return '<div class="small" style="margin:4px 0">이번 판 순서 · ' + B.order.map(function (x, i) { return (i + 1) + '.' + x.name + '(' + Math.round(x.spd) + ')'; }).join(' → ') + '</div>';
}
function turnEnd() {
  var B = UI.battle; if (!B || B.done) return;
  (B.foes || []).forEach(function (f) { if (f.stagger > 0) { f.stagger -= 1; } });
  // 아군: 민첩·무게·상태로 순서를 정한다
  B.order = battleOrder();
  var allies = B.allies.slice().sort(function (a, b) { return battleSpeed(b) - battleSpeed(a); });
  var slowest = allies.length ? battleSpeed(allies[allies.length - 1]) : 1;
  allies.forEach(function (a) {
    if (a.hp <= 0 || a.retreated || !aliveFoes().length) return;   /* v34: 겁에 질려 물러난 동료는 이번 수를 거른다 */
    /* v33: 사기가 무너진 동료는 이따금 손을 놓는다 */
    if (window.V33 && V33.allyHesitates && V33.allyHesitates(a)) return;
    var spd = battleSpeed(a);
    if (spd < slowest * .7 && chance(.3)) { pushLog(josa(a.name, '은') + ' 느려서 이번 판을 거른다.', 'sys'); return; }
    var acts = (spd > slowest * 1.8 && a.kind === 'comp') ? 2 : 1;
    for (var act = 0; act < acts && aliveFoes().length; act++) {
      if (act === 1) pushLog(josa(a.name, '이') + ' 빠르게 한 번 더 움직인다!', 'me');
      var tf = foeNow(); if (!tf) break;
      /* v57: 동료도 적 곁까지 걸어가서 친다 — 닿지 않으면 허공을 치지 않는다 */
      try {
        if (window.V57B && V57B.allyGap) {
          var gmsg = V57B.allyGap(B, B.allies.indexOf(a), tf);
          if (gmsg) { pushLog(gmsg, 'sys'); continue; }
        }
      } catch (e1) { }
      var tnm = tf.name;
      if (a.kind === 'comp') {
        var d = Math.max(1, Math.round((a.atk * 1.1 - tf.def * .5) * (0.9 + Math.random() * .2)));
        if (window.V33 && V33.allyK) d = Math.max(1, Math.round(d * V33.allyK(a)));
        hurtFoe(d);
        pushLog(a.name + '의 공격! ' + tnm + '에게 ' + d + ' 피해.', 'me');
      } else if (a.kind === 'guest') {
        var dg = Math.max(1, Math.round((a.atk - tf.def * .4) * (0.9 + Math.random() * .2)));
        if (window.V33 && V33.allyK) dg = Math.max(1, Math.round(dg * V33.allyK(a)));
        hurtFoe(dg);
        pushLog(a.name + '의 공격! ' + tnm + '에게 ' + dg + ' 피해.', 'me');
      } else if (a.kind === 'beast') {
        if (a.hunger < 15 && chance(.4)) { pushLog(josa(a.name, '이') + ' 배고파서 말을 듣지 않는다.', 'sys'); return; }
        if (a.mood < 25 && chance(.25)) { pushLog(josa(a.name, '이') + ' 기분이 나빠 돌아선다.', 'sys'); return; }
        var d2 = Math.max(1, Math.round((a.atk - tf.def * .4) * (0.9 + Math.random() * .2)));
        if (window.V33 && V33.allyK) d2 = Math.max(1, Math.round(d2 * V33.allyK(a)));
        hurtFoe(d2);
        pushLog(josa(a.name, '이') + ' ' + (BEASTSP[a.sp] ? BEASTSP[a.sp].skill : '공격') + '! ' + tnm + '에게 ' + d2 + ' 피해.', 'beast');
      } else if (a.kind === 'slave') {
        if (a.loyalty < 25 && chance(.4)) { pushLog(josa(a.name, '이') + ' 명령을 거부한다.', 'sys'); return; }
        var sp = SLAVESP[a.sp] || {}, d3 = Math.max(1, Math.round((a.atk * (sp.skillPower || 1.1) - tf.def * .4) * (0.9 + Math.random() * .2)));
        if (window.V33 && V33.allyK) d3 = Math.max(1, Math.round(d3 * V33.allyK(a)));
        hurtFoe(d3);
        pushLog(josa(a.name, '이') + ' ' + (sp.skill || '공격') + '! ' + tnm + '에게 ' + d3 + ' 피해.', 'me');
        if (sp.status === 'poison') { tf.status.poison = Math.max(tf.status.poison || 0, 2); }
        if (sp.status === 'freeze' && chance(.4)) { tf.status.freeze = 1; }
        if (sp.status === 'burn') { tf.status.burn = Math.max(tf.status.burn || 0, 2); }
        if (sp.drain) { a.hp = Math.min(a.maxHp, a.hp + Math.round(d3 * .5)); }
      }
    }
  });
  if (!aliveFoes().length) { winBattle(); return; }
  enemyTurn();
}
/* 방어구가 받아 내는 몫 — 관통(penK)은 방어구를 지나쳐 살에 닿는다.
   v47: 우두머리 강타뿐 아니라 정예·일반의 강공과 마법에도 같은 셈이 붙고,
   갑옷에 붙은 결이 그 지나치는 몫을 덜어 낸다. */
function armorTake(d, penK) {
  var B = UI.battle;
  if (B.armorMax === undefined) { B.armorMax = Math.max(6, Math.round(pDef() * 2 + 4)); B.armor = B.armorMax; }
  var byp = penK ? Math.round(d * penK) : 0;
  var rest = Math.max(0, d - byp);
  var ab = Math.max(0, Math.min(B.armor, rest));
  B.armor -= ab;
  return { ab: ab, byp: byp };
}
function enemyTurn() {
  var B = UI.battle; if (!B || B.done) return;
  /* 전장 자리 싸움: 적이 먼저 걸어오는 것을 보여 준 뒤에 친다 */
  if (window.TAC && window.TAC.enter) {
    if (window.TAC.enter(function () { try { enemyTurn(); } catch (e) { } })) return;
  }
  var alive = (B.foes || [B.foe]).filter(function (f) { return f.hp > 0; });
  alive.forEach(function (f) {
    if (B.done || G.hp <= 0) return;
    B.target = B.foes ? B.foes.indexOf(f) : 0;
    if (f.panic) { pushLog('『' + f.name + '』' + jp(f.name, '은') + ' 겁에 질려 뒤로 물러선다.', 'foe'); return; }
    if (f._noReach) { f._noReach = 0;
      /* v44: 우두머리는 닿지 않아도 포효·부하 소환으로 제 몫을 한다 */
      if (window.V44 && V44.foeSpecial && V44.foeSpecial(f, f.next || (f.next = chooseMove(f)), 1)) return;
      pushLog('『' + f.name + '』' + jp(f.name, '이') + ' 거리를 좁히며 숨을 고른다.', 'sys'); return; }
    if (f.status && f.status.freeze > 0) { f.status.freeze = 0; pushLog(josa(f.name, '은') + ' 얼어붙어 움직이지 못한다.', 'sys'); return; }
    var mv = f.next || (f.next = chooseMove(f));
    var mult = mv.m || 1;
    /* v44: 우두머리 전용 기술(포효·강타·부하 소환·연계)은 v44 가 제 손으로 친다 */
    if (window.V44 && V44.foeSpecial && V44.foeSpecial(f, mv)) return;
    if (mv.t === 'def') { f.defending = 1; pushLog(josa(f.name, '이') + ' 몸을 웅크려 방어한다.', 'foe'); return; }
    if (mv.t === 'heal') { var h = Math.round(f.maxHp * .12); f.hp = Math.min(f.maxHp, f.hp + h); pushLog(josa(f.name, '이') + ' 상처를 회복한다. +' + h, 'foe'); return; }
    if (mv.t === 'summon') { pushLog(josa(f.name, '이') + ' 부하를 부른다.', 'foe'); damagePlayerOrAlly(Math.round(f.atk * .6)); return; }
    if (mv.t === 'fear') {
      pushLog(f.name + '의 눈이 빛난다. 몸이 굳는다.', 'foe');
      if (!G.flags.fearworn) { damagePlayerOrAlly(Math.round(f.atk * .8)); }
      return;
    }
    var hits = mv.hits || 1;
    for (var i = 0; i < hits; i++) {
      if (B.done || G.hp <= 0) return;
      var raw = f.atk * mult * (B.enraged ? 1.3 : 1) * (0.9 + Math.random() * .2);
      var dmg = Math.max(1, Math.round(raw - pDef() * 0.55));
      var target = pickTarget();
      /* v57: 근접하는 적은 곁에 선 상대만 친다 — 멀리 선 동료를 때리던 것을 막는다 */
      try { if (target.kind === 'ally' && window.V57B && V57B.foeReachAlly && !V57B.foeReachAlly(f, target.a)) target = { kind: 'player' }; } catch (e0) { }
      B.evaded = 0;
      if (window.TAC && TAC.foeHit) { try { dmg = TAC.foeHit(f, mv, dmg, target); } catch (e) { } }
      /* v58: 명중률 — 방패 올리기·창벽·겨루기·엄폐가 적의 칼을 떨어뜨린다 */
      if (window.V58B && V58B.enemyHit) {
        try {
          var hr = V58B.enemyHit(f, mv, dmg, target);
          if (hr && hr.miss) { if (hr.line) pushLog(hr.line, 'sys'); continue; }
          if (hr && hr.dmg != null) dmg = hr.dmg;
        } catch (e58) { }
      }
      if (target.kind === 'player') {
        if (B.guard) { dmg = Math.round(dmg * .45); }
        if (B.shield > 0) dmg = Math.round(dmg * .6);
        var penK = (window.V47 && V47.enemyPen) ? V47.enemyPen(f, mv) : 0;
        var take = armorTake(dmg, penK);
        dmg = Math.max(0, dmg - take.ab);
        if (take.byp >= 2 && take.ab > 0) pushLog('강한 일격이 방어구를 ' + take.byp + '만큼 지나쳐 들어간다.', 'sys');
        if (take.ab > 0) pushLog((window.V33 && V33.armorLine) ? V33.armorLine('', take.ab, B.armor) : '방어구가 ' + take.ab + '만큼 막아냈다.', 'sys');
        G.hp = Math.max(0, G.hp - dmg);
        if (dmg > 0) pushLog(f.name + '의 ' + mv.n + '! ' + dmg + ' 피해를 입었다.', 'foe');
        else if (B.evaded) pushLog(f.name + '의 ' + mv.n + '! 가볍게 비켜 세웠다.', 'sys');
        else pushLog(f.name + '의 ' + mv.n + '! 방어구가 막아냈다.', 'sys');
        if (mv.t === 'poison') B.status.poison = 3;
        if (mv.t === 'burn') B.status.burn = 3;
        if (mv.t === 'freeze') B.status.freeze = 1;
        if (mv.t === 'drain') { f.hp = Math.min(f.maxHp, f.hp + Math.round(dmg * .5)); }
        if (G.hp <= 0) {
          /* v58: 구사일생 — 한 번은 체력 1로 버틴다 */
          var stood = 0;
          try { stood = window.V58B && V58B.lastStand ? V58B.lastStand() : 0; } catch (e59) { }
          if (!stood) { loseBattle(); return; }
        }
      } else {
        var a = target.a;
        var ad = Math.max(1, Math.round(dmg * (a.def ? .6 : .8)));
        a.hp = Math.max(0, a.hp - ad);
        pushLog(f.name + '의 ' + mv.n + '! ' + josa(a.name, '이') + ' ' + ad + ' 피해를 입었다.', 'foe');
        /* v59: 동료의 구사일생 — 쓰러질 일격을 한 번 체력 1로 버틴다 */
        if (a.hp <= 0) { try { if (window.V59B && V59B.allyLastStand) V59B.allyLastStand(a); } catch (e59) { } }
        if (a.hp <= 0) {
          pushLog(josa(a.name, '이') + ' 쓰러졌다.', 'sys');
          if (a.kind === 'beast') { var bb = G.beasts[a.id]; if (bb) { bb.hp = 0; bb.down = 1; } }
          if (a.kind === 'slave') { var ss = G.slaves[a.id]; if (ss) { ss.hp = 1; ss.loyalty = clamp(ss.loyalty - 8, 0, 100); } }
          /* v58: 아군이 쓰러지면 내 사기가 떨어지고 적은 기세를 올린다 */
          try { if (window.V58B && V58B.allyDown) V58B.allyDown(a); } catch (e57) { }
        }
      }
    }
  });
  foePickNext();
  endRound();
}
function pickTarget() {
  var B = UI.battle, alive = B.allies.filter(function (a) { return a.hp > 0 && !a.retreated; });
  if (!alive.length || chance(.5)) return { kind: 'player' };
  return { kind: 'ally', a: pick(alive) };
}
function damagePlayerOrAlly(d) {
  var B = UI.battle, t = pickTarget();
  if (t.kind === 'player') {
    if (B.armorMax === undefined) { B.armorMax = Math.max(6, Math.round(pDef() * 2 + 4)); B.armor = B.armorMax; }
    var ab2 = Math.min(B.armor, d); B.armor -= ab2; d -= ab2;
    if (ab2 > 0) pushLog((window.V33 && V33.armorLine) ? V33.armorLine('', ab2, B.armor) : '방어구가 ' + ab2 + '만큼 막아냈다.', 'sys');
    G.hp = Math.max(0, G.hp - d); if (d > 0) pushLog('피해 ' + d, 'foe'); if (G.hp <= 0) loseBattle();
  }
  else { t.a.hp = Math.max(0, t.a.hp - d); pushLog(josa(t.a.name, '이') + ' ' + d + ' 피해를 입었다.', 'foe'); }
}
function endRound() {
  var B = UI.battle; if (!B || B.done) return;
  B.guard = 0;
  /* 버티는 결(독·화상 저항)이 있으면 그만큼 덜 아프다 */
  var dotK = (window.V47 && V47.dotK) ? V47.dotK() : 1;
  if (B.status.poison > 0) { B.status.poison--; var d = Math.max(1, Math.round(Math.max(3, Math.round(hpMax() * .05)) * dotK)); G.hp = Math.max(1, G.hp - d); pushLog('독이 퍼진다. ' + d + ' 피해.', 'sys'); }
  if (B.status.burn > 0) { B.status.burn--; var d2 = Math.max(1, Math.round(Math.max(3, Math.round(hpMax() * .06)) * dotK)); G.hp = Math.max(1, G.hp - d2); pushLog('불티가 탄다. ' + d2 + ' 피해.', 'sys'); }
  (B.foes || []).forEach(function (f) {
    if (f.hp <= 0) return;
    if (f.status.poison > 0) { f.status.poison--; var fd = Math.max(2, Math.round(f.maxHp * .04)); f.hp = Math.max(0, f.hp - fd); pushLog(josa(f.name, '이') + ' 독에 시달린다. ' + fd, 'sys'); }
    if (f.status.burn > 0) { f.status.burn--; var fb = Math.max(2, Math.round(f.maxHp * .05)); f.hp = Math.max(0, f.hp - fb); pushLog(josa(f.name, '이') + ' 탄다. ' + fb, 'sys'); }
    if (f.hp <= 0) pushLog('『' + f.name + '』' + jp(f.name, '가') + ' 쓰러졌다.', 'sys');
    f.next = chooseMove(f);
  });
  B.round++;
  if (!aliveFoes().length) { winBattle(); return; }
  if (G.hp <= 0) { loseBattle(); return; }
  foePickNext();
  B.order = battleOrder();
  B.nextMove = B.foe.next;
  render();
}
function winBattle() {
  var B = UI.battle; if (!B || B.done) return;
  B.done = true; B.won = true;
  var foes = (B.foes || [B.foe]).filter(function (f) { return (f.captured || f.hp <= 0) && !f.escaped; });
  var exp = 0, g = 0, items = [];
  var huntBonus = B.mode === 'hunt' ? 1 : 0;
  var beastBonus = 0;
  activeBeastObjs().forEach(function (b) {
    var ab = BEASTSP[b.sp].ability;
    if (ab === '냄새 추적') beastBonus += .35;
    if (ab === '보물 찾기') beastBonus += .25;
    if (ab === '먼 눈') exp += 3;
  });
  foes.forEach(function (f) {
    exp += f.exp || 0;
    g += f.gold || 0;
    if (huntBonus) {
      items.push(['meat', 1 + rnd(2)]);
      if (chance(.6)) items.push(['leather', 1]);
      G.stats.hunts++;
      questProgress('hunt', f.id, 1);
    }
    var n0 = items.length;
    (f.drops || []).forEach(function (d) {
      if (chance((d[2] || 50) / 100 + beastBonus)) items.push([d[0], d[1] || 1]);
    });
    /* ?v=70: 사냥(짐승)은 잡은 마리마다 가죽·깃을 반드시 하나 남긴다 —
       같은 짐승을 잡았는데 아무 흔적도 안 남아 '전리품이 빠졌다'로 보이던 것을 바로잡는다. */
    if (huntBonus) {
      var pelt = (f.drops || []).filter(function (d) { return d && d[0] !== 'meat'; })[0];
      if (pelt) {
        var gotPelt = false;
        for (var ii = n0; ii < items.length; ii++) if (items[ii][0] === pelt[0]) gotPelt = true;
        if (!gotPelt) items.push([pelt[0], pelt[1] || 1]);
      }
    }
    G.kills[f.id] = (G.kills[f.id] || 0) + 1;
    codexMon(f.id, true);
    questProgress('kill', f.id, 1);
    G.stats.wins++;
    if (G.stats.wins === 1) unlockAch('first');
    if (G.kills[f.id] >= 10) unlockAch('hunter');
  });
  if (huntBonus) g += 4;
  if (G.stats.hunts >= 10) unlockAch('hunter');
  var bag = {};
  items.forEach(function (it) { bag[it[0]] = (bag[it[0]] || 0) + it[1]; });
  /* ?v=71: bagAddChecked가 안에서 이미 담으므로, 성공했을 때 바깥에서 또 담으면 전리품이 두 배가 된다. 무게 검사가 있을 때는 그쪽에만 맡기고, 없을 때만 직접 담는다. */
  for (var id in bag) { if (window.bagAddChecked) bagAddChecked(id, bag[id]); else addItem(id, bag[id]); }
  gainExp(exp); gold(g);
  if (B.tower) {
    G.tower = Math.max(G.tower, B.tower);
    if (B.tower >= 10) unlockAch('tower10');
    if (B.tower % 5 === 0) { gold(50 + B.tower * 10); addItem('seal', 1); }
  }
  if (B.mode === 'hunt') { beastList().forEach(function (b) { b.exp = (b.exp || 0) + 6; beastLevel(b); b.hunger = clamp(b.hunger + 5, 0, 100); b.hp = Math.min(beastStat(b).hp, b.hp + 8); }); }
  B.reward = { exp: exp, gold: g, items: items };
  pushLog('이겼다! 적 ' + foes.length + '명을 쓰러뜨렸다 · 경험 ' + exp + ' · 금화 ' + g, 'sys');
  autoSave();
  beep(880, .12);
  render();
  if (B.tower) UI.towerFloor = B.tower + 1;
}
function loseBattle() {
  var B = UI.battle; if (!B || B.done) return;
  B.done = true; B.lost = true; B.won = false;
  /* 패배의 값: 금화를 빼앗기고, 짐을 떨어뜨리고, 부상으로 기력이 준다 */
  var lostGold = Math.min(G.gold, Math.max(5, Math.round(G.gold * .15)));
  if (G.gold > 0) gold(-lostGold);
  var dropped = [];
  var bagIds = Object.keys(G.bag || {}).filter(function (k) { return (G.bag[k] || 0) > 0 && ITEMS[k] && !ITEMS[k].quest; });
  if (bagIds.length) {
    var dropId = pick(bagIds);
    var dn = Math.min(G.bag[dropId], 1 + rnd(2));
    if (takeItem(dropId, dn)) dropped.push(itemName(dropId) + ' ×' + dn);
  }
  G.fatigue = clamp((G.fatigue || 0) + 26, 0, 100);   /* v34: 부상은 G.v34.inj 목록이 남긴다 */
  G.hp = Math.max(1, Math.round(hpMax() * .28));
  G.mp = Math.max(0, Math.round(G.mp * .3));
  B.penalty = { gold: lostGold, items: dropped, fatigue: G.fatigue };
  pushLog('쓰러졌다.' + (lostGold ? ' 금화 ' + lostGold + jp(String(lostGold), '을') + ' 잃었다.' : '') + (dropped.length ? ' 떨어뜨린 짐 · ' + dropped.join(', ') : ''), 'sys');
  if (B.mode === 'tower') { UI.towerFloor = 1; }
  autoSave(); render();
}
function fleeBattle() {
  var B = UI.battle; if (!B) return;
  if (B.boss || B.tower) { toast('도망칠 수 없다'); return; }
  var f0 = foeNow() || B.foe;
  var p = clamp(.45 + (eff().agi - f0.agi) * .02, .15, .85);
  activeBeastObjs().forEach(function (b) { if (BEASTSP[b.sp].ability === '은밀한 발') p += .15; });
  if (chance(p)) { pushLog('도망쳤다.', 'sys'); UI.battle.done = true; render(); setTimeout(function () { go(B.back || 'region'); }, 500); }
  else { pushLog('도망치지 못했다!', 'sys'); enemyTurn(); }
}
function useSkillBattle(id) {
  var B = UI.battle, s = SKILLS[id]; if (!B || !s) return;
  if (G.mp < s.mp) { toast('마력이 모자란다'); return; }
  G.mp -= s.mp;
  if (s.heal) { healHp(s.heal); pushLog(s.name + '! 체력 ' + s.heal + ' 회복.', 'me'); }
  if (s.cure) { B.status.poison = 0; B.status.burn = 0; pushLog('독과 화상이 씻겼다.', 'me'); }
  if (s.shield) { B.shield = s.shield; pushLog('재의 방패가 몸을 감쌌다.', 'me'); }
  if (s.power) {
    var targets = s.aoe ? aliveFoes() : (foeNow() ? [foeNow()] : []);
    targets.forEach(function (tf) {
      var hits = s.hits || 1;
      for (var i = 0; i < hits; i++) {
        var def = s.pierce ? 0 : tf.def * .6;
        var d = Math.max(1, Math.round(eff().atk * s.power - def));
        B.target = B.foes ? B.foes.indexOf(tf) : 0;
        hurtFoe(d); pushLog(s.name + '! ' + tf.name + '에게 ' + d + ' 피해.', 'me');
      }
      if (s.freeze) tf.status.freeze = 1;
      if (s.burn) tf.status.burn = Math.max(tf.status.burn || 0, 2);
    });
  }
  if (!aliveFoes().length) { winBattle(); return; }
  turnEnd();
}
function useItemBattle(id) {
  var it = ITEMS[id], B = UI.battle; if (!it || !B) return;
  if (!takeItem(id, 1)) return;
  if (it.heal) { healHp(it.heal); pushLog(josa(it.name, '을') + ' 먹었다. 체력 ' + it.heal + ' 회복.', 'me'); }
  if (it.mana) { healMp(it.mana); pushLog('마력 ' + it.mana + ' 회복.', 'me'); }
  if (it.cure) { B.status.poison = 0; B.status.burn = 0; pushLog('몸속 독이 씻겼다.', 'me'); }
  if (it.buff) { G.buff = { atk: it.buff.atk || 0, def: it.buff.def || 0, agi: it.buff.agi || 0 }; pushLog('기운이 오른다.', 'me'); }
  turnEnd();
}
function tryEnslave(tool) {
  var B = UI.battle; if (!B) return;
  var foe = B.foe;
  if (!foe.capturable || foe.rank === '우두머리') { toast('이 몬스터는 노예로 삼을 수 없다'); return; }
  if (foe.hp > foe.maxHp * .25) { toast('체력을 더 떨어뜨려야 한다'); return; }
  if (!hasItem(tool, 1)) { toast('도구가 없다'); return; }
  takeItem(tool, 1);
  var base = foe.rank === '중간 우두머리' ? .16 : (foe.rank === '강적' ? .32 : .55);
  base += (G.level - foe.lv) * .03;
  base += (ITEMS[tool].cap || 0);
  var eye = ITEMS[G.equip.charm] && ITEMS[G.equip.charm].cap ? ITEMS[G.equip.charm].cap : 0;
  base += eye;
  var p = clamp(base, .05, .95);
  pushLog(tool === 'chain' ? '사슬을 던졌다!' : '굴복의 빛을 비췄다!', 'me');
  if (chance(p)) {
    var sp = SLAVESP[foe.id];
    if (!sp) { toast('이 몬스터는 노예로 삼을 수 없다'); return; }
    if (slaveList().length >= 6) { toast('노예가 너무 많다 · 하나를 놓아주어라'); return; }
    G.slaveSeq++;
    var id = 's' + G.slaveSeq;
    var st = slaveStat({ sp: foe.id, level: 1, up: 0 });
    G.slaves[id] = { id: id, sp: foe.id, name: sp.name, level: 1, exp: 0, loyalty: 40, hp: st.hp, up: 0, days: 0 };
    if (G.activeSlaves.length < 2) G.activeSlaves.push(id);
    G.stats.slaves++;
    unlockAch('slavemaster');
    questProgress('slave', '', 1);
    pushLog(josa(foe.name, '이') + ' 고개를 숙였다. 노예가 되었다!', 'sys');
    toast('노예가 생겼다 · 노예 목록에서 이름을 붙여라');
    B.foe.hp = 0; winBattle(); return;
  } else {
    B.enraged = 1;
    pushLog('굴복하지 않았다! 격노한다!', 'foe');
    enemyTurn();
  }
}
function beastLevel(b) {
  var need = b.level * 20;
  while ((b.exp || 0) >= need) { b.exp -= need; b.level++; need = b.level * 20; toast(josa(beastName(b), '이') + ' 자랐다 · ' + b.level + '단계'); }
}
function slaveLevel(s) {
  var need = s.level * 25;
  while ((s.exp || 0) >= need) { s.exp -= need; s.level++; need = s.level * 25; }
}
