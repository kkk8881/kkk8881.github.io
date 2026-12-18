/* ── 직업 체계 ─────────────────────────────── */
var JOBS = {
  warrior: { id: 'warrior', name: '전사', desc: '체력과 방어가 강하다. 정면에서 버틴다.', hp: 20, atk: 2, def: 3, passive: '전투', skill: '강타' },
  swordsman: { id: 'swordsman', name: '검객', desc: '검을 빠르게 휘두른다. 공격과 민첩.', atk: 4, agi: 2, passive: '전투', skill: '연격' },
  spearman: { id: 'spearman', name: '창병', desc: '거리를 두고 찌른다. 방어와 공격의 균형.', atk: 3, def: 2, passive: '전투', skill: '관통' },
  archer: { id: 'archer', name: '궁수', desc: '멀리서 사냥감을 맞힌다. 사냥에 능하다.', atk: 3, agi: 3, passive: '사냥', skill: '조준' },
  mage: { id: 'mage', name: '마법사', desc: '비술의 힘이 크다. 마력이 많다.', mp: 20, atk: 2, passive: '비술', skill: '불꽃' },
  priest: { id: 'priest', name: '사제', desc: '회복과 민심에 능하다.', mp: 10, def: 1, passive: '민심', skill: '치유' },
  thief: { id: 'thief', name: '도적', desc: '빠르고 은밀하다. 값과 자물쇠에 밝다.', agi: 4, passive: '은밀', skill: '급습' },
  merchant: { id: 'merchant', name: '상인', desc: '값을 잘 깎고 평판을 쌓는다.', passive: '상술', skill: '흥정' },
  smith: { id: 'smith', name: '대장장이', desc: '제작과 병기 품질이 오른다.', def: 2, passive: '제작', skill: '벼리기' },
  cook: { id: 'cook', name: '요리사', desc: '요리 품질과 회복량이 오른다.', passive: '요리', skill: '한 그릇' },
  farmer: { id: 'farmer', name: '농부', desc: '채집과 식량 생산이 는다.', hp: 10, passive: '재배', skill: '밭일' },
  shepherd: { id: 'shepherd', name: '목동', desc: '동물을 잘 다루고 목장 생산이 는다.', passive: '목장', skill: '부르기' },
  hunter: { id: 'hunter', name: '사냥꾼', desc: '사냥 획득과 추적이 는다.', atk: 2, agi: 1, passive: '사냥', skill: '덫' },
  alchemist: { id: 'alchemist', name: '연금술사', desc: '약과 재료 제작에 능하다.', mp: 10, passive: '연금', skill: '배합' },
  bard: { id: 'bard', name: '음유시인', desc: '평판과 소문에 능하다. 사람을 모은다.', passive: '평판', skill: '노래' },
  miner: { id: 'miner', name: '광부', desc: '광맥을 깊이 캐고 광석을 잘 얻는다.', hp: 10, def: 1, passive: '채광', skill: '곡괭이' },
  fisher: { id: 'fisher', name: '어부', desc: '낚시와 항구 일에 능하다.', agi: 1, passive: '낚시', skill: '던지기' },
  shaman: { id: 'shaman', name: '술사', desc: '노예와 짐승을 다루고 충성을 올린다.', mp: 10, passive: '사역', skill: '굴복' },
  knight: { id: 'knight', name: '기사', desc: '지휘와 방어가 뛰어나다.', hp: 15, def: 3, passive: '지휘', skill: '방패벽' },
  healer: { id: 'healer', name: '치유사', desc: '상처를 잘 낫게 하고 동물도 돌본다.', mp: 10, passive: '치유', skill: '싸매기' },
  wanderer: { id: 'wanderer', name: '유랑자', desc: '길에서 살아남는다. 이동과 발견에 능하다.', agi: 2, hp: 5, passive: '이동', skill: '발품' },
  pirate: { id: 'pirate', name: '해적', desc: '바다와 배를 부린다. 약탈과 사슬 싸움에 능하다.', atk: 3, agi: 2, passive: '항해', skill: '약탈' }
};
var JOB_RANKS = [['견습', 0], ['보통', 30], ['숙련', 90], ['달인', 200], ['대가', 400]];
var JOB_SKILLS = {
  warrior: ['재의 방패'], swordsman: ['바람 참격'], spearman: ['번개 창'], archer: ['바람 참격'],
  mage: ['불꽃씨앗', '서리 결계'], priest: ['치유의 빛', '정화'], thief: ['바람 참격'],
  merchant: [], smith: [], cook: [], farmer: [], shepherd: [], hunter: ['바람 참격'],
  alchemist: ['정화'], bard: [], miner: [], fisher: [], shaman: ['서리 결계'],
  knight: ['재의 방패'], healer: ['치유의 빛', '정화']
};
var ROLES = {
  fight: { n: '전투형', desc: '공격이 크게 오른다.', atk: 3, def: 0 },
  guard: { n: '경비형', desc: '방어와 체력이 오른다.', atk: 0, def: 3, hp: 12 },
  track: { n: '추적형', desc: '사냥 추적과 민첩이 오른다.', agi: 3 },
  carry: { n: '짐꾼', desc: '획득량이 는다.', carry: 2 },
  hunt: { n: '사냥 보조', desc: '사냥 성공률이 오른다.', hunt: 2 },
  gather: { n: '채집 보조', desc: '채집량이 는다.', gather: 2 },
  pasture: { n: '목장 관리', desc: '목장 생산이 는다.', pasture: 2 },
  craft: { n: '공방 보조', desc: '제작 성공률이 오른다.', craft: 2 },
  cook: { n: '요리 보조', desc: '요리 품질이 오른다.', cook: 2 }
};

