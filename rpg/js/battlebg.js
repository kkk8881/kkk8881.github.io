/* ── 전투 배경: 장소·계절·날씨에 맞춘 그림 ─────────────────── */
(function () {
  'use strict';
  /* 지형별 그림. 흐린 하늘·먼 안개·바닥이 이어지는 전장 그림 한 장씩. */
  var ART = {
    village: 'village', capital: 'village', domain: 'village', town: 'village', camp: 'village',
    forest: 'forest', swamp: 'forest', lake: 'forest',
    port: 'harbor', coast: 'harbor', sea: 'harbor', island: 'harbor',
    tomb: 'dungeon', temple: 'dungeon', tower: 'dungeon', ruins: 'dungeon',
    dungeon: 'dungeon', cave: 'dungeon', under: 'dungeon', ucity: 'dungeon', mine: 'dungeon',
    plains: 'plains', canyon: 'plains', fortress: 'plains', hill: 'plains',
    peaks: 'snow', snow: 'snow'
  };
  /* 땅속·실내는 겨울이어도 눈이 쌓이지 않는다 */
  var UNDER = { tomb: 1, temple: 1, tower: 1, ruins: 1, dungeon: 1, cave: 1, under: 1, ucity: 1, mine: 1 };
  var SEA = { port: 1, coast: 1, sea: 1, island: 1 };
  var WX = { '맑음': 'clear', '흐림': 'cloud', '비': 'rain', '눈': 'snow', '안개': 'fog', '바람': 'wind' };

  function timeKey() {
    var h = (G && G.hour !== undefined) ? G.hour : 12;
    if (h >= 5 && h < 8) return 'dawn';
    if (h >= 8 && h < 17) return 'day';
    if (h >= 17 && h < 20) return 'dusk';
    return 'night';
  }
  function artOf(place, terrain) {
    var id = terrain || place || (G && G.place) || 'plains';
    var a = ART[id] || ART[(G && G.place) || ''] || 'plains';
    if (!UNDER[id] && a !== 'harbor' && G && G.season === '겨울') a = 'snow';
    return a;
  }
  function sceneLayer(art) {
    return '<div class="btlbg" aria-hidden="true">' +
      '<img src="img/bg/' + art + '.jpg" alt="" loading="lazy" decoding="async">' +
      '<i class="ovl"></i><i class="hz"></i><i class="wx"></i></div>';
  }
  function dress(box, art, extra) {
    if (!box || !window.G) return;
    box.classList.add('hasbg');
    var field = box.querySelector('.btlfield') || box;
    ['t-dawn', 't-day', 't-dusk', 't-night'].forEach(function (c) { box.classList.remove(c); });
    ['w-clear', 'w-cloud', 'w-rain', 'w-snow', 'w-fog', 'w-wind'].forEach(function (c) { box.classList.remove(c); });
    box.classList.add('t-' + timeKey());
    box.classList.add('w-' + (WX[G.weather] || 'clear'));
    box.setAttribute('data-btl', art);
    if (extra) box.classList.add(extra);
    var old = document.querySelector('.btlbg');
    if (old) old.parentNode.removeChild(old);
    (field.querySelector('.btlfieldin') || field).insertAdjacentHTML('afterbegin', sceneLayer(art));
  }
  function wrap(name, pick) {
    var old = VIEWS[name];
    if (!old) return;
    VIEWS[name] = function (sc) {
      old(sc);
      try { dress(sc.querySelector('.battle'), pick()); } catch (e) { }
    };
  }
  wrap('battle', function () {
    var B = UI.battle;
    return artOf((G && G.place) || 'plains', B && B.tower ? 'tower' : null);
  });
  wrap('seabattle', function () { return 'harbor'; });
  wrap('bandbattle', function () {
    var B = UI.bandBattle;
    var t = B && B.terrain;
    var art = t ? artOf(t, t) : artOf((G && G.place) || 'plains');
    if (t === 'snow') art = 'snow';
    return art;
  });
})();
