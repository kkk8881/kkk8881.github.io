/* ── v68: 음성 진단·선택 · 마을 걷기 · 커스터마이징 실제 반영 · 뒤로가기 보호 ──
   ?v=67 동작(이실장 재검수 보완 · 저장 보호 · 방패·막대 다듬기)은 그대로 두고,

   ① 음성: 번들에서 vox33.js 가 마지막으로 window.ttsSay/ttsLines 를 쥐게 하고,
      '여' 한 글자 오탐을 낱말 단위로 좁힌다. 설정에 기기 음성 목록·선택된
      음성·음높이/속도를 보여 주고 남성용/여성용 음성을 직접 고르게 한다.
      인간 남·여, 오크 남·여, 드워프 견본을 그 자리에서 들어 본다.
   ② 마을 걷기: 두 다리에 .twla/.twlb 위상을 실제로 걸어 엇갈려 걷게 하고,
      방향 전환과 주인공 표시(금빛 표·발밑 고리)를 넣는다. 실제 마을 화면
      (입체 캔버스)에도 주인공 표시와 걸음 방향 화살을 얹는다.
   ③ 커스터마이징: 고른 피부색·머리색·옷·키/몸집·망토·투구·무기를 캔버스
      합성으로 미리보기와 본편(들판·전투·캐릭터 창)에 실제로 반영한다.
      직업 이름이 '검객'으로 굳어 보이던 자리를 고른 직업 이름으로 바로잡는다.
   ④ 들판 전투가 끝나면 싸우기 전 서 있던 자리로 정확히 돌아오고, 안드로이드
      뒤로가기는 열린 창을 먼저 닫거나 이탈 확인을 띄운다.

   검사용: V68.facts(), V68.voiceFacts(), V68.walkFacts(), V68.figFacts(),
           V68.backFacts(), V68.lineText(), V68.jobTitle() */