function jobXp(id) { if (!G.job) G.job = { main: (window.UI && UI.crJob) || 'wanderer', side: '', xp: {} }; G.job.xp[id] = G.job.xp[id] || 0; return G.job.xp[id]; }
function jobRank(id) { var x = jobXp(id), r = '견습'; JOB_RANKS.forEach(function (k) { if (x >= k[1]) r = k[0]; }); return r; }
function jobRankIdx(id) { var x = jobXp(id), i = 0; JOB_RANKS.forEach(function (k, n) { if (x >= k[1]) i = n; }); return i; }
function jobHas(passive) {
  if (!G.job) return false;
  return (JOBS[G.job.main] && JOBS[G.job.main].passive === passive) || (JOBS[G.job.side] && JOBS[G.job.side].passive === passive);
}
function jobMult(kind) {
  var m = 1, r = G.job ? jobRankIdx(G.job.main) : 0, r2 = G.job && G.job.side ? jobRankIdx(G.job.side) : 0;
  if (jobHas(kind)) m += .15 + r * .08;
  if (G.job && G.job.side && JOBS[G.job.side] && JOBS[G.job.side].passive === kind) m += .1 + r2 * .05;
  return m;
}
function jobBase() {
  var o = { hp: 0, mp: 0, atk: 0, def: 0, agi: 0 };
  [G.job && G.job.main, G.job && G.job.side].forEach(function (id) {
    var j = JOBS[id]; if (!j) return;
    var f = .5 + jobRankIdx(id) * .12;
    ['hp', 'mp', 'atk', 'def', 'agi'].forEach(function (k) { if (j[k]) o[k] += Math.round(j[k] * f); });
  });
  return o;
}
var _eff = eff;
eff = function () {
  var e = _eff(), j = jobBase();
  for (var k in j) e[k] = (e[k] || 0) + j[k];
  return e;
};
ACT.changeJob = function (id, slot) {
  if (!JOBS[id]) return;
  if (!G.job) G.job = { main: (window.UI && UI.crJob) || 'wanderer', side: '', xp: {} };
  if (slot === 'side') { if (G.job.main === id) { toast('주 직업과 같다'); return; } G.job.side = id; }
  else { if (G.job.side === id) G.job.side = ''; G.job.main = id; }
  jobXp(id);
  var sk = JOB_SKILLS[id] || [];
  sk.forEach(function (s) { if (jobRankIdx(id) >= 2) learnSkill(s); });
  G.flags['job_' + id] = 1;
  toast(JOBS[id].name + (slot === 'side' ? '을(를) 부 직업으로' : '으로 전직했다'));
  G.hp = Math.min(G.hp, hpMax()); G.mp = Math.min(G.mp, mpMax());
  render();
};
ACT.jobTrain = function () {
  var id = G.job.main;
  if (G.gold < 30) { toast('금화 30이 필요하다'); return; }
  gold(-30); advance(3);
  G.job.xp[id] = jobXp(id) + 8;
  if (jobRankIdx(id) >= 2) (JOB_SKILLS[id] || []).forEach(learnSkill);
  toast(JOBS[id].name + ' 숙련 ' + jobRank(id));
  render();
};
ACT.jobSkill = function () {
  var id = G.job.main, sk = JOB_SKILLS[id] || [];
  if (!sk.length) { toast('아직 열린 기술이 없다 · 숙련을 올려라'); return; }
  sk.forEach(learnSkill); render();
};

