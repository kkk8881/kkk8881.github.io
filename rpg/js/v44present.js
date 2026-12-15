/* ── v44 · 4: 손맛과 기척 — 전투 타격의 흔들림 · 배경 분위기음 · 화면 넘김
   · 전투에서 칼이 들어갈 때만 화면이 짧게 흔들린다 (벼림·채굴·나무베기는 흔들지 않는다)
   · 마을·들판·전투마다 잔잔한 배경 소리가 아주 낮게 깔린다 (소리 켜짐일 때만)
   · 화면이 바뀔 때 짧게 겹쳐 흐르듯 넘어간다 */
(function () {
  'use strict';
  var V44 = window.V44 = window.V44 || {};
  function want() { try { if (window.G && G.settings && G.settings.sound === 0) return false; } catch (e) { } return true; }

  /* ══ 1. 타격의 흔들림 — 전투에서만 ═════════════════════════ */
  V44.shake = function (kind) {
    var el = null;
    try {
      el = document.querySelector('.btl2');
      if (!el && window.UI && UI.view === 'battle') el = document.getElementById('screen');
    } catch (e) { }
    if (!el) return false;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    el.classList.remove('v44shk', 'sm', 'mid', 'big');
    void el.offsetWidth;
    el.classList.add('v44shk');
    el.classList.add(kind === 'big' ? 'big' : kind === 'mid' ? 'mid' : 'sm');
    if (kind === 'big') {
      el.classList.add('v44vig');
      setTimeout(function () { try { el.classList.remove('v44vig'); } catch (e) { } }, 320);
    }
    V44._shakes = (V44._shakes || 0) + 1;
    V44._shkAt = Date.now();
    try { clearTimeout(V44._shkT); } catch (e) { }
    V44._shkT = setTimeout(function () { try { el.classList.remove('v44shk', 'sm', 'mid', 'big'); } catch (e) { } }, 430);
    return true;
  };
  try {
    if (window.hurtFoe && !hurtFoe.__v44shk) {
      var _hf = window.hurtFoe;
      window.hurtFoe = function () {
        var b = (window.UI && UI.battle) || null;
        var f = b && b.foes ? b.foes[b.target || 0] : null;
        var hp0 = f ? f.hp : 0;
        var r = _hf.apply(this, arguments);
        try {
          if (f && hp0 > f.hp) {
            var crit = V44._crit && Date.now() - V44._crit < 160;
            V44.shake(crit ? 'big' : (hp0 - f.hp >= f.maxHp * .18 ? 'mid' : 'sm'));
          }
        } catch (e) { }
        return r;
      };
      window.hurtFoe.__v44shk = 1;
    }
  } catch (e) { }
  try {
    if (window.playerDmg && !playerDmg.__v44shk) {
      var _pd = window.playerDmg;
      window.playerDmg = function () {
        var r = _pd.apply(this, arguments);
        try { if (r && r.crit) V44._crit = Date.now(); } catch (e) { }
        return r;
      };
      playerDmg.__v44shk = 1;
    }
  } catch (e) { }
  try {
    if (window.TAC && TAC.foeHit && !TAC.foeHit.__v44shk) {
      var _fh = TAC.foeHit;
      TAC.foeHit = function (f, mv, dmg, target) {
        var d = _fh.apply(this, arguments);
        try { if (target && target.kind === 'player' && d > 0) V44.shake(d > hpMax() * .16 ? 'big' : 'mid'); } catch (e) { }
        return d;
      };
      TAC.foeHit.__v44shk = 1;
    }
  } catch (e) { }

  /* ══ 2. 배경 분위기음 — 아주 낮게 깔리는 바람과 낮은 울림 ═══ */
  var AMB = V44.amb = (function () {
    var C = null, MASTER = null, WIND = null, PADS = [], CUR = '', ON = false, TIM = 0;
    function ac() {
      if (C) return C;
      var A = window.AudioContext || window.webkitAudioContext;
      if (!A) return null;
      try {
        C = new A();
        MASTER = C.createGain();
        MASTER.gain.value = 0.0001;
        MASTER.connect(C.destination);
      } catch (e) { C = null; }
      return C;
    }
    function noise(c) {
      var n = Math.max(1, Math.floor(c.sampleRate * 2.4));
      var b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
      var last = 0;
      for (var i = 0; i < n; i++) { last = last * .96 + (Math.random() * 2 - 1) * .04; d[i] = last * 6; }
      return b;
    }
    function placeKind() {
      try {
        if (window.UI && UI.battle && !UI.battle.done) return 'battle';
        var p = (window.G && G.place) || 'plains';
        if (/village|capital|domain|town|camp/.test(p)) return 'town';
        if (/cave|tomb|tower|ruins|dungeon|mine|under/.test(p)) return 'cave';
        if (/port|coast|sea|island|lake/.test(p)) return 'coast';
        if (/forest|swamp/.test(p)) return 'wood';
        return 'field';
      } catch (e) { return 'field'; }
    }
    function build(kind) {
      var c = ac(); if (!c) return false;
      stopNodes();
      var base = { town: 92, field: 78, wood: 84, coast: 70, cave: 62, battle: 58 }[kind] || 78;
      /* 낮게 깔리는 두 겹 울림 */
      [1, 1.5].forEach(function (m, i) {
        var o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
        o.type = i ? 'triangle' : 'sine';
        o.frequency.value = base * m;
        f.type = 'lowpass'; f.frequency.value = 420;
        g.gain.value = i ? .28 : .5;
        o.connect(f); f.connect(g); g.connect(MASTER);
        try { o.start(); } catch (e) { }
        PADS.push({ o: o, g: g, f: f });
      });
      /* 바람: 걸러 낸 잡음을 아주 천천히 흔든다 */
      var src = c.createBufferSource(); src.buffer = noise(c); src.loop = true;
      var bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = kind === 'cave' ? 320 : 620; bp.Q.value = .6;
      var wg = c.createGain(); wg.gain.value = kind === 'battle' ? .05 : .085;
      src.connect(bp); bp.connect(wg); wg.connect(MASTER);
      try { src.start(); } catch (e) { }
      WIND = { src: src, g: wg, f: bp };
      /* 전투에는 아주 낮은 고동을 얹는다 */
      if (kind === 'battle') {
        var lfo = c.createOscillator(), lg = c.createGain();
        lfo.frequency.value = 0.9; lg.gain.value = .045;
        lfo.connect(lg); lg.connect(MASTER.gain);
        try { lfo.start(); } catch (e) { }
        PADS.push({ o: lfo, g: lg, f: null });
      }
      CUR = kind;
      return true;
    }
    function stopNodes() {
      PADS.forEach(function (p) { try { p.o.stop(); } catch (e) { } try { p.o.disconnect(); } catch (e) { } });
      PADS = [];
      if (WIND) { try { WIND.src.stop(); } catch (e) { } try { WIND.src.disconnect(); } catch (e) { } WIND = null; }
    }
    function fade(to, ms) {
      var c = ac(); if (!c || !MASTER) return;
      try {
        var t0 = c.currentTime;
        MASTER.gain.cancelScheduledValues(t0);
        MASTER.gain.setValueAtTime(Math.max(0.0001, MASTER.gain.value), t0);
        MASTER.gain.exponentialRampToValueAtTime(Math.max(0.0001, to), t0 + (ms || 900) / 1000);
      } catch (e) { }
    }
    return {
      start: function () {
        if (!want()) return false;
        if (!window.__userAct) return false;
        var c = ac(); if (!c) return false;
        try { if (c.state === 'suspended') c.resume(); } catch (e) { }
        var kind = placeKind();
        if (!ON || kind !== CUR) { if (!build(kind)) return false; }
        ON = true;
        fade(0.055, 1400);
        return true;
      },
      stop: function () { ON = false; fade(0.0001, 500); },
      retune: function () {
        if (!ON) return;
        var kind = placeKind();
        if (kind !== CUR) { if (build(kind)) fade(0.055, 900); }
      },
      kind: function () { return CUR; },
      on: function () { return !!ON; },
      facts: function () {
        var c = C;
        return {
          on: !!ON, kind: CUR, ctx: !!c, state: c ? c.state : '',
          gain: MASTER ? +MASTER.gain.value.toFixed(4) : 0, nodes: PADS.length + (WIND ? 1 : 0),
          silence: (function () { try { return G.settings.sound === 0; } catch (e) { return false; } })()
        };
      },
      _reset: function () { stopNodes(); ON = false; CUR = ''; }
    };
  })();
  /* 첫 손길에 소리 장치를 열고, 화면이 바뀌면 결을 갈아 끼운다 */
  try {
    var kick = function () { try { AMB.retune(); } catch (e) { } try { if (!AMB.on()) AMB.start(); } catch (e) { } };
    window.addEventListener('pointerdown', kick, { passive: true });
    window.addEventListener('keydown', kick);
    document.addEventListener('visibilitychange', function () {
      try { if (document.hidden) AMB.stop(); else if (want()) AMB.start(); } catch (e) { }
    });
    try {
      if (window.ACT && ACT.sfxToggle && !ACT.sfxToggle.__v44amb) {
        var _tg = ACT.sfxToggle;
        ACT.sfxToggle = function () {
          var r = _tg.apply(this, arguments);
          try { setTimeout(function () { if (want()) AMB.start(); else AMB.stop(); }, 60); } catch (e) { }
          return r;
        };
        ACT.sfxToggle.__v44amb = 1;
      }
    } catch (e) { }
    try { setInterval(function () { try { AMB.retune(); } catch (e) { } }, 2600); } catch (e) { }
  } catch (e) { }

  /* ══ 3. 화면 넘김 ═══════════════════════════════════════ */
  V44._trans = 0;
  function markTrans() {
    var sc = document.getElementById('screen'); if (!sc) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    sc.classList.remove('v44view');
    void sc.offsetWidth;
    sc.classList.add('v44view');
    V44._trans = (V44._trans || 0) + 1;
    clearTimeout(V44._trT);
    V44._trT = setTimeout(function () { try { sc.classList.remove('v44view'); } catch (e) { } }, 300);
  }
  try {
    if (window.go && !go.__v44view) {
      var _go = window.go;
      window.go = function (v) {
        var before = '';
        try { before = UI.view; } catch (e) { }
        var r = _go.apply(this, arguments);
        try { if (before !== v) markTrans(); } catch (e) { }
        return r;
      };
      go.__v44view = 1;
    }
  } catch (e) { }
  V44.presentFacts = function () {
    return {
      shakes: V44._shakes || 0, lastShake: V44._shkAt || 0,
      shakeClass: !!document.querySelector('.v44shk'),
      battleShakeOnly: !document.querySelector('.mfstage.hit, .battle.shake'),
      ambient: (function () { try { return AMB.facts(); } catch (e) { return null; } })(),
      trans: V44._trans || 0
    };
  };

  /* ══ 4. 살아 있는 저장 — 뜻있는 손길마다 곧 적어 둔다 ═════════
     예전에는 1분에 한 번만 적어 두어, 벼림·야영 이야기·장비를 쥔 직후
     새로고침하면 그 손길이 사라졌다. 이제 그런 손길 뒤 1초 안에 적어 둔다. */
  V44.touch = function (why) {
    if (!window.G || !G.name) return false;
    V44._touched = (V44._touched || 0) + 1;
    V44._why = why || '';
    try { clearTimeout(V44._saveT); } catch (e) { }
    V44._saveT = setTimeout(function () {
      try { if (window.autoSave) autoSave(); V44._saved = (V44._saved || 0) + 1; } catch (e) { }
    }, 900);
    return true;
  };
  function wrapSave(obj, name) {
    try {
      if (!obj || typeof obj[name] !== 'function' || obj[name].__v44save) return;
      var f = obj[name];
      obj[name] = function () {
        var r = f.apply(this, arguments);
        try { V44.touch(name); } catch (e) { }
        return r;
      };
      obj[name].__v44save = 1;
    } catch (e) { }
  }
  try {
    if (window.ACT) {
      ['v43Work', 'v43Wear', 'v43Tale', 'v43Water', 'v43ClashPick', 'v43Reconcile', 'v43WorkStart', 'v44Quench',
        'equip', 'unequip', 'buy', 'sell', 'sellAll', 'enhance', 'useItem', 'eat', 'campRest', 'campStop',
        'v42Customs', 'v42WearMake', 'v42StorinWork', 'v41Hand', 'v41Plant', 'v41Cast', 'v41Cook', 'v41Mine'].forEach(function (n) { wrapSave(ACT, n); });
    }
    if (window.V41 && V41.log) wrapSave(V41, 'log');
    if (window.G && G.name) { }
  } catch (e) { }
  try {
    if (window.go && !go.__v44save) {
      var _g2 = window.go;
      window.go = function () {
        var r = _g2.apply(this, arguments);
        try { V44.touch('go'); } catch (e) { }
        return r;
      };
      go.__v44save = 1;
    }
  } catch (e) { }
  /* 길라잡이 단계가 넘어가면 바로 적어 둔다 */
  V44._lastGuide = -1;
  try {
    setInterval(function () {
      try {
        if (!window.G || !G.name) return;
        var st = (G.v42 && G.v42.guide) ? G.v42.guide.step : -1;
        if (st !== V44._lastGuide) { V44._lastGuide = st; V44.touch('guide'); }
      } catch (e) { }
    }, 1200);
    /* 25초마다 한 번은 확실히 */
    setInterval(function () {
      try { if (window.G && G.name && window.autoSave && !document.hidden) autoSave(); } catch (e) { }
    }, 25000);
  } catch (e) { }
  V44.saveFacts = function () {
    var raw = '', keys = [];
    try {
      raw = localStorage.getItem('rpg3:auto') || '';
      keys = Object.keys(localStorage).filter(function (k) { return k.indexOf('rpg3:') === 0; });
    } catch (e) { }
    var at = 0;
    try { at = JSON.parse(raw).savedAt || 0; } catch (e) { }
    return { touched: V44._touched || 0, saved: V44._saved || 0, keys: keys.slice(0, 6), size: raw.length, at: at, touchedWhy: V44._why || '' };
  };

  window.V44 = V44;
})();
