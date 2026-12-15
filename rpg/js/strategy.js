/* ── 도시·내정·병력·공략·장수·포로·연애 ───────────────── */

/* ── 도시 개요 ─────────────────────────────── */
function cityInit() {
  if (!G.city.founded) return;
  if (!G.city.pop) { G.city.pop = 40; G.city.res.food = 60; }
}
function cityPower() {
  var c = G.city, t = 0;
  for (var k in c.troops) t += c.troops[k] * TROOPS[k].power;
  t *= 1 + c.train * .02;
  t *= 1 + c.tech * .04;
  t *= 1 + ((c.weapons.sword + c.weapons.spear + c.weapons.bow) * .01) + c.weapons.armor * .008 + c.weapons.siege * .02;
  t *= 1 + c.mood / 250;
  return Math.round(t);
}
function officerBonus(kind) {
  var s = 0;
  for (var id in G.city.officers) { var o = OFFICERS[id]; if (o && G.city.officers[id] === kind) s += o[kind] || 0; }
  return s;
}
function cityDefense() {
  var c = G.city;
  return Math.round(30 + c.buildings.wall * 45 + cityPower() * .25 + officerBonus('war') * 3);
}
ACT.cityTab = function (t) { UI.cityTab = t; render(); };
ACT.taxUp = function () { G.city.tax = clamp(G.city.tax + 1, 0, 5); G.city.mood = clamp(G.city.mood - 4, 0, 100); render(); };
ACT.taxDown = function () { G.city.tax = clamp(G.city.tax - 1, 0, 5); G.city.mood = clamp(G.city.mood + 3, 0, 100); render(); };
ACT.festival = function () {
  if (G.city.res.food < 20 || G.gold < 60) { toast('식량 20과 금화 60이 필요하다'); return; }
  G.city.res.food -= 20; gold(-60);
  G.city.mood = clamp(G.city.mood + 12, 0, 100); advance(6);
  toast('축제를 열었다 · 민심이 올랐다'); render();
};
ACT.patrol = function () {
  advance(2); G.city.order = clamp(G.city.order + 8, 0, 100);
  G.city.mood = clamp(G.city.mood + 2, 0, 100);
  toast('순찰을 돌았다 · 치안이 올랐다'); render();
};
ACT.distribute = function () {
  if (G.city.res.food < 10) { toast('식량이 모자란다'); return; }
  G.city.res.food -= 10; G.city.mood = clamp(G.city.mood + 7, 0, 100);
  toast('식량을 나눠 주었다'); render();
};
ACT.buildStart = function (id) {
  var b = byId(BUILDINGS, id), c = G.city; if (!b) return;
  var lv = c.buildings[id] || 0;
  if (lv >= b.max) { toast('더 올릴 수 없다'); return; }
  if (c.build) { toast('이미 짓고 있는 건물이 있다'); return; }
  var cost = buildCost(b, lv);
  for (var m in cost) { if (m === 'gold') { if (G.gold < cost.gold) { toast('금화가 모자란다'); return; } } else if ((c.res[m] || 0) < cost[m]) { toast(itemName(m) + ' ' + cost[m] + '이(가) 필요하다'); return; } }
  for (var m2 in cost) { if (m2 === 'gold') gold(-cost.gold); else c.res[m2] -= cost[m2]; }
  c.build = { id: id, left: b.time, total: b.time };
  toast(b.name + ' 공사를 시작했다 · ' + b.time + '시간');
  render();
};
function buildCost(b, lv) {
  var out = {};
  for (var k in b.cost) out[k] = Math.round(b.cost[k] * Math.pow(b.grow, lv));
  return out;
}
function checkBuild() {
  var c = G.city; if (!c.build) return;
  c.build.left--;
  if (c.build.left <= 0) {
    var b = byId(BUILDINGS, c.build.id);
    c.buildings[c.build.id] = (c.buildings[c.build.id] || 0) + 1;
    if (c.build.id === 'house') { c.pop += 10; }
    if (c.build.id === 'barracks') { c.train = Math.min(100, c.train + 3); }
    toast(b.name + ' 완성 · ' + c.buildings[c.build.id] + '단계');
    G.stats.builds++;
    if (G.stats.builds >= 5) unlockAch('builder');
    c.build = null;
  }
}
function cityDaily() {
  var c = G.city, day = G.day;
  c.pop = Math.min(c.buildings.house * 20 + 20, c.pop + (c.mood > 55 ? 1 : 0) - (c.mood < 25 ? 1 : 0));
  var moodF = c.mood / 100;
  var people = c.pop;
  c.res.food = (c.res.food || 0) + c.buildings.farm * 6 + Math.round(people * .02) - Math.round(people * .03);
  c.res.wood = (c.res.wood || 0) + c.buildings.mine * 2 + 2;
  c.res.stone = (c.res.stone || 0) + c.buildings.mine * 2;
  c.res.ore = (c.res.ore || 0) + c.buildings.mine * 2;
  if (c.buildings.temple) c.mood = clamp(c.mood + c.buildings.temple, 0, 100);
  if (c.buildings.market) c.order = clamp(c.order + c.buildings.market, 0, 100);
  var tax = Math.round(people * c.tax * .25 * (0.5 + moodF));
  gold(tax);
  c.mood = clamp(c.mood - Math.max(0, c.tax - 2) * 1.5 + (c.buildings.inn ? .5 : 0), 0, 100);
  c.order = clamp(c.order - (c.mood < 30 ? 2 : .3), 0, 100);
  // 유지비
  for (var t in c.troops) {
    var n = c.troops[t]; if (!n) continue;
    var up = TROOPS[t].upkeep;
    if (c.res.food >= up.food * n) c.res.food -= up.food * n;
    else if (chance(.4)) { c.troops[t] = Math.max(0, n - 1); toast('식량이 모자라 병사가 떠났다'); }
  }
  // 피로
  // 사건
  /* v46: 처음 삼십 분(첫걸음)에는 영지의 사건이 저절로 열리지 않는다 */
  var quiet = !!(window.V46 && V46.eventQuiet && V46.eventQuiet());
  if (!quiet && chance(.35)) cityEvent();
  if (!quiet && c.mood < 20 && chance(.5)) { cityEvent('revolt'); }
  // 점령지 수입
  for (var id in c.owned) if (c.owned[id]) { var ci = CITIES[id]; if (ci) { gold(ci.income.gold); for (var r in ci.income) if (r !== 'gold') c.res[r] = (c.res[r] || 0) + Math.round(ci.income[r] / 2); } }
  c.lastDay = day;
  checkRelics();
}
function cityEvent(force) {
  var c = G.city;
  var pool = ['harvest', 'plague', 'migrants', 'thieves', 'bandits', 'delegation'];
  if (c.mood < 35) pool.push('revolt', 'revolt');
  var e = force || pick(pool);
  var html = '';
  if (e === 'harvest') {
    c.res.food += 30; html = '<h3>풍년</h3><p class="lead">곡식이 잘 여물었다. 식량 30을 얻었다.</p>';
  } else if (e === 'plague') {
    c.mood = clamp(c.mood - 10, 0, 100); c.pop = Math.max(10, c.pop - 3);
    html = '<h3>역병</h3><p class="lead">열이 도는 사람이 늘었다. 민심이 내려갔다.</p><button class="btn gold wide" onclick="A(\'cityCure\')">약초로 치료한다 (약초 5)</button><button class="btn ghost wide mt10" onclick="closeModal()">지나간다</button>';
  } else if (e === 'migrants') {
    c.pop += 5; c.mood = clamp(c.mood + 4, 0, 100);
    html = '<h3>이민</h3><p class="lead">새 식구 다섯이 들어왔다.</p>';
  } else if (e === 'thieves') {
    c.order = clamp(c.order - 8, 0, 100);
    html = '<h3>도둑</h3><p class="lead">시장에서 물건이 사라졌다. 치안이 내려갔다.</p>';
  } else if (e === 'bandits') {
    html = '<h3>도적 떼</h3><p class="lead">성 밖에 도적이 모였다.</p><button class="btn ember wide" onclick="A(\'cityFight\')">직접 나가 싸운다</button><button class="btn ghost wide mt10" onclick="closeModal()">성벽만 지킨다 (치안 -5)</button>';
  } else if (e === 'delegation') {
    html = '<h3>사절</h3><p class="lead">이웃 영지에서 사절이 왔다. 예를 갖추면 평판이 오른다.</p><button class="btn gold wide" onclick="A(\'cityGift\')">예물을 준다 (금화 40)</button><button class="btn ghost wide mt10" onclick="closeModal()">보내 버린다</button>';
  } else if (e === 'revolt') {
    c.order = clamp(c.order - 12, 0, 100);
    html = '<h3>반란</h3><p class="lead">민심이 무너져 사람들이 광장에 모였다.</p><button class="btn gold wide" onclick="A(\'cityDistribute\')">식량을 풀어 달랜다</button><button class="btn ember wide mt10" onclick="A(\'cityFight\')">병력으로 진압한다 (민심 -10, 치안 +10)</button>';
  }
  modal(html);
}
ACT.cityCure = function () { if (!hasItem('herb', 5)) { toast('약초 5개가 필요하다'); return; } takeItem('herb', 5); G.city.mood = clamp(G.city.mood + 12, 0, 100); closeModal(); toast('역병을 잠재웠다'); render(); };
ACT.cityGift = function () { if (G.gold < 40) { toast('금화가 모자란다'); return; } gold(-40); G.city.mood = clamp(G.city.mood + 5, 0, 100); addRep('왕도', 4); closeModal(); render(); };
ACT.cityDistribute = function () { if (G.city.res.food < 10) { toast('식량이 모자란다'); return; } G.city.res.food -= 10; G.city.mood = clamp(G.city.mood + 10, 0, 100); closeModal(); render(); };
ACT.cityFight = function () { closeModal(); startBattle('bandit', { back: 'city' }); };
ACT.cityBanditWin = function () { };