/* ── 노예·동물 역할 ─────────────────────────── */
ACT.setBeastRole = function (id, role) {
  var b = G.beasts[id]; if (!b) return;
  b.role = role; toast(beastName(b) + ' · ' + (ROLES[role] ? ROLES[role].n : ''));
  render();
};
ACT.setSlaveRole = function (id, role) {
  var s = G.slaves[id]; if (!s) return;
  s.role = role; toast(slaveName(s) + ' · ' + (ROLES[role] ? ROLES[role].n : ''));
  render();
};
function roleBonus(unit) {
  var r = ROLES[unit.role] || {}, o = { atk: r.atk || 0, def: r.def || 0, hp: r.hp || 0, agi: r.agi || 0 };
  return o;
}
var _bs = beastStat;
beastStat = function (b) {
  var st = _bs(b), rb = roleBonus(b);
  st.hp += rb.hp; st.atk += rb.atk; st.def += rb.def;
  return st;
};
var _ss = slaveStat;
slaveStat = function (s) {
  var st = _ss(s), rb = roleBonus(s);
  st.hp += rb.hp; st.atk += rb.atk; st.def += rb.def;
  return st;
};

/* ── 직업 화면 ─────────────────────────────── */
function renderJobs(sc) {
  var main = G.job ? G.job.main : 'swordsman', side = G.job ? G.job.side : '';
  var j = JOBS[main];
  sc.innerHTML = '<div class="pad"><div class="sechead"><span>직업</span></div>' +
    '<div class="card"><div class="row between"><h3>' + j.name + ' · ' + jobRank(main) + '</h3><span class="pill hot">주 직업</span></div>' +
    '<p class="small">' + j.desc + '</p><div class="meter mt10"><i style="width:' + clamp(jobXp(main) % 100, 0, 100) + '%"></i></div>' +
    '<div class="small mt6">숙련 ' + jobXp(main) + ' · 부 직업 ' + (side ? JOBS[side].name + ' · ' + jobRank(side) : '없음') + '</div>' +
    '<div class="grid2 mt10"><button class="btn" onclick="A(\'jobTrain\')">수련한다 (30금화)</button><button class="btn" onclick="A(\'jobSkill\')">전용 기술 익히기</button></div></div>' +
    '<div class="sechead"><span>직업 고르기</span></div><div class="small mb6">주 직업을 바꾸면 전용 기술과 혜택이 바뀐다. 부 직업은 하나 더.</div>' +
    Object.keys(JOBS).map(function (id) {
      var o = JOBS[id];
      return '<div class="item"><span class="ic">' + (id === main ? '★' : '◆') + '</span><span class="grow"><span class="nm">' + o.name + ' · ' + jobRank(id) + '</span><span class="ds">' + o.desc + '</span></span>' +
        '<button class="btn sm" onclick="A(\'changeJob\',\'' + id + '\',\'main\')">주</button><button class="btn sm ghost" onclick="A(\'changeJob\',\'' + id + '\',\'side\')">부</button></div>';
    }).join('') +
    '<div class="card mt10"><h3>노예·동물 역할</h3><p class="small">맡긴 역할에 따라 성장 방향이 달라진다.</p>' +
    beastList().map(function (b) { return '<div class="row between mb6"><span>' + beastName(b) + '</span><span class="small">' + (b.role ? ROLES[b.role].n : '정해지지 않음') + '</span></div>' + '<div class="grid3">' + Object.keys(ROLES).map(function (r) { return '<button class="btn sm" onclick="A(\'setBeastRole\',\'' + b.id + '\',\'' + r + '\')">' + ROLES[r].n + '</button>'; }).join('') + '</div>'; }).join('') +
    slaveList().map(function (s) { return '<div class="row between mb6 mt10"><span>' + slaveName(s) + '</span><span class="small">' + (s.role ? ROLES[s.role].n : '정해지지 않음') + '</span></div>' + '<div class="grid3">' + Object.keys(ROLES).map(function (r) { return '<button class="btn sm" onclick="A(\'setSlaveRole\',\'' + s.id + '\',\'' + r + '\')">' + ROLES[r].n + '</button>'; }).join('') + '</div>'; }).join('') + '</div>' +
    '<button class="btn ghost wide mt10" onclick="go(\'status\')">돌아간다</button></div>';
}
VIEWS.jobs = renderJobs;
