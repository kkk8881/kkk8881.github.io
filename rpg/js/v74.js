/* ── v74: 게시판 첫 의뢰와 마을 사연 퀘스트 ───────────────────
   주인님 지시(2026-12-18): 스토리 신경 쓰기 — 메인·서브 퀘스트
   탄탄함. ?v=73 점검에서 마을 도착 직후 게시판·이야기 의뢰가
   비어 있고, 마을 사람 사연이 퀘스트로 등록되지 않았다.
   ① 안개 마을 첫 게시판에 사연 퀘스트 3종을 이름 있는 사람과
      함께 붙인다(세린·여관 마라·대장장이 곤). 한 번 끝낸 사연은
      다시 붙지 않고, 새로고침에도 밀려나지 않는다.
   ② 사연 카드에는 준 사람과 사연 한 줄을 보여 준다.
   ③ 끝내면 그 사람과의 인연이 기록에 남는다(평판·토스트).
   보상은 초반 밸런스(꿩 2마리 18금화·경험 24)를 깨지 않는 선. */
(function () {
  'use strict';
  var V = window.V74 = window.V74 || {};
  V.VER = 74;
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  var SAYEON = [
    {
      id: 'sy_serin', name: '[사연] 세린의 약초 바구니', giver: '세린',
      type: 'gather', target: 'herb', count: 3, grade: '보통',
      reward: { gold: 20, exp: 15 },
      desc: '다친 사람들이 아직 누워 있다. 세린이 약초 세 뿌리만 더 있으면 오늘 밤을 넘긴다고 했다.',
      doneMsg: '세린이 약초를 받아 들고 웃었다. 다친 사람들이 오늘 밤을 넘긴다.'
    },
    {
      id: 'sy_mara', name: '[사연] 여관 마라의 저녁거리', giver: '여관 주인 마라',
      type: 'kill', target: 'pheasant', count: 2, grade: '보통',
      reward: { gold: 25, exp: 18 },
      desc: '피란 온 사람들이 여관에 가득하다. 마라가 들판 꿩 두 마리면 오늘 저녁 국이 된다고 했다.',
      doneMsg: '마라가 꿩을 받아 국솥에 올렸다. 여관에 저녁 냄새가 퍼진다.'
    },
    {
      id: 'sy_gon', name: '[사연] 대장장이 곤의 장작', giver: '대장장이 곤',
      type: 'gather', target: 'wood', count: 5, grade: '보통',
      reward: { gold: 20, exp: 15 },
      desc: '성문 경첩을 고치려면 화로가 식으면 안 된다. 곤이 장작 다섯 단을 부탁했다.',
      doneMsg: '곤이 장작을 화로에 넣었다. 성문 경첩이 다시 단단해진다.'
    }
  ];
  V.SAYEON = SAYEON;

  function flagKey(id) { return 'sayeon_done_' + id; }

  /* 사연 퀘스트를 게시판 맨 앞에 고정한다 */
  function seed() {
    try {
      if (!window.G || !G.name || !G.flags) return;
      if (!G.board) G.board = [];
      var have = {};
      G.board.forEach(function (b) { have[b.id] = b; });
      var front = [];
      SAYEON.forEach(function (s) {
        if (G.flags[flagKey(s.id)]) return;
        if (have[s.id]) { front.push(have[s.id]); return; }
        var q = {
          id: s.id, name: s.name, type: s.type, target: s.target, count: s.count,
          n: 0, grade: s.grade, reward: { gold: s.reward.gold, exp: s.reward.exp },
          region: 'village', taken: 0, done: 0, kind: 'sayeon',
          giver: s.giver, desc: s.desc
        };
        front.push(q); have[s.id] = q;
      });
      var rest = G.board.filter(function (b) { return front.indexOf(b) < 0; });
      G.board = front.concat(rest);
    } catch (e) { }
  }
  V.seed = seed;

  /* 새로고침이 사연을 밀어내지 않게 */
  if (window.refreshBoard && !window.refreshBoard.__v74) {
    var _rb = window.refreshBoard;
    window.refreshBoard = function () {
      var r = _rb.apply(this, arguments);
      seed();
      return r;
    };
    window.refreshBoard.__v74 = 1;
  }

  /* 보상 받을 때 인연 기록 */
  ['boardReward', 'tmBoardReward', 'tmBoardClaim'].forEach(function (k) {
    if (window.ACT && ACT[k] && !ACT[k].__v74) {
      var o = ACT[k];
      ACT[k] = function (id) {
        var b = null;
        (G.board || []).forEach(function (x) { if (x.id === id) b = x; });
        var wasReady = b && b.kind === 'sayeon' && b.done && b.taken;
        var r = o.apply(this, arguments);
        if (wasReady) {
          G.flags[flagKey(b.id)] = 1;
          var s = null;
          SAYEON.forEach(function (x) { if (x.id === b.id) s = x; });
          if (s) {
            try { if (window.addRep) addRep('마을', 2); } catch (e) { }
            try { toast(s.doneMsg); } catch (e) { }
          }
          seed();
        }
        return r;
      };
      ACT[k].__v74 = 1;
    }
  });

  /* 세린 실제 합류 — 표시만이 아니라 일행에 넣는다(주인님 정정) */
  function joinSerin() {
    try {
      if (window.G && G.flags && G.flags.serinmet && G.comps && !G.comps.serin && window.joinComp) {
        joinComp('serin');
      }
    } catch (e) { }
  }
  V.joinSerin = joinSerin;

  /* 사연 카드에 준 사람·사연 한 줄 표시 + 게시판 첫 채움 */
  function fix() {
    try {
      joinSerin();
      seed();
      /* 이름표 중복(전사 · 전사) — 패널까지 전수 */
      document.querySelectorAll('div, span, b, small').forEach(function (el) {
        if (el.children.length !== 0) return;
        var t = el.textContent || '';
        if (t.length > 60) return;
        var m = t.match(/([^\s·]+) · \1(?=$| ·)/);
        if (m) el.textContent = t.replace(m[0], m[1]);
      });
      document.querySelectorAll('.bcard, #screen .card').forEach(function (el) {
        if (el.__v74desc) return;
        var t = el.textContent || '';
        for (var i = 0; i < SAYEON.length; i++) {
          if (t.indexOf(SAYEON[i].name) >= 0) {
            var d = document.createElement('div');
            d.className = 'small mt4';
            d.textContent = SAYEON[i].giver + '의 부탁 · ' + SAYEON[i].desc;
            var head = el.querySelector('.row, h3');
            if (head && head.nextSibling) el.insertBefore(d, head.nextSibling);
            else el.appendChild(d);
            el.__v74desc = 1;
            break;
          }
        }
      });
    } catch (e) { }
  }
  V.fix = fix;
  if (window.render && !window.render.__v74) {
    var _r = window.render;
    window.render = function () {
      var r = _r.apply(this, arguments);
      try { fix(); } catch (e) { }
      return r;
    };
    window.render.__v74 = 1;
  }
  /* 패널이 주기적으로 다시 그려져 안내가 낡은 값으로 돌아가는
     깜빡임을 막는다(?v=73 재검증) — 짧은 주기로 다시 맞춘다 */
  setInterval(function () {
    try { if (window.V73 && V73.fix) V73.fix(); } catch (e) { }
    try { fix(); } catch (e) { }
  }, 400);
  V.facts = function () {
    return {
      ver: 74,
      board: (window.G && G.board ? G.board.map(function (b) { return b.name; }) : [])
    };
  };
})();
