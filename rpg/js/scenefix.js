/* ── 장면 화면(들판·길·광산)의 화면 넓이 처리 한 곳 ─────────────
   여러 파일이 render 를 감싸면서 scenemode 를 서로 꺼 버리는 일이
   없도록, 마지막에 한 번만 정한다. */
(function () {
  'use strict';
  function isScene(v) {
    if (v === 'hunt' || v === 'journey' || v === 'mine') return true;
    if (v === 'region' && !(window.tmIsTown && tmIsTown(G.place))) return true;
    return false;
  }
  var __r = render;
  render = function () {
    __r();
    var on = !!(window.G && UI.view && isScene(UI.view));
    document.documentElement.classList.toggle('scenemode', on);
    if (!on && window.ISO) { try { if (ISO.scene()) ISO.unmount(); } catch (e) { } }
    if (on) { try { if (window.ISO && ISO.scene()) ISO.resize(); } catch (e) { } }
  };
})();
