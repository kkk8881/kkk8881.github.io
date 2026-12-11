/* ── 용병단: 단원·부상·야영·계약·진형 전투 ───────────────── */
(function () {
  var MEMBERS = [
    ['검사 한결', '검사', 12, 8, 10, 70, '의리를 중히 여긴다', '말수가 적다', '잃어버린 형을 찾는다', 18],
    ['궁수 보라', '궁수', 9, 5, 14, 55, '겁이 많다', '나무 위를 좋아한다', '고향에 집을 짓는다', 16],
    ['창병 덕구', '창병', 13, 10, 6, 85, '고집이 세다', '창을 늘 닦는다', '기사가 되고 싶다', 14],
    ['치유사 세린', '치유사', 4, 4, 8, 45, '인정이 많다', '약초 냄새를 맡는다', '약방을 연다', 22],
    ['도적 밤', '도적', 10, 5, 15, 55, '입이 가볍다', '밤에 사라진다', '빚을 갚는다', 15],
    ['도끼병 우람', '도끼병', 15, 8, 5, 95, '무모하다', '크게 웃는다', '아내를 찾는다', 17],
    ['기병 카이', '기병', 14, 9, 12, 75, '야심이 크다', '말을 아낀다', '영주가 된다', 24],
    ['마법사 은하', '마법사', 8, 4, 9, 40, '냉정하다', '책을 읽는다', '탑을 세운다', 28],
    ['사제 담월', '사제', 6, 6, 6, 50, '독실하다', '기도한다', '성지를 찾는다', 20],
    ['사냥꾼 매', '사냥꾼', 11, 5, 13, 60, '조용하다', '짐승 말을 흉내 낸다', '늑대를 잡는다', 15],
    ['음유시인 봄', '음유시인', 5, 3, 9, 35, '수다스럽다', '노래를 흥얼거린다', '노래를 남긴다', 12],
    ['검투사 젠', '검투사', 16, 7, 11, 90, '약탈을 즐긴다', '관중을 본다', '자유를 산다', 22]
  ];
  window.WB_MEMBERS = MEMBERS;
  var TERRAIN = { '숲': { bow: 1.3, horse: .7 }, '늪': { horse: .4, heavy: .7 }, '언덕': { bow: 1.2, charge: .8 }, '들판': { horse: 1.2 }, '성벽': { siege: 1.3 } };
  window.WB_TERRAIN = TERRAIN;
  window.wbInit = function () {
    if (!G.wb) G.wb = { members: [], food: 20, gold: 200, wagons: 1, contracts: [], rep: {}, camp: { fire: 0, tent: 0, watch: 0, food: 0 }, day: 0, done: 0 };
    var W = G.wb;
    if (!W.members) W.members = [];
    if (!W.contracts) W.contracts = [];
    if (!W.rep) W.rep = {};
    if (!W.camp) W.camp = { fire: 0, tent: 0, watch: 0, food: 0 };
    return W;
  };
  window.wbMember = function (name) { wbInit(); for (var i = 0; i < G.wb.members.length; i++) if (G.wb.members[i].name === name) return G.wb.members[i]; return null; };
  window.wbHire = function (name) {
    var W = wbInit();
    if (W.members.length >= 8) return { ok: false, msg: '여덟 명이면 충분하다' };
    if (wbMember(name)) return { ok: false, msg: '이미 단원이다' };
    var t = null; MEMBERS.forEach(function (m) { if (m[0] === name) t = m; });
    if (!t) return { ok: false, msg: '그런 사람을 찾지 못했다' };
    var fee = 40 + t[9] * 2;
    if (G.gold < fee) return { ok: false, msg: '계약금 ' + fee + '금화가 모자란다' };
    gold(-fee);
    W.members.push({ name: t[0], job: t[1], atk: t[2], def: t[3], agi: t[4], hp: t[5], maxHp: t[5], trait: t[6], habit: t[7], goal: t[8], wage: t[9], bond: 30, injury: 0, hunger: 80, mood: 60, fights: 0 });
    return { ok: true, msg: t[0] + '을(를) 단원으로 들였다 · 계약금 ' + fee };
  };
  window.wbContract = function () {
    var W = wbInit();
    var kinds = [['호위', 60], ['수색', 50], ['처치', 80], ['구출', 90], ['운송', 55]];
    var k = pick(kinds);
    var c = { id: 'c' + (W.contracts.length + 1), kind: k[0], reward: k[1] + rnd(60), place: G.place, need: 1 + rnd(3), day: G.day, state: '제안' };
    W.contracts.push(c);
    return c;
  };
  window.wbAccept = function (id) {
    var W = wbInit(), c = W.contracts.filter(function (x) { return x.id === id; })[0];
    if (!c) return { ok: false, msg: '계약이 없다' };
    if (!W.members.length) return { ok: false, msg: '단원이 없다' };
    c.state = '진행';
    return { ok: true, msg: c.kind + ' 계약을 받았다 · 보상 ' + c.reward + '금화 · ' + c.place };
  };
  window.wbTravel = function (id) {
    var W = wbInit(), c = W.contracts.filter(function (x) { return x.id === id; })[0];
    if (!c || c.state !== '진행') return { ok: false, msg: '진행 중인 계약이 없다' };
    advance(3);
    W.food = Math.max(0, W.food - 2);
    var ev = pick(['매복', '행상', '부상자', '폐허', '비', '아무 일 없음']);
    var line = '', hurt = null;
    if (ev === '매복') { var v = pick(W.members); v.hp = Math.max(1, v.hp - 12); v.injury = Math.max(v.injury, 1); hurt = v.name; line = '길에서 매복을 만났다. ' + v.name + '이(가) 다쳤다.'; }
    else if (ev === '행상') { W.food += 2; line = '행상을 만나 먹을 것을 샀다.'; }
    else if (ev === '부상자') { line = '길에 쓰러진 사람을 만났다. 단원들이 도울지 물었다.'; W.bondUp = 1; }
    else if (ev === '폐허') { line = '폐허에서 쓸 만한 것을 찾았다.'; G.gold += 10; }
    else if (ev === '비') { W.food = Math.max(0, W.food - 1); line = '비를 맞으며 걸었다. 식량이 줄었다.'; }
    else line = '길은 조용했다.';
    c.travel = ev;
    return { ok: true, event: ev, msg: line, injury: hurt, food: W.food };
  };
  window.wbCamp = function () {
    var W = wbInit();
    W.camp = { fire: 1, tent: 1, watch: 1, food: 1 };
    if (W.food <= 0) return { ok: false, msg: '먹을 것이 없다 · 사기가 오르지 않는다' };
    W.food--;
    W.members.forEach(function (m) {
      m.mood = clamp(m.mood + 10, 0, 100);
      if (m.injury > 0 && chance(.5)) m.injury--;
      m.hp = Math.min(m.maxHp, m.hp + Math.round(m.maxHp * .25));
    });
    advance(2);
    return { ok: true, msg: '불을 피우고 천막을 쳤다. 단원들이 회복했다', food: W.food };
  };
  window.wbWage = function () {
    var W = wbInit(), need = W.members.reduce(function (s, m) { return s + m.wage; }, 0);
    if (G.gold < need) return { ok: false, msg: '월급 ' + need + '금화가 모자란다 · 단원들이 술렁인다', need: need };
    gold(-need);
    W.members.forEach(function (m) { m.bond = clamp(m.bond + 3, 0, 100); });
    return { ok: true, msg: '월급 ' + need + '금화를 나눠 주었다', need: need };
  };
  window.wbPower = function () {
    var W = wbInit();
    return Math.round(W.members.reduce(function (s, m) {
      var inj = [1, .8, .55, .3][m.injury] || .3;
      return s + (m.atk * 2 + m.def + m.agi) * inj * (m.mood / 70) * (m.hunger / 80);
    }, 0));
  };
  window.wbFight = function (id, formation, terrain) {
    var W = wbInit(), c = W.contracts.filter(function (x) { return x.id === id; })[0];
    if (!c || c.state !== '진행') return { ok: false, msg: '진행 중인 계약이 없다' };
    if (!W.members.length) return { ok: false, msg: '단원이 없다' };
    formation = formation || '방패벽'; terrain = terrain || pick(Object.keys(TERRAIN));
    var p = wbPower(), t = TERRAIN[terrain] || {};
    if (formation === '방패벽') p = Math.round(p * 1.1);
    if (formation === '측면') p = Math.round(p * 1.2);
    if (formation === '산개') p = Math.round(p * .9);
    if (t.horse && W.members.some(function (x) { return x.job === '기병'; })) p = Math.round(p * t.horse);
    if (t.bow && W.members.some(function (x) { return x.job === '궁수'; })) p = Math.round(p * t.bow);
    var enemy = 20 + W.members.length * 14 + rnd(20) + Math.round(c.reward * .2);
    var win = p > enemy * (.8 + Math.random() * .35);
    advance(2);
    var hurt = [];
    if (!win) W.members.forEach(function (m) { if (chance(.4)) { m.injury = Math.min(3, m.injury + 1); m.hp = Math.max(1, m.hp - 20); hurt.push(m.name); } });
    else W.members.forEach(function (m) { m.fights++; m.bond = clamp(m.bond + 2, 0, 100); if (chance(.15)) { m.injury = Math.min(3, m.injury + 1); hurt.push(m.name); } });
    if (win) { gold(c.reward); c.state = '완수'; W.done++; W.rep[c.place] = clamp((W.rep[c.place] || 0) + 2, -20, 40); }
    else { c.state = '실패'; W.rep[c.place] = clamp((W.rep[c.place] || 0) - 2, -20, 40); }
    return { ok: true, win: win, power: p, enemy: enemy, reward: win ? c.reward : 0, hurt: hurt, terrain: terrain, formation: formation, msg: (win ? '이겼다 · 보상 ' + c.reward + '금화' : '밀렸다 · 계약에 실패했다') + (hurt.length ? ' · 다친 단원 ' + hurt.join(', ') : '') };
  };
  window.wbRest = function () {
    var W = wbInit();
    W.members.forEach(function (m) { m.hunger = Math.min(100, m.hunger + 20); m.mood = clamp(m.mood + 5, 0, 100); });
    W.food = Math.max(0, W.food - 1);
    advance(2);
    return { ok: true, msg: '하루 쉬었다 · 허기와 기분이 나아졌다' };
  };
  window.wbDay = function () {
    var W = wbInit(), lines = [];
    if (!W.members.length) return lines;
    W.food = Math.max(0, W.food - 1);
    W.members.forEach(function (m) {
      m.hunger = clamp(m.hunger - 8, 0, 100);
      if (m.injury > 0 && chance(.18)) { m.injury = Math.min(3, m.injury + 1); lines.push(m.name + '의 상처가 악화되었다'); }
      if (m.hunger < 20) m.mood = clamp(m.mood - 6, 0, 100);
      if (W.food <= 0) m.mood = clamp(m.mood - 4, 0, 100);
    });
    if (W.food <= 0) lines.push('식량이 떨어졌다 · 단원들이 술렁인다');
    // 탈영: 충성·기분·식량
    W.members = W.members.filter(function (m) {
      var p = .02 + (m.bond < 25 ? .12 : 0) + (m.mood < 30 ? .1 : 0) + (W.food <= 0 ? .1 : 0);
      if (chance(p)) { lines.push(m.name + '이(가) 밤에 사라졌다 · 탈영이다'); return false; }
      return true;
    });
    return lines;
  };
  window.wbFacts = function () {
    var W = wbInit();
    return { members: W.members.length, food: W.food, gold: G.gold, power: wbPower(), contracts: W.contracts.length, done: W.done };
  };
})();
