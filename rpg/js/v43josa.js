/* ── v43 · 1: 한국어 조사 자동 맞춤 ─────────────────────────────
   「재의 기사가(이) 노려본다」·「붕어과(와) 줄다리기」처럼 화면에 남던
   괄호 조사를 게임 어디에서나 한 번에 걷어 낸다.
   · 앞 글자의 받침을 보고 이/가 · 을/를 · 은/는 · 과/와 · 으로/로를 고른다
   · 숫자로 끝나면 읽는 소리로 받침을 정한다 (0·1·3·6·7·8은 받침 있음)
   · 화면에 새로 그려지는 글자를 지켜보며(mutation) 남은 괄호를 그 자리에서 고친다
   · 토스트·전투 기록·창에도 같은 함수를 걸어 두어, 저장되는 글에도 남지 않는다 */
(function () {
  'use strict';
  var V43 = window.V43 = window.V43 || {};

  var KIND = { '이': '이', '가': '이', '을': '을', '를': '을', '은': '은', '는': '은', '과': '와', '와': '와', '으로': '으로', '로': '으로' };

  function finalOf(ch) {
    var c = ch.charCodeAt(0) - 0xAC00;
    if (c >= 0 && c < 11172) return c % 28;
    if (/[0-9]/.test(ch)) return '013678'.indexOf(ch) >= 0 ? 1 : 0;
    if (/[A-Za-z]/.test(ch)) return 1;
    return -1;
  }
  function particle(kind, fin) {
    if (kind === '이') return fin ? '이' : '가';
    if (kind === '을') return fin ? '을' : '를';
    if (kind === '은') return fin ? '은' : '는';
    if (kind === '와') return fin ? '과' : '와';
    if (kind === '으로') return (fin && fin !== 8) ? '으로' : '로';
    return '';
  }
  /* 이름 + 조사 (기존 josa와 같은 규칙, 없을 때를 대비한 자체 판) */
  V43.pick = function (name, kind) {
    var s = String(name == null ? '' : name);
    var fin = s ? finalOf(s.charAt(s.length - 1)) : 0;
    if (fin < 0) return s + particle(KIND[kind] || kind || '', 0);
    return s + particle(KIND[kind] || kind || '', fin);
  };
  V43.josa = function (name, kind) {
    var s = String(name == null ? '' : name);
    var known = { '이': 1, '가': 1, '을': 1, '를': 1, '은': 1, '는': 1, '와': 1, '과': 1, '으로': 1, '로': 1 };
    if (!kind) return s;
    if (!known[kind]) return s + kind;
    try { if (window.josa) return josa(s, kind); } catch (e) { }
    return V43.pick(s, kind);
  };

  /* 괄호 조사 하나를 고친다: 「…가(이)」·「…과(와)」·「…을(를)」 … */
  var RE = /(으로|이|가|을|를|은|는|과|와)\((이|가|을|를|은|는|과|와|으로|로)\)/g;
  function fix(text) {
    if (text == null) return text;
    var s = String(text);
    if (s.indexOf('(') < 0) return s;
    return s.replace(RE, function (m, p1, p2, off, all) {
      var head = all.slice(0, off);
      var mm = head.match(/([가-힣A-Za-z0-9]+)[^가-힣A-Za-z0-9]*$/);
      if (!mm) return m;
      var word = mm[1];
      var fin = finalOf(word.charAt(word.length - 1));
      if (fin < 0) return m;
      return particle(KIND[p1] || '이', fin);
    });
  }
  V43.fix = fix;
  V43.josaText = fix;

  /* ── 화면의 글자를 지켜본다 ─────────────────────────────── */
  function fixNode(n) {
    if (!n || n.nodeType !== 3) return;
    var t = n.nodeValue;
    if (!t || t.indexOf('(') < 0) return;
    var f = fix(t);
    if (f !== t) n.nodeValue = f;
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { fixNode(root); return; }
    if (root.nodeType !== 1) return;
    var tag = root.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA') return;
    fixNode(root.firstChild && root.firstChild.nodeType === 3 ? root.firstChild : null);
    var tw = null;
    try {
      tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    } catch (e) { return; }
    var list = [], n;
    while ((n = tw.nextNode())) list.push(n);
    for (var i = 0; i < list.length; i++) fixNode(list[i]);
  }
  V43.fixDom = function () {
    try { walk(document.body); } catch (e) { }
  };

  var OBS = null;
  function startObs() {
    if (OBS || !window.MutationObserver || !document.body) return;
    OBS = new MutationObserver(function (recs) {
      for (var i = 0; i < recs.length; i++) {
        var r = recs[i];
        if (r.type === 'characterData') { fixNode(r.target); continue; }
        var add = r.addedNodes || [];
        for (var j = 0; j < add.length; j++) walk(add[j]);
      }
    });
    OBS.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  try { startObs(); } catch (e) { }
  try { document.addEventListener('DOMContentLoaded', startObs); } catch (e) { }

  /* ── 토스트·기록·창에도 같은 함수를 건다 ────────────────── */
  try {
    if (window.toast && !window.toast.__v43) {
      var _toast = window.toast;
      window.toast = function (s) {
        var a = Array.prototype.slice.call(arguments);
        if (a.length) a[0] = fix(a[0]);
        return _toast.apply(this, a);
      };
      window.toast.__v43 = 1;
    }
  } catch (e) { }
  try {
    if (window.pushLog && !window.pushLog.__v43) {
      var _pl = window.pushLog;
      window.pushLog = function (s) {
        var a = Array.prototype.slice.call(arguments);
        if (a.length) a[0] = fix(a[0]);
        return _pl.apply(this, a);
      };
      window.pushLog.__v43 = 1;
    }
  } catch (e) { }
  try {
    if (window.modal && !window.modal.__v43) {
      var _md = window.modal;
      window.modal = function (html) {
        var a = Array.prototype.slice.call(arguments);
        if (a.length) a[0] = fix(a[0]);
        return _md.apply(this, a);
      };
      window.modal.__v43 = 1;
    }
  } catch (e) { }
  /* 화면을 다시 그릴 때도 한 번 훑는다 (지켜보기가 놓친 자리 보정) */
  try {
    if (window.render && !window.render.__v43josa) {
      var _r = window.render;
      window.render = function () {
        var r = _r.apply(this, arguments);
        try { fixDom(); } catch (e) { }
        return r;
      };
      window.render.__v43josa = 1;
    }
  } catch (e) { }

  /* ── 검사용: 화면에 남은 괄호 조사 세기 ─────────────────── */
  V43.josaFacts = function () {
    var left = 0, samples = [];
    try {
      var t = document.body ? document.body.innerText : '';
      var re = /[가-힣A-Za-z0-9](?:이|가|을|를|은|는|과|와|으로|로)\((?:이|가|을|를|은|는|과|와|으로|로)\)/g;
      var m;
      while ((m = re.exec(t))) { left++; if (samples.length < 4) samples.push(m[0]); }
    } catch (e) { }
    return { left: left, samples: samples };
  };
  /* 검사용: 규칙이 맞는지 몇 가지를 바로 본다 */
  V43.josaProbe = function () {
    return {
      기사: fix('재의 기사가(이) 노려본다'),
      붕어: fix('붕어과(와) 줄다리기'),
      검: fix('영웅의 검을(를) 쥐었다'),
      늑대: fix('들늑대은(는) 달아났다'),
      숫자: fix('들늑대 1이(가) 나타났다'),
      인용: fix('『해골 병사』이(가) 쓰러졌다'),
      로: fix('숯으로(로) 벼렸다')
    };
  };
  window.V43 = V43;
})();
