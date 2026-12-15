/* ── v44 · 2: 야영의 사람들 — 성품과 고향이 말투에 배어든다 ───────
   같은 직업의 동료라도 성품(대범함·신중함·욕심·의리)과 고향이 다르면
   이야기를 꺼내는 말버릇, 마치는 한마디, 부딪혔을 때의 태도가 달라진다.
   v43의 이야기·부딪힘·화해 값은 그대로 두고 그 위에 사람의 결을 얹는다. */
(function () {
  'use strict';
  var V44 = window.V44 = window.V44 || {};
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function hash(s) {
    s = String(s || '');
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; }
    /* 끝을 한 번 섞는다 — 짧은 이름이 비슷한 자리에 몰리지 않게 */
    h = (h ^ (h >>> 16)) >>> 0;
    h = Math.imul(h, 2246822507) >>> 0;
    h = (h ^ (h >>> 13)) >>> 0;
    h = Math.imul(h, 3266489909) >>> 0;
    return (h ^ (h >>> 16)) >>> 0;
  }
  function S() {
    if (!window.G) return null;
    if (!G.v44camp) G.v44camp = { d: {} };
    if (!G.v44camp.d) G.v44camp.d = {};
    return G.v44camp;
  }
  function D() { return (window.V44D) || {}; }
  V44.temperOf = function (cid) {
    var L = D().TEMPER_IDS || ['bold', 'wary', 'greedy', 'loyal'];
    var h = hash('temper:' + cid);
    return L[h % L.length];
  };
  V44.homeOf = function (cid) {
    var L = D().HOMES || [{ n: '어딘가', line: '' }];
    return L[hash('home:' + cid) % L.length];
  };
  V44.temper = function (cid) { return (D().TEMPERS || {})[V44.temperOf(cid)] || { n: '평범함', d: '' }; };
  function fill(s, name) { return String(s || '').replace(/\{A\}/g, name); }
  function nameOf(cid) { try { return (window.COMPS && COMPS[cid] && COMPS[cid].name) || cid; } catch (e) { return cid; } }
  function modalEl() { var m = document.getElementById('modal'); return (m && m.classList.contains('on')) ? m : null; }

  /* ══ 1. 이야기 창에 성품·고향을 얹는다 ═══════════════════ */
  V44.decorateTale = function (cid) {
    var md = modalEl(); if (!md) return false;
    if (!/불가의 이야기/.test(md.innerText || '')) return false;
    if (md.querySelector('.v44tline')) return true;
    var nm = nameOf(cid), T = V44.temper(cid), H = V44.homeOf(cid);
    var head = md.querySelector('div.small');
    var line = document.createElement('div');
    line.className = 'v44tline';
    line.innerHTML = '<i>성품 ' + es(T.n) + '</i><i>고향 ' + es(H.n) + '</i>' +
      '<s>' + es(T.d || '') + '</s>';
    if (head && head.parentNode) head.parentNode.insertBefore(line, head.nextSibling);
    else md.insertBefore(line, md.firstChild);
    var lead = md.querySelector('p.lead');
    if (lead && lead.parentNode) {
      var o = document.createElement('p'); o.className = 'lead v44open';
      o.textContent = fill(T.open, nm);
      lead.parentNode.insertBefore(o, lead);
      var c2 = document.createElement('p'); c2.className = 'lead v44close';
      c2.textContent = fill(T.close, nm);
      lead.parentNode.insertBefore(c2, lead.nextSibling);
      /* 첫 이야기에는 고향 이야기를 한 줄 곁들인다 */
      try {
        var s = window.G && G.v43camp;
        var d = s && s.tales ? (s.tales[cid] || 0) : 1;
        if (d <= 1 && H.line) {
          var hp = document.createElement('p'); hp.className = 'small v44home';
          hp.textContent = '고향 · ' + H.n + ' — ' + H.line;
          c2.parentNode.insertBefore(hp, c2.nextSibling);
        }
      } catch (e) { }
    }
    /* 성품이 값에 배어든다 — 한 이야기마다 한 번만 */
    var s2 = S();
    var told = 0;
    try { told = (G.v43camp.tales[cid] || 0); } catch (e) { }
    if (s2 && (s2.d[cid] || 0) !== told) {
      s2.d[cid] = told;
      var rows = [];
      var extraTrust = Math.round(9 * ((T.trust || 1) - 1));
      if (extraTrust) {
        try {
          if (!G.v43camp.regard) G.v43camp.regard = {};
          G.v43camp.regard[cid] = cl((G.v43camp.regard[cid] == null ? 30 : G.v43camp.regard[cid]) + extraTrust, 0, 100);
          rows.push(['성품값', '신뢰 ' + (extraTrust > 0 ? '+' : '') + extraTrust]);
        } catch (e) { }
      }
      if (T.gold) {
        try { gold(T.gold); rows.push(['성품값', '금화 +' + T.gold]); } catch (e) { }
      }
      if (T.morale) {
        try {
          if (!G.v44camp.morale) G.v44camp.morale = 0;
          G.v44camp.morale = cl(G.v44camp.morale + T.morale, 0, 12);
          rows.push(['성품값', '다음 싸움 사기 +' + T.morale]);
        } catch (e) { }
      }
      if (V44.temperOf(cid) === 'loyal') {
        try {
          if (!G.bond) G.bond = {};
          if (!G.bond[cid]) G.bond[cid] = { n: 0, since: (G.day || 1), asked: 0, told: 0 };
          G.bond[cid].n = Math.max(0, (G.bond[cid].n || 0) + 1);
          rows.push(['성품값', '친함 +1']);
        } catch (e) { }
      }
      if (rows.length) {
        var box = document.createElement('div');
        box.className = 'v44trows';
        box.innerHTML = rows.map(function (r) { return '<div class="v41rrow"><span>' + es(r[0]) + '</span><b>' + es(r[1]) + '</b></div>'; }).join('');
        var btn = md.querySelector('button.btn');
        if (btn && btn.parentNode) btn.parentNode.insertBefore(box, btn);
        else md.appendChild(box);
      }
    }
    return true;
  };
  try {
    if (window.ACT && ACT.v43Tale && !ACT.v43Tale.__v44) {
      var _tale = ACT.v43Tale;
      ACT.v43Tale = function (cid) {
        var r = _tale.apply(this, arguments);
        try { V44.decorateTale(cid); } catch (e) { }
        return r;
      };
      ACT.v43Tale.__v44 = 1;
    }
  } catch (e) { }

  /* ══ 2. 부딪힘 — 두 사람의 성품이 말에 드러난다 ═══════════ */
  V44.decorateClash = function () {
    var md = modalEl(); if (!md) return false;
    if (!/불가의 부딪힘/.test(md.innerText || '')) return false;
    if (md.querySelector('.v44clashline')) return true;
    var pr = (window.V43 && V43._clash && V43._clash.pr) || null;
    if (!pr) return false;
    var A = pr[0], Bn = pr[1];
    var TA = V44.temper(A.id), TB = V44.temper(Bn.id);
    var d = document.createElement('div');
    d.className = 'v44clashline';
    d.innerHTML = '<div class="v44cwho"><b>' + es(A.name) + '</b><i>' + es(TA.n) + ' · ' + es(V44.homeOf(A.id).n) + '</i></div>' +
      '<div class="small">' + es(fill(TA.clash, A.name)) + '</div>' +
      '<div class="v44cwho"><b>' + es(Bn.name) + '</b><i>' + es(TB.n) + ' · ' + es(V44.homeOf(Bn.id).n) + '</i></div>' +
      '<div class="small">' + es(fill(TB.clash, Bn.name)) + '</div>';
    var lead = md.querySelector('p.lead');
    if (lead && lead.parentNode) lead.parentNode.insertBefore(d, lead.nextSibling);
    else md.appendChild(d);
    return true;
  };
  try {
    if (window.ACT && ACT.v43Clash && !ACT.v43Clash.__v44) {
      var _cl = ACT.v43Clash;
      ACT.v43Clash = function () {
        var r = _cl.apply(this, arguments);
        try { V44.decorateClash(); } catch (e) { }
        return r;
      };
      ACT.v43Clash.__v44 = 1;
    }
    if (window.ACT && ACT.v43ClashPick && !ACT.v43ClashPick.__v44) {
      var _cp = ACT.v43ClashPick;
      ACT.v43ClashPick = function (i) {
        var r = _cp.apply(this, arguments);
        try { V44.clashAfter(i); } catch (e) { }
        return r;
      };
      ACT.v43ClashPick.__v44 = 1;
    }
  } catch (e) { }
  V44.clashAfter = function (i) {
    var md = modalEl(); if (!md) return;
    if (md.querySelector('.v44after')) return;
    var pr = (window.V43 && V43._clash && V43._clash.pr) || null;
    var st = window.G && G.v43camp && G.v43camp.lastClash;
    var a = st && st.a, b = st && st.b;
    if (!a || !b) return;
    var TA = V44.temper(a), TB = V44.temper(b);
    var who = i === 0 ? null : (i === 1 ? TA : (i === 2 ? TB : null));
    var txt;
    if (i === 0) {
      txt = '두 사람 다 고개를 끄덕였다. ' + TA.n + ' 쪽은 ' + (TA.n === '욕심' ? '값을 조금 더 부르고 싶어 했지만' : '생각보다 빨리 접었고') +
        ', ' + TB.n + ' 쪽은 ' + (TB.n === '의리' ? '한 번 더 확인하고 싶어 했다.' : '말없이 불 쪽으로 돌아섰다.');
    } else if (i === 3) {
      txt = '아무도 편들지 않았다. ' + TA.n + ' 쪽과 ' + TB.n + ' 쪽 모두 불에서 조금씩 물러났다.';
    } else {
      var w = who || TA;
      txt = (w.n === '욕심' ? '값을 먼저 셈한 쪽이 이겼다.' : w.n === '의리' ? '한 번 정한 편을 끝까지 미는 쪽이 이겼다.' :
        w.n === '대범함' ? '먼저 나선 쪽의 말이 불을 덮었다.' : '한 발 물러선 쪽이 말을 골랐다.');
    }
    var d = document.createElement('div');
    d.className = 'small v44after';
    d.textContent = txt;
    var row = md.querySelector('.v41rrow');
    if (row && row.parentNode) row.parentNode.insertBefore(d, row);
    else md.appendChild(d);
  };
  /* 화해의 자리에도 두 사람의 결을 한 줄 */
  try {
    if (window.ACT && ACT.v43Reconcile && !ACT.v43Reconcile.__v44) {
      var _rc = ACT.v43Reconcile;
      ACT.v43Reconcile = function () {
        var r = _rc.apply(this, arguments);
        try {
          var md = modalEl();
          if (md && !md.querySelector('.v44rec')) {
            var pr = (window.V43 && V43._clash && V43._clash.pr) || null;
            var st = window.G && G.v43camp && G.v43camp.lastClash;
            var a = (st && st.a) || (pr && pr[0].id), b = (st && st.b) || (pr && pr[1].id);
            if (a && b) {
              var TA = V44.temper(a), TB = V44.temper(b);
              var d2 = document.createElement('div');
              d2.className = 'small v44rec';
              d2.textContent = V44.homeOf(a).n + '에서 온 ' + nameOf(a) + '와 ' + V44.homeOf(b).n + '에서 온 ' + nameOf(b) +
                ' — ' + TA.n + '과 ' + TB.n + '이 한 불 앞에 앉았다.';
              var lead = md.querySelector('p.lead');
              if (lead && lead.parentNode) lead.parentNode.insertBefore(d2, lead.nextSibling);
              else md.appendChild(d2);
            }
          }
        } catch (e) { }
        return r;
      };
      ACT.v43Reconcile.__v44 = 1;
    }
  } catch (e) { }

  /* ══ 3. 야영 카드에 성품·고향을 적는다 ═══════════════════ */
  V44.markCards = function (sc) {
    sc = sc || document.getElementById('screen');
    if (!sc) return 0;
    var cards = sc.querySelectorAll('.v43ccard');
    var n = 0;
    Array.prototype.forEach.call(cards, function (c) {
      if (c.querySelector('.v44who')) return;
      var b = c.querySelector('b');
      if (!b) return;
      var nm = String(b.textContent || '').trim();
      var cid = null;
      try {
        (G.party || []).forEach(function (id) { if (window.COMPS && COMPS[id] && COMPS[id].name === nm) cid = id; });
      } catch (e) { }
      if (!cid) return;
      var T = V44.temper(cid), H = V44.homeOf(cid);
      var d = document.createElement('div');
      d.className = 'v44who';
      d.innerHTML = '<i>' + es(T.n) + '</i><i>' + es(H.n) + '</i>';
      var row = c.querySelector('.row.between');
      if (row && row.parentNode) row.parentNode.insertBefore(d, row.nextSibling);
      else c.insertBefore(d, c.firstChild);
      n++;
    });
    return n;
  };
  try {
    if (window.VIEWS && VIEWS.tent && !VIEWS.tent.__v44) {
      var _tent = VIEWS.tent;
      VIEWS.tent = function () {
        var r = _tent.apply(this, arguments);
        try { V44.markCards(document.getElementById('screen')); } catch (e) { }
        return r;
      };
      VIEWS.tent.__v44 = 1;
    }
  } catch (e) { }

  /* ══ 4. 성품이 다음 싸움 사기에도 조금 붙는다 ════════════ */
  try {
    if (window.startBattle && !startBattle.__v44camp) {
      var _sb = window.startBattle;
      window.startBattle = function () {
        var r = _sb.apply(this, arguments);
        try {
          var m = (window.G && G.v44camp && G.v44camp.morale) || 0;
          if (m && UI.battle && UI.battle.allies) {
            UI.battle.allies.forEach(function (a) { if (a.kind === 'comp') a.morale = cl((a.morale == null ? 70 : a.morale) + m, 0, 100); });
          }
        } catch (e) { }
        return r;
      };
      startBattle.__v44camp = 1;
    }
  } catch (e) { }

  /* ══ 5. 검사용 ═══════════════════════════════════════════ */
  V44.campFacts = function () {
    var out = { on: !!document.querySelector('.v44who'), cards: document.querySelectorAll('.v44who').length, people: [] };
    try {
      (G.party || []).forEach(function (cid) {
        if (!window.COMPS || !COMPS[cid]) return;
        var T = V44.temper(cid), H = V44.homeOf(cid);
        out.people.push({ id: cid, name: COMPS[cid].name, temper: T.n, temperId: V44.temperOf(cid), home: H.n, open: T.open, close: T.close });
      });
    } catch (e) { }
    out.taleLine = !!document.querySelector('.v44tline');
    out.open = !!document.querySelector('.v44open');
    out.close = !!document.querySelector('.v44close');
    out.clashLine = !!document.querySelector('.v44clashline');
    return out;
  };
  window.V44 = V44;
})();
