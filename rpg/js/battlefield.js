/* ── 전장 지형 사건: 바위·불길·함정·독가스·밀물·얼음 ───────── */
(function () {
  'use strict';
  var EV = {
    peaks: { k: 'rock', n: '바위가 떨어진다', tip: '절벽 위에서 돌이 흔들린다' },
    canyon: { k: 'rock', n: '바위가 떨어진다', tip: '비탈의 돌이 흔들린다' },
    ruins: { k: 'rock', n: '돌이 무너진다', tip: '낡은 벽이 삐걱인다' },
    fortress: { k: 'rock', n: '성벽에서 돌이 떨어진다', tip: '성벽 위에서 돌이 굴러온다' },
    temple: { k: 'fire', n: '불길이 번진다', tip: '제단의 불이 번진다' },
    tower: { k: 'fire', n: '불길이 번진다', tip: '횃불이 튄다' },
    swamp: { k: 'gas', n: '독가스가 샌다', tip: '발밑에서 가스가 샌다' },
    forest: { k: 'vine', n: '덩굴이 휘감는다', tip: '덩굴이 움직인다' },
    plains: { k: 'trap', n: '덫을 밟는다', tip: '풀숲에 덫이 있다' },
    village: { k: 'trap', n: '곰덫을 밟는다', tip: '수레 옆에 덫이 묻혀 있다' },
    lake: { k: 'trap', n: '그물에 걸린다', tip: '물가에 그물이 쳐져 있다' },
    port: { k: 'wave', n: '밀물이 밀려온다', tip: '물이 밀려온다' },
    coast: { k: 'wave', n: '파도가 넘어온다', tip: '파도가 넘어온다' },
    tomb: { k: 'gas', n: '무덤 가스가 샌다', tip: '관에서 가스가 샌다' },
    snow: { k: 'ice', n: '얼음이 갈라진다', tip: '발밑 얼음이 갈라진다' }
  };
  var HIT = {
    rock: { dmg: [.1, .18], s: '', txt: function (n) { return n + '에게 바위가 떨어졌다'; } },
    fire: { dmg: [.08, .14], s: 'burn', txt: function (n) { return n + '에게 불길이 옮겨붙었다'; } },
    gas: { dmg: [.05, .1], s: 'poison', txt: function (n) { return n + '이(가) 독가스를 마셨다'; } },
    vine: { dmg: [.04, .09], s: 'bind', txt: function (n) { return n + '이(가) 덩굴에 묶였다'; } },
    trap: { dmg: [.07, .13], s: 'bleed', txt: function (n) { return n + '이(가) 덫을 밟았다'; } },
    wave: { dmg: [.05, .11], s: '', txt: function (n) { return n + '이(가) 밀물에 휩쓸렸다'; } },
    ice: { dmg: [.05, .1], s: 'freeze', txt: function (n) { return n + '이(가) 얼음 사이로 빠졌다'; } }
  };
  function pickEv() {
    var p = (G && G.place) || 'plains';
    if (UI.battle && UI.battle.tower) p = 'tower';
    if (G && G.season === '겨울' && (p === 'plains' || p === 'forest' || p === 'village' || p === 'peaks')) return EV.snow;
    return EV[p] || EV.plains;
  }
  function init(B) {
    var e = pickEv();
    B.ev = { k: e.k, n: e.n, tip: e.tip, cd: 2 + rnd(2), every: 3 };
  }
  window.btlEvInit = init;
  function applyTo(target) {
    var B = UI.battle, h = HIT[B.ev.k] || HIT.rock;
    var rate = h.dmg[0] + Math.random() * (h.dmg[1] - h.dmg[0]);
    var who = '', d = 0;
    if (target === 'foe') {
      d = Math.max(3, Math.round(B.foe.maxHp * rate));
      if (B.foe.hp - d <= 0) d = Math.max(1, B.foe.hp - 1);
      B.foe.hp = Math.max(0, B.foe.hp - d);
      if (h.s === 'burn') B.foeStatus.burn = 2;
      if (h.s === 'poison') B.foeStatus.poison = 2;
      if (h.s === 'freeze') B.foeStatus.freeze = 1;
      who = B.foe.name;
    } else if (target === 'ally') {
      var alive = B.allies.filter(function (a) { return a.hp > 0; });
      if (!alive.length) return applyTo('player');
      var a = pick(alive);
      d = Math.max(2, Math.round(a.maxHp * rate));
      a.hp = Math.max(0, a.hp - d);
      if (a.hp <= 0) { pushLog(a.name + '이(가) 쓰러졌다.', 'sys'); var bb = a.kind === 'beast' ? G.beasts[a.id] : null; if (bb) { bb.hp = 0; bb.down = 1; } }
      who = a.name;
    } else {
      d = Math.max(2, Math.round(hpMax() * rate));
      if (B.armor > 0) { var ab = Math.min(B.armor, Math.round(d * .4)); B.armor -= ab; d -= ab; }
      G.hp = Math.max(0, G.hp - d);
      if (h.s === 'burn') B.status.burn = 2;
      if (h.s === 'poison') B.status.poison = 2;
      if (h.s === 'freeze') B.status.freeze = 1;
      who = '나';
    }
    pushLog(h.txt(who) + ' · ' + d + ' 피해' + (target === 'foe' && B.foe ? ' (체력 ' + Math.max(0, Math.round(B.foe.hp)) + '/' + Math.round(B.foe.maxHp) + ')' : ''), 'foe');
    if (G.hp <= 0) { if (window.loseBattle) loseBattle(); }
  }
  function fire(B) {
    var r = Math.random();
    var target = r < .45 ? 'foe' : (r < .72 ? 'player' : 'ally');
    pushLog(B.ev.tip, 'sys');
    B.fx = { k: B.ev.k, at: Date.now() };
    applyTo(target);
  }
  function tick() {
    var B = UI.battle; if (!B || B.done) return;
    if (!B.ev) init(B);
    B.ev.cd--;
    if (B.ev.cd <= 0) { fire(B); B.ev.cd = B.ev.every; }
    if (UI.view === 'battle') render();
  }
  /* 라운드가 끝날 때마다 한 칸씩 센다 */
  function hook() {
    var old = window.endRound;
    if (!old || old.__evhooked) return;
    var w = function () {
      var r = old.apply(null, arguments);
      try { tick(); } catch (e) { }
      return r;
    };
    w.__evhooked = 1;
    window.endRound = w;
  }
  hook();
  /* 전투 중에는 화면 틀을 붙잡아 전장이 절반을 차지하게 한다 */
  if (window.render && !window.render.__btlframe) {
    var _r = window.render;
    var _w = function () {
      try {
        var on = ['battle', 'seabattle', 'bandbattle'].indexOf(UI.view) >= 0;
        document.body.classList.toggle('inbattle', on);
      } catch (e) { }
      return _r.apply(null, arguments);
    };
    _w.__btlframe = 1;
    window.render = _w;
  }

  /* 전투 화면이 열릴 때 준비 */
  var oldView = VIEWS.battle;
  VIEWS.battle = function (sc) {
    oldView(sc);
    var B = UI.battle; if (!B) return;
    if (!B.ev) init(B);
    var foe = sc.querySelector('.foe');
    if (foe && !foe.querySelector('.evchip')) {
      var chip = document.createElement('div');
      chip.className = 'evchip' + (B.ev.cd <= 1 ? ' soon' : '');
      chip.innerHTML = '<b>' + B.ev.n + '</b><span>' + (B.ev.cd <= 1 ? '이번 수가 지나면' : B.ev.cd + '수 뒤에') + '</span>';
      foe.appendChild(chip);
    }
    if (B.fx && Date.now() - B.fx.at < 1400) {
      var box = sc.querySelector('.foe') || sc.querySelector('.battle');
      var fx = document.createElement('div');
      fx.className = 'btlfx f-' + B.fx.k;
      fx.setAttribute('aria-hidden', 'true');
      fx.innerHTML = '<i class="a"></i><i class="b"></i><i class="c"></i><b class="a2"></b><b class="cap">' + B.ev.n + '</b>';
      box.appendChild(fx);
      var bt = sc.querySelector('.battle'); if (bt) bt.classList.add('shake');
      var at = B.fx.at;
      setTimeout(function () {
        if (UI.battle && UI.battle.fx && UI.battle.fx.at === at) { UI.battle.fx = null; if (UI.view === 'battle') render(); }
      }, 1450);
    }
  };
})();
