/* ── v43: 한 판의 이름표 — 조사 맞춤 · 불가의 이야기 · 전장 표적 · 명작 · 들판 갈래
   각 갈래는 제 파일에 있고(v43josa·v43battle·v43camp·v43craft·v43field),
   여기서는 한자리에 모아 살피고(tick) 검사에 답한다. */
(function () {
  'use strict';
  var V43 = window.V43 = window.V43 || {};

  V43.tick = function () {
    if (V43._quiet) return;
    if (!window.G || !G.name) return;
    try { if (V43.titles) V43.titles(); } catch (e) { }
  };
  try { setInterval(function () { try { V43.tick(); } catch (e) { } }, 2600); } catch (e) { }

  V43.facts = function () {
    var out = { on: !!(window.V43D && V43D.TALES && V43D.WORK && V43D.SPAWN) };
    try { out.josa = V43.josaFacts(); } catch (e) { }
    try { out.camp = V43.campFacts(); } catch (e) { }
    try { out.form = V43.formFacts(); } catch (e) { }
    try { out.targets = V43.targetFacts(); } catch (e) { }
    try { out.craft = V43.craftFacts(); } catch (e) { }
    try { out.field = V43.fieldFacts(); } catch (e) { }
    return out;
  };
  /* 화면 어디서나 괄호 조사를 한 번 더 훑는다 (창을 닫은 뒤 등) */
  V43.sweep = function () { try { V43.fixDom(); } catch (e) { } };
  window.V43 = V43;
})();
