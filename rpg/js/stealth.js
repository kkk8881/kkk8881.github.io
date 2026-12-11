/* ── 은신 · 시야 부채꼴 · 은신 게이지 (워테일즈식) ─────────────
   수풀·덤불·폐허·바위 그늘에 들어가면 저절로 은신이 켜지고,
   탁 트인 곳으로 나가면 풀린다. 오래 숨어 있으면 게이지가 줄고
   멈춰 서면 차오르며, 다 닳으면 들킨다. 무거운 갑옷·큰 무기는
   게이지가 빨리 닳는다. 적에게는 시야 부채꼴이 보인다. */
(function () {
  'use strict';
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function num(n) { return Math.round(n * 100) / 100; }

  function st() {
    if (!G.snk) G.snk = { on: 0, auto: 1, g: 1, seen: 0, toggle: 0, caught: 0, sneak: 0 };
    if (G.snk.g == null) G.snk.g = 1;
    return G.snk;
  }
  /* 무거운 갑옷·큰 무기: 게이지가 빨리 닳는다 */
  function gear() {
    var w = 0;
    try {
      Object.keys(G.equip || {}).forEach(function (k) { var it = ITEMS[G.equip[k]]; if (it) w += (it.weight || 1); });
    } catch (e) { }
    var armor = 0;
    try { armor = (window.eff ? eff().def : 0); } catch (e) { }
    var mul = 1 + cl(w - 20, 0, 120) / 140 + cl(armor - 25, 0, 90) / 120;
    return { w: w, armor: armor, mul: cl(mul, .75, 2.1) };
  }
  function coverWord(c) { return c >= .7 ? '수풀 그늘' : c >= .4 ? '바위 그늘' : c >= .18 ? '엉성한 가림' : '탁 트인 곳'; }

  /* 시야: 거리·각도·가림·밤 */
  function sees(ex, ey, dir, halfDeg, len, opt) {
    opt = opt || {};
    var px2 = opt.px, py2 = opt.py;
    var dx = px2 - ex, dy = py2 - ey, d = Math.hypot(dx, dy);
    var cov = opt.cover || 0, sn = st();
    var L = len * (opt.night ? .72 : 1) * (1 - .55 * cov);
    if (sn.on) L *= (1 - .45 * cov) * (0.85);
    if (d > L || d < 1) return { d: d, seen: false };
    var a = Math.atan2(dy, dx), da = Math.abs(((a - dir + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    var half = halfDeg * Math.PI / 180 * (1 - .25 * cov);
    if (da > half) return { d: d, seen: false, da: da };
    return { d: d, seen: true, da: da, back: da > half + .65 };
  }
  /* 부채꼴 그림 */
  function cone(ex, ey, dir, halfDeg, len, col, op) {
    var a0 = dir - halfDeg * Math.PI / 180, a1 = dir + halfDeg * Math.PI / 180;
    var x0 = ex + Math.cos(a0) * len, y0 = ey + Math.sin(a0) * len;
    var x1 = ex + Math.cos(a1) * len, y1 = ey + Math.sin(a1) * len;
    return '<path d="M' + num(ex) + ',' + num(ey) + ' L' + num(x0) + ',' + num(y0) + ' A' + num(len) + ',' + num(len) + ' 0 0 1 ' + num(x1) + ',' + num(y1) + ' Z" fill="' + (col || '#ffd08a') + '" opacity="' + (op == null ? .16 : op) + '"/>';
  }

  /* 들킴 */
  var CAUGHT = {
    wolf: '늑대', goblin2: '고블린', raider: '산적', guard: '경비병', bear: '곰', boar: '멧돼지'
  };
  function caught(id, opt) {
    opt = opt || {};
    var S = st();
    var sn = 0.6 + Math.random() * .4;
    S.on = 0; S.g = 0; S.caught = G.day;
    var nm = opt.name || (window.MON && MON[id] && MON[id].name) || CAUGHT[id] || '무리';
    modal('<div class="disc"><div class="sechead"><span>들켰다</span></div>' +
      '<h3 style="font-size:21px;color:var(--gold3)">숨이 탄로났다</h3>' +
      '<p class="lead">' + nm + '이(가) 고개를 돌려 이쪽을 본다. ' + (opt.reason === 'gauge' ? '은신 게이지가 다 닳았다.' : '숨이 탄로났다.') + '</p>' +
      '<div class="small">기백 ' + Math.round(100 - (G.fatigue || 0)) + ' · ' + G.hour + '시</div>' +
      '<div class="grid2 mt10"><button class="btn ember" onclick="closeModal();A(\'snFight\',\'' + id + '\',\'' + (opt.back || 'map') + '\')">맞선다</button>' +
      '<button class="btn ghost" onclick="closeModal();A(\'snFlee\')">도망친다</button></div></div>');
    if (G.settings && G.settings.vib && navigator.vibrate) try { navigator.vibrate([20, 40, 20]); } catch (e) { }
    return sn;
  }
  ACT.snFight = function (id, back) {
    try { startBattle(id, { back: back || 'map' }); } catch (e) { }
  };
  ACT.snFlee = function () {
    var T = G.ww;
    if (T && T.x) { T.x = cl(T.x + (Math.random() - .5) * 46, 6, 354); T.y = cl(T.y + (Math.random() - .5) * 46, 6, 414); }
    toast('숨을 죽이고 빠져나왔다');
    if (window.render) render();
  };

  /* 뒤에서 기습: 적이 배치 전에 한 번 맞고 시작 */
  function sneakAttack(id, back, name) {
    try {
      startBattle(id, { back: back || 'map' });
      var B = UI.battle; if (!B) return;
      var d = Math.max(3, Math.round((window.eff ? eff().atk : 5) * 1.9));
      if (B.foeArmor > 0) { var ab = Math.min(B.foeArmor, d); B.foeArmor -= ab; d -= ab; }
      B.foe.hp = Math.max(0, B.foe.hp - d);
      try { pushLog('기습했다 · ' + (name || B.foe.name) + '이(가) 배치 전에 ' + d + ' 피해를 입었다.', 'me'); } catch (e) { }
      st().sneak++;
      toast('뒤에서 기습했다 · ' + d + ' 피해');
      render();
    } catch (e) { }
  }

  /* ── 게이지 진행 ─────────────────────────────
     cover: 0~1, moving: 걷는 중인가 */
  function step(dt, cover, moving, opt) {
    opt = opt || {};
    var S = st();
    if (S.auto && !S.toggle) {
      var want = cover >= (opt.threshold == null ? .22 : opt.threshold) ? 1 : 0;
      if (want && !S.on) { S.on = 1; if (opt.silent !== 1) toast('수풀에 몸을 숨겼다 · 은신'); }
      else if (!want && S.on && !opt.keepOn) { S.on = 0; }
    }
    if (S.on) {
      var gm = gear().mul;
      if (moving) S.g = cl(S.g - dt * .058 * gm * (opt.fast ? 1.5 : 1), 0, 1);
      else S.g = cl(S.g + dt * .075, 0, 1);
      if (S.g <= 0) { S.on = 0; S.g = .05; return { caught: 1 }; }
    } else {
      S.g = cl(S.g + dt * .12, 0, 1);
    }
    return { on: S.on, g: S.g };
  }

  /* ── 화면 위 표시 ──────────────────────────── */
  function hue() {
    var S = st();
    if (!S.on) return 'off';
    return S.g < .3 ? 'danger' : S.g < .62 ? 'warn' : 'ok';
  }
  function hudHtml(o) {
    o = o || {};
    var S = st(), g = gear();
    var cls = 'snhud ' + hue();
    var label = S.on ? (S.g < .3 ? '들킬 위험' : '은신 중') : '은신 꺼짐';
    var left = Math.round(S.g * 100);
    return '<div id="snhud" class="' + cls + '" onclick="A(\'snToggle\')">' +
      '<span class="sneye">' + (S.on ? '◉' : '○') + '</span>' +
      '<span class="snlab">' + label + '<i class="snbar"><b style="width:' + left + '%"></b></i></span>' +
      '<span class="sngear">' + (g.mul > 1.5 ? '무거움' : g.mul > 1.15 ? '보통' : '가벼움') + '</span>' +
      '</div>';
  }
  ACT.snToggle = function () {
    var S = st();
    S.toggle = S.on ? 1 : 0;
    S.auto = 0;
    S.on = S.on ? 0 : 1;
    if (S.on) S.g = Math.max(S.g, .35);
    toast(S.on ? '은신을 켰다 · 걸음이 느려진다' : '은신을 풀었다');
    if (window.render) render();
  };
  ACT.snAuto = function () {
    var S = st(); S.auto = 1; S.toggle = 0; toast('지형에 따라 은신이 저절로 켜진다');
    render();
  };

  /* 화면 표시는 따로 갱신한다 (게이지가 부드럽게 줄어들도록) */
  setInterval(function () {
    try {
      if (!G) return;
      var sc = document.getElementById('screen');
      var el = document.getElementById('snhud');
      if (el && sc) {
        var tmp = document.createElement('div'); tmp.innerHTML = hudHtml();
        var fresh = tmp.firstChild;
        el.replaceWith(fresh);
        var anchor = sc.querySelector('.tmwrap, .bwwrap, .bmwrap, .inwrap, .heroart');
        if (anchor && anchor.parentNode) { try { anchor.parentNode.insertBefore(fresh, anchor); } catch (e) { } }
        else {
          var pad0 = sc.querySelector('.pad') || sc.firstChild;
          if (pad0 && pad0.nextSibling !== fresh) { try { sc.insertBefore(fresh, pad0.nextSibling); } catch (e) { } }
        }
      }
      if (sc) sc.classList.toggle('sn-on', !!st().on);
    } catch (e) { }
  }, 450);

  window.SNK = {
    st: st, gear: gear, sees: sees, cone: cone, caught: caught, stealth: sneakAttack,
    step: step, hud: hudHtml, coverWord: coverWord, toggle: ACT.snToggle
  };
})();