/* ── 병력 ─────────────────────────────────── */
ACT.recruit = function (t) {
  var tr = TROOPS[t]; if (!tr) return;
  var cap = 10 + G.city.buildings.barracks * 15;
  var total = 0; for (var k in G.city.troops) total += G.city.troops[k];
  if (total >= cap) { toast('병력 상한이다 · 병영을 올려라'); return; }
  if (G.gold < tr.cost.gold) { toast('금화가 모자란다'); return; }
  if (G.city.res.food < tr.cost.food) { toast('식량이 모자란다'); return; }
  gold(-tr.cost.gold); G.city.res.food -= tr.cost.food;
  G.city.troops[t] = (G.city.troops[t] || 0) + 5;
  toast(tr.name + ' 5명을 모았다'); render();
};
ACT.trainTroops = function () {
  if (G.city.train >= 100) { toast('이미 충분히 훈련했다'); return; }
  if (G.gold < 50 || G.city.res.food < 10) { toast('금화 50과 식량 10이 필요하다'); return; }
  gold(-50); G.city.res.food -= 10; G.city.train = Math.min(100, G.city.train + 6);
  advance(3); toast('훈련도 ' + G.city.train); render();
};

/* ── 병기 제조 ─────────────────────────────── */
var WEAPONS = {
  sword: { id: 'sword', name: '군용 검', need: { ironbar: 2 }, tech: 0, desc: '공격 +1%' },
  spear: { id: 'spear', name: '군용 창', need: { ironbar: 2, wood: 1 }, tech: 0, desc: '공격 +1%' },
  bow: { id: 'bow', name: '군용 활', need: { wood: 2, silk: 1 }, tech: 1, desc: '공격 +1%' },
  armor: { id: 'armor', name: '군용 갑옷', need: { ironbar: 1, leather: 2 }, tech: 1, desc: '방어 +1%' },
  shield: { id: 'shield', name: '방패', need: { wood: 2, ironbar: 1 }, tech: 0, desc: '방어 +1%' },
  siege: { id: 'siege', name: '공성기', need: { siegepart: 1, woodbeam: 1, ironbar: 2 }, tech: 3, desc: '공성 +2%' }
};
ACT.makeWeapon = function (id) {
  var w = WEAPONS[id]; if (!w) return;
  if (G.city.tech < w.tech) { toast('기술이 모자란다 · 대장간과 인재를 늘려라'); return; }
  for (var m in w.need) if (!hasItem(m, w.need[m])) { toast(itemName(m) + ' ' + w.need[m] + '이(가) 필요하다'); return; }
  for (var m2 in w.need) takeItem(m2, w.need[m2]);
  if (G.city.res.ore >= 2) G.city.res.ore -= 0;
  G.city.weapons[id] = (G.city.weapons[id] || 0) + 1;
  G.city.tech += 0.2;
  toast(w.name + '을(를) 만들었다'); render();
};

