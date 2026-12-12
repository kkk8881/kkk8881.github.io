/* ── 시작과 마무리 ─────────────────────────── */
(function () {
  buildHeroes();
  var saved = loadRaw('auto');
  G = null;
  var app = document.getElementById('app');
  if (!app) return;

  /* 전투 뒤 길 돌아가기 */
  var oldEnd = ACT.bEnd;
  ACT.bEnd = function () {
    var B = UI.battle; if (!B) { go('region'); return; }
    var back = B.back || 'region', won = G.hp > 0;
    /* 보상·수배범 처치·편 가담 같은 앞선 마무리를 먼저 거친다 */
    try { oldEnd.apply(this, arguments); } catch (e) { try { console.error(e); } catch (e2) { } }
    if (!won) { G.hp = Math.max(1, Math.round(hpMax() * .3)); G.place = 'village'; autoSave(); go('region'); return; }
    if (back === 'storyboss') {
      var n = curNode();
      if (n && n.next) { enterStory(n.next); return; }
      go('story'); return;
    }
    if (back === 'dungeon') {
      toast('층을 지났다');
      UI.dunFloor = (UI.dunFloor || 1) + 1;
      go('dungeon'); return;
    }
    if (back === 'practice') { go('practice'); return; }
    if (back === 'tower') { go('tower'); return; }
    if (back === 'city') { go('city'); return; }
    go('region');
  };

  /* 첫 안내 */
  var guideShown = false;
  var oldRender = render;
  render = function () {
    oldRender();
    if (G && !guideShown && !G.flags.guideDone && UI.view !== 'title' && UI.view !== 'start' && UI.view !== 'story' && UI.view !== 'path' && UI.view !== 'create' && UI.view !== 'look' && UI.view !== 'monster' && UI.view !== 'monsterlook' && UI.view !== 'guide' && UI.view !== 'practice') {
      guideShown = true;
      setTimeout(function () { if (G && !G.flags.guideDone) { go('guide'); } }, 400);
    }
  };

  /* 안내 마치면 표시 */
  var oldGuide = VIEWS.guide;
  VIEWS.guide = function (sc) {
    oldGuide(sc);
    if (G && (G.guide || 0) >= GUIDE_STEPS.length) G.flags.guideDone = 1;
  };

  /* 사냥·전투 뒤 자동 저장 표시 */
  setInterval(function () {
    if (G) { G.playSec = (G.playSec || 0) + 5; if (G.playSec % 60 === 0) autoSave(); }
  }, 5000);

  if (G) applySettings();
  render();
  var bl = document.getElementById('bootload'); if (bl) bl.style.display = 'none';
})();
