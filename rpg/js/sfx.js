/* ── 소리: 전투·행동·걸음마다 브라우저가 그 자리에서 만드는 효과음 ──
   오디오 파일을 받아 오지 않고 브라우저의 소리 장치로 바로 만든다.
   그래서 어디서 열어도 소리가 나고, 파일이 없어 조용해지는 일이 없다.
   첫 손길(누르기·키)에 소리 장치를 열고, 위쪽 막대와 설정에서
   '소리 켜짐 / 꺼짐'을 바꿀 수 있다. */
(function () {
  'use strict';
  var C = null, MASTER = null, NOISE = null;

  function want() {
    try { if (window.G && G.settings && G.settings.sound === 0) return false; } catch (e) { }
    return true;
  }
  function ac() {
    if (C) return C;
    var A = window.AudioContext || window.webkitAudioContext;
    if (!A) return null;
    try {
      C = new A();
      MASTER = C.createGain();
      MASTER.gain.value = 0.5;
      MASTER.connect(C.destination);
    } catch (e) { C = null; }
    return C;
  }
  function noiseBuf(c) {
    if (NOISE) return NOISE;
    var n = c.sampleRate * 1.2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n * 0.35);
    NOISE = b; return b;
  }
  /* 한 음 */
  function tone(c, o) {
    var t0 = c.currentTime + (o.at || 0);
    var osc = c.createOscillator(), g = c.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.f || 440, t0);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(Math.max(30, o.f2), t0 + (o.dur || .12));
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.gain || .12), t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + (o.dur || .12));
    var node = osc;
    if (o.lp) { var f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; node.connect(f); node = f; }
    node.connect(g); g.connect(MASTER);
    osc.start(t0); osc.stop(t0 + (o.dur || .12) + .02);
    return osc;
  }
  /* 한 줄의 잡음(휘두름·바람·물보라) */
  function hiss(c, o) {
    var t0 = c.currentTime + (o.at || 0);
    var src = c.createBufferSource(); src.buffer = noiseBuf(c);
    var f = c.createBiquadFilter(), g = c.createGain();
    f.type = o.type || 'bandpass';
    f.frequency.setValueAtTime(o.f || 1400, t0);
    if (o.f2) f.frequency.exponentialRampToValueAtTime(Math.max(60, o.f2), t0 + (o.dur || .18));
    f.Q.value = o.q == null ? 1.1 : o.q;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.gain || .1), t0 + (o.attack || .01));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + (o.dur || .18));
    src.connect(f); f.connect(g); g.connect(MASTER);
    src.start(t0); src.stop(t0 + (o.dur || .18) + .03);
  }

  var SOUNDS = {
    /* ── 전투 ── */
    slash: function (c) { hiss(c, { f: 2600, f2: 700, dur: .16, gain: .16, q: .8 }); tone(c, { f: 900, f2: 300, dur: .10, type: 'triangle', gain: .08 }); },
    stab: function (c) { hiss(c, { f: 3200, f2: 1200, dur: .11, gain: .14, q: 1.4 }); tone(c, { f: 1200, f2: 500, dur: .08, type: 'square', gain: .05 }); },
    arrow: function (c) { hiss(c, { f: 4200, f2: 900, dur: .22, gain: .12, q: 2.2 }); tone(c, { f: 1500, f2: 2200, dur: .18, type: 'sine', gain: .05 }); },
    magic: function (c) {
      [523, 659, 784, 1046].forEach(function (f, i) { tone(c, { f: f, dur: .22, at: i * .045, type: 'sine', gain: .075 }); });
      hiss(c, { f: 3000, f2: 6000, dur: .3, gain: .05, q: 3 });
    },
    block: function (c) { tone(c, { f: 620, f2: 240, dur: .10, type: 'square', gain: .10 }); hiss(c, { f: 5200, f2: 2200, dur: .12, gain: .10, q: 4 }); },
    hit: function (c) { tone(c, { f: 160, f2: 60, dur: .16, type: 'tri', gain: .16, lp: 700 }); hiss(c, { f: 700, f2: 200, dur: .12, gain: .12, type: 'lowpass' }); },
    grapple: function (c) { tone(c, { f: 420, f2: 90, dur: .34, type: 'sawtooth', gain: .07, lp: 900 }); hiss(c, { f: 900, f2: 300, dur: .4, gain: .07, q: .7 }); },
    victory: function (c) {
      [523, 659, 784, 1046, 1318].forEach(function (f, i) { tone(c, { f: f, dur: .26, at: i * .11, type: 'triangle', gain: .09 }); });
    },
    defeat: function (c) {
      [392, 330, 262, 196].forEach(function (f, i) { tone(c, { f: f, dur: .34, at: i * .16, type: 'sine', gain: .10 }); });
    },
    levelup: function (c) {
      [659, 784, 988, 1318].forEach(function (f, i) { tone(c, { f: f, dur: .28, at: i * .09, type: 'triangle', gain: .09 }); });
      hiss(c, { f: 2000, f2: 5000, dur: .4, gain: .04, q: 2 });
    },
    /* ── 행동·이동 ── */
    step: function (c) { hiss(c, { f: 420, f2: 180, dur: .07, gain: .035, type: 'lowpass' }); },
    run: function (c) { hiss(c, { f: 620, f2: 220, dur: .08, gain: .05, type: 'lowpass' }); tone(c, { f: 120, f2: 70, dur: .07, gain: .04 }); },
    hoof: function (c) { tone(c, { f: 150, f2: 70, dur: .09, type: 'square', gain: .07, lp: 500 }); hiss(c, { f: 900, f2: 300, dur: .1, gain: .05, type: 'lowpass' }); },
    chop: function (c) { tone(c, { f: 220, f2: 90, dur: .14, type: 'square', gain: .11, lp: 700 }); hiss(c, { f: 1800, f2: 500, dur: .2, gain: .12, q: 1.2 }); },
    pick: function (c) { tone(c, { f: 1800, f2: 900, dur: .09, type: 'square', gain: .05 }); hiss(c, { f: 4200, f2: 1600, dur: .13, gain: .10, q: 3 }); tone(c, { f: 210, f2: 120, dur: .1, gain: .06 }); },
    splash: function (c) { hiss(c, { f: 900, f2: 2400, dur: .3, gain: .13, q: .6 }); hiss(c, { f: 2600, f2: 800, dur: .35, at: .06, gain: .08, q: .8 }); },
    door: function (c) { hiss(c, { f: 300, f2: 800, dur: .3, gain: .07, q: 4 }); tone(c, { f: 90, f2: 60, dur: .18, at: .22, type: 'triangle', gain: .1 }); },
    coin: function (c) { [1568, 2093].forEach(function (f, i) { tone(c, { f: f, dur: .16, at: i * .07, type: 'triangle', gain: .07 }); }); },
    fire: function (c) { hiss(c, { f: 600, f2: 240, dur: .5, gain: .07, type: 'lowpass' }); hiss(c, { f: 2200, f2: 900, dur: .18, at: .1, gain: .05, q: 2 }); },
    cook: function (c) { hiss(c, { f: 3000, f2: 1800, dur: .55, gain: .06, q: 1.2 }); },
    ui: function (c) { tone(c, { f: 880, f2: 1200, dur: .05, type: 'sine', gain: .04 }); },
    quest: function (c) { [784, 1046].forEach(function (f, i) { tone(c, { f: f, dur: .2, at: i * .1, type: 'sine', gain: .07 }); }); }
  };
  var ALIAS = {
    '베기': 'slash', '찌르기': 'stab', '사격': 'arrow', '활': 'arrow', '비술': 'magic', '마법': 'magic',
    '막기': 'block', '방패': 'block', '타격': 'hit', '포박': 'grapple', '승리': 'victory', '패배': 'defeat',
    '걸음': 'step', '달리기': 'run', '말발굽': 'hoof', '벌목': 'chop', '곡괭이': 'pick', '낚시': 'splash',
    '문': 'door', '금화': 'coin', '모닥불': 'fire', '요리': 'cook'
  };

  window.sfx = function (name, opt) {
    if (!want()) return;
    if (!window.__userAct) return;
    var key = ALIAS[name] || name;
    var fn = SOUNDS[key];
    if (!fn) return;
    var c = ac(); if (!c) return;
    try {
      if (c.state === 'suspended') c.resume();
      if (opt && opt.gain != null && MASTER) MASTER.gain.value = 0.5 * opt.gain;
      fn(c);
      if (opt && opt.gain != null && MASTER) setTimeout(function () { if (MASTER) MASTER.gain.value = 0.5; }, 220);
    } catch (e) { }
  };
  window.sfxList = function () { return Object.keys(SOUNDS); };

  /* 소리 켜기/끄기 */
  window.sfxOn = function () { return want(); };
  window.sfxToggle = function () {
    if (!G) return;
    if (!G.settings) G.settings = { font: 2, sound: 1, vib: 1, theme: 'dark' };
    G.settings.sound = G.settings.sound ? 0 : 1;
    try { if (window.autoSave) autoSave(); } catch (e) { }
    var on = !!G.settings.sound;
    if (on) { window.__userAct = 1; sfx('ui'); }
    toast(on ? '소리를 켰다' : '소리를 껐다');
    if (window.render) render();
  };
  ACT.sfxToggle = window.sfxToggle;

  /* 위쪽 막대에 켜짐/꺼짐 단추를 붙인다 */
  var _hud = window.hudHtml;
  if (_hud) {
    hudHtml = function () {
      var h = _hud();
      var on = !!(G && G.settings && G.settings.sound);
      var btn = '<button class="tag" style="border:0;font:inherit;cursor:pointer" onclick="ACT.sfxToggle()">' + (on ? '소리 켜짐' : '소리 꺼짐') + '</button>';
      return h.replace('<span class="tag ' + (G && G.hunger < 25 ? 'hot' : '') + '\">배부름', btn + '<span class="tag ' + (G && G.hunger < 25 ? 'hot' : '') + '">배부름');
    };
  }

  /* 설정 화면에도 단추 하나 */
  var _set = VIEWS.settings;
  if (_set) {
    VIEWS.settings = function (sc) {
      _set(sc);
      var pad = document.createElement('div');
      pad.className = 'pad';
      pad.innerHTML = '<button class="btn wide" onclick="ACT.sfxToggle()">효과음 · ' + (G && G.settings && G.settings.sound ? '켜짐 (누르면 끈다)' : '꺼짐 (누르면 켠다)') + '</button>' +
        '<div class="small mt4">검을 휘두르고, 활을 쏘고, 곡괭이를 두드리고, 문을 열고, 금화를 세는 소리가 모두 이 기기에서 만들어진다.</div>';
      sc.appendChild(pad);
    };
  }
  /* 소리가 꺼져 있으면 아무것도 하지 않는다는 것을 화면에도 알린다 */
  window.sfxFacts = function () {
    var list = Object.keys(SOUNDS);
    return { count: list.length, on: want(), names: list };
  };
})();

