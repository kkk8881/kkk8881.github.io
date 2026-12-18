/* ── 직업의 옷과 그림 · 자유로운 출발 ─────────────────────────
   '새로하기 → 종족 → 직업'에서 직업을 고르면 그 직업의 복장이
   실제로 몸에 걸치고, 들판·마을·전투·캐릭터 창의 전신 그림이
   직업에 맞는 붓그림으로 바뀐다. 장비를 갈아입으면 옷 그림도
   그대로 따라간다. 그리고 '잿빛의 서(잿불의 서)'로 시작하던
   첫 임무를 걷어 내, 마을 사람에게 일을 받으며 자유롭게 걷는다. */
(function () {
  'use strict';
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  var OUTFIT = {
    warrior: { item: 'a40', name: '전사의 사슬 갑옷', def: 3, price: 70, cls: 'chain', art: 'img/btl/hero-chain.png', artF: 'img/btl/hero-chain-f.png', cloth: '사슬', color: '#5a5a62', weapon: '도끼', helm: '가죽모자', },
    swordsman: { item: 'a41', name: '검사의 사슬 갑옷', def: 3, price: 60, cls: 'chain', art: 'img/btl/ally-guard.png', artF: 'img/btl/hero-chain-f.png', cloth: '사슬', color: '#3f5070', weapon: '검', helm: '없음', },
    spearman: { item: 'a42', name: '창병의 사슬 갑옷', def: 3, price: 66, cls: 'chain', art: 'img/npc/npc-guard.png', artF: 'img/btl/hero-chain-f.png', cloth: '사슬', color: '#4a3524', weapon: '창', helm: '투구', },
    archer: { item: 'a43', name: '궁수의 가죽 조끼', def: 2, price: 58, cls: 'leather', art: 'img/btl/ally-archer.png', artF: 'img/btl/hero-leather-f.png', cloth: '가죽', color: '#46603f', weapon: '활', helm: '가죽모자', },
    hunter: { item: 'a44', name: '사냥꾼의 가죽 조끼', def: 2, price: 54, cls: 'leather', art: 'img/btl/hero-leather.png', artF: 'img/btl/hero-leather-f.png', cloth: '가죽', color: '#4a3524', weapon: '활', helm: '가죽모자', },
    thief: { item: 'a45', name: '도적의 검은 옷', def: 1, price: 46, cls: 'cloth', art: 'img/btl/hero-cloth.png', artF: 'img/btl/hero-cloth-f.png', cloth: '가죽', color: '#2c2622', weapon: '검', helm: '없음', },
    knight: { item: 'a46', name: '기사의 판금 갑옷', def: 5, price: 120, cls: 'plate', art: 'img/btl/hero-plate.png', artF: 'img/btl/hero-plate-f.png', cloth: '판금', color: '#6a6a70', weapon: '창', helm: '투구', },
    mage: { item: 'a47', name: '비술사의 로브', def: 2, price: 62, cls: 'robe', art: 'img/btl/hero-robe.png', artF: 'img/btl/hero-robe-f.png', cloth: '비단', color: '#7d4f9a', weapon: '지팡이', helm: '뚜껑', },
    priest: { item: 'a48', name: '사제의 성직복', def: 2, price: 58, cls: 'robe', art: 'img/btl/ally-priest.png', artF: 'img/btl/hero-robe-f.png', cloth: '비단', color: '#c9b48a', weapon: '지팡이', helm: '없음', },
    healer: { item: 'a49', name: '치유사의 로브', def: 2, price: 56, cls: 'robe', art: 'img/btl/hero-robe.png', artF: 'img/btl/hero-robe-f.png', cloth: '비단', color: '#c9b48a', weapon: '지팡이', helm: '없음', },
    shaman: { item: 'a50', name: '주술사의 로브', def: 2, price: 56, cls: 'robe', art: 'img/btl/hero-robe.png', artF: 'img/btl/hero-robe-f.png', cloth: '비단', color: '#6a3a52', weapon: '지팡이', helm: '뚜껑', },
    alchemist: { item: 'a51', name: '연금술사의 외투', def: 2, price: 64, cls: 'robe', art: 'img/btl/hero-robe.png', artF: 'img/btl/hero-robe-f.png', cloth: '비단', color: '#46603f', weapon: '지팡이', helm: '뚜껑', },
    smith: { item: 'a52', name: '대장장이의 가죽 앞치마', def: 2, price: 52, cls: 'leather', art: 'img/btl/smith.png', artF: 'img/btl/hero-leather-f.png', cloth: '가죽', color: '#7a3a32', weapon: '도끼', helm: '가죽모자', },
    cook: { item: 'a53', name: '요리사의 앞치마', def: 1, price: 36, cls: 'cloth', art: 'img/btl/villager-m.png', artF: 'img/btl/villager-f.png', cloth: '평민복', color: '#c9b48a', weapon: '없음', helm: '없음', },
    farmer: { item: 'a54', name: '농부의 일복', def: 1, price: 30, cls: 'cloth', art: 'img/btl/villager-m.png', artF: 'img/btl/villager-f.png', cloth: '평민복', color: '#6a4a30', weapon: '없음', helm: '가죽모자', },
    shepherd: { item: 'a55', name: '목동의 외투', def: 1, price: 34, cls: 'cloth', art: 'img/btl/peddler.png', artF: 'img/btl/villager-f.png', cloth: '평민복', color: '#46603f', weapon: '없음', helm: '없음', },
    fisher: { item: 'a56', name: '어부의 방수 외투', def: 2, price: 42, cls: 'cloth', art: 'img/btl/hero-cloth.png', artF: 'img/btl/hero-cloth-f.png', cloth: '평민복', color: '#3f5070', weapon: '없음', helm: '없음', },
    miner: { item: 'a57', name: '광부의 두꺼운 옷', def: 2, price: 40, cls: 'cloth', art: 'img/btl/villager-m.png', artF: 'img/btl/villager-f.png', cloth: '평민복', color: '#5a5a62', weapon: '도끼', helm: '투구', },
    merchant: { item: 'a58', name: '상인의 여행 외투', def: 2, price: 60, cls: 'cloth', art: 'img/btl/peddler.png', artF: 'img/btl/hero-cloth-f.png', cloth: '비단', color: '#6a3a52', weapon: '없음', helm: '없음', },
    bard: { item: 'a59', name: '음유시인의 옷', def: 1, price: 48, cls: 'cloth', art: 'img/btl/hero.png', artF: 'img/btl/hero-robe-f.png', cloth: '비단', color: '#6a3a52', weapon: '없음', helm: '가죽모자', },
    wanderer: { item: 'a60', name: '떠돌이의 외투', def: 2, price: 44, cls: 'leather', art: 'img/btl/hero-cloth.png', artF: 'img/btl/hero-cloth-f.png', cloth: '가죽', color: '#4a3524', weapon: '검', helm: '없음', }
  };
  var FEM_ART = {
    'img/btl/hero-cloth.png': 'img/btl/hero-cloth-f.png',
    'img/btl/hero-leather.png': 'img/btl/hero-leather-f.png',
    'img/btl/hero-chain.png': 'img/btl/hero-chain-f.png',
    'img/btl/hero-plate.png': 'img/btl/hero-plate-f.png',
    'img/btl/hero-robe.png': 'img/btl/hero-robe-f.png'
  };
  window.V27_OUTFIT = OUTFIT;

  function outfitOf(jid) { return OUTFIT[jid] || OUTFIT.wanderer; }
  window.jobOutfitOf = outfitOf;

  /* 옷을 아이템으로 등록한다: 값·방어는 조금, 저마다 다른 빛깔의 설명 */
  Object.keys(OUTFIT).forEach(function (jid) {
    var o = OUTFIT[jid];
    if (!window.ITEMS || ITEMS[o.item]) return;
    ITEMS[o.item] = {
      id: o.item, name: o.name, kind: '방어구', def: o.def, price: o.price,
      sell: Math.round(o.price * .45), weight: 1.8,
      desc: (JOBS && JOBS[jid] ? JOBS[jid].name : '직업') + '의 옷. 그 일을 하는 사람이 입는다.'
    };
  });

  function artFor(o) {
    if (G && G.gender === 'f') return o.artF || FEM_ART[o.art] || o.art;
    return o.art;
  }
  window.jobFigUrl = function (jid) {
    return artFor(outfitOf(jid));
  };

  /* 직업을 몸에 새긴다: 옷을 걸치고 그림을 바꾼다 */
  window.applyJobLook = function (jid) {
    if (!G || !jid) return;
    var o = outfitOf(jid);
    var j = (window.JOBS && JOBS[jid]) || null;
    G.jobArt = artFor(o);
    G.jobCls = o.cls;
    G.jobArmor = o.item;
    G.jobOutfitName = o.name;
    if (ITEMS[o.item]) { if (!G.bag) G.bag = {}; G.bag[o.item] = (G.bag[o.item] || 0) + 1; }
    G.equip = G.equip || {};
    G.equip.armor = o.item;
    try { if (window.dressFacts) { } } catch (e) { }
    if (G.look) {
      if (o.weapon) G.look.weapon = o.weapon;
      if (o.helm) G.look.helm = o.helm;
      if (o.cloth) G.look.cloth = o.cloth;
      if (o.color) G.look.clothColor = o.color;
    }
  };

  /* 전신 그림: 직업의 옷을 입고 있으면 그 직업의 그림 */
  var HUMANISH = { human: 1, halfelf: 1, halfblood: 1, halfling: 1, gnome: 1 };
  if (window.heroFigUrl) {
    var _hf = window.heroFigUrl;
    window.heroFigUrl = function () {
      try {
        if (G && !G.monster && G.jobArt && HUMANISH[(G.race || 'human')]) {
          var node = (window.evoNode && G.evo) ? evoNode() : null;
          var wore = !G.equip || !G.equip.armor || G.equip.armor === G.jobArmor;
          if (wore && !(node && node.art)) return (G.job && G.job.main) ? window.jobFigUrl(G.job.main) : G.jobArt;
        }
      } catch (e) { }
      return _hf.apply(this, arguments);
    };
  }

  /* 꾸미기·만들기 화면도 직업 그림으로 */
  function paintPreview(host, jid) {
    try {
      if (!host || !jid) return;
      var o = outfitOf(jid);
      var j = (window.JOBS && JOBS[jid]) || null;
      var art = window.jobFigUrl(jid);
      var im = host.querySelector('#crFig') || host.querySelector('.crprev .heroart img') || host.querySelector('.lkwrap .heroart img');
      if (im && im.getAttribute('src') !== art) im.src = art;
      var holder = im && im.parentElement;
      if (holder) holder.classList.add('jobfig');
      var cap = host.querySelector('#crWear') || host.querySelector('.cvwear');
      if (cap) cap.textContent = outfitLineOf(jid);
      /* '처음 쥐는 것 · … · 가죽 조끼' 같은 안내도 그 직업의 옷으로 */
      var smalls = host.querySelectorAll('.small');
      for (var i = 0; i < smalls.length; i++) {
        if (/가죽 조끼/.test(smalls[i].textContent)) smalls[i].textContent = smalls[i].textContent.replace(/가죽 조끼/, o.name);
      }
    } catch (e) { }
  }
  function curJobId() { return (window.UI && UI.crJob) || (G && G.job && G.job.main) || ''; }
  /* 직업을 고르면 옷차림 요약도 그 직업의 것으로 바뀐다 (평민복 그대로 두지 않는다) */
  function applyLookOf(jid) {
    try {
      var o = outfitOf(jid);
      var L = window.lookGet ? lookGet() : (G && G.look);
      if (!L) return;
      if (o.cloth) L.cloth = o.cloth;
      if (o.color) L.clothColor = o.color;
      if (o.weapon) L.weapon = o.weapon;
      if (o.helm) L.helm = o.helm;
    } catch (e) { }
  }
  function outfitLineOf(jid) {
    var o = outfitOf(jid);
    var j = (window.JOBS && JOBS[jid]) || null;
    var bits = [];
    if (o.weapon && o.weapon !== '없음') bits.push(o.weapon);
    if (o.helm && o.helm !== '없음') bits.push(o.helm);
    return (j ? j.name + ' · ' : '') + o.name + (bits.length ? ' · ' + bits.join(' · ') : '');
  }

  /* 직업 버튼을 누르면 그 자리에서 옷차림 요약이 바뀐다 */
  ['crJob', 'sfPickJob'].forEach(function (k) {
    if (!window.ACT || !ACT[k]) return;
    var o0 = ACT[k];
    ACT[k] = function (jid) {
      var r = o0.apply(this, arguments);
      try { applyLookOf(jid || curJobId()); if (window.render) render(); } catch (e) { }
      return r;
    };
  });

  if (window.VIEWS && VIEWS.create) {
    var _vc = VIEWS.create;
    VIEWS.create = function (sc) {
      _vc.apply(this, arguments);
      try {
        var jid = curJobId();
        paintPreview(sc, jid);
        var prev = sc.querySelector('.crprev2') || sc.querySelector('.crprev') || sc.querySelector('.lkwrap');
        if (prev && !sc.querySelector('.v27jobline')) {
          var d = document.createElement('div');
          d.className = 'v27jobline';
          var j = window.JOBS && JOBS[jid];
          d.textContent = '직업 그림 · ' + (j ? j.name : '떠돌이') + '의 옷차림이 들판과 전투에 그대로 나타난다';
          prev.parentNode.insertBefore(d, prev.nextSibling);
        }
      } catch (e) { }
    };
  }
  if (window.VIEWS && VIEWS.look) {
    var _vl = VIEWS.look;
    VIEWS.look = function (sc) {
      _vl.apply(this, arguments);
      try { if (!(G && G.monster)) paintPreview(sc, curJobId()); } catch (e) { }
    };
  }


  /* '재의 부름(start_00)' 자리에 자유 출발 안내를 세운다:
     종족 소개를 마친 이도, 곧장 시작한 이도 마을에서 걸음을 떼게 */
  window.ACT.v27FreeGo = function () {
    try {
      G.story = '';
      G.flags = G.flags || {};
      G.flags.v27free = 1;
      try { autoSave(); } catch (e) { }
      go('region');
      toast('마을 사람들에게 말을 걸어 일을 받자');
    } catch (e) { }
  };
  if (window.S && window.STORY) {
    S('start_00', null, '자유로운 출발',
      '길은 정해지지 않았다.\n' +
      '누구에게 먼저 말을 걸어도 좋다.\n' +
      '마을의 촌장·대장장이·경비대장·약초꾼이 저마다 사연과 일을 품고 있다.\n' +
      '들판으로 나가면 사냥꾼과 병사, 장인들이 일하며 돌아다니고,\n' +
      '적국 사람끼리 마주치면 싸움이 붙는다.\n' +
      '가서 겪어 보라.',
      { act: 1, choices: [{ t: '마을로 걸어간다', act: 'v27FreeGo' }] });
  }

  /* ── 잿빛의 서로 시작하던 첫 임무를 걷어 낸다 ───────────────── */
  if (window.enterStory) {
    var _enter = window.enterStory;
    window.enterStory = function (id, opts) {
      try {
        if (UI.v27FreeStart || (G && G.flags && G.flags.v27free)) {
          var sid = String(id || '');
          if (/^a1_/.test(sid) || sid === 'start_home') { UI.v27SkippedMain = 1; return; }
        }
      } catch (e) { }
      return _enter.apply(this, arguments);
    };
  }
  var _crStart = window.ACT && ACT.crStart;
  if (_crStart) {
    ACT.crStart = function () {
      var jid = curJobId();
      UI.v27FreeStart = 1; UI.v27SkippedMain = 0;
      var r = _crStart.apply(this, arguments);
      UI.v27FreeStart = 0;
      try {
        if (G) {
          applyJobLook(jid || (G.job && G.job.main));
          if (UI.v27SkippedMain) {
            G.flags = G.flags || {};
            G.flags.v27free = 1;
            if (UI.view !== 'story' && UI.view !== 'battle') {
              UI.v27SkippedMain = 0;
              G.story = '';
              try { autoSave(); } catch (e) { }
              go('region');
              toast('마을에서 자유롭게 출발한다 · 사람들에게 말을 걸어 일을 받자');
            }
          }
        }
      } catch (e) { }
      return r;
    };
  }
  /* 성별을 바꾸면 직업 그림도 그에 맞게 다시 고른다 */
  function refreshJobArt() {
    try { if (G && G.job && G.job.main && G.jobArt) { G.jobArt = window.jobFigUrl(G.job.main); } } catch (e) { }
  }
  ['crGender', 'sfSex'].forEach(function (k) {
    if (window.ACT && ACT[k]) {
      var o = ACT[k];
      ACT[k] = function () { var r = o.apply(this, arguments); refreshJobArt(); return r; };
    }
  });

  /* 옛 저장(잿불의 서 첫 장면)으로 이어도 첫 임무가 다시 붙지 않는다 */
  if (window.ACT && ACT.titleNew) {
    var _tn = ACT.titleNew;
    ACT.titleNew = function () { UI.v27FreeStart = 1; var r = _tn.apply(this, arguments); UI.v27FreeStart = 0; return r; };
  }
})();
