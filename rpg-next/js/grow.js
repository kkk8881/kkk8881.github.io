/* ── 노예·동물 육성 (성장·훈련·관리·변이) ───────────── */
BUILDINGS.push({ id: 'kennel', name: '우리', max: 3, desc: '동물 수용과 훈련 효율이 오른다.', cost: { wood: 6, leather: 3, gold: 50 }, grow: 1.8, time: 3, effect: '동물' });
BUILDINGS.push({ id: 'arena', name: '훈련장', max: 3, desc: '노예와 동물의 훈련이 빨라진다.', cost: { stone: 8, wood: 4, gold: 70 }, grow: 1.9, time: 4, effect: '훈련' });

var BEAST_RANKS = [['하급', 0], ['보통', 12], ['상급', 40], ['명품', 90]];
var BEAST_TRAIN = {
  atk: { n: '공격 훈련', stat: 'atk', t: 3, desc: '공격력이 오른다. 기분이 조금 상한다.' },
  def: { n: '방어 훈련', stat: 'def', t: 3, desc: '방어력이 오른다.' },
  track: { n: '추적 훈련', stat: 'track', t: 4, desc: '사냥에서 사냥감을 잘 찾는다.' },
  carry: { n: '짐 나르기', stat: 'carry', t: 2, desc: '채집·사냥 획득이 는다.' },
  guard: { n: '경비 훈련', stat: 'guard', t: 3, desc: '밤에 습격을 막는다.' },
  hunt: { n: '사냥 보조', stat: 'hunt', t: 4, desc: '사냥 성공률과 획득이 는다.' },
  skill: { n: '기술 훈련', stat: 'skill', t: 5, desc: '새 기술을 익힌다.' }
};
var SLAVE_TRAIN = {
  atk: { n: '공격 훈련', stat: 'atk', t: 3 }, def: { n: '방어 훈련', stat: 'def', t: 3 },
  loyal: { n: '충성 훈련', stat: 'loyal', t: 4 }, skill: { n: '기술 훈련', stat: 'skill', t: 5 },
  guard: { n: '경비 훈련', stat: 'guard', t: 3 }
};
function beastRank(b) {
  var score = b.level * 3 + Object.keys(b.train || {}).reduce(function (s, k) { return s + (b.train[k] || 0); }, 0) * 2;
  var r = '하급';
  BEAST_RANKS.forEach(function (x) { if (score >= x[1]) r = x[0]; });
  return r;
}
function beastFull(b) { return b.level >= 10 && (b.train.skill || 0) >= 4 && !b.evolved; }
function beastTrainTotal(b) { var s = 0; for (var k in (b.train || {})) s += b.train[k]; return s; }
function trainBonus(p) { return 1 + (p && p.buildings && p.buildings.arena ? p.buildings.arena * .2 : 0) + (p && p.buildings && p.buildings.kennel ? p.buildings.kennel * .1 : 0); }

ACT.beastTrain = function (id, kind) {
  var b = G.beasts[id], tr = BEAST_TRAIN[kind]; if (!b || !tr) return;
  if (b.injury >= 2) { toast('다쳐서 훈련할 수 없다 · 먼저 치료해라'); return; }
  if (b.hunger < 20) { toast('배가 고파 훈련하지 않는다'); return; }
  var hours = Math.max(1, Math.round(tr.t / trainBonus(G.city)));
  advance(hours);
  b.train = b.train || {};
  b.train[kind] = (b.train[kind] || 0) + 1;
  b.exp = (b.exp || 0) + 6;
  b.hunger = clamp(b.hunger - 8, 0, 100);
  b.mood = clamp(b.mood - (kind === 'atk' ? 3 : 0) + (kind === 'carry' ? 2 : 0), 0, 100);
  beastLevel(b);
  if (kind === 'skill' && b.train.skill % 3 === 0) toast(b.name + '이(가) 새 기술을 익혔다 · ' + BEASTSP[b.sp].skill);
  if (beastFull(b)) { b.evolved = 1; b.mood = 100; toast(b.name + '이(가) 각성했다!'); }
  checkRelics();
  toast(b.name + ' · ' + tr.n + ' 완료 (' + hours + '시간)');
  render();
};
ACT.slaveTrainKind = function (id, kind) {
  var s = G.slaves[id], tr = SLAVE_TRAIN[kind]; if (!s || !tr) return;
  if (s.injury >= 2) { toast('다쳐서 훈련할 수 없다'); return; }
  if (G.gold < 25) { toast('금화 25가 필요하다'); return; }
  gold(-25);
  var hours = Math.max(1, Math.round(tr.t / trainBonus(G.city)));
  advance(hours);
  s.train = s.train || {};
  s.train[kind] = (s.train[kind] || 0) + 1;
  s.exp = (s.exp || 0) + 8;
  s.loyalty = clamp(s.loyalty + (kind === 'loyal' ? 12 : 2), 0, 100);
  slaveLevel(s);
  if (s.loyalty >= 90) unlockAch('loyal');
  toast(s.name + ' · ' + tr.n + ' 완료');
  render();
};
ACT.beastRest = function (id) {
  var b = G.beasts[id]; if (!b) return;
  advance(4); b.mood = clamp(b.mood + 20, 0, 100); b.hunger = clamp(b.hunger + 5, 0, 100);
  if (b.injury > 0) b.injury--;
  toast(b.name + '이(가) 쉬었다'); render();
};
ACT.beastHeal = function (id) {
  var b = G.beasts[id]; if (!b) return;
  if (!hasItem('herb', 2)) { toast('약초 2개가 필요하다'); return; }
  takeItem('herb', 2);
  b.hp = beastStat(b).hp; b.down = 0; b.injury = 0;
  toast(b.name + '의 상처를 싸맸다'); render();
};
ACT.slaveHeal = function (id) {
  var s = G.slaves[id]; if (!s) return;
  if (!hasItem('herb', 3)) { toast('약초 3개가 필요하다'); return; }
  takeItem('herb', 3);
  s.hp = slaveStat(s).hp; s.injury = 0;
  toast(s.name + '의 상처를 치료했다'); render();
};
ACT.beastRankInfo = function (id) {
  var b = G.beasts[id]; if (!b) return;
  toast(beastName(b) + ' · ' + beastRank(b) + ' · 훈련 ' + beastTrainTotal(b));
};

/* 노예·동물 능력치에 훈련 반영 */
var _oldBeastStat = beastStat;
beastStat = function (b) {
  var st = _oldBeastStat(b), tr = b.train || {};
  st.hp += (tr.def || 0) * 4; st.atk += (tr.atk || 0) * 2; st.def += (tr.def || 0) * 1.5;
  if (b.evolved) { st.hp = Math.round(st.hp * 1.3); st.atk = Math.round(st.atk * 1.3); }
  return st;
};
var _oldSlaveStat = slaveStat;
slaveStat = function (s) {
  var st = _oldSlaveStat(s), tr = s.train || {};
  st.hp += (tr.def || 0) * 4; st.atk += (tr.atk || 0) * 2; st.def += (tr.def || 0) * 1.5;
  return st;
};

/* 성장 화면용 데이터 */
function beastGrowView(b) {
  var sp = BEASTSP[b.sp], st = beastStat(b), tr = b.train || {};
  return { name: beastName(b), sp: sp, lv: b.level, exp: b.exp || 0, need: b.level * 20, hp: Math.max(0, b.hp), maxHp: st.hp, atk: st.atk, def: st.def, hunger: Math.round(b.hunger), mood: Math.round(b.mood), rank: beastRank(b), injury: b.injury || 0, trained: beastTrainTotal(b), evolved: b.evolved };
}
