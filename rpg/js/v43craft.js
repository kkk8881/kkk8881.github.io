/* ── v43 · 4: 대장장이의 명작 제작 확장 ────────────────────────
   한 번 납품하면 끝나는 다섯 주문(의뢰)과 달리, 이 자리는 재료가 있는 한
   도끼·창·활·지팡이·방어구를 계속 벼린다. 품이 88을 넘으면 명품으로 남고,
   같은 물건이 가방에 쌓여 손에 쥐면 그림에도 그대로 들린다. */
(function () {
  'use strict';
  var V43 = window.V43 = window.V43 || {};
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(n) { return Math.round(n || 0).toLocaleString('ko-KR'); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function W() { return (window.G && G.v41 && G.v41.smith) || null; }
  function C() {
    if (!G) return null;
    if (!G.v43craft) G.v43craft = { made: {}, best: {}, cur: null, log: [], orders: 0 };
    var c = G.v43craft;
    if (!c.made) c.made = {};
    if (!c.best) c.best = {};
    if (!c.log) c.log = [];
    return c;
  }
  function workById(id) { var L = (window.V43D && V43D.WORK) || []; for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return null; }

  /* ══ 1. 물건을 세상에 올린다 ═══════════════════════════════ */
  function register() {
    if (!window.IT || !window.ITEMS) return;
    ((window.V43D && V43D.WORK) || []).forEach(function (g) {
      if (ITEMS[g.id]) return;
      IT({
        id: g.id, name: g.n, kind: g.kind, price: g.price, sell: Math.round(g.price * .45),
        atk: g.atk || 0, def: g.def || 0, agi: g.agi || 0, range: g.range || 0,
        mp: g.mp || 0, hp: g.kind === '방어구' ? (g.def || 0) * 2 : 0,
        desc: g.desc, cat: g.cat, gear: 1, v43make: g.id
      });
    });
  }
  register();

  /* ══ 2. 벼리기 ═══════════════════════════════════════════ */
  V43.rankOfSmith = function () { try { return V41.rankOf('smith').i; } catch (e) { return 0; } };
  V43.needOf = function (g) {
    var lack = null;
    Object.keys(g.need).forEach(function (k) {
      if ((G.bag[k] || 0) < g.need[k] && !lack) lack = k;
    });
    return lack;
  };
  ACT.v43WorkStart = function (id) {
    var g = workById(id); if (!g) return;
    if (!W()) { toast('아직 대장간이 없다'); return; }
    if (V43.rankOfSmith() < g.rank) { toast('아직 그 벼림을 맡지 못한다 · 대장장이 계급이 모자란다'); return; }
    var lack = V43.needOf(g);
    if (lack) { toast((ITEMS[lack] ? ITEMS[lack].name : '재료') + '이(가) 모자란다'); return; }
    if (!V41.hand(1)) return;
    Object.keys(g.need).forEach(function (k) { takeItem(k, g.need[k]); });
    var steps = [];
    var ring = (window.V43D && V43D.RING) || [['쇠가 가늘게 떨린다', 'even']];
    for (var i = 0; i < g.steps; i++) {
      var s = ring[rnd(ring.length)];
      steps.push({ line: s[0], force: s[1] });
    }
    C().cur = { id: id, step: 0, q: 0, steps: steps, log: ['재료를 화로에 넣었다 · ' + g.n] };
    V43.workView();
  };
  V43.workView = function () {
    var c = C(), cur = c.cur; if (!cur) return;
    var g = workById(cur.id); if (!g) return;
    var st = cur.steps[cur.step];
    try {
      modal('<h3>' + es(g.n) + ' · ' + (cur.step + 1) + '/' + g.steps + '</h3>' +
        '<p class="lead">' + es(st.line) + '.</p>' +
        '<div class="v41gline"><span class="small">품</span>' + V41.bar(cur.q, 'blue') + '</div>' +
        '<div class="grid3 mt6"><button class="btn" onclick="A(\'v43Work\',\'hard\')">힘껏 두드린다</button>' +
        '<button class="btn" onclick="A(\'v43Work\',\'even\')">고르게 두드린다</button>' +
        '<button class="btn" onclick="A(\'v43Work\',\'light\')">가볍게 다듬는다</button></div>' +
        '<div class="small mt6">쇠의 울림이 어느 두드림을 원하는지 말해 준다. 목표 ' + g.target + '점.</div>' +
        '<div class="v41smallog">' + cur.log.slice(-3).map(function (x) { return '<div>' + es(x) + '</div>'; }).join('') + '</div>');
    } catch (e) { }
  };
  ACT.v43Work = function (force) {
    var c = C(), cur = c && c.cur; if (!cur) return;
    var g = workById(cur.id); if (!g) return;
    var st = cur.steps[cur.step];
    if (force === st.force) { cur.q += 20 + rnd(9); cur.log.push('쇠가 소리에 맞춰 늘어난다'); }
    else { cur.q += 4; cur.log.push('쇠가 삐걱인다 · 두드림이 어긋났다'); }
    cur.step++;
    if (cur.step >= g.steps) { finish(cur, g); return; }
    V43.workView();
  };
  function finish(cur, g) {
    var c = C();
    var q = cl(Math.round(cur.q), 0, 100);
    var pass = q >= g.target;
    var grade = q >= 88 ? '명품' : pass ? '상급' : '보통';
    addItem(g.id, 1);
    c.made[g.id] = (c.made[g.id] || 0) + 1;
    c.orders = (c.orders || 0) + 1;
    if (!c.best[g.id] || q > c.best[g.id]) c.best[g.id] = q;
    try { G.qual[g.id] = grade; } catch (e) { }
    c.cur = null;
    try {
      V41.addXp('smith', 8 + Math.round(q / 8) + (q >= 88 ? 18 : 0));
      if (pass) V41.rep(3 + Math.round(q / 20), g.n + '을(를) 벼렸다');
      V41.log('명작 · ' + g.n + ' · ' + q + '점 · ' + grade + ' · ' + (c.made[g.id]) + '번째');
      V41.titles();
    } catch (e) { }
    try { sfx('forge'); } catch (e) { }
    try {
      modal('<h3>' + (q >= 88 ? '명장의 솜씨' : pass ? '벼려 냈다' : '품이 모자랐다') + '</h3>' +
        '<p class="lead">' + es(g.n) + ' · ' + q + '점 · ' + grade + '</p>' +
        '<div class="v41rrow"><span>목표</span><b>' + g.target + '점</b></div>' +
        '<div class="v41rrow"><span>가방</span><b>' + es(g.n) + ' ×' + (c.made[g.id]) + '</b></div>' +
        '<div class="v41rrow"><span>내 최고 품</span><b>' + c.best[g.id] + '점</b></div>' +
        '<div class="small mt6">재료가 있으면 같은 것을 계속 벼릴 수 있다. 품이 88을 넘으면 명품으로 남는다.</div>' +
        '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal();ACT.v43Wear(\'' + g.id + '\')">지금 쥔다</button>' +
        '<button class="btn" onclick="closeModal();A(\'v41Tab\',\'smith\',\'명작\')">한 번 더</button></div>');
    } catch (e) { }
  }
  ACT.v43Wear = function (id) {
    try { closeModal(); } catch (e) { }
    try { ACT.equip(id); } catch (e) { }
    try {
      if (window.V41) V41.log((ITEMS[id] ? ITEMS[id].name : '벼린 것') + '을(를) 손에 쥐었다 · 외형에도 들린다');
    } catch (e) { }
    try { render(); } catch (e) { }
  };

  /* ══ 3. 화면: 대장장이의 길에 「명작」 탭 ═══════════════════ */
  function body() {
    var c = C();
    var r = V43.rankOfSmith();
    var h = '<div class="small">재료를 화로에 넣고 두드림을 고른다. 한 번 끝나도 재료가 있으면 다시 벼릴 수 있다.</div>' +
      '<div class="grid2 mt4"><button class="btn sm" onclick="A(\'v41CommMat\')">쇠와 숯을 산다 (60금)</button>' +
      '<button class="btn sm ghost" onclick="A(\'v41Tab\',\'smith\',\'의뢰\')">주문 의뢰로</button></div>';
    ((window.V43D && V43D.WORK) || []).forEach(function (g) {
      var open = r >= g.rank;
      var lack = open ? V43.needOf(g) : null;
      var made = c.made[g.id] || 0;
      h += '<div class="v41comm v43wcard' + (open ? '' : ' off') + '">' +
        '<div class="row between"><b>' + es(g.n) + '</b><span class="pill' + (made ? ' ok' : '') + '">' +
        (made ? '벼린 것 ' + made + ' · 최고 ' + c.best[g.id] + '점' : '목표 ' + g.target + '점') + '</span></div>' +
        '<div class="small">' + es(g.desc) + '</div>' +
        '<div class="small">재료 · ' + Object.keys(g.need).map(function (k) {
          var have = G.bag[k] || 0;
          return es(ITEMS[k] ? ITEMS[k].name : k) + ' ' + g.need[k] + ' (가진 것 ' + have + ')';
        }).join(' · ') + '</div>' +
        '<div class="small">' + (g.kind === '무기' ? '공격 +' + g.atk + (g.range ? ' · 사거리 ' + g.range : '') + (g.mp ? ' · 마력 +' + g.mp : '') : '방어 +' + g.def + ' · 체력 +' + (g.def * 2)) + ' · 벼림 ' + g.steps + '단계</div>' +
        (open ? (lack ? '<div class="small">' + es(ITEMS[lack] ? ITEMS[lack].name : lack) + '이(가) 모자란다</div>'
          : '<button class="btn sm gold wide mt4" onclick="A(\'v43WorkStart\',\'' + g.id + '\')">벼린다 (일손 1)</button>')
          : '<div class="small">대장장이 ' + (window.V41D ? V41D.RANKS[g.rank].n : '익은 손') + '부터</div>') +
        '</div>';
    });
    var logs = (c.log || []).slice(-4).reverse();
    h += '<div class="sechead"><span>벼림의 기록</span></div><div class="card"><div class="v41log">' +
      (logs.length ? logs.map(function (x) { return '<div><i>' + x.d + '일</i> ' + es(x.t) + '</div>'; }).join('') : '<div class="small">아직 벼린 기록이 없다.</div>') +
      '</div></div>';
    return h;
  }
  try {
    if (window.V41 && V41.renderers && V41.renderers.smith && !V41.renderers.smith.__v43) {
      var _rs = V41.renderers.smith;
      V41.renderers.smith = function (tab) {
        if (tab === '명작') { V41.shell('smith', '명작', body(), ['의뢰', '벼림', '명작']); return; }
        var r = _rs.apply(this, arguments);
        try {
          var t = document.querySelector('.v41tabs');
          if (t && !t.querySelector('.v43tab')) {
            var b = document.createElement('button');
            b.className = 'v41tab v43tab';
            b.textContent = '명작';
            b.onclick = function () { try { closeModal(); A('v41Tab', 'smith', '명작'); } catch (e) { } };
            t.appendChild(b);
          }
        } catch (e) { }
        return r;
      };
      V41.renderers.smith.__v43 = 1;
    }
  } catch (e) { }

  /* ══ 4. 검사용 ═══════════════════════════════════════════ */
  V43.craftFacts = function () {
    var c = C() || { made: {}, best: {}, cur: null };
    var r = V43.rankOfSmith();
    return {
      on: !!document.querySelector('.v43wcard'),
      tab: Array.prototype.some.call(document.querySelectorAll('.v41tabs .v41tab'), function (e) { return String(e.textContent || '').indexOf('명작') >= 0; }),
      rank: r,
      cur: c.cur ? { id: c.cur.id, step: c.cur.step, steps: c.cur.steps.length, q: c.cur.q } : null,
      orders: c.orders || 0,
      list: ((window.V43D && V43D.WORK) || []).map(function (g) {
        return { id: g.id, ok: r >= g.rank, made: c.made[g.id] || 0, best: c.best[g.id] || 0, item: !!(window.ITEMS && ITEMS[g.id]) };
      })
    };
  };
  /* 기록 남기기: V41.log 형식에 맞춘다 */
  try {
    if (window.V41 && V41.log && !V41.log.__v43) {
      var _log = V41.log;
      V41.log = function (t) {
        var r = _log.apply(this, arguments);
        try {
          var c = C();
          if (c && /명작/.test(String(t || ''))) c.log.push({ d: (window.G && G.day) || 1, t: String(t) });
        } catch (e) { }
        return r;
      };
      V41.log.__v43 = 1;
    }
  } catch (e) { }
  window.V43 = V43;
})();
