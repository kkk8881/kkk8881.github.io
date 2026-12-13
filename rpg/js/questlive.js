/* ── 늘 새로 붙는 의뢰: 연쇄 의뢰와 계통의 의뢰 ────────────────
   게시판은 날이 바뀌고 마을을 오갈 때마다 새로 붙는다. 수사·호위·
   토벌·실종자·보물 추적·세력 다툼이 세 단계로 이어지고, 마지막에는
   사람과 세력이 나를 기억한다. 계통을 오르는 데 필요한 의뢰도 여기서
   받는다. */
(function () {
  'use strict';
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  var CHAINS = [
    {
      id: 'missing', name: '사라진 약초꾼', kind: '수사',
      steps: [
        { n: '사라진 약초꾼을 찾아라', type: 'kill', target: 'wolf', count: 2, d: '약초꾼이 숲에 들어간 뒤 돌아오지 않았다. 근처에서 늑대가 늘었다.' },
        { n: '약초꾼의 바구니를 찾아라', type: 'gather', target: 'herb', count: 6, d: '숲에서 찢어진 바구니가 나왔다. 약초를 모아 흔적을 따라간다.' },
        { n: '숲의 우두머리를 베라', type: 'kill', target: 'wolfalpha', count: 1, d: '약초꾼은 굴에 갇혀 있었다. 그를 지키던 우두머리 늑대를 베어야 한다.' }
      ]
    },
    {
      id: 'escort', name: '행상인의 호위', kind: '호위',
      steps: [
        { n: '행상인을 들판까지 호위하라', type: 'kill', target: 'bandit', count: 2, d: '값나가는 천을 실은 행상인이 길을 떠난다. 산적이 노린다.' },
        { n: '길의 산적을 몰아내라', type: 'kill', target: 'raider', count: 3, d: '행상인은 무사히 갔지만, 그 길엔 아직 산적이 남아 있다.' },
        { n: '산적 두목을 잡아라', type: 'hunt', target: 'bandit', count: 2, d: '행상인 조합이 큰 값을 걸었다. 두목을 잡으면 길이 열린다.' }
      ]
    },
    {
      id: 'purge', name: '광산의 소란', kind: '토벌',
      steps: [
        { n: '광산의 골렘을 부숴라', type: 'kill', target: 'golem', count: 2, d: '광부들이 골렘 때문에 갱을 비웠다. 쇠를 캐려면 먼저 치워야 한다.' },
        { n: '무너진 갱을 살펴라', type: 'gather', target: 'ore', count: 8, d: '골렘을 치운 자리에서 새 광맥이 드러났다. 광석을 캐 와라.' },
        { n: '광석 골렘 왕을 쓰러뜨려라', type: 'kill', target: 'golemking', count: 1, d: '갱 가장 깊은 곳에서 왕이 깨어났다. 이걸 끝내야 광산이 살아난다.' }
      ]
    },
    {
      id: 'treasure', name: '잊힌 보물의 지도', kind: '보물 추적',
      steps: [
        { n: '지도의 첫 표식을 찾아라', type: 'gather', target: 'wood', count: 6, d: '늙은 선원이 판 지도 한 장을 쥐여 주었다. 표식은 숲의 큰 나무다.' },
        { n: '바위 아래의 자물쇠를 열어라', type: 'kill', target: 'cavespider', count: 2, d: '바위 아래 상자를 지키는 거미가 있다. 자물쇠는 낡았다.' },
        { n: '보물의 주인을 만나라', type: 'kill', target: 'cursedknight', count: 1, d: '상자 안에는 편지가 있었다. 보물의 주인은 아직 그 자리를 지킨다.' }
      ]
    },
    {
      id: 'feud', name: '두 세력의 다툼', kind: '세력 다툼',
      steps: [
        { n: '국경의 첩자를 잡아라', type: 'kill', target: 'smuggler', count: 2, d: '두 세력이 국경에서 다툰다. 첩자가 오간다는 소문이 있다.' },
        { n: '밀수품을 찾아내라', type: 'gather', target: 'silk', count: 4, d: '밀수품을 찾아내면 어느 쪽이 먼저 손을 댔는지 알 수 있다.' },
        { n: '전쟁 군주를 세워라', type: 'kill', target: 'warlord', count: 1, d: '다툼의 끝에 한 사람이 남았다. 그를 세우면 이 땅의 주인이 바뀐다.' }
      ]
    },
    {
      id: 'haunt', name: '무덤의 소문', kind: '수사',
      steps: [
        { n: '무덤가의 해골을 치워라', type: 'kill', target: 'skeleton', count: 3, d: '무덤가에서 해골이 일어난다. 마을 사람들이 밤에 나오지 못한다.' },
        { n: '뼛가루를 모아라', type: 'gather', target: 'boneash', count: 4, d: '사제가 망자를 달래려면 뼛가루가 필요하다.' },
        { n: '무덤의 주인과 마주 서라', type: 'kill', target: 'deathknight', count: 1, d: '무덤 가장 깊은 곳, 무덤의 주인이 깨어나고 있다.' }
      ]
    }
  ];
  window.CHAIN_LIST = CHAINS;

  function chainOf(id) { for (var i = 0; i < CHAINS.length; i++) if (CHAINS[i].id === id) return CHAINS[i]; return null; }
  function CH() { if (!G.chains) G.chains = {}; return G.chains; }
  window.chainFacts = function () { return { chains: CHAINS.length, done: Object.keys(CH()).filter(function (k) { return CH()[k].step >= 3; }).length }; };

  function mkChainQuest(cid, step) {
    var c = chainOf(cid); if (!c) return null;
    var s = c.steps[step]; if (!s) return null;
    var regionName = G.place;
    var mult = 1 + step * 0.5;
    return {
      id: 'ch_' + cid + '_' + step, name: '[' + c.kind + ' ' + (step + 1) + '/' + c.steps.length + '] ' + s.n,
      type: s.type, target: s.target, count: Math.max(1, Math.round(s.count * (step ? 1.2 : 1))),
      n: 0, grade: step >= 2 ? '매우 어려움' : step === 1 ? '어려움' : '보통',
      reward: { gold: Math.round(40 * mult), exp: Math.round(26 * mult) }, region: regionName,
      taken: 0, done: 0, kind: 'chain', chain: cid, step: step, giver: c.name, desc: s.d
    };
  }
  /* 계통의 의뢰: 3차 갈래에 필요한 일 */
  function mkEvoQuest(node) {
    var foe = (window.evoTrialFoe ? evoTrialFoe(node) : 'wolf');
    var m = (window.MON && MON[foe]) || { name: '짐승' };
    return {
      id: 'ev_' + node.id, name: '[계통] ' + node.name + '의 길 · ' + m.name + '을(를) 꺾어라',
      type: 'kill', target: foe, count: node.tier >= 3 ? 2 : 1, n: 0, grade: '어려움',
      reward: { gold: 60 + node.tier * 40, exp: 40 + node.tier * 30 }, region: G.place,
      taken: 0, done: 0, kind: 'evo', evo: node.id, giver: '계통의 스승',
      desc: node.name + '이(가) 되려면 먼저 그 이름에 걸맞은 것을 꺾어 와야 한다.'
    };
  }
  /* 이 땅에서 지금 만날 수 있는 것 */
  function localSet() {
    var set = {}, r = (window.REG && REG[G.place]) || {};
    ['mobs', 'hunts', 'strong', 'wild'].forEach(function (k) {
      (r[k] || []).forEach(function (id) { if (id) set[String(id)] = 1; });
    });
    var more = (window.MORE_SPECIES && MORE_SPECIES[G.place]) || [];
    more.forEach(function (e) { if (e && e[0]) set[e[0]] = 1; });
    return set;
  }
  function chainRank(c, local) {
    var s = c.steps[0] || {};
    if (s.target && local[s.target]) return 0;
    return 1;
  }
  function offerChains() {
    var ch = CH();
    var local = localSet();
    var have = {};
    (G.board || []).forEach(function (b) { if (b.kind === 'chain') have[b.chain] = b; });
    var offered = 0;
    CHAINS.slice().sort(function (a, b) { return chainRank(a, local) - chainRank(b, local); }).forEach(function (c) {
      if (offered >= 2) return;
      var st = ch[c.id] || (ch[c.id] = { step: 0, done: 0 });
      if (st.step >= c.steps.length) return;
      if (have[c.id]) return;
      var q = mkChainQuest(c.id, st.step); if (!q) return;
      G.board.unshift(q); offered++;
      have[c.id] = q;
    });
  }
  var offered0 = 0;
  function offerEvo() {
    if (!window.EVO || !window.evoNode) return;
    var node = evoNode(); if (!node) return;
    var line = EVO.lines[node.line]; if (!line) return;
    var have = {};
    (G.board || []).forEach(function (b) { if (b.kind === 'evo') have[b.evo] = 1; });
    var n = 0;
    line.nodes.forEach(function (x) {
      if (n >= 2) return;
      if (!x.quest) return;
      if (G.flags && G.flags['evq_' + x.id]) return;
      if (have[x.id]) return;
      if (x.tier < 3) return;
      G.board.splice(offered0, 0, mkEvoQuest(x)); n++;
    });
  }
  /* 게시판 새로고침에 연쇄·계통 의뢰를 얹는다 */
  if (window.refreshBoard) {
    var _refresh = refreshBoard;
    refreshBoard = function () {
      var r = _refresh.apply(this, arguments);
      try { offerChains(); offerEvo(); } catch (e) { }
      G.boardDay = G.day;
      return r;
    };
  }
  /* 날이 바뀌면 게시판이 새로 붙는다 */
  if (window.newDay) {
    var _newDay = newDay;
    newDay = function () {
      var r = _newDay.apply(this, arguments);
      try {
        if (G.board && G.boardDay !== G.day) {
          var keep = G.board.filter(function (b) { return b.taken && !b.done; }).slice(0, 3);
          G.board = keep;
          refreshBoard();
        }
      } catch (e) { }
      return r;
    };
  }
  /* 보상을 받을 때 연쇄를 잇고 계통의 문을 연다 */
  function afterClaim(b) {
    if (!b) return;
    if (b.kind === 'chain') {
      var c = chainOf(b.chain), st = CH()[b.chain] || (CH()[b.chain] = { step: 0 });
      st.step = Math.max(st.step || 0, (b.step || 0) + 1);
      if (st.step >= c.steps.length) {
        st.done = 1;
        try { gainExp(60); gold(80); addRep(placeRepKey(), 5); } catch (e) { }
        toast('연쇄 의뢰를 마쳤다 · ' + c.name);
        try { if (window.sfx) sfx('quest'); } catch (e) { }
      } else {
        var nx = mkChainQuest(b.chain, st.step);
        if (nx && !G.board.some(function (x) { return x.id === nx.id; })) { G.board.push(nx); toast('다음 의뢰가 게시판에 붙었다 · ' + nx.name); }
      }
      try { deed('good', 2); } catch (e) { }
    } else if (b.kind === 'evo') {
      G.flags['evq_' + b.evo] = 1;
      toast('계통의 의뢰를 마쳤다 · ' + (EVO.byId[b.evo] ? EVO.byId[b.evo].name : '') + '의 길이 조금 더 열렸다');
      try { if (window.sfx) sfx('levelup'); } catch (e) { }
    }
  }
  ['boardReward', 'tmBoardReward', 'tmBoardClaim'].forEach(function (k) {
    if (window.ACT && ACT[k]) {
      var o = ACT[k];
      ACT[k] = function (id) {
        var b = null;
        (G.board || []).forEach(function (x) { if (x.id === id) b = x; });
        var r = o.apply(this, arguments);
        if (b && (b.kind === 'chain' || b.kind === 'evo')) afterClaim(b);
        return r;
      };
    }
  });
  /* 이름 붙은 의뢰에 '누가 주는지'를 화면에 적는다 */
  if (window.VIEWS && VIEWS.tmboard) {
    var _tb = VIEWS.tmboard;
    VIEWS.tmboard = function (sc) {
      _tb(sc);
      try {
        var cards = sc.querySelectorAll('.bcard');
        cards.forEach(function (el) {
          if (/\[계통\]|\[수사|\[호위|\[토벌|\[보물|\[세력/.test(el.textContent)) el.classList.add('liveq');
        });
      } catch (e) { }
    };
  }
})();
