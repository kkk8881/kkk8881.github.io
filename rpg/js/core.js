/* ── 잿불의 서 · 핵심 상태와 계산 ─────────────────────────── */
'use strict';
var SAVE_PREFIX = 'rpg3:';
var SLOTS = ['slot1', 'slot2', 'slot3'];
var STORY = {}, SIDE = [], SPEAKERS = { '나': 1 };
var REG = {}, ITEMS = {}, MON = {}, BEASTSP = {}, SLAVESP = {}, SKILLS = {};
var QUESTS = {}, ACHS = [], COMPS = {}, BUILDINGS = [], TROOPS = {}, CITIES = {};
var FISH = {}, RELICS = [], QTPL = [], OFFICERS = {}, GIFTPREF = {}, DATESPOTS = [], FACIL = {};
var G = null;
var VIEWS = {};
var UI = { view: 'title', battle: null, modal: null, side: null, lineIdx: 0, cityTab: '개요', codexTab: '몬스터', shopTab: '사기', towerFloor: 1 };

function freshState(name, ng) {
  return {
    v: 3, ng: ng || 1, name: name || '한결',
    level: 1, exp: 0, hp: 60, mp: 30, gold: 40,
    equip: { weapon: 'w0', armor: 'a0', charm: '' },
    skills: ['spark'],
    enh: {}, qual: {}, bag: { herb: 2, potion: 2, bread: 1, pick0: 1, axe0: 1, rod0: 1, basket0: 1 },
    tools: { mine: 1, wood: 1, fish: 1, gather: 1 },
    mastery: { mine: 0, wood: 0, fish: 0, gather: 0, craft: 0, cook: 0 },
    flags: {}, place: 'village', story: 'a1_01',
    hour: 7, day: 1, season: '봄', weather: '맑음',
    hunger: 80, fatigue: 0,
    kills: {}, gathers: {},
    stats: { battles: 0, wins: 0, hunts: 0, gathered: 0, fished: 0, crafted: 0, cooked: 0, tamed: 0, slaves: 0, steps: 0, quests: 0, builds: 0, conquests: 0, gifts: 0, dates: 0 },
    quests: {}, questDone: {}, board: [], rep: { 마을: 0, 항구: 0, 왕도: 0, 골짜기: 0 },
    comps: {}, party: [],
    beasts: {}, activeBeasts: [], tame: {},
    slaves: {}, activeSlaves: [], slaveSeq: 0,
    codex: { mon: {}, item: {}, dish: {}, gear: {}, person: {}, city: {}, fish: {}, relic: {}, beast: {}, slave: {} },
    ach: {}, seen: {}, buff: null, ending: null, relics: {}, fishRec: {},
    tower: 0, love: {}, guide: 0,
    city: newCity(),
    settings: { font: 2, sound: 1, vib: 1, theme: 'dark' },
    playSec: 0, savedAt: null
  };
}
function newCity() {
  return {
    founded: 0, res: { wood: 20, stone: 10, ore: 10, food: 20, ashdust: 0 }, pop: 0, mood: 60, order: 50, tax: 2, tech: 0,
    troops: { foot: 0, bow: 0, horse: 0, mage: 0 }, train: 0,
    weapons: { sword: 0, spear: 0, bow: 0, armor: 0, shield: 0, siege: 0 },
    buildings: { wall: 0, market: 0, farm: 0, mine: 0, pasture: 0, barracks: 0, temple: 0, forge: 0, inn: 0, house: 0 },
    build: null, officers: {}, owned: {}, dipl: {}, lastDay: 1, log: []
  };
}

