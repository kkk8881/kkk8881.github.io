/* ── 채집·낚시·제작·요리·상점·길들이기·노예 ───────────── */
var ACT = {};

/* ── 지역·이동 ─────────────────────────────── */
ACT.travel = function (id) {
  var r = REG[id]; if (!r) return;
  if (!G.flags['rg_' + id] && id !== 'village') { toast('아직 갈 수 없는 곳이다'); return; }
  if (id === 'peaks' && !G.flags.mountainpath) { toast('산길을 아직 모른다'); return; }
  G.place = id;
  advance(2);
  if (G.hunger < 20) toast('배가 고프다 · 요리를 먹어라');
  checkRelics();
  go('region');
};
ACT.goRegion = function () { go('region'); };
ACT.goMap = function () { go('map'); };
ACT.story = function () { go('story'); };

function nodeKey(region, type) { return region + ':' + type; }
function nodeLeft(region, type) {
  var k = nodeKey(region, type);
  if (G.nodes === undefined) G.nodes = {};
  if (G.nodes[k] === undefined) G.nodes[k] = 6;
  return G.nodes[k];
}
function respawnNodes() { G.nodes = {}; }

/* ── 채집 ─────────────────────────────────── */
ACT.gather = function (type) {
  var rg = REG[G.place]; if (!rg) return;
  var table = (isNight() && rg.nightGathers && rg.nightGathers[type]) ? rg.nightGathers[type] : rg.gathers[type];
  if (!table) { toast('여기서는 캘 것이 없다'); return; }
  if (nodeLeft(G.place, type) <= 0) { toast('이 자리는 다 캤다 · 내일 다시 자란다'); return; }
  var toolMap = { herb: 'gather', ore: 'mine', wood: 'wood', food: 'gather', stone: 'mine' };
  var tkey = toolMap[type] || 'gather';
  var tier = G.tools[tkey] || 1;
  var m = G.mastery[tkey] || 0;
  // 도구가 없으면 맨손
  if (type === 'ore' && tier < 1) { toast('곡괭이가 필요하다'); return; }
  var bonus = (tier - 1) * 0.12 + Math.min(.35, m * .006);
  if (G.weather === '비' && type !== 'ore') bonus += .1;
  if (G.weather === '눈' && type === 'ore') bonus -= .1;
  G.nodes[nodeKey(G.place, type)]--;
  advance(1);
  G.stats.gathered++;
  if (type === 'ore') G.stats.mined = (G.stats.mined || 0) + 1;
  if (type === 'wood') G.stats.chopped = (G.stats.chopped || 0) + 1;
  var got = [];
  var tries = 1 + (chance(bonus) ? 1 : 0) + (chance(bonus * .5) ? 1 : 0);
  var seasonMult = 1;
  for (var i = 0; i < tries; i++) {
    var entry = weightedPick(table);
    if (!entry) continue;
    seasonMult = seasonGatherBonus((ITEMS[entry] && ITEMS[entry].where) || '들');
    addItem(entry, 1);
    got.push(itemName(entry));
    G.gathers[entry] = (G.gathers[entry] || 0) + 1;
    questProgress('gather', entry, 1);
  }
  if (chance(.02 + m * .001)) { var rare = rareFind(type); if (rare) { addItem(rare, 1); got.push(itemName(rare) + '(희귀)'); } }
  masteryUp(tkey);
  if (G.stats.gathered >= 30) unlockAch('gatherer');
  checkRelics();
  toast(got.length ? '얻었다 · ' + got.join(', ') : '아무것도 얻지 못했다');
  render();
};
function weightedPick(table) {
  var total = 0, i;
  for (i = 0; i < table.length; i++) total += table[i][1];
  var r = Math.random() * total;
  for (i = 0; i < table.length; i++) { r -= table[i][1]; if (r <= 0) return table[i][0]; }
  return table.length ? table[0][0] : null;
}
function rareFind(type) {
  var pool = type === 'ore' ? ['crystal', 'jade', 'starmetal', 'heartstone'] : type === 'wood' ? ['silverbark', 'thornwood'] : type === 'food' ? ['amber', 'phoenixdown'] : ['mandrake', 'moontear', 'rune'];
  return pick(pool);
}
function masteryUp(k) {
  G.mastery[k] = (G.mastery[k] || 0) + 1;
  var names = { gather: '채집', mine: '채광', wood: '벌목', fish: '낚시', craft: '제작', cook: '요리' };
  if (G.mastery[k] % 10 === 0) toast(names[k] + ' 숙련 ' + G.mastery[k]);
  if (G.mastery[k] === 5) toast('새 제작법이 열릴 것 같다');
}
ACT.fish = function () {
  var rg = REG[G.place];
  if (!rg || !rg.fish || !rg.fish.length) { toast('여기서는 낚시할 수 없다'); return; }
  var tier = G.tools.fish || 1, m = G.mastery.fish || 0;
  advance(1); G.stats.fished++;
  var pool = rg.fish.filter(function (id) { return FISH[id]; });
  var id = pick(pool);
  var f = FISH[id];
  var sizeFactor = .7 + Math.random() * .8 + m * .002;
  var size = Math.round(f.size * sizeFactor);
  var rec = G.fishRec[id];
  if (!rec || size > rec.size) G.fishRec[id] = { n: (rec ? rec.n : 0) + 1, size: size };
  else rec.n++;
  addItem(id === 'crab' ? 'crab' : 'fish', 1);
  G.codex.fish[id] = 1;
  questProgress('gather', 'fish', 1);
  masteryUp('fish');
  if (G.stats.fished >= 20) unlockAch('fisher');
  toast(f.name + ' ' + size + '치를 낚았다');
  checkRelics(); render();
};

