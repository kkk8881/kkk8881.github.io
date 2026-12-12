/* ── 시작과 마무리 ─────────────────────────── */
(function () {
  buildHeroes();
  /* 첫 화면에 쓰는 바탕 천·벽·지붕 그림을 미리 받아 둔다:
     마을에 들어설 때 회색 바닥이나 흰 상자가 스치지 않는다 */
  try {
    if (window.ISO && ISO.preload) {
      ISO.preload(['img/iso/ground-grass-d.jpg', 'img/iso/ground-forest-d.jpg', 'img/iso/ground-dirt-d.jpg',
        'img/iso/ground-stone-d.jpg', 'img/iso/pave-cobble.jpg', 'img/iso/pave-dirt.jpg', 'img/iso/planks.jpg',
        'img/iso/wallstone.jpg', 'img/iso/plaster.jpg', 'img/iso/roof-tile.jpg', 'img/iso/roof-slate.jpg',
        'img/btl/hero.png', 'img/btl/ally-archer.png', 'img/iso/tree-oak.png', 'img/iso/tree-pine.png']);
    }
  } catch (e) { }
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
    /* 그 밖에는 이미 ACT.bEnd가 전투 전 화면(들판·던전·광산·마을)으로 되돌렸다.
       여기서 마을로 덮어쓰지 않는다. */
  };

  /* 첫 안내 */
  var guideShown = false;
  /* 꾸미기·시작 화면에서는 처음 안내가 끼어들지 못한다.
     새로하기 → 종족 → 직업 → 꾸미기 도중에 안내 화면이 덮어쓰던 문제 */
  var CREATE_V = {
    title: 1, start: 1, startpick: 1, startpick2: 1, create: 1, sfbody: 1, sfpick: 1, sfbase: 1,
    look: 1, monster: 1, monsterlook: 1, guide: 1, practice: 1, story: 1, path: 1, dress: 1
  };
  function inCreate() { return !!(CREATE_V[UI.view] || UI.noGuide); }
  var guideTimer = 0;
  function cancelGuide() { if (guideTimer) { clearTimeout(guideTimer); guideTimer = 0; } }
  var oldRender = render;
  render = function () {
    oldRender();
    if (inCreate()) { cancelGuide(); return; }
    if (G && !guideShown && !G.flags.guideDone) {
      guideShown = true;
      guideTimer = setTimeout(function () {
        guideTimer = 0;
        if (G && !G.flags.guideDone && !inCreate()) go('guide');
      }, 400);
    }
  };
  /* 새로하기를 누르면 옛 안내 예약을 모두 버리고, 시작을 마치면 다시 연다 */
  if (ACT.titleNew) {
    var _titleNew0 = ACT.titleNew;
    ACT.titleNew = function () {
      UI.noGuide = 1; guideShown = false; cancelGuide();
      return _titleNew0.apply(this, arguments);
    };
  }
  ['crStart', 'sfBegin', 'sfPickBase'].forEach(function (k) {
    if (!ACT[k]) return;
    var o = ACT[k];
    ACT[k] = function () {
      if (k !== 'sfPickBase') { UI.noGuide = 0; guideShown = false; }
      cancelGuide();
      return o.apply(this, arguments);
    };
  });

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
