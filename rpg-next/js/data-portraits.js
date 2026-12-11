/* ── 그림: 초상화와 배경 ─────────────────────────────── */
(function () {
  window.PORTRAIT = {
    heroine: 'img/p_heroine.jpg', lord: 'img/p_lord.jpg', captain: 'img/p_captain.jpg',
    orc: 'img/p_orc.jpg', shaman: 'img/p_shaman.jpg', priest: 'img/p_priest.jpg',
    angel: 'img/p_angel.jpg', dullahan: 'img/p_dullahan.jpg', merchant: 'img/p_merchant.jpg'
  };
  window.SCENE_BG = {
    village: 'img/bg_village.jpg', port: 'img/bg_port.jpg', coast: 'img/bg_port.jpg',
    domain: 'img/bg_castle.jpg', capital: 'img/bg_castle.jpg', fortress: 'img/bg_castle.jpg',
    forest: 'img/bg_forest.jpg', peaks: 'img/bg_forest.jpg', plains: 'img/bg_forest.jpg',
    canyon: 'img/bg_mine.jpg', ruins: 'img/bg_mine.jpg', swamp: 'img/bg_mine.jpg',
    lake: 'img/bg_forest.jpg', tomb: 'img/bg_prison.jpg', temple: 'img/bg_castle.jpg', tower: 'img/bg_castle.jpg'
  };
  window.portraitOf = function (npc) {
    if (!npc) return PORTRAIT.heroine;
    if (npc.joc) return PORTRAIT.heroine;
    if (npc.job === '사제' || npc.job === '주교' || npc.job === '신탁관') return PORTRAIT.priest;
    if (npc.job === '상인' || npc.job === '잡화상' || npc.job === '곡물 상인' || npc.job === '무기 상인') return PORTRAIT.merchant;
    if (npc.job === '경비대장' || npc.job === '경비병') return PORTRAIT.captain;
    return PORTRAIT.heroine;
  };
  window.sceneBg = function (place) { return SCENE_BG[place] || 'img/bg_village.jpg'; };
  window.portraitHtml = function (src, name) {
    return '<img class="portrait" src="' + src + '" alt="' + (name || '초상화') + '" loading="lazy" onerror="this.style.display=\'none\'">';
  };
  window.bgHtml = function (place, label) {
    return '<div class="scenebg" style="background-image:linear-gradient(180deg,rgba(10,8,6,.1),rgba(10,8,6,.75)),url(\'' + sceneBg(place) + '\')"><span>' + (label || '') + '</span></div>';
  };
})();