/* ── 전투 소리 잇기 ───────────────────────────
   때리고, 쏘고, 비술을 펴고, 막고, 포박하고, 이기고 지는 순간에
   그 자리에서 소리를 만든다. */
(function () {
  'use strict';
  if (window.ACT) {
    var a = ACT;
    function wrapAct(k, mk) {
      if (!a[k]) return;
      var old = a[k];
      a[k] = function () { try { mk.apply(this, arguments); } catch (e) { } return old.apply(this, arguments); };
    }
    wrapAct('bAttack', function () {
      var B = UI.battle, w0 = (G && ITEMS[G.equip.weapon]) || null;
      var bow = w0 && /활/.test(w0.name);
      sfx(bow ? 'arrow' : 'slash');
      setTimeout(function () { sfx('hit', { gain: .7 }); }, 90);
    });
    wrapAct('bGuard', function () { sfx('block'); });
    wrapAct('bCapture', function () { sfx('grapple'); });
    wrapAct('bFlee', function () { sfx('run'); });
    wrapAct('headStrike', function () { sfx('stab'); });
    wrapAct('weakPrompt', function () { sfx('ui'); });
    wrapAct('bItem', function () { sfx('ui'); });
  }
  if (window.useSkillBattle) {
    var _us = useSkillBattle;
    useSkillBattle = function (id) {
      var s = window.SKILLS && SKILLS[id];
      if (s) {
        if (s.heal || s.shield) sfx('magic', { gain: .8 });
        else if (s.kind === '얼음') sfx('magic');
        else sfx('magic');
      }
      return _us.apply(this, arguments);
    };
  }
  if (window.winBattle) {
    var _win = winBattle;
    winBattle = function () { try { sfx('victory'); } catch (e) { } return _win.apply(this, arguments); };
  }
  if (window.loseBattle) {
    var _lose = loseBattle;
    loseBattle = function () { try { sfx('defeat'); } catch (e) { } return _lose.apply(this, arguments); };
  }
  if (window.enemyTurn) {
    var _et = enemyTurn;
    enemyTurn = function () { try { sfx('hit', { gain: .6 }); } catch (e) { } return _et.apply(this, arguments); };
  }
})();
