/* ── v40: 공성 마무리 — 공성 줄 정리 · 성주·군사관의 반격 · 항복 권유 ─────
   1) 공성 줄은 늘 세 칸 안에서, 중요한 것부터 서게 한다.
      (성문 → 성벽 오르기 → 충차 → 화공 → 항복 권유 순)
   2) 성문이 부서지면 성주가 돌격을 명하고, 두 수 뒤 군사관이 지원군을 보낸다.
   3) 성문이 열리고 남은 수비대가 적으면 항복을 권할 수 있다.
      받아 내면 싸움을 끝내고 성을 얻고, 거절하면 수비대가 죽기 살기로 버틴다. */
(function () {
  'use strict';
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var V40 = window.V40 = window.V40 || {};
  function B() { return window.UI && UI.battle; }
  function SG(b) { b = b || B(); return b && b.v37siege; }
  function k(x, y) { return x + ',' + y; }

  /* ── 1. 공성 줄: 중요한 것부터, 셋을 넘지 않게 ───────────── */
  var RANK = { gate: 0, climb: 1, sur: 2, ram: 3, fire: 4 };
  function nearGate(b, sg) {
    if (!b || !b.tac || !sg) return false;
    var h = b.tac.hero;
    return Math.abs(h.x - sg.gate.x) + Math.abs(h.y - sg.gate.y) <= 1;
  }
  function wallNear(b, sg) {
    if (!b || !b.tac || !sg) return false;
    var h = b.tac.hero, WY = sg.wallRow, t = b.tac;
    if (!t.ter[WY]) return false;
    if (h.y !== WY + 1) return false;
    var cell = (t.ter[WY] || [])[h.x];
    return cell === 'wall';
  }
  function fireItem() {
    try {
      if (window.hasItem && hasItem('ashdust', 1)) return 'ashdust';
      if (window.hasItem && hasItem('oil', 1)) return 'oil';
    } catch (e) { }
    return '';
  }
  function aliveDefenders(b, sg) {
    if (!b || !sg) return 0;
    var arc = {};
    (sg.archers || []).forEach(function (i) { arc[i] = 1; });
    var n = 0;
    (b.foes || []).forEach(function (f, i) {
      if (!f || f.hp <= 0 || f.down) return;
      if (arc[i]) return;                 /* 성벽 위 궁병은 세지 않는다 */
      n++;
    });
    return n;
  }
  function canSurrender(b, sg) {
    if (!sg || !sg.broken || sg.surrendered) return false;
    if (sg.surOffered) return false;
    if ((b.round || 1) < 2) return false;
    var n = aliveDefenders(b, sg);
    if (n <= 1) return true;
    /* 수비대 사기가 무너졌거나, 남은 수가 적고 이쪽이 앞설 때 */
    var sum = 0, cnt = 0;
    (b.foes || []).forEach(function (f) { if (f && f.hp > 0 && !f.wallG) { sum += (f.morale == null ? 60 : f.morale); cnt++; } });
    var avg = cnt ? sum / cnt : 60;
    return n <= 3 && (avg <= 32 || (b.morale || 60) >= 70);
  }
  /* v39의 공성 줄을 이 판의 차례로 바꾼다 */
  V40.siegeActs = function (b, sg) {
    b = b || B(); sg = sg || SG(b);
    if (!b || !sg || b.done) return [];
    var out = [];
    if (sg.gateHp > 0) {
      var near = nearGate(b, sg);
      out.push({ k: 'gate', n: near ? '성문 부수기' : '성문으로', d: near ? '성문을 내리친다 · 부수면 성 안으로 길이 열린다' : '성문 앞으로 걸어간다', fn: "A('v37Gate')", hot: near, p: RANK.gate });
      if (wallNear(b, sg)) out.push({ k: 'climb', n: '성벽 오르기', d: '성벽을 타고 성 안으로 넘어간다', fn: "A('v38Climb')", p: RANK.climb });
      var ram = sg.ram || {};
      if (!ram.broken) out.push({ k: 'ram', n: ram.ready ? '충차 민다' : '충차 세운다', d: ram.ready ? '충차로 성문을 크게 흔든다' : '성문 앞에 충차를 세운다', fn: "A('v38Ram')", p: RANK.ram });
      if (!(sg.fireLeft > 0) && fireItem()) out.push({ k: 'fire', n: '화공', d: '기름·재의 가루로 성문에 불을 지른다', fn: "A('v38Fire')", p: RANK.fire });
    } else {
      if (wallNear(b, sg)) out.push({ k: 'climb', n: '성벽 오르기', d: '성벽을 타고 성 안으로 넘어간다', fn: "A('v38Climb')", p: RANK.climb });
      if (canSurrender(b, sg)) out.push({ k: 'sur', n: '항복 권유', d: '남은 수비대에게 항복을 권한다 · 받으면 피를 덜 흘리고 성을 얻는다', fn: "A('v40Surrender')", hot: true, p: RANK.sur });
    }
    out.sort(function (x, y) { return x.p - y.p; });
    return out.slice(0, 3);
  };
  try { if (window.V39) V39.siegeActs = V40.siegeActs; } catch (e) { }

  /* ── 2. 항복 권유 ───────────────────────────────────── */
  ACT.v40Surrender = function () {
    var b = B(), sg = SG(b);
    if (!b || !sg || b.done) { toast('공성 중이 아니다'); return; }
    if (!canSurrender(b, sg)) { toast('아직 항복할 형편이 아니다'); return; }
    var sgx = sg.sg || {};
    var lord = (sgx.lord && sgx.lord.name) || '성주';
    var cmdr = (sgx.cmdr && sgx.cmdr.name) || '군사관';
    modal('<h3>항복을 권한다</h3>' +
      '<p class="lead">성문이 열렸다. 남은 수비대는 ' + aliveDefenders(b, sg) + '명.<br>' +
      es(lord) + '과(와) ' + es(cmdr) + '이(가) 성벽 위에서 이쪽을 본다.</p>' +
      '<div class="small">목소리를 높여 항복을 권한다. 받아 내면 피를 덜 흘리고 성을 얻는다.</div>' +
      '<button class="btn gold wide mt8" onclick="A(\'v40SurrGo\',1)">항복을 받아 낸다</button>' +
      '<button class="btn wide mt6" onclick="A(\'v40SurrGo\',0)">끝까지 친다</button>');
  };
  ACT.v40SurrGo = function (accept) {
    var b = B(), sg = SG(b);
    if (!b || !sg) { closeModal(); return; }
    closeModal();
    if (!accept) {
      sg.surOffered = 1;
      sg.toDeath = 1;
      (b.foes || []).forEach(function (f) {
        if (!f || f.hp <= 0 || f.wallG) return;
        f.def = Math.round((f.def || 1) * 1.25);
        f.morale = 100;
      });
      try { pushLog('수비대가 항복을 거절했다 · 죽기 살기로 버틴다', 'foe'); } catch (e) { }
      try { toast('항복을 거절당했다 · 수비대가 이를 악물고 버틴다'); } catch (e) { }
      try { render(); } catch (e) { }
      return;
    }
    sg.surrendered = 1;
    var n = 0;
    (b.foes || []).forEach(function (f, i) {
      if (!f || f.hp <= 0) return;
      f.hp = 0; f.down = 1; n++;
    });
    try { pushLog('수비대가 창을 내려놓았다 · 성문이 열린다', 'me'); } catch (e) { }
    try { toast('항복을 받아 냈다 · 피를 덜 흘리고 성을 얻었다'); } catch (e) { }
    try { if (b.morale != null) b.morale = cl(b.morale + 10, 0, 100); } catch (e) { }
    try { render(); } catch (e) { }
    try { if (window.winBattle) winBattle(); } catch (e) { }
  };

  /* ── 3. 성주·군사관의 반격 ───────────────────────────── */
  function cellFree(b, x, y) {
    var t = b.tac;
    if (x < 0 || y < 0 || x >= (t.w || 11) || y >= (t.h || 7)) return false;
    if (t.hero.x === x && t.hero.y === y) return false;
    if ((t.allies || []).some(function (a) { return a && a.x === x && a.y === y; })) return false;
    if ((t.foes || []).some(function (f, i) { var ff = b.foes[i]; return f && ff && ff.hp > 0 && f.x === x && f.y === y; })) return false;
    var ter = (t.ter[y] || [])[x];
    return ter !== 'wall' && ter !== 'gate';
  }
  function charge(b, sg) {
    var t = b.tac, moved = 0;
    (b.foes || []).forEach(function (f, i) {
      var fo = t.foes[i];
      if (!f || f.hp <= 0 || !fo || f.wallG) return;
      var best = null, bd = 99;
      for (var dx = -2; dx <= 2; dx++) {
        for (var dy = -2; dy <= 2; dy++) {
          var x = fo.x + dx, y = fo.y + dy;
          if (!cellFree(b, x, y)) continue;
          var d = Math.abs(x - t.hero.x) + Math.abs(y - t.hero.y);
          if (d < bd) { bd = d; best = { x: x, y: y }; }
        }
      }
      if (!best) return;
      fo.x = best.x; fo.y = best.y; fo.face = 0;
      f.atk = Math.round((f.atk || 5) * 1.12);
      f.def = Math.round((f.def || 1) * 1.05);
      moved++;
    });
    return moved;
  }
  function reinforce(b, sg) {
    var t = b.tac, made = 0;
    var src = null, sgx = sg.sg || {};
    (b.foes || []).forEach(function (f) { if (!src && f && f.hp > 0 && !f.wallG) src = f; });
    if (!src) src = { name: '수비대', lv: 3, hp: 22, maxHp: 22, atk: 6, def: 2, agi: 6, exp: 5, gold: 2, moves: [{ n: '창을 내지른다', t: 'atk', m: 1.05 }], art: 'img/btl/ally-guard.png', capturable: true, rank: '일반', family: '인간' };
    var W = t.w || 11;
    for (var n = 0; n < 2 && made < 2; n++) {
      var cell = null;
      for (var x = 0; x < W; x++) {
        if (cellFree(b, x, 0)) { cell = { x: x, y: 0 }; break; }
      }
      if (!cell) break;
      var nf = JSON.parse(JSON.stringify(src));
      nf.uid = 'v40re' + n + '_' + (b.round || 1);
      nf.name = '지원병 ' + (made + 1);
      nf.shortName = '지원병';
      nf.baseName = '지원병';
      nf.hp = Math.round((nf.maxHp || 22) * .8); nf.maxHp = nf.hp;
      nf.atk = Math.round((nf.atk || 6) * .95);
      nf.defending = 0; nf.stagger = 0; nf.status = {}; nf.down = false; nf.wallG = 0;
      b.foes.push(nf);
      t.foes.push({ x: cell.x, y: cell.y, face: 0 });
      made++;
    }
    return made;
  }
  /* 적 차례가 돌 때 성주·군사관이 움직인다 */
  try {
    if (window.enemyTurn && !window.enemyTurn.__v40sg) {
      var _et = window.enemyTurn;
      window.enemyTurn = function () {
        try {
          var b = B(), sg = SG(b);
          if (b && sg && !b.done && sg.broken && !sg.surrendered) {
            /* 문이 부서진 뒤 처음 맞는 적 차례에 곧바로 반격이 시작된다 */
            sg.counter = sg.counter || { stage: 0, round0: (b.round || 1) - 1 };
            var c = sg.counter;
            var sgx = sg.sg || {};
            var lord = (sgx.lord && sgx.lord.name) || '성주';
            var cmdr = (sgx.cmdr && sgx.cmdr.name) || '군사관';
            if (c.stage === 0 && (b.round || 1) > c.round0) {
              c.stage = 1;
              var mv = charge(b, sg);
              if (mv) {
                try { pushLog('성주 ' + lord + '이(가) 돌격을 명한다 · 수비대가 성문으로 몰려온다', 'foe'); } catch (e) { }
                try { toast('성주가 돌격을 명했다 · 수비대가 성문으로 밀려온다'); } catch (e) { }
              }
            } else if (c.stage === 1 && (b.round || 1) > c.round0 + 1) {
              c.stage = 2;
              var m = reinforce(b, sg);
              if (m) {
                try { pushLog('군사관 ' + cmdr + '이(가) 지원군 ' + m + '명을 들여보냈다', 'foe'); } catch (e) { }
                try { toast('군사관이 지원군을 보냈다 · 성벽 뒤에서 새 병사가 내려온다'); } catch (e) { }
              }
            }
          }
        } catch (e) { window.__v40sg = String(e && e.message || e); }
        return _et.apply(this, arguments);
      };
      window.enemyTurn.__v40sg = 1;
    }
  } catch (e) { }

  /* 공성 줄도 v40 차례로 다시 그린다 (v39가 그린 줄을 덮는다) */
  try {
    if (window.VIEWS && VIEWS.battle && !VIEWS.battle.__v40sg) {
      var _vb = VIEWS.battle;
      VIEWS.battle = function (sc) {
        var r = _vb.apply(this, arguments);
        try { bar(sc); } catch (e) { window.__v40sgui = String(e && e.message || e); }
        return r;
      };
      VIEWS.battle.__v40sg = 1;
    }
  } catch (e) { }
  var ICON = {
    gate: '<svg viewBox="0 0 24 24"><path d="M4 21V9a8 8 0 0116 0v12"/><path d="M4 21h16"/><path d="M12 21v-6"/></svg>',
    ram: '<svg viewBox="0 0 24 24"><path d="M3 16h12v4H3z"/><path d="M6 16V9h6v7"/><path d="M12 11h6l3 3-3 3"/></svg>',
    fire: '<svg viewBox="0 0 24 24"><path d="M12 3c3 4 5 5 5 8a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-7z"/></svg>',
    climb: '<svg viewBox="0 0 24 24"><path d="M8 21V3M16 21V3"/><path d="M8 7h8M8 12h8M8 17h8"/></svg>',
    sur: '<svg viewBox="0 0 24 24"><path d="M12 3v18"/><path d="M5 8l7-5 7 5"/><path d="M4 12h16"/></svg>'
  };
  function bar(sc) {
    var b = B(), sg = SG(b);
    var old = sc && sc.querySelector('.v39sgbar');
    if (!sg || !b || b.done) { if (old && old.parentNode) old.parentNode.removeChild(old); return; }
    var acts = V40.siegeActs(b, sg);
    if (!acts.length) { if (old && old.parentNode) old.parentNode.removeChild(old); return; }
    var host = sc.querySelector('.btl2 .btlpanel') || sc.querySelector('.btlpanel');
    var hg = host && host.querySelector('.hgrid');
    if (!host) return;
    if (!old) {
      old = document.createElement('div');
      old.className = 'v39sgbar';
      if (hg && hg.parentNode === host) host.insertBefore(old, hg);
      else host.appendChild(old);
    }
    old.innerHTML = '<span class="v39sglab">공성</span>' + acts.map(function (a) {
      return '<button class="sgb' + (a.hot ? ' hot' : '') + '" data-a="' + a.k + '" data-d="' + es(a.d) + '" onclick="' + a.fn + '">' +
        '<i class="tic">' + (ICON[a.k] || '') + '</i><b>' + a.n + '</b></button>';
    }).join('');
  }
  V40.siegeUi = bar;

  V40.siegeFacts2 = function () {
    var b = B(), sg = SG(b);
    if (!sg) return { siege: false };
    var barEl = document.querySelector('.v39sgbar');
    return {
      siege: true, gateHp: sg.gateHp, broken: !!sg.broken, regroup: !!sg.regroup,
      acts: V40.siegeActs(b, sg).map(function (a) { return a.k; }),
      barCount: barEl ? barEl.querySelectorAll('.sgb').length : 0,
      defenders: aliveDefenders(b, sg), canSur: canSurrender(b, sg),
      counter: sg.counter || null, toDeath: !!sg.toDeath, surrendered: !!sg.surrendered,
      foes: (b.foes || []).filter(function (f) { return f.hp > 0; }).length,
      names: (b.foes || []).filter(function (f) { return f.hp > 0; }).map(function (f) { return f.name; })
    };
  };
  window.V40 = V40;
})();
