/* ── 지도 위 사람: 붓그림 전신 스프라이트 ───────────────── */
(function () {
  'use strict';
  function esc2(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  function nh(s) { var h = 0; s = String(s || ''); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 99991; return h; }
  function f1(n) { return Math.round(n * 10) / 10; }
  /* 사람마다 조금씩 다르게: 키·좌우·색·밝기 */
  function variant(id) {
    var h = nh(id);
    return {
      hh: 34 + (h % 4) * 3,          /* 34·37·40·43 */
      flip: ((h >> 3) & 1) === 1,
      hue: ((h % 9) - 4) * 7,        /* -28 ~ 28 */
      sat: 0.82 + ((h >> 5) % 5) * 0.06,
      bri: 0.92 + ((h >> 7) % 4) * 0.05
    };
  }
  var MDEF = '<defs><radialGradient id="mpgrad" cx="0.5" cy="0.46" r="0.64">' +
    '<stop offset="0.52" stop-color="#fff"/><stop offset="0.8" stop-color="#fff" stop-opacity=".7"/>' +
    '<stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>' +
    '<mask id="mpmask" maskContentUnits="objectBoundingBox"><rect x="0" y="0" width="1" height="1" fill="url(#mpgrad)"/></mask></defs>';
  function sprite(url, x, y, v, walking) {
    var h = v.hh, w = h * 0.5;
    var body = '<image href="' + url + '" x="' + f1(-w / 2) + '" y="' + f1(-h) + '" width="' + f1(w) + '" height="' + f1(h) + '" preserveAspectRatio="none" mask="url(#mpmask)" ' +
      'style="filter:hue-rotate(' + v.hue + 'deg) saturate(' + v.sat.toFixed(2) + ') brightness(' + v.bri.toFixed(2) + ')"/>';
    return MDEF + '<ellipse cx="0" cy="0.6" rx="' + f1(w * 0.44) + '" ry="' + f1(h * 0.075) + '" fill="rgba(0,0,0,.42)"/>' +
      '<g class="mpfig' + (v.flip ? ' fl' : '') + (walking ? ' wk' : '') + '" transform="translate(' + f1(x) + ',' + f1(y) + ')">' + body + '</g>';
  }
  window.tmPersonArt = function (p, idx) {
    var role = window.npcArtRole ? npcArtRole(p.job || p.name || '') : 'merchant';
    var v = variant(p.id || ('p' + idx));
    var s = sprite('img/npc/sp-' + role + '.jpg', p.x, p.y, v, true);
    s += '<rect class="tmhit" x="' + f1(p.x - 22) + '" y="' + f1(p.y - 28) + '" width="44" height="44" onclick="A(\'tmPerson\',\'' + esc2(p.id) + '\')"/>';
    return s;
  };
  /* 내 모습: 같은 그림 결로, 걷는 방향에 따라 뒤집는다 */
  window.tmWalkFigure = function (x, y) {
    var dir = (G && G.tw && G.tw.dir) || 's';
    var moving = !!(G && G.tw && G.tw.moving);
    var v = { hh: 40, flip: dir === 'w' || dir === 'e' ? dir === 'w' : false, hue: 0, sat: 1, bri: 1 };
    return sprite('img/npc/sp-hero.jpg', x, y, v, moving);
  };
})();
