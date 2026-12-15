/* ── v44: 한 판의 얼굴 — 전장의 결 · 적의 눈 · 우두머리 · 성품 · 벼림 손맛
   각 갈래는 제 파일에 있고(v44battle·v44camp·v44forge),
   여기서는 한자리에 모아 살피고(tick) 검사에 답한다. */
(function () {
  'use strict';
  var V44 = window.V44 = window.V44 || {};


  /* ══ 0. 새 게임을 덮치던 세관 사건을 막는다 ══════════════════
     장사 기록이 아직 없는데도 '눈치'가 비어(NaN) 있는 채로 검문 창이 떠
     종족·직업을 고르는 화면을 가렸다. 값이 숫자로 서 있지 않으면 사건을 열지 않는다. */
  V44.PREGAME = ['title', 'create', 'startpick', 'story', 'guide', 'intro', 'titleNew'];
  try {
    if (window.V42 && V42.tradeFacts && !V42.tradeFacts.__v44) {
      var _tf = V42.tradeFacts;
      V42.tradeFacts = function () {
        var f = _tf.apply(this, arguments);
        if (!f) return f;
        try {
          if (!window.G || !G.name) return null;
          if (window.UI && V44.PREGAME.indexOf(String(UI.view || '')) >= 0) return null;
        } catch (e) { return null; }
        if (typeof f.heat !== 'number' || !isFinite(f.heat)) return null;
        return f;
      };
      V42.tradeFacts.__v44 = 1;
    }
  } catch (e) { }
  /* 화면에 숫자가 아닌 값이 새어 나왔는지 (검사용) */
  V44.oddText = function () {
    try {
      var el = (document.getElementById('modal').classList.contains('on') ? document.getElementById('modal') : document.getElementById('screen'));
      var t = el ? el.innerText : '';
      var bad = [];
      ['NaN', 'undefined', 'null', 'Infinity'].forEach(function (w) { if (t.indexOf(w) >= 0) bad.push(w); });
      return bad;
    } catch (e) { return []; }
  };

  V44.tick = function () {
    if (V44._quiet) return;
    if (!window.G || !G.name) return;
    /* 전장에 들어와 있으면 칸 그림이 전장 크기와 어긋나지 않게 지켜본다 */
    try { if (window.UI && UI.battle && !UI.battle.done) V44.gridSync(); } catch (e) { }
  };
  try { setInterval(function () { try { V44.tick(); } catch (e) { } }, 1200); } catch (e) { }

  V44.facts = function () {
    var out = { on: !!(window.V44D && V44D.TEMPERS && V44D.QUENCH && V44D.BOSSMOVES) };
    try { out.battle = V44.battleFacts(); } catch (e) { }
    try { out.ally = V44.allyFacts(); } catch (e) { }
    try { out.plates = V44.plateFacts(); } catch (e) { }
    try { out.camp = V44.campFacts(); } catch (e) { }
    try { out.forge = V44.forgeFacts(); } catch (e) { }
    try { out.spec = V44.specFacts(); } catch (e) { }
    return out;
  };
  V44.sweep = function () { try { if (window.V43 && V43.sweep) V43.sweep(); } catch (e) { } };

  /* 검사용: 성품·고향이 사람마다 다르게 붙는지 */
  V44.peopleProbe = function (ids) {
    return (ids || []).map(function (cid) {
      var T = V44.temper(cid), H = V44.homeOf(cid);
      return { id: cid, temper: T.n, home: H.n, open: T.open, close: T.close, clash: T.clash };
    });
  };
  window.V44 = V44;
})();