/* ── 사냥 ─────────────────────────────────── */
ACT.hunt = function (id) { startBattle(id, { hunt: true, mode: 'hunt', back: 'region' }); };

/* ── 제작 ─────────────────────────────────── */
function recipeList(kind) { return RECIPES.filter(function (r) { var it = ITEMS[r.out]; return it && (!kind || it.kind === kind); }); }
ACT.craft = function (out) {
  var r = null; RECIPES.forEach(function (x) { if (x.out === out) r = x; });
  if (!r) return;
  var it = ITEMS[out];
  if (G.place !== 'domain' && G.place !== 'canyon' && G.place !== 'port' && G.place !== 'capital' && !(REG[G.place] && REG[G.place].forge)) { toast('대장간이 있는 곳에서만 만들 수 있다'); return; }
  var fee = Math.round((r.gold || 0) * (G.city.buildings.forge ? .8 : 1));
  if (G.gold < fee) { toast('금화가 모자란다'); return; }
  for (var m in r.need) if (!hasItem(m, r.need[m])) { toast(itemName(m) + ' ' + r.need[m] + '개가 필요하다'); return; }
  for (var m2 in r.need) takeItem(m2, r.need[m2]);
  gold(-fee);
  advance(1);
  G.stats.crafted++;
  masteryUp('craft');
  var skill = G.mastery.craft + (G.city.buildings.forge ? 10 : 0) + (G.equip.charm === 'c16' ? 8 : 0);
  var fail = clamp(.18 - skill * .004, .02, .18);
  if (chance(fail)) { toast('만들다 실패했다 · 재료를 잃었다'); render(); return; }
  var qroll = Math.random();
  var q = qroll > .93 ? '명품' : qroll > .75 ? '상급' : qroll > .2 ? '보통' : '하급';
  var prev = G.qual[out];
  var order = { '하급': 0, '보통': 1, '상급': 2, '명품': 3 };
  if (!prev || order[q] > order[prev]) G.qual[out] = q;
  addItem(out, 1);
  if (G.stats.crafted >= 10) unlockAch('smith');
  toast(it.name + ' 완성 · ' + q);
  render();
};
ACT.enhance = function (id) {
  var it = ITEMS[id]; if (!it || !it.gear) return;
  if (!hasItem(id, 1)) { toast('그 장비가 없다'); return; }
  var lv = G.enh[id] || 0;
  if (lv >= 5) { toast('더 강화할 수 없다'); return; }
  var needOre = 2 + lv, needGold = 40 + lv * 45;
  if (!hasItem('ore', lv < 3 ? needOre : 0) && lv < 3) { toast('철광석 ' + needOre + '개가 필요하다'); return; }
  if (G.gold < needGold) { toast('금화가 모자란다'); return; }
  takeItem('ore', lv < 3 ? needOre : 0);
  gold(-needGold);
  var p = clamp(.9 - lv * .14 - (it.kind === '무기' ? .05 : 0), .3, .95);
  if (chance(p)) { G.enh[id] = lv + 1; toast(it.name + ' 강화 성공 · +' + (lv + 1)); beep(900, .1); }
  else { toast('강화에 실패했다 · 장비는 무사하다'); }
  render();
};

