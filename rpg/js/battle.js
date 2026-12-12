/* ── 전투 ─────────────────────────────────── */
var BSTAT = { poison: ['중독', '독이 퍼진다'], burn: ['화상', '불티가 붙었다'], freeze: ['빙결', '얼어붙었다'], bleed: ['출혈', '피가 흐른다'] };

function startBattle(monId, opt) {
  UI.btlArmorSeed = 1;
  opt = opt || {};
  var base = MON[monId];
  if (!base) { toast('몬스터를 찾지 못했다'); return; }
  var lvScale = opt.floor ? 1 + opt.floor * 0.09 : 1;
  var hp = Math.round(base.hp * lvScale * (opt.elite ? 1.4 : 1));
  var foe = {
    id: monId, name: opt.floor ? ('탑 ' + opt.floor + '층 · ' + base.name) : base.name, lv: base.lv + (opt.floor || 0),
    hp: hp, maxHp: hp, atk: Math.round(base.atk * lvScale), def: Math.round(base.def * lvScale), agi: base.agi,
    moves: base.moves || [ATK('공격')], rank: base.rank || '일반', capturable: base.capturable !== false,
    art: base.art, drops: base.drops || [], exp: Math.round(base.exp * lvScale), gold: Math.round(base.gold * lvScale),
    elem: base.elem, hunt: !!opt.hunt, floor: opt.floor || 0,
    family: base.family, heads: base.heads, weak: base.weak, elemWeak: base.weak, behavior: base.behavior, regen: base.regen, rule: base.rule, shaman: base.shaman,
    desc: base.desc
  };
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
  UI.battle = {
    foe: foe, log: [], round: 1, allies: allies, guard: 0, shield: 0,
    status: {}, foeStatus: {}, mode: opt.mode || (opt.hunt ? 'hunt' : 'battle'),
    boss: !!opt.boss, tower: opt.floor || 0, done: false, enraged: 0,
    nextMove: null, foeDefending: 0,
    foeArmor: Math.max(4, Math.round(Math.round(base.def * lvScale) * 2 + 4)), foeArmorMax: Math.max(4, Math.round(Math.round(base.def * lvScale) * 2 + 4)), reward: { exp: 0, gold: 0, items: [] }, back: opt.back || 'region',
    turn: 0
  };
  UI.battle.order = battleOrder();
  UI.battle.nextMove = chooseMove(foe);
  pushLog('『' + foe.name + '』이(가) 나타났다.', 'sys');
  codexMon(foe.id);
  G.hp = clamp(G.hp, 1, hpMax());
  G.stats.battles++;
  go('battle');
}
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
function battleLine(html) { var l = document.getElementById('blog'); if (l) { l.innerHTML = UI.battle.log.map(function (x) { return '<p class="' + x.c + '">' + x.t + '</p>'; }).join(''); l.scrollTop = l.scrollHeight; } }
function foeMoveName() { return UI.battle && UI.battle.nextMove ? UI.battle.nextMove.n : ''; }

