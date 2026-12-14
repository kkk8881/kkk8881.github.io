/* ── v39: 《워테일즈》·《배틀 브라더스》식 직업별 전용 계약 ─────────────
   게시판의 흔한 의뢰와 달리, 직업마다 저마다의 사연·의뢰인·단계가 있는
   '계약'이 붙는다. 세 단계를 마치면 그 직업의 기술 두 가운데 하나를 골라
   몸에 남기고, 직업 숙련과 이름이 함께 오른다.
   · 계약금을 먼저 받고, 기한(6일)을 넘기면 보수가 깎인다.
   · 게시판 '직업 계약' 탭에서 사연·단계·보수·기술을 한눈에 본다. */
(function () {
  'use strict';
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(n) { return Math.round(n || 0).toLocaleString('ko-KR'); }
  var V39J = window.V39J = window.V39J || {};

  var C = {
    warrior: {
      name: '용병단의 시험', client: '용병단 두목 벨', job: '전사', item: ['ore', 3], gold: 240, exp: 120,
      line: '국경의 용병단이 사람을 찾는다. 검을 믿는지, 돈만 밝히는지 시험한다.',
      steps: [
        { n: '들판의 산적을 몰아내라', type: 'kill', target: 'bandit', c: 2, d: '용병단이 지키는 길에 산적이 붙었다. 먼저 와서 증명하란다.' },
        { n: '빼앗긴 짐을 되찾아라', type: 'gather', target: 'leather', c: 3, d: '산적이 턴 짐 속에 값나가는 가죽이 있었다. 그것을 찾아 오면 된다.' },
        { n: '산적들의 우두머리를 꺾어라', type: 'kill', target: 'smuggler', c: 2, d: '두목은 산적을 부리며 국경을 넘는다. 그를 꺾으면 용병단이 이름을 준다.' }
      ],
      tech: [
        { id: 'shield', n: '방패 훈련', add: { def: 2, hp: 4 }, d: '방패를 몸 앞에 세우는 법을 익힌다 · 방어 +2 · 체력 +4' },
        { id: 'swing', n: '큰 휘두르기', add: { atk: 2 }, d: '온몸을 실어 내려치는 법을 익힌다 · 공격 +2' }
      ]
    },
    thief: {
      name: '자물쇠꾼의 부탁', client: '자물쇠꾼 은손', job: '도적', item: ['ironbar', 2], gold: 220, exp: 110,
      line: '값나가는 것을 다루는 이들이 사라진 물건을 찾으려 한다. 손버릇을 보이면 된다.',
      steps: [
        { n: '소매치기들을 쫓아내라', type: 'kill', target: 'bandit', c: 3, d: '시장에 도둑들이 들었다. 다만 남의 물건을 훔치면 안 된다.' },
        { n: '철로 만든 자물쇠를 구해 와라', type: 'gather', target: 'ironbar', c: 2, d: '부탁한 자물쇠를 열려면 같은 철의 열쇠가 필요하단다.' },
        { n: '밀수업자의 창고를 털어라', type: 'kill', target: 'smuggler', c: 2, d: '밀수업자가 창고를 지키고 있다. 들어가서 증거를 가져오면 된다.' }
      ],
      tech: [
        { id: 'nimble', n: '손버릇', add: { agi: 2 }, d: '손끝이 무거워지지 않는다 · 민첩 +2' },
        { id: 'shadow', n: '어둠의 눈', add: { atk: 1, agi: 1 }, d: '어둠 속에서도 윤곽을 본다 · 공격 +1 · 민첩 +1' }
      ]
    },
    merchant: {
      name: '값의 길', client: '길드 중개인 바다손', job: '상인', item: ['silk', 2], gold: 280, exp: 110,
      line: '값이 오르는 자리를 먼저 아는 이가 남는다. 그 길을 함께 열자는 권유다.',
      steps: [
        { n: '값나가는 비단을 구해 와라', type: 'gather', target: 'silk', c: 4, d: '길드가 새 길을 열려면 먼저 좋은 천이 있어야 한단다.' },
        { n: '밀수업자를 잡아 세워라', type: 'kill', target: 'smuggler', c: 2, d: '값을 망치는 이들이 길을 어지럽힌다. 두목을 세우면 길이 깨끗해진다.' },
        { n: '호박을 구해 땅을 굳혀라', type: 'gather', target: 'amber', c: 2, d: '계약서에 찍을 증표가 필요하다. 호박이면 길드가 알아본다.' }
      ],
      tech: [
        { id: 'barter', n: '흥정', add: { agi: 1 }, d: '값을 깎고 부르는 솜씨 · 민첩 +1 · 사고파는 값이 조금 좋아진다' },
        { id: 'eye', n: '값을 보는 눈', add: { atk: 1, def: 1 }, d: '물건과 사람을 함께 읽는다 · 공격 +1 · 방어 +1' }
      ]
    },
    smith: {
      name: '불의 시험', client: '대장간 주인 무쇠손', job: '대장장이', item: ['coal', 4], gold: 260, exp: 120,
      line: '대장간 불이 사흘째 꺼지지 않는다. 무엇을 만들든 값은 쇠로 받는다고 한다.',
      steps: [
        { n: '쓸 만한 광석을 캐 와라', type: 'gather', target: 'ore', c: 6, d: '좋은 쇠는 좋은 돌에서 나온다. 대장간 몫으로 여섯 덩이.' },
        { n: '숯을 마련해 불을 지켜라', type: 'gather', target: 'coal', c: 4, d: '불이 꺼지면 쇠가 죽는다. 숯을 넣어 불을 살려야 한다.' },
        { n: '광산의 골렘을 부숴라', type: 'kill', target: 'golem', c: 1, d: '갱을 막은 골렘을 부수면 다시 쇠가 나온다. 대장간의 마지막 시험이다.' }
      ],
      tech: [
        { id: 'temper', n: '담금질', add: { def: 2 }, d: '불과 물의 때를 안다 · 방어 +2 · 벼림 숙련이 빨리 오른다' },
        { id: 'smite', n: '내리치기', add: { atk: 2 }, d: '모루를 두드리듯 벤다 · 공격 +2' }
      ]
    },
    cook: {
      name: '잔치의 부탁', client: '여관 주인 순이', job: '요리사', item: ['grain', 4], gold: 200, exp: 100,
      line: '성주가 잔치를 연다. 그 그릇을 맡는 사람이 곧 이 고장의 이름이 된다.',
      steps: [
        { n: '곡식을 마련하라', type: 'gather', target: 'grain', c: 5, d: '잔치의 첫 그릇은 빵이다. 곡식이 넉넉해야 한다.' },
        { n: '고기를 손질할 만큼 받아 와라', type: 'gather', target: 'meat', c: 4, d: '사냥꾼이 가져온 고기를 다듬어 오면 된다.' },
        { n: '약초로 향을 내라', type: 'gather', target: 'herb', c: 5, d: '마지막 그릇에 향을 얹어야 잔치가 산다.' }
      ],
      tech: [
        { id: 'bowl', n: '한 그릇', add: { hp: 8 }, d: '먹고 나면 배가 든든하다 · 체력 +8' },
        { id: 'fire', n: '불 맛', add: { atk: 1, def: 1 }, d: '불을 다루는 손이 된다 · 공격 +1 · 방어 +1' }
      ]
    },
    pirate: {
      name: '밀수선의 몫', client: '부두 두목 붉은돛', job: '해적', item: ['salt', 4], gold: 300, exp: 130,
      line: '부두에서 밀수선 한 척이 값을 떼먹고 사라졌다. 그 몫을 찾아오는 일이다.',
      steps: [
        { n: '밀수업자를 붙잡아라', type: 'kill', target: 'smuggler', c: 2, d: '밀수업자가 부두에 붙었다. 먼저 그를 세워야 한다.' },
        { n: '소금과 술을 실어 와라', type: 'gather', target: 'salt', c: 4, d: '값을 떼인 배에 실린 소금을 되찾아 오면 된다.' },
        { n: '해적선의 깃을 꺾어라', type: 'kill', target: 'pirate', c: 2, d: '겨우내 부두를 어지럽힌 해적들이다. 깃을 꺾으면 몫이 돌아온다.' }
      ],
      tech: [
        { id: 'chain', n: '사슬 싸움', add: { atk: 2 }, d: '배 위에서 버티는 법 · 공격 +2' },
        { id: 'gut', n: '뱃심', add: { hp: 6, def: 1 }, d: '흔들리는 갑판에서도 배가 든든하다 · 체력 +6 · 방어 +1' }
      ]
    },
    mage: {
      name: '흩어진 주문서', client: '탑의 늙은 스승', job: '비술사', item: ['crystal', 2], gold: 300, exp: 140,
      line: '탑 밖으로 나간 주문서가 조각조각 흩어졌다. 아는 사람만 그 자리를 짚을 수 있다.',
      steps: [
        { n: '수정 조각을 모아라', type: 'gather', target: 'crystal', c: 3, d: '주문서의 빛을 담을 그릇이 필요하다.' },
        { n: '룬이 새겨진 돌을 찾아라', type: 'gather', target: 'rune', c: 2, d: '흩어진 주문서의 첫 조각은 룬 돌 곁에 있다.' },
        { n: '서리의 기사에게 물어라', type: 'kill', target: 'cursedknight', c: 1, d: '주문서를 지킨 기사는 말 대신 검을 든다.' }
      ],
      tech: [
        { id: 'mana', n: '마력의 그릇', add: { mp: 10 }, d: '마력이 더 담긴다 · 마력 +10' },
        { id: 'focus', n: '집중', add: { atk: 2 }, d: '한 곳에 힘을 모은다 · 공격 +2' }
      ]
    },
    archer: {
      name: '사냥꾼의 의뢰', client: '숲지기 늘봄', job: '궁수', item: ['leather', 3], gold: 220, exp: 110,
      line: '숲에 짐승이 늘었다. 쏘는 솜씨를 보이면 숲지기가 내 이름을 부른다.',
      steps: [
        { n: '숲으로 내려온 멧돼지를 쫓아라', type: 'kill', target: 'boar', c: 2, d: '마을 밭을 헤집는 멧돼지다. 크게 다치지 않게 쫓아내라.' },
        { n: '가죽을 다듬어 와라', type: 'gather', target: 'leather', c: 3, d: '쫓아낸 짐승의 가죽은 마을 사람 몫이다.' },
        { n: '우두머리 늑대를 맞서라', type: 'kill', target: 'wolfalpha', c: 1, d: '숲 깊은 곳에서 늑대를 모으는 우두머리다. 그를 꺾으면 숲이 조용해진다.' }
      ],
      tech: [
        { id: 'aim', n: '조준', add: { agi: 2 }, d: '숨을 멈추고 쏘는 법 · 민첩 +2' },
        { id: 'far', n: '먼 눈', add: { atk: 2 }, d: '멀리 있는 것도 놓치지 않는다 · 공격 +2' }
      ]
    },
    knight: {
      name: '서약의 증표', client: '성문의 기사 단장', job: '기사', item: ['emberstone', 2], gold: 320, exp: 150,
      line: '성문을 지키는 기사단이 맹세의 증표를 잃었다. 그것을 되찾는 일이다.',
      steps: [
        { n: '무덤가의 해골을 치워라', type: 'kill', target: 'skeleton', c: 3, d: '증표를 쫓다 보면 무덤가로 나온다. 해골들이 길을 막는다.' },
        { n: '잿불의 돌을 구해 와라', type: 'gather', target: 'emberstone', c: 2, d: '맹세의 불씨를 다시 붙이려면 잿불의 돌이 필요하다.' },
        { n: '서약을 저버린 기사를 맞서라', type: 'kill', target: 'cursedknight', c: 1, d: '증표를 쥔 자는 이미 맹세를 버렸다. 검으로 돌려받아라.' }
      ],
      tech: [
        { id: 'wall', n: '방패벽', add: { def: 3 }, d: '방패를 벽처럼 세운다 · 방어 +3' },
        { id: 'oath', n: '기백', add: { hp: 10, atk: 1 }, d: '맹세가 몸을 일으킨다 · 체력 +10 · 공격 +1' }
      ]
    },
    healer: {
      name: '병든 마을', client: '마을의 늙은 약사', job: '치유사', item: ['moonflower', 2], gold: 240, exp: 120,
      line: '마을에 열이 돈다. 약을 아는 사람이 오면 아이들이 살아난다고 한다.',
      steps: [
        { n: '약초를 모아라', type: 'gather', target: 'herb', c: 6, d: '열을 내리는 약초부터 넉넉히 모아야 한다.' },
        { n: '달빛꽃을 구해 와라', type: 'gather', target: 'moonflower', c: 2, d: '밤에만 피는 꽃이라 밤에 나가야 한다.' },
        { n: '병을 옮기는 것을 쫓아라', type: 'kill', target: 'bat', c: 3, d: '열을 옮기는 박쥐들이 마을 지붕에 붙었다. 쫓아내야 잠잠해진다.' }
      ],
      tech: [
        { id: 'heal', n: '싸매기', add: { hp: 8, def: 1 }, d: '상처를 싸매는 손 · 체력 +8 · 방어 +1' },
        { id: 'calm', n: '다독임', add: { mp: 6, agi: 1 }, d: '사람을 가라앉히는 말 · 마력 +6 · 민첩 +1' }
      ]
    }
  };
  V39J.data = C;
  V39J.jobs = Object.keys(C);

  function S() {
    if (!window.G) return null;
    if (!G.v39job) G.v39job = { step: {}, done: {}, tech: {} };
    var s = G.v39job;
    if (!s.step) s.step = {};
    if (!s.done) s.done = {};
    if (!s.tech) s.tech = {};
    return s;
  }
  function JN(id) { var j = (window.JOBS && JOBS[id]); return j ? j.name : id; }
  function itemName(id) { return (window.ITEMS && ITEMS[id]) ? ITEMS[id].name : id; }
  function myJobs() {
    var out = [];
    try {
      var j = (window.jobState ? jobState() : (G && G.job)) || {};
      if (j.main) out.push(j.main);
      (j.sides || []).forEach(function (x) { if (x) out.push(x); });
    } catch (e) { }
    if (!out.length) out.push('wanderer');
    return out.filter(function (x, i, a) { return a.indexOf(x) === i; });
  }
  V39J.myContracts = function () {
    return myJobs().filter(function (j) { return !!C[j]; });
  };

  function makeContract(job, step) {
    var c = C[job]; if (!c) return null;
    var st = c.steps[step]; if (!st) return null;
    var mult = 1 + step * .55;
    return {
      id: 'j39_' + job + '_' + step, kind: 'job39', job: job, step: step,
      name: '[계약 ' + (step + 1) + '/' + c.steps.length + '] ' + st.n,
      type: st.type, target: st.target, count: Math.max(1, Math.round(st.c * (step ? 1.15 : 1))),
      n: 0, grade: step >= 2 ? '매우 어려움' : step === 1 ? '어려움' : '보통',
      reward: { gold: Math.round(c.gold * mult), exp: Math.round(c.exp * mult) },
      region: G.place, taken: 0, done: 0, client: c.client, desc: st.d,
      until: G.day + 6, advance: 0
    };
  }
  /* 게시판에 직업 계약을 얹는다 */
  function offer() {
    var s = S(); if (!s || !G.board) return 0;
    var n = 0;
    myJobs().forEach(function (job) {
      if (!C[job] || s.done[job]) return;
      if (G.board.some(function (b) { return b.kind === 'job39' && b.job === job; })) return;
      var step = Math.max(0, Math.min(C[job].steps.length - 1, s.step[job] || 0));
      var q = makeContract(job, step);
      if (!q) return;
      G.board.unshift(q); n++;
    });
    return n;
  }
  V39J.offer = offer;
  try {
    if (window.refreshBoard && !refreshBoard.__v39j) {
      var _rb = refreshBoard;
      refreshBoard = function () {
        /* 받아서 하는 계약은 게시판을 새로 붙여도 잃지 않는다 */
        var keep = (G.board || []).filter(function (b) { return b.kind === 'job39' && b.taken && !b.done; });
        var r = _rb.apply(this, arguments);
        try {
          keep.forEach(function (b) {
            if (!(G.board || []).some(function (x) { return x.id === b.id; })) G.board.unshift(b);
          });
        } catch (e) { }
        try { offer(); } catch (e) { }
        return r;
      };
      refreshBoard.__v39j = 1;
    }
  } catch (e) { }

  function byId(id) { return (G.board || []).filter(function (b) { return b.id === id; })[0] || null; }
  function contractOf(b) { return (b && C[b.job]) || null; }

  /* 수주: 계약금을 먼저 받는다 */
  try {
    if (window.ACT && ACT.tmTake && !ACT.tmTake.__v39j) {
      var _take = ACT.tmTake;
      ACT.tmTake = function (id) {
        var b = byId(id);
        if (!b || b.kind !== 'job39' || b.taken) return _take.apply(this, arguments);
        b.taken = 1;
        var adv = Math.round((b.reward.gold || 0) * .3);
        b.advance = adv;
        try { if (window.gold) gold(adv); } catch (e) { }
        toast('계약금 ' + num(adv) + '금화를 받았다 · ' + b.client + '의 계약');
        try { render(); } catch (e) { }
      };
      ACT.tmTake.__v39j = 1;
    }
  } catch (e) { }

  /* 보수: 단계에 따라 다음 계약으로, 마지막에는 기술을 고른다 */
  function pay(b, late) {
    var c = contractOf(b); if (!c) return;
    var mult = late ? .75 : 1;
    var g = Math.round((b.reward.gold || 0) * mult), e = Math.round((b.reward.exp || 0) * mult);
    try { if (window.gold) gold(g); } catch (e2) { }
    try { if (window.gainExp) gainExp(e); } catch (e3) { }
    try { if (window.addRep) addRep(placeRepKey(), 3); } catch (e4) { }
    try { if (window.jobAddXp) jobAddXp(b.job, 10 + b.step * 6); } catch (e5) { }
    if (G.stats) G.stats.quests = (G.stats.quests || 0) + 1;
    if (c.item && ITEMS[c.item[0]]) { try { if (window.addItem) addItem(c.item[0], c.item[1]); } catch (e6) { } }
    return { gold: g, exp: e, late: late };
  }
  ACT.v39JobClaim = function (id) {
    var b = byId(id);
    if (!b || b.kind !== 'job39') { toast('그 계약이 없다'); return; }
    if (!b.taken) { ACT.tmTake(id); return; }
    if (!b.done) { toast('아직 다 하지 못했다 · ' + (b.n || 0) + ' / ' + b.count); return; }
    var c = contractOf(b);
    var late = b.until && G.day > b.until;
    var s = S();
    if (b.step >= c.steps.length - 1) { techModal(b, late); return; }
    var got = pay(b, late);
    s.step[b.job] = Math.max(s.step[b.job] || 0, b.step + 1);
    G.board = G.board.filter(function (x) { return x.id !== b.id; });
    var nx = makeContract(b.job, s.step[b.job]);
    if (nx) { nx.taken = 1; G.board.push(nx); }
    try { if (window.autoSave) autoSave(); } catch (e) { }
    modal('<h3>' + es(c.name) + ' · ' + (b.step + 2) + '번째 일</h3>' +
      '<p class="lead">' + es(b.client) + '이(가) 고개를 끄덕였다.' + (late ? '<br>기한을 넘겨 보수가 조금 깎였다.' : '') + '</p>' +
      '<div class="small">금화 ' + num(got.gold) + ' · 경험 ' + got.exp + ' · ' + es(JN(b.job)) + ' 숙련 +' + (10 + b.step * 6) + '</div>' +
      (nx ? '<div class="small mt6">다음 일이 맡겨졌다 · ' + es(nx.name) + '</div>' : '') +
      '<button class="btn gold wide mt10" onclick="closeModal();render()">계속한다</button>');
  };
  function techModal(b, late) {
    var c = contractOf(b);
    modal('<h3>' + es(c.name) + ' · 마지막</h3>' +
      '<p class="lead">' + es(b.client) + '이(가) 말했다.<br>“' + es(c.line) + '”</p>' +
      '<div class="small">마칠 기술을 하나 고르면 몸에 남는다.</div>' +
      '<div class="v39tech">' + c.tech.map(function (t, i) {
        return '<button class="tbtn" onclick="A(\'v39JobTech\',\'' + b.id + '\',' + i + ')"><b>' + es(t.n) + '</b><span>' + es(t.d) + '</span></button>';
      }).join('') + '</div>' +
      '<div class="small mt6">지금 고르지 않으면 보수는 그대로 남아 있다.</div>');
  }
  ACT.v39JobTech = function (id, i) {
    var b = byId(id); var c = contractOf(b);
    if (!b || !c) { closeModal(); return; }
    var t = c.tech[i]; if (!t) return;
    var s = S();
    s.tech[b.job] = t.id;
    s.done[b.job] = 1;
    s.step[b.job] = c.steps.length;
    var late = b.until && G.day > b.until;
    var got = pay(b, late);
    G.board = G.board.filter(function (x) { return x.id !== b.id; });
    try { if (window.deed) deed('good', 3); } catch (e) { }
    try { if (window.autoSave) autoSave(); } catch (e) { }
    closeModal();
    modal('<h3>' + es(c.name) + ' · 마쳤다</h3>' +
      '<p class="lead">' + es(t.n) + '을(를) 몸에 새겼다.<br>' + es(t.d) + '</p>' +
      '<div class="small">금화 ' + num(got.gold) + ' · 경험 ' + got.exp + ' · ' + es(JN(b.job)) + ' 숙련도 함께 올랐다' +
      (late ? ' · 기한을 넘겨 조금 깎였다' : '') + '</div>' +
      '<div class="small mt6">' + es(b.client) + '이(가) 이제 이름을 기억한다.</div>' +
      '<button class="btn gold wide mt10" onclick="closeModal();render()">닫는다</button>');
  };

  /* 고른 기술이 몸에 남는다 */
  function techBonus() {
    var out = {};
    try {
      var s = S();
      Object.keys(s.tech || {}).forEach(function (job) {
        var c = C[job]; if (!c) return;
        var found = c.tech.filter(function (t) { return t.id === s.tech[job]; })[0];
        if (!found) return;
        Object.keys(found.add || {}).forEach(function (k) { out[k] = (out[k] || 0) + found.add[k]; });
      });
    } catch (e) { }
    return out;
  }
  V39J.techBonus = techBonus;
  try {
    if (window.eff && !window.eff.__v39j) {
      var _eff = window.eff;
      window.eff = function () {
        var o = _eff.apply(null, arguments);
        try {
          var b = techBonus();
          Object.keys(b).forEach(function (k) { o[k] = (o[k] || 0) + b[k]; });
        } catch (e) { }
        return o;
      };
      window.eff.__v39j = 1;
    }
  } catch (e) { }

  /* ── 게시판: '직업 계약' 탭 ─────────────────────────────── */
  function card(job) {
    var c = C[job], s = S();
    var done = !!s.done[job];
    var live = (G.board || []).filter(function (b) { return b.kind === 'job39' && b.job === job; })[0] || null;
    var h = '<div class="v39jcard' + (done ? ' done' : '') + '">' +
      '<div class="v39jtop"><b>' + es(c.name) + '</b><i>' + es(JN(job)) + '</i></div>' +
      '<div class="small">' + es(c.client) + ' · ' + (done ? '마쳤다' : ('계약 ' + ((s.step[job] || 0) + 1) + '/' + c.steps.length)) + '</div>' +
      '<div class="v39jline">' + es(c.line) + '</div>';
    if (done) {
      var t = c.tech.filter(function (x) { return x.id === s.tech[job]; })[0];
      h += '<div class="small mt6">새긴 기술 · <b>' + es(t ? t.n : '') + '</b> ' + es(t ? t.d : '') + '</div>';
    } else if (live) {
      h += '<div class="v39jstep">' + es(live.name.replace(/^\[계약 \d+\/\d+\]\s*/, '')) + '</div>' +
        '<div class="small">' + es(live.desc) + '</div>' +
        '<div class="v39jbar"><i style="width:' + Math.round((live.n || 0) / Math.max(1, live.count) * 100) + '%"></i></div>' +
        '<div class="small">' + (live.n || 0) + ' / ' + live.count + ' · 보수 ' + num(live.reward.gold) + '금화 · ' + num(live.reward.exp) + ' 경험' +
        (live.taken ? '' : ' · 계약금 ' + num(Math.round(live.reward.gold * .3))) + '</div>' +
        (live.taken ? (live.done ? '<button class="btn gold wide sm mt6" onclick="A(\'v39JobClaim\',\'' + live.id + '\')">보수를 받는다</button>'
          : '<div class="small mt6">하는 중 · 기한 ' + (live.until || 0) + '일째까지</div>')
          : '<button class="btn wide sm mt6" onclick="ACT.tmTake(\'' + live.id + '\')">수주한다</button>');
    } else {
      h += '<div class="small mt6">게시판에 아직 붙지 않았다 · 새 의뢰를 받으면 함께 붙는다</div>';
    }
    if (!done) {
      h += '<div class="v39jtech"><span>마치면 고를 기술</span>' + c.tech.map(function (t) {
        return '<em>' + es(t.n) + '</em>';
      }).join('') + '</div>';
    }
    h += '</div>';
    return h;
  }
  function renderTab(sc) {
    try { offer(); } catch (e) { }
    var jobs = V39J.myContracts();
    var others = V39J.jobs.filter(function (j) { return jobs.indexOf(j) < 0; });
    sc.innerHTML = '<div class="pad" style="padding-bottom:0"><div class="tabrow">' +
      ['마을 의뢰', '직업 계약', '현상 수배', '일손 돕기', '하는 중'].map(function (t) {
        return '<button class="pill ' + (UI.tmBoardTab === t ? 'gold' : '') + '" onclick="ACT.tmBoardTabGo(\'' + t + '\')">' + t + '</button>';
      }).join('') + '</div></div>' +
      '<div class="pad"><div class="sechead"><span>직업 계약 · 내 직업</span></div>' +
      (jobs.length ? jobs.map(card).join('') : '<div class="empty">내 직업에 맞는 계약이 없다</div>') +
      (others.length ? '<div class="sechead"><span>다른 직업의 계약</span></div><div class="small">' +
        others.map(function (j) { return JN(j); }).join(' · ') + ' · 그 직업을 익히면 이 계약도 붙는다</div>' : '') +
      '<div class="grid2 mt10"><button class="btn ghost" onclick="go(\'region\')">마을로 돌아간다</button>' +
      '<button class="btn ghost" onclick="refreshBoard();render()">새 의뢰를 받는다</button></div></div>';
  }
  try {
    if (window.VIEWS && VIEWS.tmboard && !VIEWS.tmboard.__v39j) {
      var _tb = VIEWS.tmboard;
      VIEWS.tmboard = function (sc) {
        try {
          if (UI.tmBoardTab === '직업 계약') { renderTab(sc); return; }
          var r = _tb.apply(this, arguments);
          /* 다른 탭에는 직업 계약 카드를 그 탭에 맞게 걸러 낸다 */
          Array.prototype.forEach.call(sc.querySelectorAll('.bcard'), function (el) {
            if (String(el.textContent).indexOf('[계약 ') >= 0) {
              if (UI.tmBoardTab === '마을 의뢰') el.style.display = 'none';
              else el.classList.add('v39jinline');
            }
          });
          /* 탭 줄에 '직업 계약'을 넣는다 */
          var row = sc.querySelector('.tabrow');
          if (row && !row.querySelector('[data-j39]')) {
            var b2 = document.createElement('button');
            b2.className = 'pill' + (UI.tmBoardTab === '직업 계약' ? ' gold' : '');
            b2.setAttribute('data-j39', '1');
            b2.textContent = '직업 계약';
            b2.setAttribute('onclick', "ACT.tmBoardTabGo('직업 계약')");
            row.appendChild(b2);
          }
          return r;
        } catch (e) {
          return _tb.apply(this, arguments);
        }
      };
      VIEWS.tmboard.__v39j = 1;
    }
  } catch (e) { }

  V39J.facts = function () {
    var s = S();
    var live = (G.board || []).filter(function (b) { return b.kind === 'job39'; });
    return {
      jobs: V39J.myContracts(), done: Object.keys(s.done || {}), tech: s.tech || {},
      contracts: live.map(function (b) { return { id: b.id, job: b.job, step: b.step, name: b.name, n: b.n, count: b.count, taken: !!b.taken, done: !!b.done, advance: b.advance || 0, until: b.until }; }),
      bonus: techBonus(), cards: !!document.querySelector('.v39jcard')
    };
  };
  window.V39J = V39J;
})();