/* ── 요리 ─────────────────────────────────── */
ACT.cook = function (out) {
  var c = null; COOKS.forEach(function (x) { if (x.out === out) c = x; });
  if (!c) return;
  var it = ITEMS[out];
  for (var m in c.need) if (!hasItem(m, c.need[m])) { toast(itemName(m) + ' ' + c.need[m] + '개가 필요하다'); return; }
  for (var m2 in c.need) takeItem(m2, c.need[m2]);
  advance(1); G.stats.cooked++; masteryUp('cook');
  var fail = clamp(.15 - G.mastery.cook * .004, .02, .15);
  if (chance(fail)) { toast('태워 버렸다 · 재료를 잃었다'); render(); return; }
  addItem(out, 1);
  if (!G.codex.dish[out]) G.codex.dish[out] = 1;
  if (G.stats.cooked >= 10) unlockAch('cook');
  toast(it.name + ' 완성');
  render();
};

/* ── 먹기 ─────────────────────────────────── */
ACT.eat = function (id) {
  var it = ITEMS[id]; if (!it) return;
  if (!takeItem(id, 1)) { toast('없다'); return; }
  if (it.heal) healHp(it.heal);
  if (it.mana) healMp(it.mana);
  if (it.cure) { if (UI.battle) { UI.battle.status.poison = 0; UI.battle.status.burn = 0; } }
  if (it.buff) G.buff = { atk: it.buff.atk || 0, def: it.buff.def || 0, agi: it.buff.agi || 0 };
  if (it.food) G.hunger = clamp(G.hunger + Math.round(it.food * .5), 0, 100);
  else if (it.kind === '요리' || it.kind === '먹을 것') G.hunger = clamp(G.hunger + 15, 0, 100);
  toast(it.name + '을(를) 먹었다');
  if (G.hunger >= 90) G.fatigue = clamp(G.fatigue - 10, 0, 100);
  render();
};

/* ── 상점 ─────────────────────────────────── */
function priceOf(id, buy) {
  var it = ITEMS[id]; if (!it) return 0;
  var rep = G.rep[placeRepKey()] || 0;
  var mod = 1 - rep * 0.003 + (buy ? 0 : 0);
  var base = buy ? it.price : (it.sell || Math.round(it.price * .45));
  return Math.max(1, Math.round(base * (buy ? mod : 1) * (G.city.founded && G.city.buildings.market ? .97 : 1)));
}
function placeRepKey() {
  if (G.place === 'port' || G.place === 'coast') return '항구';
  if (G.place === 'capital' || G.place === 'temple') return '왕도';
  if (G.place === 'domain') return '골짜기';
  return '마을';
}
ACT.buy = function (id) {
  var p = priceOf(id, true);
  if (G.gold < p) { toast('금화가 모자란다'); return; }
  if (!ITEMS[id].price) { toast('팔지 않는 물건이다'); return; }
  gold(-p); addItem(id, 1); beep(520, .05);
  render();
};
ACT.sell = function (id) {
  if (!takeItem(id, 1)) return;
  gold(priceOf(id, false));
  toast(itemName(id) + '을(를) 팔았다');
  render();
};
ACT.sellAll = function () {
  var total = 0, n = 0;
  bagList(function (it) { return it.kind === '재료' && (G.bag[it.id] || 0) > 0; }).forEach(function (x) {
    total += priceOf(x.id, false) * x.n; n += x.n; takeItem(x.id, x.n);
  });
  gold(total);
  toast(n + '개를 팔아 ' + total + '금화를 받았다');
  render();
};