/* ── 인재 ─────────────────────────────────── */
ACT.assignOfficer = function (id, role) {
  if (!G.comps[id] && !G.city.officers[id]) return;
  if (role === 'none') delete G.city.officers[id];
  else G.city.officers[id] = role;
  render();
};

/* ── 외교 ─────────────────────────────────── */
ACT.diplo = function (id, act) {
  var c = G.city, ci = CITIES[id]; if (!ci) return;
  if (!c.dipl[id]) c.dipl[id] = { ally: 0, war: 0, hostile: 0 };
  var d = c.dipl[id];
  if (act === 'ally') {
    if (G.gold < 120) { toast('금화 120이 필요하다'); return; }
    gold(-120); d.ally = 1; d.war = 0; d.hostile = 0;
    toast(ci.name + '과 동맹을 맺었다'); addRep('왕도', 3);
  } else if (act === 'war') { d.ally = 0; d.war = 1; toast(ci.name + '에 선전포고했다'); }
  else if (act === 'gift') { if (G.gold < 60) return; gold(-60); d.hostile = Math.max(0, d.hostile - 1); addRep('왕도', 2); toast('예물을 보냈다'); }
  else if (act === 'intrigue') { if (G.gold < 80) { toast('금화 80이 필요하다'); return; } gold(-80); d.hostile = Math.min(3, d.hostile + 1); toast('이간질했다 · 상대가 약해질 것이다'); }
  render();
};

