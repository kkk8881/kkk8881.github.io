/* ── 인물의 목소리 (v30) ────────────────────────────────
   같은 기기의 음성이라도 인물마다 결이 다르게 들리도록, 종족·성별·나이·
   체격에 맞춰 음높이와 말 속도를 뚜렷이 나눈다. 기기에 남성·여성 한국어
   음성이 따로 있으면 그 성별의 목소리를 먼저 고르고, 하나뿐인 기기에서도
   음높이를 크게 달리해 오크는 낮고 거칠게, 고블린은 높고 째지게 읽는다.
   대사가 시작될 때 그 인물의 짧은 기척(으르렁·낄낄·헛기침·달그락·출렁)을
   소리 장치로 그 자리에서 만들어 함께 들려준다. */
(function () {
  'use strict';
  var V30 = window.V30 = window.V30 || {};
  V30.VER = 30;
  /* v68: 이 옛 목소리 체계는 vox33.js 가 뒤에 실려 window.ttsSay/ttsLines 를
     넘겨받는다. 여기서는 표식만 남긴다 (rpg-check68 이 확인한다). */
  V30.ownsTTS = 0;

  var V = (typeof window !== 'undefined' && window.speechSynthesis) ? window.speechSynthesis : null;
  var voice = null, voiceSex = '', lastKey = '', lastAt = 0, lastText = '';
  var seq = 0;

  function on() {
    try { return !!(window.G && G.settings && G.settings.sound); } catch (e) { return false; }
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /* ── 기기에 있는 한국어 음성 ── */
  var KOV = [];
  function loadVoices() {
    if (!V || !V.getVoices) return;
    var vs = [];
    try { vs = V.getVoices() || []; } catch (e) { return; }
    KOV = vs.filter(function (x) { return /^ko/i.test(x.lang || '') || /korean|한국/i.test(x.name || ''); });
    voice = null; voiceSex = '';
  }
  var F_MARK = /(여성|여자|female|woman|girl|yuna|sora|heami|sunhi|jihye|nari|arin|yesol|jiwoo|eun|hyun|mi|ji)/i;
  var M_MARK = /(남성|남자|male|man|boy|injun|gwangsu|cheol|minho|junho|seong|ho|su|woo)/i;
  function pickVoice(sex) {
    if (!V) return null;
    if (!KOV.length) loadVoices();
    if (!KOV.length) return null;
    if (voice && voiceSex === sex) return voice;
    var cands = [];
    if (sex === 'f') cands = KOV.filter(function (x) { return F_MARK.test(x.name || ''); });
    else if (sex === 'm') cands = KOV.filter(function (x) { return M_MARK.test(x.name || '') && !F_MARK.test(x.name || ''); });
    if (!cands.length) {
      var plain = KOV.filter(function (x) { return !F_MARK.test(x.name || '') && !M_MARK.test(x.name || ''); });
      cands = plain.length ? plain : KOV;
    }
    voice = cands[0]; voiceSex = sex;
    return voice;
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

  /* ── 이름으로 종족·성별을 가려낸다 ────────────────
     이야기에 나오는 이름, 직책, 지방의 종족을 함께 본다. */
  var NAME = {
    '카르곤': ['demon', 'm'], '늙은고블린': ['goblin', 'm', 'old'], '오거대장': ['ogre', 'm'],
    '카르그': ['orc', 'm'], '우르사': ['orc', 'f'], '테라': ['orc', 'f'], '사린': ['orc', 'f'],
    '네사': ['orc', 'f'], '그로크': ['orc', 'm'], '아라': ['orc', 'f'], '모르': ['orc', 'm'],
    '둑': ['orc', 'm'], '젠': ['orc', 'm'], '소년': ['orc', 'm', 'child'], '오크 소년': ['orc', 'm', 'child'],
    '무진': ['human', 'm', 'old'], '카일': ['human', 'm'], '담월': ['human', 'm'],
    '곤': ['human', 'm'], '회': ['human', 'm'], '세린': ['human', 'f'], '아린': ['human', 'f'],
    '유리': ['human', 'f'], '보리': ['human', 'm'], '그림': ['beast', 'm'],
    '카르곤의 불': ['demon', 'm']
  };
  var FEMALE_ROLE = /(어머니|아내|딸|소녀|무희|치유사|여사제|마녀|노파|할머니|누이|여동생|왕비|공주|여왕|아가씨|처녀|과부|시녀|무당|점술가|약초꾼|수녀|간호|요정|여관 주인|아낙)/;
  var OLD_ROLE = /(노인|노파|장로|원로|늙은|할아버지|할머니|대주술사|사서|학자)/;
  var CHILD_ROLE = /(아이|소년|소녀|아이들|꼬마)/;
  var SPECIES = [
    [/오크|orc/i, 'orc'], [/고블린|goblin/i, 'goblin'], [/오거|ogre/i, 'ogre'],
    [/거인|giant|troll/i, 'giant'], [/드워프|dwarf/i, 'dwarf'], [/엘프|elf/i, 'elf'],
    [/해골|skeleton|뼈/i, 'skeleton'], [/슬라임|slime/i, 'slime'], [/유령|ghost|망령/i, 'ghost'],
    [/늑대|곰|짐승|야수|beast|wolf|bear/i, 'beast'], [/마왕|악마|demon|마인/i, 'demon']
  ];
  function playerRace(place) {
    try {
      if (G && G.race === 'monster') {
        var art = String((G.monster && G.monster.art) || '');
        for (var i = 0; i < SPECIES.length; i++) if (SPECIES[i][0].test(art)) return SPECIES[i][1];
        return 'goblin';
      }
      if (G && G.race && /elf/.test(G.race)) return 'elf';
      if (G && G.race && /dwarf/.test(G.race)) return 'dwarf';
    } catch (e) { }
    return 'human';
  }
  function placeRace(place) {
    var p = String(place || (window.G && G.place) || '');
    try {
      if (/elfhame|elf|숲엘프/.test(p)) return 'elf';
      if (/dwarfhome|dwarf|드워프/.test(p)) return 'dwarf';
      if (/orc|오크/.test(p)) return 'orc';
    } catch (e) { }
    return '';
  }
  function profile(who, text, place) {
    var name = String(who || '').trim();
    var out = { kind: 'human', sex: 'm', age: '', vox: 'voxMan', who: name };
    if (name === '나') {
      out.kind = playerRace(place);
      out.sex = (window.G && G.gender === 'f') ? 'f' : (window.G && G.gender === 'n' ? 'n' : 'm');
      if (name === '나' && window.G && G.race === 'monster' && G.monster && G.monster.look && G.monster.look.gender === '암컷') out.sex = 'f';
    } else if (NAME[name]) {
      out.kind = NAME[name][0]; out.sex = NAME[name][1]; out.age = NAME[name][2] || '';
    } else {
      var hit = false;
      for (var i = 0; i < SPECIES.length; i++) {
        if (SPECIES[i][0].test(name)) { out.kind = SPECIES[i][1]; hit = true; break; }
      }
      if (!hit) {
        var pr = placeRace(place);
        if (pr && !/나/.test(name)) out.kind = pr;
      }
      if (FEMALE_ROLE.test(name)) out.sex = 'f';
      if (OLD_ROLE.test(name)) out.age = 'old';
      if (CHILD_ROLE.test(name)) out.age = 'child';
      if (out.sex !== 'f' && /(남성|남자|아들|아버지|왕|영주|공작|기사|병사|경비|사제|수도승)/.test(name)) out.sex = 'm';
    }
    if (out.kind === 'beast') out.sex = 'm';
    if (out.kind === 'skeleton' || out.kind === 'slime' || out.kind === 'ghost') out.sex = 'n';
    if (out.age === 'child') out.sex = out.sex === 'f' ? 'f' : 'm';
    out.vox = ({ orc: 'voxOrc', goblin: 'voxGoblin', ogre: 'voxOgre', giant: 'voxOgre', dwarf: 'voxDwarf', elf: 'voxElf', skeleton: 'voxBone', slime: 'voxSlime', ghost: 'voxGhost', beast: 'voxBeast', demon: 'voxDemon', human: out.sex === 'f' ? 'voxWoman' : 'voxMan' })[out.kind] || 'voxMan';
    return out;
  }
  /* 종족·성별·나이별 음높이와 속도 */
  function tone(p) {
    var k = p.kind, sex = p.sex, age = p.age;
    if (age === 'child') {
      if (k === 'orc') return { pitch: sex === 'f' ? .78 : .68, rate: .92 };
      if (k === 'ogre' || k === 'giant') return { pitch: .5, rate: .8 };
      if (k === 'goblin') return { pitch: 1.5, rate: 1.16 };
      if (k === 'dwarf') return { pitch: .85, rate: 1.0 };
      return { pitch: sex === 'f' ? 1.36 : 1.28, rate: 1.06 };
    }
    if (age === 'old') {
      if (k === 'human') return { pitch: sex === 'f' ? .92 : .8, rate: .88 };
      if (k === 'orc') return { pitch: sex === 'f' ? .48 : .32, rate: .76 };
      if (k === 'goblin') return { pitch: 1.12, rate: .94 };
      if (k === 'dwarf') return { pitch: .5, rate: .8 };
      if (k === 'elf') return { pitch: sex === 'f' ? 1.08 : .88, rate: .92 };
    }
    switch (k) {
      case 'orc': return { pitch: sex === 'f' ? .58 : .38, rate: sex === 'f' ? .86 : .82 };
      case 'ogre': case 'giant': return { pitch: .3, rate: .7 };
      case 'goblin': return { pitch: sex === 'f' ? 1.45 : 1.6, rate: 1.22 };
      case 'dwarf': return { pitch: sex === 'f' ? .78 : .55, rate: sex === 'f' ? .9 : .86 };
      case 'elf': return { pitch: sex === 'f' ? 1.2 : .96, rate: 1.0 };
      case 'skeleton': return { pitch: .72, rate: .88 };
      case 'slime': return { pitch: 1.28, rate: .84 };
      case 'ghost': return { pitch: .85, rate: .82 };
      case 'beast': return { pitch: .38, rate: .78 };
      case 'demon': return { pitch: .48, rate: .8 };
      default: return { pitch: sex === 'f' ? 1.12 : (sex === 'n' ? 1 : .92), rate: .98 };
    }
  }

  /* 한 마디를 그 인물의 목소리로 읽는다 */
  function utter(text, p, sess) {
    var s = clean(text);
    if (!s) return null;
    var u = new SpeechSynthesisUtterance(s);
    u.lang = 'ko-KR';
    var t = tone(p);
    u.pitch = clamp(t.pitch, 0.1, 2);
    u.rate = clamp(t.rate, 0.3, 2);
    u.volume = 1;
    var vv = (p.sex === 'f' || p.sex === 'm') ? pickVoice(p.sex) : pickVoice('m');
    if (vv) u.voice = vv;
    u.onstart = function () {
      try { if (sess !== seq) return; if (window.sfx) sfx(p.vox, { gain: p.kind === 'goblin' ? .35 : .5 }); } catch (e) { }
    };
    try {
      window.__ttsLog = window.__ttsLog || [];
      window.__ttsLog.push({ who: p.who || '', kind: p.kind, sex: p.sex, pitch: u.pitch, rate: u.rate, voice: u.voice ? u.voice.name : '', text: s.slice(0, 24) });
      if (window.__ttsLog.length > 60) window.__ttsLog.shift();
    } catch (e) { }
    try { V.speak(u); } catch (e) { }
    return u;
  }

  function stop() { try { if (V && (V.speaking || V.pending)) V.cancel(); } catch (e) { } }

  /* 여러 줄: 인물마다 목소리를 바꿔 차례로 읽는다 */
  window.ttsLines = function (items, opt) {
    if (!V) return false;
    if (!(opt && opt.force) && !on()) return false;
    var list = (items || []).filter(function (x) { return x && clean(x.text); });
    if (!list.length) return false;
    var now = Date.now();
    var key = String((opt && opt.key) || '') || list.map(function (x) { return x.who + ':' + x.text; }).join('|');
    if (key === lastKey && now - lastAt < 6000) return false;
    lastKey = key; lastAt = now;
    lastText = list.map(function (x) { return x.text; }).join(' ');
    stop();
    seq++;
    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      var p = profile(it.who, it.text, it.place || (window.G && G.place));
      utter(it.text, p, seq);
    }
    return true;
  };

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
    stop();
    seq++;
    var p = profile(opt && opt.who, s, opt && opt.place);
    if (opt && opt.kind) { p.kind = opt.kind; p.vox = ({ orc: 'voxOrc', goblin: 'voxGoblin', dwarf: 'voxDwarf', elf: 'voxElf', skeleton: 'voxBone', slime: 'voxSlime', beast: 'voxBeast', ogre: 'voxOgre' })[opt.kind] || p.vox; }
    if (opt && opt.sex) p.sex = opt.sex;
    return !!utter(s, p, seq);
  };
  window.ttsStop = stop;
  window.ttsVoice = function () { var v = pickVoice('f') || pickVoice('m'); return v ? (v.name + ' · ' + v.lang) : ''; };
  window.ttsReady = function () { return !!V; };
  window.ttsProfile = function (who, place) { return profile(who, '', place); };
  window.ttsTone = function (who, place) {
    var pp = profile(who, '', place); var t = tone(pp);
    var vv = (pp.sex === 'f' || pp.sex === 'm') ? pickVoice(pp.sex) : pickVoice('m');
    return { who: who, kind: pp.kind, sex: pp.sex, age: pp.age, vox: pp.vox, pitch: t.pitch, rate: t.rate, voice: vv ? vv.name : '' };
  };

  /* 첫 손길에 음성 장치를 깨운다 (휴대폰 브라우저는 손길 뒤에야 읽어 준다) */
  function unlock() {
    try {
      if (!V) return;
      loadVoices();
      var u = new SpeechSynthesisUtterance(' ');
      u.lang = 'ko-KR'; u.volume = 0;
      V.speak(u);
      V.cancel();
    } catch (e) { }
  }
  document.addEventListener('pointerdown', unlock, { once: true });
  document.addEventListener('keydown', unlock, { once: true });
  if (V && V.addEventListener) {
    try { V.addEventListener('voiceschanged', function () { loadVoices(); }); } catch (e) { }
  }
  loadVoices();

  /* ── 이야기 화면: 새로 드러난 대사를 인물마다 다른 목소리로 ── */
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
          out.push({ who: l.who || '', text: String(l.text).trim() });
        }
        spokenUpTo = to + 1;
        if (out.length) window.ttsLines(out, { key: 'story|' + n.id + '|' + from + '-' + to });
      } catch (e) { }
    };
  }

  /* ── 대화창: 말한 사람의 목소리로 따옴표 안의 말을 읽는다 ── */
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
        if (!q) return r;
        /* 따옴표 앞의 이름을 찾는다: "세린: “…”" 또는 "세린이 말했다" */
        var before = t.slice(0, q.index);
        var nm = /([가-힣]{1,6})\s*[:：]\s*$/.exec(before);
        var who = nm ? nm[1] : '';
        if (!who) {
          var nm2 = /([가-힣]{2,5})(?:이|가|은|는)?\s*(?:말했|물었|외쳤|중얼|대답|소리쳤)/.exec(before);
          if (nm2) who = nm2[1];
        }
        if (!who && window.SPEAKERS) {
          /* 화면 제목에 인물 이름이 있으면 그 이름으로 */
          var h = sheet.querySelector('h3');
          var ht = h ? String(h.textContent || '') : '';
          for (var k in SPEAKERS) {
            if (k.length > 1 && ht.indexOf(k) >= 0) { who = k; break; }
          }
        }
        window.ttsSay(q[1], { key: 'modal|' + q[1], who: who });
      } catch (e) { }
      return r;
    };
  }

  /* ── 소리를 끄면 읽던 말도 멈춘다 ───────────────── */
  function wrapToggle(fn) {
    if (!fn) return fn;
    return function () {
      var r = fn.apply(this, arguments);
      try { if (!on()) stop(); } catch (e) { }
      return r;
    };
  }
  if (window.sfxToggle) window.sfxToggle = wrapToggle(window.sfxToggle);
  if (window.ACT && ACT.sfxToggle) ACT.sfxToggle = wrapToggle(ACT.sfxToggle);

  /* 설정 화면: 인물별 목소리 안내와 종족 견본 (v33부터는 vox33이 맡는다) */
  var _set = window.VIEWS && VIEWS.settings;
  if (_set) {
    VIEWS.settings = function (sc) {
      _set(sc);
      try {
        if (window.V33 && V33.panelHtml) return;
        var pad = document.createElement('div');
        pad.className = 'pad';
        pad.innerHTML =
          '<button class="btn ghost wide" onclick="ttsSay(\'안녕하세요. 인물의 대사를 한국어 목소리로 읽어 드립니다.\',{force:1})">음성 읽기 시험</button>' +
          '<button class="btn ghost wide mt4" onclick="ttsSay(\'인간의 말은 이렇게 들린다.\',{force:1,who:\'나\'})">목소리 견본 · 사람</button>' +
          '<button class="btn ghost wide mt4" onclick="ttsSay(\'오크는 낮고 거칠게 말한다. 겨울 양식을 내라.\',{force:1,who:\'카르그\'})">목소리 견본 · 오크</button>' +
          '<button class="btn ghost wide mt4" onclick="ttsSay(\'낄낄낄, 반짝이는 것만 남겨 두고 가라!\',{force:1,who:\'고블린\'})">목소리 견본 · 고블린</button>' +
          '<button class="btn ghost wide mt4" onclick="ttsSay(\'쇠는 정직하다. 두드린 만큼 남는다.\',{force:1,who:\'드워프\'})">목소리 견본 · 드워프</button>' +
          '<div class="small mt4">소리가 켜져 있으면 대사마다 그 인물의 종족·성별·나이에 맞춰 음높이와 속도가 달라지고, 말이 시작될 때 짧은 기척이 함께 난다. 소리를 끄면 읽던 말도 멈춘다.</div>';
        sc.appendChild(pad);
      } catch (e) { }
    };
  }
})();
