/* ── 사람이 사는 세계: 주민 · 하루 · 지갑 · 목표 · 소문 ───────── */
(function () {
  var SUR = ['김', '이', '박', '최', '정', '강', '조', '윤', '장', '임', '한', '오', '서', '신', '권', '황', '안', '송', '전', '홍', '유', '고', '문', '손', '양', '배', '백', '허', '남', '심'];
  var GIV = ['돌이', '순이', '만복', '덕수', '영자', '말순', '철수', '금례', '상돌', '복순', '재석', '미란', '동식', '옥분', '기철', '순임', '병구', '정례', '태식', '화심', '봉수', '금순', '창수', '영숙', '두식', '말자', '성복', '연이', '갑수', '춘자', '인수', '복녀', '재동', '미숙', '원식', '순덕'];
  var TRAITS = [
    ['입이 가볍다', '말이 적다'], ['겁이 많다', '대담하다'], ['인정이 많다', '냉정하다'], ['욕심이 많다', '베푸는 편이다'],
    ['부지런하다', '게으르다'], ['고집이 세다', '유순하다'], ['의심이 많다', '잘 믿는다'], ['명예를 중히 여긴다', '실리를 챙긴다']
  ];
  var DESIRE = ['빚을 갚고 싶다', '아이를 학교에 보내고 싶다', '가게를 넓히고 싶다', '잃어버린 가족을 찾고 싶다', '남에게 인정받고 싶다', '조용히 살고 싶다', '한몫 크게 잡고 싶다', '영주에게 이름을 알리고 싶다', '아내와 다시 살고 싶다', '전쟁에서 돌아온 아들을 보고 싶다'];
  var FEAR = ['세금이 오르는 것', '전쟁이 나는 것', '병이 도는 것', '빚쟁이가 찾아오는 것', '가게가 문을 닫는 것', '자식을 잃는 것', '영주의 눈밖에 나는 것', '도적이 드는 것'];
  var SECRET = ['몰래 도둑질을 했다', '영주에게 빚이 있다', '남의 아이를 키우고 있다', '전쟁에서 도망친 적이 있다', '금을 숨겨 두었다', '다른 신을 믿는다', '형제와 연락을 끊었다', '밤에 몰래 약초를 캔다', '귀족의 사생아다', '남의 땅에 불을 냈다'];
  var SPEECH = ['말끝을 흐린다', '손을 비빈다', '한숨을 자주 쉰다', '웃으면서 말한다', '눈을 마주치지 않는다', '목소리가 크다', '말이 빠르다', '어려운 말을 쓴다'];
  var PLACES = { 'village': ['마을 광장', '시장', '우물가', '신전 앞', '주점', '밭'], 'domain': ['성문', '광장', '대장간', '여관', '성벽'], 'port': ['부두', '시장', '등대', '주점', '창고'], 'capital': ['왕궁 앞', '대시장', '신전', '도서관', '경비대 본부'] };
  var JOBS_HERE = {
    'village': ['농부', '소작농', '머슴', '목동', '대장장이', '제분업자', '제빵사', '주점 주인', '여관 주인', '사제', '약초꾼', '재봉사', '목수', '경비병', '행상', '이발사', '묘지기', '나무꾼'],
    'domain': ['대장장이', '갑옷장이', '경비병', '세리', '서기관', '상인', '마부', '제빵사', '여관 주인', '사제', '치유사', '광부', '곡물 상인', '재판관', '집행관', '무기 상인', '말 장수', '약사'],
    'port': ['어부', '선원', '조타수', '뱃사공', '생선 장수', '소금 상인', '항해사', '밀수업자', '주점 주인', '여관 주인', '잡화상', '짐꾼', '경비병', '등대지기', '배 만드는 사람', '돛 만드는 사람', '해적', '환전상'],
    'capital': ['서기관', '회계사', '상인', '보석세공사', '금세공사', '재판관', '외교관', '사서', '선생', '마법사', '연금술사', '경비병', '경비대장', '주교', '신탁관', '경매인', '감정사', '대부업자']
  };
  var NAMES = {};
  var N = {};
  var RUM = [];

  window.livingInit = function () {
    if (!G.live) G.live = {};
    var L = G.live;
    if (!L.npc) L.npc = {};
    if (!L.rum) L.rum = [];
    if (L.talked === undefined) L.talked = 0;
    if (L.seq === undefined) L.seq = 0;
    if (!L.said) L.said = {};
    if (L.booted) return L;
    L.booted = 1;
    // 지역마다 주민을 만든다
    Object.keys(JOBS_HERE).forEach(function (rg) {
      JOBS_HERE[rg].forEach(function (jb, i) {
        for (var k = 0; k < 2; k++) makeNpc(rg, jb, k);
      });
    });
    // 가족·친구·원수 관계
    var ids = Object.keys(L.npc);
    for (var i = 0; i < ids.length; i += 3) {
      var a = L.npc[ids[i]], b = L.npc[ids[i + 1]], c = L.npc[ids[i + 2]];
      if (a && b) { a.rel[b.id] = pick(['친구', '이웃', '동업']); b.rel[a.id] = a.rel[b.id]; }
      if (a && c) { a.rel[c.id] = pick(['원수', '경쟁', '빚']); c.rel[a.id] = a.rel[c.id]; }
      if (c && b && chance(.3)) { b.rel[c.id] = '가족'; c.rel[b.id] = '가족'; }
    }
    return L;
  };
  function makeNpc(rg, job, k) {
    var L = G.live;
    L.seq++;
    var id = 'p' + L.seq;
    var name;
    do { name = pick(SUR) + pick(GIV); } while (Object.keys(L.npc).some(function (x) { return L.npc[x].name === name; }));
    var tr = TRAITS.map(function (t) { return pick(t); });
    var jb = window.jobByName ? jobByName(job) : null;
    var wallet = 30 + rnd(180);
    var npc = {
      id: id, name: name, job: job, region: rg, home: pick(PLACES[rg] || ['집']), work: (jb && jb.group === '농업') ? '밭' : (jb && jb.group === '금속') ? '대장간' : (jb && jb.group === '식품') ? '부엌' : (jb && jb.group === '교역') ? '시장' : (jb && jb.group === '해상') ? '부두' : '일터',
      family: [], wallet: wallet, income: 8 + rnd(26), debt: chance(.3) ? 20 + rnd(120) : 0,
      traits: { 말버릇: tr[0], 겁: tr[1], 인정: tr[2], 욕심: tr[3], 부지런: tr[4], 고집: tr[5], 의심: tr[6], 명예: tr[7] },
      desire: pick(DESIRE), fear: pick(FEAR), secret: pick(SECRET), speech: pick(SPEECH),
      mood: 40 + rnd(45), health: 70 + rnd(30), age: 16 + rnd(58),
      gold: wallet, stat: { 힘: 4 + rnd(12), 민첩: 4 + rnd(12), 지혜: 4 + rnd(12), 매력: 4 + rnd(12), 검술: rnd(10), 궁술: rnd(10), 마법: rnd(8), 설득: rnd(10), 사냥: rnd(10), 지휘: rnd(8), 상술: rnd(12) },
      exp: 0, tier: 1, goal: '', act: '', actAt: 0, rel: {}, mem: [], lastLine: '', seen: 0, moved: 0, gone: 0, closed: 0
    };
    if (job === '제빵사' || job === '주점 주인' || job === '여관 주인' || job === '대장장이' || job === '상인' || job === '잡화상') npc.shop = 1;
    npc.goal = npcGoalFor(npc);
    L.npc[id] = npc;
    return npc;
  }
  function npcGoalFor(n) {
    if (n.debt > 60) return '빚을 갚는다';
    if (n.traits.욕심 === '욕심이 많다') return '돈을 모아 가게를 넓힌다';
    if (n.traits.명예 === '명예를 중히 여긴다') return '영주에게 이름을 알린다';
    if (n.age > 55) return '자식에게 일을 물려준다';
    return n.desire;
  }
  window.npcById = function (id) { livingInit(); return G.live.npc[id]; };
  window.npcsIn = function (region) {
    livingInit();
    var h = G.hour, out = [];
    for (var id in G.live.npc) {
      var n = G.live.npc[id];
      if (n.region !== region || n.gone) continue;
      out.push(n);
    }
    return out;
  };
  /* 시간대별 자리 */
  window.npcPlace = function (n) {
    if (n.shop && n.closed) return '닫힌 가게 앞';
    var h = G.hour;
    if (h < 5) return '집';
    if (h < 7) return n.job === '제빵사' ? '부엌' : '집 앞';
    if (h < 12) return n.work;
    if (h < 13) return '식탁';
    if (h < 18) return n.work;
    if (h < 20) return '시장 거리';
    if (h < 23) return '주점';
    return '집';
  };
  window.npcHereNow = function (region) {
    return npcsIn(region).filter(function (n) {
      var p = npcPlace(n);
      return /있다|일터|부엌|시장|밭|부두|대장간|가게|광장|주점|식탁|집 앞/.test(p);
    });
  };
  window.npcMoodText = function (n) {
    if (n.health < 35) return '얼굴이 수척하다';
    if (n.mood > 75) return '기분이 좋아 보인다';
    if (n.mood > 50) return '평소와 같다';
    if (n.mood > 30) return '요즘 지쳐 보인다';
    return '말이 없고 눈이 내려가 있다';
  };
  window.npcWealthText = function (n) {
    if (n.closed) return '가게 문이 닫혀 있다';
    if (n.gold > 400) return '형편이 넉넉해 보인다';
    if (n.gold > 150) return '그럭저럭 산다';
    if (n.gold > 40) return '요즘 쪼들린다';
    return '사정이 어려워 보인다';
  };
  window.npcRelText = function (n) {
    var p = G.live.npc;
    var out = [];
    for (var id in n.rel) { if (p[id]) out.push(p[id].name + '와 ' + n.rel[id]); }
    return out.slice(0, 3).join(' · ') || '아는 사람이 드물다';
  };

  /* 목표에서 행동을 거꾸로 정한다 */
  window.npcPlan = function (n) {
    var s = n.stat, best = '지혜', bv = -1;
    ['힘', '민첩', '지혜', '매력', '검술', '궁술', '마법', '설득', '사냥', '지휘', '상술'].forEach(function (k) { if (s[k] > bv) { bv = s[k]; best = k; } });
    var act = '';
    if (n.goal.indexOf('빚') >= 0) act = best === '상술' ? '값을 올려 물건을 팔고 있다' : best === '사냥' ? '빚을 갚으려 사냥을 나간다' : '품삯이 센 일을 찾고 있다';
    else if (n.goal.indexOf('가게') >= 0) act = '헐값에 물건을 사 모으고 있다';
    else if (n.goal.indexOf('알린다') >= 0) act = '영주에게 바칠 일감을 찾고 있다';
    else if (n.goal.indexOf('물려') >= 0) act = '자식에게 일을 가르치고 있다';
    else if (n.goal.indexOf('찾고') >= 0) act = '소문을 모아 사람을 찾고 있다';
    else if (best === '검술' || best === '힘') act = '싸울 일을 찾아 주변을 살핀다';
    else if (best === '상술') act = '장에 나가 값을 비교하고 있다';
    else if (best === '사냥') act = '숲에서 사냥감을 찾고 있다';
    else if (best === '마법') act = '책을 펴고 주문을 외우고 있다';
    else if (best === '설득') act = '사람들 사이를 다니며 말을 건다';
    else act = '제 일을 하고 있다';
    n.act = act;
    return act;
  };
  /* 하루: 지갑·성장·목표·가게 */
  window.npcDay = function () {
    var L = livingInit(), h = G.day, lines = [];
    for (var id in L.npc) {
      var n = L.npc[id];
      if (n.gone) continue;
      npcPlan(n);
      var earn = Math.round(n.income * (0.8 + Math.random() * 0.5) * (G.season === '겨울' ? .8 : G.season === '가을' ? 1.15 : 1));
      if (n.closed) earn = Math.round(earn * .1);
      var spend = Math.round(4 + rnd(8) + (G.weather === '비' || G.weather === '눈' ? 1 : 0));
      n.gold += earn - spend;
      n.mood = clamp(n.mood + (n.gold > 120 ? 1 : -1), 10, 95);
      // 성장: 하는 일에 따라
      var gk = n.act.indexOf('사냥') >= 0 ? '사냥' : n.act.indexOf('값') >= 0 ? '상술' : n.act.indexOf('주문') >= 0 ? '마법' : n.act.indexOf('말') >= 0 ? '설득' : n.act.indexOf('싸') >= 0 ? '검술' : '지혜';
      n.exp += 1 + rnd(3);
      if (n.exp > 10 + n.tier * 12) { n.exp = 0; n.stat[gk] = clamp(n.stat[gk] + 1, 1, 30); n.tier++; if (n.tier === 3) lines.push(n.name + '이(가) ' + gk + '에 눈을 떴다'); }
      if (n.age > 55 && chance(.08)) n.stat.힘 = Math.max(1, n.stat.힘 - 1);
      if (n.health < 40) n.stat.힘 = Math.max(1, n.stat.힘 - 1);
      // 빚
      if (n.debt > 0) { n.debt = Math.round(n.debt * 1.01); if (n.gold > 0 && chance(.5)) { var pay = Math.min(n.gold, Math.round(n.debt * .2) + 2); n.gold -= pay; n.debt = Math.max(0, n.debt - pay); } }
      if (n.debt > 0 && n.gold < 10 && chance(.05)) { n.debt += 20; lines.push(n.name + '이(가) 빚을 더 졌다'); }
      // 파산: 가게를 닫고, 이사
      if (n.shop && n.gold < -30) { n.closed = 1; lines.push(n.name + '의 가게가 문을 닫았다'); }
      if (n.gold < -80 && chance(.2)) { n.gone = 1; lines.push(n.name + '이(가) 마을을 떠났다'); }
      // 돈이 생기면 술을 산다 (다른 사람 지갑으로 간다)
      if (!n.closed && n.gold > 60 && chance(.35)) {
        var barkeep = null;
        for (var q in L.npc) { var b = L.npc[q]; if (b.region === n.region && b.job === '주점 주인' && !b.gone) { barkeep = b; break; } }
        if (barkeep) { var dk = 1 + rnd(3); n.gold -= dk; barkeep.gold += dk; }
      }
      // 목표를 이뤘거나 좌절되면 새 목표
      if (n.debt === 0 && n.goal === '빚을 갚는다') { n.goal = npcGoalFor(n); lines.push(n.name + '이(가) 빚을 다 갚고 새 목표를 세웠다'); }
      n.actAt = h;
    }
    // 소문 전달
    rumorDay();
    if (lines.length) { L.dayLines = lines; G.live.lastLines = lines; }
    return lines;
  };
  window.npcStatText = function (n) {
    return ['힘', '민첩', '지혜', '매력', '검술', '궁술', '마법', '설득', '사냥', '지휘', '상술'].map(function (k) { return k + ' ' + n.stat[k]; }).join(' · ');
  };

  /* 소문: 하루~열흘, 때를 미리 정하지 않는다 */
  window.queueRumor = function (text, weight, opt) {
    var L = livingInit(); opt = opt || {};
    var w = weight || 1, copies = [];
    var n = 1 + (w >= 2 ? 1 : 0);
    for (var i = 0; i < n; i++) {
      if (chance(0.12 + Math.min(.35, w * .08))) continue; // 아예 사라진다
      var delay = 1 + rnd(10) + (w >= 2 ? rnd(4) : 0);
      var target = opt.target || (chance(.55) ? '나' : pick(['상인', '영주', '경비대장', '사제', '이웃']));
      copies.push({ text: text, due: G.day + delay, made: G.day, weight: w, target: target, from: opt.from || '어딘가', told: 0 });
    }
    L.rum = L.rum.concat(copies);
    return copies;
  };
  window.distortRumor = function (t) {
    var forms = [
      function (x) { return x.replace(/하루/g, '사흘'); },
      function (x) { return x.replace(/조금/g, '아주 많이'); },
      function (x) { return x + ' …라는 말도 있다'; },
      function (x) { return x.replace(/한 명/g, '여럿'); },
      function (x) { return '듣기로는 ' + x; }
    ];
    return pick(forms)(t);
  };
  function rumorDay() {
    var L = livingInit();
    var due = L.rum.filter(function (r) { return !r.told && r.due <= G.day; });
    due.forEach(function (r) {
      r.told = 1;
      if (chance(.2)) { r.text = distortRumor(r.text); r.changed = 1; }
      if (r.target === '나') {
        G.live.rumHeard = G.live.rumHeard || [];
        G.live.rumHeard.push({ day: G.day, text: r.text, changed: !!r.changed });
        if (G.live.rumHeard.length > 20) G.live.rumHeard.shift();
        if (UI.view === 'village' || UI.view === 'worldmap') toast('소문이 돌아왔다 · ' + r.text);
      } else {
        // 다른 사람에게 붙는다
        var npcs = Object.keys(L.npc).map(function (id) { return L.npc[id]; }).filter(function (x) { return !x.gone; });
        if (npcs.length) { var t = pick(npcs); t.mood = clamp(t.mood - 3, 5, 95); }
      }
    });
  }
  window.rumorInfo = function () {
    var L = livingInit();
    var today = L.rum.filter(function (r) { return r.told && r.due === G.day; });
    return { pending: L.rum.filter(function (r) { return !r.told; }).length, dueToday: today, heard: L.rumHeard || [] };
  };

  /* 플레이어가 한 일이 소문이 된다 */
  window.playerDeed = function (text, weight, opt) {
    var list = queueRumor(text, weight, opt);
    return list;
  };

  /* 대화: 상황에 따라 달라진다 */
  window.npcTalk = function (id) {
    livingInit();
    var n = G.live.npc[id]; if (!n) return { ok: false, msg: '사람을 찾지 못했다' };
    G.live.talked++;
    n.seen++;
    var h = G.hour, pl = npcPlace(n);
    var greet = h < 7 ? '이른데 벌써 나왔소.' : h < 12 ? '아침 장은 어땠소?' : h < 18 ? '해가 따갑소.' : h < 22 ? '하루 일이 끝났소.' : '밤에 무슨 일이오?';
    if (G.weather === '비') greet = '비가 와서 일이 꼬이오.';
    if (G.weather === '눈') greet = '눈이 와서 손이 시리오.';
    var jobLine = '';
    var jb = window.jobByName ? jobByName(n.job) : null;
    if (jb) jobLine = jb.out + ' 이야기라면 ' + (n.mood > 50 ? '요즘은 그럭저럭 되오.' : '요즘은 신통찮소.');
    var moodLine = n.mood > 70 ? '그래도 오늘은 기분이 좋소.' : n.mood > 45 ? '' : '요즘은 숨이 막히오.';
    var desireLine = chance(.5) ? '사실은 ' + n.desire + '.' : '';
    var fearLine = chance(.35) ? '요즘은 ' + n.fear + ' 걱정이오.' : '';
    var secretLine = (n.seen > 2 && chance(.2)) ? '…이 말은 아무에게도 하지 마시오. ' + n.secret + '.' : '';
    var wealth = npcWealthText(n);
    var parts = [greet];
    if (pl !== '집') parts.push('지금은 ' + pl + '에 있소.');
    parts.push(jobLine);
    if (moodLine) parts.push(moodLine);
    if (desireLine) parts.push(desireLine);
    if (fearLine) parts.push(fearLine);
    if (secretLine) parts.push(secretLine);
    parts.push(wealth + '.');
    // 최근 소문
    var rh = (G.live.rumHeard || []);
    if (rh.length && chance(.4)) parts.push('요즘 들리는 말이 있는데, ' + rh[rh.length - 1].text + '.');
    // 하루 일과
    var day = window.jobDay ? jobDay(n.job) : [];
    if (day.length && chance(.3)) parts.push('아침에는 ' + day[1] + '.');
    var text = parts.filter(Boolean).join(' ');
    // 같은 말 반복 피하기
    var key = id + ':' + text;
    if (G.live.said[key] && chance(.5)) text = parts[0] + ' ' + (moodLine || '오늘은 별일 없소.') + ' ' + wealth + '.';
    G.live.said[key] = 1;
    n.lastLine = text;
    // 관계·기억
    if (!n.mem) n.mem = [];
    n.mem.push({ day: G.day, what: '내가 말을 걸었다' });
    if (n.mem.length > 12) n.mem.shift();
    n.mood = clamp(n.mood + 2, 5, 95);
    return { ok: true, npc: n, text: text, place: pl };
  };

  /* 사고팔기: 지갑이 실제로 오간다 */
  window.npcBuyFrom = function (id, itemId, n) {
    livingInit();
    var npc = G.live.npc[id], it = ITEMS[itemId]; n = n || 1;
    if (!npc || !it) return { ok: false, msg: '거래할 수 없다' };
    var price = Math.max(1, Math.round(((it.price || 10) * (1 + (npc.stat.상술 || 0) * .01) * (npc.closed ? 1.5 : 1))));
    if (G.gold < price * n) return { ok: false, msg: '금화가 모자란다 (' + price * n + ' 필요)' };
    if (npc.gold < 0 && npc.closed) return { ok: false, msg: '가게 문이 닫혀 있다' };
    gold(-price * n); npc.gold += price * n;
    addItem(itemId, n);
    npc.mood = clamp(npc.mood + 3, 5, 95);
    // 제빵사가 번 돈으로 저녁 술을 산다
    if (npc.job === '제빵사' && chance(.7)) {
      for (var q in G.live.npc) { var b = G.live.npc[q]; if (b.region === npc.region && b.job === '주점 주인' && !b.gone) { var dk = 1 + rnd(2); npc.gold -= dk; b.gold += dk; break; } }
    }
    return { ok: true, price: price, msg: npc.name + '에게서 ' + it.name + ' ' + n + '개를 ' + (price * n) + '금화에 샀다' };
  };
  window.npcGift = function (id, amount) {
    livingInit();
    var npc = G.live.npc[id];
    if (!npc) return { ok: false, msg: '사람을 찾지 못했다' };
    if (G.gold < amount) return { ok: false, msg: '금화가 모자란다' };
    gold(-amount); npc.gold += amount; npc.mood = clamp(npc.mood + 10, 5, 95);
    npc.mem.push({ day: G.day, what: '내가 ' + amount + '금화를 주었다' });
    if (npc.debt > 0) npc.debt = Math.max(0, npc.debt - amount);
    playerDeed(npc.name + '이(가) 낯선 이에게 돈을 받았다', 1, { from: npc.name });
    return { ok: true, msg: npc.name + '의 형편이 조금 나아졌다' };
  };
  window.npcRecall = function (n) {
    return (n.mem || []).slice(-4).map(function (m) { return m.what; });
  };
  window.livingFacts = function () {
    var L = livingInit(), closed = 0, gone = 0, rich = 0;
    for (var id in L.npc) { var n = L.npc[id]; if (n.closed) closed++; if (n.gone) gone++; if (n.gold > 200) rich++; }
    return { npcs: Object.keys(L.npc).length, closed: closed, gone: gone, rich: rich, talked: L.talked, rumors: L.rum.length, heard: (L.rumHeard || []).length };
  };
  /* 주민 사연: 손으로 쓴 것 */
  var STORY_LINES = [
    ['빚에 쫓기는 제빵사', '화덕은 뜨거운데 마음은 차갑다. 빚쟁이가 매달 초에 온다.', '빵을 많이 사 주면 빚을 조금 갚는다.'],
    ['아들이 전쟁에 나간 목동', '아들이 돌아오지 않았다. 매일 성문 쪽을 본다.', '전쟁 소식을 전해 주면 울면서 고맙다고 한다.'],
    ['눈이 어두워지는 사서', '책을 읽을수록 글자가 흐려진다. 아직 정리할 책이 많다.', '촛불을 사 주면 하루치 책을 더 정리한다.'],
    ['남편을 잃은 세탁부', '빨래를 하면서도 성문 소리를 센다. 남편은 돌아오지 않는다.', '편지를 대신 읽어 주면 손을 잡고 운다.'],
    ['몰래 도둑질하는 머슴', '주인집 곡식을 조금씩 훔쳐 굶는 동생을 먹인다.', '들키면 쫓겨난다. 말리면 동생이 굶는다.'],
    ['약초를 캐는 광부의 딸', '아버지가 갱에서 다쳤다. 약값을 벌려고 밤마다 산에 오른다.', '약초를 사 주면 아버지가 조금 낫는다.'],
    ['빚을 진 주점 주인', '술은 잘 팔리는데 빚이 더 빠르다. 손님이 줄면 문을 닫아야 한다.', '손님을 데려가면 하루 더 버틴다.'],
    ['영주에게 미움받는 사제', '가난한 사람 편에 섰다가 눈밖에 났다. 신전에서 쫓겨날까 두렵다.', '탄원서를 대신 써 주면 신전에 남는다.']
  ];
  window.npcStory = function (n) {
    for (var i = 0; i < STORY_LINES.length; i++) {
      var s = STORY_LINES[i];
      if (n.id.charCodeAt(n.id.length - 1) % STORY_LINES.length === i) return { title: s[0], text: s[1], help: s[2] };
    }
    return null;
  };
  /* 대화 단추 */
  ACT.npcTalk = function (id) {
    var r = npcTalk(id);
    if (!r.ok) { toast(r.msg); return; }
    var n = r.npc, st = npcStory(n);
    modal('<h3>' + n.name + ' · ' + n.job + '</h3>' + (window.portraitHtml ? portraitHtml(portraitOf(n), n.name) : '') + '<p class="lead">' + r.place + ' · ' + npcMoodText(n) + ' · ' + npcWealthText(n) + '</p>' +
      '<p class="lead">“' + esc(r.text) + '”</p>' +
      (st ? '<div class="card"><h3>' + st.title + '</h3><p class="small">' + st.text + '</p><p class="small">' + st.help + '</p></div>' : '') +
      '<div class="small">성장 · ' + npcStatText(n) + ' · ' + n.tier + '단계</div>' +
      '<div class="small">지금 하는 일 · ' + (n.act || '제 일') + ' · 목표 · ' + n.goal + '</div>' +
      '<div class="small">사는 곳 · ' + n.home + ' · 재산 · ' + npcWealthText(n) + ' · ' + npcRelText(n) + '</div>' +
      '<div class="grid2 mt10"><button class="btn" onclick="closeModal();A(\'npcBuyPrompt\',\'' + n.id + '\')">물건을 산다</button><button class="btn" onclick="closeModal();A(\'npcGiftPrompt\',\'' + n.id + '\')">돈을 준다</button></div>' +
      '<button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>');
    render();
  };
  ACT.npcBuyPrompt = function (id) {
    var stock = ['bread', 'potion', 'herb', 'meat', 'fish', 'cloth', 'leather', 'ore', 'salt', 'candle'].filter(function (x) { return ITEMS[x]; });
    modal('<h3>무엇을 사겠는가</h3>' + stock.map(function (x) {
      var it = ITEMS[x], p = Math.max(1, Math.round((it.price || 10)));
      return '<button class="item" style="width:100%" onclick="closeModal();var r=npcBuyFrom(\'' + id + '\',\'' + x + '\',1);toast(r.msg);render()"><span class="ic">·</span><span class="grow"><span class="nm">' + it.name + '</span><span class="ds">' + p + '금화</span></span></button>';
    }).join('') + '<button class="btn ghost wide mt10" onclick="closeModal()">닫기</button>');
  };
  ACT.npcGiftPrompt = function (id) {
    modal('<h3>돈을 준다</h3><p class="lead">10금화 · 50금화 · 100금화</p>' +
      [10, 50, 100].map(function (v) { return '<button class="btn wide mt6" onclick="closeModal();var r=npcGift(\'' + id + '\',' + v + ');toast(r.msg);render()">' + v + '금화</button>'; }).join('') +
      '<button class="btn ghost wide mt10" onclick="closeModal()">그만두기</button>');
  };
})();