/* ── 여관 ─────────────────────────────────── */
ACT.inn = function () {
  var rg = REG[G.place]; if (!rg || !rg.inn) { toast('여기엔 여관이 없다'); return; }
  var cost = rg.inn;
  if (G.gold < cost) { toast('금화가 모자란다'); return; }
  gold(-cost);
  sleepNight();
  G.hp = hpMax(); G.mp = mpMax(); G.fatigue = 0; G.hunger = clamp(G.hunger + 20, 0, 100);
  beastList().forEach(function (b) { b.hp = beastStat(b).hp; b.down = 0; b.hunger = clamp(b.hunger + 30, 0, 100); b.mood = clamp(b.mood + 10, 0, 100); });
  slaveList().forEach(function (s) { s.hp = slaveStat(s).hp; s.loyalty = clamp(s.loyalty + 3, 0, 100); });
  toast('푹 잤다 · ' + G.day + '일째 ' + G.season + ' ' + timeName());
  checkRelics();
  render();
};
ACT.sleep = function () {
  if (G.gold < 0) return;
  advance(8); G.fatigue = clamp(G.fatigue - 30, 0, 100);
  toast('들판에서 눈을 붙였다');
  render();
};

/* ── 동물 길들이기 ─────────────────────────── */
ACT.tameTry = function (sp, foodId) {
  var spd = BEASTSP[sp]; if (!spd) return;
  if (!hasItem(foodId, 1)) { toast('먹이가 없다'); return; }
  takeItem(foodId, 1);
  advance(1);
  if (!G.tame[sp]) G.tame[sp] = { aff: 0, tries: 0 };
  var T = G.tame[sp]; T.tries++;
  var fav = (foodId === spd.fav), liked = (foodId === spd.food);
  var gain = fav ? 4 : liked ? 2 : 1;
  if (ITEMS[foodId].food) gain += 1;
  T.aff += gain;
  var need = 12;
  var moodText = fav ? '눈이 반짝인다' : liked ? '냄새를 맡고 다가온다' : '고개를 갸우뚱한다';
  toast(spd.name + '이(가) ' + moodText + ' · 친밀도 ' + T.aff + '/' + need);
  if (T.aff >= need && beastList().length < 4) {
    G.beastSeq = (G.beastSeq || 0) + 1;
    var id = 'b' + G.beastSeq;
    var st = beastStat({ sp: sp, level: 1 });
    G.beasts[id] = { id: id, sp: sp, name: spd.name, level: 1, exp: 0, hp: st.hp, hunger: 70, mood: 80, down: 0, days: 0 };
    if (G.activeBeasts.length < 2) G.activeBeasts.push(id);
    G.codex.beast[sp] = 1;
    G.stats.tamed++;
    unlockAch('tamer');
    questProgress('tame', sp, 1);
    delete G.tame[sp];
    toast(spd.name + '을(를) 길들였다! 이름을 붙여 주자');
    render(); return;
  }
  if (T.aff >= need) toast('자리가 없다 · 다른 동물을 놓아주어라');
  render();
};
ACT.tameFeed = function (sp, foodId) { ACT.tameTry(sp, foodId); };

