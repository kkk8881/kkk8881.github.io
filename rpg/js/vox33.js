/* ── 인물의 목소리 (v33) ─────────────────────────────────────────
   기기에 한국어 음성이 하나뿐인 휴대폰에서도 종족·성별·나이·성품이
   확연히 갈리게 들리도록 세 겹으로 만든다.

   1) 음높이·말속도를 크게 벌린다 (기기의 음성 하나로도 갈리게)
   2) 한 줄을 토막내어 토막마다 음높이를 달리한다 (억양·말버릇)
      · 오크는 문장이 갈수록 낮게 깔리고, 고블린은 들썩이며 빨라지고,
        유령은 끝으로 갈수록 옅어지고, 자동인형은 평평하게 끊는다.
   3) 토막 사이·문장 부호마다 그 종족의 기척을 Web Audio로 지어 겹친다
      (숨결·으르렁·낄낄·헛기침·쇠울림·물결·용의 숨·뼈 달그락·유령 공명).
      기척은 대사 시작·중간·끝에 자연스럽게 놓인다.

   소리를 끄면 읽던 말과 기척이 함께 멎는다. */
(function () {
  'use strict';
  var V33 = window.V33 = window.V33 || {};
  V33.VER = 33;
  /* v68: 이 파일이 마지막으로 window.ttsSay/ttsLines 를 쥐고 있음을 밝힌다.
     번들 순서(voice.js → vox33.js)는 build_web.py ORDER 가 지킨다. */
  V33.ownsTTS = 1;
  var SYN = (typeof window !== 'undefined' && window.speechSynthesis) ? window.speechSynthesis : null;

  /* ══ 0. 소리 장치 ══════════════════════════════════════ */
  var C = null, MASTER = null, NOISE = null;
  function soundOn() {
    try { return !!(window.G && G.settings && G.settings.sound); } catch (e) { return false; }
  }
  function ctx() {
    if (C) { try { if (C.state === 'suspended') C.resume(); } catch (e) { } return C; }
    var A = window.AudioContext || window.webkitAudioContext;
    if (!A) return null;
    try {
      C = new A();
      MASTER = C.createGain();
      MASTER.gain.value = .85;
      MASTER.connect(C.destination);
    } catch (e) { C = null; }
    return C;
  }
  function noise(c) {
    if (NOISE && NOISE.sampleRate === c.sampleRate) return NOISE;
    var n = Math.round(c.sampleRate * 1.4), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n * .12);
    NOISE = b; return b;
  }
  function rj(p) { return 1 + (Math.random() * 2 - 1) * (p == null ? .07 : p); }

  /* 한 음: 높낮이를 훑거나 떨며 낸다 */
  function tone(c, o) {
    var t0 = c.currentTime + (o.at || 0), dur = o.dur || .14;
    var osc = c.createOscillator(), g = c.createGain(), node = osc;
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(Math.max(18, o.f || 300), t0);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(Math.max(18, o.f2), t0 + dur);
    if (o.detune) { try { osc.detune.value = o.detune; } catch (e) { } }
    if (o.vib) {
      var l = c.createOscillator(), lg = c.createGain();
      l.frequency.value = o.vib; lg.gain.value = o.vibDepth || 6;
      l.connect(lg); lg.connect(osc.frequency); l.start(t0); l.stop(t0 + dur + .05);
    }
    if (o.formants && o.formants.length) {
      var mix = c.createGain(); mix.gain.value = 1 / o.formants.length;
      o.formants.forEach(function (f) {
        var bp = c.createBiquadFilter();
        bp.type = 'bandpass'; bp.frequency.value = f[0]; bp.Q.value = f[1] || 7;
        var fg = c.createGain(); fg.gain.value = f[2] == null ? 1 : f[2];
        node.connect(bp); bp.connect(fg); fg.connect(mix);
      });
      node = mix;
    }
    if (o.lp) { var f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; node.connect(f); node = f; }
    if (o.hp) { var h = c.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = o.hp; node.connect(h); node = h; }
    g.gain.setValueAtTime(.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(.0002, o.gain || .05), t0 + (o.a || .012));
    g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    node.connect(g); g.connect(MASTER);
    osc.start(t0); osc.stop(t0 + dur + .04);
    if (o.am) { /* 목울림: 아주 빠른 진폭 떨림으로 거친 소리를 낸다 */
      var amOsc = c.createOscillator(), amG = c.createGain();
      amOsc.type = 'sine'; amOsc.frequency.value = o.am;
      amG.gain.value = Math.max(.0002, (o.gain || .05) * (o.amDepth == null ? .55 : o.amDepth));
      try {
        amOsc.connect(amG); amG.connect(g.gain);
        amOsc.start(t0); amOsc.stop(t0 + dur + .04);
      } catch (e) { }
    }
    return osc;
  }
  /* 잡음 한 줄: 숨·바람·물·쇠 부딪힘 */
  function nz(c, o) {
    var t0 = c.currentTime + (o.at || 0), dur = o.dur || .18;
    var src = c.createBufferSource(); src.buffer = noise(c);
    var f = c.createBiquadFilter(), g = c.createGain();
    f.type = o.type || 'bandpass';
    f.frequency.setValueAtTime(Math.max(60, o.f || 900), t0);
    if (o.f2) f.frequency.exponentialRampToValueAtTime(Math.max(60, o.f2), t0 + dur);
    f.Q.value = o.q == null ? 1.2 : o.q;
    g.gain.setValueAtTime(.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(.0002, o.gain || .06), t0 + (o.a || .012));
    g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(MASTER);
    src.start(t0); src.stop(t0 + dur + .04);
    if (o.am) {
      var amOsc = c.createOscillator(), amG = c.createGain();
      amOsc.frequency.value = o.am; amG.gain.value = Math.max(.0002, (o.gain || .06) * .6);
      try { amOsc.connect(amG); amG.connect(g.gain); amOsc.start(t0); amOsc.stop(t0 + dur + .04); } catch (e) { }
    }
    return src;
  }
  /* 쇠·종·유리: 서로 맞지 않는 여러 배음이 겹쳐 울린다 */
  function clang(c, o) {
    var base = o.f || 620, set = o.set || [1, 2.76, 5.4, 8.93, 13.34];
    set.forEach(function (k, i) {
      tone(c, {
        f: base * k * rj(.008), type: i % 2 ? 'triangle' : 'sine',
        dur: (o.dur || .5) * (1 - i * .11), at: (o.at || 0) + i * .006,
        gain: (o.gain || .05) * Math.pow(.62, i), a: .004
      });
    });
  }

  /* ══ 1. 종족의 기척 ════════════════════════════════════
     이름 하나하나가 그 종족의 숨소리·울림이다.             */
  var G33 = {
    /* 사람: 가벼운 들숨과 목울림 */
    softbreath: function (c, p, g) { nz(c, { f: 640, f2: 380, dur: .22, gain: .045 * g, q: .9, type: 'bandpass' }); },
    breath: function (c, p, g) {
      nz(c, { f: 700, f2: 420, dur: .2, gain: .05 * g, q: .9 });
      nz(c, { f: 520, f2: 300, dur: .16, at: .2, gain: .032 * g, q: .8 });
    },
    breathHard: function (c, p, g) {
      nz(c, { f: 420, f2: 200, dur: .34, gain: .1 * g, q: .7, type: 'lowpass' });
      nz(c, { f: 900, f2: 380, dur: .26, at: .1, gain: .05 * g, q: .9 });
    },
    hmm: function (c, p, g) { tone(c, { f: 150, f2: 128, dur: .26, type: 'triangle', gain: .05 * g, formants: [[520, 6, 1], [1080, 8, .6]], am: 34, amDepth: .25 }); },
    sigh: function (c, p, g) { nz(c, { f: 900, f2: 320, dur: .5, gain: .045 * g, q: .9 }); tone(c, { f: 210, f2: 150, dur: .4, type: 'sine', gain: .02 * g }); },
    cough: function (c, p, g) {
      nz(c, { f: 520, f2: 200, dur: .1, gain: .12 * g, q: .8 });
      tone(c, { f: 130, f2: 80, dur: .14, at: .02, type: 'square', gain: .05 * g, lp: 600 });
      nz(c, { f: 700, f2: 300, dur: .12, at: .19, gain: .06 * g, q: .9 });
    },
    wheeze: function (c, p, g) {
      nz(c, { f: 1100, f2: 520, dur: .5, gain: .04 * g, q: 2.4 });
      tone(c, { f: 160, f2: 120, dur: .4, at: .05, type: 'triangle', gain: .022 * g, am: 22 });
    },
    gasp: function (c, p, g) { nz(c, { f: 1200, f2: 700, dur: .14, gain: .07 * g, q: 1.6 }); nz(c, { f: 1600, f2: 900, dur: .1, at: .12, gain: .04 * g, q: 2 }); },
    giggle: function (c, p, g) {
      for (var i = 0; i < 3; i++) tone(c, { f: 330 * rj(.05), f2: 300, dur: .085, at: i * .1, type: 'sine', gain: .045 * g, formants: [[900, 9, 1], [2200, 10, .5]], am: 44, amDepth: .5 });
    },
    snicker: function (c, p, g) {
      for (var i = 0; i < 4; i++) tone(c, { f: 420 * rj(.06), f2: 380, dur: .06, at: i * .075, type: 'triangle', gain: .035 * g, formants: [[1100, 10, 1], [2500, 9, .5]], am: 52 });
      nz(c, { f: 2400, f2: 1400, dur: .3, gain: .022 * g, q: 1.6 });
    },
    cackle: function (c, p, g) {
      for (var i = 0; i < 5; i++) tone(c, { f: (700 + i * 90) * rj(.05), f2: 520 + i * 60, dur: .07, at: i * .085, type: 'sawtooth', gain: .03 * g, formants: [[1300, 11, 1], [2900, 12, .45]], am: 60 });
      nz(c, { f: 2800, f2: 1200, dur: .4, gain: .02 * g, q: 1.3 });
    },
    hiss: function (c, p, g) { nz(c, { f: 4200, f2: 2200, dur: .34, gain: .045 * g, q: 2.6 }); },
    clearthroat: function (c, p, g) {
      nz(c, { f: 480, f2: 240, dur: .12, gain: .09 * g, q: .9 });
      tone(c, { f: 118, f2: 96, dur: .2, at: .06, type: 'triangle', gain: .045 * g, formants: [[500, 6, 1], [1000, 8, .5]] });
    },
    coin: function (c, p, g) {
      [1568, 2093, 2637].forEach(function (f, i) { tone(c, { f: f * rj(.02), dur: .14, at: i * .06, type: 'triangle', gain: .035 * g }); });
    },
    armor: function (c, p, g) {
      clang(c, { f: 520, dur: .34, gain: .035 * g, set: [1, 2.4, 4.1, 6.7] });
      nz(c, { f: 2600, f2: 1200, dur: .16, gain: .05 * g, q: 2.2 });
    },
    metal: function (c, p, g) { clang(c, { f: 780, dur: .55, gain: .04 * g }); },
    tink: function (c, p, g) { clang(c, { f: 1240, dur: .3, gain: .032 * g, set: [1, 2.1, 3.6, 5.2] }); },
    air: function (c, p, g) { nz(c, { f: 5200, f2: 3600, dur: .45, gain: .022 * g, q: 3.2 }); },
    airGhost: function (c, p, g) { nz(c, { f: 1600, f2: 600, dur: .8, gain: .028 * g, q: 2.2, am: 3.2 }); },
    chime: function (c, p, g) {
      [784, 1175, 1568].forEach(function (f, i) { tone(c, { f: f * rj(.008), dur: .62 - i * .1, at: i * .07, type: 'sine', gain: .03 * g, vib: 5, vibDepth: 3 }); });
    },
    chimeHigh: function (c, p, g) {
      [1046, 1568, 2093].forEach(function (f, i) { tone(c, { f: f * rj(.006), dur: .5 - i * .08, at: i * .06, type: 'sine', gain: .026 * g, vib: 6, vibDepth: 4 }); });
    },
    growl: function (c, p, g) {
      tone(c, { f: 92 * rj(.04), f2: 72, dur: .5, type: 'sawtooth', gain: .075 * g, formants: [[320, 5, 1], [720, 7, .55]], am: 27, amDepth: .8 });
      nz(c, { f: 360, f2: 150, dur: .55, gain: .045 * g, type: 'lowpass', am: 26 });
    },
    growlSoft: function (c, p, g) {
      tone(c, { f: 132 * rj(.04), f2: 104, dur: .42, type: 'sawtooth', gain: .055 * g, formants: [[420, 6, 1], [900, 8, .5]], am: 33 });
      nz(c, { f: 620, f2: 260, dur: .42, gain: .035 * g });
    },
    growlDeep: function (c, p, g) {
      tone(c, { f: 62 * rj(.03), f2: 44, dur: .75, type: 'sawtooth', gain: .095 * g, formants: [[240, 4, 1], [540, 6, .5]], am: 21, amDepth: .9 });
      tone(c, { f: 104, f2: 70, dur: .6, at: .06, type: 'square', gain: .035 * g, lp: 420, am: 19 });
      nz(c, { f: 300, f2: 110, dur: .8, gain: .05 * g, type: 'lowpass' });
    },
    growlHuge: function (c, p, g) {
      tone(c, { f: 48 * rj(.03), f2: 34, dur: .95, type: 'sawtooth', gain: .1 * g, formants: [[180, 4, 1], [420, 6, .5]], am: 16, amDepth: .9 });
      nz(c, { f: 220, f2: 80, dur: 1.0, gain: .05 * g, type: 'lowpass', am: 15 });
    },
    sniff: function (c, p, g) { nz(c, { f: 900, f2: 520, dur: .12, gain: .06 * g, q: 1.4 }); nz(c, { f: 1100, f2: 700, dur: .1, at: .18, gain: .045 * g, q: 1.6 }); },
    huff: function (c, p, g) { nz(c, { f: 500, f2: 240, dur: .22, gain: .07 * g, q: .8 }); },
    whine: function (c, p, g) { tone(c, { f: 620 * rj(.05), f2: 900, dur: .34, type: 'sine', gain: .03 * g, vib: 12, vibDepth: 22 }); },
    dragon: function (c, p, g) {
      nz(c, { f: 240, f2: 90, dur: 1.1, gain: .07 * g, type: 'lowpass', am: 13 });
      tone(c, { f: 58 * rj(.03), f2: 42, dur: 1.0, type: 'sawtooth', gain: .06 * g, formants: [[220, 4, 1], [520, 5, .45]], am: 15 });
    },
    rumble: function (c, p, g) {
      tone(c, { f: 66 * rj(.03), f2: 42, dur: 1.3, type: 'sine', gain: .09 * g, lp: 300 });
      nz(c, { f: 200, f2: 70, dur: 1.4, gain: .045 * g, type: 'lowpass' });
    },
    bubble: function (c, p, g) {
      for (var i = 0; i < 5; i++) tone(c, { f: 260 + Math.random() * 320, f2: 700 + Math.random() * 500, dur: .07, at: i * .08, type: 'sine', gain: .035 * g });
      nz(c, { f: 700, f2: 300, dur: .4, gain: .03 * g, type: 'lowpass' });
    },
    wave: function (c, p, g) { nz(c, { f: 900, f2: 380, dur: .7, gain: .04 * g, q: .6, am: 2.4 }); },
    splash: function (c, p, g) { nz(c, { f: 1400, f2: 700, dur: .3, gain: .05 * g, q: .8 }); },
    click: function (c, p, g) {
      for (var k = 0; k < 3; k++) tone(c, { f: 1600 + k * 320, dur: .025, at: k * .09, type: 'square', gain: .035 * g });
    },
    whirr: function (c, p, g) {
      tone(c, { f: 180, f2: 320, dur: .45, type: 'sawtooth', gain: .04 * g, lp: 1400, am: 42, amDepth: .6 });
      nz(c, { f: 2600, f2: 1800, dur: .4, gain: .02 * g, q: 3 });
    },
    powerdown: function (c, p, g) {
      tone(c, { f: 420, f2: 60, dur: .5, type: 'sawtooth', gain: .05 * g, lp: 1600 });
      nz(c, { f: 1800, f2: 400, dur: .4, gain: .03 * g, q: 2 });
    },
    rattle: function (c, p, g) {
      for (var i = 0; i < 6; i++) tone(c, { f: (760 + Math.random() * 900) * rj(.05), dur: .04, at: i * .055, type: 'square', gain: .028 * g });
      nz(c, { f: 2600, f2: 1100, dur: .3, gain: .02 * g, q: 2.4 });
    },
    resonance: function (c, p, g) {
      tone(c, { f: 420 * rj(.03), f2: 300, dur: .95, type: 'sine', gain: .04 * g, vib: 3.4, vibDepth: 14, formants: [[700, 4, 1], [1400, 6, .5]] });
      tone(c, { f: 628, f2: 460, dur: .85, at: .04, type: 'sine', gain: .02 * g });
      nz(c, { f: 1200, f2: 420, dur: 1.0, gain: .022 * g, q: 1.8 });
    },
    fade: function (c, p, g) { tone(c, { f: 520, f2: 180, dur: 1.2, type: 'sine', gain: .028 * g, vib: 2.6, vibDepth: 10 }); nz(c, { f: 900, f2: 200, dur: 1.3, gain: .018 * g, q: 1.4 }); },
    echo: function (c, p, g) {
      tone(c, { f: 300, f2: 240, dur: .7, type: 'triangle', gain: .03 * g, formants: [[640, 5, 1], [1280, 7, .4]] });
      tone(c, { f: 300, f2: 230, dur: .6, at: .22, type: 'triangle', gain: .018 * g, formants: [[640, 5, 1]] });
    }
  };
  /* 기척 이름 묶음: 대사 시작·중간·끝에 놓인다 */
  var LAY = {
    'human-m': { start: ['softbreath'], mid: ['breath'], end: ['hmm'] },
    'human-f': { start: ['softbreath'], mid: ['breath'], end: ['sigh'] },
    'human-old': { start: ['cough'], mid: ['wheeze'], end: ['cough'] },
    'human-oldf': { start: ['wheeze'], mid: ['wheeze'], end: ['sigh'] },
    'human-child': { start: ['gasp'], mid: ['breath'], end: ['giggle'] },
    'thief': { start: ['hiss'], mid: ['snicker'], end: ['hiss'] },
    'knight': { start: ['armor'], mid: ['breath'], end: ['metal'] },
    'merchant': { start: ['clearthroat'], mid: ['coin'], end: ['giggle'] },
    'orc-m': { start: ['growl'], mid: ['breathHard'], end: ['growl'] },
    'orc-f': { start: ['growlSoft'], mid: ['breathHard'], end: ['growlSoft'] },
    'goblin': { start: ['giggle'], mid: ['cackle'], end: ['snicker'] },
    'dwarf-m': { start: ['clearthroat'], mid: ['tink'], end: ['metal'] },
    'dwarf-f': { start: ['clearthroat'], mid: ['tink'], end: ['tink'] },
    'elf-m': { start: ['chime'], mid: ['air'], end: ['chime'] },
    'elf-f': { start: ['chimeHigh'], mid: ['air'], end: ['chime'] },
    'beast': { start: ['sniff'], mid: ['growlSoft'], end: ['huff'] },
    'dragon': { start: ['dragon'], mid: ['rumble'], end: ['dragon'] },
    'fish': { start: ['bubble'], mid: ['wave'], end: ['splash'] },
    'automaton': { start: ['click'], mid: ['whirr'], end: ['powerdown'] },
    'demon': { start: ['growlDeep'], mid: ['rumble'], end: ['echo'] },
    'skeleton': { start: ['rattle'], mid: ['rattle'], end: ['rattle'] },
    'ghost': { start: ['resonance'], mid: ['airGhost'], end: ['fade'] },
    'ogre': { start: ['growlHuge'], mid: ['breathHard'], end: ['growlHuge'] }
  };

  /* ══ 2. 목소리 갈래 (종족·성별·나이·성품) ══════════════
     pitch·rate 는 기기의 음성 하나로도 갈리게 크게 벌린다.
     seg 는 토막마다 얹는 음높이·속도 배수다.                */
  var P = {}, ORDER = [];
  function prof(id, o) {
    o.id = id;
    o.layers = LAY[id] || LAY['human-m'];
    P[id] = o; ORDER.push(id);
  }
  /* 사람 */
  prof('human-m', {
    name: '사람 · 남', sex: 'm', race: '인간', pitch: .82, rate: 1.0, gain: 1,
    seg: function (n) { return n ? [.99, .95, .93] : []; },
    hint: '보통 남자의 목소리. 문장 끝을 조금 낮춘다.'
  });
  prof('human-f', {
    name: '사람 · 여', sex: 'f', race: '인간', pitch: 1.3, rate: 1.02, gain: 1,
    seg: function (n) { return n ? [1.0, .96, 1.03] : []; },
    hint: '보통 여자의 목소리. 끝을 살짝 올린다.'
  });
  prof('human-old', {
    name: '사람 · 노인', sex: 'm', age: 'old', race: '인간', pitch: .62, rate: .84, gain: 1.05,
    seg: function (n) { return n ? [.98, .92, .88] : []; },
    hint: '느리고 낮다. 토막마다 기침과 숨이 섞인다.'
  });
  prof('human-oldf', {
    name: '사람 · 노파', sex: 'f', age: 'old', race: '인간', pitch: .92, rate: .86, gain: 1.05,
    seg: function (n) { return n ? [.98, .94, .9] : []; },
    hint: '갈라진 숨소리와 함께 천천히.'
  });
  prof('human-child', {
    name: '사람 · 아이', sex: 'n', age: 'child', race: '인간', pitch: 1.85, rate: 1.14, gain: .95,
    seg: function (n) { return n ? [1.0, 1.06, 1.02] : []; },
    hint: '높고 빠르다. 토막마다 들떤 숨.'
  });
  prof('thief', {
    name: '사람 · 도적', sex: 'm', job: '도적', race: '인간', pitch: 1.12, rate: 1.22, gain: .95,
    seg: function (n) { return n ? [1.02, .96, 1.05] : []; },
    hint: '빠르고 낮게 깔아 말한다. 새된 웃음이 섞인다.'
  });
  prof('knight', {
    name: '사람 · 기사', sex: 'm', job: '기사', race: '인간', pitch: .74, rate: .92, gain: 1,
    seg: function (n) { return n ? [1.0, .97, .95] : []; },
    hint: '무겁고 또박또박. 갑옷 부딪는 소리가 앞에 놓인다.'
  });
  prof('merchant', {
    name: '사람 · 행상인', sex: 'm', job: '행상인', race: '인간', pitch: 1.18, rate: 1.16, gain: .95,
    seg: function (n) { return n ? [1.0, 1.05, .98] : []; },
    hint: '능청스럽고 빠르다. 값 세는 소리가 섞인다.'
  });
  /* 오크 */
  prof('orc-m', {
    name: '오크 · 남', sex: 'm', race: '오크', pitch: .34, rate: .74, gain: 1.3,
    seg: function (n) { return n ? [.96, .9, .86] : []; },
    hint: '깊게 깔리고 갈수록 낮아진다. 으르렁과 굵은 숨.'
  });
  prof('orc-f', {
    name: '오크 · 여', sex: 'f', race: '오크', pitch: .56, rate: .84, gain: 1.2,
    seg: function (n) { return n ? [1.0, .93, .88] : []; },
    hint: '낮은 여자 목소리. 부드러운 으르렁이 섞인다.'
  });
  /* 고블린 */
  prof('goblin', {
    name: '고블린', sex: 'm', race: '고블린', pitch: 1.95, rate: 1.42, gain: .85,
    seg: function (n) { return n ? [1.0, 1.08, .96] : []; },
    hint: '째지는 높은 소리, 아주 빠르다. 낄낄거림이 잦다.'
  });
  /* 드워프 */
  prof('dwarf-m', {
    name: '드워프 · 남', sex: 'm', race: '드워프', pitch: .5, rate: .86, gain: 1.2,
    seg: function (n) { return n ? [.98, .94, 1.0] : []; },
    hint: '가슴에서 울리는 낮은 소리. 쇠 두드리는 소리.'
  });
  prof('dwarf-f', {
    name: '드워프 · 여', sex: 'f', race: '드워프', pitch: .86, rate: .94, gain: 1.1,
    seg: function (n) { return n ? [1.0, .95, 1.02] : []; },
    hint: '야무진 중저음. 헛기침과 쇠울림.'
  });
  /* 엘프 */
  prof('elf-m', {
    name: '엘프 · 남', sex: 'm', race: '엘프', pitch: 1.02, rate: .96, gain: .9,
    seg: function (n) { return n ? [1.0, 1.03, 1.06] : []; },
    hint: '맑고 나른하다. 문장 끝이 살짝 올라간다. 종소리.'
  });
  prof('elf-f', {
    name: '엘프 · 여', sex: 'f', race: '엘프', pitch: 1.42, rate: 1.0, gain: .9,
    seg: function (n) { return n ? [1.0, 1.05, 1.09] : []; },
    hint: '높고 고운 소리. 노래하듯 끝을 올린다.'
  });
  /* 수인·용인·어인 */
  prof('beast', {
    name: '수인족', sex: 'm', race: '수인족', pitch: .68, rate: .94, gain: 1.15,
    seg: function (n) { return n ? [1.0, .93, 1.04] : []; },
    hint: '목에 걸린 듯 낮게 으르렁. 코로 냄새 맡는 숨.'
  });
  prof('dragon', {
    name: '용인족', sex: 'm', race: '용인족', pitch: .46, rate: .8, gain: 1.3,
    seg: function (n) { return n ? [.97, .93, .9] : []; },
    hint: '아주 낮고 느리다. 용의 숨결이 길게 깔린다.'
  });
  prof('fish', {
    name: '어인족', sex: 'n', race: '어인족', pitch: 1.34, rate: .9, gain: .95,
    seg: function (n) { return n ? [1.0, 1.05, .95] : []; },
    hint: '물을 머금은 듯 흐릿하다. 물방울과 물결.'
  });
  /* 자동인형·마인 */
  prof('automaton', {
    name: '자동인형', sex: 'n', race: '자동인형', pitch: .78, rate: .92, gain: 1,
    seg: function (n) { return n ? [1.0, 1.0, 1.0] : []; },
    flat: 1,
    hint: '음이 오르내리지 않는다. 딸깍·톱니 소리가 토막마다.'
  });
  prof('demon', {
    name: '마인족', sex: 'm', race: '마인족', pitch: .26, rate: .74, gain: 1.35,
    seg: function (n) { return n ? [.98, .92, .87] : []; },
    hint: '땅이 울리는 깊은 소리. 끝에 메아리가 남는다.'
  });
  /* 언데드 */
  prof('skeleton', {
    name: '언데드 · 해골', sex: 'n', race: '해골', pitch: .66, rate: .88, gain: 1.05,
    seg: function (n) { return n ? [1.0, .96, .94] : []; },
    hint: '마른 목소리. 뼈 부딪는 소리가 문장마다.'
  });
  prof('ghost', {
    name: '언데드 · 유령', sex: 'n', race: '유령', pitch: .84, rate: .78, gain: .95,
    seg: function (n) { return n ? [1.0, .93, .86] : []; },
    hint: '끝으로 갈수록 옅어진다. 긴 공명이 깔린다.'
  });
  /* 오거·거인 (곁들임) */
  prof('ogre', {
    name: '오거 · 거인', sex: 'm', race: '오거', pitch: .22, rate: .68, gain: 1.4,
    seg: function (n) { return n ? [.97, .92, .88] : []; },
    hint: '집채만 한 목소리. 아주 느리고 낮다.'
  });
  V33.ids = ORDER.slice();
  V33.profiles = P;

  /* 기척 이름을 화면에 쓸 한국어로 */
  var LNAME = {
    softbreath: '가쁜 숨', breath: '숨', breathHard: '굵은 숨', hmm: '목울림', sigh: '한숨',
    cough: '헛기침', wheeze: '카랑카랑한 숨', gasp: '들숨', giggle: '낄낄', snicker: '실키는 웃음',
    cackle: '찍덕거림', hiss: '새된 숨', clearthroat: '목 청소', coin: '금화 부딪힘',
    armor: '갑옷 부딪힘', metal: '쇠울림', tink: '모루 소리', air: '바람', airGhost: '차가운 바람',
    chime: '종소리', chimeHigh: '높은 종소리', growl: '으르렁', growlSoft: '낯은 으르렁',
    growlDeep: '깊은 울림', growlHuge: '집채만 한 울림', sniff: '냄새 맡기', huff: '코로 뿜는 숨',
    whine: '낮은 울음', dragon: '용의 숨', rumble: '땅울림', bubble: '물방울', wave: '물결',
    splash: '물웅덩이', click: '딸깍', whirr: '톱니 소리', powerdown: '동력을 끊는 소리',
    rattle: '뼈 달그락', resonance: '유령 공명', fade: '사라지는 울림', echo: '메아리'
  };
  function lkn(n) { return LNAME[n] || n; }
  V33.layerName = lkn;

  /* ══ 3. 이름 → 목소리 ═════════════════════════════════ */
  /* 이야기에 이름이 정해진 사람들 */
  var SPK = {
    '카르곤': 'demon', '카르곤의 불': 'demon', '늙은고블린': 'goblin', '오거대장': 'ogre',
    '카르그': 'orc-m', '그로크': 'orc-m', '모르': 'orc-m', '둑': 'orc-m', '젠': 'orc-m',
    '우르사': 'orc-f', '테라': 'orc-f', '사린': 'orc-f', '네사': 'orc-f', '아라': 'orc-f',
    '무진': 'human-old', '카일': 'thief', '담월': 'human-m', '곤': 'dwarf-m',
    '세린': 'human-f', '아린': 'elf-f', '유리': 'human-f', '보리': 'human-child',
    '그림': 'beast', '란': 'elf-m', '에일': 'elf-f', '도른': 'dwarf-m'
  };
  /* 이름에 드러난 종족 */
  var RACE_W = [
    [/오크/, 'orc-any'], [/고블린|홉고블린|코볼트/, 'goblin'], [/오거|거인|트롤/, 'ogre'],
    [/드워프/, 'dwarf-any'], [/엘프/, 'elf-any'], [/수인|늑대인|곰인|여우인/, 'beast'],
    [/용인|용족/, 'dragon'], [/어인|바다사람|인어/, 'fish'], [/자동인형|인형|기계/, 'automaton'],
    [/마인|악마|마왕|데몬/, 'demon'], [/해골|뼈|스켈레톤/, 'skeleton'], [/유령|망령|영혼/, 'ghost'],
    [/슬라임/, 'fish']
  ];
  var JOB_W = [
    [/도적|소매치기|밀수|무법자|약탈|강도/, 'thief'], [/기사|성기사|근위|경비대장/, 'knight'],
    [/행상인|상인|잡화|좌판|장사/, 'merchant']
  ];
  var OLD_W = /(노인|노파|장로|원로|늙은|할아버지|할머니|대주술사|사서|학자|어른)/;
  var CHILD_W = /(아이|소년|소녀|꼬마|어린|아기)/;
  /* v68: '여' 한 글자만 보고 여성으로 넘기면 '여행자'·'여관'·'여울' 같은
     남성·중성 호칭까지 여성 목소리가 된다. 낱말 단위로만 본다. */
  var FEM_W = /(여자|여인|여성|어머니|아내|딸|누이|여동생|언니|누나|누님|이모|고모|며느리|왕비|공주|여왕|아가씨|처녀|과부|시녀|무당|무희|여사제|마녀|수녀|할머니|노파|소녀|아가씨|색시|여관 주인)/;

  function placeRaceOf(place) {
    var p = String(place || (window.G && G.place) || '');
    try {
      if (/elf|엘프|leaffall|moonwell/.test(p)) return 'elf-any';
      if (/dwarf|드워프|ironhold|forge/.test(p)) return 'dwarf-any';
      if (/orc|오크|skullcrag/.test(p)) return 'orc-any';
      if (/port|항구|harbor|tide|sea/.test(p)) return 'fish';
      if (/dead|tomb|grave|무덤|폐허/.test(p)) return 'skeleton';
    } catch (e) { }
    return '';
  }
  function playerVoice() {
    var id = 'human-m';
    try {
      if (G && G.race === 'monster' && G.monster) {
        var art = String(G.monster.art || '');
        var L = RACE_W;
        for (var i = 0; i < L.length; i++) if (L[i][0].test(art)) { id = L[i][1]; break; }
        if (id === 'orc-any') id = (G.monster.look && G.monster.look.gender === '암컷') ? 'orc-f' : 'orc-m';
        if (id.indexOf('-any') >= 0) id = id.replace('-any', '-m');
      } else if (G && G.race && /elf/.test(G.race)) id = (G.gender === 'f') ? 'elf-f' : 'elf-m';
      else if (G && G.race && /dwarf/.test(G.race)) id = (G.gender === 'f') ? 'dwarf-f' : 'dwarf-m';
      else if (G && G.race && /orc/.test(G.race)) id = (G.gender === 'f') ? 'orc-f' : 'orc-m';
      else if (G && G.gender === 'f') id = 'human-f';
      if (G && G.level >= 50 && id === 'human-m') id = 'human-m';
    } catch (e) { }
    return id;
  }
  /* 이름과 지방을 보고 목소리 갈래를 고른다 */
  function pick(who, place) {
    var name = String(who || '').trim();
    if (!name || name === '나' || name === '내' || name === '당신') return playerVoice();
    if (SPK[name]) return SPK[name];
    var i, hit = '';
    for (i = 0; i < RACE_W.length; i++) if (RACE_W[i][0].test(name)) { hit = RACE_W[i][1]; break; }
    if (!hit) {
      var j;
      for (j = 0; j < JOB_W.length; j++) if (JOB_W[j][0].test(name)) { hit = JOB_W[j][1]; break; }
    }
    if (!hit) {
      var pr = placeRaceOf(place);
      if (pr) hit = pr;
    }
    if (!hit) {
      /* v68: 늙은 여자(할머니·노파)는 늙은 남자 목소리가 아니라 노파 목소리로 */
      if (OLD_W.test(name)) hit = FEM_W.test(name) ? 'human-oldf' : 'human-old';
      else if (CHILD_W.test(name)) hit = 'human-child';
      else if (FEM_W.test(name)) hit = 'human-f';
      else hit = 'human-m';
    }
    /* 종족 + 성별·나이를 합친다 */
    if (hit === 'orc-any') hit = FEM_W.test(name) ? 'orc-f' : 'orc-m';
    else if (hit === 'dwarf-any') hit = FEM_W.test(name) ? 'dwarf-f' : 'dwarf-m';
    else if (hit === 'elf-any') hit = FEM_W.test(name) ? 'elf-f' : 'elf-m';
    return P[hit] ? hit : 'human-m';
  }
  V33.pick = pick;

  /* ══ 4. 한 줄을 토막내고 억양을 얹는다 ════════════════ */
  function clean(t) {
    return String(t == null ? '' : t)
      .replace(/[“”"「」『』<>]/g, ' ')
      .replace(/\[[^\]]*\]/g, ' ')
      .replace(/[※·•…▲▼◀▶★☆]/g, ' ')
      .replace(/[─-╿]/g, ' ')
      .replace(/[\uE000-\uF8FF]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function sentences(t) {
    var out = [], cur = '';
    for (var i = 0; i < t.length; i++) {
      var ch = t.charAt(i);
      cur += ch;
      if (/[.!?]/.test(ch) && cur.trim().length > 1) { out.push(cur.trim()); cur = ''; }
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }
  /* 긴 문장은 쉼표와 띄어쓰기에서 한 번 더 끊는다 */
  function chunks(s, max) {
    if (s.length <= max) return [s];
    var parts = [], cur = '';
    var bits = s.split(/(,|、|\s)/);
    bits.forEach(function (b) {
      if (!b) return;
      if ((cur + b).length > max) {
        if (cur.trim()) parts.push(cur.trim());
        cur = (/^\s$/.test(b) ? '' : b);
      } else cur += b;
    });
    if (cur.trim()) parts.push(cur.trim());
    /* 그래도 길면 글자 수로 자른다 */
    var fin = [];
    parts.forEach(function (p) {
      while (p.length > max) { fin.push(p.slice(0, max)); p = p.slice(max); }
      if (p.trim()) fin.push(p);
    });
    return fin.filter(function (x) { return x.trim(); });
  }
  V33.plan = function (text, id) {
    var p = P[id] || P['human-m'];
    var t = clean(text);
    var segs = [];
    sentences(t).forEach(function (sent, si) {
      chunks(sent, 26).forEach(function (part, pi) {
        segs.push({ text: part, si: si, pi: pi });
      });
    });
    if (!segs.length) return [];
    var mult = p.seg ? p.seg(segs.length) : [];
    segs.forEach(function (s, i) {
      var k = mult.length ? mult[Math.min(mult.length - 1, i)] : 1;
      s.pitch = Math.max(.1, Math.min(2, (p.pitch || 1) * (p.flat ? 1 : k)));
      s.rate = Math.max(.3, Math.min(2, (p.rate || 1) * (p.flat ? 1 : (1 + (k - 1) * .22))));
      s.pause = i === segs.length - 1 ? 0 : (p.flat ? 150 : (p.rate < .9 ? 200 : 120));
      s.layer = (i === 0) ? (p.layers.start[0] || '') :
        (i === segs.length - 1 && segs.length > 1 ? '' : (p.layers.mid[i % p.layers.mid.length] || ''));
    });
    return segs;
  };

  /* ══ 5. 소리 내기 ════════════════════════════════════ */
  var seq = 0, lastKey = '', lastAt = 0, lastText = '', busyT = 0;
  V33.lastLog = null;
  function playLayers(names, p, atGain) {
    if (!names || !names.length || !soundOn()) return;
    var c = ctx(); if (!c) return;
    names.forEach(function (n) {
      var f = G33[n]; if (!f) return;
      try { f(c, p, (atGain == null ? 1 : atGain) * (p.gain || 1)); } catch (e) { }
    });
  }
  V33.playLayer = function (n, id, g) { var p = P[id] || P['human-m']; if (G33[n]) { var c = ctx(); if (c) G33[n](c, p, g == null ? 1 : g); return true; } return false; };

  function stopAll() {
    try { if (SYN && (SYN.speaking || SYN.pending)) SYN.cancel(); } catch (e) { }
    try { if (MASTER && C) { MASTER.gain.cancelScheduledValues(C.currentTime); MASTER.gain.setValueAtTime(.0001, C.currentTime); MASTER.gain.linearRampToValueAtTime(.85, C.currentTime + .12); } } catch (e) { }
  }
  V33.stop = stopAll;

  function voicesKo() {
    if (!SYN || !SYN.getVoices) return [];
    var vs = [];
    try { vs = SYN.getVoices() || []; } catch (e) { return []; }
    return vs.filter(function (x) { return /^ko/i.test(x.lang || '') || /korean|한국/i.test(x.name || ''); });
  }
  var FMARK = /(여성|여자|female|woman|girl|yuna|sora|heami|sunhi|jihye|nari|arin|yesol|jiwoo)/i;
  var MMARK = /(남성|남자|male|man|boy|injun|gwangsu|cheol|minho|junho)/i;
  /* v68: 기기의 음성 이름으로 성별을 짐작하기 전에, 설정 화면에서 주인이
     직접 고른 음성이 있으면 그것을 먼저 쓴다 (이름 짐작의 오탐을 넘긴다). */
  var PICK = { m: '', f: '' };
  try {
    var _pv = JSON.parse(window.localStorage.getItem('rpg3:voice') || '{}');
    if (_pv && typeof _pv === 'object') { PICK.m = String(_pv.m || ''); PICK.f = String(_pv.f || ''); }
  } catch (e) { }
  function savePick() {
    try { window.localStorage.setItem('rpg3:voice', JSON.stringify({ m: PICK.m, f: PICK.f })); } catch (e) { }
  }
  V33.picks = function () { return { m: PICK.m, f: PICK.f }; };
  V33.pickVoice = function (sex, name) {
    sex = sex === 'f' ? 'f' : 'm';
    PICK[sex] = String(name || '');
    savePick();
    return V33.picks();
  };
  function findBySex(ko, sex) {
    var want = PICK[sex];
    if (want) for (var i = 0; i < ko.length; i++) if ((ko[i].name || '') === want) return ko[i];
    return null;
  }
  function voiceFor(sex) {
    var ko = voicesKo(); if (!ko.length) return null;
    var chosen = findBySex(ko, sex === 'f' ? 'f' : 'm');
    if (chosen) return chosen;
    if (sex === 'f') { var f = ko.filter(function (x) { return FMARK.test(x.name || ''); }); if (f.length) return f[0]; }
    if (sex === 'm') { var m = ko.filter(function (x) { return MMARK.test(x.name || '') && !FMARK.test(x.name || ''); }); if (m.length) return m[0]; }
    var plain = ko.filter(function (x) { return !FMARK.test(x.name || '') && !MMARK.test(x.name || ''); });
    return plain[0] || ko[0];
  }
  V33.voiceFor = voiceFor;
  V33.voiceOf = function (sex) {
    var v = voiceFor(sex === 'f' ? 'f' : 'm');
    return v ? (v.name || '') : '';
  };
  V33.voiceList = function () {
    return voicesKo().map(function (v) { return { name: v.name, lang: v.lang }; });
  };

  /* 한 토막 읽기: 끝나면 다음으로 */
  function saySeg(seg, p, sess, done) {
    if (!SYN || sess !== seq) { if (done) done(); return; }
    var u;
    try { u = new SpeechSynthesisUtterance(seg.text); } catch (e) { if (done) done(); return; }
    u.lang = 'ko-KR';
    u.pitch = seg.pitch; u.rate = seg.rate; u.volume = 1;
    var vv = voiceFor(p.sex);
    if (vv) u.voice = vv;
    var fired = 0;
    function next() {
      if (fired) return; fired = 1;
      if (done) done();
    }
    u.onstart = function () { if (sess !== seq) return; playLayers([seg.layer], p, .9); };
    try {
      u.onboundary = function (ev) {
        if (sess !== seq) return;
        /* 중간 기척: 문장 안에서 한 번쯤 숨을 고른다 */
        if (ev && ev.name === 'word' && seg.midReady !== 1 && (ev.charIndex || 0) > seg.text.length * .45) {
          seg.midReady = 1;
          var mL = p.layers.mid; if (mL && mL.length && Math.random() < .75) playLayers([mL[0]], p, .45);
        }
      };
    } catch (e) { }
    u.onend = next;
    u.onerror = next;
    /* 어떤 기기는 onend를 놓친다: 글자 수로 어림잡아 넘어간다 */
    var est = Math.max(400, Math.min(9000, seg.text.length * (150 / Math.max(.4, seg.rate))));
    var wd = setTimeout(next, est + 1400);
    busyT = Date.now();
    try {
      window.__ttsLog = window.__ttsLog || [];
      window.__ttsLog.push({
        who: p.who || '', id: p.id, name: p.name, sex: p.sex, race: p.race,
        pitch: Math.round(seg.pitch * 100) / 100, rate: Math.round(seg.rate * 100) / 100,
        layer: seg.layer || '', voice: u.voice ? u.voice.name : '', text: seg.text.slice(0, 28)
      });
      if (window.__ttsLog.length > 120) window.__ttsLog.shift();
    } catch (e) { }
    try { SYN.speak(u); } catch (e) { clearTimeout(wd); next(); return; }
    var wrap = function () { clearTimeout(wd); next(); };
    u.onend = wrap; u.onerror = wrap;
  }

  /* 여러 줄: 인물마다 목소리를 바꿔 차례로 읽는다 */
  function speakAll(items, opt) {
    if (!SYN) return false;
    if (!(opt && opt.force) && !soundOn()) return false;
    var list = (items || []).filter(function (x) { return x && clean(x.text); });
    if (!list.length) return false;
    var nowT = Date.now();
    var key = String((opt && opt.key) || '') || list.map(function (x) { return x.who + ':' + x.text; }).join('|');
    if (key === lastKey && nowT - lastAt < 6000) return false;
    lastKey = key; lastAt = nowT;
    lastText = list.map(function (x) { return x.text; }).join(' ');
    stopAll();
    seq++;
    var my = seq;
    /* 줄과 토막을 한 줄로 펴 놓고 차례로 읽는다 */
    var jobs = [];
    var plan = [];
    list.forEach(function (it) {
      var id = (opt && opt.id) || pick(it.who, it.place || (window.G && G.place));
      var p = P[id] || P['human-m'];
      var pp = {};
      for (var k in p) pp[k] = p[k];
      pp.who = it.who || '';
      var segs = V33.plan(it.text, id);
      plan.push({ who: it.who || '', id: id, name: pp.name, segs: segs.length, pitch: pp.pitch, rate: pp.rate, layers: pp.layers });
      segs.forEach(function (s) { jobs.push({ seg: s, p: pp }); });
      jobs.push({ pause: p.flat ? 170 : 240, p: pp, gap: 1 });
    });
    V33.lastLog = plan;
    var i = 0;
    function step() {
      if (my !== seq) return;
      if (i >= jobs.length) {
        /* 끝 기척: 마지막 인물의 것으로 */
        var lastP = jobs.length ? jobs[jobs.length - 1].p : null;
        if (lastP) playLayers([lastP.layers.end[0]], lastP, .8);
        return;
      }
      var j = jobs[i++];
      if (j.gap) { setTimeout(step, j.pause); return; }
      saySeg(j.seg, j.p, my, function () { setTimeout(step, j.seg.pause || 0); });
    }
    step();
    return true;
  }

  V33.say = function (text, opt) { return speakAll([{ who: (opt && opt.who) || '', text: text, place: opt && opt.place }], opt); };
  V33.lines = function (items, opt) { return speakAll(items, opt); };
  window.ttsLines = function (items, opt) { return speakAll(items, opt); };
  window.ttsSay = function (text, opt) {
    if (!SYN) return false;
    if (!(opt && opt.force) && !soundOn()) return false;
    var s = clean(text); if (!s) return false;
    var key = String(opt && opt.key || '') || s;
    if (key === lastKey && Date.now() - lastAt < 5000) return false;
    return speakAll([{ who: (opt && opt.who) || '', text: s, place: opt && opt.place }], opt);
  };
  window.ttsStop = stopAll;
  window.ttsReady = function () { return !!SYN; };
  window.ttsVoice = function () { var v = voiceFor('f') || voiceFor('m'); return v ? (v.name + ' · ' + v.lang) : ''; };
  window.ttsProfile = function (who, place) {
    var id = pick(who, place), p = P[id] || P['human-m'];
    return { who: who || '', kind: id, id: id, name: p.name, sex: p.sex, age: p.age || '', race: p.race || '', pitch: p.pitch, rate: p.rate, vox: p.layers.start[0] };
  };
  window.ttsTone = function (who, place) {
    var id = pick(who, place), p = P[id] || P['human-m'];
    var v = voiceFor(p.sex);
    return { who: who, id: id, name: p.name, sex: p.sex, pitch: p.pitch, rate: p.rate, voice: v ? v.name : '', layers: p.layers, hint: p.hint };
  };
  /* 견본: 설정 화면이 늘어놓는다 */
  V33.sample = function (id) {
    var p = P[id]; if (!p) return '';
    var S = {
      'human-m': '여기서 쉬어 가시오. 길이 아직 멀었소.',
      'human-f': '물 좀 마시고 가요. 얼굴이 하얘요.',
      'human-old': '내 젊을 적엔 이 길에 도적이 없었는데…….',
      'human-oldf': '허리가 굽어서 말이야. 조금만 기다려 다오.',
      'human-child': '나도 데려가! 나 여기서 제일 빨라!',
      'thief': '쉿, 조용히 해. 값은 나중에 받지.',
      'knight': '명령이오. 길을 막은 자는 물러서시오.',
      'merchant': '이건 내가 특별히 싸게 드리는 거요. 한 개만 더 얹지.',
      'orc-m': '겨울 양식을 내라. 아니면 뼈를 남기지 않겠다.',
      'orc-f': '이 늪은 우리 땅이다. 발을 잘못 디뎠군.',
      'goblin': '낄낄낄, 반짝이는 것만 남겨 두고 가!',
      'dwarf-m': '쇠는 정직하다. 두드린 만큼 남는다.',
      'dwarf-f': '불부터 봐. 쇠가 아직 붉어.',
      'elf-m': '숲이 너를 지켜보고 있어. 천천히 말해.',
      'elf-f': '달빛이 좋아요. 이 밤에는 거짓말이 안 통해요.',
      'beast': '냄새로 안다. 너는 겁을 먹었어. 으르르…….',
      'dragon': '작은 것들아, 내 숨결 앞에서 고개를 숙여라.',
      'fish': '물이 부른다. 육지의 말은 길어서 싫어.',
      'automaton': '명령 접수. 보조 장치 점검. 이상 없음.',
      'demon': '네놈의 이름을 여기 적어 둔다. 곧 다시 부르겠다.',
      'skeleton': '살아 있는 자여. 아직 숨이 있구나. 달그락.',
      'ghost': '이 이름을…… 아직…… 기억하는가…….',
      'ogre': '작은 친구 왔나. 밥인가? 크하하하.'
    };
    return S[id] || '……';
  };

  /* ══ 6. 화면 갈고리 ══════════════════════════════════ */
  /* 이야기·대화창 갈고리는 voice.js가 이미 걸어 두었다.
     그 갈고리는 window.ttsLines·window.ttsSay를 그때그때 찾으므로
     여기서 다시 걸지 않는다 (걸면 같은 대사를 두 번 읽는다). */
  /* 소리를 끄면 읽던 말과 기척이 함께 멎는다 */
  function wrapToggle(fn) {
    if (!fn) return fn;
    return function () {
      var r = fn.apply(this, arguments);
      try { if (!soundOn()) stopAll(); } catch (e) { }
      return r;
    };
  }
  if (window.sfxToggle) window.sfxToggle = wrapToggle(window.sfxToggle);
  if (window.ACT && ACT.sfxToggle) ACT.sfxToggle = wrapToggle(ACT.sfxToggle);

  /* 설정 화면: 종족 견본을 폭넓게 */
  var GROUPS = [
    ['사람', ['human-m', 'human-f', 'human-old', 'human-oldf', 'human-child']],
    ['사람의 삶', ['thief', 'knight', 'merchant']],
    ['종족', ['orc-m', 'orc-f', 'goblin', 'dwarf-m', 'dwarf-f', 'elf-m', 'elf-f', 'beast', 'dragon', 'fish', 'automaton', 'demon', 'skeleton', 'ghost', 'ogre']]
  ];
  V33.panelHtml = function () {
    var h = '<div class="card"><h3>목소리 견본</h3>' +
      '<div class="small">누르면 그 인물의 목소리로 한 줄 읽어 준다. 종족·나이·성품마다 음높이·말속도·기척이 다르다. 기기에 한국어 음성이 하나뿐이어도 갈린다.</div>';
    GROUPS.forEach(function (g) {
      h += '<div class="sechead mt8"><span>' + g[0] + '</span></div><div class="grid2">';
      g[1].forEach(function (id) {
        var p = P[id]; if (!p) return;
        h += '<button class="btn ghost sm" onclick="V33.tryVoice(\'' + id + '\')">' + p.name + '</button>';
      });
      h += '</div>';
    });
    h += '<div id="v33tone" class="small mt8">아직 아무 목소리도 눌러 보지 않았다.</div>' +
      '<button class="btn ghost wide mt6" onclick="ttsStop()">읽기 멈춤</button></div>';
    return h;
  };
  V33.tryVoice = function (id) {
    var p = P[id]; if (!p) return '';
    var line = V33.sample(id);
    /* 소리를 꺼 두었으면 읽지 않는다 (견본 단추도 소리 설정을 따른다) */
    var ok = window.ttsSay(line, { who: '__' + id, id: id, key: 'v33s|' + id + '|' + Math.floor(Date.now() / 4000) });
    var box = document.getElementById('v33tone');
    if (box) {
      box.textContent = p.name + ' · 음높이 ' + p.pitch + ' · 속도 ' + p.rate + ' · ' +
        '기척 ' + (p.layers.start.map(lkn).join('·') || '없음') + ' / 중간 ' + (p.layers.mid.map(lkn).join('·') || '없음') +
        ' / 끝 ' + (p.layers.end.map(lkn).join('·') || '없음') +
        ' — ' + (soundOn() ? (ok ? '지금 읽는다' : '방금 같은 줄을 읽었다') : '소리를 켜야 들린다');
    }
    return line;
  };
  var _set = window.VIEWS && VIEWS.settings;
  if (_set && !_set.__v33) {
    VIEWS.settings = function (sc) {
      _set.call(this, sc);
      try {
        if (window.V33 && V33.panelHtml) {
          var pad = document.createElement('div');
          pad.className = 'pad';
          pad.innerHTML = V33.panelHtml();
          sc.appendChild(pad);
        }
      } catch (e) { }
    };
    VIEWS.settings.__v33 = 1;
  }

  /* 첫 손길에 음성·소리 장치를 깨운다 */
  function unlock() {
    try { if (SYN) { var u = new SpeechSynthesisUtterance(' '); u.lang = 'ko-KR'; u.volume = 0; SYN.speak(u); SYN.cancel(); } } catch (e) { }
    try { ctx(); } catch (e) { }
  }
  document.addEventListener('pointerdown', unlock, { once: true });
  document.addEventListener('keydown', unlock, { once: true });
  if (SYN && SYN.addEventListener) {
    try { SYN.addEventListener('voiceschanged', function () { }); } catch (e) { }
  }
  V33.facts = function () {
    return {
      ids: ORDER.slice(), on: soundOn(), voices: voicesKo().length,
      layers: Object.keys(G33).length, speaking: !!(SYN && SYN.speaking)
    };
  };
  V33.p = P;
})();
