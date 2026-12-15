/* ── v48: 병력 상한이 찼을 때 남는 재료 · 결 이름 · 세 결 균형 · 띠 간결화 ──
   ① 병력이 상한에 차도 투입이 막히다 만 채로 두지 않는다 — 남는 쇠·가죽으로
      이미 선 병사를 세게(무장 강화) 하고, 곡식으로 군량을 쌓아(군량 비축)
      나중에 상한이 늘었을 때 곡식 대신 쓰게 한다.
   ② 묶어 세는 재료는 「쇠 결(철광석·쇠덩이) 5개」처럼 결의 이름과 그 결에
      드는 것을 함께 적어, 철광석으로도 채울 수 있음이 바로 읽히게 한다.
   ③ 세 결이 자리마다 다르게 살도록 값을 고른다 — 막는 결의 관통을 조금
      눅이고, 버티는 결에 최대 체력과 초반 재생을, 가벼운 결에 선제를 준다.
   ④ 길라잡이를 하는 동안 상단 띠의 두 줄(지금 할 일·다음 한 걸음)이 빽빽하지
      않게 여백과 문구 길이를 다듬는다.
   (바닥 판과 사람의 검은 테를 한 번만 굽는 성능 손질은 isofield.js에 있다.) */
(function () {
  'use strict';
  function D() { return window.V48D || {}; }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function J(n, k) { try { if (window.V43 && V43.josa) return V43.josa(n, k); } catch (e) { } try { if (window.josa) return josa(n, k); } catch (e) { } return n; }
  function Jp(n, k) { var s = String(n == null ? '' : n), w = J(n, k); return w.indexOf(s) === 0 ? w.slice(s.length) : (w === s ? '' : w); }
  var V48 = window.V48 = window.V48 || {};
  V48.quiet = 0;
  V48.VER = 48;

  /* ══ 1. 결의 이름 — 「쇠 결(철광석·쇠덩이)」 ═══════════════════ */
  V48.gname = function (g) {
    var W = (D().GW || {})[g] || {}, G0 = (window.V46D && V46D.GROUPS || {})[g] || {};
    var w = W.w || G0.short || G0.n || g;
    var mem = W.mem || [];
    /* 한 가지 것만 드는 결은 괄호를 붙이지 않는다 (「목재 결(목재)」 → 「목재 결」) */
    if (mem.length === 1 && mem[0] === w) mem = [];
    return w + ' 결' + (mem.length ? '(' + mem.join('·') + ')' : '');
  };
  /* 재료를 세는 문장에서 결의 이름을 함께 적는다 (「쇠덩이 5」 → 「쇠 결(철광석·쇠덩이) 5」) */
  V48.needWords = function (need) {
    var out = [];
    for (var g in (need || {})) out.push(V48.gname(g) + ' ' + need[g]);
    return out.join(' · ');
  };

  /* ══ 2. 병력 상한이 찼을 때 — 남는 재료를 돌린다 ═════════════ */
  function target() { try { return (window.V46 && V46.target) ? V46.target() : null; } catch (e) { return null; } }
  function overRow(id) {
    var L = D().OVER || [];
    for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i];
    return null;
  }
  function overBox() {
    try {
      if (!G.v48) G.v48 = {};
      if (!G.v48.over) G.v48.over = {};
      return G.v48.over;
    } catch (e) { return {}; }
  }
  function overLv(id) {
    var t = target(); if (!t) return 0;
    var b = overBox();
    return Math.max(0, Math.round((b[t.key] || {})[id] || 0));
  }
  function overNeed(id) {
    var r = overRow(id); if (!r) return {};
    var lv = overLv(id), k = 1 + .35 * lv, out = {};
    for (var g in r.need) out[g] = Math.ceil(r.need[g] * k);
    return out;
  }
  function overHave() {
    var out = {};
    var L = D().OVER || [];
    L.forEach(function (r) {
      var n = overNeed(r.id);
      for (var g in n) if (!(g in out)) out[g] = (window.V46 && V46.have) ? V46.have(g) : 0;
    });
    return out;
  }
  function overCan(id) {
    var need = overNeed(id), lack = [], lackN = 0;
    for (var g in need) {
      var h = (window.V46 && V46.have) ? V46.have(g) : 0;
      if (h < need[g]) { lack.push({ g: g, n: need[g] - h }); lackN += need[g] - h; }
    }
    return { ok: !lack.length, lack: lack, lackN: lackN };
  }
  /* 병력이 상한에 가득 찼을 때만 이 두 길을 연다 */
  V48.overOpen = function () {
    try { if (!target()) return false; return V47.headroom() <= 0; } catch (e) { return false; }
  };
  function overEff(id, t) {
    var r = overRow(id); if (!r) return '';
    return (t && t.kind === 'city') ? (r.effCity || r.eff) : r.eff;
  }
  /* 그 땅에 쌓인 군량 */
  V48.food = function (t) {
    t = t || target();
    if (!t || !t.rec) return 0;
    try {
      if (t.kind === 'city') return Math.max(0, Math.round((t.rec.res && t.rec.res.food) || 0));
      return Math.max(0, Math.round(t.rec.food || 0));
    } catch (e) { return 0; }
  };
  function addFood(t, n) {
    if (!t || !t.rec) return;
    if (t.kind === 'city') {
      if (!t.rec.res) t.rec.res = {};
      t.rec.res.food = Math.max(0, Math.round((t.rec.res.food || 0) + n));
    } else {
      t.rec.food = Math.max(0, Math.round((t.rec.food || 0) + n));
    }
  }
  function takeFood(t, n) {
    if (!t || !t.rec || n <= 0) return 0;
    var had = V48.food(t), use = Math.min(had, n);
    addFood(t, -use);
    return use;
  }
  function applyOver(id, t, lv) {
    var r = overRow(id); if (!r) return '';
    if (id === 'arm') {
      if (t.kind === 'city') {
        t.rec.tech = Math.round((t.rec.tech || 0) + 2);
        return '기술 ' + t.rec.tech + ' · 성의 병기가 세졌다';
      }
      t.rec.train = cl((t.rec.train || 0) + 2, 0, 100);
      var pw = (window.V35R && V35R.townPower) ? V35R.townPower(t.rec) : 0;
      return '훈련도 ' + t.rec.train + ' · 전력 ' + pw;
    }
    if (id === 'food') {
      /* v50: 한 번에 차는 양은 보유 병력과 농업 단계에 따라 조금씩 커진다 */
      var add = 20;
      try { if (window.V50 && V50.foodGain) add = V50.foodGain(t); } catch (e) { }
      addFood(t, add);
      return '군량 ' + V48.food(t) + ' · 모병 때 곡식 대신 먼저 나간다';
    }
    return '';
  }
  ACT.v48Over = function (id) {
    var r = overRow(id); if (!r) return;
    var t = target();
    if (!t) { toast('먼저 다스릴 땅을 맡아야 한다'); return; }
    var c = overCan(id);
    if (!c.ok) {
      toast(c.lack.map(function (x) { return V48.gname(x.g) + ' ' + x.n; }).join(' · ') + ' 모자란다');
      return;
    }
    var need = overNeed(id), took = [];
    for (var g in need) { var got = V46.take(g, need[g]); took.push(V48.gname(g) + ' ' + got); }
    var b = overBox(), k = t.key;
    if (!b[k]) b[k] = {};
    b[k][id] = (b[k][id] || 0) + 1;
    var res = '';
    try { res = applyOver(id, t, overLv(id)); } catch (e) { res = overEff(id, t); }
    try { if (window.V41 && V41.log) V41.log('영지 · ' + r.n + '에 ' + took.join(' · ') + '을 넣었다'); } catch (e) { }
    try { if (window.sfx) sfx('coin'); } catch (e) { }
    try { if (window.autoSave) autoSave(); } catch (e) { }
    try { closeModal(); } catch (e) { }
    toast(r.n + ' — ' + res);
    try { render(); } catch (e) { }
  };
  V48.overDlg = function (id) {
    var r = overRow(id); if (!r) return '';
    var t = target();
    if (!t) return '<h3>' + es(r.n) + '</h3><p class="lead">아직 다스리는 땅이 없다. 땅을 맡아야 재료를 넣을 곳이 생긴다.</p>' +
      '<button class="btn gold wide mt10" onclick="closeModal();go(\'realmrule\')">영지 다스리기로 간다</button>';
    var need = overNeed(id), rows = '';
    for (var g in need) {
      var h = V46.have(g), ok = h >= need[g];
      rows += '<div class="v46drow ' + (ok ? 'ok' : 'lack') + '"><span>' + es(V48.gname(g)) + '</span>' +
        '<b>' + need[g] + '</b><i>가진 것 ' + h + '</i></div>';
    }
    var c = overCan(id), lv = overLv(id);
    var take = '';
    for (var g2 in need) {
      var list = V46.haveDetail(g2), left = need[g2], got = [];
      for (var i = 0; i < list.length && left > 0; i++) {
        var n = Math.min(list[i].n, left); got.push(list[i].name + ' ' + n); left -= n;
      }
      take += '<div class="v47trow' + (left > 0 ? ' lack' : '') + '"><b>' + es(V48.gname(g2)) + '</b><span>' +
        (got.join(' · ') || '가진 것 없다') + '</span>' + (left > 0 ? '<s>' + left + '개 모자란다</s>' : '<s>이만큼 나간다</s>') + '</div>';
    }
    return '<h3>' + es(r.n) + ' — ' + es(t.name) + '</h3>' +
      '<p class="lead">' + es(r.d) + '</p>' +
      '<div class="small">' + (lv ? (lv + '번째 · ') : '') + '병력 상한이 가득 찼다 · 수는 그대로, 힘을 키운다</div>' +
      '<div class="v46dlist">' + rows + '</div>' +
      '<div class="v46deff">넣으면 · ' + es(overEff(id, t)) + '</div>' +
      (c.ok ? '' : '<div class="v46dlack">' + es(c.lack.map(function (x) { return V48.gname(x.g) + ' ' + x.n; }).join(' · ')) + ' 모자란다</div>') +
      '<div class="v47take"><div class="v47th">가방에서 나갈 것</div>' + take + '</div>' +
      '<div class="grid2 mt10">' +
      (c.ok ? '<button class="btn gold" onclick="A(\'v48Over\',\'' + id + '\')">넣는다</button>'
        : '<button class="btn ghost" onclick="closeModal()">재료를 더 모은다</button>') +
      '<button class="btn ghost" onclick="closeModal()">그만둔다</button></div>';
  };
  ACT.v48OverDlg = function (id) { modal(V48.overDlg(id)); };

  /* 영지 창 — 병력이 가득 찼을 때 두 길을 붙인다 */
  function overBlock() {
    var L = D().OVER || [], h = '<div class="v48over"><div class="v48oh"><b>병력이 상한에 찼다</b>' +
      '<span>남는 재료는 이렇게 쓴다</span></div>';
    L.forEach(function (r) {
      var need = overNeed(r.id), c = overCan(r.id), t = target();
      h += '<div class="v48orow' + (c.ok ? ' ready' : '') + '">' +
        '<div class="v48omain"><b>' + es(r.n) + ' <i>' + overLv(r.id) + '번</i></b>' +
        '<s>' + es(V48.needWords(need)) + ' → ' + es(overEff(r.id, t)) + '</s></div>' +
        (c.ok ? '<button class="btn sm gold" onclick="A(\'v48Over\',\'' + r.id + '\')">넣는다</button>'
          : '<button class="btn sm ghost" onclick="A(\'v48OverDlg\',\'' + r.id + '\')">모자란다</button>') +
        '</div>';
    });
    return h + '</div>';
  }
  /* 병력 줄에 쌓아 둔 군량을 적는다 — 상한이 늘면 곡식 대신 먼저 나간다 */
  function shapeFoodNote(sc) {
    var p = sc ? sc.querySelector('.v46put') : null;
    if (!p) return;
    var row = null;
    Array.prototype.forEach.call(p.querySelectorAll('.v46row'), function (x) {
      var b = x.querySelector('.v46rmain > b');
      if (b && /^병력/.test(b.textContent || '')) row = x;
    });
    if (!row) return;
    var f = V48.food(), em = row.querySelector('.v48food');
    if (f <= 0) { if (em && em.parentNode) em.parentNode.removeChild(em); return; }
    if (!em) {
      var main = row.querySelector('.v46rmain');
      if (!main) return;
      em = document.createElement('em');
      em.className = 'v48food';
      main.appendChild(em);
    }
    em.textContent = '군량 ' + f + ' · 모병 때 곡식 대신 먼저 나간다';
  }
  function shapeOver(sc) {
    var p = sc ? sc.querySelector('.v46put') : null;
    if (!p) return;
    var full = V48.overOpen();
    var box = p.querySelector('.v48over');
    if (!full) { if (box && box.parentNode) box.parentNode.removeChild(box); return; }
    if (box) return;
    var rows = p.querySelector('.v46rows');
    if (rows && rows.parentNode) rows.insertAdjacentHTML('afterend', overBlock());
    /* 병력 줄은 「상한이 찼다」로 조용히 적어 둔다 — 값과 「들어온다」는 지운다 */
    Array.prototype.forEach.call(p.querySelectorAll('.v46row'), function (x) {
      var b = x.querySelector('.v46rmain > b');
      if (!b || !/^병력/.test(b.textContent || '')) return;
      var line = x.querySelector('.v46rmain > s');
      if (line) line.innerHTML = '상한이 가득 찼다 → 남는 재료로 무장을 강화하거나 군량을 쌓는다';
      /* 단추는 감춘다 — 바로 아래 두 길이 그 자리를 대신한다 */
      Array.prototype.forEach.call(x.querySelectorAll('button'), function (bs) { bs.style.display = 'none'; });
    });
  }

  /* 병력 확인 창 — 막다른 길에서 두 갈래를 내민다 */
  function shapeTroopDlg() {
    var m = document.getElementById('modal');
    if (!m || !m.classList.contains('on')) return;
    if (!V48.overOpen()) return;
    if (m.querySelector('.v48odlg')) return;
    var note = m.querySelector('.v47cap') || m.querySelector('.v46dlack');
    if (note && /상한이 가득/.test(note.textContent || '')) note.textContent = '병력 상한이 가득 찼다 · 남는 재료는 아래 두 길로 돌린다';
    var host = note || m.querySelector('.v46deff');
    if (!host) return;
    var L = D().OVER || [], h = '<div class="v48odlg"><div class="v48oh"><b>그래도 쓸 곳은 있다</b><span>남는 재료를 이렇게 돌린다</span></div>';
    L.forEach(function (r) {
      var c = overCan(r.id);
      h += '<button class="v48oalt' + (c.ok ? ' ready' : '') + '" onclick="A(\'v48OverDlg\',\'' + r.id + '\')">' +
        '<b>' + es(r.n) + '</b><s>' + es(V48.needWords(overNeed(r.id))) + ' → ' + es(overEff(r.id, target())) + '</s></button>';
    });
    h += '</div>';
    host.insertAdjacentHTML('afterend', h);
  }

  /* ══ 3. 모자란 수량 — 결의 이름을 함께, 문구는 짧게 ══════════ */
  function shortNext(L) {
    if (!L || !L.next || !L.next.t) return;
    /* 병력이 상한에 찼으면 「병력을 올린다」는 막다른 길이다 — 남는 재료를 돌릴 두 길로 안내한다 */
    try {
      if (V48.overOpen()) {
        var rows = D().OVER || [], pick = rows[0];
        for (var i = 0; i < rows.length; i++) if (overCan(rows[i].id).ok) { pick = rows[i]; break; }
        if (pick) {
          L.next = {
            t: '병력이 상한에 찼다 · ' + (pick.id === 'arm' ? '남는 쇠·가죽으로 무장을 강화한다' : '남는 곡식으로 군량을 쌓는다'),
            btn: pick.n, fn: "A('v48OverDlg','" + pick.id + "')"
          };
          L.lack = null; L.put = null;
          return;
        }
      }
    } catch (e) { }
    if (L.lack && window.V47 && V47.near) {
      var q = V47.near();
      if (q && q.lack && q.lack.length) {
        var txt = q.lack.filter(function (x) { return x.n > 0; })
          .map(function (x) { return V48.gname(x.g) + ' ' + x.n + '개'; }).join(' · ');
        /* 시설 이름이 문장 안에서 이미 조사를 달고 있다 — 이름만 다시 붙인다 */
        var nm = q.n;
        var rest = String(L.next.t).split(' 더 모으면 ');
        var tail = rest.length > 1 ? rest[1] : '';
        tail = tail.replace(/\s*올릴 수 있다/, ' 올린다').replace(/\s*·\s*[^·]{1,14}$/, '');
        L.next.t = txt + ' 더 모으면 ' + (tail || (J(nm, '을') + ' 올린다'));
      }
      return;
    }
    if (L.put) {
      L.next.t = String(L.next.t).replace(/\s*·\s*[^·]{1,14}$/, '');
    }
  }
  try {
    if (window.V45 && V45.loop && !V45.loop.__v48) {
      var _loop48 = V45.loop;
      V45.loop = function () {
        var L = _loop48.apply(this, arguments);
        try { shortNext(L); } catch (e) { }
        return L;
      };
      V45.loop.__v48 = 1;
    }
  } catch (e) { }
  /* 모자란 것을 알리는 다른 문장도 결의 이름으로 (「쇠덩이 5」 → 「쇠 결(철광석·쇠덩이) 5」) */
  try {
    if (window.V46 && V46.can && !V46.can.__v48) {
      var _can48 = V46.can;
      V46.can = function (id) {
        var c = _can48.apply(this, arguments);
        try {
          if (c && c.lack && c.lack.length) {
            c.msg = c.lack.map(function (x) { return V48.gname(x.g) + ' ' + x.n; }).join(' · ') + ' 모자란다';
          } else if (c && !c.ok && /상한/.test(c.msg || '')) {
            c.msg = '병력 상한이 가득 찼다 · 아래 두 길 중 하나로 재료를 돌린다';
          }
        } catch (e) { }
        return c;
      };
      V46.can.__v48 = 1;
    }
  } catch (e) { }

  /* ══ 4. 군량 — 상한이 늘면 모병에 곡식 대신 먼저 나간다 ══════ */
  try {
    if (window.V46 && V46.need && !V46.need.__v48) {
      var _need48 = V46.need;
      V46.need = function (id) {
        var o = _need48.apply(this, arguments);
        try {
          if (id === 'troops' && o && o.grain && !V48._noFood) {
            var t = target(), f = V48.food(t);
            if (f > 0) {
              var use = Math.min(f, o.grain), out = {};
              for (var g in o) out[g] = o[g];
              out.grain = o.grain - use;
              if (out.grain <= 0) delete out.grain;
              return out;
            }
          }
        } catch (e) { }
        return o;
      };
      V46.need.__v48 = 1;
    }
  } catch (e) { }
  try {
    if (window.ACT && ACT.v46Put && !ACT.v46Put.__v48) {
      var _put48 = ACT.v46Put;
      ACT.v46Put = function (id) {
        var used = 0;
        try {
          if (id === 'troops') {
            V48._noFood = 1;
            var raw = V46.need('troops');
            V48._noFood = 0;
            var cur = V46.need('troops');
            used = Math.max(0, (raw.grain || 0) - (cur.grain || 0));
          }
        } catch (e) { V48._noFood = 0; }
        var r = _put48.apply(this, arguments);
        try { if (used > 0) takeFood(target(), used); } catch (e) { }
        return r;
      };
      ACT.v46Put.__v48 = 1;
    }
  } catch (e) { }

  /* ══ 5. 세 결 — 자리마다 다르게 산다 ═════════════════════════ */
  function spec() { try { return (window.V45 && V45.armorSpec) ? V45.armorSpec() : null; } catch (e) { return null; } }
  V48.row = function () { var a = spec(); if (!a) return null; return (D().ARMOR3 || {})[a.spec] || null; };
  V48.hpK = function () { var r = V48.row(); return (r && r.hpK) ? r.hpK : 1; };
  V48.firstK = function () { var r = V48.row(); return (r && r.firstK) ? r.firstK : 1; };
  V48.dmgK = function () { var r = V48.row(); return (r && r.dmgK) ? r.dmgK : 1; };
  V48.regen = function () { var r = V48.row(); return (r && r.regen) ? r.regen : 0; };
  /* 버티는 결 — 최대 체력이 오른다 */
  try {
    if (window.hpMax && !window.hpMax.__v48) {
      var _hp48 = window.hpMax;
      window.hpMax = function () {
        var v = _hp48.apply(this, arguments) || 0;
        try { var k = V48.hpK(); if (k !== 1) v = Math.round(v * k); } catch (e) { }
        return v;
      };
      window.hpMax.__v48 = 1;
    }
  } catch (e) { }
  /* 버티는 결 — 전투 첫 세 수에 매 수 조금씩 되찾는다 */
  try {
    if (window.endRound && !window.endRound.__v48) {
      var _er48 = window.endRound;
      window.endRound = function () {
        var B = window.UI && UI.battle;
        var r = _er48.apply(this, arguments);
        try {
          if (B && !B.done && G.hp > 0 && V48.regen() > 0) {
            var rw = V48.row() || {};
            if ((B.round || 0) <= (rw.regenRounds || 3)) {
              var h = Math.max(1, Math.round(hpMax() * V48.regen()));
              if (G.hp < hpMax()) {
                G.hp = Math.min(hpMax(), G.hp + h);
                try { pushLog('버티는 결 — 숨을 고르며 ' + h + '을 되찾는다.', 'sys'); } catch (e) { }
                try { render(); } catch (e) { }
              }
            }
          }
        } catch (e) { }
        return r;
      };
      window.endRound.__v48 = 1;
    }
  } catch (e) { }
  /* 가벼운 결 — 첫 수를 먼저 친다 */
  try {
    if (window.playerDmg && !window.playerDmg.__v48) {
      var _pd48 = window.playerDmg;
      window.playerDmg = function () {
        var o = _pd48.apply(this, arguments);
        try {
          var B = window.UI && UI.battle;
          var k = V48.firstK(), dk = V48.dmgK();
          if (dk !== 1 && o && o.d > 0) o.d = Math.round(o.d * dk);
          if (k !== 1 && o && o.d > 0 && B && (B.round || 0) === 0) {
            o.d = Math.round(o.d * k);
            o.first = 1;
            if (!B.__v48first) {
              B.__v48first = 1;
              try { pushLog('가벼운 결 — 몸이 먼저 움직인다. 첫 수가 세다.', 'sys'); } catch (e) { }
            }
          }
        } catch (e) { }
        return o;
      };
      window.playerDmg.__v48 = 1;
    }
  } catch (e) { }

  /* ══ 6. 상단 띠 — 길라잡이를 하는 동안은 한결 조용하게 ════════ */
  function guideOn() {
    try { var g = G && G.v42guide; return !!(g && !g.done); } catch (e) { return false; }
  }
  function calmRibbon(sc) {
    if (!(D().RIBBON || {}).calm) return;
    var loop = sc ? sc.querySelector('.v45loop') : null;
    if (!loop) return;
    if (guideOn()) loop.classList.add('v48calm');
    else loop.classList.remove('v48calm');
  }

  /* ══ 7. 화면이 다 선 뒤 ═════════════════════════════════════ */
  V48.after = function () {
    var sc = document.getElementById('screen');
    if (!sc || !window.G || !G.name) return;
    try { calmRibbon(sc); } catch (e) { }
    try { shapeOver(sc); } catch (e) { }
    try { shapeFoodNote(sc); } catch (e) { }
    try { shapeTroopDlg(); } catch (e) { }
  };
  try {
    var _render48 = window.render;
    window.render = function () {
      var r = _render48.apply(this, arguments);
      try { V48.after(); } catch (e) { }
      return r;
    };
  } catch (e) { }
  try {
    if (window.ACT && ACT.v46PutDlg && !ACT.v46PutDlg.__v48) {
      var _dlg48 = ACT.v46PutDlg;
      ACT.v46PutDlg = function (id) {
        var r = _dlg48.apply(this, arguments);
        try { if (id === 'troops') shapeTroopDlg(); } catch (e) { }
        return r;
      };
      ACT.v46PutDlg.__v48 = 1;
    }
  } catch (e) { }

  /* ══ 8. 검사에 답한다 ═══════════════════════════════════════ */
  V48.facts = function () {
    var r = V48.row(), t = target();
    var sc = document.getElementById('screen');
    return {
      on: !!(window.V48D && V48D.OVER && V48D.ARMOR3 && V48D.GW),
      ver: V48.VER,
      gname: { iron: V48.gname('iron'), wood: V48.gname('wood'), grain: V48.gname('grain') },
      over: {
        open: V48.overOpen(), headroom: (window.V47 ? V47.headroom() : null),
        rows: sc ? sc.querySelectorAll('.v48over .v48orow').length : 0,
        need: { arm: overNeed('arm'), food: overNeed('food') },
        lv: { arm: overLv('arm'), food: overLv('food') },
        food: V48.food(t)
      },
      armor: r ? { spec: (spec() || {}).spec, pierce: r.pierce, hpK: V48.hpK(), regen: V48.regen(), firstK: V48.firstK(),
        dotK: (window.V47 ? V47.dotK() : null), evade: (window.V47 ? V47.evade() : null), stamK: (window.V47 ? V47.stamK() : null) } : null,
      hp: { max: (window.hpMax ? hpMax() : null), cur: (window.G ? G.hp : null) },
      calm: !!(sc && sc.querySelector('.v45loop.v48calm')),
      next: (function () { try { var L = V45.loop(); return L && L.next ? { t: L.next.t, btn: L.next.btn } : null; } catch (e) { return null; } })()
    };
  };
  V48.tick = function () { if (V48.quiet) return; };
  window.V48 = V48;
})();