/* ── 동물 관리 ─────────────────────────────── */
ACT.beastName = function (id) {
  var b = G.beasts[id]; if (!b) return;
  modal('<h3>이름 붙이기</h3><p class="lead">' + BEASTSP[b.sp].name + '에게 부를 이름을 정해라.</p>' +
    '<input id="nm" class="nmin" maxlength="8" value="' + esc(b.name) + '" style="width:100%;padding:12px;border-radius:10px;border:1px solid #5c4433;background:#120e0b;color:#f7eddf;font-size:18px">' +
    '<div class="grid3 mt10">' + ['바람', '그림', '새벽', '별', '돌', '재'].map(function (n) { return '<button class="btn sm" onclick="document.getElementById(\'nm\').value=\'' + n + '\'">' + n + '</button>'; }).join('') + '</div>' +
    '<button class="btn gold wide mt10" onclick="A(\'beastNameSave\',\'' + id + '\')">이 이름으로 부른다</button>' +
    '<button class="btn ghost wide mt10" onclick="closeModal()">그만두기</button>');
};
ACT.beastNameSave = function (id) {
  var b = G.beasts[id]; if (!b) return;
  var v = (document.getElementById('nm').value || '').trim() || BEASTSP[b.sp].name;
  b.name = v.slice(0, 8); closeModal(); toast('이제 ' + b.name + '이라고 부른다'); render();
};
ACT.beastToggle = function (id) {
  var b = G.beasts[id]; if (!b) return;
  var i = G.activeBeasts.indexOf(id);
  if (i >= 0) G.activeBeasts.splice(i, 1);
  else { if (G.activeBeasts.length >= 2) { toast('두 마리까지만 데리고 다닐 수 있다'); return; } G.activeBeasts.push(id); }
  render();
};
ACT.beastFeed = function (id, food) {
  var b = G.beasts[id]; if (!b) return;
  if (!takeItem(food, 1)) return;
  var gain = ITEMS[food].food ? Math.round(ITEMS[food].food * .8) : 12;
  b.hunger = clamp(b.hunger + gain, 0, 100);
  b.mood = clamp(b.mood + (food === BEASTSP[b.sp].fav ? 15 : 6), 0, 100);
  if (b.hp <= 0) { b.hp = Math.round(beastStat(b).hp * .3); b.down = 0; toast(b.name + '이(가) 눈을 떴다'); }
  toast(b.name + '이(가) 잘 먹는다 · 배부름 ' + b.hunger);
  render();
};
ACT.beastHeal = function (id) {
  var b = G.beasts[id]; if (!b) return;
  if (!hasItem('herb', 2)) { toast('약초 2개가 필요하다'); return; }
  takeItem('herb', 2);
  b.hp = beastStat(b).hp; b.down = 0;
  toast(b.name + '의 상처를 싸맸다'); render();
};
ACT.beastPet = function (id) {
  var b = G.beasts[id]; if (!b) return;
  b.mood = clamp(b.mood + 8, 0, 100); advance(1);
  toast(b.name + '이(가) 손을 핥는다'); render();
};
ACT.beastRelease = function (id) {
  var b = G.beasts[id]; if (!b) return;
  delete G.beasts[id]; G.activeBeasts = G.activeBeasts.filter(function (x) { return x !== id; });
  toast(b.name + '을(를) 놓아주었다'); render();
};

/* ── 노예 관리 ─────────────────────────────── */
ACT.slaveToggle = function (id) {
  var i = G.activeSlaves.indexOf(id);
  if (i >= 0) G.activeSlaves.splice(i, 1);
  else { if (G.activeSlaves.length >= 2) { toast('두 마리까지만 데리고 다닐 수 있다'); return; } G.activeSlaves.push(id); }
  render();
};
ACT.slaveFeed = function (id, food) {
  var s = G.slaves[id]; if (!s) return;
  if (!takeItem(food, 1)) return;
  s.loyalty = clamp(s.loyalty + (ITEMS[food].food ? 10 : 6), 0, 100);
  s.hp = Math.min(slaveStat(s).hp, s.hp + 10);
  if (s.loyalty >= 90) unlockAch('loyal');
  toast(s.name + '의 충성도 ' + Math.round(s.loyalty)); render();
};
ACT.slaveTrain = function (id) {
  var s = G.slaves[id]; if (!s) return;
  if (G.gold < 25) { toast('금화가 모자란다'); return; }
  gold(-25); advance(2);
  s.loyalty = clamp(s.loyalty + 10, 0, 100);
  s.exp = (s.exp || 0) + 12; slaveLevel(s);
  toast(s.name + '을(를) 훈련했다 · 충성 ' + Math.round(s.loyalty)); render();
};
ACT.slaveUp = function (id) {
  var s = G.slaves[id]; if (!s) return;
  var up = s.up || 0;
  if (up >= 5) { toast('더 강화할 수 없다'); return; }
  var need = { ashdust: 2 + up, silver: 1 };
  for (var m in need) if (!hasItem(m, need[m])) { toast(itemName(m) + ' ' + need[m] + '개가 필요하다'); return; }
  for (var m2 in need) takeItem(m2, need[m2]);
  if (G.gold < 60 + up * 40) { toast('금화가 모자란다'); return; }
  gold(-(60 + up * 40));
  s.up = up + 1;
  toast(s.name + ' 강화 +' + s.up);
  render();
};
ACT.slaveRelease = function (id) {
  var s = G.slaves[id]; if (!s) return;
  delete G.slaves[id]; G.activeSlaves = G.activeSlaves.filter(function (x) { return x !== id; });
  toast('사슬을 풀어 주었다'); render();
};
ACT.slaveName = function (id) {
  var s = G.slaves[id]; if (!s) return;
  modal('<h3>노예의 이름</h3><p class="lead">' + SLAVESP[s.sp].name + '에게 부를 이름을 정해라.</p>' +
    '<input id="nm" maxlength="8" value="' + esc(s.name) + '" style="width:100%;padding:12px;border-radius:10px;border:1px solid #5c4433;background:#120e0b;color:#f7eddf;font-size:18px">' +
    '<button class="btn gold wide mt10" onclick="A(\'slaveNameSave\',\'' + id + '\')">이 이름으로 부른다</button>' +
    '<button class="btn ghost wide mt10" onclick="closeModal()">그만두기</button>');
};
ACT.slaveNameSave = function (id) {
  var s = G.slaves[id]; if (!s) return;
  s.name = (document.getElementById('nm').value || '').trim().slice(0, 8) || SLAVESP[s.sp].name;
  closeModal(); toast('이제 ' + s.name + '이라고 부른다'); render();
};

