/* ── 지도 위 사람: 붓그림 전신 스프라이트 ───────────────── */
(function () {
  'use strict';
  function esc2(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  function nh(s) { var h = 0; s = String(s || ''); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 99991; return h; }
  function f1(n) { return Math.round(n * 10) / 10; }
  /* 사람마다 조금씩 다르게: 키·좌우·색·밝기 */
  function variant(id, east) {
    var h = nh(id);
    return {
      hh: 54 + (h % 4) * 3.6,
      flip: ((h >> 3) & 1) === 1,
      hue: east ? 0 : ((h % 9) - 4) * 7,
      sat: east ? .96 : 0.82 + ((h >> 5) % 5) * 0.06,
      bri: 0.92 + ((h >> 7) % 4) * 0.05
    };
  }
  var MDEF = '<defs><radialGradient id="mpgrad" cx="0.5" cy="0.46" r="0.62">' +
    '<stop offset="0.38" stop-color="#fff"/><stop offset="0.66" stop-color="#fff" stop-opacity=".78"/>' +
    '<stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>' +
    '<mask id="mpmask" maskContentUnits="objectBoundingBox"><rect x="0" y="0" width="1" height="1" fill="url(#mpgrad)"/></mask></defs>';
  function sprite(url, x, y, v, walking) {
    var h = v.hh, w = h * 0.5;
    var body = '<image href="' + url + '" x="' + f1(-w / 2) + '" y="' + f1(-h) + '" width="' + f1(w) + '" height="' + f1(h) + '" preserveAspectRatio="none" mask="url(#mpmask)" ' +
      'style="filter:hue-rotate(' + v.hue + 'deg) saturate(' + v.sat.toFixed(2) + ') brightness(' + v.bri.toFixed(2) + ')"/>';
    return '<ellipse cx="0" cy="1" rx="' + f1(w * 0.5) + '" ry="' + f1(h * 0.08) + '" fill="rgba(0,0,0,.5)"/>' +
      '<ellipse cx="0" cy="0" rx="' + f1(w * 0.62) + '" ry="' + f1(h * 0.1) + '" fill="rgba(0,0,0,.18)"/>' +
      '<g class="mpfig' + (v.flip ? ' fl' : '') + (walking ? ' wk' : '') + '">' + body + '</g>';
  }
  window.tmPersonArt = function (p, idx) {
    var east = !!(window.NAT && window.NAT.east(G.place));
    var role = window.npcArtRole ? npcArtRole(window.NAT ? window.NAT.job(p.job || p.name || '', G.place) : (p.job || p.name || '')) : 'merchant';
    var v = variant(p.id || ('p' + idx), east);
    var url = window.NAT ? window.NAT.spriteFor(role, east) : ('img/npc/sp-' + role + '.jpg');
    // 명절이면 옷고름을 더한다
    var fest = window.NAT && window.NAT.festival && window.NAT.festival();
    var s = (idx === 0 ? MDEF : '') + '<g class="tmperson" data-id="' + esc2(p.id) + '" data-name="' + esc2(p.name) + '" data-x="' + f1(p.x) + '" data-y="' + f1(p.y) + '" transform="translate(' + f1(p.x) + ',' + f1(p.y) + ')">';
    s += sprite(url, 0, 0, v, true);
    if (window.NAT) {
      var st = window.NAT.of(G.place);
      // 나라 빛깔 허리띠 (사람마다 다르게 보이도록)
      s += '<path d="M-4.6,-13.2 q4.6,2.4 9.2,0" fill="none" stroke="' + st.c1 + '" stroke-width="1.8" stroke-linecap="round" opacity=".9"/>';
      if (fest) s += window.NAT.sash(0, 0, 1, st.c2);
    }
    s += '<rect class="tmhit" x="-22" y="-30" width="44" height="44" fill="rgba(0,0,0,0)" onclick="A(\'tmPerson\',\'' + esc2(p.id) + '\')"/>';
    s += '</g>';
    return s;
  };
  /* 내 모습: 같은 그림 결로, 걷는 방향에 따라 뒤집는다 */
  window.tmWalkFigure = function (x, y) {
    var dir = (G && G.tw && G.tw.dir) || 's';
    var moving = !!(G && G.tw && G.tw.moving);
    var v = { hh: 38, flip: dir === 'w' || dir === 'e' ? dir === 'w' : false, hue: 0, sat: 1, bri: 1 };
    return '<g transform="translate(' + f1(x) + ',' + f1(y) + ')">' + sprite('img/npc/sp-hero.jpg', 0, 0, v, moving) + '</g>';
  };
})();
