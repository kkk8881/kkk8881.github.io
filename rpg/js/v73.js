/* ── v73: 이야기가 끊기지 않게 — 스토리 점검 반영 ───────────────
   주인님 지시(2026-12-18): 시작부터 함께 가는 이야기, 메인·서브
   퀘스트 탄탄함. ?v=72 실제 플레이 점검에서 찾은 끊김을 고친다.
   ① 스승의 유언은 「성탑으로 가라」인데 마을 도착 직후 지금 할 일은
      길라잡이 「기록을 펼쳐 본다 1/4」, 패널은 빈 게시판 안내,
      다음 한 걸음은 요리 재료였다 — 메인 줄기가 화면에서 사라졌다.
      이야기가 남아 있는 동안은 지금 할 일·패널·다음 한 걸음 모두
      이야기 목표를 가리키고, 누르면 이야기 계속으로 간다.
   ② 세린이 함께 가겠다고 했는데 일행은 「혼자 걷는다」였다.
   ③ 이름표 「전사 · 전사」 중복, 꾸미기 「오른손에 몽둥이」 문구가
      고른 무기(도끼)와 어긋났다. */
(function () {
  'use strict';
  var V = window.V73 = window.V73 || {};
  V.VER = 73;
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  /* 장면별 이야기 목표 — obj가 없는 장면도 방향을 잃지 않게 */
  var OBJ = {
    a1_01: '스승을 따라 마당으로 나간다',
    a1_02: '스승이 건넨 검을 받는다',
    a1_03: '광장의 붉은 손님을 마주한다',
    a1_04: '스승 곁을 지킨다',
    a1_05: '스승의 마지막 말을 듣는다 — 성탑으로 가라',
    a1_06: '다친 사람들을 돕는 세린을 만난다',
    a1_07: '약초 3개를 모아 세린을 돕는다',
    a1_08: '언덕에서 약초를 캔다',
    a1_09: '세린과 함께 떠날 채비를 한다',
    a1_10: '마을을 떠나 안개 숲으로 — 성탑으로 가는 길',
    a1_11: '안개 숲을 지나 성탑으로 가는 길을 찾는다',
    a1_12: '숲의 수호자를 마주한다'
  };
  function storyTodo() {
    try {
      var n = window.curNode ? curNode() : null;
      if (!n || !window.G || !G.name) return '';
      if (window.UI && (UI.view === 'title' || UI.view === 'start' || UI.view === 'create')) return '';
      var t = n.obj || OBJ[n.id] || ('이야기를 이어간다 · ' + (n.title || ''));
      return t;
    } catch (e) { return ''; }
  }
  V.storyTodo = storyTodo;

  function fix() {
    try {
      var todo = storyTodo();
      if (todo) {
        var bar = document.getElementById('v42guidebar');
        if (bar) {
          bar.innerHTML = '<i>지금 할 일</i><b>' + es(todo) + '</b><s>이야기</s>';
          bar.onclick = function () { try { go('story'); } catch (e) { } };
        }
        document.querySelectorAll('.v45guide').forEach(function (row) {
          row.innerHTML = '<i>지금 할 일</i><b>' + es(todo) + '</b><s>이야기</s>';
          row.onclick = function () { try { go('story'); } catch (e) { } };
        });
        document.querySelectorAll('.v69ptodo').forEach(function (el) {
          el.textContent = '이야기 · ' + todo + ' — 화면의 「이야기 계속」을 누르면 이어진다.';
        });
        document.querySelectorAll('.v45next').forEach(function (el) {
          el.innerHTML = '<s>다음 한 걸음</s><span>' + es(todo) + '</span>';
        });
        document.querySelectorAll('#hud .tag.hot').forEach(function (el) {
          if (/지금 할 일/.test(el.textContent || '')) el.textContent = '지금 할 일 · ' + todo;
        });
      }
      /* 세린 동행 표시 */
      if (window.G && G.flags && G.flags.serinmet && !(G.party && G.party.length)) {
        document.querySelectorAll('.v69p .small').forEach(function (el) {
          if ((el.textContent || '').trim() === '혼자 걷는다') el.textContent = '세린이 곁에서 함께 걷는다';
        });
      }
      /* 이름표 중복(전사 · 전사) 걷어내기 */
      document.querySelectorAll('.v69p .small, #screen .small, #screen .tag').forEach(function (el) {
        var t = el.textContent || '';
        var m = t.match(/([^\s·]+) · \1(?=$| ·)/);
        if (m && el.children.length === 0) el.textContent = t.replace(m[0], m[1]);
      });
      /* 꾸미기 오른손 문구를 고른 무기와 맞추기 */
      try {
        var L = window.lookGet ? lookGet() : null;
        if (L && L.weapon) {
          document.querySelectorAll('#screen .small, #screen div').forEach(function (el) {
            if (el.children.length === 0 && /오른손에 (몽둥이|검|도끼|창|활|지팡이)/.test(el.textContent || '')) {
              el.textContent = el.textContent.replace(/오른손에 (몽둥이|검|도끼|창|활|지팡이)/, '오른손에 ' + L.weapon);
            }
          });
        }
      } catch (e) { }
    } catch (e) { }
  }
  V.fix = fix;
  if (window.render && !window.render.__v73) {
    var _r = window.render;
    window.render = function () {
      var r = _r.apply(this, arguments);
      try { fix(); } catch (e) { }
      return r;
    };
    window.render.__v73 = 1;
  }
  V.facts = function () { return { ver: 73, todo: storyTodo() }; };
})();