/* ── 의뢰 게시판 ───────────────────────────── */
function refreshBoard() {
  if (!G.board) G.board = [];
  var keep = G.board.filter(function (b) { return !b.done && !b.taken; }).slice(0, 4);
  G.board = keep;
  var regionName = G.place;
  var pool = QTPL.filter(function (q) { return q[5] === regionName || G.place === 'domain'; });
  if (!pool.length) pool = QTPL;
  while (G.board.length < 6) {
    var q = pick(pool);
    var grade = pick(['보통', '보통', '보통', '어려움', '어려움', '매우 어려움']);
    var mult = { '보통': 1, '어려움': 1.6, '매우 어려움': 2.4 }[grade];
    G.board.push({
      id: 'b' + Date.now() + rnd(9999), name: q[1], type: q[2], target: q[3], count: Math.round(q[4] * (grade === '보통' ? 1 : grade === '어려움' ? 1.4 : 1.8)),
      n: 0, grade: grade, reward: { gold: Math.round(30 * mult), exp: Math.round(20 * mult) }, region: regionName,
      taken: 0, done: 0
    });
  }
}
ACT.takeBoard = function (id) {
  var b = null; G.board.forEach(function (x) { if (x.id === id) b = x; });
  if (!b || b.taken) return;
  b.taken = 1; b.n = 0;
  toast('의뢰를 받았다 · ' + b.name);
  render();
};
ACT.boardReward = function (id) {
  var b = null; G.board.forEach(function (x) { if (x.id === id) b = x; });
  if (!b || !b.done || !b.taken) return;
  gold(b.reward.gold); gainExp(b.reward.exp);
  addRep(placeRepKey(), 3);
  G.stats.quests++;
  G.board = G.board.filter(function (x) { return x.id !== id; });
  toast('의뢰 보상 · 금화 ' + b.reward.gold + ' · 경험 ' + b.reward.exp);
  if (G.board.length < 5) refreshBoard();
  render();
};

/* ── 시련의 탑 ─────────────────────────────── */
ACT.towerEnter = function (floor) {
  var f = floor || 1;
  var pool = Object.keys(MON).filter(function (id) { return !MON[id].hunt; });
  var base = pick(pool);
  startBattle(base, { floor: f, mode: 'tower', back: 'tower' });
  UI.battle.tower = f;
};
ACT.towerNext = function () {
  if (!UI.battle) return;
  var f = (UI.battle.tower || 0) + 1;
  UI.battle = null; UI.towerFloor = f; ACT.towerEnter(f);
};

