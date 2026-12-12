/* ── 한국어 음성: 이야기 대사와 인물의 말을 소리 내어 읽는다 ────────
   브라우저의 음성 읽기(speechSynthesis)를 빌려 lang='ko-KR' 로 읽는다.
   위쪽 '소리 켜짐 / 꺼짐'과 잇대어 있고, 새 대사가 뜨면 앞의 말을 끊고
   새로 읽는다. 음성 장치가 없는 곳에서도 오류 없이 조용히 넘어간다. */
(function () {
  'use strict';

  var V = (typeof window !== 'undefined' && window.speechSynthesis) ? window.speechSynthesis : null;
  var voice = null, lastKey = '', lastAt = 0, lastText = '';

  function on() {
    try { return !!(window.G && G.settings && G.settings.sound); } catch (e) { return false; }
  }
  function pickVoice() {
    if (!V || !V.getVoices) return null;
    var vs = [];
    try { vs = V.getVoices() || []; } catch (e) { return null; }
    for (var i = 0; i < vs.length; i++) if (/^ko/i.test(vs[i].lang || '')) return vs[i];
    for (var j = 0; j < vs.length; j++) if (/korean|한국/i.test(vs[j].name || '')) return vs[j];
    return null;
  }
  /* 읽을 수 없는 기호·꾸밈글자를 걷어 낸다 */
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

  /* 한 마디 읽기: 앞의 말은 끊고 새로 읽는다 */
  window.ttsSay = function (text, opt) {
    if (!V) return false;
    if (!(opt && opt.force) && !on()) return false;
    var s = clean(text);
    if (!s) return false;
    var now = Date.now();
    var key = String(opt && opt.key || '') || s;
    if (key === lastKey && now - lastAt < 8000) return false;
    if (s === lastText && now - lastAt < 8000) return false;
    lastKey = key; lastAt = now; lastText = s;
    try {
      if (V.speaking || V.pending) V.cancel();
      var u = new SpeechSynthesisUtterance(s);
      u.lang = 'ko-KR';
      u.rate = .98; u.pitch = 1; u.volume = 1;
      if (!voice) voice = pickVoice();
      if (voice) u.voice = voice;
      V.speak(u);
      return true;
    } catch (e) { return false; }
  };
  window.ttsStop = function () { try { if (V && (V.speaking || V.pending)) V.cancel(); } catch (e) { } };
  window.ttsVoice = function () { voice = pickVoice(); return voice ? (voice.name + ' · ' + voice.lang) : ''; };
  window.ttsReady = function () { return !!V; };

  /* 첫 손길에 음성 장치를 깨운다 (휴대폰 브라우저는 손길 뒤에야 읽어 준다) */
  function unlock() {
    try {
      if (!V) return;
      voice = pickVoice();
      var u = new SpeechSynthesisUtterance(' ');
      u.lang = 'ko-KR'; u.volume = 0;
      V.speak(u);
      V.cancel();
    } catch (e) { }
  }
  document.addEventListener('pointerdown', unlock, { once: true });
  document.addEventListener('keydown', unlock, { once: true });
  if (V && V.addEventListener) {
    try { V.addEventListener('voiceschanged', function () { voice = pickVoice(); }); } catch (e) { }
  }

  /* ── 이야기 화면: 새로 드러난 대사를 읽는다 ──────────
     화면에는 세 줄씩 보이므로, 아직 읽지 않은 줄부터 지금 보이는
     마지막 줄까지 이어서 읽는다. 다음 줄로 넘기면 그 줄만 더 읽는다. */
  var spokenNode = '', spokenUpTo = -1;
  var _story = window.VIEWS && VIEWS.story;
  if (_story) {
    VIEWS.story = function (sc) {
      _story(sc);
      try {
        if (!on()) return;
        var n = (window.curNode ? curNode() : null); if (!n) return;
        var lines = (window.storyLines ? storyLines(n) : (n.lines || []));
        if (!lines || !lines.length) return;
        var shown = Math.min(lines.length, Math.max(3, (UI.lineIdx || 0) + 1));
        if (n.id !== spokenNode) { spokenNode = n.id; spokenUpTo = 0; }
        var from = Math.max(0, spokenUpTo), to = shown - 1;
        if (to < from) return;
        var out = [];
        for (var i = from; i <= to; i++) {
          var l = lines[i];
          if (!l || !l.text || !String(l.text).trim()) continue;
          /* 이야기 속 인물의 이름은 읽지 않고 말만 읽는다 */
          out.push(String(l.text).trim());
        }
        spokenUpTo = to + 1;
        if (out.length) window.ttsSay(out.join(' '), { key: 'story|' + n.id + '|' + from + '-' + to });
      } catch (e) { }
    };
  }

  /* ── 대화창: 따옴표 안의 말을 읽는다 ────────────────
     인물과 말을 섞거나 시설 주인의 대사, 길에서 만난 사람의 한마디까지
     모두 이 한 곳으로 지나간다. */
  var _modal = window.modal;
  if (_modal) {
    window.modal = function (html) {
      var r = _modal.apply(this, arguments);
      try {
        if (!on()) return r;
        var m = document.getElementById('modal');
        var sheet = m && m.querySelector('.sheet');
        if (!sheet) return r;
        var t = String(sheet.textContent || '');
        var q = /[“"]([^”"]{2,200})[”"]/.exec(t);
        if (q) window.ttsSay(q[1], { key: 'modal|' + q[1] });
      } catch (e) { }
      return r;
    };
  }

  /* ── 소리를 끄면 읽던 말도 멈춘다 ───────────────── */
  function wrapToggle(fn) {
    if (!fn) return fn;
    return function () {
      var r = fn.apply(this, arguments);
      try { if (!on()) window.ttsStop(); } catch (e) { }
      return r;
    };
  }
  if (window.sfxToggle) window.sfxToggle = wrapToggle(window.sfxToggle);
  if (window.ACT && ACT.sfxToggle) ACT.sfxToggle = wrapToggle(ACT.sfxToggle);

  /* 설정 화면에 음성 안내와 시험 단추 */
  var _set = window.VIEWS && VIEWS.settings;
  if (_set) {
    VIEWS.settings = function (sc) {
      _set(sc);
      try {
        var pad = document.createElement('div');
        pad.className = 'pad';
        pad.innerHTML = '<button class="btn ghost wide" onclick="ttsSay(\'안녕하세요. 인물의 대사를 한국어 목소리로 읽어 드립니다.\',{force:1})">음성 읽기 시험</button>' +
          '<div class="small mt4">소리가 켜져 있으면 이야기 대사와 인물의 말을 이 기기의 한국어 목소리로 읽어 준다. 소리를 끄면 읽던 말도 멈춘다.</div>';
        sc.appendChild(pad);
      } catch (e) { }
    };
  }
})();
