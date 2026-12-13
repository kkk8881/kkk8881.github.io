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

  /* 조금씩 높낮이를 섮어 같은 소리가 되풀이되지 않게 한다 */
  function rj(p) { return 1 + (Math.random() * 2 - 1) * (p == null ? .06 : p); }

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
    /* ── 병장기(장착한 무기)별 타격 ──
       같은 무기라도 높낮이를 조금씩 섮어 매번 같게 들리지 않는다. */
    sword: function (c) {                                  /* 검: 날카로운 쇠 베기 */
      var k = rj(.05);
      hiss(c, { f: 2500 * k, f2: 650 * k, dur: .15, gain: .17, q: .85 });
      tone(c, { f: 1850 * k, f2: 900 * k, dur: .17, type: 'triangle', gain: .055 });
      tone(c, { f: 3400 * k, f2: 2200 * k, dur: .1, at: .02, type: 'sine', gain: .03 });
    },
    axe: function (c) {                                    /* 도끼: 묵직하게 쪼개기 */
      var k = rj(.06);
      hiss(c, { f: 1500 * k, f2: 320 * k, dur: .24, gain: .2, q: .7 });
      tone(c, { f: 190 * k, f2: 70 * k, dur: .2, type: 'square', gain: .13, lp: 620 });
      tone(c, { f: 760 * k, f2: 380 * k, dur: .12, at: .01, type: 'triangle', gain: .05 });
    },
    spear: function (c) {                                  /* 창: 빠른 찌르기 바람소리 */
      var k = rj(.07);
      hiss(c, { f: 3600 * k, f2: 1100 * k, dur: .1, gain: .15, q: 1.8 });
      tone(c, { f: 1350 * k, f2: 620 * k, dur: .07, type: 'square', gain: .045 });
    },
    mace: function (c) {                                   /* 둔기·망치: 둔탁한 타격 */
      var k = rj(.05);
      tone(c, { f: 130 * k, f2: 52 * k, dur: .24, type: 'triangle', gain: .2, lp: 520 });
      hiss(c, { f: 800 * k, f2: 180 * k, dur: .2, gain: .14, type: 'lowpass' });
      tone(c, { f: 330 * k, f2: 210 * k, dur: .1, at: .02, type: 'sine', gain: .05 });
    },
    dagger: function (c) {                                 /* 단검: 짧고 빠른 스침 */
      var k = rj(.09);
      hiss(c, { f: 4200 * k, f2: 1900 * k, dur: .07, gain: .13, q: 2.4 });
      tone(c, { f: 2300 * k, f2: 1400 * k, dur: .05, type: 'triangle', gain: .035 });
    },
    bow: function (c) {                                    /* 활: 시위 튕김 + 화살 날기 */
      var k = rj(.06);
      tone(c, { f: 260 * k, f2: 150 * k, dur: .1, type: 'sawtooth', gain: .1, lp: 1400 });
      tone(c, { f: 780 * k, f2: 520 * k, dur: .07, at: .01, type: 'triangle', gain: .05 });
      hiss(c, { f: 4300 * k, f2: 900 * k, dur: .2, at: .04, gain: .11, q: 2.2 });
    },
    shield: function (c) {                                 /* 방패: 단단한 쇠 울림 */
      var k = rj(.05);
      tone(c, { f: 640 * k, f2: 300 * k, dur: .12, type: 'square', gain: .1 });
      tone(c, { f: 1180 * k, f2: 980 * k, dur: .26, at: .01, type: 'sine', gain: .05 });
      hiss(c, { f: 5200 * k, f2: 2400 * k, dur: .1, gain: .09, q: 4 });
    },
    staff: function (c) {                                  /* 지팡이: 낮게 울리는 나무 소리 + 비술 */
      var k = rj(.06);
      tone(c, { f: 240 * k, f2: 120 * k, dur: .18, type: 'triangle', gain: .1, lp: 900 });
      tone(c, { f: 620 * k, f2: 930 * k, dur: .22, at: .03, type: 'sine', gain: .06 });
      hiss(c, { f: 2400 * k, f2: 5000 * k, dur: .24, at: .05, gain: .05, q: 3 });
    },
    /* ── 문 ── */
    doorOpen: function (c) {                               /* 나무 문: 삐걱 열린다 */
      tone(c, { f: 210 * rj(.05), f2: 290, dur: .34, type: 'sawtooth', gain: .045, lp: 1100 });
      hiss(c, { f: 420, f2: 900, dur: .3, gain: .05, q: 2.2 });
      tone(c, { f: 120, f2: 80, dur: .12, at: .3, type: 'triangle', gain: .07 });
    },
    doorClose: function (c) {                              /* 나무 문: 닫히고 쿵 */
      hiss(c, { f: 380, f2: 160, dur: .16, gain: .06, q: 1.6 });
      tone(c, { f: 130 * rj(.05), f2: 62, dur: .2, at: .1, type: 'triangle', gain: .12, lp: 520 });
      tone(c, { f: 520, f2: 340, dur: .07, at: .1, type: 'square', gain: .04 });
    },
    gate: function (c) {                                   /* 성문: 무거운 문짝이 끌리고 철이 울린다 */
      var k = rj(.04);
      hiss(c, { f: 260 * k, f2: 620, dur: .55, gain: .08, q: 3 });
      tone(c, { f: 88 * k, f2: 55, dur: .5, at: .16, type: 'sawtooth', gain: .12, lp: 420 });
      tone(c, { f: 640 * k, f2: 420 * k, dur: .3, at: .5, type: 'triangle', gain: .06 });
      tone(c, { f: 78 * k, f2: 46, dur: .3, at: .62, type: 'sine', gain: .12 });
    },
    /* ── 짐승·몬스터 울음 ── */
    howl: function (c) {                                   /* 늑대: 길게 올라가는 울음 */
      tone(c, { f: 300 * rj(.04), f2: 540, dur: .45, type: 'sawtooth', gain: .06, lp: 1300 });
      tone(c, { f: 430, f2: 300, dur: .5, at: .4, type: 'sawtooth', gain: .05, lp: 1100 });
      hiss(c, { f: 620, f2: 320, dur: .7, gain: .03, type: 'lowpass' });
    },
    growl: function (c) {                                  /* 으르렁 */
      tone(c, { f: 105 * rj(.05), f2: 76, dur: .42, type: 'sawtooth', gain: .08, lp: 620 });
      hiss(c, { f: 300, f2: 180, dur: .48, gain: .07, type: 'lowpass' });
    },
    snort: function (c) {                                  /* 멧돼지: 씩씩거림 */
      hiss(c, { f: 820 * rj(.06), f2: 300, dur: .16, gain: .12, q: .8 });
      hiss(c, { f: 700, f2: 260, dur: .15, at: .24, gain: .1, q: .8 });
      tone(c, { f: 150, f2: 90, dur: .18, at: .02, type: 'square', gain: .05, lp: 700 });
    },
    roar: function (c) {                                   /* 곰·큰 짐승: 묵직한 포효 */
      tone(c, { f: 145 * rj(.04), f2: 78, dur: .7, type: 'sawtooth', gain: .1, lp: 820 });
      tone(c, { f: 220, f2: 105, dur: .6, at: .06, type: 'square', gain: .06, lp: 700 });
      hiss(c, { f: 900, f2: 200, dur: .8, gain: .08, type: 'lowpass' });
    },
    chirp: function (c) {                                  /* 사슴·토끼·새 */
      tone(c, { f: 2400 * rj(.07), f2: 3100, dur: .07, type: 'sine', gain: .05 });
      tone(c, { f: 2800, f2: 2200, dur: .08, at: .11, type: 'sine', gain: .04 });
    },
    goblin: function (c) {                                 /* 고블린·오크: 거친 괴성 */
      tone(c, { f: 520 * rj(.07), f2: 880, dur: .12, type: 'square', gain: .06, lp: 2500 });
      tone(c, { f: 700, f2: 420, dur: .14, at: .12, type: 'sawtooth', gain: .06, lp: 2200 });
      hiss(c, { f: 1800, f2: 900, dur: .3, gain: .05, q: 1.5 });
    },
    rumble: function (c) {                                 /* 용·거인: 낮은 울림 */
      tone(c, { f: 68 * rj(.05), f2: 40, dur: 1.1, type: 'sine', gain: .16, lp: 320 });
      tone(c, { f: 110, f2: 58, dur: .9, at: .1, type: 'triangle', gain: .08, lp: 420 });
      hiss(c, { f: 280, f2: 90, dur: 1.2, gain: .06, type: 'lowpass' });
    },
    rattle: function (c) {                                 /* 해골: 뼈 부딪는 소리 */
      for (var i = 0; i < 5; i++) tone(c, { f: 900 + Math.random() * 700, dur: .05, at: i * .06, type: 'square', gain: .04 });
    },
    wail: function (c) {                                   /* 유령: 긴 곡소리 */
      tone(c, { f: 440 * rj(.05), f2: 220, dur: 1.0, type: 'sine', gain: .06 });
      hiss(c, { f: 1200, f2: 400, dur: 1.1, gain: .05, q: 2 });
    },

    /* ── 인물의 기척 (v30): 대사가 시작될 때 그 종족의 숨결 ── */
    voxMan: function (c) {
      tone(c, { f: 168 * rj(.05), f2: 138, dur: .16, type: 'triangle', gain: .045, lp: 900 });
      hiss(c, { f: 700, f2: 420, dur: .12, gain: .012, type: 'lowpass' });
    },
    voxWoman: function (c) {
      tone(c, { f: 318 * rj(.05), f2: 272, dur: .15, type: 'sine', gain: .04 });
      hiss(c, { f: 1600, f2: 900, dur: .1, gain: .012, q: 2 });
    },
    voxOrc: function (c) {
      /* 낮게 깔리는 으르렁: 굵은 목울림 + 숨 */
      tone(c, { f: 96 * rj(.05), f2: 68, dur: .46, type: 'sawtooth', gain: .085, lp: 520 });
      tone(c, { f: 52, f2: 44, dur: .5, at: .02, type: 'square', gain: .05, lp: 260 });
      hiss(c, { f: 380, f2: 170, dur: .5, gain: .05, type: 'lowpass' });
    },
    voxOgre: function (c) {
      tone(c, { f: 62 * rj(.04), f2: 40, dur: .8, type: 'sawtooth', gain: .1, lp: 320 });
      tone(c, { f: 120, f2: 80, dur: .6, at: .08, type: 'triangle', gain: .05, lp: 420 });
      hiss(c, { f: 240, f2: 90, dur: .85, gain: .05, type: 'lowpass' });
    },
    voxGoblin: function (c) {
      /* 째지는 낄낄거림 */
      for (var i = 0; i < 3; i++) {
        tone(c, { f: 820 + i * 150, f2: 1200 + i * 90, dur: .075, at: i * .1, type: 'square', gain: .035, lp: 3200 });
        tone(c, { f: 1500 + i * 120, f2: 900, dur: .06, at: i * .1 + .05, type: 'sawtooth', gain: .022, lp: 2600 });
      }
      hiss(c, { f: 2400, f2: 1200, dur: .3, gain: .03, q: 1.6 });
    },
    voxDwarf: function (c) {
      /* 묵직한 헛기침 */
      hiss(c, { f: 620, f2: 240, dur: .13, gain: .07, q: .8, type: 'bandpass' });
      tone(c, { f: 118 * rj(.04), f2: 82, dur: .2, type: 'triangle', gain: .07, lp: 600 });
      hiss(c, { f: 520, f2: 200, dur: .12, at: .2, gain: .05, q: .8 });
      tone(c, { f: 96, f2: 70, dur: .16, at: .2, type: 'square', gain: .04, lp: 500 });
    },
    voxElf: function (c) {
      [784, 1175].forEach(function (f, i) { tone(c, { f: f, dur: .3, at: i * .1, type: 'sine', gain: .035 }); });
      hiss(c, { f: 4200, f2: 6200, dur: .35, gain: .012, q: 3 });
    },
    voxBone: function (c) {
      for (var i = 0; i < 5; i++) tone(c, { f: 820 + Math.random() * 900, dur: .045, at: i * .055, type: 'square', gain: .035 });
      hiss(c, { f: 2600, f2: 900, dur: .28, gain: .02, q: 2 });
    },
    voxSlime: function (c) {
      tone(c, { f: 260, f2: 120, dur: .3, type: 'sine', gain: .07 });
      tone(c, { f: 180, f2: 260, dur: .18, at: .1, type: 'sine', gain: .04 });
      hiss(c, { f: 700, f2: 300, dur: .3, gain: .02, type: 'lowpass' });
    },
    voxGhost: function (c) {
      tone(c, { f: 480 * rj(.05), f2: 300, dur: .8, type: 'sine', gain: .045 });
      hiss(c, { f: 1300, f2: 500, dur: .8, gain: .02, q: 2 });
    },
    voxBeast: function (c) {
      tone(c, { f: 120 * rj(.06), f2: 72, dur: .4, type: 'sawtooth', gain: .06, lp: 640 });
      hiss(c, { f: 520, f2: 180, dur: .45, gain: .045, type: 'lowpass' });
    },
    voxDemon: function (c) {
      tone(c, { f: 72 * rj(.04), f2: 48, dur: .7, type: 'sawtooth', gain: .085, lp: 380 });
      tone(c, { f: 150, f2: 96, dur: .5, at: .1, type: 'square', gain: .035, lp: 600 });
      hiss(c, { f: 600, f2: 200, dur: .7, gain: .03, type: 'lowpass' });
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

  /* 장착한 병장기 → 그 무기에 맞는 소리 이름 */
  window.weaponSfxKey = function (which) {
    var id = '';
    try { id = (window.G && G.equip && G.equip[which || 'weapon']) || ''; } catch (e) { }
    var it = (window.ITEMS && ITEMS[id]) || null;
    if (!it) return '';
    var kd = String(it.kind || ''), nm = String(it.name || ''), slot = String(it.slot2 || '');
    /* 병장기·방패만. '검은 나무' 같은 재료는 걸러 낸다 */
    if (!/무기|방패|병장기/.test(kd) && slot !== 'shield') return '';
    if (/방패/.test(nm)) return 'shield';
    if (/활|석궁/.test(nm)) return 'bow';
    if (/창|폴암|할버드|미늘창|투창/.test(nm)) return 'spear';
    if (/도끼/.test(nm)) return 'axe';
    if (/망치|둔기|철퇴|곤봉|몽둥이|해머|메이스/.test(nm)) return 'mace';
    if (/단검|비수|단도|나이프/.test(nm)) return 'dagger';
    if (/지팡이|스태프|완드|홀/.test(nm)) return 'staff';
    if (/검|세이버|카타나|레이피어|곡도/.test(nm)) return 'sword';
    return 'slash';
  };

  /* 몬스터 그림 갈래 → 울음소리 */
  var CRY = {
    wolf: 'howl', fox: 'growl', cat: 'growl', seal: 'chirp', goat: 'chirp',
    bear: 'roar', snowbear: 'roar', troll: 'roar', treant: 'rumble',
    boar: 'snort', lizard: 'snort', frog: 'snort', slime: 'snort',
    goblin: 'goblin', orc: 'goblin', human: 'goblin', bandit: 'goblin', raider: 'goblin', pirate: 'goblin', knight: 'goblin', wizard: 'goblin',
    skeleton: 'rattle', graves: 'rattle', bug: 'rattle', crab: 'rattle', spider: 'rattle',
    ghost: 'wail', spirit: 'wail', mask: 'wail', eye: 'wail', queen: 'wail', witch: 'wail', siren: 'wail', wisp: 'wail',
    dragon: 'rumble', demon: 'rumble', golem: 'rumble', ruins: 'rumble', gargoyle: 'rumble',
    serpent: 'growl', snake: 'growl',
    deer: 'chirp', rabbit: 'chirp', bird: 'chirp', falcon: 'chirp', hare: 'chirp'
  };
  /* 짐승·몬스터의 울음: 그림 갈래로 고른다 */
  window.sfxCry = function (art) {
    var key = CRY[String(art || '').toLowerCase()] || 'growl';
    window.sfx(key, { gain: .9 });
    return key;
  };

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
      var key = (window.weaponSfxKey && weaponSfxKey('weapon')) || 'slash';
      sfx(key);
      setTimeout(function () { sfx('hit', { gain: .7 }); }, 90);
    });
    wrapAct('bGuard', function () {
      var has = (window.weaponSfxKey && (weaponSfxKey('shield') === 'shield' || weaponSfxKey('armor') === 'shield'));
      sfx(has ? 'shield' : 'block');
    });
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
    enemyTurn = function () {
      try {
        sfx('hit', { gain: .6 });
        var B = UI.battle, f = B && (B.foes ? B.foes[B.target] : B.foe);
        if (f && Math.random() < .25) window.sfxCry(f.art || f.id);
      } catch (e) { }
      return _et.apply(this, arguments);
    };
  }
  /* 전투가 붙을 때 그 짐승의 울음 */
  if (window.startBattle) {
    var _sb = window.startBattle;
    window.startBattle = function (id) {
      var r = _sb.apply(this, arguments);
      try {
        var m = window.MON && MON[id];
        if (UI.battle && UI.battle.raidSide) { /* 습격은 무리의 괴성 */ }
        window.sfxCry((m && m.art) || id);
      } catch (e) { }
      return r;
    };
  }
  /* 가게·여관 같은 건물 주인과 마주 서면 문이 열리고, '나간다'로 닫힌다 */
  if (window.ACT && ACT.facEnter) {
    var _fe = ACT.facEnter;
    ACT.facEnter = function () {
      try { sfx('doorOpen'); } catch (e) { }
      return _fe.apply(this, arguments);
    };
  }
  if (window.closeModal) {
    var _cm = window.closeModal;
    window.closeModal = function () {
      var leave = false;
      try {
        var m = document.getElementById('modal');
        var sh = m && m.querySelector('.sheet');
        if (sh && /나간다/.test(String(sh.textContent || ''))) leave = true;
      } catch (e) { }
      var r = _cm.apply(this, arguments);
      try { if (leave) sfx('doorClose'); } catch (e) { }
      return r;
    };
  }

  /* 문을 열고 닫고, 성문을 드나들 때 */
  if (window.go) {
    var _go = window.go;
    window.go = function (v) {
      var was = (window.UI && UI.view) || '';
      var r = _go.apply(this, arguments);
      try {
        if (v !== was) {
          if (v === 'inside') sfx(UI && UI.insideKind === 'gate' ? 'gate' : 'doorOpen');
          else if (was === 'inside') sfx('doorClose');
          else if (v === 'region' && (was === 'hunt' || was === 'field' || was === 'map')) sfx('gate');
          else if ((v === 'hunt' || v === 'field') && was === 'region') sfx('gate');
        }
      } catch (e) { }
      return r;
    };
  }
})();