function pAtk() { return eff().atk; }
function pDef() { return eff().def; }
function playerDmg() {
  var e = eff(), B = UI.battle;
  var spd = battleSpeed({ kind: 'player' }), fspd = battleSpeed({ kind: 'foe', agi: B.foe.agi });
  var slow = clamp((fspd - spd) * .04, -.35, .55);
  var crit = chance(clamp(0.08 + (spd - fspd) * 0.012, 0.03, 0.35));
  var wpn = 0;
  Object.keys(G.equip || {}).forEach(function (k) { if (k === 'weapon') { var it = ITEMS[G.equip[k]]; if (it) wpn = (it.weight || 1); } });
  var d = Math.max(1, Math.round((e.atk * 1.15 * (1 + slow) + wpn * 1.5 - B.foe.def * Math.max(.15, .6 - slow * .5)) * (0.9 + Math.random() * 0.2)));
  if (crit) d = Math.round(d * 1.7);
  return { d: d, crit: crit, slow: slow, spd: spd, fspd: fspd };
}
function hurtFoe(d) {
  var B = UI.battle; if (!B) return;
  if (B.foeDefending) { d = Math.max(1, Math.round(d * .5)); B.foeDefending = 0; }
  if (B.foeArmorMax === undefined) { B.foeArmorMax = Math.max(4, Math.round(B.foe.def * 2 + 4)); B.foeArmor = B.foeArmorMax; }
  if (B.foeArmor > 0) {
    var ab = Math.min(B.foeArmor, d); B.foeArmor -= ab; d -= ab;
    if (ab > 0) pushLog(B.foe.name + '의 방어구가 ' + ab + '을 받아냈다.', 'sys');
  }
  var before = B.foe.hp;
  B.foe.hp = Math.max(0, B.foe.hp - d);
  /* 크게 얻어맞거나 방어구가 부서지면 비틀거린다 (포박의 기회) */
  if (B.foe.hp > 0 && (d >= B.foe.maxHp * .18 || (before > B.foe.maxHp * .32 && B.foe.hp <= B.foe.maxHp * .32))) {
    B.foeStagger = Math.max(B.foeStagger || 0, 2);
    if (!B.stagMsg) { B.stagMsg = 1; pushLog('『' + B.foe.name + '』이(가) 비틀거린다 · 지금 포박할 수 있다!', 'sys'); }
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
  B.allies.forEach(function (a) { list.push({ name: a.name, kind: a.kind, spd: battleSpeed(a) }); });
  list.push({ name: B.foe.name, kind: 'foe', spd: battleSpeed({ kind: 'foe', agi: B.foe.agi }) });
  list.sort(function (a, b) { return b.spd - a.spd; });
  return list;
}
function battleOrderHtml() {
  var B = UI.battle; if (!B || !B.order) return '';
  return '<div class="small" style="margin:4px 0">이번 판 순서 · ' + B.order.map(function (x, i) { return (i + 1) + '.' + x.name + '(' + Math.round(x.spd) + ')'; }).join(' → ') + '</div>';
}
function turnEnd() {
  var B = UI.battle; if (!B || B.done) return;
  if (B.foeStagger > 0) { B.foeStagger -= 1; if (B.foeStagger <= 0) B.stagMsg = 0; }
  // 아군: 민첩·무게·상태로 순서를 정한다
  B.order = battleOrder();
  var allies = B.allies.slice().sort(function (a, b) { return battleSpeed(b) - battleSpeed(a); });
  var slowest = allies.length ? battleSpeed(allies[allies.length - 1]) : 1;
  allies.forEach(function (a) {
    if (a.hp <= 0 || B.foe.hp <= 0) return;
    var spd = battleSpeed(a);
    if (spd < slowest * .7 && chance(.3)) { pushLog(a.name + '은(는) 느려서 이번 판을 거른다.', 'sys'); return; }
    var acts = (spd > slowest * 1.8 && a.kind === 'comp') ? 2 : 1;
    for (var act = 0; act < acts && B.foe.hp > 0; act++) {
    if (act === 1) pushLog(a.name + '이(가) 빠르게 한 번 더 움직인다!', 'me');
    if (a.kind === 'comp') {
      var d = Math.max(1, Math.round((a.atk * 1.1 - B.foe.def * .5) * (0.9 + Math.random() * .2)));
      hurtFoe(d);
      pushLog(a.name + '의 공격! ' + B.foe.name + '에게 ' + d + ' 피해.', 'me');
    } else if (a.kind === 'beast') {
      if (a.hunger < 15 && chance(.4)) { pushLog(a.name + '이(가) 배고파서 말을 듣지 않는다.', 'sys'); return; }
      if (a.mood < 25 && chance(.25)) { pushLog(a.name + '이(가) 기분이 나빠 돌아선다.', 'sys'); return; }
      var d2 = Math.max(1, Math.round((a.atk - B.foe.def * .4) * (0.9 + Math.random() * .2)));
      hurtFoe(d2);
      pushLog(a.name + '이(가) ' + (BEASTSP[a.sp] ? BEASTSP[a.sp].skill : '공격') + '! ' + d2 + ' 피해.', 'beast');
    } else if (a.kind === 'slave') {
      if (a.loyalty < 25 && chance(.4)) { pushLog(a.name + '이(가) 명령을 거부한다.', 'sys'); return; }
      var sp = SLAVESP[a.sp] || {}, d3 = Math.max(1, Math.round((a.atk * (sp.skillPower || 1.1) - B.foe.def * .4) * (0.9 + Math.random() * .2)));
      hurtFoe(d3);
      pushLog(a.name + '이(가) ' + (sp.skill || '공격') + '! ' + d3 + ' 피해.', 'me');
      if (sp.status === 'poison') { B.foeStatus.poison = Math.max(B.foeStatus.poison || 0, 2); }
      if (sp.status === 'freeze' && chance(.4)) { B.foeStatus.freeze = 1; }
      if (sp.status === 'burn') { B.foeStatus.burn = Math.max(B.foeStatus.burn || 0, 2); }
      if (sp.drain) { a.hp = Math.min(a.maxHp, a.hp + Math.round(d3 * .5)); }
    }
    }
  });
  if (B.foe.hp <= 0) { winBattle(); return; }
  // 적
  enemyTurn();
}
function enemyTurn() {
  var B = UI.battle; if (!B || B.done) return;
  if (B.foeStatus.freeze > 0) { B.foeStatus.freeze = 0; pushLog(B.foe.name + '은(는) 얼어붙어 움직이지 못한다.', 'sys'); endRound(); return; }
  var mv = B.nextMove || ATK('공격');
  var mult = mv.m || 1;
  if (mv.t === 'def') { B.foeDefending = 1; pushLog(B.foe.name + '이(가) 몸을 웅크려 방어한다.', 'foe'); endRound(); return; }
  if (mv.t === 'heal') { var h = Math.round(B.foe.maxHp * .12); B.foe.hp = Math.min(B.foe.maxHp, B.foe.hp + h); pushLog(B.foe.name + '이(가) 상처를 회복한다. +' + h, 'foe'); endRound(); return; }
  if (mv.t === 'summon') { pushLog(B.foe.name + '이(가) 부하를 부른다.', 'foe'); var d = Math.round(B.foe.atk * .6); damagePlayerOrAlly(d); endRound(); return; }
  if (mv.t === 'fear') {
    pushLog(B.foe.name + '의 눈이 빛난다. 몸이 굳는다.', 'foe');
    if (!G.flags.fearworn) { damagePlayerOrAlly(Math.round(B.foe.atk * .8)); }
    endRound(); return;
  }
  var hits = mv.hits || 1;
  for (var i = 0; i < hits; i++) {
    if (B.done) return;
    var raw = B.foe.atk * mult * (B.enraged ? 1.3 : 1) * (0.9 + Math.random() * .2);
    var dmg = Math.max(1, Math.round(raw - pDef() * 0.55));
    // 방어·회피
    var target = pickTarget();
    if (target.kind === 'player') {
      if (B.guard) { dmg = Math.round(dmg * .45); }
      if (B.shield > 0) dmg = Math.round(dmg * .6);
      var dodge = clamp(0.05 + (eff().agi - B.foe.agi) * 0.015, 0.02, 0.3);
      // 100% 명중: 빗나감 없음
      if (B.armorMax === undefined) { B.armorMax = Math.max(6, Math.round(pDef() * 2 + 4)); B.armor = B.armorMax; }
      var ab = Math.min(B.armor, dmg); B.armor -= ab; dmg -= ab;
      if (ab > 0) pushLog('방어구가 ' + ab + '을 받아냈다.', 'sys');
      G.hp = Math.max(0, G.hp - dmg);
      if (dmg > 0) pushLog(B.foe.name + '의 ' + mv.n + '! ' + dmg + ' 피해를 입었다.', 'foe');
      else pushLog(B.foe.name + '의 ' + mv.n + '! 방어구가 막아냈다.', 'sys');
      if (mv.t === 'poison') B.status.poison = 3;
      if (mv.t === 'burn') B.status.burn = 3;
      if (mv.t === 'freeze') B.status.freeze = 1;
      if (mv.t === 'drain') { B.foe.hp = Math.min(B.foe.maxHp, B.foe.hp + Math.round(dmg * .5)); }
      if (mv.t === 'magic') { /* 방어 무시 */ }
      if (G.hp <= 0) { loseBattle(); return; }
    } else {
      var a = target.a;
      var ad = Math.max(1, Math.round(dmg * (a.def ? .6 : .8)));
      a.hp = Math.max(0, a.hp - ad);
      pushLog(B.foe.name + '의 ' + mv.n + '! ' + a.name + '이(가) ' + ad + ' 피해를 입었다.', 'foe');
      if (a.hp <= 0) {
        pushLog(a.name + '이(가) 쓰러졌다.', 'sys');
        if (a.kind === 'beast') { var bb = G.beasts[a.id]; if (bb) { bb.hp = 0; bb.down = 1; } }
        if (a.kind === 'slave') { var ss = G.slaves[a.id]; if (ss) { ss.hp = 1; ss.loyalty = clamp(ss.loyalty - 8, 0, 100); } }
      }
    }
  }
  endRound();
}
function pickTarget() {
  var B = UI.battle, alive = B.allies.filter(function (a) { return a.hp > 0; });
  if (!alive.length || chance(.5)) return { kind: 'player' };
  return { kind: 'ally', a: pick(alive) };
}
function damagePlayerOrAlly(d) {
  var B = UI.battle, t = pickTarget();
  if (t.kind === 'player') {
    if (B.armorMax === undefined) { B.armorMax = Math.max(6, Math.round(pDef() * 2 + 4)); B.armor = B.armorMax; }
    var ab2 = Math.min(B.armor, d); B.armor -= ab2; d -= ab2;
    if (ab2 > 0) pushLog('방어구가 ' + ab2 + '을 받아냈다.', 'sys');
    G.hp = Math.max(0, G.hp - d); if (d > 0) pushLog('피해 ' + d, 'foe'); if (G.hp <= 0) loseBattle();
  }
  else { t.a.hp = Math.max(0, t.a.hp - d); pushLog(t.a.name + '이(가) ' + d + ' 피해를 입었다.', 'foe'); }
}
function endRound() {
  var B = UI.battle; if (!B || B.done) return;
  B.guard = 0;
  if (B.status.poison > 0) { B.status.poison--; var d = Math.max(3, Math.round(hpMax() * .05)); G.hp = Math.max(1, G.hp - d); pushLog('독이 퍼진다. ' + d + ' 피해.', 'sys'); }
  if (B.status.burn > 0) { B.status.burn--; var d2 = Math.max(3, Math.round(hpMax() * .06)); G.hp = Math.max(1, G.hp - d2); pushLog('불티가 탄다. ' + d2 + ' 피해.', 'sys'); }
  if (B.foeStatus.poison > 0) { B.foeStatus.poison--; var fd = Math.max(2, Math.round(B.foe.maxHp * .04)); B.foe.hp = Math.max(0, B.foe.hp - fd); pushLog(B.foe.name + '이(가) 독에 시달린다. ' + fd, 'sys'); }
  if (B.foeStatus.burn > 0) { B.foeStatus.burn--; var fb = Math.max(2, Math.round(B.foe.maxHp * .05)); B.foe.hp = Math.max(0, B.foe.hp - fb); pushLog(B.foe.name + '이(가) 탄다. ' + fb, 'sys'); }
  B.round++;
  if (B.foe.hp <= 0) { winBattle(); return; }
  if (G.hp <= 0) { loseBattle(); return; }
  B.order = battleOrder();
  B.nextMove = chooseMove(B.foe);
  render();
}
function winBattle() {
  var B = UI.battle; if (!B || B.done) return;
  B.done = true;
  var foe = B.foe;
  var exp = foe.exp, g = foe.gold, items = [];
  var huntBonus = B.mode === 'hunt' ? 1 : 0;
  var beastBonus = 0;
  activeBeastObjs().forEach(function (b) {
    var ab = BEASTSP[b.sp].ability;
    if (ab === '냄새 추적') beastBonus += .35;
    if (ab === '보물 찾기') beastBonus += .25;
    if (ab === '먼 눈') exp += 3;
  });
  if (huntBonus) {
    var prey = MON[foe.id] || {};
    items.push(['meat', 1 + rnd(2)]);
    if (chance(.6)) items.push(['leather', 1]);
    g += 4;
    G.stats.hunts++;
    questProgress('hunt', foe.id, 1);
  }
  (foe.drops || []).forEach(function (d) {
    if (chance((d[2] || 50) / 100 + beastBonus)) items.push([d[0], d[1] || 1]);
  });
  var bag = {};
  items.forEach(function (it) { bag[it[0]] = (bag[it[0]] || 0) + it[1]; });
  for (var id in bag) addItem(id, bag[id]);
  gainExp(exp); gold(g);
  G.kills[foe.id] = (G.kills[foe.id] || 0) + 1;
  codexMon(foe.id, true);
  questProgress('kill', foe.id, 1);
  G.stats.wins++;
  if (G.stats.wins === 1) unlockAch('first');
  if (G.kills[foe.id] >= 10) unlockAch('hunter');
  if (G.stats.hunts >= 10) unlockAch('hunter');
  if (B.tower) {
    G.tower = Math.max(G.tower, B.tower);
    if (B.tower >= 10) unlockAch('tower10');
    if (B.tower % 5 === 0) { gold(50 + B.tower * 10); addItem('seal', 1); }
  }
  if (B.mode === 'hunt') { beastList().forEach(function (b) { b.exp = (b.exp || 0) + 6; beastLevel(b); b.hunger = clamp(b.hunger + 5, 0, 100); b.hp = Math.min(beastStat(b).hp, b.hp + 8); }); }
  B.reward = { exp: exp, gold: g, items: items };
  pushLog('이겼다! 경험 ' + exp + ' · 금화 ' + g, 'sys');
  autoSave();
  beep(880, .12);
  render();
  if (B.tower) UI.towerFloor = B.tower + 1;
}
function loseBattle() {
  var B = UI.battle; if (!B || B.done) return;
  B.done = true;
  var lost = Math.min(G.gold, Math.round(G.gold * .1));
  gold(-lost);
  pushLog('쓰러졌다. 금화 ' + lost + '을(를) 잃었다.', 'sys');
  G.hp = 1; G.mp = Math.max(0, Math.round(G.mp * .3));
  if (B.mode === 'tower') { UI.towerFloor = 1; }
  autoSave(); render();
}
function fleeBattle() {
  var B = UI.battle; if (!B) return;
  if (B.boss || B.tower) { toast('도망칠 수 없다'); return; }
  var p = clamp(.45 + (eff().agi - B.foe.agi) * .02, .15, .85);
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
    var hits = s.hits || 1;
    for (var i = 0; i < hits; i++) {
      var def = s.pierce ? 0 : B.foe.def * .6;
      var d = Math.max(1, Math.round(eff().atk * s.power - def));
      hurtFoe(d); pushLog(s.name + '! ' + d + ' 피해.', 'me');
    }
    if (s.freeze) B.foeStatus.freeze = 1;
  }
  if (B.foe.hp <= 0) { winBattle(); return; }
  turnEnd();
}
function useItemBattle(id) {
  var it = ITEMS[id], B = UI.battle; if (!it || !B) return;
  if (!takeItem(id, 1)) return;
  if (it.heal) { healHp(it.heal); pushLog(it.name + '을(를) 먹었다. 체력 ' + it.heal + ' 회복.', 'me'); }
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
    pushLog(foe.name + '이(가) 고개를 숙였다. 노예가 되었다!', 'sys');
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
  while ((b.exp || 0) >= need) { b.exp -= need; b.level++; need = b.level * 20; toast(beastName(b) + '이(가) 자랐다 · ' + b.level + '단계'); }
}
function slaveLevel(s) {
  var need = s.level * 25;
  while ((s.exp || 0) >= need) { s.exp -= need; s.level++; need = s.level * 25; }
}