/* ── 공략 ─────────────────────────────────── */
ACT.attackCity = function (id) {
  var ci = CITIES[id], c = G.city; if (!ci) return;
  var total = 0; for (var k in c.troops) total += c.troops[k];
  if (total < 10) { toast('병력이 10명은 있어야 한다'); return; }
  if (c.dipl[id] && c.dipl[id].ally && !G.flags.betrayed) { toast('동맹을 배신해야 한다'); return; }
  var power = cityPower();
  var beasts = activeBeastObjs().length, slaves = activeSlaveObjs().length;
  power += beasts * 40 + slaves * 70;
  var def = ci.def * (1 + (c.dipl[id] && c.dipl[id].hostile ? .1 : 0));
  var win = power * (0.85 + Math.random() * .3) > def;
  var lostPct = win ? .25 : .5;
  var lost = 0;
  for (var k2 in c.troops) { var n = Math.round(c.troops[k2] * lostPct); c.troops[k2] -= n; lost += n; }
  if (win) {
    c.owned[id] = 1; G.stats.conquests++;
    unlockAch('conqueror');
    if (Object.keys(c.owned).filter(function (x) { return c.owned[x]; }).length >= 3) unlockAch('warlord');
    addRep('왕도', -4);
    modal('<h3>' + ci.name + ' 함락</h3><p class="lead">성이 문을 열었다. 병사 ' + lost + '명을 잃었다.<br>이제 이 도시의 세금과 자원이 들어온다.</p><button class="btn gold wide" onclick="closeModal();go(\'city\')">도시로 돌아간다</button>');
    if (!G.flags['cap_' + id]) { G.flags['cap_' + id] = 1; }
  } else {
    modal('<h3>공략 실패</h3><p class="lead">성벽을 넘지 못했다. 병사 ' + lost + '명을 잃었다.<br>병력을 다시 모아야 한다.</p><button class="btn ghost wide" onclick="closeModal();go(\'city\')">물러난다</button>');
  }
  autoSave(); render();
};

