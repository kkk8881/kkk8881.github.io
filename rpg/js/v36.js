/* ── v36: 다중 영지 · 지도 판도 · 실제 전장 출진 · 외교 기한 ─────────
   《삼국지》의 결을 이어 받아
   1) 한 고장만 맡던 제한을 풀어, 길이 닿은 고장의 성을 여럿 다스린다.
   2) 대륙 지도 위에 각 세력의 영역과 내 성의 이름을 색과 깃발로 보여 준다.
   3) 출진을 '병력 위임(자동 판정)'과 '직접 지휘(실제 전장)'로 나누고,
      실제로 수비대와 싸워 이기면 그 성이 내 땅이 되고 지면 병을 잃는다.
   4) 동맹·불가침·조공에 남은 기한을 두고, 장수마다 무력·지휘·지모·정치와
      특기가 전력·세입·계략에 실제로 붙게 한다. */
(function () {
  'use strict';

  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function n1(v) { return Math.round(v || 0); }
  function J(n, k) { try { return window.josa ? josa(n, k) : n + (k || ''); } catch (e) { return n + (k || ''); } }

  var V36 = window.V36 = window.V36 || {};
  function S() {
    if (!window.G) return null;
    if (!G.v36) G.v36 = {};
    var s = G.v36;
    if (!s.defHurt) s.defHurt = {};
    if (!s.allyInj) s.allyInj = {};
    if (!s.foeInj) s.foeInj = {};
    if (!s.forge) s.forge = {};
    if (!s.routes) s.routes = [];
    if (s.tradeRep == null) s.tradeRep = 30;
    if (s.battles == null) s.battles = 0;
    if (s.wins == null) s.wins = 0;
    if (s.claims == null) s.claims = 0;
    return s;
  }
  V36.state = S;
  function V35R() { return window.V35R || null; }
  function REGN(id) { try { return (window.REG && REG[id] && REG[id].name) || id; } catch (e) { return id; } }

  /* ══ 1. 지도 판도 ══════════════════════════════════════════════ */
  function relationTag(rel) {
    if (rel === '전쟁') return '<span class="v35tag hot">전쟁 중</span>';
    if (rel === '동맹') return '<span class="v35tag ok">동맹</span>';
    if (rel === '불가침') return '<span class="v35tag">불가침</span>';
    return '<span class="v35tag off">평화</span>';
  }
  V36.mapBody = function () {
    try { if (window.threeInit) threeInit(); } catch (e) { }
    var R = V35R(); if (!R) return '<div class="small">영지 정보를 읽지 못했다</div>';
    var mine = R.mine() || [];
    var info = (window.wmRealmInfo && window.G) ? window.wmRealmInfo() : { own: {}, my: [] };
    var fl = R.factions() || [];
    var h = '<div class="v36mapcard">';
    h += '<div class="row between"><b>대륙 판도</b><span class="pill gold">내 땅 ' + mine.length + '곳</span></div>';
    h += '<div class="small">색은 세력을, 밝은 깃발과 테두리는 내가 다스리는 땅을 가리킨다.</div>';
    var z0 = UI.wmZoom; UI.wmZoom = 1;
    var svg = window.wmDraw ? window.wmDraw({ realm: 1 }) : '<div class="small">지도를 그리지 못했다</div>';
    UI.wmZoom = z0;
    h += '<div class="v36map">' + svg + '</div>';
    h += '<div class="v36legend">';
    fl.forEach(function (f) {
      var rel = R.relationOf(f.id);
      var fs = (G.th && G.th.factions) ? (G.th.factions[f.id] || {}) : {};
      h += '<div class="v36legrow"><i style="background:' + es(f.color || '#8a8a92') + '"></i><span class="nm">' + es(f.name) + '</span>' +
        '<span class="st">' + relationTag(rel) + ' · 성 ' + ((fs.cities || []).length) + '곳</span></div>';
    });
    h += '<div class="v36legrow"><i style="background:#f2e6c6"></i><span class="nm">내 땅</span><span class="st">밝은 테두리 · 깃발</span></div>';
    h += '</div></div>';
    /* 가까운 성 맡기 */
    var cl2 = R.claimables() || [];
    var neutral = cl2.filter(function (c) { return !c.fac; });
    var foe = cl2.filter(function (c) { return !!c.fac; });
    h += '<div class="sechead mt10"><span>길이 닿은 성</span></div>';
    if (!neutral.length) h += '<div class="small">값을 치르고 맡을 수 있는 빈 성이 가까이에 없다 · 세력의 성은 출진으로 빼앗는다.</div>';
    else {
      h += '<div class="v36claims">' + neutral.slice(0, 10).map(function (c) {
        return '<button class="v36claim" onclick="A(\'v36Claim\',\'' + c.id + '\')">' +
          '<b>' + es(c.name) + '</b><span>' + es(c.regionName) + ' · 사람 ' + c.pop + '</span>' +
          '<em>맡기 ' + c.cost + '금화</em></button>';
      }).join('') + '</div>';
    }
    if (foe.length) {
      h += '<div class="sechead mt10"><span>겨눌 만한 성</span></div><div class="v36claims">' +
        foe.slice(0, 8).map(function (c) {
          var hd = R.hurtDays ? R.hurtDays(c.id) : 0;
          return '<button class="v36claim foe" onclick="A(\'v35Sortie\',\'' + c.id + '\')">' +
            '<b>' + es(c.name) + '</b><span>' + es(c.regionName) + ' · ' + es(c.facName) + ' · 방어 ' + c.def + (hd ? ' · 수비대 부상 ' + hd + '일' : '') + '</span>' +
            '<em>출진</em></button>';
        }).join('') + '</div>';
    }
    return h;
  };

  /* 맡기: 값을 치르고 빈 성을 내 땅으로 */
  ACT.v36Claim = function (cid) {
    var R = V35R(); if (!R) return;
    var c = R.cityOf(cid); if (!c) return;
    var cost = R.claimCost();
    modal('<h3>' + es(c.name) + ' 맡기</h3><p class="lead">' + es(REGN(c.region)) + ' · 사람 ' + (c.pop || 0) + '</p>' +
      '<div class="small">금화 ' + cost + '을 내고 이 성을 맡는다. 맡으면 내정·인사·군사를 펼 수 있고, 사흘이 지난다.</div>' +
      '<div class="small">지금 금화 ' + (G.gold || 0) + (G.gold >= cost ? ' · 낼 수 있다' : ' · 모자란다') + '</div>' +
      '<button class="btn gold wide mt8" ' + (G.gold >= cost ? '' : 'disabled') + ' onclick="closeModal();A(\'v35Claim\',\'' + esc(cid) + '\')">' + cost + '금화를 내고 맡는다</button>' +
      '<button class="btn ghost wide mt6" onclick="closeModal()">닫기</button>');
  };

  /* 영지 화면 아래에 '가까운 성' 목록을 붙인다 */
  try {
    var _rr = VIEWS.realmrule;
    if (_rr && !_rr.__v36) {
      VIEWS.realmrule = function (sc) {
        /* 전장에서 도망쳐 이 화면으로 돌아온 경우: 위임 없이 병만 잃는다 */
        try {
          if (UI.v36sortie && (!UI.battle || UI.battle.done)) {
            var c0 = UI.v36sortie; UI.v36sortie = null;
            if (UI.battle) { UI.battle = null; }
            if (V35R()) V35R().sortieLoss(c0.att, .15);
            toast('성을 열기 전에 물렀다 · 병사를 조금 잃었다');
          }
        } catch (e) { }
        var r = _rr.apply(this, arguments);
        try {
          var pad = sc.querySelector('.pad'); if (!pad) return r;
          if (UI.v35Tab === '판도') return r;
          if (!pad.querySelector('.v36near')) {
            var R = V35R(); if (!R) return r;
            var list = (R.claimables() || []).filter(function (c) { return !c.fac; });
            var d = document.createElement('div');
            d.className = 'v36near';
            d.innerHTML = '<div class="sechead"><span>가까운 빈 성</span></div>' +
              (list.length ? '<div class="v36claims">' + list.slice(0, 6).map(function (c) {
                return '<button class="v36claim" onclick="A(\'v36Claim\',\'' + c.id + '\')"><b>' + es(c.name) + '</b><span>' + es(c.regionName) + ' · 사람 ' + c.pop + '</span><em>맡기 ' + c.cost + '금화</em></button>';
              }).join('') + '</div>' +
                '<div class="small mt6">여러 성을 맡으면 성마다 세입과 병력을 따로 기를 수 있다 · 위의 땅 이름을 눌러 바꾼다.</div>'
                : '<div class="small">길이 닿은 빈 성이 없다 · 세력의 성을 출진으로 빼앗거나 다른 고장으로 가라.</div>');
            pad.appendChild(d);
          }
        } catch (e) { }
        return r;
      };
      VIEWS.realmrule.__v36 = 1;
    }
  } catch (e) { }

  /* ══ 2. 실제 전장으로 이어지는 출진 ═══════════════════════════ */
  function curTownId() {
    try {
      var l = V35R().mine() || [];
      if (!l.length) return '';
      var want = (window.UI && UI.v35Town) || '';
      for (var i = 0; i < l.length; i++) if (l[i].id === want) return want;
      return l[0].id;
    } catch (e) { return ''; }
  }
  function curRec() { var id = curTownId(); return id ? V35R().town(id) : null; }

  var _sortie = ACT.v35Sortie;
  ACT.v35Sortie = function (cid) {
    var R = V35R(); if (!R) { if (_sortie) _sortie.apply(this, arguments); return; }
    var rec = curRec();
    var c = R.cityOf(cid); if (!c) return;
    if (!rec || !R.menOf(rec)) { toast('출진할 병이 없다 · 먼저 모병하라'); return; }
    var fid = '';
    try { fid = (window.factionOf && factionOf(cid)) ? factionOf(cid).id : ''; } catch (e) { fid = ''; }
    if (fid && R.relationOf(fid) === '동맹') { toast('동맹의 성은 칠 수 없다 · 먼저 선전포고하라'); return; }
    var def = R.defOfCity(c), pow = R.townPower(rec), men = R.menOf(rec);
    var hd = R.hurtDays ? R.hurtDays(cid) : 0;
    modal('<h3>출진 · ' + es(c.name) + '</h3>' +
      '<p class="lead">' + es(REGN(c.region)) + ' · 내 병력 ' + men + '명 · 전력 ' + pow + '<br>성 방어 ' + def + (hd ? ' · 수비대 부상 ' + hd + '일' : '') + '</p>' +
      '<div class="small">어떻게 칠 것인가.</div>' +
      '<button class="btn gold wide mt8" onclick="closeModal();A(\'v36SortieGo\',\'' + esc(cid) + '\',\'direct\')"><b>직접 지휘한다</b><br><span class="small">수비대와 실제 전장에서 싸운다 · 성문을 열면 내 땅</span></button>' +
      '<button class="btn wide mt6" onclick="closeModal();A(\'v36SortieGo\',\'' + esc(cid) + '\',\'delegate\')"><b>병력을 위임한다</b><br><span class="small">전력과 방어를 견주어 판정한다 · 빠르다</span></button>' +
      '<button class="btn ghost wide mt6" onclick="closeModal()">그만둔다</button>');
  };
  ACT.v36SortieGo = function (cid, how) {
    var R = V35R(); if (!R) return;
    var rec = curRec(); if (!rec) { toast('다스리는 땅이 없다'); return; }
    var c = R.cityOf(cid); if (!c) return;
    if (how === 'delegate') { if (_sortie) _sortie.call(this, cid); return; }
    if (!R.menOf(rec)) { toast('출진할 병이 없다'); return; }
    var def = R.defOfCity(c);
    var lv = cl(Math.round(def / 55), 2, 34);
    var cnt = cl(Math.round(def / 90), 2, 5);
    var hp = 26 + Math.round(def * .055);
    var atk = 5 + Math.round(def * .022);
    var dfn = 2 + Math.round(def * .012);
    var monId = 'v36def_' + cid;
    var fid = '';
    try { fid = (window.factionOf && factionOf(cid)) ? factionOf(cid).id : ''; } catch (e) { fid = ''; }
    var fname = (fid && R.factions) ? ((R.factions().filter(function (f) { return f.id === fid; })[0] || {}).name || '') : '';
    window.MON[monId] = {
      id: monId, name: (fname ? fname + ' ' : '') + '수비대', lv: lv,
      hp: hp, atk: atk, def: dfn, agi: 5 + Math.round(lv * .4),
      exp: 6 + lv * 2, gold: 3 + lv,
      moves: [{ n: '창을 내지른다', t: 'atk', m: 1.05 }, { n: '방패로 받아낸다', t: 'def', m: 1 }, { n: '칼을 내리친다', t: 'atk', m: 1.18 }],
      drops: [], capturable: true, rank: '일반', art: 'img/btl/ally-guard.png',
      family: '인간', desc: '성을 지키는 병사.'
    };
    UI.v36sortie = { cid: cid, att: rec.id, def: def, monId: monId, name: c.name, fac: fid, guests: 0 };
    startBattle(monId, { back: 'realmrule', count: cnt, keepLv: 1 });
    /* 내 병력에서 둘을 앞에 세운다 (직접 지휘하는 손맛) */
    try {
      var B = UI.battle;
      if (B) {
        var gN = cl(Math.round(R.menOf(rec) / 22), 1, 2);
        for (var i = 0; i < gN; i++) {
          var gh = 24 + lv * 3, ga = 5 + Math.round(lv * .8);
          B.allies.push({ kind: 'guest', id: 'v36g' + i, name: '내 병사 ' + (i + 1), hp: gh, maxHp: gh, atk: ga, def: 2 + Math.round(lv * .3), morale: 60 });
        }
        UI.v36sortie.guests = gN;
        if (window.battleOrder) B.order = battleOrder();
        render();
      }
    } catch (e) { }
  };

  /* 전투가 끝나면 성을 얻거나 병을 잃는다 */
  try {
    var _bEnd = ACT.bEnd;
    if (_bEnd && !_bEnd.__v36) {
      ACT.bEnd = function () {
        var ctx = UI.v36sortie;
        if (!ctx) return _bEnd.apply(this, arguments);
        var B = UI.battle;
        var lost = !!(B && B.lost);
        var won = !!(B && B.won);
        UI.v36sortie = null;
        UI.battle = null;
        S().battles++;
        if (lost && G.hp <= 0) G.hp = Math.max(1, Math.round(hpMax() * .3));
        var R = V35R();
        if (won && R) {
          var res = R.capture(ctx.cid, ctx.att, .12);
          R.foeDefHurt(ctx.cid, 4);
          S().wins++;
          try { if (window.autoSave) autoSave(); } catch (e) { }
          var c2 = R.cityOf(ctx.cid) || {};
          UI.v35Town = ctx.cid; UI.v35Tab = '판도';
          go('realmrule');
          modal('<h3>성 함락 · ' + es(ctx.name) + '</h3><p class="lead">수비대를 꺾고 성문을 열었다. 내 깃발이 성벽에 섰다.</p>' +
            '<div class="small">잃은 병사 ' + (res ? res.lost : 0) + '명 · ' + es(J(ctx.name, '이')) + ' 내 땅이 되었다 · 성벽이 조금 올랐다.</div>' +
            '<div class="small">수비대는 부상을 안고 물러났다 · 나흘 동안 이 성의 방어가 낮다.</div>' +
            '<button class="btn gold wide mt8" onclick="closeModal();go(\'realmrule\')">영지로 돌아간다</button>');
        } else if (lost) {
          var r2 = R ? R.sortieLoss(ctx.att, .3) : { lost: 0 };
          try { if (window.autoSave) autoSave(); } catch (e) { }
          go('realmrule');
          modal('<h3>성을 열지 못했다</h3><p class="lead">수비대가 성문을 지켰다. 병사들이 흩어져 물러났다.</p>' +
            '<div class="small">잃은 병사 ' + (r2 ? r2.lost : 0) + '명 · 치안이 조금 떨어졌다. 부상한 동료를 살피고 다시 모병하라.</div>' +
            '<button class="btn wide mt8" onclick="closeModal();go(\'realmrule\')">영지로 돌아간다</button>');
        } else {
          var r3 = R ? R.sortieLoss(ctx.att, .15) : { lost: 0 };
          try { if (window.autoSave) autoSave(); } catch (e) { }
          go('realmrule');
          modal('<h3>물러났다</h3><p class="lead">성을 열기 전에 병을 거두었다.</p>' +
            '<div class="small">잃은 병사 ' + (r3 ? r3.lost : 0) + '명.</div>' +
            '<button class="btn wide mt8" onclick="closeModal();go(\'realmrule\')">영지로 돌아간다</button>');
        }
        try { if (window.checkTitles) checkTitles(); } catch (e) { }
      };
      ACT.bEnd.__v36 = 1;
    }
  } catch (e) { }

  /* ══ 확인용 ══════════════════════════════════════════════════ */
  V36.facts = function () {
    var R = V35R(); var s = S();
    return {
      towns: R ? (R.mine() || []).length : 0,
      claimables: R ? (R.claimables() || []).length : 0,
      claimCost: R ? R.claimCost() : 0,
      battles: s ? s.battles : 0, wins: s ? s.wins : 0,
      tradeRep: s ? s.tradeRep : 0,
      defHurt: (V35R() && V35R().targets) ? V35R().targets().filter(function (t) { return V35R().hurtDays(t.id) > 0; }).length : 0,
      allyInj: s ? Object.keys(s.allyInj || {}).filter(function (k) { return (s.allyInj[k] || []).length; }).length : 0,
      map: !!(window.wmDraw && window.wmRealmInfo),
      sortie: !!UI.v36sortie, back: (UI.battle && UI.battle.back) || ''
    };
  };
  V36.claimables = function () { var R = V35R(); return R ? R.claimables() : []; };
  window.V36 = V36;
})();
