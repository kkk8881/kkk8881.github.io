/* ── v47: 겹친 안내 한 줄 · 접기 단추 · 모자란 재료 · 세 결 균형 ────
   ① 화면 위 「지금 할 일」이 두 줄로 겹치던 것을 한 줄로 모은다 —
      상태 칩 아래의 알약과 순환 띠 안의 점선 줄이 함께 서지 않고, 띠 안의
      한 줄만 남는다. 길라잡이를 마친 뒤에도 같은 자리에 「지금 할 일」 하나.
   ② 펼쳐 둔 목록(사람·마을의 일·상태)에 「접어 두기」 단추를 붙여 다시
      접을 수 있게 하고, 접은 상태도 기록에 남긴다.
   ③ 순환의 띠가 올릴 시설의 모자란 재료를 직접 세어 말하고, 확인 창은
      어느 결의 무엇이 먼저 나가는지 미리 보여 준다. 병력 상한이 차면
      실제 들어갈 수 있는 만큼만 값과 사람을 맞춘다.
   ④ 명품 방어구의 세 결이 저마다 다른 자리에서 값을 하게 하고, 그 관통
      경감을 정예·일반의 강공과 마법에도 넓힌다. */
(function () {
  'use strict';
  function D() { return window.V47D || {}; }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function J(n, k) { try { if (window.V43 && V43.josa) return V43.josa(n, k); } catch (e) { } try { if (window.josa) return josa(n, k); } catch (e) { } return n; }
  /* 조사만 떼어 낸다 */
  function Jp(n, k) {
    var s = String(n == null ? '' : n), w = J(n, k);
    return w.indexOf(s) === 0 ? w.slice(s.length) : (w === s ? '' : w);
  }
  var V47 = window.V47 = window.V47 || {};
  V47.quiet = 0;
  V47.VER = 47;

  /* ══ 1. 안내는 한 줄 ═════════════════════════════════════════ */
  function objectiveText() {
    try { return (window.objective && objective()) || ''; } catch (e) { return ''; }
  }
  /* 길라잡이의 지금 단계 — 띄가 숨겨진 때(사연을 본 뒤)에도 한 줄은 남게 */
  function guideStep() {
    try {
      var g = G && G.v42guide;
      if (!g || g.done) return null;
      var D42 = window.V42D || {}, steps = (D42.GUIDE_STEPS || []).map(function (s) { return s.text; });
      var a = (D42.GUIDE_ACT || {})[(G.job && G.job.main) || 'wanderer'] || (D42.GUIDE_ACT || {}).wanderer;
      if (a) steps[3] = a.text;
      var t = steps[g.step] || '';
      if (!t) return null;
      return { t: t, n: (g.step | 0) + 1 };
    } catch (e) { return null; }
  }
  function hotTag() {
    var list = document.querySelectorAll('#hud .hudtags .tag.hot');
    for (var i = 0; i < list.length; i++) if (/지금 할 일/.test(list[i].textContent || '')) return list[i];
    return null;
  }
  /* 순환의 띠가 서 있는 화면: 띠 안의 한 줄이 유일한 안내
     띠가 없는 화면: 길라잡이 띄가 서면 머리글의 목표 알약을 접는다 —
     둘 다 「지금 할 일」이라 이름이 같아 한 화면에 둘이 서면 헷갈린다. */
  function barShown() {
    var bar = document.getElementById('v42guidebar');
    if (!bar) return false;
    var r = bar.getBoundingClientRect();
    return getComputedStyle(bar).display !== 'none' && r.height > 0;
  }
  function oneGuide() {
    if (!(D().GUIDE || {}).single) return;
    var sc = document.getElementById('screen');
    if (!sc || !window.G || !G.name) return;
    var loop = sc.querySelector('.v45loop');
    var hot = hotTag();
    if (!loop) {
      /* 띠가 없는 화면 — 길라잡이 띄가 서면 그 하나만 남긴다 */
      if (hot && barShown()) hot.style.display = 'none';
      return;
    }
    if (hot) { hot.style.display = 'none'; hot.setAttribute('data-v47hot', '1'); }
    var row = loop.querySelector('.v45guide');
    if (row) {
      /* v46이 옮겨 온 길라잡이 줄 — 안내를 마치면 이 줄이 목표가 된다 */
      row.classList.remove('v47goal');
      return;
    }
    var st = guideStep();
    if (st) {
      /* 「사연」을 본 뒤에는 v42의 띄가 숨는다 — 같은 안내를 이 줄이 대신 진다 */
      var step = document.createElement('button');
      step.type = 'button';
      step.className = 'v45guide';
      step.onclick = function () { try { ACT.v42GuideOpen(); } catch (e) { } };
      step.innerHTML = '<i>지금 할 일</i><b>' + es(st.t) + '</b><s>' + st.n + '/4</s>';
      loop.insertBefore(step, loop.firstChild);
      return;
    }
    if (!(D().GUIDE || {}).goalAfterGuide) return;
    var goal = document.createElement('div');
    goal.className = 'v45guide v47goal';
    goal.innerHTML = '<i>지금 할 일</i><b>' + es(objectiveText() || '기록을 펼쳐 본다') + '</b>';
    loop.insertBefore(goal, loop.firstChild);
  }

  /* ══ 2. 펼친 목록을 다시 접는다 ══════════════════════════════ */
  function fold(key) {
    try { if (window.UI && UI.v45open) delete UI.v45open[key]; } catch (e) { }
    try { if (window.G && G.v45 && G.v45.open) delete G.v45.open[key]; } catch (e) { }
    try { if (window.autoSave) autoSave(); } catch (e) { }
    try { render(); } catch (e) { }
  }
  function foldBox(label, key) {
    var box = document.createElement('div');
    box.className = 'v47foldbox';
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn ghost wide mt6 v47fold';
    b.setAttribute('data-v47fold', key);
    b.textContent = label;
    b.onclick = function () { fold(key); };
    box.appendChild(b);
    return box;
  }
  function shapeFolds(sc) {
    if (!sc) return;
    var open = (window.UI && UI.v45open) || {};
    /* (1) 마을 사람 목록 */
    if (open.people) {
      var items = Array.prototype.filter.call(sc.querySelectorAll('button.item'), function (el) {
        return !el.closest('#nav') && el.offsetParent !== null;
      });
      if (items.length && !sc.querySelector('.v47fold[data-v47fold="people"]')) {
        var last = items[items.length - 1];
        last.parentNode.insertBefore(foldBox('사람 목록 접어 두기 · ' + items.length + '명', 'people'), last.nextSibling);
      }
    }
    /* (2) 마을에서 할 수 있는 일 */
    if (open.late) {
      var late = ((window.V45D && V45D.EARLY) || {}).lateBtns || [];
      var hit = null;
      Array.prototype.forEach.call(sc.querySelectorAll('button'), function (el) {
        if (el.offsetParent === null) return;
        if (late.indexOf((el.textContent || '').trim()) >= 0) hit = el;
      });
      if (hit && !sc.querySelector('.v47fold[data-v47fold="late"]')) {
        var grid = hit.closest('.grid2, .grid3') || hit;
        if (grid && grid.parentNode) grid.parentNode.insertBefore(foldBox('마을에서 할 수 있는 일 접어 두기', 'late'), grid.nextSibling);
      }
    }
    /* (3) 상태 화면의 부상·숙련·진화 */
    if (open.status && !sc.querySelector('.v47fold[data-v47fold="status"]')) sc.appendChild(foldBox('부상·숙련·진화 접어 두기', 'status'));
  }

  /* ══ 3. 모자란 재료를 띠에서 직접 센다 ═══════════════════════ */
  /* 가진 재료가 이미 닿아 있는 시설 중 가장 가까운 것 — 「쇠는 있는데
    목재가 모자란다」처럼 지금 손에 있는 것과 이어지게 고른다. */
  V47.near = function () {
    if (!(window.V46 && V46.target)) return null;
    if (!V46.target()) return null;
    var L = (window.V46D || {}).PUT || [], best = null;
    L.forEach(function (s) {
      var need = V46.need(s.id), met = 0, tot = 0, stake = 0, lackN = 0, lack = [];
      for (var g in need) {
        var h = V46.have(g), n = need[g];
        met += Math.min(h, n); tot += n; if (h > 0) stake = 1;
        if (h < n) { lackN += n - h; lack.push({ g: g, n: n - h, name: ((window.V46D || {}).GROUPS || {})[g].n }); }
      }
      var c = V46.can(s.id);
      var o = { id: s.id, n: s.n, need: need, needText: V46.needText(s.id), ready: c.ok,
        lack: lack, lackN: lackN, prog: tot ? met / tot : 0, stake: stake };
      if (!best) { best = o; return; }
      if (o.ready !== best.ready) { if (o.ready) best = o; return; }
      if (o.stake !== best.stake) { if (o.stake) best = o; return; }
      if (o.stake) { if (o.prog > best.prog + .001) best = o; return; }
      if (o.lackN < best.lackN) best = o;
    });
    return best;
  };
  function lackLine(L) {
    if (!L || !L.next) return;
    if (!(window.V46 && V46.target && V46.plan)) return;
    var t = V46.target(); if (!t) return;
    try {
      var rk = window.V45 && V45.riskOf ? V45.riskOf() : null;
      if (rk && rk.k >= 2) return;                 /* 위험한 땅에서는 몸부터 */
    } catch (e) { }
    var total = 0;
    try { total = (L.mats && L.mats.total) || 0; } catch (e) { }
    var p = V46.plan();
    if (p && p.ready) {
      /* 값을 넣을 수 있을 때 — 조사만 바로잡아 다시 적는다 (「가죽 4을」 → 「가죽 4를」) */
      var pts = p.needText + Jp(p.needText, '을');
      L.next = { t: pts + ' ' + p.n + '에 넣으면 ' + V46.effText(p.id, t) + ' · ' + t.name,
        btn: '재료를 넣는다', fn: "A('v46PutDlg','" + p.id + "')" };
      L.put = p.id;
      return;
    }
    if (total < 1) return;                        /* 아직 아무 재료도 없으면 길 안내 그대로 */
    var q = V47.near() || p;
    if (!q || q.ready) return;
    var lack = (q.lack || []).filter(function (x) { return x.n > 0; });
    if (!lack.length) return;
    var txt = lack.map(function (x) { return x.name + ' ' + x.n + '개'; }).join(' · ');
    L.next = { t: txt + ' 더 모으면 ' + J(q.n, '을') + ' 올릴 수 있다 · ' + t.name,
      btn: '모자란 것 본다', fn: "A('v46PutDlg','" + q.id + "')" };
    L.lack = q.id;
  }
  try {
    if (window.V45 && V45.loop && !V45.loop.__v47) {
      var _loop47 = V45.loop;
      V45.loop = function () {
        var L = _loop47.apply(this, arguments);
        try { lackLine(L); } catch (e) { }
        return L;
      };
      V45.loop.__v47 = 1;
    }
  } catch (e) { }

  /* ══ 4. 가방에서 무엇이 나가는가 · 병력 상한의 여유 ══════════ */
  V47.headroom = function () {
    var t = window.V46 && V46.target ? V46.target() : null;
    if (!t) return 5;
    var c = t.rec; if (!c) return 5;
    if (!c.troops) c.troops = { foot: 0, bow: 0, horse: 0 };
    var cap = 0, men = 0;
    try {
      if (t.kind === 'city') {
        cap = 10 + (((c.buildings || {}).barracks || 0) * 15);
        men = ['foot', 'bow', 'horse', 'mage'].reduce(function (a, k) { return a + (c.troops[k] || 0); }, 0);
      } else {
        cap = (window.V35R && V35R.capOf) ? V35R.capOf(c) : 0;
        men = (c.troops.foot || 0) + (c.troops.bow || 0) + (c.troops.horse || 0);
      }
    } catch (e) { }
    if (!cap) return 5;
    return Math.max(0, Math.min(5, cap - men));
  };
  V47.takePlan = function (id) {
    var out = [];
    try {
      var need = V46.need(id);
      for (var g in need) {
        var left = need[g], list = V46.haveDetail(g), got = [];
        for (var i = 0; i < list.length && left > 0; i++) {
          var take = Math.min(list[i].n, left);
          got.push({ name: list[i].name, n: take });
          left -= take;
        }
        out.push({ g: g, name: ((window.V46D && V46D.GROUPS || {})[g] || {}).n || g,
          need: need[g], have: V46.have(g), got: got, short: left });
      }
    } catch (e) { }
    return out;
  };
  /* 병력은 상한의 여유만큼만 값과 사람을 맞춘다 */
  try {
    if (window.V46 && V46.need && !V46.need.__v47) {
      var _need47 = V46.need;
      V46.need = function (id) {
        var o = _need47.apply(this, arguments);
        try {
          if (id === 'troops' && o) {
            var h = V47.headroom();
            if (h > 0 && h < 5) {
              var out = {};
              for (var g in o) out[g] = Math.max(1, Math.ceil(o[g] * h / 5));
              return out;
            }
          }
        } catch (e) { }
        return o;
      };
      V46.need.__v47 = 1;
    }
  } catch (e) { }
  try {
    if (window.V46 && V46.can && !V46.can.__v47) {
      var _can47 = V46.can;
      V46.can = function (id) {
        var c = _can47.apply(this, arguments);
        try {
          if (id === 'troops' && V47.headroom() <= 0) {
            return { ok: false, lack: [], lackN: 0, msg: '병력 상한이 가득 찼다 · 성벽이나 병영을 먼저 올린다' };
          }
        } catch (e) { }
        return c;
      };
      V46.can.__v47 = 1;
    }
  } catch (e) { }
  function decorateDlg(id) {
    var m = document.getElementById('modal');
    if (!m) return;
    var list = m.querySelector('.v46dlist');
    if (list && !m.querySelector('.v47take')) {
      var plan = V47.takePlan(id);
      var h = '<div class="v47take"><div class="v47th">가방에서 나갈 것</div>';
      plan.forEach(function (x) {
        var s = x.got.map(function (y) { return es(y.name) + ' ' + y.n; }).join(' · ');
        var lab = ((window.V46D && V46D.GROUPS || {})[x.g] || {}).short || x.name;
        h += '<div class="v47trow' + (x.short > 0 ? ' lack' : '') + '"><b>' + es(lab) + ' 결</b><span>' + (s || '가진 것 없다') + '</span>' +
          (x.short > 0 ? '<s>' + x.short + '개 모자란다</s>' : '<s>이만큼 나간다</s>') + '</div>';
      });
      h += '<div class="v47tnote">같은 결은 값싼 것부터 나간다. 쇠 결이면 철광석이 먼저, 쇠덩이가 나중이다.</div></div>';
      /* 넣으면 무엇이 되는가(효과)를 먼저 읽고, 그 아래에서 값을 치르는 것을 본다 */
      var eff = m.querySelector('.v46deff');
      if (eff) eff.insertAdjacentHTML('afterend', h);
      else list.insertAdjacentHTML('afterend', h);
    }
    if (id === 'troops' && !m.querySelector('.v47cap')) {
      var hr = V47.headroom();
      var eff = m.querySelector('.v46deff');
      if (eff && eff.innerHTML.indexOf('보병 5명') >= 0 && hr < 5) {
        eff.innerHTML = eff.innerHTML.replace('보병 5명', hr > 0 ? '보병 ' + hr + '명' : '병력');
      }
      var note = hr <= 0 ? '병력 상한이 가득 찼다 · 성벽이나 병영을 먼저 올려야 한다'
        : (hr >= 5 ? '상한 여유 ' + hr + '명 · 다섯 명이 들어온다'
          : '상한 여유 ' + hr + '명 · ' + hr + '명만 들어오고 재료도 그만큼만 든다');
      var host = m.querySelector('.v46deff') || list || m;
      if (host) host.insertAdjacentHTML('afterend', '<div class="v47cap">' + es(note) + '</div>');
    }
  }
  try {
    if (window.ACT && ACT.v46PutDlg && !ACT.v46PutDlg.__v47) {
      var _dlg47 = ACT.v46PutDlg;
      ACT.v46PutDlg = function (id) {
        var r = _dlg47.apply(this, arguments);
        try { decorateDlg(id); } catch (e) { }
        return r;
      };
      ACT.v46PutDlg.__v47 = 1;
    }
  } catch (e) { }
  function shapePanel(sc) {
    var p = sc ? sc.querySelector('.v46put') : null;
    if (!p) return;
    var rows = p.querySelectorAll('.v46row');
    for (var i = 0; i < rows.length; i++) {
      var b = rows[i].querySelector('.v46rmain > b');
      if (!b || !/^병력/.test(b.textContent || '')) continue;
      var hr = V47.headroom();
      /* v46의 안내는 「보병 5명」을 그대로 적는다 — 실제 들어갈 수 있는 수로 고친다 */
      var line = rows[i].querySelector('.v46rmain > s');
      if (line && line.innerHTML.indexOf('보병 5명') >= 0) {
        line.innerHTML = line.innerHTML.replace('보병 5명', hr > 0 ? '보병 ' + hr + '명' : '병력 상한이 찼다');
      }
      if (rows[i].querySelector('.v47cap')) break;
      var em = document.createElement('em');
      em.className = 'v47cap';
      em.textContent = hr <= 0 ? '상한이 찼다 · 성벽이나 병영을 먼저 올린다'
        : (hr >= 5 ? '상한 여유 ' + hr + '명' : '상한 여유 ' + hr + '명 · ' + hr + '명만 들어온다');
      var main = rows[i].querySelector('.v46rmain');
      if (main) main.appendChild(em);
      break;
    }
  }

  /* ══ 5. 세 결 — 저마다 다른 자리에서 산다 ════════════════════ */
  /* 병력은 상한의 여유만큼만 들어오므로 그 값을 안내에도 적는다 */
  try {
    if (window.V46 && V46.effText && !V46.effText.__v47) {
      var _eff47 = V46.effText;
      V46.effText = function (id, t) {
        var s = _eff47.apply(this, arguments);
        try {
          if (id === 'troops') {
            var h = V47.headroom();
            if (h <= 0) return '상한이 찼다 · 성벽이나 병영을 먼저 올린다';
            if (h < 5) return String(s).replace('보병 5명', '보병 ' + h + '명');
          }
        } catch (e) { }
        return s;
      };
      V46.effText.__v47 = 1;
    }
  } catch (e) { }
  function armorSpec() {
    try { return (window.V45 && V45.armorSpec) ? V45.armorSpec() : null; } catch (e) { return null; }
  }
  V47.specRow = function () {
    var a = armorSpec(); if (!a) return null;
    return (D().ARMOR3 || {})[a.spec] || null;
  };
  V47.dotK = function () { var r = V47.specRow(); return r && r.dotK ? r.dotK : 1; };
  V47.evade = function () { var r = V47.specRow(); return r && r.evade ? r.evade : 0; };
  V47.stamK = function () { var r = V47.specRow(); return r && r.stamK ? r.stamK : 1; };
  /* 적의 강공·마법이 방어구를 지나치는 몫 — 갑옷의 결이 이 몫을 덜어 낸다 */
  V47.enemyPen = function (f, mv) {
    if (!mv) return 0;
    var t = String(mv.t || ''), E = D().ENEMY || {}, base = 0;
    if (t === 'heavy') base = E.heavy || 0;
    else if (t === 'magic') base = E.magic || 0;
    else if (t === 'v44combo') base = E.bossCombo || 0;
    else return 0;
    try { if (t === 'heavy' && f && f.rank && f.rank !== '일반') base = Math.max(base, E.heavyElite || base); } catch (e) { }
    var res = 0;
    try { res = (window.V46 && V46.pierceResist) ? V46.pierceResist() : 0; } catch (e) { }
    return Math.max(0, Math.round(base * (1 - res) * 1000) / 1000);
  };
  /* 가벼운 결 — 여덟 번에 한 번 적의 손을 흘린다 */
  try {
    if (window.TAC && TAC.foeHit && !TAC.foeHit.__v47) {
      var _fh47 = TAC.foeHit;
      TAC.foeHit = function (f, mv, dmg, target) {
        var d = _fh47.apply(this, arguments);
        try {
          var ev = V47.evade();
          if (ev > 0 && target && target.kind === 'player' && d > 0 && Math.random() < ev) {
            try { if (UI.battle) UI.battle.evaded = 1; } catch (e) { }
            d = 0;
          }
        } catch (e) { }
        return d;
      };
      TAC.foeHit.__v47 = 1;
    }
  } catch (e) { }
  /* 가벼운 결 — 기력이 덜 든다 */
  try {
    if (window.vigorAdd && !window.vigorAdd.__v47) {
      var _va47 = window.vigorAdd;
      window.vigorAdd = function (n) {
        try { var k = V47.stamK(); if (n > 0 && k !== 1) n = n * k; } catch (e) { }
        return _va47.call(this, n);
      };
      window.vigorAdd.__v47 = 1;
    }
  } catch (e) { }

  /* ══ 6. 화면이 다 선 뒤 ═════════════════════════════════════ */
  /* 모자란 재료를 세는 때는 누를 것이 없다 — 띄의 단추를 조용한 결로 바꾼다 */
  function softenBtn(sc) {
    try {
      var L = window.V45 && V45.loop ? V45.loop() : null;
      if (!L || !L.lack) return;
      var b = sc.querySelector('.v45loop .v45act .btn');
      if (b) { b.classList.remove('gold'); b.classList.add('ghost'); }
    } catch (e) { }
  }
  V47.after = function () {
    var sc = document.getElementById('screen');
    if (!sc || !window.G || !G.name) return;
    try { oneGuide(); } catch (e) { }
    try { softenBtn(sc); } catch (e) { }
    try { shapeFolds(sc); } catch (e) { }
    try { shapePanel(sc); } catch (e) { }
  };
  try {
    var _render47 = window.render;
    window.render = function () {
      var r = _render47.apply(this, arguments);
      try { V47.after(); } catch (e) { }
      return r;
    };
  } catch (e) { }

  /* ══ 7. 검사에 답한다 ═══════════════════════════════════════ */
  V47.guideSurfaces = function () {
    var sc = document.getElementById('screen'), out = [];
    var loop = sc ? sc.querySelector('.v45guide') : null;
    if (loop && loop.offsetParent !== null) out.push({ k: 'loop', t: (loop.innerText || '').replace(/\n/g, ' ').trim() });
    var hot = hotTag();
    if (hot && hot.offsetParent !== null) out.push({ k: 'hud', t: (hot.innerText || '').replace(/\n/g, ' ').trim() });
    var bar = document.getElementById('v42guidebar');
    if (bar && bar.offsetParent !== null) out.push({ k: 'bar', t: (bar.innerText || '').replace(/\n/g, ' ').trim() });
    return out;
  };
  V47.facts = function () {
    var t = window.V46 && V46.target ? V46.target() : null;
    var p = window.V46 && V46.plan ? V46.plan() : null;
    var a = armorSpec();
    var rows = {};
    for (var k in (D().ARMOR3 || {})) rows[k] = D().ARMOR3[k];
    return {
      on: !!(window.V47D && V47D.ARMOR3 && V47D.ENEMY),
      ver: V47.VER,
      guide: V47.guideSurfaces(),
      folded: (function () { var sc = document.getElementById('screen'); return sc ? sc.querySelectorAll('.v47fold').length : 0; })(),
      open: (window.UI && UI.v45open) ? Object.keys(UI.v45open).filter(function (k) { return UI.v45open[k]; }) : [],
      saved: (window.G && G.v45 && G.v45.open) ? Object.keys(G.v45.open).filter(function (k) { return G.v45.open[k]; }) : [],
      plan: p ? { id: p.id, n: p.n, ready: p.ready, lack: p.lack, lackN: p.lackN } : null,
      target: t ? t.kind : null,
      troops: { headroom: V47.headroom(), need: window.V46 ? V46.need('troops') : null, can: window.V46 ? V46.can('troops') : null },
      armor: { spec: a ? a.spec : '', rows: rows, dotK: V47.dotK(), evade: V47.evade(), stamK: V47.stamK() },
      pen: { heavy: V47.enemyPen({ rank: '일반' }, { t: 'heavy' }), elite: V47.enemyPen({ rank: '강적' }, { t: 'heavy' }),
        magic: V47.enemyPen({}, { t: 'magic' }), plain: V47.enemyPen({}, { t: 'atk' }) }
    };
  };
  V47.tick = function () { if (V47.quiet) return; };
  window.V47 = V47;
})();
