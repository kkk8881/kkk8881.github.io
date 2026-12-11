/* ── 법 없는 나라 · 검은 문 ─────────────────────────────────
   정식 왕국의 법이 닿지 않는 곳. 겉은 나라처럼 이름과 수장이 있으나
   다스리는 것은 법이 아니라 힘·돈·은밀한 합의다. 범법자와 수배자,
   쫓겨난 자들이 신분을 감추고 들어와 산다. */
(function () {
  var KINGDOM = {
    id: 'geomun', name: '검은 문', form: '무법지대', capital: '검은 문',
    dynasty: '큰손들의 합의', religion: '없음', law: '법 없음 · 불문율', coin: '장물 표',
    army: '용병 2천 · 배 40척', magic: '막지 않는다', inherit: '힘과 돈', tax: 0, tariff: 0,
    desc: '산맥과 사막 사이, 정식 왕국의 법이 끊긴 곳. 이름과 수장은 있으나 법은 없다.'
  };
  if (window.KINGDOMS && !KINGDOMS.some(function (k) { return k.id === KINGDOM.id; })) KINGDOMS.push(KINGDOM);

  var ENTRY = [
    { id: 'fee', n: '입장료를 낸다', cost: 100, chance: 1, desc: '문지기에게 돈을 건넨다. 가장 빠르지만 손님 대접만 받는다.' },
    { id: 'vouch', n: '추천인을 대다', cost: 0, chance: 1, need: 'vouch', desc: '이곳에서 풀어 준 사람의 이름을 댄다.' },
    { id: 'pass', n: '통행증을 내밀다', cost: 0, chance: 1, need: 'pass', desc: '위조한 통행증을 쓴다. 들키면 곧바로 쫓긴다.' },
    { id: 'guide', n: '지하 안내인을 쓴다', cost: 50, chance: .65, desc: '골목 안내인을 따라 성벽 밑 굴로 들어간다.' },
    { id: 'intro', n: '소개를 받다', cost: 0, chance: 1, need: 'rep', desc: '바깥에서 쌓은 이름을 믿고 소개장을 쓴다.' },
    { id: 'sneak', n: '몰래 넘어온다', cost: 0, chance: .35, desc: '검문을 피해 밤에 넘는다. 들키면 몸뿐 아니라 짐도 잃는다.' }
  ];
  var HOUSES = [
    { id: 'shack', n: '판잣집', cost: { wood: 8 }, risk: 3, desc: '널빤지와 천으로 세운다. 불에 약하다.' },
    { id: 'hole', n: '지하 굴', cost: { stone: 5 }, risk: 2, desc: '성벽 밑을 파고 들어간다. 물이 차면 무너진다.' },
    { id: 'ruin', n: '폐건물 개조', cost: { wood: 4, stone: 4 }, risk: 2, desc: '버려진 집을 고쳐 쓴다. 주인이 나타나면 쫓긴다.' },
    { id: 'water', n: '수상 가옥', cost: { wood: 10 }, risk: 4, desc: '물 위에 띄운 집. 불이 나면 전부 탄다.' },
    { id: 'outer', n: '성벽 밖 무허가 촌', cost: { wood: 6, stone: 2 }, risk: 3, desc: '성벽 밖에 붙여 산다. 철거가 잦다.' }
  ];
  var RULES = [
    { id: 'kill', n: '사람을 죽였다', text: '사람을 죽이면 은거지가 드러난다. 문은 좁고 소문은 빠르다.' },
    { id: 'sell', n: '관청에 팔았다', text: '바깥 관청에 이곳을 팔면 모든 문이 닫힌다. 쫓기는 것은 당연하다.' },
    { id: 'guest', n: '손님을 건드렸다', text: '손님을 건드리면 모든 이의 적이 된다. 손님이 오가야 장이 서기 때문이다.' },
    { id: 'debt', n: '빚을 떼먹었다', text: '빚은 몸으로 갚는다. 다만 빚을 받는 자도 규칙을 어기면 같은 처지가 된다.' }
  ];
  var JOBS = ['장물아비', '위조꾼', '정보상', '문신사', '용병', '밀수꾼', '도박장 주인', '해적', '탈옥수 은신처지기', '약초상'];
  var CRUSADE = [
    { id: 'defend', n: '막아 선다', text: '용병과 성벽으로 버틴다. 이기면 영웅이 되고, 지면 거리가 탄다.' },
    { id: 'bribe', n: '돈으로 산다', text: '원정대장에게 돈을 건넨다. 대개는 눈감아 주지만, 들키면 두 배로 청구한다.' },
    { id: 'betray', n: '수장을 넘긴다', text: '수장을 넘겨 원정을 끝낸다. 도시는 살지만 나는 배신자가 된다.' },
    { id: 'handover', n: '쫓기는 자들을 넘긴다', text: '수배자 몇을 넘겨 시간을 번다. 남은 사람들의 눈이 달라진다.' }
  ];
  function J(n, k) { return window.josa ? josa(n, k) : n; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function chance(p) { return Math.random() < p; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function L() {
    if (!G.lawless) G.lawless = {
      entered: 0, days: 0, status: '', entry: '', heat: 0, rep: 0, gold: 0, shelter: null,
      buildings: [], log: [], crusade: null, contacts: 0, killed: 0, betrayed: 0, age: 34,
      home: 0, pardoned: 0, handovers: 0, rulesBroken: 0, shanty: 0, outer: 0
    };
    if (!G.lawless.buildings) G.lawless.buildings = [];
    if (!G.lawless.log) G.lawless.log = [];
    return G.lawless;
  }
  window.lawlessInit = L;
  window.LAWLESS_KINGDOM = KINGDOM;

  window.lawlessEntryOptions = function () {
    var x = L(), out = [];
    ENTRY.forEach(function (e) {
      var can = true, why = '';
      if (e.cost && G.gold < e.cost) { can = false; why = '금화가 모자란다'; }
      if (e.need === 'vouch' && !(x.contacts > 0 || (G.under && G.under.freed > 0))) { can = false; why = '이곳에서 풀어 준 사람이 없다'; }
      if (e.need === 'pass' && !(G.under && G.under.bag && G.under.bag.pass > 0)) { can = false; why = '통행증이 없다 (어두운 거리에서 위조할 수 있다)'; }
      if (e.need === 'rep' && (x.rep + (window.renownOf ? renownOf('변경') : 0)) < 10) { can = false; why = '이름이 알려지지 않았다'; }
      out.push({ e: e, can: can, why: why });
    });
    return out;
  };
  window.lawlessEnter = function (method) {
    var x = L();
    var opt = null; window.lawlessEntryOptions().forEach(function (o) { if (o.e.id === method) opt = o; });
    if (!opt) return { ok: false, msg: '그런 길은 없다' };
    if (!opt.can) return { ok: false, msg: opt.why };
    var e = opt.e;
    if (e.cost) gold(-e.cost);
    if (e.id === 'pass' && G.under && G.under.bag) G.under.bag.pass = Math.max(0, (G.under.bag.pass || 0) - 1);
    var success = Math.random() < e.chance;
    if (!success) {
      var lost = 10 + rnd(30);
      gold(-Math.min(G.gold, lost));
      x.heat = clamp(x.heat + 2, 0, 10);
      x.log.push({ day: G.day, text: '몰래 넘다가 들켜 짐을 잃었다' });
      return { ok: false, msg: '들켰다 · ' + lost + '금화를 잃고 쫓겨났다', entry: e.id };
    }
    x.entered = 1; x.days = 0; x.entry = e.id; x.status = '손님';
    x.heat = 0;
    if (e.id === 'pass') { x.flagged = 1; x.log.push({ day: G.day, text: '위조 통행증으로 들어왔다 · 언젠가 들킬 수 있다' }); }
    if (e.id === 'intro' || e.id === 'vouch') x.rep += 5;
    x.log.push({ day: G.day, text: '검은 문에 들어왔다 · ' + e.n });
    if (window.doDeed) doDeed('법 없는 나라 검은 문에 들어왔다', 1);
    return { ok: true, msg: '검은 문에 들어왔다 · ' + (e.id === 'fee' ? '손님 대접을 받는다' : '이름을 조금 인정받았다'), status: x.status, entry: e.id };
  };
  window.lawlessStatusName = function () { var x = L(); return x.status || '아직 바깥 사람'; };

  /* ── 살림 ─────────────────────────────────── */
  window.lawlessWork = function (kind) {
    var x = L(); if (!x.entered) return { ok: false, msg: '먼저 들어와야 한다' };
    var earn = { fence: 12, guard: 9, smuggle: 16, gamble: 0, heal: -5 }[kind] || 6;
    if (kind === 'smuggle') { if (chance(.35)) { x.heat = clamp(x.heat + 1, 0, 10); earn = Math.round(earn * .3); x.log.push({ day: G.day, text: '밀수 길이 막혀 손해를 봤다' }); } }
    gold(earn); x.gold += earn;
    x.days = x.days;
    return { ok: true, msg: '일해서 ' + earn + '금화를 벌었다' };
  };
  window.lawlessRest = function () {
    var x = L(); if (!x.entered) return { ok: false, msg: '먼저 들어와야 한다' };
    advance(8);
    x.heat = Math.max(0, x.heat - 1);
    return { ok: true, msg: '골목 여관에서 눈을 붙였다 · 열기 ' + x.heat };
  };
  window.lawlessBuild = function (type) {
    var x = L(); if (!x.entered) return { ok: false, msg: '먼저 들어와야 한다' };
    var h = null; HOUSES.forEach(function (b) { if (b.id === type) h = b; });
    if (!h) return { ok: false, msg: '그런 집은 없다' };
    for (var k in h.cost) {
      if (k === 'gold') { if (G.gold < h.cost[k]) return { ok: false, msg: '금화가 모자란다' }; gold(-h.cost[k]); }
      else if ((G.bag[k] || 0) < h.cost[k]) { if (G.gold < h.cost[k] * 3) return { ok: false, msg: (k === 'wood' ? '나무' : '돌') + '이(가) 모자란다' }; gold(-h.cost[k] * 3); }
      else G.bag[k] -= h.cost[k];
    }
    var b = { id: 'b' + (x.buildings.length + 1), type: type, n: h.n, day: G.day, tolerated: 0, risk: h.risk, gone: 0 };
    x.buildings.push(b); x.shelter = b.id;
    x.log.push({ day: G.day, text: J(h.n,'을') + ' 세웠다 · 세금도 소유권도 없다' });
    return { ok: true, msg: J(h.n,'을') + ' 세웠다 · 세금도 소유권도 없다 · 불과 철거가 걱정된다', b: b };
  };
  window.lawlessDay = function () {
    var x = L(); if (!x.entered) return [];
    x.days++;
    var lines = [];
    // 신분: 손님 → 거주자 → 묵인된 자리
    if (x.status === '손님' && x.days >= 5 && x.buildings.filter(function (b) { return !b.gone; }).length) { x.status = '거주자'; lines.push('닷새를 살아 거주자가 되었다'); }
    if (x.status === '거주자' && x.days >= 20) { x.status = '묵인된 자리'; lines.push('오래 살아 이제 아무도 쫓지 않는다 · 묵인된 자리'); }
    if (x.heat >= 6) { x.status = '수배자'; lines.push('열기가 높아 수배자가 되었다'); }
    if (x.heat < 4 && x.status === '수배자' && chance(.3)) { x.status = '거주자'; lines.push('수배가 풀려 거주자로 돌아왔다'); }
    // 집: 불·붕괴·철거·묵인
    x.buildings.forEach(function (b) {
      if (b.gone) return;
      if (x.days - b.day > 20 && !b.tolerated) { b.tolerated = 1; lines.push(J(b.n,'이') + ' 묵인된 자리로 굳어졌다'); }
      var r = Math.random();
      if (r < .012 && b.risk >= 3) { b.gone = 1; x.heat = clamp(x.heat + 1, 0, 10); lines.push(b.n + '에 불이 나 모두 탔다'); }
      else if (r < .022) { b.gone = 1; lines.push(J(b.n,'이') + ' 무너졌다'); }
      else if (r < .03 && !b.tolerated) { b.gone = 1; lines.push(J(b.n,'이') + ' 강제 철거되었다'); }
    });
    // 일상: 밥값·다툼·치료·나이
    var cost = 3 + rnd(4);
    if (G.gold >= cost) { gold(-cost); x.gold -= cost; }
    else { G.hp = Math.max(1, G.hp - 3); lines.push('밥값을 못 내 굶었다'); }
    if (chance(.12)) { G.hp = Math.max(1, G.hp - 2); lines.push('골목에서 다투다 다쳤다 · 치료받고 돌아왔다'); advance(2); }
    if (x.days % 30 === 0) { x.age++; if (x.age > 60 && chance(.3)) { lines.push('늙고 힘이 빠져 거리에서 밀려났다'); x.heat = clamp(x.heat + 2, 0, 10); } }
    // 성벽 밖 무허가 촌이 생겼다 사라진다
    if (chance(.15)) { x.outer++; lines.push('성벽 밖에 무허가 촌이 하나 생겼다'); }
    if (chance(.1) && x.outer > 0) { x.outer--; lines.push('성벽 밖 무허가 촌이 철거되었다'); }
    // 토벌 원정
    if (x.days === 12 || (x.days > 15 && chance(.1))) x.crusade = x.crusade || { day: G.day, told: 1, done: 0 };
    if (x.flagged && chance(.15)) { x.flagged = 0; x.heat = clamp(x.heat + 3, 0, 10); lines.push('위조 통행증이 들켰다 · 쫓기기 시작했다'); }
    x.log = x.log.concat(lines.map(function (l) { return { day: G.day, text: l }; })).slice(-40);
    return lines;
  };
  window.lawlessFacts = function () {
    var x = L();
    return { entered: x.entered, days: x.days, status: x.status, heat: x.heat, rep: x.rep, buildings: x.buildings.filter(function (b) { return !b.gone; }).length, crusade: !!x.crusade };
  };

  /* ── 불문율 ───────────────────────────────── */
  window.lawlessRule = function (rule) {
    var x = L(); if (!x.entered) return { ok: false, msg: '먼저 들어와야 한다' };
    var r = null; RULES.forEach(function (q) { if (q.id === rule) r = q; });
    if (!r) return { ok: false, msg: '그런 규칙은 없다' };
    x.rulesBroken++;
    if (rule === 'kill') {
      x.killed++; x.heat = clamp(x.heat + 3, 0, 10); x.rep -= 10;
      x.status = '수배자';
      if (chance(.5)) { x.shelter = null; var b = x.buildings.filter(function (b) { return !b.gone; }); if (b.length) { b[b.length - 1].gone = 1; } return { ok: false, msg: '사람을 죽였다 · 은거지가 드러나 집이 탔다 · 수배자가 되었다' }; }
      return { ok: false, msg: '사람을 죽였다 · 은거지가 드러났다 · 수배자가 되었다' };
    }
    if (rule === 'sell') {
      x.betrayed++; x.rep -= 40; x.heat = 10; x.status = '수배자';
      return { ok: false, msg: '관청에 팔았다 · 모든 문이 닫히고 쫓긴다' };
    }
    if (rule === 'guest') {
      x.heat = clamp(x.heat + 2, 0, 10); x.rep -= 25;
      G.hp = Math.max(1, G.hp - 8);
      return { ok: false, msg: '손님을 건드렸다 · 골목에서 습격을 받았다 · 모든 이의 적이 되었다' };
    }
    x.heat = clamp(x.heat + 1, 0, 10); x.rep -= 10;
    return { ok: false, msg: '빚을 떼먹었다 · 빚을 받는 자들이 따라붙는다' };
  };
  window.lawlessChangeRule = function () {
    var x = L();
    if (x.rep < 30) return { ok: false, msg: '이름이 모자라 규칙을 바꿀 수 없다 (이름 30 필요)' };
    x.rep -= 15; x.ruleChanged = (x.ruleChanged || 0) + 1;
    x.log.push({ day: G.day, text: '힘과 돈으로 불문율 하나를 바꿨다' });
    return { ok: true, msg: '큰손들을 불러 규칙 하나를 바꿨다 · 다만 원한이 남았다' };
  };

  /* ── 바깥과의 관계 ────────────────────────── */
  window.lawlessDeal = function (kind) {
    var x = L(); if (!x.entered) return { ok: false, msg: '먼저 들어와야 한다' };
    if (kind === 'spy') {
      if (x.rep < 10) return { ok: false, msg: '아직 정보를 팔 만큼 믿음을 얻지 못했다' };
      var pay = 60 + rnd(80); gold(pay); x.rep -= 5; x.heat = clamp(x.heat + 1, 0, 10);
      return { ok: true, msg: '제국의 첩자에게 정보를 팔아 ' + pay + '금화를 받았다' };
    }
    if (kind === 'forbidden') {
      if (G.gold < 50) return { ok: false, msg: '금화가 모자란다' };
      gold(-50); x.rep += 3; x.trade = (x.trade || 0) + 1;
      return { ok: true, msg: '금지된 교역 길을 열었다 · 겉으로는 토벌한다 하고 속으로는 사 간다' };
    }
    if (kind === 'exile') {
      x.rep += 5; x.heat = clamp(x.heat + 1, 0, 10);
      return { ok: true, msg: '제국에서 추방된 자를 받아들였다 · 돈이 되고 입이 늘었다' };
    }
    return { ok: false, msg: '그런 거래는 없다' };
  };
  window.lawlessCrusadeResponse = function (how) {
    var x = L();
    if (!x.crusade) return { ok: false, msg: '아직 토벌 원정이 오지 않았다' };
    var c = x.crusade;
    if (c.done) return { ok: false, msg: '이미 끝났다' };
    c.done = 1; c.how = how;
    var out = '';
    if (how === 'defend') {
      var power = 20 + (G.lawless.defense || 0) + (G.level || 1) * 2 + (x.rep > 20 ? 10 : 0);
      if (power >= 40) { x.rep += 20; x.status = '묵인된 자리'; out = '원정대를 막아 냈다 · 거리가 나를 영웅이라 부른다'; }
      else { x.buildings.forEach(function (b) { if (chance(.5)) b.gone = 1; }); x.heat = clamp(x.heat + 2, 0, 10); out = '막아 섰지만 밀렸다 · 집 절반이 탔다'; }
    } else if (how === 'bribe') {
      if (G.gold < 300) return { ok: false, msg: '금화가 모자란다 · 300 필요' };
      gold(-300); c.done = 1;
      if (chance(.7)) { x.rep += 5; out = '원정대장이 돈을 받고 돌아갔다'; }
      else { x.heat = clamp(x.heat + 3, 0, 10); out = '돈을 받고도 원정대가 다시 왔다 · 두 배로 청구했다'; }
    } else if (how === 'betray') {
      x.betrayed++; x.rep -= 30; x.status = '거주자'; x.shelter = null;
      out = '수장을 넘겨 원정을 끝냈다 · 도시는 살았지만 나는 배신자다';
    } else if (how === 'handover') {
      x.handovers++; x.rep -= 15; x.heat = Math.max(0, x.heat - 2);
      out = '쫓기는 자 몇을 넘겨 시간을 벌었다 · 남은 사람들의 눈이 달라졌다';
    }
    x.crusade = c;
    x.log.push({ day: G.day, text: out });
    return { ok: true, msg: out, how: how };
  };

  /* ── 돌아갈 곳 ────────────────────────────── */
  window.lawlessReturn = function (path) {
    var x = L(); if (!x.entered) return { ok: false, msg: '먼저 들어와야 한다' };
    if (path === 'pardon') {
      if (G.gold < 200) return { ok: false, msg: '금화가 모자란다 · 사면 청원에 200 필요' };
      gold(-200); x.pardoned = 1; x.home = 1;
      return { ok: true, msg: '사면을 받아 고향으로 돌아갈 수 있게 되었다 · 다만 옛 영주가 눈여겨본다' };
    }
    if (path === 'revenge') {
      x.killed++; x.heat = clamp(x.heat + 2, 0, 10);
      return { ok: true, msg: '옛 원수를 찾아갔다 · 셈은 했지만 추적이 시작되었다' };
    }
    if (path === 'family') {
      x.rep += 3; x.home = 2;
      return { ok: true, msg: '가족을 찾아 나섰다 · 만날 수 있을지는 아직 모른다' };
    }
    if (path === 'hunted') {
      x.heat = clamp(x.heat + 3, 0, 10); x.status = '수배자';
      return { ok: true, msg: '추적을 피해 떠났다 · 쫓는 자들이 뒤따른다' };
    }
    return { ok: false, msg: '그런 길은 없다' };
  };

  window.lawlessTreatment = function () {
    var x = L();
    if (!x.entered) return { name: '바깥 사람', price: 1.5, text: '문 앞에서 값을 두 배로 부른다' };
    if (x.status === '수배자') return { name: '수배자', price: 1.8, text: '얼굴을 알아보고 값을 더 부르거나 팔려 한다' };
    if (x.status === '묵인된 자리') return { name: '묵인된 자리', price: .9, text: '오래 산 사람이라 값을 깎아 준다' };
    if (x.status === '거주자') return { name: '거주자', price: 1, text: '보통 값을 부른다' };
    return { name: '손님', price: 1.3, text: '손님 값을 부른다' };
  };
  /* 수장의 수입: 어디서 큰 돈이 오는가 */
  window.lawlessRevenue = function () {
    var x = L(), entry = 40 + x.days * 2, black = 60 + Math.round((G.under && G.under.cities ? Object.keys(G.under.cities).reduce(function(a, k) { return a + (G.under.cities[k].take || 0); }, 0) : 0) * .2), gamble = 50 + (x.days * 3), bribe = 30 + (x.days > 12 ? 60 : 0), food = x.outer * 25 + 20;
    if (x.status === '묵인된 자리') black += 40;
    var all = [
      { id: 'entry', n: '입장료·통행세', v: entry, why: '들어오는 자마다 받는다' },
      { id: 'black', n: '검은 시장·도박장 몫', v: black + gamble, why: '거래마다 한 몫을 떼고 도박장 수입을 나눈다' },
      { id: 'bribe', n: '토벌을 피하려는 뇌물', v: bribe, why: '다른 나라가 겉으로 토벌한다 하고 속으로 돈을 보낸다' },
      { id: 'food', n: '물·식량 통제', v: food, why: '필수품을 쥐고 값을 올린다 · 사람들의 원한을 산다' }
    ];
    var top = all.slice().sort(function (a, b) { return b.v - a.v; })[0];
    return { items: all, total: all.reduce(function (a, b) { return a + b.v; }, 0), top: top };
  };
  window.lawlessFoodControl = function () {
    var x = L(); if (!x.entered) return { ok: false, msg: '먼저 들어와야 한다' };
    x.foodPrice = (x.foodPrice || 1) + .2; x.rep -= 2; x.heat = clamp(x.heat + 1, 0, 10);
    x.log.push({ day: G.day, text: '물과 식량 값을 올렸다 · 사람들이 원망한다' });
    return { ok: true, msg: '필수품 값을 올렸다 · 수입은 늘지만 원한이 쌓인다', price: x.foodPrice };
  };

  /* ── 화면 ─────────────────────────────────── */
  function head(t) { return '<div class="pad"><div class="sechead"><span>' + t + '</span></div>'; }
  VIEWS.lawless = function (sc) {
    var x = L();
    if (!x.entered) { renderEntry(sc); return; }
    var opts = window.lawlessEntryOptions();
    var bs = x.buildings.filter(function (b) { return !b.gone; });
    sc.innerHTML = head('법 없는 나라 · 검은 문') +
      '<div class="card"><div class="row between"><h3>검은 문</h3><span class="pill hot">' + x.status + '</span></div>' +
      '<div class="small">' + KINGDOM.desc + '</div><div class="small">' + x.days + '일째 · 이름 ' + x.rep + ' · 열기 ' + x.heat + '/10 · 나이 ' + x.age + '</div>' +
      '<div class="small">집 ' + bs.length + '채 · 성벽 밖 촌 ' + x.outer + '곳 · 배신 ' + x.betrayed + '번</div>' +
      '<div class="small">대우 · ' + lawlessTreatment().name + ' · ' + lawlessTreatment().text + '</div></div>' +
      '<div class="card"><h3>수장의 수입</h3><div class="small">가장 큰 돈은 ' + lawlessRevenue().top.n + '이다 · ' + lawlessRevenue().top.v + '금화</div>' +
      lawlessRevenue().items.map(function (r) { return '<div class="row between mt6"><span>' + r.n + '<br><span class="small">' + r.why + '</span></span><span class="pill">' + r.v + '</span></div>'; }).join('') +
      '<div class="small mt6">합 ' + lawlessRevenue().total + '금화 · 필수품을 쥐면 수입은 늘지만 원한을 산다.</div>' +
      '<button class="btn wide mt6" onclick="A(\'lawlessFoodNow\')">물·식량 값을 올린다</button></div>' +
      '<div class="card"><h3>살림</h3><div class="grid3 mt6"><button class="btn sm" onclick="A(\'lawlessWorkNow\',\'fence\')">장물아비 일</button><button class="btn sm" onclick="A(\'lawlessWorkNow\',\'guard\')">경비 일</button><button class="btn sm" onclick="A(\'lawlessWorkNow\',\'smuggle\')">밀수 길</button></div>' +
      '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'lawlessRestNow\')">쉰다</button><button class="btn sm" onclick="A(\'lawlessDayNow\')">하루를 보낸다</button></div></div>' +
      '<div class="card"><h3>무허가 집</h3><div class="small">세금도 소유권도 없다. 불·붕괴·철거를 견디면 묵인된 자리가 된다.</div>' +
      '<div class="grid2 mt6">' + HOUSES.map(function (h) { return '<button class="btn sm" onclick="A(\'lawlessBuildNow\',\'' + h.id + '\')">' + h.n + '<br><span class="small">' + obj(h.cost) + ' · 위험 ' + h.risk + '</span></button>'; }).join('') + '</div>' +
      (bs.length ? bs.map(function (b) { return '<div class="small mt6">' + b.n + ' · ' + (b.tolerated ? '묵인된 자리' : (20 - (x.days - b.day)) + '일 더 버티면 묵인') + '</div>'; }).join('') : '<div class="small mt6">아직 세운 집이 없다</div>') + '</div>' +
      '<div class="card"><h3>불문율</h3><div class="small">법은 없으나 규칙은 있다. 어기면 실제로 보복이 온다.</div>' +
      RULES.map(function (r) { return '<button class="btn wide mt6" onclick="A(\'lawlessRuleNow\',\'' + r.id + '\')">' + r.n + '<br><span class="small">' + r.text + '</span></button>'; }).join('') +
      '<button class="btn wide mt6" onclick="A(\'lawlessChangeRuleNow\')">힘으로 규칙을 바꾼다</button></div>' +
      '<div class="card"><h3>바깥과의 거래</h3><div class="small">제국은 겉으로 토벌한다 하고 속으로는 이곳을 쓴다.</div>' +
      '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'lawlessDealNow\',\'spy\')">정보를 판다</button><button class="btn sm" onclick="A(\'lawlessDealNow\',\'forbidden\')">금지된 교역</button><button class="btn sm" onclick="A(\'lawlessDealNow\',\'exile\')">추방자를 받는다</button></div></div>' +
      (x.crusade && !x.crusade.done ? '<div class="card"><div class="warnbox">토벌 원정이 다가온다 · 어떻게 맞을 것인가</div>' +
        CRUSADE.map(function (c) { return '<button class="btn wide mt6" onclick="A(\'lawlessCrusadeNow\',\'' + c.id + '\')">' + c.n + '<br><span class="small">' + c.text + '</span></button>'; }).join('') + '</div>' : '') +
      '<div class="card"><h3>돌아갈 곳</h3><div class="small">사면·복수·가족·추적은 각각 다른 값을 치른다.</div>' +
      '<div class="grid2 mt6"><button class="btn sm" onclick="A(\'lawlessReturnNow\',\'pardon\')">사면을 청한다</button><button class="btn sm" onclick="A(\'lawlessReturnNow\',\'revenge\')">원수를 찾는다</button><button class="btn sm" onclick="A(\'lawlessReturnNow\',\'family\')">가족을 찾는다</button><button class="btn sm" onclick="A(\'lawlessReturnNow\',\'hunted\')">쫓기며 떠난다</button></div></div>' +
      '<div class="card"><h3>기록</h3>' + (x.log.length ? x.log.slice(-8).reverse().map(function (l) { return '<div class="small mb6">' + l.day + '일째 · ' + l.text + '</div>'; }).join('') : '<div class="small">아직 없다</div>') + '</div>' +
      '<button class="btn ghost wide mt10" onclick="go(\'village\')">돌아간다</button>';
  };
  function obj(o) { var a = []; for (var k in o) a.push(({ wood: '나무', stone: '돌', gold: '금화' }[k] || k) + ' ' + o[k]); return a.join(' · '); }
  function renderEntry(sc) {
    sc.innerHTML = head('법 없는 나라 · 검은 문') +
      bgHtml('fortress', '검은 문') +
      '<div class="card"><h3>검은 문</h3><div class="small">' + KINGDOM.desc + '</div>' +
      '<div class="small">수장은 힘과 돈으로 정해진다. 법 대신 불문율이 있고, 그 규칙을 어긴 자는 조용히 사라진다.</div></div>' +
      '<div class="sechead"><span>들어가는 길</span></div>' +
      window.lawlessEntryOptions().map(function (o) {
        return '<div class="card"><div class="row between"><h3>' + o.e.n + '</h3><span class="pill">' + (o.e.cost ? o.e.cost + '금화' : '값 없음') + '</span></div><div class="small">' + o.e.desc + '</div>' +
          (!o.can ? '<div class="small hot">' + o.why + '</div>' : '<button class="btn wide mt6" onclick="A(\'lawlessEnterNow\',\'' + o.e.id + '\')">들어간다</button>') + '</div>';
      }).join('') +
      '<button class="btn ghost wide mt10" onclick="go(\'village\')">돌아간다</button>';
  }
  ACT.lawlessEnterNow = function (m) { var r = lawlessEnter(m); toast(r.msg); render(); };
  ACT.lawlessFoodNow = function () { var r = lawlessFoodControl(); toast(r.msg); render(); };
  ACT.lawlessWorkNow = function (k) { var r = lawlessWork(k); toast(r.msg); render(); };
  ACT.lawlessRestNow = function () { var r = lawlessRest(); toast(r.msg); render(); };
  ACT.lawlessDayNow = function () { var l = lawlessDay(); toast('하루가 갔다' + (l.length ? ' · ' + l[0] : '')); render(); };
  ACT.lawlessBuildNow = function (t) { var r = lawlessBuild(t); toast(r.msg); render(); };
  ACT.lawlessRuleNow = function (r) { var x = lawlessRule(r); toast(x.msg); render(); };
  ACT.lawlessChangeRuleNow = function () { var r = lawlessChangeRule(); toast(r.msg); render(); };
  ACT.lawlessDealNow = function (k) { var r = lawlessDeal(k); toast(r.msg); render(); };
  ACT.lawlessCrusadeNow = function (h) { var r = lawlessCrusadeResponse(h); toast(r.msg); render(); };
  ACT.lawlessReturnNow = function (p) { var r = lawlessReturn(p); toast(r.msg); render(); };
  if (window.newDay) {
    var oldNewDay = newDay;
    newDay = function () { var r = oldNewDay(); if (L().entered) lawlessDay(); return r; };
  }
})();