/* ── 저장 ─────────────────────────────────── */
function slotName(s) { return { slot1: '첫째 자리', slot2: '둘째 자리', slot3: '셋째 자리', auto: '자동 저장' }[s] || s; }
function save(slot, quiet) {
  try {
    G.savedAt = Date.now();
    localStorage.setItem(SAVE_PREFIX + slot, JSON.stringify(G));
    if (!quiet && slot !== 'auto') toast(slotName(slot) + '에 저장했다');
    if (slot === 'auto') UI.autoAt = Date.now();
    return true;
  } catch (e) { toast('저장하지 못했다 · 자리가 부족하다'); return false; }
}
function loadRaw(slot) { try { var r = localStorage.getItem(SAVE_PREFIX + slot); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
function hasSave(slot) { return !!localStorage.getItem(SAVE_PREFIX + slot); }
function load(slot) {
  var s = loadRaw(slot);
  if (!s) { toast('저장된 기록이 없다'); return false; }
  G = migrate(s);
  UI.view = 'story'; UI.battle = null; UI.side = null; UI.lineIdx = 0;
  applySettings();
  render(); return true;
}
function migrate(s) {
  var d = freshState(s.name, s.ng);
  for (var k in d) if (!(k in s) || s[k] === null) s[k] = d[k];
  for (var c in d.codex) if (!s.codex[c]) s.codex[c] = {};
  if (!s.city) s.city = newCity();
  var cd = newCity(); for (var ck in cd) if (!(ck in s.city)) s.city[ck] = cd[ck];
  for (var r in cd.res) if (!(r in s.city.res)) s.city.res[r] = 0;
  if (!s.board) s.board = [];
  if (!s.rep) s.rep = d.rep;
  if (!s.settings) s.settings = d.settings;
  if (s.activeBeasts === undefined) s.activeBeasts = [];
  if (s.activeSlaves === undefined) s.activeSlaves = [];
  return s;
}
function autoSave() { if (G) { try { G.savedAt = Date.now(); localStorage.setItem(SAVE_PREFIX + 'auto', JSON.stringify(G)); UI.autoAt = Date.now(); } catch (e) {} } }
function exportSave() {
  /* ?v=67: 기록 파일 내보내기는 저장 자리를 건드리지 않는다.
     (예전에는 save('slot1', true)로 첫째 자리를 말없이 덮어썼다 — 이실장 지적) */
  if (!G) { toast('내보낼 기록이 없다'); return; }
  var txt = JSON.stringify(G);
  var a = document.createElement('a');
  a.href = 'data:application/json;charset=utf-8,' + encodeURIComponent(txt);
  a.download = '잿불의서-기록-' + G.name + '.json';
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  toast('기록을 파일로 내보냈다 · 저장 자리는 그대로다');
}
function applyImportState(s) {
  G = migrate(s); applySettings(); render(); toast('기록을 불러왔다');
}
function importSaveFile(input) {
  var f = input.files && input.files[0]; if (!f) return;
  var r = new FileReader();
  r.onload = function () {
    try {
      var s = JSON.parse(r.result); if (!s || !s.name) throw 0;
      /* ?v=67: 파일을 불러오기 전에 지금 기록을 덮어쓸지 확인한다 */
      if (window.V67 && V67.askImport) { V67.askImport(s, input); return; }
      applyImportState(s);
    }
    catch (e) { toast('기록 파일을 읽지 못했다'); if (input) input.value = ''; }
  };
  r.readAsText(f);
}

/* ── 도구 ─────────────────────────────────── */
function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
function rnd(n) { return Math.floor(Math.random() * n); }
function chance(p) { return Math.random() < p; }
function pick(a) { return a[rnd(a.length)]; }
function num(n) { return (n || 0).toLocaleString('ko-KR'); }
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function byId(arr, id, key) { for (var i = 0; i < arr.length; i++) if (arr[i][key || 'id'] === id) return arr[i]; return null; }

/* ── 능력치 ───────────────────────────────── */
function levelBase(lv) { return { hp: 60 + (lv - 1) * 10, mp: 30 + (lv - 1) * 5, atk: 8 + (lv - 1) * 2, def: 4 + (lv - 1), agi: 6 + (lv - 1) }; }
function gearBonus(it) {
  if (!it) return {};
  var q = { 하급: .85, 보통: 1, 상급: 1.15, 명품: 1.35 }[G.qual[it.id] || '보통'] || 1;
  var e = G.enh[it.id] || 0, m = 1 + e * 0.12;
  var o = {};
  ['atk', 'def', 'agi', 'hp', 'mp'].forEach(function (k) { if (it[k]) o[k] = Math.round(it[k] * q * m); });
  return o;
}
function eff() {
  var b = levelBase(G.level), o = { hp: b.hp, mp: b.mp, atk: b.atk, def: b.def, agi: b.agi };
  ['weapon', 'armor', 'charm'].forEach(function (k) {
    var it = ITEMS[G.equip[k]]; if (!it) return;
    var g = gearBonus(it); for (var s in g) o[s] += g[s];
  });
  // 세트 효과
  var set = setBonus(); for (var s in set) o[s] = (o[s] || 0) + set[s];
  if (G.buff) { o.atk += G.buff.atk || 0; o.def += G.buff.def || 0; o.agi += G.buff.agi || 0; }
  if (G.hunger < 25) { o.atk = Math.round(o.atk * .8); o.def = Math.round(o.def * .8); }
  if (G.fatigue > 70) { o.atk = Math.round(o.atk * .85); o.agi = Math.round(o.agi * .85); }
  if (G.relicBonus) for (var r in G.relicBonus) o[r] = (o[r] || 0) + G.relicBonus[r];
  if (G.raceStat) for (var rs in G.raceStat) o[rs] = (o[rs] || 0) + G.raceStat[rs];
  if (G.orc && G.orc.curse) o.atk = Math.max(1, o.atk - 3);
  /* v34: 부상은 G.v34.inj 목록이 맡는다 (부위별 감소). 옛 G.wound 날짜 모델은 걷어냈다. */
  if (G.magic && G.magic.curse) o.atk = Math.max(1, o.atk + (G.magic.curse.atk || -3));
  if (G.magic && G.magic.madness) o.agi = Math.max(1, o.agi - Math.min(3, G.magic.madness));
  o.hp = Math.max(1, Math.round(o.hp)); o.mp = Math.max(0, Math.round(o.mp));
  return o;
}
function setBonus() {
  var sets = { '무쇠': ['w1', 'a1'], '은빛': ['w5', 'a2', 'c2'], '별철': ['w8', 'a3', 'c17'], '잿불': ['w12', 'a4', 'c11'] };
  var out = {}, eq = [G.equip.weapon, G.equip.armor, G.equip.charm];
  for (var nm in sets) {
    var n = sets[nm].filter(function (id) { return eq.indexOf(id) >= 0; }).length;
    if (n >= 3) { out.atk = (out.atk || 0) + 10; out.def = (out.def || 0) + 10; out.hp = (out.hp || 0) + 30; }
    else if (n >= 2) { out.atk = (out.atk || 0) + 4; out.def = (out.def || 0) + 4; }
  }
  return out;
}
function hpMax() { return eff().hp; }
function mpMax() { return eff().mp; }
function healHp(n) { G.hp = clamp(G.hp + n, 0, hpMax()); }
function healMp(n) { G.mp = clamp(G.mp + n, 0, mpMax()); }
function expNeed(lv) { return 20 + lv * lv * 9 + lv * 15; }
function gainExp(n) {
  G.exp += n; var ups = 0;
  while (G.exp >= expNeed(G.level)) { G.exp -= expNeed(G.level); G.level++; ups++; }
  if (ups) {
    G.hp = hpMax(); G.mp = mpMax();
    toast('단계가 올랐다 · ' + G.level + '단계');
    if (G.level >= 10) unlockAch('level10');
    if (G.level >= 20) unlockAch('level20');
    if (G.level >= 30) unlockAch('level30');
  }
  return ups;
}
function gold(n) { G.gold = Math.max(0, G.gold + n); if (n > 0) G.stats.earned = (G.stats.earned || 0) + n; }
function addRep(f, n) {
  if (!G.rep[f]) G.rep[f] = 0;
  G.rep[f] = clamp(G.rep[f] + n, -100, 100);
  if (n > 0) toast(f + ' 평판 +' + n);
  else toast(f + ' 평판 ' + n);
}

/* ── 가방 ─────────────────────────────────── */
function itemName(id) { return ITEMS[id] ? ITEMS[id].name : id; }
function hasItem(id, n) { return (G.bag[id] || 0) >= (n || 1); }
function itemCount(id) { return G.bag[id] || 0; }
function addItem(id, n) {
  n = n || 1; if (!ITEMS[id]) return;
  G.bag[id] = (G.bag[id] || 0) + n;
  if (ITEMS[id].mat) codexItem(id);
  if (UI.view !== 'battle') toast(ITEMS[id].name + ' +' + n);
}
function takeItem(id, n) {
  n = n || 1; if ((G.bag[id] || 0) < n) return false;
  G.bag[id] -= n; if (G.bag[id] <= 0) delete G.bag[id];
  return true;
}
function bagList(filter) {
  var out = [];
  for (var id in G.bag) { var it = ITEMS[id]; if (!it || !G.bag[id]) continue; if (filter && !filter(it)) continue; out.push({ id: id, n: G.bag[id], it: it }); }
  out.sort(function (a, b) { return a.it.kind.localeCompare(b.it.kind) || a.it.name.localeCompare(b.it.name); });
  return out;
}
function codexItem(id) { if (ITEMS[id] && !G.codex.item[id]) G.codex.item[id] = 1; }
function codexMon(id, killed) {
  if (!G.codex.mon[id]) G.codex.mon[id] = { seen: 1, killed: 0 };
  if (killed) G.codex.mon[id].killed++;
}
function codexPerson(id) { if (!G.codex.person[id]) G.codex.person[id] = 1; }

/* ── 조건·효과 ─────────────────────────────── */
function cond(c) {
  if (!c) return true;
  if (c.all) for (var i = 0; i < c.all.length; i++) if (!cond(c.all[i])) return false;
  if (c.flag && !G.flags[c.flag]) return false;
  if (c.notFlag && G.flags[c.notFlag]) return false;
  if (c.item && !hasItem(c.item, c.n || 1)) return false;
  if (c.gold && G.gold < c.gold) return false;
  if (c.level && G.level < c.level) return false;
  if (c.anyFlag) { var ok = false; c.anyFlag.forEach(function (f) { if (G.flags[f]) ok = true; }); if (!ok) return false; }
  if (c.companion && !G.comps[c.companion]) return false;
  if (c.beast && !hasBeastKind(c.beast)) return false;
  if (c.slave && !hasSlaveKind(c.slave)) return false;
  if (c.love) { var L = G.love[c.love.who] || { a: 0 }; if (L.a < (c.love.a || 0)) return false; }
  if (c.city && !G.city.buildings[c.city]) return false;
  if (c.relic && !G.relics[c.relic]) return false;
  if (c.ng && G.ng < c.ng) return false;
  if (c.fn && !c.fn()) return false;
  return true;
}
function fx(f) {
  if (!f) return;
  if (f.flag) { (typeof f.flag === 'string' ? [f.flag] : f.flag).forEach(function (x) { G.flags[x] = 1; }); }
  if (f.unflag) { (typeof f.unflag === 'string' ? [f.unflag] : f.unflag).forEach(function (x) { delete G.flags[x]; }); }
  if (f.gold) gold(f.gold);
  if (f.item) for (var id in f.item) addItem(id, f.item[id]);
  if (f.take) for (var t in f.take) takeItem(t, f.take[t]);
  if (f.exp) gainExp(f.exp);
  if (f.hp) healHp(f.hp);
  if (f.mp) healMp(f.mp);
  if (f.damage) G.hp = Math.max(1, G.hp - f.damage);
  if (f.place) G.place = f.place;
  if (f.companion) joinComp(f.companion);
  if (f.skill) learnSkill(f.skill);
  if (f.quest) startQuest(f.quest);
  if (f.questDone) finishQuest(f.questDone, true);
  if (f.region) unlockRegion(f.region);
  if (f.rep) for (var r in f.rep) addRep(r, f.rep[r]);
  if (f.love) { var l = f.love; addLove(l.who, l.a || 0, true); }
  if (f.ach) unlockAch(f.ach);
  if (f.stats) for (var s in f.stats) G.stats[s] = (G.stats[s] || 0) + f.stats[s];
  if (f.buff) G.buff = f.buff;
  if (f.healAll) { G.hp = hpMax(); G.mp = mpMax(); G.hunger = 100; G.fatigue = 0; G.buff = null; }
  if (f.relic) discoverRelic(f.relic);
  if (f.tower) G.tower = Math.max(G.tower, f.tower);
  if (f.city) { G.city.founded = 1; unlockRegion('domain'); }
  if (f.ng) G.flags['ng' + f.ng] = 1;
}
function unlockRegion(id) { if (REG[id]) G.flags['rg_' + id] = 1; }

/* ── 동료 ─────────────────────────────────── */
function joinComp(id) {
  if (!COMPS[id] || G.comps[id]) return;
  G.comps[id] = 1; codexPerson(id);
  if (G.party.length < 2) G.party.push(id);
  toast((window.josa ? josa(COMPS[id].name, '이') : COMPS[id].name + '이(가)') + ' 동행한다');
}
function compStat(id) {
  var c = COMPS[id], lv = Math.max(1, G.level);
  return { hp: Math.round((c.hp || .6) * (40 + lv * 8)), atk: Math.round((c.atk || 1) * (6 + lv * 1.7)), def: Math.round((c.def || .8) * (3 + lv)), heal: c.heal || 0 };
}

/* ── 동물 ─────────────────────────────────── */
function hasBeastKind(sp) { for (var id in G.beasts) if (G.beasts[id].sp === sp) return true; return false; }
function beastStat(b) { var sp = BEASTSP[b.sp]; return { hp: sp.hp + b.level * 8, atk: sp.atk + b.level * 2, def: sp.def + b.level, agi: sp.agi }; }
function beastList() { return Object.keys(G.beasts).map(function (id) { return G.beasts[id]; }); }
function beastName(b) { return b.name || BEASTSP[b.sp].name; }
function activeBeastObjs() { return G.activeBeasts.map(function (id) { return G.beasts[id]; }).filter(Boolean); }

/* ── 노예 ─────────────────────────────────── */
function hasSlaveKind(sp) { for (var id in G.slaves) if (G.slaves[id].sp === sp) return true; return false; }
function slaveStat(s) { var sp = SLAVESP[s.sp], up = s.up || 0; return { hp: sp.hp + s.level * 6 + up * 8, atk: sp.atk + s.level * 2 + up * 2, def: sp.def + s.level }; }
function slaveList() { return Object.keys(G.slaves).map(function (id) { return G.slaves[id]; }); }
function slaveName(s) { return s.name || SLAVESP[s.sp].name; }
function activeSlaveObjs() { return G.activeSlaves.map(function (id) { return G.slaves[id]; }).filter(Boolean); }

/* ── 비술 ─────────────────────────────────── */
function learnSkill(id) {
  if (!SKILLS[id] || G.skills.indexOf(id) >= 0) return;
  G.skills.push(id); toast('비술을 익혔다 · ' + SKILLS[id].name);
}

/* ── 의뢰(이야기) ─────────────────────────── */
function startQuest(id) {
  if (!QUESTS[id] || G.quests[id]) return;
  G.quests[id] = { n: 0, state: '진행' };
  toast('의뢰를 받았다 · ' + QUESTS[id].name);
}
function questProgress(type, key, n) {
  n = n || 1;
  for (var id in G.quests) {
    var q = QUESTS[id], st = G.quests[id];
    if (!q || st.state !== '진행' || q.type !== type || q.target !== key) continue;
    st.n = Math.min(q.count, (st.n || 0) + n);
    if (st.n >= q.count) { st.state = '완료'; toast('의뢰 완료 · ' + q.name); }
  }
  for (var b = 0; b < G.board.length; b++) {
    var B = G.board[b]; if (B.done) continue;
    if (B.type === type && (B.target === key || !B.target)) {
      B.n = Math.min(B.count, B.n + n);
      if (B.n >= B.count) { B.done = 1; toast('게시판 의뢰 달성 · ' + B.name); }
    }
  }
}
function finishQuest(id, silent) {
  var q = QUESTS[id]; if (!q) return;
  if (!G.quests[id]) G.quests[id] = { n: q.count, state: '완료' };
  G.quests[id].state = '완료';
  if (G.questDone[id]) return;
  G.questDone[id] = 1; fx(q.reward || {});
  if (!silent) toast('의뢰 보상 · ' + q.name);
}

/* ── 시간·계절·날씨 ────────────────────────── */
function isNight() { return G.hour >= 20 || G.hour < 6; }
function timeName() { return isNight() ? '밤' : (G.hour < 10 ? '아침' : (G.hour < 17 ? '낮' : '저녁')); }
var SEASONS = ['봄', '여름', '가을', '겨울'];
var WEATHERS = ['맑음', '흐림', '비', '눈', '안개', '바람'];
function advance(h) {
  h = h || 1;
  var beforeDay = G.day;
  G.hour += h;
  while (G.hour >= 24) { G.hour -= 24; G.day++; }
  G.hunger = clamp(G.hunger - h * 1.6, 0, 100);
  G.fatigue = clamp(G.fatigue + h * 1.1, 0, 100);
  beastList().forEach(function (b) { b.hunger = clamp(b.hunger - h * 2, 0, 100); if (b.hunger < 20) b.mood = clamp(b.mood - h, 0, 100); });
  slaveList().forEach(function (s) { s.loyalty = clamp(s.loyalty - h * .1, 0, 100); });
  G.stats.steps += h;
  if (window.simTick) simTick(h);
  if (window.npcAiTick) npcAiTick(h);
  if (window.blockTick) blockTick(h);
  if (window.lifeHour) lifeHour(h);
  if (G.day !== beforeDay) newDay();
  else if (G.city.founded && G.city.build) checkBuild();
}
function newDay() {
  // 계절
  var idx = Math.floor((G.day - 1) / 30) % 4;
  G.season = SEASONS[idx];
  G.weather = pick(WEATHERS);
  if (G.weather === '눈' && G.season !== '겨울') G.weather = '비';
  if (G.city.founded) cityDaily();
  if (G.board.length) refreshBoard();
  checkBuild();
  // 세계의 하루
  if (window.simDay) simDay();
  if (window.ecoDay) ecoDay();
  if (window.npcDay) npcDay();
  if (window.npcAiDay) npcAiDay();
  if (window.townDay) townDay();
  if (window.hiddenDay) hiddenDay();
  if (window.contraDay) contraDay();
  if (window.relDay) relDay();
  if (window.peopleDay) peopleDay();
  if (window.guildDay) guildDay();
  if (window.lifeDay) lifeDay();
  if (window.moralDay) moralDay();
  if (window.innDay) innDay();
  if (window.shopDay) shopDay();
  if (window.cbDay) cbDay();
  if (window.farmDay) farmDay();
  if (window.ucDay) ucDay();
  if (window.monsterDay) { var md = monsterDay(); if (md.length) toast(md[0]); }
  if (window.sectDay) { var sd = sectDay(); if (sd.length) toast(sd[0]); }
  if (window.mpDay) { var mpd = mpDay(); if (mpd.length) toast(mpd[0]); }
  if (window.fleetDay) { var fl = fleetDay(); if (fl.length) toast(fl[0]); }
  if (window.islandDriftDay) { var dl = islandDriftDay(); if (dl.length) toast(dl[0]); }
  if (window.renownDay) renownDay();
  if (window.V32 && V32.dayTick) V32.dayTick();   /* v32: 동료 품삯 */
  if (window.serfDay) serfDay();
  if (window.wbDay) { var wl = wbDay(); if (wl.length) toast(wl[0]); }
  if (window.tkDay) tkDay();
  if (window.v35Day) v35Day();   /* v35: 영지의 하루 (내정·세수·판도) */
  if (window.tkTalentBetray) { var tb = tkTalentBetray(); if (tb.length) toast(tb[0] + '이(가) 적에게 갔다'); }
  if (window.prisonLaborDay) prisonLaborDay();
  if (window.mineDay) mineDay();
  if (window.faithDay) faithDay();
  if (window.kingdomDay) kingdomDay();
  if (window.crimeDay) crimeDay();
  if (window.gwanInit) gwanInit();
  if (window.deathMarkCheck) { var dm = deathMarkCheck(); if (dm.hit) toast(dm.msg); }
  if (window.orcInit) { orcInit(); if (G.orc.curse) { G.orc.curse.days--; if (G.orc.curse.days <= 0) G.orc.curse = null; } }
  if (window.officeCheck) { var of = officeCheck(); if (of.fired.length) toast('부정이 드러나 ' + of.fired.join(', ') + ' 자리에서 쫓겨났다'); }
  if (window.investigatePlayer) { var iv = investigatePlayer(); if (iv.ok) toast(iv.msg); }
  autoSave();
}
function sleepNight() {
  G.hour = 7; G.day++;
  G.hp = hpMax(); G.mp = mpMax(); G.fatigue = 0; G.hunger = clamp(G.hunger - 10, 0, 100);
  newDay();
}
function seasonGatherBonus(where) {
  if (where === '겨울' && G.season === '겨울') return 1.6;
  if (where === '봄' && G.season === '봄') return 1.6;
  if (where === '평야' && G.season === '여름') return 1.3;
  if (where === '숲' && G.season === '가을') return 1.3;
  return 1;
}

/* ── 업적 ─────────────────────────────────── */
function unlockAch(id) {
  if (G.ach[id]) return;
  var a = byId(ACHS, id); if (!a) return;
  G.ach[id] = 1; toast('업적 · ' + a.name);
  if (a.reward) { if (a.reward.gold) gold(a.reward.gold); if (a.reward.exp) gainExp(a.reward.exp); }
}

/* ── 이야기 등록 ───────────────────────────── */
function S(id, place, title, body, opt) {
  opt = opt || {};
  var n = { id: id, place: place, title: title, lines: parseLines(body), choices: opt.choices || null, next: opt.next || null, fx: opt.fx || null, act: opt.act || 0, variants: opt.variants || null, ending: opt.ending || null, side: opt.side || false, repeat: opt.repeat || false, showIf: opt.showIf || null, love: opt.love || null, stage: opt.stage || 0, date: opt.date || null };
  STORY[id] = n; if (n.side) SIDE.push(n); return n;
}
function parseLines(txt) {
  return String(txt).replace(/\r/g, '').split('\n').map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) {
    var m = l.match(/^([가-힣]{1,8})\s*[:：]\s*(.+)$/);
    if (m && SPEAKERS[m[1]]) return { who: m[1], text: m[2] };
    return { who: '', text: l };
  });
}
function storyNode(id) { return STORY[id] || null; }
function curNode() { return STORY[G.story] || null; }
function enterStory(id, opts) {
  var n = STORY[id]; if (!n) { toast('이야기를 찾지 못했다'); return; }
  opts = opts || {};
  G.story = id; if (n.place) G.place = n.place;
  if (n.fx && !opts.replay) fx(n.fx);
  G.seen[id] = (G.seen[id] || 0) + 1;
  UI.view = 'story'; UI.lineIdx = 0; UI.side = opts.side ? id : null;
  autoSave(); render(); window.scrollTo(0, 0);
}
function storyLines(n) {
  if (n.variants) for (var i = 0; i < n.variants.length; i++) if (cond(n.variants[i].req)) return parseLines(n.variants[i].body);
  return n.lines;
}
function storyChoices(n) { return n.choices ? n.choices.filter(function (c) { return !c.hideIf || !cond(c.hideIf); }) : null; }

