/* ── v36: 동료·적의 부상 ───────────────────────────────────────
   《배틀 브라더스》처럼 부상은 나만 앓지 않는다.
   · 동료도 크게 맞으면 부위에 상처가 남아 공격·방어·최대 체력이 줄고,
     약초로 감싸거나 여관에서 자면 낫는다. (전투가 끝나도 남는다)
   · 적도 둔기·날에 따라 갈비 멍·베인 상처·뼈 금이 남아 그 판에서
     공격·방어가 떨어지고, 이름표에 '다침'으로 보인다.
   · 성을 지키던 수비대가 부상을 안고 물러나면 나흘 동안 그 성의 방어가 낮다. */
(function () {
  'use strict';
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function chance(p) { return Math.random() < p; }
  function day() { return (window.G && G.day) || 1; }
  function J(n, k) { try { return window.josa ? josa(n, k) : n + (k || ''); } catch (e) { return n + (k || ''); } }

  var V36 = window.V36 = window.V36 || {};
  function S() {
    if (!window.G) return null;
    if (!G.v36) G.v36 = {};
    if (!G.v36.allyInj) G.v36.allyInj = {};
    return G.v36;
  }
  var INJ = {
    '삐끗함': { sev: 1, pen: { atk: 0, def: -1, hp: 0 }, part: ['왼발목', '오른발목', '무릎'], treat: '발목을 붙잡고 잠시 앉아 있어야 한다', blunt: 0 },
    '베인 상처': { sev: 1, pen: { atk: -1, def: 0, hp: 0 }, part: ['왼팔', '오른팔', '옆구리'], treat: '피를 닦고 약초를 붙인다', blunt: 0 },
    '갈비 멍': { sev: 2, pen: { atk: -1, def: -2, hp: -.06 }, part: ['오른쪽 갈비', '왼쪽 갈비', '등'], treat: '숨을 깊게 쉬면 갈비가 욱신거린다', blunt: 1 },
    '깊은 상처': { sev: 2, pen: { atk: -2, def: -1, hp: -.08 }, part: ['허벅지', '어깨', '이마'], treat: '상처가 벌어져 피가 스민다', blunt: 0 },
    '뼈 금': { sev: 3, pen: { atk: -2, def: -2, hp: -.14 }, part: ['왼팔', '오른다리', '갈비'], treat: '뼈가 갈라진 듯 아프다 · 오래 쉬어야 한다', blunt: 1 }
  };
  V36.injKinds = function () { return Object.keys(INJ); };

  /* ── 동료 부상 ─────────────────────────────────────── */
  function listOf(cid) {
    var s = S(); if (!s) return [];
    if (!s.allyInj[cid]) s.allyInj[cid] = [];
    return s.allyInj[cid];
  }
  V36.allyInjOf = function (cid) { return listOf(cid).map(function (x) { return { kind: x.kind, part: x.part, sev: x.sev, day: x.day, why: x.why }; }); };
  V36.allyPen = function (cid) {
    var o = { atk: 0, def: 0, hpPct: 0 };
    listOf(cid).forEach(function (x) {
      var p = x.pen || {};
      o.atk += p.atk || 0; o.def += p.def || 0; o.hpPct += p.hp || 0;
    });
    return o;
  };
  function addAllyInjury(cid, kind, why) {
    if (!cid) return null;
    var l = listOf(cid);
    var t = INJ[kind] || INJ['베인 상처'];
    if (l.length >= 2) return null;
    if (l.some(function (x) { return x.kind === kind; })) return null;
    var rec = { kind: kind, sev: t.sev, pen: t.pen, why: why || '', part: pick(t.part), day: day() };
    l.push(rec);
    return rec;
  }
  /* 다음 전투부터 동료의 능력치에 부상이 붙는다 */
  if (window.compStat && !window.compStat.__v36) {
    var _cs = window.compStat;
    window.compStat = function (id) {
      var o = _cs.apply(null, arguments);
      try {
        var p = V36.allyPen(id);
        if (p.atk) o.atk = Math.max(1, o.atk + p.atk);
        if (p.def) o.def = Math.max(0, o.def + p.def);
        if (p.hpPct) o.hp = Math.max(8, Math.round(o.hp * (1 + p.hpPct)));
      } catch (e) { }
      return o;
    };
    window.compStat.__v36 = 1;
  }

  /* ── 적 부상 ───────────────────────────────────────── */
  function foeKindFor(cat) {
    if (cat === 'blunt') return pick(['갈비 멍', '뼈 금']);
    if (cat === 'bite') return pick(['깊은 상처', '베인 상처']);
    return pick(['베인 상처', '깊은 상처', '삐끗함']);
  }
  function heroCat() {
    try {
      var it = window.ITEMS && G.equip ? ITEMS[G.equip.weapon] : null;
      var nm = String((it && it.name) || '');
      if (/망치|몽둥이|도끼|철퇴|방망이|곤봉/.test(nm)) return 'blunt';
      return 'blade';
    } catch (e) { return 'blade'; }
  }
  if (window.hurtFoe && !window.hurtFoe.__v36) {
    var _hurt = window.hurtFoe;
    window.hurtFoe = function (d) {
      var B = UI.battle;
      var f = B && B.foes ? B.foes[B.target || 0] : null;
      var hp0 = f ? f.hp : 0, mh = f ? f.maxHp : 1;
      var r = _hurt.apply(this, arguments);
      try {
        if (f && f.hp > 0 && !f.v36inj) {
          var lost = Math.max(0, hp0 - f.hp);
          if (lost >= mh * .2 && chance(.42)) {
            var cat = heroCat();
            var kind = foeKindFor(cat);
            f.v36inj = { kind: kind, part: pick(INJ[kind].part) };
            f.atk = Math.max(1, f.atk - 1);
            f.def = Math.max(0, f.def - 1);
            try { if (window.pushLog && UI.battle) pushLog('『' + f.name + '』의 ' + f.v36inj.part + '에 ' + kind + ' · 적의 손이 느려진다 (공격 -1 · 방어 -1)', 'sys'); } catch (e) { }
          }
        }
      } catch (e) { }
      return r;
    };
    window.hurtFoe.__v36 = 1;
  }

  /* ── 전투 중 동료가 크게 맞으면 부상 ─────────────────── */
  function moveFor(B, from, name) {
    var best = '';
    try {
      for (var i = from; i < B.log.length; i++) {
        var t = String(B.log[i].t || '');
        if (t.indexOf(name) < 0) continue;
        if (t.indexOf('피해를 입었다') < 0 && t.indexOf('피해') < 0) continue;
        var ix = t.indexOf('!');
        if (ix > 0) {
          var head = t.slice(0, ix);
          var px = head.lastIndexOf('의 ');
          if (px >= 0) best = head.slice(px + 2);
        }
      }
    } catch (e) { }
    return best;
  }
  function kindForMove(mv) {
    var n = String(mv || '');
    if (/몽둥이|망치|주먹|들이받|발길|꽁무니|바위|철퇴|방망이|몸통|발구르/.test(n)) return { cat: 'blunt', kind: pick(['갈비 멍', '뼈 금']) };
    if (/이빨|물어|송곳니|깨물|물기/.test(n)) return { cat: 'bite', kind: pick(['깊은 상처', '베인 상처']) };
    return { cat: 'blade', kind: pick(['베인 상처', '깊은 상처', '삐끗함']) };
  }
  var _enemy = window.enemyTurn;
  if (_enemy && !_enemy.__v36) {
    window.enemyTurn = function () {
      var B = UI.battle;
      try {
        if (B && !B.done && !B._v36w) {
          B._v36w = { from: B.log.length, hp: {} };
          (B.allies || []).forEach(function (a) { if (a.kind === 'comp') B._v36w.hp[a.id] = a.hp; });
        }
      } catch (e) { }
      return _enemy.apply(this, arguments);
    };
    window.enemyTurn.__v36 = 1;
  }
  var _endRound = window.endRound;
  if (_endRound && !_endRound.__v36) {
    window.endRound = function () {
      var B = UI.battle;
      try {
        var w = B && B._v36w;
        if (B && w) {
          B._v36w = null;
          (B.allies || []).forEach(function (a) {
            if (a.kind !== 'comp') return;
            var was = w.hp[a.id];
            if (was == null) return;
            var lost = was - a.hp;
            if (lost < Math.max(9, a.maxHp * .16)) return;
            var p = chance(lost >= a.maxHp * .32 ? .7 : .38);
            if (!p) return;
            var mv = moveFor(B, w.from, a.name);
            var k = kindForMove(mv);
            var rec = addAllyInjury(a.id, k.kind, mv ? '적의 ' + mv + '에' : '전장에서');
            if (!rec) return;
            a.atk = Math.max(1, a.atk - 1);
            a.def = Math.max(0, a.def - 1);
            a.v36inj = (a.v36inj || 0) + 1;
            try { pushLog(J(a.name, '의') + ' ' + rec.part + '에 ' + rec.kind + ' · 동료가 다쳤다', 'sys'); } catch (e) { }
          });
        }
      } catch (e) { }
      return _endRound.apply(this, arguments);
    };
    window.endRound.__v36 = 1;
  }

  /* ── 이름표·전장 표시 ───────────────────────────────── */
  try {
    if (window.V33 && V33.plateHtml && !V33.plateHtml.__v36) {
      var _pl = V33.plateHtml;
      V33.plateHtml = function (f) {
        var h = _pl.apply(this, arguments);
        try { if (f && f.v36inj) h += '<i class="v36foe" title="다침">다침</i>'; } catch (e) { }
        return h;
      };
      V33.plateHtml.__v36 = 1;
    }
  } catch (e) { }
  if (window.TAC && TAC.afterLayout && !TAC.afterLayout.__v36hurt) {
    var _after = TAC.afterLayout;
    TAC.afterLayout = function (sc, b) {
      var r = _after.apply(this, arguments);
      try {
        if (!b || b.done) return r;
        /* 동료 이름표에 '· 다침' */
        var units = sc.querySelectorAll('.btl2 .bunits .unit.ally:not(.me)');
        Array.prototype.forEach.call(units, function (u, i) {
          var a = (b.allies || [])[i];
          var old = u.querySelector('.v36hurt'); if (old) old.parentNode.removeChild(old);
          if (!a || a.kind !== 'comp' || !a.v36inj) return;
          var k = document.createElement('i');
          k.className = 'v36hurt';
          k.textContent = '· 다침';
          var nm = u.querySelector('.untop') || u.querySelector('.unm');
          if (nm) nm.appendChild(k); else u.appendChild(k);
        });
        /* 전장 아래 칩: 동료 부상 수 · 적 부상 수 */
        var st = sc.querySelector('.btl2 .tacstat');
        if (st) {
          var had = st.querySelector('.v36chip'); if (had) had.parentNode.removeChild(had);
          var nA = (b.allies || []).filter(function (a) { return a.v36inj; }).length;
          var nF = (b.foes || []).filter(function (f) { return f.v36inj; }).length;
          if (nA || nF) {
            var i2 = document.createElement('i');
            i2.className = 'v32chip v36chip hurt';
            i2.textContent = (nA ? '동료 부상 ' + nA : '') + (nA && nF ? ' · ' : '') + (nF ? '적 부상 ' + nF : '');
            st.appendChild(i2);
            if (window.V35 && V35.fitChips) V35.fitChips(sc);
          }
        }
      } catch (e) { }
      return r;
    };
    TAC.afterLayout.__v36hurt = 1;
  }

  /* ── 치료: 약초로 감싼다 ─────────────────────────────── */
  V36.treatAlly = function (cid, idx) {
    var l = listOf(cid), rec = l[idx];
    if (!rec) { toast('치료할 부상이 없다'); return false; }
    var need = rec.sev >= 3 ? 3 : 2;
    if ((G.bag.herb || 0) < need) { toast('약초 ' + need + '줌이 필요하다 · 가진 약초 ' + (G.bag.herb || 0)); return false; }
    takeItem('herb', need);
    l.splice(idx, 1);
    try { advance(2); } catch (e) { }
    var nm = '';
    try { nm = (window.COMPS && COMPS[cid] && COMPS[cid].name) || cid; } catch (e) { nm = cid; }
    toast(nm + '의 ' + rec.part + '의 ' + rec.kind + '을 약초로 감쌌다 · 나았다');
    try { if (window.deed) deed('good', 1); } catch (e) { }
    try { render(); } catch (e) { }
    return true;
  };
  V36.treatAll = function () {
    var s = S(), did = 0;
    if (!s) return did;
    Object.keys(s.allyInj || {}).forEach(function (cid) {
      var l = s.allyInj[cid];
      while (l.length && (G.bag.herb || 0) >= (l[0].sev >= 3 ? 3 : 2)) {
        var need = l[0].sev >= 3 ? 3 : 2;
        takeItem('herb', need);
        l.shift(); did++;
      }
    });
    if (did) { try { advance(2); } catch (e) { } toast('약초로 동료의 부상을 ' + did + '곳 감쌌다'); render(); }
    else toast('약초가 모자라거나 치료할 부상이 없다');
    return did;
  };

  /* 날이 지나면 저절로 아문다 */
  if (window.newDay && !window.newDay.__v36hurt) {
    var _nd = window.newDay;
    window.newDay = function () {
      var r = _nd.apply(this, arguments);
      try {
        var s = S(), healed = [];
        Object.keys(s.allyInj || {}).forEach(function (cid) {
          var keep = [];
          s.allyInj[cid].forEach(function (x) {
            var lim = x.sev >= 3 ? 7 : x.sev === 2 ? 5 : 3;
            if (day() - (x.day || day()) >= lim) { healed.push(x.kind); return; }
            keep.push(x);
          });
          s.allyInj[cid] = keep;
        });
        if (healed.length) toast('동료의 부상이 아물었다 · ' + healed.join(' · '));
        /* 적 수비대 부상도 날이 지나면 낫는다 */
        if (s.defHurt) Object.keys(s.defHurt).forEach(function (k) { if (s.defHurt[k] < G.day) delete s.defHurt[k]; });
      } catch (e) { }
      return r;
    };
    window.newDay.__v36hurt = 1;
  }

  /* 상태 창에 동료의 부상 */
  function allyHtml() {
    var s = S(); if (!s) return '';
    var rows = [];
    Object.keys(s.allyInj || {}).forEach(function (cid) {
      var l = s.allyInj[cid] || []; if (!l.length) return;
      var nm = cid;
      try { nm = (window.COMPS && COMPS[cid] && COMPS[cid].name) || cid; } catch (e) { }
      var pen = V36.allyPen(cid), pt = [];
      if (pen.atk) pt.push('공격 ' + pen.atk);
      if (pen.def) pt.push('방어 ' + pen.def);
      if (pen.hpPct) pt.push('최대 체력 ' + Math.round(pen.hpPct * 100) + '%');
      rows.push('<div class="v36arow"><b>' + es(nm) + '</b> <span class="small">' + l.map(function (x) { return es(x.part) + '의 ' + es(x.kind); }).join(' · ') + '</span>' +
        (pt.length ? '<div class="small">' + pt.join(' · ') + ' · 약초로 감싸면 낫는다</div>' : '') +
        '<div class="v36aacts">' + l.map(function (x, i) {
          var need = x.sev >= 3 ? 3 : 2;
          return '<button class="btn sm ' + ((G.bag.herb || 0) >= need ? 'gold' : 'ghost') + '" onclick="V36.treatAlly(\'' + cid + '\',' + i + ')">약초 ' + need + '줌</button>';
        }).join('') + '</div></div>');
    });
    var h = '<div class="card v36ally"><h3>동료의 부상</h3>';
    if (!rows.length) h += '<div class="small">동료 중 다친 이가 없다. 크게 맞으면 동료도 상처를 안는다.</div>';
    else {
      h += '<div class="small mb6">전투가 끝나도 남는다 · 약초로 감싸거나 여관에서 자면 낫는다</div>' + rows.join('');
      if ((G.bag.herb || 0) > 1) h += '<button class="btn sm wide mt6" onclick="V36.treatAll()">약초로 모두 감싼다 (가진 약초 ' + (G.bag.herb || 0) + ')</button>';
    }
    h += '</div>';
    return h;
  }
  try {
    var _status = VIEWS.status;
    if (_status && !_status.__v36) {
      VIEWS.status = function (sc) {
        var r = _status.apply(this, arguments);
        try {
          var host = sc.querySelector('.v34inj') || sc.querySelector('.pad .card');
          if (host && !sc.querySelector('.v36ally')) host.insertAdjacentHTML('afterend', allyHtml());
        } catch (e) { }
        return r;
      };
      VIEWS.status.__v36 = 1;
    }
  } catch (e) { }

  V36.hurtFacts = function () {
    var s = S();
    var out = { ally: {}, foe: [] };
    Object.keys((s && s.allyInj) || {}).forEach(function (k) { if (s.allyInj[k].length) out.ally[k] = V36.allyInjOf(k); });
    try {
      var b = UI.battle;
      out.foe = b && b.foes ? b.foes.filter(function (f) { return f.v36inj; }).map(function (f) { return { name: f.name, kind: f.v36inj.kind, atk: f.atk, def: f.def }; }) : [];
    } catch (e) { }
    return out;
  };
  window.V36 = V36;
})();
