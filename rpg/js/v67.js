/* ── v67: 이실장 ?v=65 재검수 보완 · 저장 데이터 보호 · 방패·체력 막대 다듬기 ──
   ?v=66 동작과 ?v=65 패치 1~4 는 그대로 두고,

   ① 저장 데이터 보호 (이실장 코드 조사 우선순위 1~3)
      · exportSave 가 첫째 자리를 말없이 덮어쓰던 버그 수정(core.js)
      · 새로 시작하기 / 불러오기 / 저장 덮어쓰기 / 파일 불러오기에 확인 대화창
      · pagehide 에도 자동 저장 (탭을 닫아도 진행이 남는다)
   ② 체력 막대 겹침 완화 — 인접 칸 교전 때 막대가 살짝 겹치던 것을
      몸에서 떨어지지 않는 선(간격 24px 이내)에서 몇 px 위로 비켜 세운다.
   ③ 아이콘 분화·꿩 깃·마릿수·무게 표시·이동 안내 시점은 각 파일에서 고쳤고,
      여기서는 검사용 문을 연다.

   검사용: V67.facts(), V67.modalFacts(), V67.barFacts(), V67.anySave(), V67.reset() */
(function () {
  'use strict';
  var V = window.V67 = window.V67 || {};
  V.VER = 67;
  var CNT = { pagehide: 0, pagehideSaved: 0, newGuard: 0, newOk: 0, loadGuard: 0, loadOk: 0, saveGuard: 0, saveOk: 0, importGuard: 0, importOk: 0, barEase: 0, barShift: 0 };
  function B() { return window.UI ? UI.battle : null; }
  function scr() { return document.getElementById('screen'); }

  function slotDesc(s) {
    var d = null; try { d = loadRaw(s); } catch (e) { }
    if (!d) return '';
    var pl = ''; try { pl = (REG[d.place] && REG[d.place].name) || d.place || ''; } catch (e2) { }
    return (d.name || '이름 없음') + ' · ' + (d.level || 1) + '단계 · ' + (d.day || 1) + '일째' + (pl ? ' · ' + pl : '');
  }
  function anySave() {
    try {
      if (hasSave('auto')) return 'auto';
      for (var i = 0; i < SLOTS.length; i++) if (hasSave(SLOTS[i])) return SLOTS[i];
    } catch (e) { }
    return '';
  }
  V.anySave = anySave;
  V.slotDesc = slotDesc;
  V.modalFacts = function () {
    var m = document.getElementById('modal');
    if (!m || !m.classList.contains('on')) return { open: false, text: '', btns: [] };
    var btns = [].slice.call(m.querySelectorAll('button')).map(function (b) {
      return { t: b.textContent.trim(), onclick: b.getAttribute('onclick') || '' };
    });
    return { open: true, text: (m.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 360), btns: btns };
  };

  /* ══ 1. 저장 보호 — 확인 대화창 ═══════════════════════════════════ */
  var _titleNew = window.ACT && ACT.titleNew;
  V._titleNew = _titleNew;
  if (_titleNew && !_titleNew.__v67) {
    var wrapNew = function () {
      if (UI.v67NewOk) { UI.v67NewOk = 0; return _titleNew.apply(this, arguments); }
      var s = anySave();
      if (!s) return _titleNew.apply(this, arguments);
      CNT.newGuard++;
      var autoD = slotDesc('auto'), slotD = slotDesc('slot1');
      var lines = [];
      if (autoD) lines.push('자동 저장 — ' + autoD);
      if (slotD) lines.push('첫째 자리 — ' + slotD);
      modal('<h3>이미 기록이 있다</h3>' +
        '<p class="lead">새로 시작하면 지금 기록 위에 새 기록을 쓴다.<br>자동 저장은 새 기록으로 덮인다.</p>' +
        (lines.length ? '<div class="small">' + lines.join('<br>') + '</div>' : '') +
        '<div class="small mt6">이어서 하려면 시작 화면의 「이어서 하기」를 누르면 된다.</div>' +
        '<div class="grid2 mt10">' +
        '<button class="btn gold" onclick="V67.newYes()">새로 시작한다</button>' +
        '<button class="btn ghost" onclick="ACT.v67Cancel()">그만둔다</button></div>');
      return 0;
    };
    wrapNew.__v67 = 1;
    ACT.titleNew = wrapNew;
  }
  V.newYes = function () {
    CNT.newOk++;
    closeModal();
    UI.v67NewOk = 1;
    try { if (V._titleNew) V._titleNew(); } finally { UI.v67NewOk = 0; }
  };

  var _loadSlot = window.ACT && ACT.loadSlot;
  if (_loadSlot && !_loadSlot.__v67) {
    var wrapLoad = function (s) {
      if (UI.v67LoadOk === s) { UI.v67LoadOk = 0; return _loadSlot.call(this, s); }
      if (!hasSave(s)) return _loadSlot.call(this, s);
      CNT.loadGuard++;
      modal('<h3>기록 불러오기</h3>' +
        '<p class="lead">「' + slotName(s) + '」 기록을 불러올까요?</p>' +
        '<div class="small">' + slotDesc(s) + '</div>' +
        '<div class="small mt6">지금 하던 진행은 저장하지 않았으면 사라진다.</div>' +
        '<div class="grid2 mt10">' +
        '<button class="btn gold" onclick="V67.loadYes(\'' + s + '\')">불러온다</button>' +
        '<button class="btn ghost" onclick="ACT.v67Cancel()">그만둔다</button></div>');
      return 0;
    };
    wrapLoad.__v67 = 1;
    ACT.loadSlot = wrapLoad;
  }
  V.loadYes = function (s) {
    CNT.loadOk++;
    closeModal();
    UI.v67LoadOk = s;
    try { if (_loadSlot) _loadSlot(s); } finally { UI.v67LoadOk = 0; }
  };

  var _saveSlot = window.ACT && ACT.saveSlot;
  if (_saveSlot && !_saveSlot.__v67) {
    var wrapSave = function (s) {
      if (UI.v67SaveOk === s) { UI.v67SaveOk = 0; return _saveSlot.call(this, s); }
      if (!hasSave(s)) return _saveSlot.call(this, s);
      CNT.saveGuard++;
      modal('<h3>기록 덮어쓰기</h3>' +
        '<p class="lead">「' + slotName(s) + '」에 이미 기록이 있다.<br>덮어쓸까요?</p>' +
        '<div class="small">' + slotDesc(s) + '</div>' +
        '<div class="grid2 mt10">' +
        '<button class="btn gold" onclick="V67.saveYes(\'' + s + '\')">덮어쓴다</button>' +
        '<button class="btn ghost" onclick="ACT.v67Cancel()">그만둔다</button></div>');
      return 0;
    };
    wrapSave.__v67 = 1;
    ACT.saveSlot = wrapSave;
  }
  V.saveYes = function (s) {
    CNT.saveOk++;
    closeModal();
    UI.v67SaveOk = s;
    try { if (_saveSlot) _saveSlot(s); } finally { UI.v67SaveOk = 0; }
  };
  ACT.v67Cancel = function () { closeModal(); };

  V.askImport = function (s, input) {
    CNT.importGuard++;
    modal('<h3>기록 파일 불러오기</h3>' +
      '<p class="lead">이 파일의 기록으로 지금 기록을 덮어쓸까요?</p>' +
      '<div class="small">' + esc(s.name || '') + ' · ' + (s.level || 1) + '단계 · ' + (s.day || 1) + '일째</div>' +
      '<div class="grid2 mt10">' +
      '<button class="btn gold" onclick="V67.importYes()">불러온다</button>' +
      '<button class="btn ghost" onclick="V67.importNo()">그만둔다</button></div>');
    V._impState = s; V._impInput = input || null;
  };
  V.importYes = function () {
    var s = V._impState; V._impState = null;
    CNT.importOk++;
    closeModal();
    try { if (s && window.applyImportState) applyImportState(s); } catch (e) { }
    if (V._impInput) { try { V._impInput.value = ''; } catch (e2) { } V._impInput = null; }
  };
  V.importNo = function () {
    V._impState = null; closeModal();
    if (V._impInput) { try { V._impInput.value = ''; } catch (e2) { } V._impInput = null; }
  };

  /* ══ 2. pagehide 자동 저장 ═══════════════════════════════════════ */
  V.onPageHide = function () {
    CNT.pagehide++;
    try {
      if (!window.G) return 0;
      if (UI && UI.v29Trial) return 0;
      if (G.flags && G.flags.practice) return 0;
      if (typeof autoSave === 'function') { autoSave(); CNT.pagehideSaved++; return 1; }
    } catch (e) { }
    return 0;
  };
  window.addEventListener('pagehide', function () { try { V.onPageHide(); } catch (e) { } });

  /* ══ 3. 체력 막대 살짝 겹침 완화 ═══════════════════════════════════
     v62 는 많이(55% 이상) 겹칠 때만 막대 한 줄 높이로 올렸다.
     인접 칸 교전처럼 살짝(몇 px) 겹칠 때는 그대로 두어 모서리가 붙었다.
     막대는 제 몸 위에 그대로 두고, 겹친 만큼 가장 가까운 쪽(보통은 머리
     쪽으로 몇 px 내리거나, 필요하면 몸에서 떨어지지 않는 선에서 몇 px 올림)
     으로만 비켜 세운다. 몸과의 간격은 v62 검사 상한(24px) 안에서만 움직인다. */
  V.easeBars = function (sc) {
    sc = sc || scr();
    var b = B();
    if (!sc || !b || !b.tac || b.done) return 0;
    var units = [].slice.call(sc.querySelectorAll('.btl2 .bunits .unit'));
    var list = [];
    units.forEach(function (u) {
      if (u.classList.contains('down')) return;
      var bar = u.querySelector('.ubars'), fw = u.querySelector('.figwrap');
      if (!bar || !fw) return;
      var cs; try { cs = getComputedStyle(bar); } catch (e) { return; }
      if (cs.display === 'none' || cs.opacity === '0') return;
      var rb = bar.getBoundingClientRect(), rf = fw.getBoundingClientRect();
      if (!rb.width || !rb.height) return;
      var cur = parseFloat(bar.style.getPropertyValue('--bry')) || 0;
      list.push({ el: bar, x: rb.left, y: rb.top, w: rb.width, h: rb.height, fwTop: rf.top, cur: cur,
        prio: u.classList.contains('me') ? 0 : (u.classList.contains('ally') ? 1 : 2) });
    });
    if (list.length < 2) return 0;
    list.sort(function (a, c) { return (a.prio - c.prio) || (a.y - c.y) || (a.x - c.x); });
    var placed = [], moved = 0;
    list.forEach(function (o) {
      var shift = 0;
      var gap0 = o.fwTop - (o.y + o.h);          /* 지금 간격 (v62 가 올려 둔 것 포함) */
      for (var it = 0; it < 8; it++) {
        var bestD = null;
        for (var j = 0; j < placed.length; j++) {
          var q = placed[j];
          var ix = Math.min(o.x + o.w, q.x + q.w) - Math.max(o.x, q.x);
          if (ix <= 0.5) continue;
          var top = o.y + shift, bot = top + o.h;
          var iy = Math.min(bot, q.y + q.h) - Math.max(top, q.y);
          if (iy <= 0.5) continue;
          var up = (q.y - 0.5) - bot;            /* 위로 밀어 비킬 거리(음수) */
          var down = (q.y + q.h + 0.5) - top;    /* 아래로 내려 비킬 거리(양수) */
          var curGap = gap0 - shift;
          var canUp = (-up) <= Math.max(0, 24 - curGap) + 0.01;
          /* 아래로는 머리 위에 살짝 걸쳐도(8px까지) 된다 — 막대끼리 겹치는 것보다 낫다 */
          var canDown = down <= Math.max(0, curGap + 8) + 0.01;
          var cand = null;
          /* 위로 비키는 쪽을 살짝 더 좋아한다 — 아래로 내리면 머리 쪽 여유를 깎아
             뒤에 놓는 막대가 더 쉽게 막힌다 */
          if (canUp && (!canDown || -up <= down + 2)) cand = up;
          else if (canDown) cand = down;
          if (cand !== null && (bestD === null || Math.abs(cand) < Math.abs(bestD))) bestD = cand;
        }
        if (bestD === null) break;
        if (Math.abs(bestD) < 0.05) break;
        shift += bestD;
      }
      if (Math.abs(shift) > 0.4) {
        var nb = Math.round(o.cur + shift);
        o.el.style.setProperty('--bry', nb + 'px');
        CNT.barShift++;
        moved++;
      }
      placed.push({ x: o.x, y: o.y + shift, w: o.w, h: o.h });
    });
    if (moved) CNT.barEase++;
    return moved;
  };
  if (window.V62 && V62.bars && !V62.bars.__v67) {
    var _bars = V62.bars;
    V62.bars = function (sc) {
      var r = _bars.apply(this, arguments);
      try { V.easeBars(sc); } catch (e) { }
      return r;
    };
    V62.bars.__v67 = 1;
  }

  /* 검사용: V62.bars 를 다시 부르지 않고 지금 막대 그대로 겹침을 잰다 */
  V.barFacts = function (sc) {
    sc = sc || scr();
    var out = { n: 0, over: 0, pairs: [], maxDx: 0, maxGap: 0, items: [] };
    if (!sc) return out;
    var rects = [];
    [].forEach.call(sc.querySelectorAll('.btl2 .bunits .unit'), function (u) {
      if (u.classList.contains('down')) return;
      var bar = u.querySelector('.ubars'), fw = u.querySelector('.figwrap');
      if (!bar || !fw) return;
      var cs; try { cs = getComputedStyle(bar); } catch (e) { return; }
      if (cs.display === 'none' || cs.opacity === '0') return;
      var rb = bar.getBoundingClientRect(), rf = fw.getBoundingClientRect();
      if (!rb.width) return;
      var dx = Math.round((rb.left + rb.width / 2) - (rf.left + rf.width / 2));
      var gap = Math.round(rf.top - (rb.top + rb.height));
      out.n++;
      if (Math.abs(dx) > Math.abs(out.maxDx)) out.maxDx = dx;
      if (Math.abs(gap) > Math.abs(out.maxGap)) out.maxGap = gap;
      out.items.push({ cls: String(u.className).replace(/\s+/g, ' ').slice(0, 28), dx: dx, gap: gap });
      rects.push({ x: rb.left, y: rb.top, w: rb.width, h: rb.height, cls: String(u.className).replace(/\s+/g, ' ') });
    });
    for (var i = 0; i < rects.length; i++) for (var j = i + 1; j < rects.length; j++) {
      var a = rects[i], c = rects[j];
      var ix = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x);
      var iy = Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y);
      if (ix > 1 && iy > 1) { out.over++; if (out.pairs.length < 4) out.pairs.push([a.cls.slice(0, 24), c.cls.slice(0, 24), Math.round(ix), Math.round(iy)]); }
    }
    return out;
  };

  V.facts = function () {
    return { ver: 67, on: !!(window.V67D && V67D.VER === 67), cnt: JSON.parse(JSON.stringify(CNT)),
      anySave: anySave(), modal: V.modalFacts(), bars: V.barFacts() };
  };
  V.reset = function () { for (var k in CNT) CNT[k] = 0; };
  window.V67 = V;
})();