/* ── 알림 ─────────────────────────────────── */
function toast(msg) {
  var box = document.getElementById('toast'); if (!box) return;
  var d = document.createElement('div'); d.className = 'toast'; d.textContent = msg;
  box.appendChild(d);
  /* 여러 일을 잇달아 해도 알림이 화면을 다 덮지 않게 마지막 셋만 남긴다 */
  while (box.children.length > 3 && box.firstChild) box.removeChild(box.firstChild);
  setTimeout(function () { d.style.opacity = '0'; d.style.transition = 'opacity .4s'; }, 1400);
  setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 1900);
  if (G && G.settings && G.settings.vib && navigator.vibrate) try { navigator.vibrate(12); } catch (e) {}
  beep(660, .04);
}
var AC = null;
function beep(freq, dur, type) {
  if (!G || !G.settings || !G.settings.sound) return;
  if (typeof AudioContext === 'undefined') return;
  if (!window.__userAct) return;   // 손가락·마우스가 닿기 전에는 소리를 만들지 않는다
  try {
    AC = AC || new AudioContext();
    var o = AC.createOscillator(), g = AC.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.value = .04; o.connect(g); g.connect(AC.destination);
    o.start(); g.gain.exponentialRampToValueAtTime(.001, AC.currentTime + (dur || .08));
    o.stop(AC.currentTime + (dur || .08) + .02);
  } catch (e) {}
}
function modal(html) {
  var m = document.getElementById('modal');
  m.innerHTML = '<div class="sheet">' + html + '</div>'; m.classList.add('on'); m.scrollTop = 0;
}
function closeModal() { var m = document.getElementById('modal'); m.classList.remove('on'); m.innerHTML = ''; }

