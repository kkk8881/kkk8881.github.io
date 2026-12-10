/* ── 영지·작위 · 감옥 노동 · 농노 · 창관 ───────────────────── */
(function () {
  /* 작위 사다리와 영지 */
  var RANKS = ['남작', '자작', '백작', '후작', '공작', '대공작'];
  window.NOBLE_RANKS = RANKS;
  var INHERIT = {
    '장자': '맏아들이 모두 잇는다. 동생들은 몫이 없어 다툰다.',
    '균등': '자식들이 똑같이 나눈다. 영지가 잘게 쪼개진다.',
    '여성': '맏딸이 잇는다. 사위가 실권을 쥐려 한다.',
    '무후계': '후계가 없으면 왕실이 거둔다. 가문이 사라진다.'
  };
  window.NOBLE_INHERIT = INHERIT;
  window.fiefInit = function () {
    if (!G.fief) G.fief = { mine: [], houses: {}, titles: [], inherit: {}, disputes: 0 };
    var F = G.fief;
    if (!F.mine) F.mine = [];
    if (!F.houses) F.houses = {};
    if (!F.titles) F.titles = [];
    return F;
  };
  window.fiefOf = function (id) { fiefInit(); return G.fief.houses[id]; };
  window.fiefPower = function (f) {
    var rank = RANKS.indexOf(f.rank); if (rank < 0) rank = 0;
    return Math.round((f.land * 3 + f.troops * .6 + f.income * .8) * (1 + rank * .18));
  };
  window.fiefIncome = function (f) { return Math.round(f.land * (f.tax + 1) * .8 + f.trade * 2); };
  window.fiefMake = function (name, rank, land, region) {
    var f = { id: 'f' + (G.fief.mine.length + 1), name: name, rank: rank || '남작', land: land || 6, troops: 20, tax: 2, trade: 3, loyalty: 60, region: region || G.place, day: G.day };
    f.income = fiefIncome(f);
    f.power = fiefPower(f);
    G.fief.mine.push(f);
    return f;
  };
  /* 나누기: 충성은 오르고 힘은 줄어든다 */
  window.fiefSplit = function (id, parts) {
    fiefInit();
    var f = G.fief.mine.filter(function (x) { return x.id === id; })[0];
    if (!f) return { ok: false, msg: '내 영지가 아니다' };
    parts = Math.max(2, Math.min(4, parts || 2));
    if (f.land < parts * 2) return { ok: false, msg: '나눌 땅이 모자란다' };
    var per = Math.floor(f.land / parts), rankIdx = Math.max(0, RANKS.indexOf(f.rank) - 1);
    var out = [];
    for (var i = 0; i < parts; i++) {
      var p = fiefMake(f.name + ' ' + (i + 1) + '갈래', RANKS[rankIdx], per, f.region);
      p.loyalty = clamp(f.loyalty + 12, 0, 100);
      p.troops = Math.round(f.troops / parts);
      out.push(p);
    }
    f.land = 0; f.power = 0; f.split = 1;
    G.fief.mine = G.fief.mine.filter(function (x) { return x.id !== id; });
    return { ok: true, parts: out, msg: f.name + '을(를) ' + parts + '으로 나눴다 · 작위가 내려가고 힘은 줄었지만 충성이 올랐다', powerDown: 1, loyaltyUp: 12 };
  };
  /* 합치기: 혼인·매수·전쟁 */
  window.fiefMerge = function (aId, bId, way) {
    fiefInit();
    var a = G.fief.mine.filter(function (x) { return x.id === aId; })[0];
    var b = G.fief.mine.filter(function (x) { return x.id === bId; })[0];
    if (!a || !b) return { ok: false, msg: '두 영지가 모두 내 것이어야 한다' };
    if (aId === bId) return { ok: false, msg: '같은 영지다' };
    var ok = way === '혼인' ? chance(.75) : way === '매수' ? (G.gold >= 150) : chance(.55);
    if (!ok) return { ok: false, msg: way + '으로 합치지 못했다' };
    if (way === '매수') gold(-150);
    a.land += b.land; a.troops += b.troops; a.loyalty = Math.round((a.loyalty + b.loyalty) / 2) - 6;
    var ri = RANKS.indexOf(a.rank);
    if (ri < RANKS.length - 1 && a.land > 20 + ri * 8) a.rank = RANKS[ri + 1];
    a.income = fiefIncome(a); a.power = fiefPower(a);
    G.fief.mine = G.fief.mine.filter(function (x) { return x.id !== bId; });
    return { ok: true, msg: way + '으로 두 영지를 합쳤다 · ' + a.rank + '이(가) 되었다', merged: a };
  };
  /* 겸직: 여러 작위 */
  window.fiefAddTitle = function (title) {
    fiefInit();
    if (G.fief.titles.indexOf(title) >= 0) return { ok: false, msg: '이미 가진 작위다' };
    G.fief.titles.push(title);
    var income = 12 + G.fief.titles.length * 6;
    return { ok: true, msg: title + ' 작위를 더 받았다 · 수입이 늘고 황실의 눈이 따라온다', courtWatch: G.fief.titles.length * 3, income: income };
  };
  /* 상속: 왕국 규칙에 따라 */
  window.fiefInherit = function (houseId, rule) {
    fiefInit();
    var h = NOBLES.filter(function (n) { return n.id === houseId; })[0];
    if (!h) return { ok: false, msg: '가문을 찾지 못했다' };
    var r = rule || pick(Object.keys(INHERIT));
    G.fief.inherit[houseId] = r;
    var out = r + ' · ' + INHERIT[r];
    if (r === '균등') { G.fief.disputes++; h.land = Math.max(1, Math.round(h.land * .7)); out += ' · 영지가 쪼개져 가문끼리 다툰다'; }
    if (r === '장자') { G.fief.disputes++; out += ' · 동생들이 몫을 달라 다툰다'; }
    if (r === '여성') { h.land = Math.round(h.land * .95); out += ' · 사위가 실권을 노린다'; }
    if (r === '무후계') { h.land = 0; h.rank = '몰락'; out += ' · 영지가 왕실로 돌아갔다'; }
    return { ok: true, msg: out, rule: r };
  };
  /* 사냥 */
  window.nobleHunt = function (houseId) {
    var h = NOBLES.filter(function (n) { return n.id === houseId; })[0];
    if (!h) return { ok: false, msg: '가문을 찾지 못했다' };
    advance(3);
    var prey = pick(['사슴', '멧돼지', '곰', '여우', '꿩']);
    var roll = rnd(10), out = '';
    if (roll > 2) { out = h.name + '의 사냥에서 ' + prey + '를 잡았다'; h.mood = clamp(h.mood + 4, 0, 100); G.rep['왕도'] = clamp((G.rep['왕도'] || 0) + 1, -100, 100); }
    else { out = h.name + '의 사냥은 허탕이었다 · 기분이 상했다'; h.mood = clamp(h.mood - 5, 0, 100); }
    if (chance(.25)) { out += ' · 밀렵꾼을 잡아 벌을 내렸다'; }
    if (chance(.2)) { out += ' · 농노가 놓은 덫에 사냥개가 다쳤다'; h.mood = clamp(h.mood - 6, 0, 100); }
    return { ok: true, msg: out, prey: prey };
  };
  /* 감옥 */
  var INMATES = [
    { name: '돌쇠', crime: '곡식 절도', real: '굶는 동생을 먹이려 했다', term: 20, health: 50, family: '동생 하나', temper: '말이 없다' },
    { name: '말녀', crime: '영주에게 항의', real: '세금이 너무 무거웠다', term: 40, health: 45, family: '아들 둘', temper: '고집이 세다' },
    { name: '장이', crime: '밀수', real: '세관장이 시켜 놓고 배신했다', term: 60, health: 65, family: '없다', temper: '입이 가볍다' },
    { name: '용식', crime: '살인', real: '정말로 죽였다', term: 200, health: 70, family: '어머니', temper: '조용하다' },
    { name: '복동', crime: '빚', real: '빚을 갚지 못했다', term: 30, health: 40, family: '아내와 딸', temper: '잘 웃는다' },
    { name: '순이', crime: '남의 빵을 훔침', real: '아이가 굶고 있었다', term: 10, health: 35, family: '아이 하나', temper: '겁이 많다' },
    { name: '두만', crime: '영주를 욕함', real: '술김에 한 말이었다', term: 15, health: 55, family: '늙은 어머니', temper: '말이 많다' },
    { name: '바우', crime: '탈옥 시도', real: '누명을 썼다', term: 80, health: 60, family: '형제 셋', temper: '눈이 날카롭다' },
    { name: '금산', crime: '광산 노동 중 다툼', real: '먼저 맞았다', term: 25, health: 30, family: '아내', temper: '지쳐 있다' },
    { name: '테오', crime: '다른 신을 믿음', real: '믿음이 달랐을 뿐이다', term: 50, health: 50, family: '없다', temper: '조용히 기도한다' },
    { name: '막동', crime: '가축을 몰고 감', real: '주인이 풀어 놓았다', term: 35, health: 55, family: '부모', temper: '얼빠지다' },
    { name: '시우', crime: '문서 위조', real: '서기관의 사주를 받았다', term: 45, health: 60, family: '동생', temper: '말을 고른다' }
  ];
  window.prisonInit = function () {
    if (!G.prison) G.prison = {};
    var P = G.prison;
    if (!P.inmates) P.inmates = {};
    if (!P.labor) P.labor = { mine: 0, stone: 0, road: 0, swamp: 0, oar: 0 };
    if (P.abuse === undefined) P.abuse = 0;
    if (P.riot === undefined) P.riot = 0;
    if (!P.log) P.log = [];
    INMATES.forEach(function (x, i) { if (!P.inmates['i' + i]) P.inmates['i' + i] = { id: 'i' + i, name: x.name, crime: x.crime, real: x.real, term: x.term, left: x.term, health: x.health, family: x.family, temper: x.temper, knownReal: 0, helped: 0 }; });
    return P;
  };
  window.prisonLaborDay = function () {
    var P = prisonInit(), lines = [];
    var works = ['mine', 'stone', 'road', 'swamp', 'oar'];
    var earn = 0, hurt = 0;
    Object.keys(P.inmates).forEach(function (id) {
      var m = P.inmates[id];
      if (m.left <= 0 || m.freed) return;
      var w = pick(works);
      P.labor[w]++;
      m.left--;
      m.health = Math.max(0, m.health - (2 + rnd(4)));
      if (m.health <= 0) { m.died = G.day; lines.push(m.name + '이(가) 노동 중에 죽었다'); }
      earn += 4;
      if (m.health < 25) hurt++;
    });
    P.abuse = clamp(P.abuse + hurt, 0, 100);
    G.gold += Math.round(earn * .1);
    if (P.abuse > 60 && chance(.08)) {
      P.riot = 1;
      lines.push('감옥에서 폭동이 났다 · 광산과 공사가 멈췄다');
      G.rep['마을'] = clamp((G.rep['마을'] || 0) - 8, -100, 100);
    }
    P.log = P.log.concat(lines); if (P.log.length > 20) P.log = P.log.slice(-20);
    return lines;
  };
  window.prisonTalk = function (id) {
    var P = prisonInit(), m = P.inmates[id];
    if (!m) return { ok: false, msg: '그런 재소자가 없다' };
    advance(1);
    m.told = (m.told || 0) + 1;
    var text = m.name + ': “' + (m.temper === '말이 없다' ? '…' : m.temper === '고집이 세다' ? '나는 틀리지 않았소.' : m.temper === '잘 웃는다' ? '웃을 일이 없는데, 와 줘서 고맙소.' : '여긴 오래 있으면 병이 나오.') + '”';
    if (m.told >= 2 || chance(.4)) { m.knownReal = 1; text += ' · 사실은 ' + m.real + '.'; }
    if (m.health < 35) text += ' 얼굴이 창백하다.';
    return { ok: true, msg: text, real: m.knownReal ? m.real : null };
  };
  window.prisonHelp = function (id, how) {
    var P = prisonInit(), m = P.inmates[id];
    if (!m) return { ok: false, msg: '없는 사람' };
    if (how === '밥') { if (G.gold < 5) return { ok: false, msg: '돈이 모자란다' }; gold(-5); m.health = Math.min(100, m.health + 15); m.helped++; return { ok: true, msg: m.name + '에게 밥을 넣어 주었다' }; }
    if (how === '약') { if (G.gold < 20) return { ok: false, msg: '돈이 모자란다' }; gold(-20); m.health = Math.min(100, m.health + 30); m.helped++; return { ok: true, msg: m.name + '에게 약을 넣어 주었다' }; }
    if (how === '몸값') { var price = 40 + m.term; if (G.gold < price) return { ok: false, msg: '몸값 ' + price + '금화가 모자란다' }; gold(-price); m.freed = G.day; m.helped++; return { ok: true, msg: m.name + '의 몸값을 치르고 풀어 주었다' }; }
    if (how === '탈옥') { if (chance(.5)) { m.freed = G.day; m.helped++; return { ok: true, msg: m.name + '을(를) 빼냈다 · 영주가 화를 낼 것이다' }; } return { ok: false, msg: '탈옥이 실패했다 · 간수가 경계를 세웠다' }; }
    if (how === '고발') { if (m.knownReal) { G.rep['왕도'] = clamp((G.rep['왕도'] || 0) + 3, -100, 100); return { ok: true, msg: m.name + '의 죄명을 영주에게 알렸다 · 조사가 시작됐다' }; } return { ok: false, msg: '아직 죄명을 알지 못한다' }; }
    return { ok: false, msg: '그런 방법이 없다' };
  };
  /* 내가 갇히는 경우 */
  window.imprisonSelf = function (crime, days) {
    if (!G.selfPrison) G.selfPrison = null;
    G.selfPrison = { crime: crime || '누명', days: days || 12, left: days || 12, labor: 0, escapeTry: 0 };
    G.place = 'domain';
    return { ok: true, msg: '감옥에 갇혔다 · 죄명 ' + (crime || '누명') + ' · ' + (days || 12) + '일' };
  };
  window.selfPrisonAct = function (how) {
    var P = G.selfPrison;
    if (!P) return { ok: false, msg: '갇혀 있지 않다' };
    if (how === '노동') { P.left--; P.labor++; G.fatigue = clamp(G.fatigue + 15, 0, 100); return { ok: true, msg: '곡경을 캤다 · 하루가 지나갔다' }; }
    if (how === '몸값') { var price = 80 + P.left * 5; if (G.gold < price) return { ok: false, msg: '몸값 ' + price + '금화가 모자란다' }; gold(-price); G.selfPrison = null; return { ok: true, msg: '몸값을 치르고 나왔다' }; }
    if (how === '탈옥') { P.escapeTry++; if (chance(clamp(.45 - P.escapeTry * .1, .15, .5))) { G.selfPrison = null; G.flags.wanted = 1; return { ok: true, msg: '탈옥에 성공했다 · 현상금이 붙었다' }; } P.left += 5; return { ok: false, msg: '탈옥에 실패했다 · 형이 늘었다' }; }
    if (how === '사면') { if (chance(.3)) { G.selfPrison = null; return { ok: true, msg: '사면을 받았다' }; } return { ok: false, msg: '사면이 받아들여지지 않았다' }; }
    return { ok: false, msg: '그런 길이 없다' };
  };
  /* 농노 */
  var SERF_CLASSES = [
    { id: 'free', name: '자유민', due: .1, corvee: 4, marry: '자유', desc: '땅을 가질 수 있고 떠날 수 있다. 세금은 무겁다.' },
    { id: 'tenant', name: '소작농', due: .33, corvee: 12, marry: '영주 허락', desc: '남의 땅을 빌려 소출의 삼분의 일을 바친다.' },
    { id: 'farmhand', name: '머슴', due: 0, corvee: 0, marry: '주인 허락', desc: '품삯과 밥을 받고 산다. 땅이 없다.' },
    { id: 'serf', name: '농비', due: .5, corvee: 20, marry: '영주 허락', desc: '땅에 묶여 산다. 소출의 절반과 부역을 바친다.' }
  ];
  window.SERF_CLASSES = SERF_CLASSES;
  var SERF_STORIES = [
    '아들이 영주 집에서 일하다 다쳤다. 약값이 없다.',
    '딸이 시집을 가려면 영주 허락이 필요하다. 허락 값이 곡식 세 가마다.',
    '소가 죽어 밭을 갈 수 없다. 이웃에게 빌리면 빚이 진다.',
    '세금이 올라 겨울 양식이 모자란다.',
    '남편이 부역에서 돌아오지 않았다.',
    '아이 셋이 굶고 있다. 마을 우물가에서 하루를 버틴다.',
    '영주의 사냥터에서 나무를 베다 들켰다.',
    '빚 때문에 땅을 빼앗겼다. 다시 소작농이 되었다.',
    '전쟁이 나면 징집된다. 도망가면 가족이 잡힌다.',
    '영주가 혼인 허락 값을 올렸다. 마을 전체가 분노한다.',
    '흉년에 곡식을 바치고 나니 남은 것이 없다.',
    '자유민이 되려면 값을 치러야 한다. 그 값은 평생 모아도 없다.'
  ];
  window.serfInit = function () {
    if (!G.serf) G.serf = { anger: {}, freed: 0, helped: 0, revolt: 0 };
    if (!G.serf.anger) G.serf.anger = {};
    return G.serf;
  };
  window.serfDue = function (harvest, cls) {
    var c = byId(SERF_CLASSES, cls || 'tenant');
    return { grain: Math.round(harvest * c.due), corvee: c.corvee, marry: c.marry };
  };
  window.serfDay = function () {
    var S = serfInit(), lines = [];
    Object.keys(S.anger).forEach(function (r) {
      var a = S.anger[r];
      if (G.season === '겨울') a += 1;
      if (G.weather === '비' && chance(.3)) a += 1;
      S.anger[r] = clamp(a, 0, 100);
      if (S.anger[r] > 70 && chance(.1)) { S.revolt++; lines.push(r + '에서 농노들이 들었다'); G.rep['마을'] = clamp((G.rep['마을'] || 0) - 5, -100, 100); }
    });
    return lines;
  };
  window.serfHelp = function (how, region) {
    var S = serfInit(); region = region || G.place;
    S.anger[region] = S.anger[region] || 20;
    if (how === '대납') { if (G.gold < 40) return { ok: false, msg: '40금화가 모자란다' }; gold(-40); S.anger[region] = Math.max(0, S.anger[region] - 15); S.helped++; return { ok: true, msg: '소출을 대신 내주었다 · 마을이 안도했다' }; }
    if (how === '부역') { advance(4); G.fatigue = clamp(G.fatigue + 20, 0, 100); S.anger[region] = Math.max(0, S.anger[region] - 10); S.helped++; return { ok: true, msg: '부역을 대신했다 · 몸이 무겁다' }; }
    if (how === '탄원') { if (chance(.6)) { S.anger[region] = Math.max(0, S.anger[region] - 18); return { ok: true, msg: '영주에게 탄원서를 냈다 · 세금이 조금 줄었다' }; } return { ok: false, msg: '탄원이 받아들여지지 않았다' }; }
    if (how === '매입') { if (G.gold < 120) return { ok: false, msg: '120금화가 모자란다' }; gold(-120); S.freed++; return { ok: true, msg: '한 사람을 자유민으로 샀다' }; }
    if (how === '새땅') { if (!G.fief || !G.fief.mine.length) return { ok: false, msg: '내 땅이 있어야 한다' }; S.anger[region] = Math.max(0, S.anger[region] - 25); S.helped++; return { ok: true, msg: '내 땅에 새 농가를 열어 주었다' }; }
    if (how === '가담') { S.revolt++; G.flags.rebel = 1; return { ok: true, msg: '농노들과 함께 들었다 · 현상금이 붙을 것이다' }; }
    if (how === '말리기') { if (chance(.55)) return { ok: true, msg: '사람들을 말려 들지 않게 했다' }; return { ok: false, msg: '말이 먹히지 않았다' }; }
    return { ok: false, msg: '그런 길이 없다' };
  };
  /* 창관: 성인 사회의 어두운 면을 사람과 경제로 다룬다 */
  var BROTHELS = [
    { id: 'b1', name: '붉은 등잔 집', region: 'port', tier: '값싼 곳', price: 6, owner: '등잔 주인 마담 로사', law: '허용', desc: '부두 가까이. 선원과 짐꾼이 드나든다.' },
    { id: 'b2', name: '은빛 방', region: 'capital', tier: '높은 곳', price: 30, owner: '은빛 방 주인 백작의 조카', law: '허용', desc: '비단과 향이 있는 곳. 귀족과 장교가 온다.' },
    { id: 'b3', name: '군영 뒤의 집', region: 'domain', tier: '군영', price: 8, owner: '군수품 상인 출신 주인', law: '제한', desc: '병사들이 쉬는 곳. 전쟁이 나면 사람이 늘어난다.' },
    { id: 'b4', name: '숨은 문', region: 'village', tier: '숨은 곳', price: 5, owner: '이름을 감춘 주인', law: '금지', desc: '금지된 나라의 마을. 단속이 잦다.' }
  ];
  var WORKERS = [
    { name: '연화', age: 24, story: '빚 때문에 들어왔다. 어머니 약값을 벌고 싶다.', debt: 90, dream: '작은 가게를 여는 것', family: '어머니' },
    { name: '미르', age: 21, story: '남편이 전쟁에서 돌아오지 않아 혼자 버틴다.', debt: 40, dream: '남편의 무덤을 찾는 것', family: '없다' },
    { name: '소담', age: 27, story: '읽고 쓰는 법을 안다. 남의 편지를 대신 써 준다.', debt: 0, dream: '아이를 학교에 보내는 것', family: '아이 하나' },
    { name: '가은', age: 19, story: '마을에서 쫓겨났다. 남의 누명을 썼다.', debt: 20, dream: '이름을 되찾는 것', family: '오빠' },
    { name: '하람', age: 25, story: '군영에서 일하다 다친 병사를 돌본다.', debt: 60, dream: '치유사가 되는 것', family: '없다' },
    { name: '단비', age: 22, story: '빚쟁이가 가족을 협박해 들어왔다.', debt: 120, dream: '가족과 도망치는 것', family: '부모와 동생' },
    { name: '어진', age: 30, story: '주인에게서 도망쳤다가 잡혔다.', debt: 150, dream: '자유인이 되는 것', family: '없다' },
    { name: '보라', age: 23, story: '노래를 잘한다. 손님의 이야기를 기억한다.', debt: 30, dream: '음유시인이 되는 것', family: '할머니' }
  ];
  window.BROTHELS = BROTHELS;
  window.brothelInit = function () {
    if (!G.brothel) G.brothel = { people: {}, visited: 0, spent: 0, helped: 0 };
    var B = G.brothel;
    if (!B.people) B.people = {};
    WORKERS.forEach(function (w, i) { if (!B.people['bw' + i]) B.people['bw' + i] = { id: 'bw' + i, name: w.name, age: w.age, story: w.story, debt: w.debt, dream: w.dream, family: w.family, helped: 0, left: 0, met: 0 }; });
    return B;
  };
  window.brothelVisit = function (id) {
    var b = byId(BROTHELS, id), B = brothelInit();
    if (!b) return { ok: false, msg: '없는 곳' };
    var price = b.price;
    if (G.gold < price) return { ok: false, msg: '값 ' + price + '금화가 모자란다' };
    gold(-price); B.visited++; B.spent += price;
    // 주인·하인·술·옷 값으로 나간다
    var share = Math.round(price * .5);
    if (!B.ownerGold) B.ownerGold = 100;
    B.ownerGold += share;
    var w = pick(Object.keys(B.people).map(function (k) { return B.people[k]; }).filter(function (x) { return !x.left; }));
    if (!w) return { ok: true, msg: '자리에 아무도 없다 · 주인만 값을 챙겼다' };
    w.met++;
    var line = w.name + ': “' + (w.debt > 0 ? '오늘은 빚 생각이 나네요.' : '조용히 앉아 계세요.') + '”';
    if (w.met >= 2) line += ' · 사실은 ' + w.story;
    return { ok: true, msg: line, worker: w, price: price };
  };
  window.brothelHelp = function (wid, how) {
    var B = brothelInit(), w = B.people[wid];
    if (!w) return { ok: false, msg: '없는 사람' };
    if (how === '빚') { var need = w.debt; if (need <= 0) return { ok: false, msg: '빚이 없다' }; if (G.gold < need) return { ok: false, msg: '빚 ' + need + '금화가 모자란다' }; gold(-need); w.debt = 0; w.left = G.day; w.helped++; B.helped++; return { ok: true, msg: w.name + '의 빚을 갚아 주었다 · 그가 이곳을 떠난다' }; }
    if (how === '보내기') { if (G.gold < 50) return { ok: false, msg: '50금화가 모자란다' }; gold(-50); w.left = G.day; w.helped++; B.helped++; return { ok: true, msg: w.name + '을(를) 고향으로 보냈다' }; }
    if (how === '도망') { if (chance(.55)) { w.left = G.day; w.helped++; B.helped++; G.flags.wanted = 1; return { ok: true, msg: w.name + '을(를) 도망치게 도왔다 · 주인이 나를 찾는다' }; } return { ok: false, msg: '도망이 실패했다' }; }
    if (how === '약') { if (G.gold < 15) return { ok: false, msg: '15금화가 모자란다' }; gold(-15); w.helped++; return { ok: true, msg: w.name + '에게 약을 주었다' }; }
    return { ok: false, msg: '그런 길이 없다' };
  };
  window.brothelDay = function () {
    var B = brothelInit(), lines = [];
    Object.keys(B.people).forEach(function (k) {
      var w = B.people[k];
      if (w.left) return;
      if (w.debt > 0) w.debt = Math.round(w.debt * 1.005);
    });
    return lines;
  };
  window.societyFacts = function () {
    prisonInit(); serfInit(); brothelInit();
    return {
      ranks: RANKS.length, inherit: Object.keys(INHERIT).length, inmates: Object.keys(G.prison.inmates).length,
      serfClasses: SERF_CLASSES.length, brothels: BROTHELS.length, workers: Object.keys(G.brothel.people).length,
      myFiefs: (G.fief ? G.fief.mine.length : 0), abuse: G.prison.abuse
    };
  };
  ACT.fiefSplitA = function (id, n) { var r = fiefSplit(id, n); toast(r.msg); render(); };
  ACT.fiefMergeA = function (a, b, w) { var r = fiefMerge(a, b, w); toast(r.msg); render(); };
  ACT.prisonTalkA = function (id) { var r = prisonTalk(id); toast(r.msg); render(); };
  ACT.prisonHelpA = function (id, how) { var r = prisonHelp(id, how); toast(r.msg); render(); };
  ACT.serfHelpA = function (how) { var r = serfHelp(how); toast(r.msg); render(); };
  ACT.brothelVisitA = function (id) { var r = brothelVisit(id); toast(r.msg); render(); };
  ACT.brothelHelpA = function (w, how) { var r = brothelHelp(w, how); toast(r.msg); render(); };
})();