/* ── 병사·장수 길 ───────────────────────────── */
function rankName() { return RANKS[G.rank || 0].n; }
function meritNeed() { return RANKS[Math.min(RANKS.length - 1, (G.rank || 0) + 1)].merit; }
ACT.duty = function (kind) {
  if (!G.flags.soldierpath && !G.flags.taesu) { toast('군영에 소속되어야 한다'); return; }
  var gain = 0, txt = '';
  if (kind === 'patrol') { gain = 6; txt = '담장을 돌며 순찰했다.'; G.order = (G.order || 0) + 1; }
  if (kind === 'supply') { gain = 8; txt = '보급품을 날랐다.'; if (G.city.res) G.city.res.food += 3; }
  if (kind === 'scout') { gain = 10; txt = '적진을 정찰했다.'; }
  if (kind === 'drill') { gain = 7; txt = '무예를 익혔다.'; gainExp(8); }
  if (kind === 'rescue') { gain = 15; txt = '부하를 구해 냈다.'; G.hp = Math.max(1, G.hp - 10); }
  advance(3);
  G.merit = (G.merit || 0) + gain;
  G.trust = (G.trust || 0) + (kind === 'rescue' ? 3 : 1);
  checkPromotion();
  toast(txt + ' 전공 +' + gain);
  render();
};
function checkPromotion() {
  var next = RANKS[(G.rank || 0) + 1];
  if (!next) return;
  if ((G.merit || 0) >= next.merit && (G.trust || 0) >= (G.rank || 0) * 2) {
    G.rank = (G.rank || 0) + 1;
    toast('진급했다 · ' + RANKS[G.rank].n);
    if (G.rank >= 1) unlockAch('ranker');
    if (G.rank >= 4) unlockAch('general');
    if (G.rank === 2 && !G.flags.taesuOffer) G.flags.taesuOffer = 1;
  }
}
ACT.taesuAccept = function () {
  G.flags.taesu = 1; G.city.founded = 1; unlockRegion('domain');
  G.city.pop = 60; G.city.res.food = 80; G.city.mood = 55;
  toast('태수 자리를 받았다 · 잿불 골짜기를 맡는다');
  enterStory('p_taesu_01');
};
ACT.taesuTax = function () {
  if (!G.flags.taesu) return;
  var due = Math.round(G.city.pop * G.city.tax * .3);
  if (G.gold < due) { toast('상납할 금화가 모자란다'); return; }
  gold(-due); G.trust = (G.trust || 0) + 6;
  toast('상납했다 · ' + due + '금화 · 신뢰가 올랐다');
  render();
};

