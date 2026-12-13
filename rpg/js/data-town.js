/* ── 내가 세운 마을: 터 잡기 · 영주 압박 · 인정받기 ───────────
   허가 없이 세운 마을은 관청 장부에 없다. 커질수록 눈에 띄고,
   땅을 가진 영주·제국은 달가워하지 않는다. 사람마다 이유가 다르다. */
(function () {
  var HOME_KINGDOM = 'asis';                 // 내가 난 곳의 나라
  var STAGES = ['터', '촌락', '마을', '큰 마을', '도시', '대도시'];
  var STAGE_POP = [0, 12, 40, 100, 260, 600];
  var BUILD = [
    { id: 'house', n: '집', cost: { wood: 8, stone: 3 }, pop: 4, mood: 2, desc: '사람이 살 곳. 인구가 는다.' },
    { id: 'well', n: '우물', cost: { stone: 10 }, mood: 5, health: 4, desc: '물이 깨끗해 병이 덜 돈다.' },
    { id: 'store', n: '창고', cost: { wood: 12, stone: 4 }, food: 30, desc: '곡식을 쌓아 두어 흉년을 견딘다.' },
    { id: 'forge', n: '대장간', cost: { wood: 6, stone: 10, ore: 6 }, def: 4, tech: 1, desc: '연장과 무기를 만든다.' },
    { id: 'inn', n: '여관', cost: { wood: 10, stone: 5 }, settle: 3, desc: '지나가는 사람이 머물다 정착한다.' },
    { id: 'market', n: '시장', cost: { wood: 12, stone: 4 }, tax: 3, trade: 3, visible: 2, desc: '장이 서면 소문도 함께 퍼진다.' },
    { id: 'wall', n: '성벽', cost: { stone: 25, wood: 6 }, def: 12, desc: '습격을 막는다. 다만 눈에 띈다.' },
    { id: 'temple', n: '신전', cost: { stone: 18, wood: 6 }, mood: 6, faith: 1, desc: '제사를 지내 사람들을 모은다.' },
    { id: 'school', n: '서당', cost: { wood: 12, stone: 6 }, order: 5, mood: 3, desc: '아이들이 글을 배운다.' },
    { id: 'mill', n: '물레방아', cost: { wood: 14, stone: 8 }, food: 18, desc: '곡식을 빨리 빻는다.' }
  ];
  var REGION_STUFF = {
    peaks: { wood: 0, stone: 3, ore: 3, grain: 0, why: '돌과 쇠가 많고 나무와 곡식이 적다' },
    canyon: { wood: 0, stone: 3, ore: 4, grain: 0, why: '바위와 광맥이 많다' },
    forest: { wood: 4, stone: 1, ore: 0, grain: 1, why: '나무와 약초가 많다' },
    plains: { wood: 1, stone: 1, ore: 1, grain: 4, why: '곡식이 잘 된다' },
    swamp: { wood: 2, stone: 0, ore: 0, grain: 1, why: '나무는 많지만 땅이 무르다' },
    coast: { wood: 1, stone: 1, ore: 0, grain: 1, why: '물고기와 소금이 있다' },
    port: { wood: 2, stone: 1, ore: 0, grain: 1, why: '배와 사람이 오간다' },
    village: { wood: 2, stone: 1, ore: 1, grain: 2, why: '무난하다' },
    domain: { wood: 2, stone: 2, ore: 2, grain: 2, why: '골짜기라 물과 땅이 있다' },
    ruins: { wood: 1, stone: 3, ore: 1, grain: 0, why: '헌 돌을 다시 쓴다' },
    lake: { wood: 2, stone: 1, ore: 0, grain: 2, why: '물이 넉넉하다' }
  };
  var NAME_A = ['잿불', '바람', '돌', '새벽', '은빛', '푸른', '노을', '고요한', '북쪽', '산그늘', '물빛', '재', '눈', '솔'];
  var NAME_B = ['새터', '골', '마을', '자리', '들', '터', '촌', '기슭', '너머', '길'];
  var SURN = ['김', '이', '박', '최', '정', '강', '조', '윤', '장', '임', '한', '오', '서', '신', '권'];
  var GIVEN = ['돌', '막', '순', '복', '만', '덕', '영', '철', '길', '수'];

  function J(n, k) { return window.josa ? josa(n, k) : n; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function chance(p) { return Math.random() < p; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100000; return h; }

  window.townInit = function () {
    if (!G.town) G.town = {};
    var T = G.town, d = {
      found: 0, name: '', region: '', kingdom: '', lord: '', land: '', permit: 0,
      recognized: { status: '없음', by: '', taxRate: 0, levy: 0, agent: 0, law: 0, protection: 0, note: '' },
      stage: 0, pop: 8, mood: 55, order: 50, food: 40, health: 70, defense: 4, tax: 8,
      char: '농촌', b: {}, res: { wood: 30, stone: 20, ore: 8, grain: 30 },
      visible: 0, pressure: 0, demands: [], hist: [], paths: {}, faction: {},
      settlers: 0, left: 0, inform: 0, loyal: 0, militia: 0, gold: 0, day: 0,
      raid: 0, plague: 0, famine: 0, built: 0, road: 0, taxCut: 0, help: 0,
      nextDemand: 6, lastDemand: 0, foreign: 0, stance: 1, destroyed: 0
    };
    for (var k in d) if (!(k in T)) T[k] = d[k];
    if (!T.b) T.b = {};
    if (!T.res) T.res = { wood: 0, stone: 0, ore: 0, grain: 0 };
    if (!T.faction) T.faction = {};
    if (T.found && !T.b.house) T.b.house = 2;
    return T;
  };

  window.kingdomFor = function (region) {
    var K = window.KINGDOMS || [];
    if (!K.length) return { id: 'asis', name: '아실 왕국', form: '왕국', tax: 3 };
    return K[hash(region || 'village') % K.length];
  };
  window.lordOf = function (region) {
    var K = kingdomFor(region);
    var id = 'lord_' + (hash(region || 'x') % 97);
    if (!G.townLords) G.townLords = {};
    if (!G.townLords[id]) {
      var names = ['남작', '자작', '백작', '후작', '공작'];
      G.townLords[id] = { id: id, name: pick(SURN) + pick(GIVEN) + ' ' + pick(names), title: pick(names), kingdom: K.id, region: region, mood: 40 + rnd(40) };
    }
    return G.townLords[id];
  };
  var STANCE_TEXT = {
    '제국': '제국은 통제 밖의 마을을 두지 않는다. 세금보다 먼저 명부를 요구한다.',
    '신정국가': '신정국은 제사를 세금보다 무겁게 본다. 다른 신을 믿으면 이단이라 한다.',
    '왕국': '영주가 땅과 백성을 자기 것으로 여긴다. 조공과 충성을 원한다.',
    '공국': '작은 나라라 개척을 반기지만, 대신 충성을 요구한다.',
    '도시국가': '상인 의회가 값을 따진다. 세금만 맞으면 크게 묻지 않는다.',
    '연방': '가문마다 셈이 달라, 한 가문을 설득하면 다른 가문이 견제한다.',
    '부족연맹': '땅은 부족의 것이지만 개척자를 쫓지는 않는다. 대신 예를 갖추라 한다.'
  };
  window.stanceOf = function (k) {
    var f = (k && k.form) || '왕국';
    var st = { '제국': 1.6, '신정국가': 1.7, '왕국': 1.15, '공국': .9, '도시국가': .8, '연방': 1, '부족연맹': .55 }[f] || 1;
    return { mult: st, text: STANCE_TEXT[f] || STANCE_TEXT['왕국'], form: f };
  };

  /* ── 터 잡기 ───────────────────────────────── */
  window.townFoundOptions = function (region) {
    region = region || G.place;
    var K = kingdomFor(region), st = stanceOf(K), stuff = REGION_STUFF[region] || REGION_STUFF.village;
    return {
      region: region, kingdom: K, lord: lordOf(region), stance: st, stuff: stuff,
      foreign: K.id !== HOME_KINGDOM,
      methods: [
        { id: 'squat', n: '허가 없이 세운다', cost: {}, desc: '돈은 들지 않는다. 관청 장부에 없는 불법 개척지가 된다.', permit: 0, land: 'squat', pressure: st.mult >= 1.5 ? 2 : 1 },
        { id: 'clear', n: '황무지를 개간한다', cost: { gold: 120, wood: 10, stone: 5 }, desc: '쓰지 않는 땅을 일군다. 영주는 아직 모르거나, 알면 자기 땅이라 한다.', permit: 0, land: 'clear', pressure: 1 },
        { id: 'buy', n: '땅을 산다', cost: { gold: 350 }, desc: '작은 지주에게서 땅을 산다. 땅은 내 것이지만 다스리는 권리는 아직 영주에게 있다.', permit: 0, land: 'buy', pressure: 0 },
        { id: 'permit', n: '개척 허가증을 산다', cost: { gold: 650 }, desc: '관청에서 허가를 받는다. 장부에 오르고 세금을 낸다.', permit: 1, land: 'permit', pressure: 0 }
      ]
    };
  };
  window.townFound = function (method, region, name) {
    var T = townInit();
    if (T.found) return { ok: false, msg: '이미 마을이 있다' };
    var O = townFoundOptions(region), m = null;
    O.methods.forEach(function (x) { if (x.id === method) m = x; });
    if (!m) return { ok: false, msg: '세우는 법을 고르시오' };
    var cost = m.cost || {};
    if ((cost.gold || 0) > G.gold) return { ok: false, msg: '금화가 모자란다 · ' + cost.gold + ' 필요' };
    for (var k in cost) {
      if (k === 'gold') continue;
      if ((T.res[k] || 0) < cost[k]) return { ok: false, msg: (MATNAME[k] || k) + '이(가) 모자란다' };
    }
    if (cost.gold) gold(-cost.gold);
    for (var k2 in cost) if (k2 !== 'gold') T.res[k2] -= cost[k2];
    T.found = 1; T.region = O.region; T.kingdom = O.kingdom.id; T.lord = O.lord.name;
    T.name = name || (pick(NAME_A) + ' ' + pick(NAME_B));
    T.land = m.land; T.permit = m.permit; T.pressure = m.pressure; T.stance = O.stance.mult;
    T.foreign = O.foreign ? 1 : 0;
    T.pop = m.id === 'permit' ? 12 : 8; T.stage = 1;
    T.b = { house: m.id === 'permit' ? 3 : 2, well: 0, store: 0, forge: 0, inn: 0, market: 0, wall: 0, temple: 0, school: 0, mill: 0 };
    if (m.permit) { T.recognized = { status: '개척지', by: O.kingdom.name, taxRate: 10, levy: 0, agent: 0, law: 0, protection: 0, note: '장부에 올랐다' }; }
    T.faction = factionInit(O);
    T.hist.push({ day: G.day, text: (m.permit ? '허가를 받아 ' : '허가 없이 ') + J(T.name,'을') + ' 세웠다' });
    if (window.doDeed) doDeed(T.name + '을(를) 세웠다', 2);
    return { ok: true, msg: T.name + '의 터를 잡았다 · ' + (m.permit ? '관청 장부에 올랐다' : '아직 아무도 모른다'), town: T, options: O };
  };
  var MATNAME = { gold: '금화', wood: '나무', stone: '돌', ore: '광석', grain: '곡식' };

  function factionInit(O) {
    var K = O.kingdom, f = {};
    f.lord = { id: 'lord', n: O.lord.name + ' · 영주', why: '세금과 백성을 빼앗긴다', mood: -30 - rnd(30), power: 3 };
    f.official = { id: 'official', n: K.name + '의 관리', why: '통제 밖의 질서가 못마땅하다', mood: -20 - rnd(30), power: 2 };
    f.merchant = { id: 'merchant', n: '대상인', why: '내 마을이 자기 상권을 깬다', mood: -10 + rnd(30), power: 1 };
    f.temple = { id: 'temple', n: '신전', why: '내 사람들이 제사를 드리지 않는다', mood: 0 + rnd(20), power: 1 };
    if (O.region === 'peaks' || O.region === 'canyon' || O.region === 'fortress') f.march = { id: 'march', n: '국경 영주', why: '밀수와 첩자가 드나드는 길이 된다', mood: -20, power: 2 };
    f.friend = { id: 'friend', n: '백성을 아끼는 관리', why: '사람이 늘어나면 나라가 산다', mood: 20 + rnd(30), power: 1 };
    return f;
  }

  /* ── 재료와 건설 ───────────────────────────── */
  window.townGather = function (what) {
    var T = townInit(); if (!T.found) return { ok: false, msg: '마을이 없다' };
    var stuff = REGION_STUFF[T.region] || REGION_STUFF.village;
    var base = stuff[what] || 1;
    if (base <= 0) return { ok: false, msg: '이 땅에는 ' + MATNAME[what] + '이(가) 적다' };
    var n = Math.max(1, base + rnd(3) - 1);
    T.res[what] = (T.res[what] || 0) + n;
    T.pop = Math.max(1, T.pop - 0);
    return { ok: true, msg: (MATNAME[what] || what) + ' ' + n + '을(를) 모았다' };
  };
  window.townBuild = function (id) {
    var T = townInit(); if (!T.found) return { ok: false, msg: '마을이 없다' };
    var B = null; BUILD.forEach(function (x) { if (x.id === id) B = x; });
    if (!B) return { ok: false, msg: '그런 건물은 없다' };
    var cost = {};
    for (var k in B.cost) {
      var need = B.cost[k];
      if (T.b.wall >= 3 && k !== 'gold') need = Math.ceil(need * .8); // 대장간·기술이 있으면 조금 덜 든다
      cost[k] = need;
      if ((T.res[k] || 0) < need) return { ok: false, msg: (MATNAME[k] || k) + '이(가) 모자란다 · ' + need + ' 필요' };
    }
    for (var k2 in cost) T.res[k2] -= cost[k2];
    T.b[id] = (T.b[id] || 0) + 1;
    T.built++;
    if (B.pop) T.pop += 0;
    if (B.visible) T.visible += B.visible;
    if (B.mood) T.mood = clamp(T.mood + 1, 0, 100);
    if (B.def) T.defense += B.def;
    if (B.order) T.order = clamp(T.order + 2, 0, 100);
    T.hist.push({ day: G.day, text: B.n + '을(를) 지었다' });
    if (window.doDeed) doDeed(T.name + '에 ' + B.n + '을(를) 지었다', 1);
    return { ok: true, msg: B.n + '을(를) 지었다 · ' + B.desc };
  };
  window.townBuildingList = function () { return BUILD; };

  /* ── 눈에 띄는 정도 ───────────────────────── */
  window.townVisible = function () {
    var T = townInit();
    var v = T.pop / 3 + T.day / 6 + (T.b.market || 0) * 3 + (T.b.wall || 0) * 2 + (T.road || 0) * 2 + T.settlers * .5;
    if (T.recognized.status !== '없음') v += 10;
    if (T.permit) v += 6;
    return Math.round(v);
  };
  function stageFor(pop) { var s = 1; for (var i = 1; i < STAGE_POP.length; i++) if (pop >= STAGE_POP[i]) s = i; return s; }
  window.townStageName = function () { var T = townInit(); return STAGES[T.stage] || '터'; };

  /* ── 요구와 압박 ───────────────────────────── */
  var DEMANDS = {
    lord: [
      { id: 'tribute', n: '조공', ask: '금 150과 곡식 20을 바치라', cost: { gold: 150, grain: 20 }, press: -1, mood: -4, text: '이 땅은 내 영지다. 새로 선 마을이라도 셈은 해야 한다.' },
      { id: 'tax', n: '세금', ask: '소출의 십분의 일을 해마다 바치라', taxRate: 10, press: -1, mood: -6, text: '장부에 올리겠다. 대신 십분의 일은 내 몫이다.' },
      { id: 'oath', n: '충성 맹세', ask: '내 앞에서 무릎을 꿇고 충성을 맹세하라', press: -2, mood: -8, text: '세금보다 사람이 먼저다. 누구 땅에서 사는지 알아야 한다.' },
      { id: 'levy', n: '징집', ask: '장정 스무 명을 내 군에 보내라', levy: 20, press: -1, mood: -10, text: '국경이 시끄럽다. 네 마을 사람도 나라를 지켜야지.' },
      { id: 'agent', n: '대리인 파견', ask: '내 서기를 마을에 두고 장부를 맡기겠다', agent: 1, press: -2, mood: -5, text: '네가 셈을 어떻게 하는지 내가 봐야겠다.' }
    ],
    official: [
      { id: 'ledger', n: '명부 등록', ask: '마을 사람의 이름과 집을 관청 장부에 올리라', ledger: 1, press: -1, mood: -3, text: '장부에 없는 백성은 백성이 아니다. 명부를 내라.' },
      { id: 'law', n: '법 적용', ask: '재판과 벌을 관청에 맡기라', law: 1, press: -1, mood: -5, text: '제 멋대로 벌하는 마을은 나라 안의 구멍이다.' },
      { id: 'seal', n: '이름과 경계 확정', ask: '마을 이름과 경계를 관청에 신고하라', seal: 1, press: -1, mood: -2, text: '이름 없는 땅은 누구 땅도 아니다. 이름을 붙여야 한다.' }
    ],
    merchant: [
      { id: 'marketfee', n: '시장세', ask: '장이 설 때마다 금 30을 내라', cost: { gold: 30 }, trade: 2, press: -1, mood: -3, text: '내 상단이 이 길을 연 것이다. 장이 서면 내 몫이 있다.' },
      { id: 'exclusive', n: '독점', ask: '소금과 철은 내 상단에게만 팔라', exclusive: 1, press: -1, mood: -6, text: '값을 맞추려면 한 곳에서 사고팔아야 한다.' }
    ],
    temple: [
      { id: 'shrine', n: '신전 건립', ask: '돌 20과 나무 10으로 신전을 세우라', cost: { stone: 20, wood: 10 }, press: -1, mood: -2, faith: 1, text: '사람이 모이는 곳에 제단이 없으면 신이 노한다.' },
      { id: 'rite', n: '제사', ask: '해마다 제사를 지내고 향을 바치라', rite: 1, press: -1, mood: -3, text: '제사를 잊은 마을은 재앙을 부른다.' },
      { id: 'tithe', n: '십일조', ask: '소출의 십분의 일을 신전에 바치라', tithe: 10, press: -1, mood: -4, text: '신전은 나눠 주는 곳이지, 거두는 곳이 아니다.' }
    ],
    march: [
      { id: 'checkpoint', n: '검문소', ask: '길목에 검문소를 두게 하라', checkpoint: 1, press: -1, mood: -3, text: '이 길로 밀수와 첩자가 든다. 내가 봐야 한다.' },
      { id: 'border', n: '경계 확정', ask: '국경 표지를 세우고 내 사람을 들이라', taxRate: 5, press: -1, mood: -4, text: '국경은 흐리면 피를 부른다.' }
    ],
    friend: [
      { id: 'delay', n: '한 번 미뤄 준다', ask: '영주의 요구를 사흘 미뤄 주겠다', press: -1, mood: 3, text: '사람이 늘면 나라가 산다. 이번 셈은 내가 막아 보겠다.' }
    ]
  };
  window.townDemand = function (fromId) {
    var T = townInit();
    var ids = ['lord', 'official', 'temple', 'merchant'];
    if (T.faction.march) ids.splice(2, 0, 'march');
    var from = fromId || pick(ids);
    var list = DEMANDS[from] || DEMANDS.lord;
    var d = pick(list);
    var r = {
      id: 'q' + (T.demands.length + 1), from: from, fromName: (T.faction[from] || {}).n || from,
      ok: d.id, title: d.n, ask: d.ask, text: d.text, day: G.day, status: '대기',
      cost: d.cost || {}, taxRate: d.taxRate || 0, levy: d.levy || 0, agent: d.agent || 0, law: d.law || 0,
      ledger: d.ledger || 0, seal: d.seal || 0, trade: d.trade || 0, exclusive: d.exclusive || 0,
      faith: d.faith || 0, rite: d.rite || 0, tithe: d.tithe || 0, checkpoint: d.checkpoint || 0,
      press: d.press || -1, mood: d.mood || -4
    };
    T.demands.push(r);
    T.lastDemand = G.day;
    T.nextDemand = G.day + 5 + rnd(9);
    T.hist.push({ day: G.day, text: J(r.fromName,'이') + ' ' + J(r.title,'을') + ' 요구했다' });
    return r;
  };
  window.townDemandAnswer = function (qid, accept) {
    var T = townInit(), q = null;
    T.demands.forEach(function (x) { if (x.id === qid) q = x; });
    if (!q || q.status !== '대기') return { ok: false, msg: '요구가 없다' };
    if (accept) {
      for (var k in q.cost) {
        if (k === 'gold') { if (G.gold < q.cost[k]) return { ok: false, msg: '금화가 모자란다' }; gold(-q.cost[k]); }
        else { if ((T.res[k] || 0) < q.cost[k]) return { ok: false, msg: (MATNAME[k] || k) + '이(가) 모자란다' }; T.res[k] -= q.cost[k]; }
      }
      q.status = '수용';
      if (q.taxRate) { T.recognized.taxRate = q.taxRate; if (T.recognized.status === '없음') T.recognized.status = '과세지'; }
      if (q.levy) T.recognized.levy = q.levy;
      if (q.agent) T.recognized.agent = 1;
      if (q.law) T.recognized.law = 1;
      if (q.ledger || q.seal) { T.recognized.status = T.recognized.status === '없음' ? '등록지' : T.recognized.status; T.permit = 1; }
      if (q.acknowledge) T.recognized.status = '등록지';
      if (q.faith) T.b.temple = (T.b.temple || 0) + 1;
      if (q.rite) T.recognized.rite = 1;
      if (q.tithe) T.recognized.tithe = q.tithe;
      if (q.checkpoint) T.recognized.checkpoint = 1;
      if (q.trade) T.visible += q.trade;
      if (q.exclusive) T.recognized.exclusive = 1;
      T.recognized.by = (T.recognized.by || (T.faction[q.from] || {}).n || '');
      T.pressure = clamp(T.pressure + (q.press || -1), 0, 6);
      T.mood = clamp(T.mood + (q.mood || -4), 0, 100);
      T.hist.push({ day: G.day, text: J(q.title,'을') + ' 받아들였다 · ' + (q.taxRate ? '세금 ' + q.taxRate + '%' : '') + (q.levy ? ' 징집 ' + q.levy + '%' : '') });
      return { ok: true, msg: J(q.title,'을') + ' 받아들였다' + (q.taxRate ? ' · 세금 ' + q.taxRate + '%' : '') + (q.levy ? ' · 징집 ' + q.levy + '%' : '') };
    }
    q.status = '거절';
    var up = q.press >= 2 ? 2 : 1;
    T.pressure = clamp(T.pressure + up, 0, 6);
    T.mood = clamp(T.mood - 1, 0, 100);
    if (T.faction[q.from]) T.faction[q.from].mood -= 20;
    T.hist.push({ day: G.day, text: q.fromName + '의 ' + q.title + '을(를) 거절했다 · 압박이 ' + T.pressure + '단계가 되었다' });
    return { ok: true, msg: J(q.title,'을') + ' 거절했다 · 압박 ' + T.pressure + '단계', pressure: T.pressure };
  };
  window.townPressureName = function (p) {
    return ['아무도 모른다', '경비대가 순찰한다', '세관이 길을 막았다', '이동이 제한되었다', '사병이 마을을 에워쌌다', '강제로 불사를 위협한다', '불태우겠다고 한다'][p] || '아무도 모른다';
  };

  /* ── 정식으로 인정받는 길 ──────────────────── */
  var PATHS = [
    { id: 'taxpay', n: '세금 납부 허가', cost: { gold: 250 }, need: { visible: 5 }, taxRate: 12, status: '납세지', text: '영주에게 세금을 바치고 장부에 오른다. 조공은 계속되지만 쫓기지는 않는다.', after: '영주가 세금을 받고 눈감아 준다.' },
    { id: 'permit', n: '개척 허가증 구매', cost: { gold: 650 }, need: { pop: 12 }, taxRate: 8, status: '정식 개척지', text: '관청에서 허가증을 산다. 대리인은 붙지 않고 세금도 가볍다.', after: '장부에 오르고 세금 8%를 낸다.' },
    { id: 'merit', n: '개척 공로 인정', cost: {}, need: { pop: 60, wall: 4, raidWin: 1 }, taxRate: 5, status: '공로지', text: '습격을 막아 낸 공을 세워 나라가 이름을 인정한다.', after: '세금 5%로 줄고 징집은 남는다.' },
    { id: 'petition', n: '황실에 직접 청원', cost: { gold: 150 }, need: { pop: 20 }, taxRate: 10, status: '황실 직할', text: '영주를 건너뛰고 황실에 청원한다. 영주는 크게 분노한다.', after: '영주의 압박이 오르지만 황실이 보호한다.' },
    { id: 'protect', n: '이웃 영주의 보호', cost: { gold: 300 }, need: { pop: 15 }, taxRate: 18, levy: 15, status: '보호국', text: '이웃 영주의 보호를 받는 대신 세금과 군사 의무가 무겁다.', after: '습격은 막아 주지만 세금 18%와 징집 15%를 진다.' },
    { id: 'foreign', n: '다른 나라의 보호', cost: { gold: 200 }, need: { pop: 10 }, taxRate: 10, levy: 10, status: '외국 보호지', text: '국경 밖 나라의 보호를 받는다. 법과 신이 달라진다.', after: '법과 종교가 그 나라 것을 따르게 된다.' },
    { id: 'buyland', n: '영지 매입', cost: { gold: 2500 }, need: { pop: 40 }, taxRate: 0, status: '영지', text: '땅과 다스리는 권리를 돈으로 산다. 이제 내가 영주다.', after: '세금은 없지만 왕실에 대한 의무가 생긴다.' },
    { id: 'marry', n: '혼인·동맹', cost: { gold: 500 }, need: { pop: 30 }, taxRate: 6, levy: 10, status: '동맹지', text: '귀족 가문과 혼인으로 맺는다. 피가 섞이면 쫓기지 않는다.', after: '세금 6%, 대신 징집 10%와 가문의 간섭을 받는다.' },
    { id: 'force', n: '무력으로 버티기', cost: {}, need: { pop: 80, wall: 6 }, taxRate: 0, status: '정복지', text: '영주의 군을 물리치고 스스로 영주가 된다. 실패하면 마을이 탄다.', after: '이기면 영주가 되고, 지면 마을이 사라진다.' }
  ];
  window.townPathList = function () {
    var T = townInit();
    return PATHS.map(function (p) {
      var can = true, why = '';
      for (var k in p.need) {
        if (k === 'visible' && townVisible() < p.need[k]) { can = false; why = '눈에 띄는 정도가 모자란다'; }
        if (k === 'pop' && T.pop < p.need[k]) { can = false; why = '사람이 모자란다 (' + T.pop + '/' + p.need[k] + ')'; }
        if (k === 'wall' && (T.b.wall || 0) < p.need[k]) { can = false; why = '성벽이 모자란다 (' + (T.b.wall || 0) + '/' + p.need[k] + ')'; }
        if (k === 'raidWin' && (T.raidWin || 0) < p.need[k]) { can = false; why = '습격을 막아 낸 적이 없다'; }
      }
      if (p.cost.gold && G.gold < p.cost.gold) { can = false; why = '금화가 모자란다'; }
      return { p: p, can: can, why: why, done: T.paths[p.id] };
    });
  };
  window.townPathTake = function (id) {
    var T = townInit(), one = null;
    townPathList().forEach(function (x) { if (x.p.id === id) one = x; });
    if (!one) return { ok: false, msg: '그런 길은 없다' };
    if (one.done) return { ok: false, msg: '이미 택했다' };
    if (!one.can) return { ok: false, msg: one.why };
    var p = one.p;
    if (p.cost.gold) gold(-p.cost.gold);
    // 길마다 뒷결과가 다르다
    if (id === 'force') {
      var win = Math.random() < clamp(.3 + (T.b.wall || 0) * .06 + T.militia * .02 + (G.level || 1) * .01, .2, .8);
      if (win) {
        T.recognized = { status: '정복지', by: '내 힘', taxRate: 0, levy: 0, agent: 0, law: 1, protection: 2, note: '영주를 몰아냈다' };
        T.pressure = 0; T.becameLord = 1; T.mood = clamp(T.mood + 20, 0, 100);
        T.paths[id] = 1; T.hist.push({ day: G.day, text: '영주의 군을 물리치고 스스로 영주가 되었다' });
        return { ok: true, msg: '이겼다 · 이제 이 땅의 영주는 나다', win: 1 };
      }
      T.pop = Math.floor(T.pop * .6); T.b.wall = Math.max(0, (T.b.wall || 0) - 2); T.mood = clamp(T.mood - 25, 0, 100);
      T.hist.push({ day: G.day, text: '영주의 군에 져 마을 절반이 탔다' });
      return { ok: false, msg: '졌다 · 마을 절반이 탔다', win: 0 };
    }
    T.paths[id] = 1;
    T.recognized.status = p.status; T.recognized.by = p.by || (id === 'foreign' ? '국경 밖 나라' : (id === 'petition' ? '황실' : T.lord));
    if (p.taxRate !== undefined) T.recognized.taxRate = p.taxRate;
    if (p.levy) T.recognized.levy = p.levy;
    T.recognized.note = p.after;
    if (id === 'petition') { T.pressure = clamp(T.pressure + 2, 0, 6); T.recognized.protection = 2; T.faction.lord.mood -= 40; }
    else if (id === 'protect' || id === 'foreign') { T.recognized.protection = 2; T.pressure = clamp(T.pressure - 2, 0, 6); }
    else { T.pressure = clamp(T.pressure - 2, 0, 6); }
    if (id === 'buyland') { T.becameLord = 1; T.recognized.taxRate = 0; T.pressure = 0; T.mood = clamp(T.mood + 15, 0, 100); }
    if (id === 'marry') { T.recognized.protection = 1; T.mood = clamp(T.mood + 8, 0, 100); }
    T.hist.push({ day: G.day, text: J(p.status,'이') + ' 되었다 · ' + p.after });
    if (window.doDeed) doDeed(T.name + '이(가) ' + p.status + '이(가) 되었다', 2);
    return { ok: true, msg: J(p.status,'이') + ' 되었다 · ' + p.after };
  };

  /* ── 영주 요구를 미루거나 도움을 청한다 ────── */
  window.townAskFriend = function () {
    var T = townInit();
    if (!T.faction.friend) return { ok: false, msg: '도와줄 사람이 없다' };
    T.help = (T.help || 0) + 1;
    T.faction.friend.mood += 5;
    if (T.pressure > 0) { T.pressure--; T.hist.push({ day: G.day, text: '백성을 아끼는 관리가 압박을 한 단계 낮췄다' }); return { ok: true, msg: '관리가 요구를 조금 미뤄 주었다 · 압박 ' + T.pressure + '단계' }; }
    T.mood = clamp(T.mood + 4, 0, 100);
    return { ok: true, msg: '관리가 마을 사람들을 타이르고 돌아갔다' };
  };

  /* ── 하루: 사람 · 재산 · 압박 ──────────────── */
  window.townDay = function () {
    var T = townInit(); if (!T.found || T.destroyed) return [];
    T.day++;
    var lines = [];
    // 곡식: 마을 사람이 밭을 갈아 조금씩 거둔다
    T.res.grain = (T.res.grain || 0) + Math.round(((T.b.house || 0) * 0.5 + (T.b.mill || 0) * 2 + T.pop * 0.3) * 10) / 10;
    var eat = T.pop * 0.3;
    var store = (T.b.store || 0) * 20 + (T.b.mill || 0) * 10 + T.res.grain;
    T.food = store;
    if (store < eat) {
      T.famine = (T.famine || 0) + 1;
      T.mood = clamp(T.mood - 6, 0, 100);
      T.pop = Math.max(3, T.pop - Math.ceil((eat - store) / 2));
      lines.push(T.name + '에 먹을 것이 모자라 사람이 줄었다');
    } else T.famine = 0;
    T.res.grain = Math.max(0, store - eat);
    // 인구: 집·기분·치안
    var cap = 8 + (T.b.house || 0) * 4 + (T.b.inn || 0) * 2;
    var growth = 0;
    if (T.pop < cap && T.mood > 40 && T.order > 30 && T.food > eat) growth = chance(.6) ? 1 : 0;
    if (T.mood > 70) growth += chance(.4) ? 1 : 0;
    var settlers = 0;
    if (T.mood > 45 && (T.b.inn || 0) + (T.b.market || 0) > 0 && T.pressure < 3) settlers = chance(.45) ? 1 + rnd(2) : 0;
    T.pop += growth + settlers; T.settlers += settlers;
    // 떠나는 사람·밀고하는 사람·충성하는 사람
    if (T.mood < 25) { var leave = chance(.3) ? 1 : 0; T.pop = Math.max(3, T.pop - leave); T.left += leave; if (leave) lines.push(T.name + '에서 ' + leave + '집이 짐을 쌌다'); }
    if (T.pressure >= 2 && T.mood < 40) { if (chance(.1)) { T.inform++; T.visible += 2; T.pressure = clamp(T.pressure + 0, 0, 6); lines.push('누군가 관청에 마을 이야기를 흘렸다 · 눈에 띄는 정도 ' + townVisible()); } }
    if (T.mood > 60) { if (chance(.5)) T.loyal++; }
    // 세금
    var income = Math.round(T.pop * (T.tax / 100) * 1.2 * (1 + (T.b.market || 0) * .1) * (1 - (T.recognized.taxRate || 0) / 50));
    T.gold = (T.gold || 0) + income;
    if (T.recognized.taxRate) T.gold -= Math.round(income * T.recognized.taxRate / 100);
    // 치안·기분
    T.order = clamp(T.order + 1 + (T.b.wall || 0) + (T.b.school || 0) * 2 - T.pressure * 0.9 + (T.raidWin ? 1 : 0), 5, 100);
    T.mood = clamp(T.mood + 1.5 + (T.b.temple || 0) * 2 + (T.b.well || 0) * 2 + (T.b.school || 0) * 2 - (T.tax - 8) * .3 - T.pressure * .7 - (T.recognized.levy ? 1 : 0), 5, 100);
    T.health = clamp(T.health + (T.b.well || 0) * 2 - 1, 10, 100);
    // 단계
    T.stage = stageFor(T.pop);
    // 성격: 무엇으로 버는지
    T.char = townChar(T);
    // 눈에 띄는 정도
    T.visible = townVisible();
    // 요구
    if (T.recognized.status === '없음' && T.demands.filter(function (q) { return q.status === '대기'; }).length < 1 && (T.visible >= T.nextDemand || (G.day - T.lastDemand >= 8 && T.pop >= 10))) {
      var q = townDemand();
      lines.push(J(q.fromName,'이') + ' ' + J(q.title,'을') + ' 요구했다');
    }
    // 압박의 단계별 결과
    if (T.pressure >= 4 && chance(.25)) { var r = townRaid(T.pressure >= 5 ? 2 : 1); lines.push(r.msg); }
    if (T.pressure >= 5 && chance(.2)) {
      T.mood = clamp(T.mood - 8, 0, 100);
      T.pop = Math.max(3, Math.floor(T.pop * .8));
      T.b.house = Math.max(0, (T.b.house || 0) - 1);
      lines.push('사병이 마을에 불을 질렀다 · 집 한 채가 탔다');
    }
    // 병
    if (T.health < 30 && chance(.25)) { T.plague = 1; T.pop = Math.max(3, T.pop - Math.ceil(T.pop * .1)); T.mood = clamp(T.mood - 10, 0, 100); lines.push(T.name + '에 병이 돌았다'); }
    else T.plague = 0;
    // 기존 마을 발전도 함께
    if (window.devDay) devDay();
    if (lines.length) { T.hist = T.hist.concat(lines.map(function (l) { return { day: G.day, text: l }; })); }
    T.hist = T.hist.slice(-40);
    if (T.pop >= 100 && T.recognized.status === '없음' && T.visible > 40) lines.push('연기와 장터가 커져 영주가 마을을 알아챘다');
    if (T.pop >= 200 && T.recognized.status === '없음') { T.pressure = clamp(T.pressure + 1, 0, 6); lines.push('영주가 사병을 보낼 준비를 한다'); }
    T.demands = T.demands.slice(-8);
    return lines;
  };
  function townChar(T) {
    var b = T.b, best = '농촌', bv = 0;
    var score = { '농촌': (b.mill || 0) + (b.store || 0) + 1, '광산촌': (b.forge || 0) * 2 + (T.res.ore || 0) / 5, '교역촌': (b.market || 0) * 3 + (T.road || 0), '요새촌': (b.wall || 0) * 2, '어촌': T.region === 'coast' || T.region === 'port' ? 1 : 0 };
    for (var k in score) if (score[k] > bv) { bv = score[k]; best = k; }
    return best;
  }
  window.townRaid = function (level) {
    var T = townInit();
    var def = (T.b.wall || 0) * 10 + T.militia * 3 + (T.recognized.protection || 0) * 15 + 5;
    var atk = (level || 1) * (18 + rnd(15)) + (T.pressure * 4);
    if (def >= atk) {
      T.raidWin = (T.raidWin || 0) + 1; T.mood = clamp(T.mood + 6, 0, 100); T.defense = def;
      return { ok: true, msg: '습격을 막았다 · 성벽이 버텼다' };
    }
    T.pop = Math.max(3, Math.floor(T.pop * (level >= 2 ? .7 : .85)));
    T.res.grain = Math.floor((T.res.grain || 0) * .5);
    T.mood = clamp(T.mood - 12, 0, 100);
    if (level >= 2 && T.pop < 6) { T.destroyed = 1; return { ok: false, msg: '마을이 불탔다 · 아무것도 남지 않았다' }; }
    return { ok: false, msg: '습격에 당했다 · 사람과 곡식이 줄었다' };
  };
  window.townMilitia = function () {
    var T = townInit();
    if (G.gold < 40) return { ok: false, msg: '금화가 모자란다' };
    gold(-40); T.militia = (T.militia || 0) + 3;
    return { ok: true, msg: '마을 사람을 훈련해 민병 3명을 세웠다' };
  };

  /* ── 기존 마을·영지의 발전과 쇠퇴 ──────────── */
  function devInit() {
    if (!G.dev) G.dev = { cities: {}, day: 0 };
    if (!G.dev.cities) G.dev.cities = {};
    return G.dev;
  }
  window.devCity = function (id) {
    var D = devInit();
    if (D.cities[id]) return D.cities[id];
    var c = cityById(id); if (!c) return null;
    var h = hash(id);
    var d = {
      id: id, name: c.name, stage: c.size ? c.size - 1 : 1, order: 30 + h % 50, mood: 30 + (h >> 3) % 50,
      trade: 20 + (h >> 5) % 60, pop: c.pop || 100,
      lord: { name: pick(SURN) + pick(GIVEN), ability: 2 + h % 8, moral: 1 + (h >> 2) % 9, greed: (h >> 4) % 10 },
      captain: { name: pick(SURN) + pick(GIVEN), ability: 2 + (h >> 3) % 8, moral: 2 + (h >> 5) % 8 },
      taxman: { name: pick(SURN) + pick(GIVEN), ability: 2 + (h >> 6) % 8, greed: (h >> 7) % 10 },
      merchant: { name: pick(SURN) + pick(GIVEN), ability: 2 + (h >> 2) % 8, greed: (h >> 8) % 10 },
      log: [], help: 0, road: 0, taxCut: 0, defended: 0
    };
    d.stage = clamp(d.stage, 0, 4);
    D.cities[id] = d;
    return d;
  };
  window.devStageName = function (s) { return s < 0 ? '폐허' : STAGES[Math.min(4, s + 1)]; };
  window.devDay = function () {
    var D = devInit();
    if (D.day === G.day) return [];
    D.day = G.day;
    var ids = Object.keys(D.cities);
    // 아직 만들지 않은 도시는 가까운 몇 곳만 만든다
    if (ids.length < 12) {
      var cities = window.makeCities ? makeCities() : [];
      for (var i = 0; i < cities.length && ids.length < 12; i++) {
        var c = cities[(G.day * 7 + i * 13) % cities.length];
        if (!D.cities[c.id]) { devCity(c.id); ids.push(c.id); }
      }
    }
    var lines = [];
    ids.slice(0, 24).forEach(function (id) {
      var d = D.cities[id]; if (!d) return;
      var good = (d.lord.ability + d.lord.moral + d.captain.ability + d.captain.moral + d.merchant.ability) / 5;
      var bad = d.lord.greed + d.taxman.greed + (10 - d.captain.moral);
      var drift = (good - 5) * .5 - bad * .15 + d.road * .4 + d.help * .3 - d.taxCut * .2;
      d.order = clamp(d.order + drift * .3, 0, 100);
      d.mood = clamp(d.mood + drift * .4, 0, 100);
      d.trade = clamp(d.trade + drift * .3, 0, 100);
      var score = (d.order + d.mood + d.trade) / 3;
      if (score > 70 && chance(.25)) d.stage = Math.min(4, d.stage + 1);
      if (score < 20 && chance(.2)) d.stage = Math.max(-1, d.stage - 1);
      if (d.stage < 0 && chance(.1)) d.stage = 0;
      if (d.lord.greed > 7 && chance(.1)) { d.mood = clamp(d.mood - 5, 0, 100); d.log.push({ day: G.day, text: d.lord.name + ' 영주가 세금을 더 걷었다' }); }
      if (d.lord.moral > 7 && chance(.1)) { d.mood = clamp(d.mood + 3, 0, 100); d.log.push({ day: G.day, text: d.lord.name + ' 영주가 길을 닦았다' }); }
      if (d.captain.moral < 3 && chance(.08)) { d.order = clamp(d.order - 6, 0, 100); d.log.push({ day: G.day, text: d.captain.name + ' 경비대장이 뇌물을 받고 눈감았다' }); }
      d.log = d.log.slice(-12);
    });
    return lines;
  };
  window.devAct = function (id, what) {
    var d = devCity(id); if (!d) return { ok: false, msg: '도시가 없다' };
    if (what === 'road') { if (G.gold < 80) return { ok: false, msg: '금화가 모자란다' }; gold(-80); d.road++; d.trade = clamp(d.trade + 6, 0, 100); d.mood = clamp(d.mood + 3, 0, 100); }
    else if (what === 'taxcut') { if (G.gold < 60) return { ok: false, msg: '금화가 모자란다' }; gold(-60); d.taxCut++; d.mood = clamp(d.mood + 8, 0, 100); d.trade = clamp(d.trade + 2, 0, 100); }
    else if (what === 'defend') { if (G.gold < 50) return { ok: false, msg: '금화가 모자란다' }; gold(-50); d.defended++; d.order = clamp(d.order + 10, 0, 100); d.mood = clamp(d.mood + 4, 0, 100); }
    else if (what === 'market') { if (G.gold < 100) return { ok: false, msg: '금화가 모자란다' }; gold(-100); d.trade = clamp(d.trade + 9, 0, 100); }
    else if (what === 'expose') {
      d.captain.moral = Math.min(10, d.captain.moral + 2); d.order = clamp(d.order + 5, 0, 100);
      d.log.push({ day: G.day, text: '경비대장의 부정이 드러나 물러났다' });
    }
    d.log.push({ day: G.day, text: { road: '길을 닦았다', taxcut: '세금을 깎아 주었다', defend: '습격을 막았다', market: '시장을 열었다', expose: '부정을 고발했다' }[what] || what });
    return { ok: true, msg: '마을이 조금 달라졌다' };
  };
  window.devFacts = function () {
    var D = devInit(), st = { 촌락: 0, 마을: 0, 큰마을: 0, 도시: 0, 대도시: 0, 폐허: 0 };
    Object.keys(D.cities).forEach(function (id) { var d = D.cities[id]; if (d.stage < 0) st.폐허++; else st[['촌락', '마을', '큰마을', '도시', '대도시'][d.stage]]++; });
    return { cities: Object.keys(D.cities).length, stages: st };
  };

  /* ── 화면: 내 마을 ────────────────────────── */
  function head(t) { return '<div class="pad"><div class="sechead"><span>' + t + '</span></div>'; }
  function bar(v, c) { return '<span style="display:inline-block;width:60px;height:6px;background:#2a231c;border-radius:3px;vertical-align:middle"><span style="display:block;width:' + clamp(v, 0, 100) + '%;height:6px;background:' + (c || '#c9a15a') + ';border-radius:3px"></span></span>'; }
  VIEWS.town = function (sc) {
    var T = townInit();
    if (!T.found) { renderTownFound(sc); return; }
    var vis = townVisible(), qs = T.demands.filter(function (q) { return q.status === '대기'; });
    var paths = townPathList();
    sc.innerHTML = head('내 마을 · ' + T.name) +
      '<div class="card"><div class="row between"><h3>' + T.name + ' · ' + (STAGES[T.stage] || '터') + '</h3><span class="pill ' + (T.recognized.status === '없음' ? 'hot' : '') + '">' + (T.recognized.status === '없음' ? '장부에 없음' : T.recognized.status) + '</span></div>' +
      '<div class="small">' + (REG[T.region] ? REG[T.region].name : T.region) + ' · ' + (window.KINGDOMS ? (KINGDOMS.filter(function (k) { return k.id === T.kingdom; })[0] || {}).name || '' : '') + ' · ' + T.char + (T.foreign ? ' · 국경 밖' : '') + '</div>' +
      '<div class="small">사람 ' + T.pop + ' · 기분 ' + Math.round(T.mood) + ' ' + bar(T.mood, '#7fb069') + ' · 치안 ' + Math.round(T.order) + ' ' + bar(T.order, '#c9a15a') + '</div>' +
      '<div class="small">곡식 ' + Math.round(T.food) + ' · 건강 ' + Math.round(T.health) + ' · 민병 ' + (T.militia || 0) + ' · 금고 ' + (T.gold || 0) + '금화</div>' +
      '<div class="small">눈에 띄는 정도 ' + vis + ' · 압박 ' + T.pressure + '단계 · ' + townPressureName(T.pressure) + '</div>' +
      '<div class="small">세금 ' + T.tax + '% · 나라에 바치는 몫 ' + (T.recognized.taxRate || 0) + '% · 징집 ' + (T.recognized.levy || 0) + '%</div>' +
      (T.recognized.note ? '<div class="okbox mt6">' + T.recognized.note + '</div>' : '') + '</div>' +

      (qs.length ? '<div class="sechead"><span>영주와 나라의 요구</span></div>' + qs.map(function (q) {
        return '<div class="card"><div class="row between"><h3>' + q.title + '</h3><span class="pill">' + q.fromName + '</span></div>' +
          '<div class="small">“' + q.text + '”</div><div class="small">요구 · ' + q.ask + '</div>' +
          '<div class="grid2 mt6"><button class="btn gold" onclick="A(\'townAnswer\',\'' + q.id + '\',1)">받아들인다</button><button class="btn" onclick="A(\'townAnswer\',\'' + q.id + '\',0)">거절한다</button></div></div>';
      }).join('') : '') +

      '<div class="card"><h3>요구를 미루는 길</h3><div class="small">백성을 아끼는 관리·이주자의 옛 영주·경쟁 세력은 내 편이 될 수 있다.</div>' +
      '<button class="btn wide mt6" onclick="A(\'townFriend\')">도움을 청한다 (압박 낮추기)</button>' +
      '<button class="btn wide mt6" onclick="A(\'townMilitia\')">민병을 세운다 (40금화)</button></div>' +

      '<div class="sechead"><span>인정받는 길</span></div>' +
      '<div class="card"><div class="small">어느 길을 택하느냐에 따라 세금·징집·보호·자유가 달라진다.</div>' +
      paths.map(function (x) {
        return '<div class="row between mt6"><span>' + x.p.n + (x.done ? ' · 택함' : '') + '<br><span class="small">' + x.p.text + '</span>' + (!x.can && !x.done ? '<br><span class="small hot">' + x.why + '</span>' : '') + '</span>' +
          '<button class="btn sm" ' + (!x.can || x.done ? 'disabled' : 'onclick="A(\'townPath\',\'' + x.p.id + '\')"') + '>택한다</button></div>';
      }).join('') + '</div>' +

      '<div class="sechead"><span>짓기</span></div>' +
      '<div class="card"><div class="small">나무 ' + T.res.wood + ' · 돌 ' + T.res.stone + ' · 광석 ' + T.res.ore + ' · 곡식 ' + T.res.grain + '</div>' +
      '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'townGather\',\'wood\')">나무 모으기</button><button class="btn sm" onclick="A(\'townGather\',\'stone\')">돌 모으기</button><button class="btn sm" onclick="A(\'townGather\',\'ore\')">광석 캐기</button><button class="btn sm" onclick="A(\'townGather\',\'grain\')">곡식 거두기</button><button class="btn sm" onclick="A(\'townRaidNow\')">습격을 막는다</button><button class="btn sm" onclick="A(\'townRename\')">이름을 고친다</button></div></div>' +
      BUILD.map(function (b) {
        return '<div class="card"><div class="row between"><h3>' + b.n + ' · ' + (T.b[b.id] || 0) + '</h3><span class="pill">' + objText(b.cost) + '</span></div><div class="small">' + b.desc + '</div>' +
          '<button class="btn sm mt6" onclick="A(\'townBuild\',\'' + b.id + '\')">짓는다</button></div>';
      }).join('') +

      '<div class="card"><h3>사람들</h3><div class="small">충성하는 사람 ' + T.loyal + ' · 떠난 집 ' + T.left + ' · 밀고한 사람 ' + T.inform + ' · 새로 온 사람 ' + T.settlers + '</div>' +
      '<div class="small">압박이 오래가면 떠나는 자·밀고하는 자·끝까지 남는 자가 갈린다.</div></div>' +
      '<div class="card"><h3>기록</h3>' + (T.hist.length ? T.hist.slice(-8).reverse().map(function (h) { return '<div class="small mb6">' + h.day + '일째 · ' + h.text + '</div>'; }).join('') : '<div class="small">아직 기록이 없다</div>') + '</div>' +
      '<button class="btn ghost wide mt10" onclick="go(\'village\')">마을로 돌아간다</button></div>';
  };
  function objText(o) { var a = []; for (var k in o) a.push((MATNAME[k] || k) + ' ' + o[k]); return a.join(' · '); }

  function renderTownFound(sc) {
    var O = townFoundOptions(G.place);
    sc.innerHTML = head('내 마을 세우기') +
      bgHtml(G.place, '터를 고른다') +
      '<div class="card"><h3>' + (REG[G.place] ? REG[G.place].name : G.place) + '</h3>' +
      '<div class="small">' + O.kingdom.name + ' · ' + O.kingdom.form + ' · 영주 ' + O.lord.name + '</div>' +
      '<div class="small">' + O.stance.text + '</div>' +
      '<div class="small">' + O.stuff.why + (O.foreign ? ' · 내 나라 밖이다' : '') + '</div></div>' +
      '<div class="sechead"><span>어떻게 세울 것인가</span></div>' +
      O.methods.map(function (m) {
        return '<div class="card"><div class="row between"><h3>' + m.n + '</h3><span class="pill">' + (Object.keys(m.cost).length ? objText(m.cost) : '돈 안 듦') + '</span></div><div class="small">' + m.desc + '</div>' +
          '<button class="btn wide mt6" onclick="A(\'townFound\',\'' + m.id + '\')">이렇게 세운다</button></div>';
      }).join('') +
      '<div class="card"><h3>영주가 모를 수도 있다</h3><div class="small">깊은 산·골짜기·숲속 아주 작은 마을은 장부에 없이 살아간다. 그런 곳은 「숨은 마을」 화면에서 만난다.</div>' +
      '<button class="btn wide mt6" onclick="go(\'hidden\')">숨은 마을을 찾아간다</button></div>' +
      '<button class="btn ghost wide mt10" onclick="go(\'village\')">돌아간다</button>';
  }

  ACT.townFound = function (method) {
    var r = townFound(method);
    toast(r.msg); render();
  };
  ACT.townAnswer = function (qid, yes) { var r = townDemandAnswer(qid, !!yes); toast(r.msg); render(); };
  ACT.townBuild = function (id) { var r = townBuild(id); toast(r.msg); render(); };
  ACT.townGather = function (w) { var r = townGather(w); toast(r.msg); render(); };
  ACT.townPath = function (id) { var r = townPathTake(id); toast(r.msg); render(); };
  ACT.townFriend = function () { var r = townAskFriend(); toast(r.msg); render(); };
  ACT.townMilitia = function () { var r = townMilitia(); toast(r.msg); render(); };
  ACT.townRaidNow = function () { var r = townRaid(1 + (Math.random() < .3 ? 1 : 0)); toast(r.msg); render(); };
  ACT.townRename = function () { var T = townInit(); T.name = pick(NAME_A) + ' ' + pick(NAME_B); toast('마을 이름을 ' + T.name + '(으)로 고쳤다'); render(); };

  /* ── 화면: 기존 마을 발전 ──────────────────── */
  VIEWS.realmdev = function (sc) {
    devDay();
    var D = devInit(), ids = Object.keys(D.cities);
    var cities = window.makeCities ? makeCities() : [];
    for (var i = 0; i < cities.length && ids.length < 12; i++) { var c = cities[(i * 5) % cities.length]; if (!D.cities[c.id]) { devCity(c.id); ids.push(c.id); } }
    sc.innerHTML = head('마을과 영지의 발전') +
      '<div class="small">영주·경비대장·세리·상인의 능력과 도덕에 따라 마을이 커지거나 쇠한다. 내가 길을 닦고 세금을 깎으면 방향이 바뀐다.</div>' +
      ids.slice(0, 12).map(function (id) {
        var d = D.cities[id]; if (!d) return '';
        return '<div class="card"><div class="row between"><h3>' + d.name + ' · ' + devStageName(d.stage) + '</h3><span class="pill ' + (d.stage <= 0 ? 'hot' : '') + '">' + (d.stage < 0 ? '폐허' : '사람 ' + d.pop) + '</span></div>' +
          '<div class="small">영주 ' + d.lord.name + ' · 능력 ' + d.lord.ability + ' · 도덕 ' + d.lord.moral + ' · 탐욕 ' + d.lord.greed + '</div>' +
          '<div class="small">경비대장 ' + d.captain.name + ' · 세리 탐욕 ' + d.taxman.greed + ' · 상인 능력 ' + d.merchant.ability + '</div>' +
          '<div class="small">치안 ' + Math.round(d.order) + ' · 민심 ' + Math.round(d.mood) + ' · 교역 ' + Math.round(d.trade) + '</div>' +
          '<div class="grid3 mt6"><button class="btn sm" onclick="A(\'devAct\',\'' + id + '\',\'road\')">길 닦기</button><button class="btn sm" onclick="A(\'devAct\',\'' + id + '\',\'taxcut\')">감세</button><button class="btn sm" onclick="A(\'devAct\',\'' + id + '\',\'defend\')">습격 막기</button><button class="btn sm" onclick="A(\'devAct\',\'' + id + '\',\'market\')">시장 열기</button><button class="btn sm" onclick="A(\'devAct\',\'' + id + '\',\'expose\')">부정 고발</button></div>' +
          (d.log.length ? '<div class="small mt6">' + d.log.slice(-2).map(function (l) { return l.day + '일째 · ' + l.text; }).join('<br>') + '</div>' : '') + '</div>';
      }).join('') +
      '<button class="btn ghost wide mt10" onclick="go(\'village\')">돌아간다</button>';
  };
  ACT.devAct = function (id, w) { var r = devAct(id, w); toast(r.msg); render(); };

  window.townFacts = function () {
    var T = townInit();
    return { found: T.found, stage: T.stage, pop: T.pop, pressure: T.pressure, visible: townVisible(), status: T.recognized.status, demands: T.demands.length, left: T.left, inform: T.inform, loyal: T.loyal, dev: devFacts() };
  };
})();