(function () {
  'use strict';
  var V = window.V68 = window.V68 || {};
  var D = window.V68D || {};
  V.VER = 68;
  var CNT = {
    voicePick: 0, voiceSample: 0, figBuild: 0, figHit: 0, walkMark: 0,
    backPop: 0, backModal: 0, backPanel: 0, backAsk: 0, backStay: 0, backExit: 0,
    battleMark: 0, battleReturn: 0, epithet: 0, jobFix: 0
  };
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function scr() { return document.getElementById('screen'); }
  function hasClass(el, c) { return !!(el && el.classList && el.classList.contains(c)); }

  /* ══ 1. 음성 체계 — vox33 이 마지막에 쥐고 있는지 보장 ═════════════ */
  V.ttsSay = window.ttsSay;
  V.ttsLines = window.ttsLines;
  V.voiceOwner = function () {
    if (window.V33 && V33.ownsTTS === 1 && window.ttsSay === V.ttsSay && window.ttsLines === V.ttsLines) return 'vox33';
    if (window.V33 && V33.ownsTTS === 1) return 'vox33-lost';
    return (window.V30 && V30.ownsTTS === 0) ? 'voice30' : 'other';
  };
  V.assertVoice = function () {
    try {
      if (window.V33 && V33.ownsTTS === 1) {
        if (V.ttsSay) window.ttsSay = V.ttsSay;
        if (V.ttsLines) window.ttsLines = V.ttsLines;
      }
    } catch (e) { }
    return V.voiceOwner();
  };
  V.assertVoice();

  V.voiceFacts = function () {
    var list = [];
    try { list = window.V33 && V33.voiceList ? V33.voiceList() : []; } catch (e) { }
    var picks = (window.V33 && V33.picks) ? V33.picks() : { m: '', f: '' };
    var prof = {};
    try {
      ['human-m', 'human-f', 'orc-m', 'orc-f', 'dwarf-m'].forEach(function (id) {
        var p = window.V33 && V33.p ? V33.p[id] : null;
        if (p) prof[id] = { name: p.name, pitch: p.pitch, rate: p.rate };
      });
    } catch (e) { }
    return {
      owner: V.voiceOwner(), voices: list, picks: picks,
      nowM: ((window.V33 && V33.voiceOf) ? V33.voiceOf('m') : '') || picks.m,
      nowF: ((window.V33 && V33.voiceOf) ? V33.voiceOf('f') : '') || picks.f,
      profiles: prof, cnt: { pick: CNT.voicePick, sample: CNT.voiceSample }
    };
  };
  V.setVoice = function (sex, name) {
    if (!window.V33 || !V33.pickVoice) return null;
    V33.pickVoice(sex, name);
    CNT.voicePick++;
    try { render(); } catch (e) { }
    return V.voiceFacts();
  };
  V.sample = function (id) {
    var line = '';
    try { line = window.V33 && V33.sample ? V33.sample(id) : ''; } catch (e) { }
    var ok = false;
    try { ok = !!(window.V33 && V33.tryVoice && V33.tryVoice(id)); } catch (e) { }
    CNT.voiceSample++;
    var p = (window.V33 && V33.p && V33.p[id]) || {};
    var box = document.getElementById('v68voiceSay');
    if (box) {
      box.textContent = (p.name || id) + ' · 음높이 ' + (p.pitch != null ? p.pitch : '?') + ' · 속도 ' + (p.rate != null ? p.rate : '?') +
        ' · ' + ((window.G && G.settings && G.settings.sound) ? (ok ? '지금 읽는다' : '방금 같은 줄을 읽었다') : '소리를 켜야 들린다');
    }
    return { id: id, line: line, ok: ok, pitch: p.pitch, rate: p.rate };
  };
  function voiceOptions(sex) {
    var f = V.voiceFacts(), cur = sex === 'f' ? f.picks.f : f.picks.m;
    var h = '<option value="">정하지 않음 · 이름으로 고른다</option>';
    f.voices.forEach(function (v) {
      h += '<option value="' + esc(v.name) + '"' + (v.name === cur ? ' selected' : '') + '>' + esc(v.name) + ' · ' + esc(v.lang) + '</option>';
    });
    return h;
  }
  V.voicePanelHtml = function () {
    var f = V.voiceFacts();
    var owner = f.owner === 'vox33' ? '정교한 목소리 체계 (종족·성별·기척)' : (f.owner === 'voice30' ? '옛 목소리 체계' : '알 수 없음');
    var h = '<div class="card"><h3>음성 진단 · 선택</h3>' +
      '<div class="small">지금 읽는 체계 · <b>' + esc(owner) + '</b></div>' +
      '<div class="small">기기의 한국어 음성 <b>' + f.voices.length + '</b>개' +
      (f.voices.length ? '' : ' · 잠시 뒤 「다시 찾기」를 눌러 보자') + '</div>' +
      '<div class="small">남성용으로 쓰는 음성 · <b>' + esc(f.nowM || (f.voices.length ? '기기 기본' : '없음')) + '</b></div>' +
      '<div class="small">여성용으로 쓰는 음성 · <b>' + esc(f.nowF || (f.voices.length ? '기기 기본' : '없음')) + '</b></div>';
    if (f.voices.length) {
      h += '<div class="sechead mt8"><span>남성용 음성</span></div><select class="v68sel" onchange="V68.setVoice(\'m\',this.value)">' + voiceOptions('m') + '</select>' +
        '<div class="sechead mt6"><span>여성용 음성</span></div><select class="v68sel" onchange="V68.setVoice(\'f\',this.value)">' + voiceOptions('f') + '</select>';
    } else {
      h += '<div class="small mt6">이 브라우저에서는 기기 음성 목록이 비어 있다. 실제 휴대폰에서는 삼성·구글의 한국어 음성이 여기에 뜬다.</div>';
    }
    h += '<div class="grid2 mt8"><button class="btn ghost sm" onclick="V68.rescanVoices()">다시 찾기</button>' +
      '<button class="btn ghost sm" onclick="V68.sample(\'human-m\')">기본 음성 듣기</button></div>';
    h += '<div class="sechead mt8"><span>견본</span></div><div class="grid2">';
    (D.SAMPLES || []).forEach(function (s) {
      h += '<button class="btn ghost sm" onclick="V68.sample(\'' + s[0] + '\')">' + esc(s[1]) + '</button>';
    });
    h += '</div><div id="v68voiceSay" class="small mt6">견본을 누르면 그 목소리로 한 줄 읽어 준다.</div>';
    h += '<div class="sechead mt8"><span>지금 수치</span></div><div class="small">';
    ['human-m', 'human-f', 'orc-m', 'orc-f', 'dwarf-m'].forEach(function (id) {
      var p = f.profiles[id]; if (!p) return;
      h += esc(p.name) + ' — 음높이 ' + p.pitch + ' · 속도 ' + p.rate + '<br>';
    });
    h += '</div><div class="small mt6">음높이가 잘 안 먹는 기기에서는 속도·토막 사이 쉼·기척으로 갈린다. 남성/여성 음성을 직접 골라 두면 이름 짐작보다 먼저 쓴다.</div></div>';
    return h;
  };
  V.rescanVoices = function () {
    try { if (window.speechSynthesis) { speechSynthesis.getVoices(); } } catch (e) { }
    try { render(); } catch (e) { }
  };
  if (window.VIEWS && VIEWS.settings && !VIEWS.settings.__v68) {
    var _set = VIEWS.settings;
    VIEWS.settings = function (sc) {
      _set.apply(this, arguments);
      try {
        var pad = document.createElement('div');
        pad.className = 'pad v68voicepad';
        pad.innerHTML = V.voicePanelHtml();
        /* 설정을 열면 바로 보이도록 위쪽 카드 곁에 둔다 */
        var cards = sc.querySelectorAll('.card');
        var host = cards.length ? cards[0].parentNode : sc;
        if (cards.length) host.insertBefore(pad, cards[0].nextSibling);
        else sc.appendChild(pad);
      } catch (e) { }
    };
    VIEWS.settings.__v68 = 1;
  }

  /* ══ 2. 마을 걷기 — 두 다리 위상 · 방향 · 주인공 표시 ═════════════ */
  V.walkFacts = function () {
    var holder = null, out = { legs: 0, legsA: 0, legsB: 0, arms: 0, dirs: 0, dir: '', mark: 0, anim: '', delayA: '', delayB: '' };
    try {
      holder = document.createElement('div');
      holder.className = 'v68walkprobe';
      holder.style.cssText = 'position:fixed;left:-9999px;top:0;width:120px;height:120px;opacity:0;pointer-events:none';
      var fig = (window.tmWalkFigureSVG || window.tmWalkFigure) ? (window.tmWalkFigureSVG || window.tmWalkFigure)(60, 100) : '';
      holder.innerHTML = '<svg width="120" height="120">' + fig + '</svg>';
      document.body.appendChild(holder);
      var root = holder.querySelector('#tmMeG') || holder.querySelector('.twsprite');
      if (root) root.classList.add('walking');
      out.legs = holder.querySelectorAll('.twleg').length;
      out.legsA = holder.querySelectorAll('.twleg.twla').length;
      out.legsB = holder.querySelectorAll('.twleg.twlb').length;
      out.arms = holder.querySelectorAll('.twarm').length;
      out.dirs = holder.querySelectorAll('.twdir').length;
      out.dir = root ? (root.getAttribute('data-dir') || '') : '';
      out.mark = holder.querySelectorAll('.tmme-mark').length;
      var la = holder.querySelector('.twleg.twla');
      if (la) {
        var cs = getComputedStyle(la);
        out.anim = cs.animationName || '';
        out.delayA = cs.animationDelay || '';
      }
      var lb = holder.querySelector('.twleg.twlb');
      if (lb) {
        var cb = getComputedStyle(lb);
        out.delayB = cb.animationDelay || '';
        if (!out.anim) out.anim = cb.animationName || '';
      }
    } catch (e) { }
    try { if (holder && holder.parentNode) holder.parentNode.removeChild(holder); } catch (e) { }
    return out;
  };
  /* 실제 마을·들판(입체 캔버스) 위의 주인공 표시 + 걸음 방향 화살 */
  var MARK = null, markTimer = 0;
  function sceneNow() {
    try { return (window.ISO && ISO.scene) ? ISO.scene() : null; } catch (e) { return null; }
  }
  function markRemove() {
    try { if (MARK && MARK.parentNode) MARK.parentNode.removeChild(MARK); } catch (e) { }
    MARK = null;
  }
  function markPaint() {
    var sc = sceneNow();
    var stage = document.getElementById('isoStage');
    if (!sc || !sc.party || !stage) { markRemove(); return; }
    if (!MARK || MARK.parentNode !== stage) {
      if (MARK && MARK.parentNode) { try { MARK.parentNode.removeChild(MARK); } catch (e) { } }
      MARK = document.createElement('div');
      MARK.id = 'v68meMark';
      MARK.className = 'v68memark';
      MARK.innerHTML = '<i class="v68ring"></i><b class="v68arrow">▲</b>';
      stage.appendChild(MARK);
      CNT.walkMark++;
    }
    var cv = stage.querySelector('canvas');
    var ox = 0, oy = 0;
    if (cv) {
      try {
        var cr = cv.getBoundingClientRect(), sr = stage.getBoundingClientRect();
        ox = cr.left - sr.left; oy = cr.top - sr.top;
      } catch (e) { }
    }
    var pos = null;
    try { pos = ISO.toScreen(sc.party.x, sc.party.y); } catch (e) { }
    if (!pos) { markRemove(); return; }
    var sca = 24;
    try { sca = ISO.scale(); } catch (e) { }
    var h = Math.max(34, sca * 2.45);
    MARK.style.left = (ox + pos.x) + 'px';
    MARK.style.top = (oy + pos.y) + 'px';
    MARK.style.setProperty('--mh', Math.round(h + 10) + 'px');
    var hx = sc.party.hx || 0, hy = sc.party.hy || 0;
    var p2 = null;
    try { p2 = ISO.toScreen(sc.party.x + hx * 1.2, sc.party.y + hy * 1.2); } catch (e) { }
    var ang = 0;
    if (p2 && (hx || hy)) {
      ang = Math.atan2(p2.y - pos.y, p2.x - pos.x) * 180 / Math.PI + 90;
    } else if (sc.party.moving && sc.party.dir) {
      /* 한 칸씩 걸을 때는 hx/hy 가 비어 있다 — 바라보는 쪽으로 */
      ang = sc.party.dir > 0 ? 90 : -90;
    }
    var arrow = MARK.querySelector('.v68arrow');
    if (arrow) arrow.style.transform = 'translateX(-50%) rotate(' + ang.toFixed(0) + 'deg)';
    MARK.classList.toggle('walking', !!sc.party.moving);
    var showIn = { region: 1, hunt: 1, village: 1, mine: 1, townfield: 1, journey: 1 };
    MARK.style.display = (window.UI && showIn[UI.view]) ? '' : 'none';
  }
  markTimer = setInterval(function () { try { markPaint(); } catch (e) { } }, 120);
  try { if (window.render) { var _r68 = render; render = function () { _r68(); try { markPaint(); } catch (e) { } }; } } catch (e) { }

  /* ══ 3. 꾸미기 — 고른 값이 그림에 실제로 반영된다 ═════════════════ */
  var CLASS_OF = D.CLOTH_CLASS || { '평민복': 'cloth', '가죽': 'leather', '사슬': 'chain', '판금': 'plate', '비단': 'robe' };
  var HSC = D.HEIGHT_SCALE || { '작은': .94, '보통': 1, '큰': 1.06 };
  var BSC = D.BUILD_SCALE || { '마른': .93, '보통': 1, '넓은': 1.09 };
  var HUMANISH = { human: 1, halfelf: 1, halfblood: 1, halfling: 1, gnome: 1 };
  var IMGC = {}, FIGC = {}, FIGN = 0;
  function lookNow() { return (window.lookGet ? lookGet() : (window.G && G.look)) || null; }
  function armorSrcOf(L) {
    var cls = CLASS_OF[L.cloth] || 'cloth';
    try {
      /* 직업이 처음 걸쳐 준 옷(G.jobArmor)은 꾸미기의 옷 선택과 같은 뜻이므로
         꾸미기 값을 먼저 본다. 나중에 다른 갑옷을 갖다 입었을 때만 장비가 이긴다. */
      var eq = (window.G && G.equip && G.equip.armor) || '';
      var job = (window.G && G.jobArmor) || '';
      if (eq && eq !== 'a0' && eq !== job && window.armorClassOf) {
        var c2 = armorClassOf();
        if (c2 && c2 !== 'cloth') cls = c2;
      }
    } catch (e) { }
    return 'img/btl/hero-' + cls + ((window.G && G.gender === 'f') ? '-f' : '') + '.png';
  }
  function humanLike() {
    try { return !!(window.G && !G.monster && HUMANISH[G.race || 'human']); } catch (e) { return false; }
  }
  function evoArt() {
    try {
      if (!window.G || !G.evo || !window.evoNode) return null;
      var n = evoNode();
      return (n && n.art) ? n.art : null;
    } catch (e) { return null; }
  }
  function preload(src) {
    if (!src || IMGC[src]) return;
    IMGC[src] = 'loading';
    var im = new Image();
    function ready() { IMGC[src] = im; try { if (window.render) render(); } catch (e) { } }
    im.onload = function () {
      /* v68: onload 만 믿으면 아직 다 풀리지 않은 그림을 캔버스에 그려
         구멍이 송송 뚫린 합성 그림이 된다. decode() 로 다 풀린 뒤에 쓴다. */
      try {
        if (im.decode) { im.decode().then(ready).catch(ready); return; }
      } catch (e) { }
      ready();
    };
    im.onerror = function () { IMGC[src] = 'bad'; };
    im.src = src;
  }
  function hexA(hex, a) {
    var h = String(hex || '#808080').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var r = parseInt(h.substr(0, 2), 16), g2 = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16);
    return 'rgba(' + (r || 0) + ',' + (g2 || 0) + ',' + (b || 0) + ',' + a + ')';
  }
  function gradV(g, y0, y1, h, col, a) {
    var gr = g.createLinearGradient(0, h * y0, 0, h * y1);
    gr.addColorStop(0, hexA(col, 0));
    gr.addColorStop(.30, hexA(col, a)); gr.addColorStop(.70, hexA(col, a));
    gr.addColorStop(1, hexA(col, 0));
    return gr;
  }
  function paintFigure(im, L, back) {
    var W = im.naturalWidth || im.width, H = im.naturalHeight || im.height;
    if (!W || !H) return null;
    var cw = Math.max(24, Math.round(W * (BSC[L.build] || 1)));
    var chh = Math.max(48, Math.round(H * (HSC[L.height] || 1)));
    var cv = document.createElement('canvas'); cv.width = cw; cv.height = chh;
    var g = cv.getContext('2d');
    /* ── 몸: 구멍을 메우고 알파를 채운다 ──
       붓그림에는 사슬 사이로 뚫린 투명 구멍과 반투명 몸통(알파 104)이 있어
       그대로 두면 뒤에 깐 망토가 몸 위로 비쳐 얼룩이 된다. */
    var body = document.createElement('canvas'); body.width = cw; body.height = chh;
    var t = body.getContext('2d');
    try { t.imageSmoothingEnabled = true; t.imageSmoothingQuality = 'high'; } catch (e) { }
    t.drawImage(im, 0, 0, cw, chh);
    t.drawImage(im, 0, 0, cw, chh);
    t.drawImage(im, 0, 0, cw, chh);
    try {
      var idat = t.getImageData(0, 0, cw, chh), dd = idat.data;
      for (var pi3 = 3; pi3 < dd.length; pi3 += 4) {
        var aa = dd[pi3];
        if (aa > 36) dd[pi3] = 255;
      }
      t.putImageData(idat, 0, 0);
    } catch (e) { }
    /* ── 망토·두건: 몸 실루엣을 도려내 뒤에 깐다 (몸 위로 비치지 않게) ── */
    if ((L.cape && L.cape !== '없음') || L.helm === '뚜껑') {
      var cap = document.createElement('canvas'); cap.width = cw; cap.height = chh;
      var c2 = cap.getContext('2d');
      /* 몸이 있는 자리는 망토를 지운다 */
      try { c2.globalAlpha = 1; c2.globalCompositeOperation = 'destination-out'; c2.drawImage(body, 0, 0); } catch (e) { }
      g.drawImage(cap, 0, 0);
    }
    g.drawImage(body, 0, 0);
    /* 옷·피부·머리 색조 (그림 알파 안에서만 물든다) */
    t.globalCompositeOperation = 'source-atop';
    t.fillStyle = gradV(t, .13, .57, chh, L.clothColor || '#3f5070', .22);
    t.fillRect(0, 0, cw, chh);
    t.fillStyle = gradV(t, .50, .97, chh, L.clothColor || '#3f5070', .14);
    t.fillRect(0, 0, cw, chh);
    if (L.skin) {
      var sx = cw * .5, sy = chh * .068, sr = Math.max(8, cw * .145);
      var rg = t.createRadialGradient(sx, sy, sr * .10, sx, sy, sr);
      rg.addColorStop(0, L.skin); rg.addColorStop(.62, L.skin); rg.addColorStop(1, 'rgba(0,0,0,0)');
      t.globalAlpha = .42; t.fillStyle = rg;
      t.fillRect(0, 0, cw, chh * .20);
    }
    if (L.hair || L.helm === '뚜껑') {
      var hcol = (L.helm === '뚜껑') ? '#4a3f58' : L.hair;
      var hy = chh * .030, hr = Math.max(7, cw * .135);
      var hg = t.createRadialGradient(cw * .5, hy, hr * .08, cw * .5, hy, hr);
      hg.addColorStop(0, hcol); hg.addColorStop(.66, hcol); hg.addColorStop(1, 'rgba(0,0,0,0)');
      t.globalAlpha = (L.helm === '뚜껑') ? .74 : .62; t.fillStyle = hg;
      t.fillRect(0, 0, cw, chh * .13);
    }
    t.globalAlpha = 1; t.globalCompositeOperation = 'source-over';
    g.drawImage(body, 0, 0);
    /* 망토: 어깨에 걸친 좁은 깃과 양옆으로 늘어진 자락.
       몸 위를 크게 덮지 않아 갑옷 그림을 해치지 않는다. */
    if (L.cape && L.cape !== '없음') {
      var longCape = (L.cape === '긴');
      var ccol = L.capeColor || '#7a3a32';
      var bot = chh * (longCape ? .62 : .46);
      g.save();
      /* 양옆 자락 (몸 바깥으로) */
      var sg = g.createLinearGradient(0, chh * .18, 0, bot);
      sg.addColorStop(0, hexA(ccol, .95));
      sg.addColorStop(.65, hexA(ccol, .9));
      sg.addColorStop(1, hexA('#1a0f0a', .6));
      g.fillStyle = sg;
      g.beginPath();
      g.moveTo(cw * .245, chh * .185);
      g.bezierCurveTo(cw * .175, chh * .30, cw * .155, chh * .46, cw * .175, bot);
      g.quadraticCurveTo(cw * .205, bot + chh * .012, cw * .235, bot - chh * .02);
      g.bezierCurveTo(cw * .225, chh * .42, cw * .245, chh * .29, cw * .30, chh * .20);
      g.closePath(); g.fill();
      g.beginPath();
      g.moveTo(cw * .755, chh * .185);
      g.bezierCurveTo(cw * .825, chh * .30, cw * .845, chh * .46, cw * .825, bot);
      g.quadraticCurveTo(cw * .795, bot + chh * .012, cw * .765, bot - chh * .02);
      g.bezierCurveTo(cw * .775, chh * .42, cw * .755, chh * .29, cw * .70, chh * .20);
      g.closePath(); g.fill();
      /* 어깨 깃 (좁은 띠) */
      var cg2 = g.createLinearGradient(0, chh * .165, 0, chh * .225);
      cg2.addColorStop(0, hexA(ccol, .96)); cg2.addColorStop(1, hexA('#1a0f0a', .55));
      g.fillStyle = cg2;
      g.beginPath();
      g.moveTo(cw * .295, chh * .195);
      g.quadraticCurveTo(cw * .50, chh * .152, cw * .705, chh * .195);
      g.lineTo(cw * .715, chh * .232);
      g.quadraticCurveTo(cw * .50, chh * .190, cw * .285, chh * .232);
      g.closePath(); g.fill();
      g.globalAlpha = .45; g.strokeStyle = 'rgba(24,14,8,.65)'; g.lineWidth = Math.max(1, cw * .007);
      g.beginPath(); g.moveTo(cw * .30, chh * .198); g.quadraticCurveTo(cw * .50, chh * .158, cw * .70, chh * .198); g.stroke();
      /* 여밈 단추 */
      g.globalAlpha = .95; g.fillStyle = '#c9a227';
      g.beginPath(); g.arc(cw * .5, chh * .178, Math.max(1.2, cw * .014), 0, 6.2832); g.fill();
      g.restore();
    }
    /* 투구·모자 */
    if (L.helm && L.helm !== '없음') {
      g.save();
      g.lineJoin = 'round';
      if (L.helm === '투구') {
        g.fillStyle = 'rgba(96,104,114,.92)'; g.strokeStyle = 'rgba(24,28,34,.75)'; g.lineWidth = Math.max(1, cw * .010);
        g.beginPath(); g.ellipse(cw * .5, chh * .046, cw * .128, chh * .044, 0, Math.PI, 0); g.fill(); g.stroke();
        g.fillStyle = 'rgba(150,158,168,.85)'; g.fillRect(cw * .374, chh * .060, cw * .252, chh * .006);
        g.fillStyle = 'rgba(116,124,134,.95)'; g.fillRect(cw * .489, chh * .056, cw * .022, chh * .044);
        g.fillStyle = 'rgba(70,76,84,.55)'; g.fillRect(cw * .376, chh * .067, cw * .248, chh * .005);
      } else if (L.helm === '가죽모자') {
        g.fillStyle = 'rgba(72,55,38,.94)'; g.strokeStyle = 'rgba(18,12,6,.6)'; g.lineWidth = Math.max(1, cw * .008);
        g.beginPath(); g.ellipse(cw * .5, chh * .044, cw * .122, chh * .038, 0, Math.PI, 0); g.fill(); g.stroke();
        g.beginPath(); g.ellipse(cw * .5, chh * .048, cw * .150, chh * .013, 0, 0, Math.PI * 2); g.fill();
      } else {
        /* 두건: 머리 위에 얇은 테만 얹어 머리칼 빛을 덮는다 */
        g.fillStyle = 'rgba(58,48,72,.72)';
        g.beginPath(); g.ellipse(cw * .5, chh * .052, cw * .132, chh * .048, 0, Math.PI, 0); g.fill();
        g.strokeStyle = 'rgba(30,24,40,.5)'; g.lineWidth = Math.max(1, cw * .008);
        g.beginPath(); g.ellipse(cw * .5, chh * .058, cw * .132, chh * .040, 0, 0, Math.PI); g.stroke();
      }
      g.restore();
    }
    /* 방패 — 왼팔 (뒷모습에서는 팔 앞쪽이라 그리지 않는다) */
    if (!back && L.shield && L.shield !== '없음') {
      var steel = L.shield === '강철 방패';
      g.save();
      g.translate(cw * .185, chh * .50);
      g.fillStyle = steel ? 'rgba(150,162,176,.95)' : 'rgba(112,84,52,.95)';
      g.strokeStyle = steel ? 'rgba(58,66,76,.9)' : 'rgba(36,26,14,.9)';
      g.lineWidth = Math.max(1.4, cw * .014);
      g.beginPath();
      g.moveTo(0, -chh * .075); g.lineTo(cw * .072, -chh * .048);
      g.lineTo(cw * .064, chh * .038); g.lineTo(0, chh * .082); g.lineTo(-cw * .064, chh * .038);
      g.lineTo(-cw * .072, -chh * .048); g.closePath();
      g.fill(); g.stroke();
      g.fillStyle = steel ? 'rgba(220,228,236,.9)' : 'rgba(190,156,70,.9)';
      g.beginPath(); g.arc(0, 0, cw * .019, 0, 6.2832); g.fill();
      g.restore();
    }
    /* 무기 — 오른손 */
    if (!back && L.weapon && L.weapon !== '없음') {
      var hx = cw * .835, hy = chh * .555;
      g.save();
      g.lineCap = 'round';
      if (L.weapon === '활') {
        g.strokeStyle = '#6a4a2c'; g.lineWidth = Math.max(2, cw * .018);
        g.beginPath(); g.arc(hx - cw * .025, hy - chh * .05, chh * .115, -1.25, 1.15); g.stroke();
        g.strokeStyle = 'rgba(220,214,196,.55)'; g.lineWidth = Math.max(1, cw * .006);
        g.beginPath(); g.moveTo(hx + cw * .018, hy - chh * .155); g.lineTo(hx + cw * .018, hy + chh * .045); g.stroke();
      } else if (L.weapon === '지팡이') {
        g.strokeStyle = '#6a4a2c'; g.lineWidth = Math.max(2.4, cw * .024);
        g.beginPath(); g.moveTo(hx - cw * .02, hy + chh * .05); g.lineTo(hx + cw * .12, hy - chh * .25); g.stroke();
        var gg = g.createRadialGradient(hx + cw * .13, hy - chh * .27, 1, hx + cw * .13, hy - chh * .27, cw * .05);
        gg.addColorStop(0, '#dff3ff'); gg.addColorStop(.5, '#7fc8ff'); gg.addColorStop(1, 'rgba(90,140,200,0)');
        g.fillStyle = gg; g.beginPath(); g.arc(hx + cw * .13, hy - chh * .27, cw * .05, 0, 6.2832); g.fill();
      } else if (L.weapon === '도끼') {
        g.strokeStyle = '#6a4a2c'; g.lineWidth = Math.max(2.2, cw * .022);
        g.beginPath(); g.moveTo(hx, hy + chh * .04); g.lineTo(hx + cw * .07, hy - chh * .22); g.stroke();
        g.fillStyle = '#b9c2cc'; g.strokeStyle = '#5d6772'; g.lineWidth = Math.max(1, cw * .01);
        g.beginPath(); g.moveTo(hx + cw * .06, hy - chh * .24);
        g.quadraticCurveTo(hx + cw * .18, hy - chh * .19, hx + cw * .13, hy - chh * .09);
        g.lineTo(hx + cw * .035, hy - chh * .13); g.closePath(); g.fill(); g.stroke();
      } else if (L.weapon === '창') {
        g.strokeStyle = '#6a4a2c'; g.lineWidth = Math.max(2.2, cw * .02);
        g.beginPath(); g.moveTo(hx - cw * .04, hy + chh * .09); g.lineTo(hx + cw * .11, hy - chh * .29); g.stroke();
        g.fillStyle = '#c3ccd6'; g.strokeStyle = '#5d6772'; g.lineWidth = Math.max(1, cw * .008);
        g.beginPath(); g.moveTo(hx + cw * .11, hy - chh * .29);
        g.lineTo(hx + cw * .16, hy - chh * .20); g.lineTo(hx + cw * .082, hy - chh * .25); g.closePath(); g.fill(); g.stroke();
      } else {
        /* 검 · 장검 */
        var long = L.weapon === '장검';
        g.strokeStyle = 'rgba(28,32,38,.55)'; g.lineWidth = Math.max(3.4, cw * (long ? .030 : .034));
        g.beginPath(); g.moveTo(hx + cw * .01, hy + chh * .01); g.lineTo(hx + cw * (long ? .16 : .13), hy - chh * (long ? .27 : .22)); g.stroke();
        g.strokeStyle = long ? '#d7dee6' : '#c2cbd4'; g.lineWidth = Math.max(1.8, cw * (long ? .016 : .019));
        g.beginPath(); g.moveTo(hx + cw * .01, hy + chh * .01); g.lineTo(hx + cw * (long ? .16 : .13), hy - chh * (long ? .27 : .22)); g.stroke();
        g.strokeStyle = '#c9a227'; g.lineWidth = Math.max(2, cw * .018);
        g.beginPath(); g.moveTo(hx - cw * .035, hy - chh * .01); g.lineTo(hx + cw * .045, hy + chh * .015); g.stroke();
        g.fillStyle = '#6a4a2c'; g.fillRect(hx - cw * .05, hy - chh * .005, cw * .028, chh * .032);
      }
      g.restore();
    }
    /* 장신구 (뒷모습에서는 보이지 않는다) */
    if (!back && L.jewelry && L.jewelry !== '없음') {
      g.save();
      g.fillStyle = '#e6c15a'; g.strokeStyle = '#8a6a1a'; g.lineWidth = Math.max(1, cw * .008);
      if (L.jewelry === '목걸이' || L.jewelry === '둘 다') {
        g.beginPath(); g.arc(cw * .5, chh * .17, cw * .045, .15, Math.PI - .15); g.stroke();
        g.beginPath(); g.arc(cw * .5, chh * .183, cw * .012, 0, 6.2832); g.fill();
      }
      if (L.jewelry === '반지' || L.jewelry === '둘 다') {
        g.beginPath(); g.arc(cw * .79, chh * .475, cw * .012, 0, 6.2832); g.fill();
      }
      g.restore();
    }
    return cv;
  }
  function figKey(L) {
    return [armorSrcOf(L), L.skin, L.hair, L.cloth, L.clothColor, L.height, L.build, L.cape, L.capeColor, L.helm, L.weapon, L.shield, L.jewelry].join('|');
  }
  V.figFor = function (L) {
    L = L || lookNow();
    if (!L || !humanLike() || (window.G && G.monster)) return null;
    if (evoArt()) return null;               /* 계통 그림이 있으면 그 갈래를 그대로 쓴다 */
    var src = armorSrcOf(L);
    var key = figKey(L);
    if (FIGC[key]) { CNT.figHit++; return FIGC[key]; }
    var im = IMGC[src];
    if (im === 'loading') return null;
    if (!im || im === 'bad') { preload(src); return null; }
    var cv = null;
    try { cv = paintFigure(im, L); } catch (e) { cv = null; }
    if (!cv) return null;
    var url = '';
    try { url = cv.toDataURL('image/png'); } catch (e) { return null; }
    FIGC[key] = url;
    CNT.figBuild++;
    FIGN++;
    if (FIGN > 24) {
      var ks = Object.keys(FIGC);
      while (ks.length > 18) { delete FIGC[ks.shift()]; }
      FIGN = Object.keys(FIGC).length;
    }
    return url;
  };
  V.paintFigure = paintFigure;
  V.preload = preload;
  V.image = function (src) { return IMGC[src]; };
  V.figFacts = function (L) {
    var u = V.figFor(L || lookNow());
    return { url: u, len: u ? u.length : 0, key: (L || lookNow()) ? figKey(L || lookNow()) : '', builds: CNT.figBuild, hits: CNT.figHit };
  };
  function preloadNow() {
    var L = lookNow();
    if (L) { try { preload(armorSrcOf(L)); V.figFor(L); } catch (e) { } }
    preload('img/btl/hero-cloth.png'); preload('img/btl/hero-chain.png');
  }
  /* 나머지 옷 그림은 첫 화면이 뜬 뒤에 조용히 받아 둔다 (처음 여는 시간을 늘리지 않게) */
  function preloadRest() {
    ['leather', 'plate', 'robe'].forEach(function (c) {
      ['', '-f'].forEach(function (f) { preload('img/btl/hero-' + c + f + '.png'); });
    });
    ['cloth', 'chain'].forEach(function (c) { preload('img/btl/hero-' + c + '-f.png'); });
  }
  preloadNow();
  setTimeout(function () { try { preloadRest(); } catch (e) { } }, 1500);

  /* 본편 전신 그림도 같은 합성 그림을 쓴다 */
  var _heroFig = window.heroFigUrl;
  window.heroFigUrl = function () {
    try {
      if (window.G && !G.monster) {
        var u = V.figFor(lookNow());
        if (u) return u;
      }
    } catch (e) { }
    return _heroFig ? _heroFig.apply(this, arguments) : 'img/btl/hero.png';
  };
  function fixLight(el) {
    if (!el) return;
    var t = String(el.textContent || '');
    if (t.indexOf('빛빛') >= 0) el.textContent = t.replace(/빛빛/g, '빛');
  }
  function paintIn(sc) {
    if (!sc || !window.G) return;
    try {
      var u = V.figFor(lookNow());
      if (u) {
        var im = sc.querySelector('.heroart img, .mnbig img, .crprev .heroart img, .crprev2 img');
        if (im && im.getAttribute('src') !== u) im.src = u;
      }
      fixLight(sc.querySelector('.cvwear'));
    } catch (e) { }
  }
  ['hero', 'look', 'create'].forEach(function (v) {
    if (!window.VIEWS || !VIEWS[v]) return;
    var f = VIEWS[v];
    VIEWS[v] = function (sc) {
      var r = f.apply(this, arguments);
      try { paintIn(sc); } catch (e) { }
      return r;
    };
  });

  /* 직업 이름 — '검객'으로 굳어 보이던 자리를 고른 직업으로 */
  /* 다른 화면이 먼저 G.job 을 만들었더라도, 직업을 고르는 순간 고른 직업으로 맞춘다.
     (jobs.js 의 옛 기본값 '검객' 때문에 전사를 골라도 검객으로 보이던 자리) */
  ['crJob', 'sfPickJob'].forEach(function (k) {
    if (!window.ACT || !ACT[k] || ACT[k].__v68) return;
    var o = ACT[k];
    var w = function (jid) {
      var r = o.apply(this, arguments);
      try {
        if (window.G) {
          var id = jid || (window.UI && UI.crJob);
          if (id && window.JOBS && JOBS[id]) {
            if (!G.job) G.job = { main: id, side: '', xp: {} };
            else G.job.main = id;
            G.jobName = JOBS[id].name;
            CNT.jobFix++;
          }
        }
      } catch (e) { }
      return r;
    };
    w.__v68 = 1;
    ACT[k] = w;
  });
  V.jobTitle = function () {
    try {
      var jid = window.G && G.job && G.job.main;
      if (jid && window.JOBS && JOBS[jid]) return JOBS[jid].name;
      if (window.G && G.jobName) return G.jobName;
    } catch (e) { }
    return '모험가';
  };
  V.lineText = function (t) {
    var s = String(t == null ? '' : t);
    var word = D.EPITHET || '검객';
    if (s.indexOf(word) < 0) return s;
    var job = V.jobTitle();
    if (job === word) return s;
    CNT.epithet++;
    var re = new RegExp(word + '(이|가|은|는|을|를|도|의|에게|께서|으로|로|님)?', 'g');
    return s.replace(re, function (m, p) {
      if (!p) return job;
      if (p === '에게' || p === '께서') return job + p;
      if (p === '님') return job + '님';
      try { if (window.V43 && V43.josa) return V43.josa(job, p); } catch (e) { }
      return job + p;
    });
  };
  var _storyLines = window.storyLines;
  if (_storyLines) {
    window.storyLines = function (n) {
      var ls = _storyLines.apply(this, arguments);
      if (!ls || !ls.length || !window.G) return ls;
      return ls.map(function (l) {
        if (!l || !l.text) return l;
        var o = {};
        for (var k in l) o[k] = l[k];
        o.text = V.lineText(l.text);
        return o;
      });
    };
  }

  /* ══ 4. 전투 복귀 위치 — 싸우기 전 서 있던 자리로 ════════════════ */
  V.lastStart = null;
  var _startBattle = window.startBattle;
  if (_startBattle) {
    window.startBattle = function (id, opt) {
      var pos = null, sc = sceneNow();
      try {
        if (sc && sc.party && (UI.view === 'hunt' || UI.view === 'region')) {
          pos = { x: sc.party.x, y: sc.party.y };
          if (window.ACT && ACT.hfPosSave) ACT.hfPosSave(pos.x, pos.y);
          CNT.battleMark++;
        }
      } catch (e) { }
      var r = _startBattle.apply(this, arguments);
      try { if (pos && UI.battle) { UI.battle.returnPos = pos; V.lastStart = pos; } } catch (e) { }
      return r;
    };
  }
  if (window.ACT && ACT.bEnd) {
    var _bEnd = ACT.bEnd;
    ACT.bEnd = function () {
      var B = UI.battle;
      var rp = B && B.returnPos;
      var back = B && B.back;
      var r = _bEnd.apply(this, arguments);
      try {
        if (rp && (back === 'hunt' || back === 'region') && window.G && G.hp > 0 && ACT.hfPosSave) {
          ACT.hfPosSave(rp.x, rp.y);
          CNT.battleReturn++;
        }
      } catch (e) { }
      return r;
    };
  }
  /* 땅을 짚은 목적지를 곧바로 저장하지 않는다 — 도착했을 때(onArrive)만 저장.
     걷는 도중 습격을 받아도 엉뚱한 목적지가 복귀 자리가 되지 않는다. */
  if (window.ISO && ISO.mount && !ISO.mount.__v68) {
    var _mount = ISO.mount;
    ISO.mount = function (o) {
      try {
        if (o && o.mode === 'field' && o.onGround) {
          var og = o.onGround;
          o.onGround = function (x, y) { UI.hfGoal = { x: x, y: y }; };
        }
      } catch (e) { }
      return _mount.apply(this, arguments);
    };
    ISO.mount.__v68 = 1;
  }

  /* ══ 5. 안드로이드 뒤로가기 보호 ══════════════════════════════════ */
  var BASE_HLEN = 1;
  try { BASE_HLEN = window.history.length || 1; } catch (e) { }
  function guardEntries() { try { return Math.max(1, (window.history.length || 1) - BASE_HLEN); } catch (e) { return 1; } }
  function pushGuard() { try { window.history.pushState({ v68guard: 1 }, ''); } catch (e) { } }
  V._allowExit = 0;
  V._exitAsk = 0;
  pushGuard();
  function isRoot(v) { return (D.ROOT_VIEWS || []).indexOf(v) >= 0; }
  function exitModal() {
    CNT.backAsk++;
    V._exitAsk = 1;
    var battle = (window.UI && UI.view === 'battle');
    modal('<h3>' + (battle ? '전투 중에 나갈까요?' : '게임을 나갈까요?') + '</h3>' +
      '<p class="lead">' + (battle ? '싸우던 차례는 남아 있다. 나가면 마지막 자동 저장으로 돌아간다.' : '지금까지의 진행은 자동 저장되어 있다.') + '</p>' +
      '<div class="small">나가려면 아래 「나간다」를 누르거나, 뒤로가기를 한 번 더 누르면 된다.</div>' +
      '<div class="grid2 mt10">' +
      '<button class="btn gold" onclick="V68.exitYes()">나간다</button>' +
      '<button class="btn ghost" onclick="V68.exitNo()">계속한다</button></div>');
  }
  V.exitNo = function () { V._exitAsk = 0; CNT.backStay++; try { closeModal(); } catch (e) { } };
  V.exitYes = function (already) {
    V._exitAsk = 0; CNT.backExit++; V._allowExit = 1;
    try { closeModal(); } catch (e) { }
    try { window.history.go(-(already ? Math.max(1, guardEntries()) : (guardEntries() + 1))); } catch (e) { }
  };
  function onPop(ev) {
    if (V._allowExit) { V._allowExit = 0; return; }
    CNT.backPop++;
    try {
      var m = document.getElementById('modal');
      if (m && m.classList.contains('on')) {
        if (V._exitAsk) { V.exitYes(1); return; }
        closeModal(); CNT.backModal++;
        pushGuard(); return;
      }
      var eng = document.getElementById('isoEngage');
      if (eng && eng.classList.contains('on')) {
        try { if (window.hideEngage) hideEngage(); else eng.classList.remove('on'); } catch (e) { }
        CNT.backPanel++; pushGuard(); return;
      }
      if (V._exitAsk) { V.exitYes(); return; }
      var v = window.UI ? UI.view : '';
      if (v === 'battle' || isRoot(v)) { exitModal(); pushGuard(); return; }
      var to = (D.BACK_TO || {})[v] || 'region';
      if (to === v || !to) to = 'region';
      try { go(to); } catch (e) { }
      CNT.backPanel++; pushGuard(); return;
    } catch (e) {
      pushGuard();
    }
  }
  window.addEventListener('popstate', onPop);
  V.backPress = function () { try { window.history.back(); } catch (e) { } return true; };
  V.backFacts = function () {
    return {
      view: window.UI ? UI.view : '', pushed: guardEntries(), pops: CNT.backPop,
      closedModal: CNT.backModal, closedPanel: CNT.backPanel, exitAsked: CNT.backAsk,
      exitStay: CNT.backStay, exitYes: CNT.backExit, allowExit: V._allowExit,
      modal: (window.V67 && V67.modalFacts) ? V67.modalFacts() : null
    };
  };

  V.markFacts = function () {
    var m = document.getElementById('v68meMark');
    if (!m) return { present: 0 };
    var a = m.querySelector('.v68arrow');
    return {
      present: 1, left: m.style.left, top: m.style.top, display: m.style.display,
      walking: m.classList.contains('walking'),
      arrow: a ? a.style.transform : '', view: window.UI ? UI.view : ''
    };
  };

  /* ══ 검사용 ═══════════════════════════════════════════════════════ */
  V.facts = function () {
    return {
      ver: 68, data: !!(window.V68D && V68D.VER === 68),
      voice: V.voiceFacts(), owner: V.voiceOwner(),
      cnt: JSON.parse(JSON.stringify(CNT)),
      job: V.jobTitle(), back: V.backFacts(), lastStart: V.lastStart
    };
  };
  V.reset = function () { for (var k in CNT) CNT[k] = 0; };
})();