/* ── 화면 ─────────────────────────────────── */
function go(view) { UI.view = view; try { closeModal(); } catch (e) { } render(); }
function render() {
  var hud = document.getElementById('hud');
  if (hud) hud.innerHTML = G ? hudHtml() : '';
  var sc = document.getElementById('screen'); if (!sc) return;
  var fn = VIEWS[UI.view] || renderStory;
  sc.innerHTML = '';
  try { fn(sc); } catch (e) { sc.innerHTML = '<div class="pad"><div class="warnbox">화면을 그리지 못했다.<br>' + esc(e.message) + '</div></div>'; console.error(e); }
  var nav = document.getElementById('nav');
  if (nav) nav.innerHTML = G ? navHtml() : '';
  window.scrollTo(0, 0);
}
function A(cmd, a, b) {
  try { if (ACT[cmd]) ACT[cmd](a, b); else toast('알 수 없는 명령'); }
  catch (e) { console.error(e); toast('문제가 생겼다'); }
}
function applySettings() {
  if (!G) return;
  var f = { 1: '16px', 2: '18.5px', 3: '21px', 4: '24px' };
  document.documentElement.style.setProperty('--readsize', f[G.settings.font] || '18.5px');
  document.documentElement.setAttribute('data-theme', G.settings.theme);
}
