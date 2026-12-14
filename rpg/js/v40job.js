/* ── v40: 직업 계약의 두 갈래 (《워테일즈》·《배틀 브라더스》식) ──────────
   계약의 가운데 단계를 마칠 때 길이 갈린다.
   · 정의·수호: 보수는 조금 적지만 마을 평판과 동료의 신뢰가 오른다.
   · 실리·약탈: 보수가 크게 오르고 전리품이 붙지만 평판이 깎이고 동료가 등을 돌린다.
   고른 갈래는 그 계약의 마지막 단계 보수까지 이어진다. */
(function () {
  'use strict';
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(n) { return Math.round(n || 0).toLocaleString('ko-KR'); }
  var V40 = window.V40 = window.V40 || {};
  function V39J() { return window.V39J || null; }
  function S() {
    if (!window.G) return null;
    if (!G.v40job) G.v40job = { branch: {} };
    if (!G.v40job.branch) G.v40job.branch = {};
    return G.v40job;
  }
  var PATH = {
    good: {
      id: 'good', n: '정의를 세운다', tag: '정의 · 수호',
      gold: .85, rep: 7, bond: 6, deed: ['good', 2],
      line: '의뢰인의 사정을 먼저 본다. 손해를 봐도 이름이 남는다.',
      party: '동료가 고개를 끄덕인다 · 이런 이를 따른다',
      loot: 0
    },
    prag: {
      id: 'prag', n: '실리를 챙긴다', tag: '실리 · 약탈',
      gold: 1.45, rep: -6, bond: -4, deed: ['evil', 1],
      line: '값을 먼저 센다. 뒤에 무슨 말이 붙든 지금 챙기는 것이 남는다.',
      party: '동료가 눈을 피한다 · 이 길이 편하지 않은 모양이다',
      loot: 1
    }
  };
  V40.jobPaths = PATH;
  function byId(id) { return (window.G && (G.board || []).filter(function (b) { return b.id === id; })[0]) || null; }
  function jobOf(b) { return (b && b.job) || ''; }
  function invitee() {
    try {
      var p = (window.G && G.party) || [];
      return p.length ? p[Math.floor(Math.random() * p.length)] : '';
    } catch (e) { return ''; }
  }
  function partyName(id) { try { return (window.COMPS && COMPS[id] && COMPS[id].name) || ''; } catch (e) { return ''; } }

  /* 갈래 고르는 창 */
  function pathModal(id) {
    var b = byId(id);
    if (!b) return;
    var c = (window.V39J && V39J.data && V39J.data[b.job]) || null;
    var who = invitee(), pn = partyName(who);
    var g0 = (b.reward && b.reward.gold) || 0;
    modal('<h3>' + es(c ? c.name : '계약') + ' · 갈림길</h3>' +
      '<p class="lead">' + es(c ? c.client : '의뢰인') + '이(가) 말을 꺼낸다.<br>“' + es(c ? c.line : '') + '”</p>' +
      '<div class="small">이 일을 어떻게 마칠 것인가. 고른 길은 마지막 단계 보수까지 이어진다.</div>' +
      '<div class="v40paths">' +
      ['good', 'prag'].map(function (k) {
        var p = PATH[k];
        var g = Math.round(g0 * p.gold);
        return '<button class="v40path ' + k + '" onclick="A(\'v40JobPath\',\'' + id + '\',\'' + k + '\')">' +
          '<b>' + es(p.n) + '</b><i>' + es(p.tag) + '</i>' +
          '<s>' + es(p.line) + '</s>' +
          '<u>보수 ' + num(g) + '금화 · 평판 ' + (p.rep > 0 ? '+' : '') + p.rep +
          (p.loot ? ' · 전리품 붙음' : '') + '</u>' +
          (pn ? '<em>' + es(pn) + ' · ' + es(p.party) + '</em>' : '') +
          '</button>';
      }).join('') + '</div>' +
      '<button class="btn ghost wide mt8" onclick="closeModal()">아직 정하지 않는다</button>');
  }
  V40.jobPathModal = pathModal;

  /* 갈래를 고르면 그 길로 보수를 치르고 다음 단계로 */
  ACT.v40JobPath = function (id, key) {
    var b = byId(id);
    var p = PATH[key];
    if (!b || !p) { closeModal(); return; }
    var s = S();
    s.branch[jobOf(b)] = key;
    var who = invitee(), pn = partyName(who);
    var g0 = (b.reward && b.reward.gold) || 0;
    var delta = Math.round(g0 * (p.gold - 1));
    try { if (delta) gold(delta); } catch (e) { }
    try { if (window.addRep) addRep(placeRepKey(), p.rep); } catch (e) { }
    try { if (window.deed && p.deed) deed(p.deed[0], p.deed[1]); } catch (e) { }
    if (who) {
      try {
        if (!G.bond) G.bond = {};
        G.bond[who] = Math.max(0, Math.min(100, (G.bond[who] || 30) + p.bond));
      } catch (e) { }
    }
    var got = '';
    if (p.loot) {
      try {
        var pool = ['silk', 'ironbar', 'amber', 'crystal', 'salt'].filter(function (x) { return window.ITEMS && ITEMS[x]; });
        var it = pool[Math.floor(Math.random() * pool.length)];
        if (it) { addItem(it, 1); got = ITEMS[it].name; }
      } catch (e) { }
    }
    closeModal();
    /* v39의 보수·다음 단계 길을 그대로 지나간 뒤, 갈래의 몫을 더한다 */
    try {
      var claim = (V39J() && window.ACT && ACT.v39JobClaimBase) ? ACT.v39JobClaimBase : null;
      if (claim) claim(id);
      else if (window.ACT && ACT.__v39Claim) ACT.__v39Claim(id);
    } catch (e) { window.__v40branch = String(e && e.message || e); }
    try { if (window.autoSave) autoSave(); } catch (e) { }
    modal('<h3>' + es(p.n) + '</h3>' +
      '<p class="lead">' + es(p.line) + '</p>' +
      '<div class="v40rrow"><span>갈래</span><b>' + es(p.tag) + '</b></div>' +
      '<div class="v40rrow"><span>보수에 더한 몫</span><b>' + (delta >= 0 ? '+' : '') + num(delta) + '금화</b></div>' +
      '<div class="v40rrow"><span>마을 평판</span><b>' + (p.rep > 0 ? '+' : '') + p.rep + '</b></div>' +
      (got ? '<div class="v40rrow"><span>전리품</span><b>' + es(got) + '</b></div>' : '') +
      (pn ? '<div class="small mt6">' + es(pn) + ' · ' + es(p.party) + '</div>' : '') +
      '<button class="btn gold wide mt10" onclick="closeModal();render()">계속한다</button>');
  };

  /* 계약 청구를 갈래 길로 감싼다 */
  try {
    var _claim = window.ACT && ACT.v39JobClaim;
    if (_claim && !_claim.__v40) {
      window.ACT.v39JobClaimBase = _claim;
      ACT.v39JobClaim = function (id) {
        var b = byId(id);
        var s = S();
        if (b && b.kind === 'job39' && b.done && b.step === 1 && !s.branch[b.job]) {
          pathModal(id);                       /* 가운데 단계: 갈래를 고른다 */
          return;
        }
        /* 마지막 단계도 고른 갈래의 몫이 붙는다 */
        var before = (window.G && G.gold) || 0;
        var key = b ? s.branch[b.job] : '';
        var r = _claim.apply(this, arguments);
        if (b && key && PATH[key] && b.step >= 1) {
          var g0 = (b.reward && b.reward.gold) || 0;
          var delta = Math.round(g0 * (PATH[key].gold - 1));
          if (delta) { try { gold(delta); } catch (e) { } }
        }
        return r;
      };
      ACT.v39JobClaim.__v40 = 1;
      ACT.__v39Claim = _claim;
    }
  } catch (e) { }

  /* 게시판 카드에 고른 갈래를 적는다 */
  try {
    if (window.VIEWS && VIEWS.tmboard && !VIEWS.tmboard.__v40j) {
      var _tb = VIEWS.tmboard;
      VIEWS.tmboard = function (sc) {
        var r = _tb.apply(this, arguments);
        try {
          var s = S();
          Array.prototype.forEach.call(sc.querySelectorAll('.v39jcard'), function (card) {
            if (card.querySelector('.v40branch')) return;
            var name = (card.textContent || '');
            var key = null;
            (window.V39J ? V39J.jobs : []).forEach(function (j) {
              var c = V39J.data[j];
              if (c && name.indexOf(c.name) >= 0 && s.branch[j]) key = s.branch[j];
            });
            if (!key) return;
            var d = document.createElement('div');
            d.className = 'v40branch ' + key;
            d.textContent = '고른 길 · ' + PATH[key].tag;
            card.insertBefore(d, card.firstChild && card.firstChild.nextSibling);
          });
        } catch (e) { }
        return r;
      };
      VIEWS.tmboard.__v40j = 1;
    }
  } catch (e) { }

  V40.jobPathFacts = function () {
    var s = S();
    return {
      branch: s.branch, paths: Object.keys(PATH).map(function (k) { return { id: k, n: PATH[k].n, gold: PATH[k].gold, rep: PATH[k].rep }; }),
      cards: !!document.querySelector('.v40branch'),
      modal: !!(document.querySelector('.v40paths'))
    };
  };
  window.V40 = V40;
})();