/* ── 유물 ─────────────────────────────────── */
function checkRelics() {
  RELICS.forEach(function (r) {
    if (G.relics[r.id]) return;
    var ok = false, c = r.cond;
    if (c === 'flag:prologue' && G.flags.prologue) ok = true;
    if (c.indexOf('visit:') === 0 && G.place === c.split(':')[1]) ok = true;
    if (c.indexOf('kill:') === 0) { var k = c.split(':'); if ((G.kills[k[1]] || 0) >= (k[2] ? +k[2] : 1)) ok = true; }
    if (c.indexOf('gather:') === 0) { var g = c.split(':'); if ((G.gathers[g[1]] || 0) >= (+g[2] || 1)) ok = true; }
    if (c.indexOf('tame:') === 0 && hasBeastKind(c.split(':')[1])) ok = true;
    if (c.indexOf('slave:') === 0) {
      if (c === 'slave:1' && slaveList().length >= 1) ok = true;
      if (c === 'slave:loyal:90' && slaveList().some(function (s) { return s.loyalty >= 90; })) ok = true;
    }
    if (c.indexOf('companion:') === 0 && G.comps[c.split(':')[1]]) ok = true;
    if (c.indexOf('quest:') === 0 && G.questDone[c.split(':')[1]]) ok = true;
    if (c.indexOf('craft:') === 0 && G.stats.crafted >= +c.split(':')[1]) ok = true;
    if (c.indexOf('hunt:') === 0 && G.stats.hunts >= +c.split(':')[1]) ok = true;
    if (c.indexOf('fish:') === 0 && G.stats.fished >= +c.split(':')[1]) ok = true;
    if (c.indexOf('tower:') === 0 && G.tower >= +c.split(':')[1]) ok = true;
    if (c === 'city:founded' && G.city.founded) ok = true;
    if (c === 'city:mood:90' && G.city.founded && G.city.mood >= 90) ok = true;
    if (c.indexOf('love:') === 0) { var l = c.split(':'); if (G.love[l[1]] && G.love[l[1]].a >= +l[2]) ok = true; }
    if (c.indexOf('inn:') === 0 && G.flags.inncount >= +c.split(':')[1]) ok = true;
    if (c === 'ending:1' && G.ending) ok = true;
    if (ok) discoverRelic(r.id);
  });
}
function discoverRelic(id) {
  var r = byId(RELICS, id); if (!r || G.relics[id]) return;
  G.relics[id] = 1; G.codex.relic[id] = 1;
  toast('유물을 찾았다 · ' + r.name);
  var n = Object.keys(G.relics).length;
  if (n >= 10) unlockAch('relic10');
}

/* ── 설정 ─────────────────────────────────── */
ACT.setFont = function (n) { G.settings.font = +n; applySettings(); render(); };
ACT.setTheme = function (t) { G.settings.theme = t; applySettings(); render(); };
ACT.setSound = function (n) { G.settings.sound = +n; if (+n) beep(660, .06); render(); };
ACT.setVib = function (n) { G.settings.vib = +n; render(); };
ACT.saveSlot = function (s) { save(s); render(); };
ACT.loadSlot = function (s) { load(s); };
ACT.exportSave = function () { exportSave(); };
ACT.importSave = function () { document.getElementById('imp').click(); };
ACT.closeModal = closeModal;
ACT.newGame = function () { go('path'); };
ACT.choosePath = function (p) {
  var path = PATHS[p]; if (!path) return;
  G = freshState(G ? G.name : '한결', 1);
  G.path = p;
  applySettings();
  if (p === 'lord') { G.flags.lordpath = 1; }
  if (p === 'wander') { G.flags.wanderpath = 1; }
  if (p === 'soldier') { G.flags.soldierpath = 1; G.rank = 0; G.merit = 0; G.trust = 0; }
  G.hp = hpMax(); G.mp = mpMax();
  if (window.peoplePrefetch) peoplePrefetch();
  toast(path.name + '을(를) 골랐다');
  enterStory(path.start);
};

/* ── 목표 표시 ─────────────────────────────── */
function objective() {
  var n = curNode();
  if (n && n.obj) return n.obj;
  if (G.flags.needBeastGoat && !hasBeastKind('goat')) return '뿔산양을 길들여 산길을 열어라';
  if (G.city.founded && G.city.mood < 30) return '민심이 무너졌다 · 신전과 배급으로 달래라';
  var active = [];
  for (var q in G.quests) if (G.quests[q].state === '진행') active.push(QUESTS[q].name);
  if (active.length) return '부수 의뢰 · ' + active[0];
  if (n) return '이야기를 이어가라';
  return '지도를 열어 길을 찾아라';
}