/* ── 포로 ─────────────────────────────────── */
ACT.captureHuman = function (id) {
  if (!G.prisoners) G.prisoners = {};
  if (G.prisoners[id]) { toast('이미 데리고 있다'); return; }
  G.prisoners[id] = { id: id, trust: 0, days: 0, freed: 0, kept: 1 };
  toast('포로를 데리고 있다 · 포로 칸에서 만나라');
  render();
};
ACT.prisonerFree = function (id) {
  var p = G.prisoners[id]; if (!p) return;
  p.freed = 1; p.kept = 0;
  addRep(placeRepKey(), 5);
  toast('풀어 주었다 · 평판이 올랐다'); render();
};
ACT.prisonerRansom = function (id) {
  var p = G.prisoners[id]; if (!p) return;
  gold(80); delete G.prisoners[id];
  toast('몸값 80금화를 받고 돌려보냈다'); render();
};
ACT.prisonerTalk = function (id) {
  var p = G.prisoners[id]; if (!p) return;
  p.trust = clamp(p.trust + 6, 0, 100); advance(1);
  toast('말을 걸었다 · 신뢰 ' + p.trust); render();
};
ACT.prisonerFeed = function (id) {
  var p = G.prisoners[id]; if (!p) return;
  if (!takeItem('bread', 1) && !takeItem('cookedmeat', 1)) { toast('먹을 것이 없다'); return; }
  p.trust = clamp(p.trust + 10, 0, 100); toast('먹였다 · 신뢰 ' + p.trust); render();
};
ACT.prisonerHeal = function (id) {
  if (!hasItem('herb', 2)) { toast('약초 2개가 필요하다'); return; }
  takeItem('herb', 2); G.prisoners[id].trust = clamp(G.prisoners[id].trust + 12, 0, 100);
  toast('상처를 치료했다'); render();
};
ACT.prisonerKept = function (id) {
  var p = G.prisoners[id]; if (!p) return;
  if (p.trust < 60) { toast('아직 마음을 열지 않았다 · 신뢰 60 필요'); return; }
  toast('이제 그/그녀가 스스로 곁에 남기로 했다');
  p.kept = 2; p.freed = 1;
  addRep(placeRepKey(), 3);
  render();
};

/* ── 연애 ─────────────────────────────────── */
function loveRec(id) {
  if (!G.love[id]) G.love[id] = { a: 0, stage: 0, met: 0, gifts: 0, dates: 0, route: 0, broke: 0 };
  return G.love[id];
}
function addLove(id, n, silent) {
  var L = loveRec(id);
  L.a = clamp(L.a + n, 0, 100);
  var st = loveStage(L.a);
  if (st > L.stage) { L.stage = st; if (!silent) toast(LOVERS[id] ? LOVERS[id].name : id + ' · ' + LOVE_STAGES[st] + ' 단계'); }
  if (L.a >= 85) unlockAch('love');
}
ACT.gift = function (id, item) {
  var L = loveRec(id), pref = GIFTPREF[id]; if (!pref) return;
  if (!takeItem(item, 1)) return;
  var gain = pref.fav.indexOf(item) >= 0 ? 9 : pref.hate.indexOf(item) >= 0 ? -6 : 3;
  addLove(id, gain);
  G.stats.gifts++;
  toast((gain > 0 ? '좋아한다' : '싫어한다') + ' · 호감도 ' + L.a);
  render();
};
ACT.date = function (id, spot) {
  var L = loveRec(id), sp = byId(DATESPOTS, spot, 'id'); if (!sp) return;
  if (L.stage < sp.minStage) { toast('아직 그런 곳에 갈 사이가 아니다'); return; }
  advance(3); L.dates++; G.stats.dates++;
  addLove(id, 5 + rnd(4));
  toast('함께 ' + sp.name + '을(를) 했다 · 호감도 ' + L.a);
  go('love_dates'); 
};
ACT.confess = function (id) {
  var L = loveRec(id);
  if (L.a < 80) { toast('아직 고백하기 이르다 · 호감도 80 필요'); return; }
  L.stage = 4; L.confessed = 1;
  toast('마음을 전했다 · 이제 연인이다');
  if (LOVERS[id]) enterStory('love_end_' + id);
  render();
};
