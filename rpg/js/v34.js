/* ── v34: 부상·장비 손질 · 살아있는 시세 · 수배범 추적 · 동료 공황 퇴각 ──
   1) 부상: 전투 중 크게 맞으면 삐끗함·베인 상처·갈비 멍 같은 부상이 남아
      공격·방어·민첩·최대 체력이 줄어든다. 약초로 치료하거나 여관에서 자면 낫는다.
   2) 장비 손질: 싸울수록 무기·방어구가 닳아 손끝과 몸가짐이 무뎌진다.
      대장간에서 값을 치르고 손질하거나, 숫돌로 그 자리에서 갈 수 있다.
   3) 살아있는 시세: 마을·도시마다 특산품과 귀한 것이 있고, 계절·마을 소동·전쟁에
      따라 값이 오르내린다. 상점·무역 화면에서 어디에 팔면 남는지 한눈에 보인다.
   4) 수배범 추적: 마을 소동에서 도망간 무법자가 그 마을 들판에 수배 표식을 달고
      나타난다. 현상금 게시판의 단서를 보고 쫓아가 덮치거나 포박해 넘긴다.
   5) 동료의 공황: 사기가 무너진 동료는 실제로 전장 끝으로 물러나 달아난다.
      곁에서 방어하거나 격려하면 붙잡을 수 있다. */
(function () {
  'use strict';
  var V34 = window.V34 = window.V34 || {};
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function chance(p) { return Math.random() < p; }
  function num(n) { return Math.round(n || 0).toLocaleString('ko-KR'); }
  function day() { return (G && G.day) || 1; }
  function J(n, k) { try { if (window.josa) return josa(n, k); } catch (e) { } return n + (k || ''); }
  function B() { return window.UI && UI.battle; }
  function W27() { try { return window.V27; } catch (e) { return null; } }
  function esJ(n, k) { return es(J(n == null ? '' : n, k)); }
  /* 탭 줄 바로 아래(본문 첫머리)에 카드를 넣는다 */
  function afterTabs(sc, html) {
    try {
      var pads = sc.querySelectorAll('.pad');
      if (pads.length > 1) { pads[1].insertAdjacentHTML('afterbegin', html); return; }
      sc.insertAdjacentHTML('beforeend', html);
    } catch (e) { }
  }
  /* 첫 카드(요약) 바로 뒤에 넣는다 */
  function afterFirstCard(sc, html) {
    try {
      var c = sc.querySelector('.pad .card') || sc.querySelector('.card');
      if (c) { c.insertAdjacentHTML('afterend', html); return; }
      sc.insertAdjacentHTML('beforeend', html);
    } catch (e) { }
  }
  /* 화면 제목 바로 아래에 넣는다 */
  function afterHead(sc, html) {
    try {
      var h = sc.querySelector('.pad .sechead') || sc.querySelector('.sechead');
      if (h) { h.insertAdjacentHTML('afterend', html); return; }
      sc.insertAdjacentHTML('afterbegin', html);
    } catch (e) { }
  }
  function hash(s) {
    var h = 2166136261; s = String(s == null ? '' : s);
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return h >>> 0;
  }
  function st() {
    if (!G) return { inj: [], wear: {}, fug: {}, seen: {} };
    if (!G.v34) G.v34 = {};
    var s = G.v34;
    if (!s.inj) s.inj = [];
    if (!s.wear) s.wear = {};
    if (!s.fug) s.fug = {};
    if (!s.seen) s.seen = {};
    if (s.treated == null) s.treated = 0;
    if (s.repaired == null) s.repaired = 0;
    if (s.encouraged == null) s.encouraged = 0;
    if (s.retreats == null) s.retreats = 0;
    return s;
  }
  V34.state = st;

  /* ══ 1. 부상 ═══════════════════════════════════════════ */
  var INJ = {
    '삐끗함': { sev: 1, pen: { agi: -2 }, part: ['왼발목', '오른발목', '무릎'], treat: '발목을 붙잡고 잠시 앉아 있어야 한다' },
    '베인 상처': { sev: 1, pen: { atk: -1 }, part: ['왼팔', '오른팔', '옆구리'], treat: '피를 닦고 약초를 붙인다' },
    '갈비 멍': { sev: 2, pen: { def: -2, hp: -.08 }, part: ['오른쪽 갈비', '왼쪽 갈비', '등'], treat: '숨을 깊게 쉬면 갈비가 욱신거린다' },
    '깊은 상처': { sev: 2, pen: { atk: -2, hp: -.1 }, part: ['허벅지', '어깨', '이마'], treat: '상처가 벌어져 피가 스민다' },
    '뼈 금': { sev: 3, pen: { atk: -3, agi: -2, def: -1, hp: -.15 }, part: ['왼팔', '오른다리', '갈비'], treat: '뼈가 갈라진 듯 아프다 · 오래 쉬어야 한다' }
  };
  V34.injKinds = function () { return Object.keys(INJ); };
  V34.addInjury = function (kind, why) {
    var s = st(), t = INJ[kind] || INJ['베인 상처'];
    if (s.inj.length >= 3) return null;
    if (s.inj.some(function (x) { return x.kind === kind; })) return null;
    var rec = { id: 'i' + (s.inj.length + 1) + '_' + day(), kind: kind, sev: t.sev, pen: t.pen, why: why || '', part: pick(t.part), day: day() };
    s.inj.push(rec);
    try { G.hp = Math.min(G.hp, hpMax()); } catch (e) { }
    try {
      if (window.UI && UI.view === 'battle') {
        var sc = document.getElementById('screen');
        if (sc && sc.querySelector('.btl2')) battleChips(sc);
      }
    } catch (e) { }
    try { toast('부상 · ' + rec.part + '에 ' + kind + ' · ' + t.treat); } catch (e) { }
    try { if (window.sfx) sfx('hit', { gain: .45 }); } catch (e) { }
    return rec;
  };
  V34.injPen = function () {
    var o = { atk: 0, def: 0, agi: 0, hpPct: 0 };
    st().inj.forEach(function (x) {
      var p = x.pen || {};
      o.atk += p.atk || 0; o.def += p.def || 0; o.agi += p.agi || 0; o.hpPct += p.hp || 0;
    });
    return o;
  };
  /* 능력치에 부상을 얹는다 */
  var _eff = window.eff;
  if (_eff && !_eff.__v34) {
    window.eff = function () {
      var o = _eff.apply(null, arguments);
      try {
        var p = V34.injPen();
        if (p.atk) o.atk = Math.max(1, o.atk + p.atk);
        if (p.def) o.def = Math.max(0, o.def + p.def);
        if (p.agi) o.agi = Math.max(1, o.agi + p.agi);
        if (p.hpPct) o.hp = Math.max(1, Math.round(o.hp * (1 + p.hpPct)));
        /* 장비가 닳으면 손끝과 몸가짐도 무뎌진다 */
        var wq = V34.gearK('weapon'), aq = V34.gearK('armor');
        if (wq < .999) o.atk = Math.max(1, Math.round(o.atk * wq));
        if (aq < .999) o.def = Math.max(0, Math.round(o.def * aq));
        o.hp = Math.max(1, Math.round(o.hp));
      } catch (e) { }
      return o;
    };
    window.eff.__v34 = 1;
  }
  /* 크게 맞으면 부상이 남는다.
     (참고: 《배틀 브라더스》는 최대 체력 대비 피해량으로 부상을 정하고,
      때린 무기(둔기·날·송곳)에 따라 부상의 종류가 갈린다. 그 결을 따랐다.) */
  function injCheck(dmg, hpBefore, mvName) {
    try {
      var mx = Math.max(1, hpMax());
      if (dmg < mx * .14) return;
      var p = dmg >= mx * .34 ? .72 : dmg >= mx * .22 ? .42 : .2;
      if (!chance(p)) return;
      var n = String(mvName || '');
      var blunt = /몽둥이|망치|주먹|들이받|발길|꽁무니|바위|철퇴|방망이|몸통/.test(n);
      var bite = /이빨|물어|송곳니|깨물|물기/.test(n);
      var lim = dmg >= mx * .34 ? 3 : dmg >= mx * .2 ? 2 : 1;
      var pool = blunt ? ['갈비 멍', '뼈 금'] : ['베인 상처', '깊은 상처'];
      if (!blunt && !bite) pool.push('삐끗함');
      var ok = pool.filter(function (k) { var t = INJ[k]; return t && t.sev <= lim; });
      var kind = ok.length ? pick(ok) : null;
      if (kind) V34.addInjury(kind, blunt ? '둔기에 크게 맞았다' : bite ? '이빨에 물렸다' : '날에 크게 베였다');
    } catch (e) { }
  }
  var _foeHit = window.TAC && TAC.foeHit;
  if (_foeHit && !_foeHit.__v34) {
    TAC.foeHit = function (f, mv, dmg, target) {
      var r = _foeHit.apply(this, arguments);
      try { if (target && target.kind === 'player') injCheck(Math.max(1, Math.round(r || dmg || 0)), G.hp, mv && mv.n); } catch (e) { }
      return r;
    };
    TAC.foeHit.__v34 = 1;
  }
  var _dpa = window.damagePlayerOrAlly;
  if (_dpa && !_dpa.__v34) {
    window.damagePlayerOrAlly = function (d) {
      var before = G.hp;
      var r = _dpa.apply(null, arguments);
      try { if (G.hp < before) injCheck(before - G.hp, before, ''); } catch (e) { }
      return r;
    };
    window.damagePlayerOrAlly.__v34 = 1;
  }
  var _lose = window.loseBattle;
  if (_lose && !_lose.__v34) {
    window.loseBattle = function () {
      var r = _lose.apply(null, arguments);
      try { V34.addInjury(chance(.5) ? '깊은 상처' : '갈비 멍', '쓰러진 자리에서'); } catch (e) { }
      return r;
    };
    window.loseBattle.__v34 = 1;
  }
  /* 약초로 치료한다 */
  V34.treat = function (idx) {
    var s = st(), rec = s.inj[idx];
    if (!rec) { toast('치료할 부상이 없다'); return false; }
    var need = rec.sev >= 3 ? 3 : 2;
    if ((G.bag['herb'] || 0) < need) { toast('약초 ' + need + '줌이 필요하다 · 가진 약초 ' + (G.bag['herb'] || 0)); return false; }
    takeItem('herb', need);
    s.inj.splice(idx, 1); s.treated++;
    try { advance(2); } catch (e) { }
    toast(rec.part + '의 ' + rec.kind + '을 약초로 감쌌다 · 나았다');
    try { if (window.deed) deed('good', 1); } catch (e) { }
    try { render(); } catch (e) { }
    return true;
  };
  /* 여관에서 자면 가벼운 부상은 낫고 무거운 부상은 덜어진다 */
  var _sleep = window.sleepNight;
  if (_sleep && !_sleep.__v34) {
    window.sleepNight = function () {
      var r = _sleep.apply(this, arguments);
      try {
        var s = st(), keep = [], cured = [];
        s.inj.forEach(function (x) {
          if (x.sev <= 1) { cured.push(x.kind); return; }
          x.sev -= 1;
          x.pen = {
            atk: Math.round((x.pen.atk || 0) / 2), def: Math.round((x.pen.def || 0) / 2),
            agi: Math.round((x.pen.agi || 0) / 2), hp: (x.pen.hp || 0) / 2
          };
          keep.push(x);
        });
        s.inj = keep;
        if (cured.length) toast('여관에서 푹 자고 나니 ' + cured.join(' · ') + '이 나았다');
        else if (keep.length) toast('여관에서 쉬었다 · 부상이 조금 덜어졌다');
      } catch (e) { }
      return r;
    };
    window.sleepNight.__v34 = 1;
  }
  /* 날이 지나면 저절로 아문다 (옛 G.wound 날짜 모델을 이 목록이 대신한다) */
  var _nd34 = window.newDay;
  if (_nd34 && !_nd34.__v34) {
    window.newDay = function () {
      var r = _nd34.apply(this, arguments);
      try {
        var s = st(), keep = [], healed = [];
        s.inj.forEach(function (x) {
          var lim = x.sev >= 3 ? 6 : x.sev === 2 ? 4 : 2;
          if (day() - (x.day || day()) >= lim) { healed.push(x.kind); return; }
          keep.push(x);
        });
        s.inj = keep;
        if (healed.length) toast('부상이 저절로 아물었다 · ' + healed.join(' · '));
      } catch (e) { }
      return r;
    };
    window.newDay.__v34 = 1;
  }
  V34.injFacts = function () {
    var s = st();
    return s.inj.map(function (x) { return { kind: x.kind, part: x.part, sev: x.sev, day: x.day }; });
  };
  V34.injHtml = function () {
    var s = st(), p = V34.injPen();
    var penTxt = [];
    if (p.atk) penTxt.push('공격 ' + p.atk);
    if (p.def) penTxt.push('방어 ' + p.def);
    if (p.agi) penTxt.push('민첩 ' + p.agi);
    if (p.hpPct) penTxt.push('최대 체력 ' + Math.round(p.hpPct * 100) + '%');
    var h = '<div class="card v34inj"><h3>몸에 남은 부상</h3>';
    if (!s.inj.length) {
      h += '<div class="small">부상이 없다. 크게 맞으면 상처가 남는다.</div>';
    } else {
      h += '<div class="small mb6">' + penTxt.join(' · ') + ' · 약초로 감싸거나 여관에서 자면 낫는다</div>';
      h += s.inj.map(function (x, i) {
        var need = x.sev >= 3 ? 3 : 2;
        return '<div class="row between v34injrow"><span><b>' + es(x.part) + '의 ' + es(x.kind) + '</b><br><span class="small">' + (x.sev >= 3 ? '무거운 부상' : x.sev === 2 ? '꽤 아프다' : '가벼운 부상') + ' · ' + es(INJ[x.kind] ? INJ[x.kind].treat : '') + '</span></span>' +
          '<button class="btn sm ' + ((G.bag['herb'] || 0) >= need ? 'gold' : 'ghost') + '" onclick="V34.treat(' + i + ')">약초 ' + need + '줌으로 치료</button></div>';
      }).join('');
    }
    h += '</div>';
    return h;
  };

  /* ══ 2. 장비 손질 ═══════════════════════════════════════ */
  if (!ITEMS['whetstone']) {
    ITEMS['whetstone'] = {
      id: 'whetstone', name: '숫돌', kind: '도구', desc: '무기와 방어구의 날을 세운다 · 상태 +25.', price: 24, sell: 10
    };
  }
  ['village', 'forest', 'port', 'canyon', 'peaks', 'capital'].forEach(function (p) {
    try { var r = REG[p]; if (r && r.shop && r.shop.indexOf('whetstone') < 0) r.shop.push('whetstone'); } catch (e) { }
  });
  function condOf(id) { var s = st(); return s.wear[id] == null ? 100 : Math.round(s.wear[id]); }
  V34.cond = condOf;
  V34.setCond = function (id, v) { st().wear[id] = cl(Math.round(v), 0, 100); return st().wear[id]; };
  V34.gearK = function (slot) {
    var id = G && G.equip ? G.equip[slot] : null; if (!id) return 1;
    var c = condOf(id);
    if (c >= 80) return 1;
    if (c >= 60) return .97;
    if (c >= 40) return .92;
    if (c >= 20) return .86;
    return .78;
  };
  V34.wearTick = function (n) {
    var s = st(), out = [];
    ['weapon', 'armor'].forEach(function (k) {
      var id = G.equip[k]; if (!id || !ITEMS[id]) return;
      var before = condOf(id);
      var drop = n || 1;
      if (k === 'weapon') drop = 1 + (chance(.35) ? 1 : 0);
      else drop = 1 + (chance(.5) ? 1 : 0) + (chance(.2) ? 1 : 0);
      var now = V34.setCond(id, before - drop);
      if (before >= 40 && now < 40) out.push(ITEMS[id].name + '이(가) 무뎌졌다 · 상태 ' + now + '%');
      else if (before >= 70 && now < 70) out.push(ITEMS[id].name + '이(가) 닳기 시작했다 · 상태 ' + now + '%');
    });
    try {
      if (window.UI && UI.view === 'battle') {
        var sc = document.getElementById('screen');
        if (sc && sc.querySelector('.btl2')) battleChips(sc);
      }
    } catch (e) { }
    return out;
  };
  var _win = window.winBattle;
  if (_win && !_win.__v34) {
    window.winBattle = function () {
      var r = _win.apply(null, arguments);
      try {
        var w = V34.wearTick(1);
        if (w.length) toast(w[0] + ' · 대장간에서 손질하거나 숫돌로 갈아라');
      } catch (e) { }
      return r;
    };
    window.winBattle.__v34 = 1;
  }
  var _flee = window.fleeBattle;
  if (_flee && !_flee.__v34) {
    window.fleeBattle = function () {
      var r = _flee.apply(null, arguments);
      try { V34.wearTick(1); } catch (e) { }
      return r;
    };
    window.fleeBattle.__v34 = 1;
  }
  function hasForge() { try { return !!(REG[G.place] && REG[G.place].forge); } catch (e) { return false; } }
  V34.repairCost = function (id) { return Math.round((100 - condOf(id)) * .7) + 5; };
  /* 대장간에서 값을 치르고 손질한다 */
  V34.repair = function (id) {
    id = id || G.equip.weapon;
    if (!id || !ITEMS[id]) { toast('손질할 장비가 없다'); return false; }
    if (!hasForge()) { toast('여기엔 대장간이 없다 · 대장간이 있는 마을로 가라'); return false; }
    var c = condOf(id);
    if (c >= 100) { toast(ITEMS[id].name + '은 이미 좋은 상태다'); return false; }
    var cost = V34.repairCost(id);
    if ((G.gold || 0) < cost) { toast('손질값 ' + cost + '금화가 모자란다'); return false; }
    gold(-cost); V34.setCond(id, 100); st().repaired++;
    try { advance(1); } catch (e) { }
    toast(ITEMS[id].name + '을 손질했다 · 상태 100% · ' + cost + '금화');
    try { if (window.sfx) sfx('anvil', { gain: .5 }); } catch (e) { }
    try { render(); } catch (e) { }
    return true;
  };
  /* 숫돌로 그 자리에서 간다 */
  V34.whet = function (id) {
    id = id || G.equip.weapon;
    if (!id || !ITEMS[id]) { toast('갈 장비가 없다'); return false; }
    if ((G.bag['whetstone'] || 0) < 1) { toast('숫돌이 없다 · 상점에서 살 수 있다'); return false; }
    var c = condOf(id);
    if (c >= 100) { toast(ITEMS[id].name + '은 이미 좋은 상태다'); return false; }
    takeItem('whetstone', 1);
    var now = V34.setCond(id, Math.min(100, c + 25));
    try { advance(1); } catch (e) { }
    toast('숫돌로 ' + ITEMS[id].name + '을 갈았다 · 상태 ' + now + '%');
    try { render(); } catch (e) { }
    return true;
  };
  V34.wearFacts = function () {
    var out = [];
    ['weapon', 'armor', 'charm'].forEach(function (k) {
      var id = G.equip[k]; if (!id || !ITEMS[id]) return;
      out.push({ slot: k, id: id, name: ITEMS[id].name, cond: condOf(id), k: k === 'charm' ? 1 : V34.gearK(k) });
    });
    return out;
  };
  function barOf(c) {
    var col = c >= 70 ? '#7fbf6a' : c >= 40 ? '#d8b054' : '#cf5a42';
    return '<span class="v34cond"><i style="width:' + cl(c, 0, 100) + '%;background:' + col + '"></i></span>';
  }
  V34.gearHtml = function () {
    var list = V34.wearFacts(), has = hasForge(), stones = G.bag['whetstone'] || 0;
    var h = '<div class="card v34gear"><h3>장비 손질</h3><div class="small mb6">싸울수록 무기와 방어구가 닳는다. 닳면 손끝과 몸가짐이 무뎌진다.</div>';
    list.forEach(function (g) {
      h += '<div class="v34gearrow"><div class="v34gline"><b>' + es(g.name) + '</b>' +
        '<span class="small">상태 ' + g.cond + '%' + (g.k < .999 ? ' · 성능 ' + Math.round(g.k * 100) + '%' : '') + '</span></div>' +
        barOf(g.cond) +
        (g.slot === 'charm' ? '' :
          '<div class="grid2 mt6">' +
          '<button class="btn sm ' + (has && g.cond < 100 && G.gold >= V34.repairCost(g.id) ? 'gold' : 'ghost') + '" onclick="V34.repair(\'' + g.id + '\')">대장간 손질 · ' + V34.repairCost(g.id) + '금화</button>' +
          '<button class="btn sm ' + (stones && g.cond < 100 ? '' : 'ghost') + '" onclick="V34.whet(\'' + g.id + '\')">' + (stones ? '숫돌로 간다 · ' + stones : '숫돌 없음') + '</button></div>') +
        '</div>';
    });
    h += '<div class="small mt4">' + (has ? '대장간이 있다 · 값을 치르면 한 번에 100%까지 손질한다' : '대장간이 있는 마을에서 손질할 수 있다') + '</div></div>';
    return h;
  };

  /* ══ 3. 살아있는 시세 ═══════════════════════════════════ */
  var PRODUCE = {
    port: ['소금', '술', '기름', '먹이'], coast: ['소금', '먹이'],
    forest: ['목재', '꿀', '약재'], swamp: ['천', '약재'], lake: ['약재', '먹이'],
    canyon: ['철', '보석', '연료'], peaks: ['철', '연료', '가죽'], tomb: ['약재', '종이'],
    ruins: ['보석', '유리'], temple: ['종이', '소품'], tower: ['유리', '종이'],
    fortress: ['철', '말'], capital: ['비단', '도자기', '소품', '종이'],
    plains: ['곡물', '먹이'], domain: ['곡물', '목재'], village: ['곡물', '먹이', '목재']
  };
  var GATHER_CAT = {
    herb: ['약재'], wood: ['목재', '연료'], food: ['곡물', '먹이', '소금'],
    ore: ['철', '보석', '연료'], stone: ['연료', '도자기']
  };
  var ALLCAT = ['향신료', '비단', '도자기', '목재', '곡물', '소금', '철', '약재', '술', '말', '종이', '유리', '보석', '가죽', '천', '기름', '꿀', '소품', '먹이', '연료'];
  function produceOf(place) {
    var out = {};
    var r = (window.REG && REG[place]) || null;
    if (r) {
      var g = r.gathers || {};
      Object.keys(g).forEach(function (k) {
        (GATHER_CAT[k] || []).forEach(function (c) { out[c] = 1; });
      });
    }
    (PRODUCE[place] || []).forEach(function (c) { out[c] = 1; });
    if (!Object.keys(out).length) { out['곡물'] = 1; out['먹이'] = 1; }
    return out;
  }
  function demandOf(place) {
    var p = produceOf(place);
    var pool = ALLCAT.filter(function (c) { return !p[c]; });
    var h = hash('demand|' + place + '|' + Math.floor((G.day - 1) / 7));
    var a = pool[h % _len(pool)];
    var b = pool[(h >>> 5) % _len(pool)] || a;
    var out = {};
    [a, b].forEach(function (c) { if (c) out[c] = 1; });
    return out;
  }
  function _len(a) { return Math.max(1, a.length); }
  var SEASON = {
    '봄': { '곡물': .92, '약재': .9, '향신료': .95 },
    '여름': { '술': 1.2, '먹이': .92, '꿀': 1.1 },
    '가을': { '곡물': .86, '꿀': .9, '가죽': .92 },
    '겨울': { '먹이': 1.18, '곡물': 1.16, '연료': 1.3, '철': 1.1, '술': 1.18 }
  };
  function unrestOf(place) {
    try { return (window.V32 && V32.wanted(place) > 0) ? 1 : 0; } catch (e) { return 0; }
  }
  function warOn() {
    try {
      return !!(G.flags['war'] || G.flags['warfare'] || G.flags['kingdomwar'] || (G.king && G.king.war) ||
        (G.city && G.city.war) || (G.world && G.world.war));
    } catch (e) { return false; }
  }
  var UNREST = { '곡물': 1.22, '먹이': 1.22, '철': 1.25, '소금': 1.15, '비단': .88, '보석': .85, '소품': .9, '유리': .92 };
  var WAR = { '철': 1.28, '말': 1.3, '먹이': 1.16, '가죽': 1.12, '비단': .9, '향신료': .92 };
  function priceAt(place, good, sell) {
    var it = ITEMS[good]; if (!it) return 1;
    var cat = it.cat || '';
    var base = it.price || 1;
    var p = produceOf(place), d = demandOf(place);
    var mul = 1;
    if (p[cat]) mul *= .78; else if (d[cat]) mul *= 1.24;
    var sm = SEASON[G.season || '봄'] || {};
    if (sm[cat]) mul *= sm[cat];
    if (unrestOf(place) && UNREST[cat]) mul *= UNREST[cat];
    if (warOn() && WAR[cat]) mul *= WAR[cat];
    var h = hash('m|' + place + '|' + good + '|' + G.day);
    mul *= .93 + (h % 140) / 1000;          /* 날마다 ±7% */
    var v = base * mul;
    if (!sell) v *= 1.0; else v *= .95;
    return Math.max(1, Math.round(v));
  }
  V34.priceAt = priceAt;
  V34.market = function (place) {
    place = place || G.place;
    var p = produceOf(place), d = demandOf(place);
    var cats = Object.keys(p).concat(Object.keys(d));
    var spec = [], need = [];
    Object.keys(p).forEach(function (c) {
      var h = hash('sp|' + place + '|' + c + '|' + G.day);
      var goods = TRADE_GOODS.filter(function (g) { return ITEMS[g] && ITEMS[g].cat === c; });
      if (goods.length) spec.push({ cat: c, name: ITEMS[goods[h % goods.length]].name, id: goods[h % goods.length] });
    });
    Object.keys(d).forEach(function (c) {
      var h = hash('nd|' + place + '|' + c + '|' + G.day);
      var goods = TRADE_GOODS.filter(function (g) { return ITEMS[g] && ITEMS[g].cat === c; });
      if (goods.length) need.push({ cat: c, name: ITEMS[goods[(h >>> 4) % goods.length]].name, id: goods[(h >>> 4) % goods.length] });
    });
    var facts = [];
    if (SEASON[G.season || '봄']) {
      var sm = SEASON[G.season || '봄'];
      var ups = Object.keys(sm).filter(function (c) { return sm[c] > 1; });
      var downs = Object.keys(sm).filter(function (c) { return sm[c] < 1; });
      if (ups.length) facts.push(G.season + ' · ' + ups.join('·') + ' 값이 오른다');
      if (downs.length) facts.push(G.season + ' · ' + downs.join('·') + ' 값이 내린다');
    }
    if (unrestOf(place)) facts.push('마을에 수배가 붙어 곡식·쇠가 오르고 사치품이 내린다');
    if (warOn()) facts.push('전쟁 중 · 쇠·말·먹이 값이 오른다');
    /* 같은 이름이 두 번 나오지 않게 */
    function uniq(list) {
      var seen = {}, out = [];
      list.forEach(function (x) { if (!x || seen[x.name]) return; seen[x.name] = 1; out.push(x); });
      return out;
    }
    return { place: place, name: (REG[place] && REG[place].name) || place, spec: uniq(spec).slice(0, 3), need: uniq(need).slice(0, 3), facts: facts };
  };
  V34.bestSale = function (good, from) {
    var out = [];
    Object.keys(REG).forEach(function (p) {
      var r = REG[p]; if (!r) return;
      var open = p === 'village' || !!(G.flags && G.flags['rg_' + p]);
      out.push({ place: p, name: r.name, price: priceAt(p, good, true), open: open ? 1 : 0 });
    });
    out.sort(function (a, b) { return b.price - a.price; });
    var cheapest = 1e9;
    Object.keys(REG).forEach(function (p) { cheapest = Math.min(cheapest, priceAt(p, good, false)); });
    var best = out[0] || { price: 0 };
    return { best: out.slice(0, 3), margin: best.price - cheapest, buyLow: cheapest, sellHigh: best.price };
  };
  /* 상점 값에도 이 시세를 얹는다 (교역품만 · 폭은 좁게) */
  var _priceOf = window.priceOf;
  if (_priceOf && !_priceOf.__v34) {
    window.priceOf = function (id, buy) {
      var base = _priceOf.apply(null, arguments);
      try {
        var it = ITEMS[id];
        if (it && it.kind === '교역품') {
          var m = priceAt(G.place, id, !buy);
          var ref = it.price || 1;
          var k = cl(m / ref, .7, 1.4);
          return Math.max(1, Math.round(base * k));
        }
      } catch (e) { }
      return base;
    };
    window.priceOf.__v34 = 1;
  }
  /* 무역 화면에 '어디에 팔면 남는가' */
  function tradeLiveHtml() {
    var s = st();
    var carry = [];
    Object.keys(G.trade && G.trade.stock ? G.trade.stock : {}).forEach(function (g) { if (G.trade.stock[g] > 0 && ITEMS[g]) carry.push({ id: g, n: G.trade.stock[g], where: '짐' }); });
    Object.keys(G.bag || {}).forEach(function (g) { if (G.bag[g] > 0 && ITEMS[g] && ITEMS[g].kind === '교역품') carry.push({ id: g, n: G.bag[g], where: '가방' }); });
    var h = '<div class="card v34mkt"><h3>살아있는 시세</h3>';
    var mk = V34.market(G.place);
    h += '<div class="small">' + es(mk.name) + ' · ' + G.season + ' · ' + es(G.weather || '맑음') + '</div>';
    h += '<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">' +
      mk.spec.map(function (x) { return '<span class="pill v34down">특산 ' + es(x.name) + '</span>'; }).join('') +
      mk.need.map(function (x) { return '<span class="pill v34up">귀함 ' + es(x.name) + '</span>'; }).join('') + '</div>';
    if (mk.facts.length) h += '<div class="small mt6">' + mk.facts.map(es).join('<br>') + '</div>';
    if (carry.length) {
      h += '<div class="sechead mt8"><span>어디에 팔면 남는가</span></div>';
      h += '<table class="tbl v34tbl"><tr><td>물건</td><td>가장 비싼 곳</td><td>값</td><td>이익</td></tr>';
      carry.slice(0, 8).forEach(function (c) {
        var b = V34.bestSale(c.id);
        var top = b.best[0] || {};
        var profit = b.margin * c.n;
        h += '<tr><td>' + es(ITEMS[c.id].name) + ' <span class="small">' + c.n + '</span></td>' +
          '<td>' + es(top.name || '') + '</td>' +
          '<td>' + (top.price || 0) + '</td>' +
          '<td class="' + (profit > 0 ? 'v34plus' : 'v34minus') + '">' + (profit > 0 ? '+' : '') + profit + '</td></tr>';
      });
      h += '</table>';
      h += '<div class="small">이익은 가장 싼 곳에서 사서 가장 비싼 곳에 팔 때의 차이(개당)입니다.</div>';
    } else {
      h += '<div class="small mt6">팔 교역품이 없다 · 항구나 도시에서 사 두면 여기저기 값이 다르다.</div>';
    }
    /* 마을마다 특산과 귀한 것 */
    var rows = Object.keys(REG).filter(function (p) { return p === 'village' || (G.flags && G.flags['rg_' + p]); }).slice(0, 8);
    h += '<div class="sechead mt8"><span>마을마다 다른 값</span></div><table class="tbl v34tbl"><tr><td>마을</td><td>특산</td><td>귀한 것</td></tr>';
    rows.forEach(function (p) {
      var m2 = V34.market(p);
      h += '<tr><td>' + es(m2.name) + (p === G.place ? ' <span class="small">지금</span>' : '') + '</td>' +
        '<td class="v34down">' + m2.spec.slice(0, 2).map(function (x) { return es(x.name); }).join(' · ') + '</td>' +
        '<td class="v34up">' + m2.need.slice(0, 2).map(function (x) { return es(x.name); }).join(' · ') + '</td></tr>';
    });
    h += '</table><div class="small">특산은 싸고, 귀한 것은 비싸다. 계절과 소동에 따라 값이 또 오르내린다.</div></div>';
    return h;
  }
  V34.tradeHtml = tradeLiveHtml;
  var _trade = window.VIEWS && VIEWS.trade;
  if (_trade && !_trade.__v34) {
    VIEWS.trade = function (sc) {
      var r = _trade.apply(this, arguments);
      try { afterTabs(sc, '<div class="v34mkthost">' + tradeLiveHtml() + '</div>'); } catch (e) { }
      return r;
    };
    VIEWS.trade.__v34 = 1;
  }
  /* 상점에도 이 마을 사정을 붙인다 */
  var _shop = window.VIEWS && VIEWS.shop;
  if (_shop && !_shop.__v34) {
    VIEWS.shop = function (sc) {
      var r = _shop.apply(this, arguments);
      try {
        if (window.V32 && V32.shut && V32.shut(G.place)) return r;
        var mk = V34.market(G.place);
        var h = '<div class="card v34mkt"><h3>' + es(mk.name) + '의 사정</h3>' +
          '<div class="row" style="gap:6px;flex-wrap:wrap">' +
          mk.spec.map(function (x) { return '<span class="pill v34down">특산 · ' + es(x.name) + ' 싸다</span>'; }).join('') +
          mk.need.map(function (x) { return '<span class="pill v34up">귀함 · ' + es(x.name) + ' 비싸다</span>'; }).join('') + '</div>' +
          (mk.facts.length ? '<div class="small mt6">' + mk.facts.map(es).join('<br>') + '</div>' : '') +
          '<div class="small mt6">무역 화면에서 어디에 팔면 남는지 한눈에 볼 수 있다.</div>' +
          '<button class="btn ghost wide mt6" onclick="go(\'trade\')">무역 화면으로</button></div>';
        afterTabs(sc, '<div class="v34mkthost">' + h + '</div>');
      } catch (e) { }
      return r;
    };
    VIEWS.shop.__v34 = 1;
  }
  /* 무역 화면에서 사고팔 때도 이 시세를 쓴다 (보이는 값과 실제 값이 같게) */
  if (window.ACT && ACT.landBuy && !ACT.landBuy.__v34) {
    ACT.landBuy = function (good) {
      try { landInit(); } catch (e) { return; }
      if (!ITEMS[good]) return;
      var p = priceAt(G.place, good, false);
      if (G.trade.credit < 20) { toast('신용이 낮아 거래를 거절당했다'); return; }
      if (carryLoad() + 1 > carryCap()) { toast('짐이 너무 무겁다 · 수레를 늘려라'); return; }
      if (G.gold < p) { toast('금화가 모자란다'); return; }
      gold(-p); G.trade.stock[good] = (G.trade.stock[good] || 0) + 1;
      toast(ITEMS[good].name + '을(를) ' + p + '금화에 샀다 · 짐 ' + carryLoad() + '/' + carryCap());
      render();
    };
    ACT.landBuy.__v34 = 1;
  }
  if (window.ACT && ACT.landSell && !ACT.landSell.__v34) {
    ACT.landSell = function (good) {
      try { landInit(); } catch (e) { return; }
      if (!(G.trade.stock[good] > 0)) { toast('팔 물건이 없다'); return; }
      var p = priceAt(G.place, good, true);
      G.trade.stock[good]--; if (G.trade.stock[good] <= 0) delete G.trade.stock[good];
      gold(p); G.trade.credit = cl((G.trade.credit || 0) + 1, 0, 100);
      try { G.stats.tradeProfit = (G.stats.tradeProfit || 0) + p; } catch (e) { }
      toast(ITEMS[good].name + '을(를) ' + p + '금화에 팔았다');
      render();
    };
    ACT.landSell.__v34 = 1;
  }
  V34.marketFacts = function (place) {
    place = place || G.place;
    var mk = V34.market(place);
    return { place: place, spec: mk.spec.map(function (x) { return x.name; }), need: mk.need.map(function (x) { return x.name; }), facts: mk.facts };
  };

  /* ══ 4. 수배범 추적 ═════════════════════════════════════ */
  var FIELD_EDGE = ['북쪽 바위 곁', '남쪽 수풀 뒤', '동쪽 길가', '서쪽 그루터기 옆', '시냇가 아래', '오래된 표지석 뒤'];
  function fugCell(uid, sc) {
    var h = hash('fug|' + uid);
    var w = (sc && sc.W) || 46, hh = (sc && sc.H) || 42;
    var x = 8 + (h % Math.max(1, w - 16));
    var y = 12 + ((h >>> 8) % Math.max(1, hh - 18));
    return { x: x, y: y };
  }
  function fugList(place) {
    var s = st(), out = [];
    Object.keys(s.fug).forEach(function (k) {
      var f = s.fug[k];
      if (!f || f.caught) return;
      if (place && f.place !== place) return;
      out.push(f);
    });
    return out;
  }
  V34.isFugitive = function (uid) { return !!(st().fug || {})[uid]; };
  V34.fugitives = function (place) { return fugList(place).map(function (f) { return { uid: f.uid, name: f.name, place: f.place, bounty: f.bounty, clue: f.clue, day: f.day }; }); };
  V34.onEscape = function (bad, place) {
    if (!bad || !bad.uid) return;
    var s = st();
    var nw = null;
    try { nw = window.V32 ? V32.npcWanted(bad.uid) : null; } catch (e) { }
    var bounty = 0;
    try { bounty = (window.V32 && V32.npcBounty) ? V32.npcBounty(bad.uid) : 0; } catch (e) { }
    if (!bounty) bounty = 40 + Math.round((G.level || 1) * 6);
    var c = fugCell(bad.uid, null);
    var placeName = (REG[place] && REG[place].name) || '마을';
    s.fug[bad.uid] = {
      uid: bad.uid, name: bad.name || '무법자', place: place || G.place,
      day: day(), bounty: bounty, cell: c, clue: placeName + ' 바깥 들판 · ' + pick(FIELD_EDGE),
      caught: 0, tries: 0
    };
    try { toast(J(bad.name || '무법자', '이') + ' 마을을 벗어나 들판으로 달아났다 · 현상금 게시판에 단서가 붙었다'); } catch (e) { }
    return s.fug[bad.uid];
  };
  V34.onCaught = function (uid, how) {
    var s = st();
    if (s.fug[uid]) { s.fug[uid].caught = 1; try { delete s.fug[uid]; } catch (e) { } }
    try { if (window.V32 && V32.jailNpc) { /* 이미 처리 */ } } catch (e) { }
  };
  /* 들판에 수배 표식을 달고 세운다 */
  function spawnFugitives(sc) {
    if (!sc || sc.mode !== 'field') return 0;
    var list = fugList(G.place);
    if (!list.length) return 0;
    if (!sc.__v34fug) sc.__v34fug = {};
    var made = 0;
    list.forEach(function (f) {
      if (sc.__v34fug[f.uid]) return;
      var c = fugCell(f.uid, sc);
      /* 소품과 겹치지 않게 자리를 조금 비킨다 */
      var tries = 0;
      while (tries++ < 40) {
        var clash = false;
        for (var i = 0; i < sc.items.length; i++) {
          var it0 = sc.items[i];
          if (!it0.gone && Math.hypot((it0.x || 0) - c.x, (it0.y || 0) - c.y) < 2.2) { clash = true; break; }
        }
        if (!clash) break;
        c.x = cl(4 + ((c.x + 7) % Math.max(1, sc.W - 8)), 3, sc.W - 3);
        c.y = cl(4 + ((c.y + 5) % Math.max(1, sc.H - 8)), 9, sc.H - 3);
      }
      var nm = f.name;
      var a = {
        kind: 'npc', src: 'img/btl/raider.png', x: c.x, y: c.y, h: 1.76, dir: 1,
        wander: 1.2, speed: .42, moving: 0, phase: hash(f.uid) % 6, home: { x: c.x, y: c.y },
        w27: 1, uid: f.uid, v34fug: 1, paint: (window.V27 && V27.npcPaint) || null
      };
      sc.actors.push(a);
      var it = {
        key: 'v34fug|' + f.uid, kind: 'npc', id: f.uid, x: c.x, y: c.y, stand: 1.4, src: '',
        label: '수배자 ' + nm, sub: '덮치거나 포박한다', tone: '#ffb49a', miniCol: 'rgba(226,90,60,.95)',
        mini: false, w27: 1, follow: a, h: 1.76
      };
      sc.items.push(it);
      try { if (window.ISO && ISO.addMark) ISO.addMark({ x: c.x, y: c.y, t: 'battle', label: '수배자', col: '#e0563c' }); } catch (e) { }
      sc.__v34fug[f.uid] = it;
      made++;
    });
    return made;
  }
  V34.spawnInScene = function (sc) { return spawnFugitives(sc); };
  var _mount34 = window.ISO && ISO.mount;
  if (_mount34 && !_mount34.__v34) {
    ISO.mount = function (o) {
      var sc = _mount34.apply(ISO, arguments);
      try {
        if (sc && sc.mode === 'field') {
          setTimeout(function () {
            try {
              if (!sc.alive) return;
              var n = spawnFugitives(sc);
              if (n && UI.v34Track) {
                var f = st().fug[UI.v34Track];
                if (f) toast('수배자 ' + f.name + '가 이 들판에 있다 · 붉은 표식을 찾아라');
              }
            } catch (e) { }
          }, 260);
        }
      } catch (e) { }
      return sc;
    };
    ISO.mount.__v34 = 1;
  }
  /* 수배자에게 말을 걸면 */
  if (window.npcOpen && !window.npcOpen.__v34) {
    var _npc34 = window.npcOpen;
    window.npcOpen = function (id, o) {
      var s = String(id || '');
      var f = st().fug[s];
      if (f || /^v34fug\|/.test(s)) {
        var uid = f ? s : s.replace(/^v34fug\|/, '');
        f = f || st().fug[uid];
        if (!f) {
          /* 이미 잡혔거나 지난 수배자 */
          return _npc34.apply(this, arguments);
        }
        V34.fugOpen(f);
        return;
      }
      return _npc34.apply(this, arguments);
    };
    window.npcOpen.__v34 = 1;
  }
  V34.fugOpen = function (f) {
    if (!f) return;
    var placeName = (REG[f.place] && REG[f.place].name) || '마을';
    modal('<div class="npctalk v34fugbox"><h3>수배자 ' + es(f.name) + '</h3>' +
      '<p class="lead">' + es(f.clue) + '에 몸을 숨기고 있다. 허리춤에 남의 전대가 매달려 있고, 눈이 마주치자 손이 칼자루로 간다.</p>' +
      '<div class="warnbox mt8">' + es(placeName) + '의 수배 · 현상금 ' + f.bounty + '금화 · ' + (day() - f.day + 1) + '일째 쫓는 중</div>' +
      '<div class="small mt6">덮치면 칼로 맞붙는다. 기진맥진하게 만들면 포박해 관청에 넘길 수 있고, 값은 넘길 때 나온다.</div>' +
      '<div class="grid2 mt10">' +
      '<button class="btn ember" onclick="closeModal();V34.fightFug(\'' + es(f.uid) + '\')">덮친다</button>' +
      '<button class="btn" onclick="closeModal();V34.fightFug(\'' + es(f.uid) + '\',1)">포박하러 든다</button>' +
      '</div><button class="btn ghost wide mt6" onclick="closeModal()">물러난다</button></div>');
  };
  V34.fightFug = function (uid, capture) {
    var f = st().fug[uid]; if (!f) { toast('이미 잡혔거나 사라진 자다'); return; }
    try {
      startBattle('bandit', { back: UI.view === 'region' ? 'region' : 'hunt', count: 1 });
      if (UI.battle) {
        UI.battle.v27 = { uid: uid, name: f.name, from: 'v34fug' };
        UI.battle.v34cap = capture ? 1 : 0;
        if (window.btlRaidTitle) btlRaidTitle(f.name, 'human');
        if (UI.battle.foe) { UI.battle.foe.art = 'human'; UI.battle.foe.baseName = f.name; }
      }
      f.tries++;
      /* 들판에서 사라진다 (전투로 넘어간다) */
      var sc = window.SCENE;
      if (sc && sc.__v34fug && sc.__v34fug[uid]) {
        var it = sc.__v34fug[uid];
        it.gone = 1; if (it.follow) { it.follow.hidden = 1; it.follow.w27gone = 1; }
      }
      if (capture) try { toast('사로잡을 생각으로 칼을 뽑았다 · 체력을 떨어뜨려 포박하라'); } catch (e) { }
    } catch (e) { toast('칼을 뽑았지만 상대가 사라졌다'); }
  };
  /* 수배자가 쓰러지거나 잡히면 기록을 지운다 */
  var _jailNpc = window.V32 && V32.jailNpc;
  if (_jailNpc && !_jailNpc.__v34) {
    V32.jailNpc = function (uid, how) {
      var r = _jailNpc.apply(this, arguments);
      try { V34.onCaught(uid, how); } catch (e) { }
      return r;
    };
    V32.jailNpc.__v34 = 1;
  }
  /* 게시판에서 추적한다 */
  V34.trackTo = function (uid) {
    var f = st().fug[uid]; if (!f) { toast('그 수배자는 이미 잡혔다'); return; }
    try { closeModal(); } catch (e) { }
    UI.v34Track = uid;
    var placeName = (REG[f.place] && REG[f.place].name) || '마을';
    toast('단서 · ' + f.clue + ' · ' + placeName + ' 바깥 들판으로 간다');
    if (G.place !== f.place) {
      try { ACT.travel(f.place); } catch (e) { }
      setTimeout(function () { try { go('hunt'); } catch (e) { } }, 600);
    } else {
      setTimeout(function () { try { go('hunt'); } catch (e) { } }, 300);
    }
  };
  var _bounty34 = window.VIEWS && VIEWS.bounty;
  if (_bounty34 && !_bounty34.__v34) {
    VIEWS.bounty = function (sc) {
      var r = _bounty34.apply(this, arguments);
      try {
        var list = fugList();
        if (!list.length) return r;
        var h = '<div class="card v34fugcard"><h3>들판으로 달아난 수배자</h3>' +
          '<div class="small">마을 소동에서 경비병을 눕히고 달아난 자들이다. 단서를 따라 들판에서 찾아낼 수 있다.</div>';
        list.forEach(function (f) {
          var placeName = (REG[f.place] && REG[f.place].name) || '마을';
          h += '<div class="v34fugrow"><div class="row between"><span><b>' + es(f.name) + '</b><br>' +
            '<span class="small">' + es(f.clue) + ' · ' + (day() - f.day + 1) + '일째</span></span>' +
            '<span class="pill hot">' + f.bounty + '금화</span></div>' +
            '<div class="grid2 mt6"><button class="btn sm gold" onclick="V34.trackTo(\'' + es(f.uid) + '\')">단서를 따라 ' + es(placeName) + ' 들판으로</button>' +
            (G.place === f.place ? '<button class="btn sm" onclick="go(\'hunt\')">바로 들판으로</button>' : '<button class="btn sm" onclick="V34.peekClue(\'' + es(f.uid) + '\')">단서를 더 듣는다</button>') +
            '</div></div>';
        });
        h += '</div>';
        afterTabs(sc, '<div class="v34fughost">' + h + '</div>');
      } catch (e) { }
      return r;
    };
    VIEWS.bounty.__v34 = 1;
  }
  V34.peekClue = function (uid) {
    var f = st().fug[uid]; if (!f) return;
    var placeName = (REG[f.place] && REG[f.place].name) || '마을';
    var extra = pick(['밤에 불을 피우지 않는다고 한다', '말발굽 소리를 피해 다닌다', '들판에 선 사람에게 말을 걸면 아는 체한다', '붉은 천 조각을 허리에 두른다']);
    toast('단서 · ' + placeName + ' 바깥 들판에서 보았다더라 · ' + extra);
  };

  /* ══ 5. 동료의 공황 퇴각 ═══════════════════════════════ */
  function allyTac(i) { var b = B(); return b && b.tac && b.tac.allies ? b.tac.allies[i] : null; }
  function heroNear(c, tac) {
    if (!c || !tac) return false;
    return Math.abs(c.x - tac.hero.x) + Math.abs(c.y - tac.hero.y) <= 1;
  }
  V34.retreatPass = function () {
    var b = B(); if (!b || b.done || !b.tac) return 0;
    var made = 0;
    (b.allies || []).forEach(function (a, i) {
      if (a.hp <= 0 || a.escaped) return;
      var m = a.morale == null ? 64 : a.morale;
      if (m > 12) {
        if (a.retreated === 1 && m > 26) { a.retreated = 0; try { pushLog(a.name + '이(가) 숨을 고르고 다시 앞에 선다', 'me'); } catch (e) { } }
        return;
      }
      var c = allyTac(i);
      if (!c) return;
      if (heroNear(c, b.tac)) {
        try { V33.moraleAlly(a, 6); } catch (e) { }
        try { pushLog(a.name + '은(는) 내 곁에 붙어 버틴다', 'sys'); } catch (e) { }
        return;
      }
      if (a.retreated === 1) {
        a.retreated = 2; a.escaped = 1; made++;
        st().retreats++;
        try { pushLog(a.name + '이(가) 겁에 질려 등을 돌렸다 · 전장 밖으로 달아났다', 'sys'); } catch (e) { }
        try { toast(a.name + '이(가) 달아났다 · 격려하면 붙잡을 수 있다'); } catch (e) { }
        try { render(); } catch (e) { }
        return;
      }
      if (m <= 6 || chance(.6)) {
        a.retreated = 1; made++;
        try {
          c.x = Math.max(0, c.x - 2);
          pushLog(a.name + '이(가) 겁에 질려 전장 끝으로 물러난다 · 격려하면 다시 앞에 선다', 'sys');
        } catch (e) { }
        try { render(); } catch (e) { }
      }
    });
    return made;
  };
  var _et34 = window.enemyTurn;
  if (_et34 && !_et34.__v34) {
    window.enemyTurn = function () {
      var r = _et34.apply(this, arguments);
      try { V34.retreatPass(); } catch (e) { }
      return r;
    };
    window.enemyTurn.__v34 = 1;
  }
  V34.encourage = function (idx) {
    var b = B(); if (!b || b.done) { toast('지금은 격려할 수 없다'); return false; }
    var list = (b.allies || []).map(function (a, i) { return { a: a, i: i }; });
    var tgt = null;
    if (idx != null && list[idx]) tgt = list[idx];
    if (!tgt) {
      var cand = list.filter(function (x) { return x.a.hp > 0 && x.a.retreated; });
      if (!cand.length) cand = list.filter(function (x) { return x.a.hp > 0 && (x.a.morale == null ? 64 : x.a.morale) <= 40; });
      if (!cand.length) cand = list.filter(function (x) { return x.a.hp > 0; });
      tgt = cand.sort(function (p, q) { return (p.a.morale || 64) - (q.a.morale || 64); })[0];
    }
    if (!tgt) { toast('격려할 동료가 없다'); return false; }
    var a = tgt.a;
    a.retreated = 0; a.escaped = 0; a.panic = 0;
    try { V33.moraleAlly(a, 30); } catch (e) { a.morale = cl((a.morale || 60) + 30, 0, 100); }
    var c = allyTac(tgt.i);
    if (c && b.tac) { c.x = cl(c.x, 0, 1); }
    st().encouraged++;
    try { pushLog('내가 ' + J(a.name, '을') + ' 불러 세운다 · “아직 여기 서 있어라.” 사기가 오른다', 'me'); } catch (e) { }
    try { if (window.sfx) sfx('levelup', { gain: .4 }); } catch (e) { }
    try { render(); } catch (e) { }
    /* 격려는 내 한 수를 쓴다 */
    try { if (!b.done && b.deployed && !b.waiting) turnEnd(); } catch (e) { }
    return true;
  };
  /* 전장에 '격려' 단추와 '물러남·달아남' 표시를 붙인다 */
  function allyPanicMarks(sc, b) {
    if (!b) return;
    var els = sc.querySelectorAll('.btl2 .bunits .unit.ally:not(.me)');
    Array.prototype.forEach.call(els, function (u, i) {
      var a = (b.allies || [])[i]; if (!a) return;
      u.classList.remove('v34back', 'v34gone');
      var old = u.querySelector('.v34state'); if (old) old.parentNode.removeChild(old);
      if (a.escaped) { u.classList.add('v34gone'); }
      else if (a.retreated === 1) { u.classList.add('v34back'); }
      if (a.escaped || a.retreated === 1) {
        var k = document.createElement('i');
        k.className = 'v33flinch panic v34state';
        k.textContent = a.escaped ? '· 달아남' : '· 물러남';
        /* 같은 뜻의 '겁먹음' 표시가 함께 있으면 겹쳐 읽히니 하나만 남긴다 */
        Array.prototype.forEach.call(u.querySelectorAll('.v33flinch'), function (o) {
          if (!o.classList.contains('v34state')) o.parentNode.removeChild(o);
        });
        var nm = u.querySelector('.untop') || u.querySelector('.unm');
        if (nm) nm.appendChild(k); else u.appendChild(k);
      }
    });
    /* 격려 단추 */
    var hl = sc.querySelector('.btl2 .hline');
    if (hl) {
      var need = (b.allies || []).some(function (a) { return a.hp > 0 && (a.retreated || (a.morale == null ? 64 : a.morale) <= 35); });
      var btn = hl.querySelector('.v34enc');
      if (need && !b.done) {
        if (!btn) {
          btn = document.createElement('button');
          btn.className = 'hlog v34enc';
          btn.textContent = '격려한다';
          btn.onclick = function () { V34.encourage(); };
          hl.appendChild(btn);
        }
      } else if (btn) btn.parentNode.removeChild(btn);
    }
  }
  /* 전장 위에 부상·장비 닳음을 한 줄로 알린다 */
  function battleChips(sc) {
    var stt = sc.querySelector('.btl2 .tacstat'); if (!stt) return;
    Array.prototype.forEach.call(stt.querySelectorAll('.v34chip'), function (e) { if (e.parentNode) e.parentNode.removeChild(e); });
    function chip(txt, cls) {
      var e = document.createElement('i');
      e.className = 'v32chip v34chip' + (cls ? ' ' + cls : '');
      e.textContent = txt;
      stt.appendChild(e);
    }
    try {
      var s = st();
      if (s.inj.length) chip('부상 ' + s.inj.length + ' · ' + s.inj[0].kind, 'hurt');
      var wc = G.equip && G.equip.weapon ? V34.cond(G.equip.weapon) : 100;
      if (wc < 40) chip('무기 닳음 ' + wc + '%', 'worn');
      var ac = G.equip && G.equip.armor ? V34.cond(G.equip.armor) : 100;
      if (ac < 40) chip('방어구 닳음 ' + ac + '%', 'worn');
    } catch (e) { }
  }
  if (window.TAC && TAC.afterLayout && !TAC.afterLayout.__v34) {
    var _after34 = TAC.afterLayout;
    TAC.afterLayout = function (sc, b) {
      var r = _after34.apply(this, arguments);
      try { allyPanicMarks(sc, b); } catch (e) { }
      try { battleChips(sc); } catch (e) { }
      return r;
    };
    TAC.afterLayout.__v34 = 1;
  }
  /* 싸움이 끝나면 달아났던 동료는 돌아온다 (사기는 조금 오른 채) */
  var _win34 = window.winBattle;
  if (_win34 && !_win34.__v34) {
    window.winBattle = function () {
      var b = B();
      var r = _win34.apply(null, arguments);
      try {
        (b && b.allies || []).forEach(function (a) { if (a.retreated) { a.retreated = 0; a.escaped = 0; } });
      } catch (e) { }
      return r;
    };
    window.winBattle.__v34 = 1;
  }
  var _flee34 = window.fleeBattle;
  if (_flee34 && !_flee34.__v34) {
    window.fleeBattle = function () {
      var b = B();
      var r = _flee34.apply(null, arguments);
      try { (b && b.allies || []).forEach(function (a) { a.retreated = 0; a.escaped = 0; }); } catch (e) { }
      return r;
    };
    window.fleeBattle.__v34 = 1;
  }
  ACT.v34Encourage = function (i) { V34.encourage(i); };
  V34.retreatFacts = function () {
    var b = B();
    return b && b.allies ? b.allies.map(function (a) { return { name: a.name, hp: a.hp, morale: Math.round(a.morale == null ? 64 : a.morale), retreated: a.retreated || 0, escaped: !!a.escaped }; }) : [];
  };

  /* ══ 5-b. 동료의 사연·부탁을 성품·고향에 따라 다르게 ══════ */
  /* v33은 직업별 세 마디가 전부여서 같은 직업 동료 둘이 같은 말을 했다.
     v34는 직업(하는 일) × 성품(말투·몸짓) × 고향(어디서 왔는가)을 겹쳐
     같은 사냥꾼이라도 다른 사연이 나오게 하고, 부탁도 성품에 따라
     '물건 건네기'가 아니라 '특정 위협을 쳐 달라'로 갈린다. */
  var JOB_TALE = {
    hunter: { a: '활을 처음 쏜 건 아버지 손을 빌려서였어. 그날 사슴을 놓쳤지.', b: '나무 사이로 숨을 죽이는 법은 그때 배웠어.' },
    woodman: { a: '나무는 베기 전에 소리를 들어야 해. 잘 자란 놈은 속이 비어 있어.', b: '도끼를 쥔 손이 굳은 날은 나무를 베지 않아.' },
    herbalist: { a: '약초는 사람을 살리지만 잘못 쓰면 독이 돼. 그래서 나는 늘 두 번 봐.', b: '당신 상처도 두 번 봤어. 괜찮아.' },
    miner: { a: '갱도가 무너진 날, 돌 틈에서 사흘을 버텼어. 물방울 소리를 세면서.', b: '그 뒤로는 어두운 게 무섭지 않아. 조용한 게 무서울 뿐이야.' },
    smith: { a: '쇠는 거짓말을 안 해. 식은 뒤에 갈라진 자리가 다 보이니까.', b: '그래서 나는 사람도 식힌 뒤에 봐.' },
    cook: { a: '국은 소금보다 정성이 먼저야. 급하게 끓이면 맛이 도망가.', b: '사람도 그래. 급하게 다그치면 마음이 도망가.' },
    trader: { a: '장사는 속이는 게 아니라 견디는 거야. 값을 버티는 사람이 이겨.', b: '당신은 값은 잘 주면서 정은 안 받지? 그게 더 비싼 거야.' },
    soldier: { a: '부대에서 이름 대신 번호로 불렸어. 칠 번.', b: '지금은 이름으로 불러 줘서 고맙군.' },
    archer: { a: '활은 당기는 힘보다 놓는 순간이 중요해. 손끝에서 다 결정되지.', b: '나는 남의 이름으로 쏘아 왔어. 이제는 내 이름으로 쏘고 싶어.' },
    priest: { a: '기도는 소리를 내지 않아. 다만 오래 서 있을 뿐이지.', b: '나는 교단을 버렸소. 신을 버린 건 아니오.' },
    thief: { a: '남의 것을 가져가는 데도 규칙이 있어. 목숨은 가져가지 않아.', b: '그건 값이 안 맞아. 장사도 그렇게 해야 오래가.' },
    adventurer: { a: '지도에 없는 길을 걸으면 값을 치러야 해. 나는 그 값을 여러 번 치렀지.', b: '한 번은 하룻밤 사이에 마을이 사라졌어. 지금도 그 이름을 기억해.' },
    villager: { a: '나는 싸우는 사람이 아니야. 그래도 길은 같이 갈 수 있지.', b: '마을에 돌아가면 제일 하고 싶은 건 마당에 나무 심는 거야.' }
  };
  var TRAIT_SAY = {
    '새침': '……남한테 이런 말 하는 편이 아닌데. 당신이라서 하는 거야.',
    '무뚝뚝': '……말주변이 없어서. 짧게 말해도 알아들었으면 좋겠군.',
    '잔소리': '이런 이야기 한다고 값이 붙는 건 아니지만, 해 둘 말은 해야지.',
    '인정': '당신에게는 말해도 되겠지. 그런 얼굴을 하고 있으니까.',
    '탐욕': '이 이야기의 값은 따로 셈하지. 대신 한 번만 들어 줘.',
    '의심': '누구한테도 말 안 했어. 당신이 어떻게 받을지 모르니까.',
    '수집가': '이 이야기도 내가 모으는 것 중 하나야. 잊히면 안 되니까.'
  };
  var HOME_SAY = {
    village: '안개 마을 골목에서 자랐어. 아침이면 재 냄새가 났지.',
    forest: '안개 숲 가장자리에서 살았어. 나무가 길을 알려 주는 곳이었지.',
    port: '소금 항구 부두에서 자랐어. 파도 소리 없으면 잠도 안 와.',
    canyon: '바위 협곡에서 태어났어. 쇠 두드리는 소리가 자장가였지.',
    peaks: '얼음 봉우리 아래 마을 출신이야. 숨 쉬는 법부터 배웠어.',
    lake: '검은 호수 가에서 컸어. 물이 검어도 배고픈 건 몰랐지.',
    swamp: '수렁 늪에서 살았어. 발이 빠지지 않게 걷는 법은 몸이 기억해.',
    coast: '달빛 해안에서 자랐어. 은빛 모래가 밤마다 길을 놓았지.',
    ruins: '옛 유적 곁에서 살았어. 읽지 못하는 글을 외우며 컸어.',
    capital: '왕도 아르덴에서 살았어. 백 개의 탑이 내 창문을 덮고 있었지.',
    temple: '신전 뜰에서 자랐어. 새벽 종소리를 세며 자랐지.',
    fortress: '검은 성채 아래에서 살았어. 성문은 늘 닫혀 있었지.'
  };
  var KILL_REQ = [
    { id: 'wolf', name: '들늑대', unit: '마리' }, { id: 'goblin', name: '들고블린', unit: '마리' },
    { id: 'bandit', name: '산적', unit: '명' }, { id: 'skeleton', name: '해골병', unit: '명' }
  ];
  function askStore() { var s = st(); if (!s.asks) s.asks = {}; return s.asks; }
  function cidOf(p, cid) { return cid; }
  function personaOf(p, cid) {
    var TRAIT_POOL = ['새침', '무뚝뚝', '잔소리', '인정', '탐욕', '의심', '수집가'];
    var HOME_POOL = ['village', 'forest', 'port', 'canyon', 'peaks', 'lake', 'swamp', 'coast', 'ruins', 'capital', 'temple', 'fortress'];
    var h = hash('persona|' + (cid || '') + '|' + ((p && p.name) || ''));
    var trait = (p && p.trait) || TRAIT_POOL[h % TRAIT_POOL.length];
    var home = (p && (p.home || p.place)) || HOME_POOL[(h >>> 6) % HOME_POOL.length];
    return { trait: trait, home: home, homeName: (REG[home] && REG[home].name) || '어딘가' };
  }
  function askOf(cid, p) {
    var s = askStore();
    var a = s[cid];
    if (a) return a;
    var pr = personaOf(p, cid);
    var h = hash('v34ask|' + cid + '|' + (p && p.job) + '|' + pr.trait + '|' + pr.home);
    var job = (p && p.job) || 'villager';
    var tricky = /새침|무뚝뚝|잔소리/.test(pr.trait) || /soldier|archer|thief/.test(job);
    a = { kind: tricky ? 'kill' : 'item', said: 0, got: 0, done: 0, asked: day(), wait: day() + 1 };
    if (a.kind === 'kill') {
      var k = KILL_REQ[h % KILL_REQ.length];
      a.target = k.id; a.targetName = k.name; a.unit = k.unit; a.n = 2 + (h % 3);
      var cnt = a.n + k.unit;
      a.line = job === 'soldier' ? '내 몫이 아닌 일이지만 · ' + J(k.name, '을') + ' ' + cnt + ' 쳐 줘. 그 길이 아직 내 책임이거든.'
        : job === 'archer' ? '활을 쏠 이유가 필요해 · ' + J(k.name, '이') + ' ' + cnt + '면 충분해.'
          : '내 규칙대로라면 내가 가야 해. 하지만 같이 가 주면 · ' + J(k.name, '을') + ' ' + cnt + ' 끝낼 수 있어.';
    } else {
      var IT = { hunter: ['meat', 2], woodman: ['wood', 3], herbalist: ['herb', 2], miner: ['ore', 2], smith: ['ore', 3], cook: ['herb', 3], trader: ['salt', 2], adventurer: ['potion', 1], villager: ['bread', 1], thief: ['bread', 2], priest: ['boneash', 2] }[job] || ['bread', 1];
      a.item = IT[0]; a.n = IT[1];
      a.line = itemName(IT[0]) + ' ' + IT[1] + '만 있으면 되는데 · ' + (job === 'smith' ? '당신 검을 벼리고 싶어서.' : job === 'cook' ? '오늘은 제대로 된 걸 끓여 줄게.' : '이 길에서 쓸 데가 있어서.');
    }
    s[cid] = a;
    return a;
  }
  function bondOf(cid) { return (window.V33 && V33.bond) ? V33.bond(cid) : null; }
  V34.askOf = function (cid, p) { return askOf(cid, p); };
  function pOf(cid) {
    var p = null;
    try {
      var m = window.COMPS && COMPS[cid];
      if (m && m.uid && V27() && V27.profileOf) p = V27.profileOf(m.uid);
      if (!p && G.comps && G.comps[cid] && G.comps[cid].uid && V27() && V27.profileOf) p = V27.profileOf(G.comps[cid].uid);
      /* 이름으로 세상살이 기록에서 찾는다 */
      if (!p && m && V27() && V27.world) {
        var w = V27.world();
        if (w && w.npcs) {
          Object.keys(w.npcs).forEach(function (k) {
            if (!p && w.npcs[k] && w.npcs[k].name === m.name) p = w.npcs[k];
          });
        }
      }
    } catch (e) { }
    if (!p) {
      /* 기록에서 못 찾아도 무리 명부의 직업 이름으로 갈래를 잡는다 */
      var ROLE = { '사냥꾼': 'hunter', '나무꾼': 'woodman', '약초꾼': 'herbalist', '광부': 'miner', '대장장이': 'smith', '대장장이 ': 'smith', '요리사': 'cook', '행상인': 'trader', '병사': 'soldier', '궁수': 'archer', '사제': 'priest', '무법자': 'thief', '모험가': 'adventurer', '주민': 'villager' };
      var m2 = window.COMPS && COMPS[cid];
      if (m2) {
        var jobId = 'villager';
        Object.keys(ROLE).forEach(function (word) { if (String(m2.role || '').indexOf(word) >= 0) jobId = ROLE[word]; });
        p = { name: m2.name, job: jobId, level: 1, trait: '', home: '' };
      }
    }
    return p;
  }
  function taleText(p, cid) {
    var job = (p && p.job) || 'villager';
    var j = JOB_TALE[job] || JOB_TALE.villager;
    var pr = personaOf(p, cid);
    var t1 = TRAIT_SAY[pr.trait] || TRAIT_SAY['인정'];
    var h1 = HOME_SAY[pr.home] || ('고향은 ' + pr.homeName + '이야. 그곳 사람들은 말이 적어.');
    return { a: j.a, b: j.b, trait: t1, home: h1 };
  }
  V34.askHtml = function (cid) {
    var m = window.COMPS && COMPS[cid]; if (!m) return '';
    var b = bondOf(cid) || { n: 0, since: day() };
    var p = pOf(cid);
    var a = askOf(cid, p);
    var t = taleText(p, cid);
    var ready = !b.wait || b.wait <= day();
    var prog = a.kind === 'kill' ? Math.min(a.n, a.got || 0) + ' / ' + a.n : Math.min(a.n, G.bag[a.item] || 0) + ' / ' + a.n;
    var done = a.kind === 'kill' ? (a.got || 0) >= a.n : !!(a.done);
    var h = '<div class="card v34ask"><div class="row between"><h3>' + es(m.name) + '의 사연</h3>' +
      '<span class="pill ' + (done ? 'gold' : ready ? 'hot' : '') + '">' + (done ? '부탁을 마쳤다' : ready ? '말을 걸어 온다' : b.wait + '일째에 다시') + '</span></div>' +
      '<div class="small">' + es(t.a) + '</div>' +
      '<div class="small">' + es(t.trait) + '</div>' +
      '<div class="small">' + es(t.home) + '</div>';
    /* 성품·고향에 따라 다른 부탁 */
    h += '<div class="v34askbox mt6"><div class="small"><b>' + (a.kind === 'kill' ? '부탁 · 위협을 쳐 달라' : '부탁 · 물건') + '</b></div>' +
      '<div class="small">' + es(a.line) + '</div>' +
      '<div class="v34askprog"><i style="width:' + Math.round(Math.min(1, (a.kind === 'kill' ? (a.got || 0) : (G.bag[a.item] || 0)) / a.n) * 100) + '%"></i><span>' + prog + '</span></div></div>';
    if (ready || done) {
      h += '<div class="grid2 mt6">';
      if (a.kind === 'item') {
        h += '<button class="btn ' + ((G.bag[a.item] || 0) >= a.n ? 'gold' : '') + ' sm" onclick="V34.giveAsk(\'' + cid + '\')">' + es(itemName(a.item)) + ' ' + a.n + ' 건넨다</button>';
      } else {
        h += '<button class="btn ' + (done ? 'gold' : 'ghost') + ' sm" onclick="V34.finishAsk(\'' + cid + '\')">' + (done ? '부탁을 마쳤다 · 이야기를 듣는다' : '아직이다 · ' + prog) + '</button>';
      }
      h += '<button class="btn ghost sm" onclick="V34.listenAsk(\'' + cid + '\')">이야기만 듣는다</button></div>';
    }
    h += '<div class="small mt4">친함 ' + (b.n || 0) + ' · 함께한 지 ' + (day() - (b.since || day()) + 1) + '일</div></div>';
    return h;
  };
  V34.listenAsk = function (cid) {
    var m = window.COMPS && COMPS[cid]; if (!m) return;
    var b = bondOf(cid); if (!b) return;
    var p = pOf(cid), a = askOf(cid, p);
    b.n = (b.n || 0) + 1; b.told = day(); b.wait = day() + 2 + Math.floor(Math.random() * 2);
    a.said = (a.said || 0) + 1;
    toast(m.name + ': “' + (taleText(p, cid).trait) + '”');
    try { if (window.sfx) sfx('levelup', { gain: .4 }); } catch (e) { }
    try { render(); } catch (e) { }
  };
  V34.giveAsk = function (cid) {
    var m = window.COMPS && COMPS[cid]; if (!m) return;
    var p = pOf(cid), a = askOf(cid, p);
    if (a.kind !== 'item') { V34.listenAsk(cid); return; }
    if ((G.bag[a.item] || 0) < a.n) { toast(itemName(a.item) + ' ' + a.n + '이 모자란다'); return; }
    takeItem(a.item, a.n);
    a.done = 1;
    var b = bondOf(cid); if (b) { b.n = (b.n || 0) + 1; b.told = day(); b.wait = day() + 3; }
    toast(m.name + ': “고맙다. 이건 내가 기억해 두지.”');
    try { if (window.deed) deed('good', 1); } catch (e) { }
    try { render(); } catch (e) { }
  };
  V34.finishAsk = function (cid) {
    var m = window.COMPS && COMPS[cid]; if (!m) return;
    var p = pOf(cid), a = askOf(cid, p);
    if (a.kind === 'kill' && (a.got || 0) < a.n) { toast('아직 ' + J(a.targetName, '을') + ' ' + a.n + (a.unit || '마리') + ' 치지 못했다 · ' + Math.min(a.n, a.got || 0) + ' / ' + a.n); return; }
    var b = bondOf(cid);
    if (b) { b.n = (b.n || 0) + 2; b.told = day(); b.wait = day() + 3; }
    a.done = 1;
    toast(m.name + ': “이제 마음이 놓인다. 다음에는 내가 먼저 나서지.”');
    try { if (window.deed) deed('good', 1); } catch (e) { }
    try { render(); } catch (e) { }
  };
  /* 처치 부탁의 진행: 이긴 싸움의 쓰러진 적을 센다 */
  var _winAsk = window.winBattle;
  if (_winAsk && !_winAsk.__v34ask) {
    window.winBattle = function () {
      var b = B();
      var r = _winAsk.apply(null, arguments);
      try {
        var down = (b && b.foes || []).filter(function (f) { return (f.hp <= 0 || f.captured) && !f.escaped; });
        if (down.length) {
          var asks = askStore();
          (G.party || []).forEach(function (cid) {
            if (typeof cid !== 'string') return;
            var a = asks[cid]; if (!a || a.kind !== 'kill' || a.done) return;
            down.forEach(function (f) { if (f.id === a.target) a.got = (a.got || 0) + 1; });
            if ((a.got || 0) >= a.n) { try { toast((COMPS[cid] ? COMPS[cid].name : '동료') + '의 부탁을 마쳤다 · 일행 창에서 이야기를 들어라'); } catch (e) { } }
          });
        }
      } catch (e) { }
      return r;
    };
    window.winBattle.__v34ask = 1;
  }
  V34.askFacts = function () {
    var asks = askStore(), out = [];
    Object.keys(asks).forEach(function (cid) {
      var a = asks[cid];
      out.push({ cid: cid, kind: a.kind, target: a.target || a.item || '', n: a.n, got: a.got || 0, done: !!a.done });
    });
    return out;
  };
  /* 일행 창은 v33의 카드 자리에 v34 카드를 쓴다 */
  if (window.V33 && !V33.__v34ask) {
    V33.askHtml = function (cid) { return V34.askHtml(cid); };
    V33.listen = function (cid) { V34.listenAsk(cid); };
    V33.give = function (cid) { V34.giveAsk(cid); };
    V33.__v34ask = 1;
  }

  /* ══ 6. 화면: 상태 창에 부상·장비, 전투에 표식 ═══════════ */
  var _status = window.VIEWS && VIEWS.status;
  if (_status && !_status.__v34) {
    VIEWS.status = function (sc) {
      var r = _status.apply(this, arguments);
      try {
        var tb = sc.querySelector('.pad .card table.tbl') || sc.querySelector('.card table.tbl');
        var host = tb ? tb.closest('.card') : null;
        if (host) host.insertAdjacentHTML('afterend', V34.injHtml() + V34.gearHtml());
        else afterHead(sc, V34.injHtml() + V34.gearHtml());
      } catch (e) { }
      return r;
    };
    VIEWS.status.__v34 = 1;
  }
  var _forge = window.VIEWS && VIEWS.forge;
  if (_forge && !_forge.__v34) {
    VIEWS.forge = function (sc) {
      var r = _forge.apply(this, arguments);
      try {
        if (window.V32 && V32.shut && V32.shut(G.place)) return r;
        afterHead(sc, V34.gearHtml());
      } catch (e) { }
      return r;
    };
    VIEWS.forge.__v34 = 1;
  }

  /* ══ 6-b. 꾸미기: 고른 모습이 실제 들판·마을·전투 그림에 나타난다 ═══
     (v33까지는 G look의 피부·머리·옷빛·망토·투구·무기·방패가 글자로만 남고
      그림에는 반영되지 않았다. 여기서 그림을 한 번 구워 색과 장식을 입힌다.) */
  var LOOKC = {};
  function lookNow() {
    var L = {};
    try { L = window.lookGet ? lookGet() : (G.look || {}); } catch (e) { L = G.look || {}; }
    /* 처음 만들어진 그대로의 모습을 기준으로 삼는다 (손대지 않은 게임은 그림이 그대로) */
    try {
      if (G && L && !G.lookBase) {
        G.lookBase = {};
        for (var k in L) G.lookBase[k] = L[k];
      }
    } catch (e) { }
    return L;
  }
  function lookDefault() {
    return {
      skin: '#e8c9a0', hair: '#3a2a20', hairStyle: '짧은', face: '둥근', eye: '보통', brow: '보통',
      nose: '보통', mouth: '보통', beard: '없음', build: '보통', height: '보통',
      cloth: '평민복', clothColor: '#3f5070', cape: '없음', capeColor: '#7a3a32',
      helm: '없음', weapon: '검', shield: '없음', jewelry: '없음'
    };
  }
  function lookChanged(L) {
    var D = (G && G.lookBase) ? G.lookBase : lookDefault(), out = {};
    ['skin', 'hair', 'clothColor', 'capeColor', 'cape', 'helm', 'shield', 'weapon', 'build', 'height', 'beard', 'jewelry'].forEach(function (k) {
      out[k] = String(L[k] == null ? '' : L[k]) !== String(D[k] == null ? '' : D[k]);
    });
    out.any = out.skin || out.hair || out.clothColor || out.capeColor || out.cape || out.helm || out.shield || out.weapon || out.build || out.height || out.beard || out.jewelry;
    return out;
  }
  function lkSig(L) { return ['skin', 'hair', 'clothColor', 'capeColor', 'cape', 'helm', 'shield', 'weapon', 'build', 'height', 'beard', 'jewelry'].map(function (k) { return String(L[k] == null ? '' : L[k]); }).join('|'); }
  var METAL = { '투구': '#9aa2ac', '뚜껑': '#5c5348', '가죽모자': '#6a4a30' };
  function bakeLook(im, L) {
    var W = im.naturalWidth || im.width, H = im.naturalHeight || im.height;
    var ch = lookChanged(L);
    var bs = ch.build ? (L.build === '넓은' ? 1.06 : L.build === '마른' ? 0.94 : 1) : 1;
    var hs = ch.height ? (L.height === '큰' ? 1.05 : L.height === '작은' ? 0.95 : 1) : 1;
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    /* 몸집·키는 발을 바닥에 붙인 채 가로·세로로 늘린다 */
    g.save();
    g.translate(W / 2, H);
    g.scale(bs, hs);
    g.translate(-W / 2, -H);
    g.drawImage(im, 0, 0, W, H);
    g.restore();
    function atop(fn) { g.save(); g.globalCompositeOperation = 'source-atop'; fn(); g.restore(); }
    /* 옷빛 · 살빛 · 머리빛 */
    if (ch.clothColor) atop(function () {
      g.globalAlpha = .34; g.fillStyle = L.clothColor;
      g.fillRect(W * .16, H * .30, W * .68, H * .40);
      g.globalAlpha = .22;
      g.fillRect(W * .10, H * .68, W * .80, H * .28);
    });
    if (ch.hair) atop(function () {
      g.globalAlpha = .58; g.fillStyle = L.hair;
      g.fillRect(W * .26, H * .015, W * .48, H * .10);
      g.globalAlpha = .30;
      g.fillRect(W * .27, H * .10, W * .46, H * .05);
    });
    if (ch.skin) atop(function () {
      g.globalAlpha = .30; g.fillStyle = L.skin;
      g.fillRect(W * .31, H * .095, W * .38, H * .075);
      g.globalAlpha = .18;
      g.fillRect(W * .18, H * .40, W * .12, H * .10);
      g.fillRect(W * .70, H * .40, W * .12, H * .10);
    });
    /* 망토: 등 뒤쪽 어깨에서 발치까지 */
    if (ch.cape && L.cape !== '없음') atop(function () {
      g.globalAlpha = .46; g.fillStyle = L.capeColor;
      g.beginPath();
      g.moveTo(W * .20, H * .20);
      g.lineTo(W * .40, H * .22);
      g.lineTo(W * .44, H * (L.cape === '긴' ? .90 : .62));
      g.lineTo(W * .12, H * (L.cape === '긴' ? .94 : .66));
      g.closePath(); g.fill();
    });
    /* 수염 */
    if (ch.beard && L.beard !== '없음') {
      g.save(); g.fillStyle = L.hair; g.globalAlpha = .9;
      if (L.beard === '콧수염') { g.fillRect(W * .42, H * .135, W * .16, H * .012); }
      else if (L.beard === '턱수염') { g.beginPath(); g.ellipse(W * .5, H * .165, W * .07, H * .028, 0, 0, 6.2832); g.fill(); }
      else {
        g.beginPath(); g.ellipse(W * .5, H * .17, W * .09, H * .045, 0, 0, 6.2832); g.fill();
        g.fillRect(W * .41, H * .135, W * .18, H * .014);
      }
      g.restore();
    }
    /* 투구 */
    if (ch.helm && L.helm !== '없음') {
      var mc = METAL[L.helm] || '#9aa2ac';
      g.save();
      g.fillStyle = mc; g.globalAlpha = .95;
      g.beginPath(); g.ellipse(W * .5, H * .075, W * .20, H * .058, 0, Math.PI, 0); g.fill();
      g.fillRect(W * .30, H * .072, W * .40, H * .022);
      g.restore();
    }
    /* 방패: 왼팔 */
    if (ch.shield && L.shield !== '없음') {
      var sc = L.shield === '강철' ? '#a7aeb6' : '#7a5a34';
      g.save();
      g.fillStyle = sc; g.globalAlpha = .95;
      g.beginPath(); g.ellipse(W * .19, H * .44, W * .095, H * .075, 0, 0, 6.2832); g.fill();
      g.strokeStyle = 'rgba(24,18,12,.85)'; g.lineWidth = Math.max(1, W * .012); g.stroke();
      /* 테두리와 가운데 쇠못 */
      g.strokeStyle = 'rgba(230,225,210,.5)'; g.lineWidth = Math.max(1, W * .007);
      g.beginPath(); g.ellipse(W * .19, H * .44, W * .075, H * .060, 0, 0, 6.2832); g.stroke();
      g.fillStyle = 'rgba(210,206,196,.9)';
      g.beginPath(); g.arc(W * .19, H * .44, W * .018, 0, 6.2832); g.fill();
      g.restore();
    }
    /* 무기: 손 높이에서 위로 */
    if (ch.weapon && L.weapon !== '없음') {
      g.save();
      g.strokeStyle = '#cdd3da'; g.fillStyle = '#cdd3da';
      g.lineWidth = Math.max(1.5, W * .018); g.lineCap = 'round';
      var hx = W * .80, hy = H * .50;
      if (L.weapon === '활') {
        /* 활: 오른손 앞으로 내민 활과 시위 */
        var bx0 = W * .78, by0 = H * .42, rr = H * .17;
        g.strokeStyle = '#9a7442'; g.lineWidth = Math.max(1.5, W * .015);
        g.beginPath(); g.arc(bx0, by0, rr, -1.15, 1.15); g.stroke();
        g.strokeStyle = 'rgba(240,230,210,.75)'; g.lineWidth = Math.max(1, W * .006);
        g.beginPath();
        g.moveTo(bx0 + rr * Math.cos(-1.15), by0 + rr * Math.sin(-1.15));
        g.lineTo(bx0 + rr * Math.cos(1.15), by0 + rr * Math.sin(1.15));
        g.stroke();
      } else if (L.weapon === '지팡이') {
        g.strokeStyle = '#7a5a34';
        g.beginPath(); g.moveTo(hx, H * .52); g.lineTo(hx, H * .10); g.stroke();
        g.fillStyle = '#8fd6ff'; g.beginPath(); g.arc(hx, H * .085, W * .025, 0, 6.2832); g.fill();
      } else if (L.weapon === '창') {
        g.strokeStyle = '#8a6a3a';
        g.beginPath(); g.moveTo(hx, H * .58); g.lineTo(hx, H * .06); g.stroke();
        g.fillStyle = '#cdd3da';
        g.beginPath(); g.moveTo(hx, H * .02); g.lineTo(hx - W * .022, H * .08); g.lineTo(hx + W * .022, H * .08); g.closePath(); g.fill();
      } else if (L.weapon === '도끼') {
        g.strokeStyle = '#7a5a34';
        g.beginPath(); g.moveTo(hx, H * .52); g.lineTo(hx, H * .14); g.stroke();
        g.fillStyle = '#b9c0c8';
        g.beginPath(); g.moveTo(hx, H * .14); g.lineTo(hx + W * .075, H * .10); g.lineTo(hx + W * .075, H * .21); g.lineTo(hx, H * .19); g.closePath(); g.fill();
      } else {
        /* 검·장검 */
        var bl = L.weapon === '장검' ? .06 : .10;
        g.lineWidth = Math.max(2, W * .032);          /* 칼날 */
        g.strokeStyle = '#d7dce2';
        g.beginPath(); g.moveTo(hx, H * bl); g.lineTo(hx, H * .465); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = Math.max(1, W * .010);
        g.beginPath(); g.moveTo(hx - W * .008, H * bl); g.lineTo(hx - W * .008, H * .46); g.stroke();
        g.strokeStyle = '#8a6a3a';                    /* 손잡이와 받침 */
        g.lineWidth = Math.max(2, W * .022);
        g.beginPath(); g.moveTo(hx - W * .055, H * .47); g.lineTo(hx + W * .055, H * .47); g.stroke();
        g.beginPath(); g.moveTo(hx, H * .47); g.lineTo(hx, H * .53); g.stroke();
      }
      g.restore();
    }
    return cv;
  }
  V34.dressVariant = function (base) {
    try {
      if (!window.G || !G || !base) return base;
      if (G.monster) return base;
      var L = lookNow();
      var ch = lookChanged(L);
      if (!ch.any) return base;                     /* 손대지 않았으면 그림 그대로 */
      var key = base + '|' + lkSig(L);
      if (LOOKC[key] !== undefined) return LOOKC[key] || base;
      LOOKC[key] = null;
      var im = new Image();
      im.onload = function () {
        try {
          LOOKC[key] = bakeLook(im, L).toDataURL('image/png');
          try { if (window.render && UI.view !== 'battle') render(); } catch (e) { }
        } catch (e) { LOOKC[key] = base; }
      };
      im.onerror = function () { LOOKC[key] = base; };
      im.src = base;
      if (im.complete && im.naturalWidth) {
        try { LOOKC[key] = bakeLook(im, L).toDataURL('image/png'); return LOOKC[key]; } catch (e) { LOOKC[key] = base; }
      }
      return base;
    } catch (e) { return base; }
  };
  V34.dressFacts = function () {
    var L = lookNow(), ch = lookChanged(L);
    var base = null;
    try { base = window.heroFigUrl ? heroFigUrl() : ''; } catch (e) { }
    return { changed: ch, sig: lkSig(L), variant: !!(base && base.indexOf('data:') === 0), img: base };
  };
  /* 꾸미기 화면에서 값을 바꾸면 바로 굽고, 미리보기·들판·전투가 함께 바뀐다 */
  ['lkSet', 'lkSkin', 'lkHair', 'lkCloth', 'lkCape', 'lkReset'].forEach(function (k) {
    var f = window.ACT && ACT[k];
    if (!f || f.__v34) return;
    ACT[k] = function () {
      var r = f.apply(this, arguments);
      try {
        if (k === 'lkReset' && window.lookDef) { G.lookBase = lookDef(); }
        LOOKC = {};                       /* 굽던 그림은 버리고 새로 */
        if (window.render) render();
      } catch (e) { }
      return r;
    };
    ACT[k].__v34 = 1;
  });
  var _hf34 = window.heroFigUrl;
  if (_hf34 && !_hf34.__v34) {
    window.heroFigUrl = function () {
      var base = _hf34.apply(this, arguments);
      try { return V34.dressVariant(base); } catch (e) { return base; }
    };
    window.heroFigUrl.__v34 = 1;
  }
  /* 꾸미기 화면의 미리보기도 같은 그림으로 (지금 입은 모습 그대로) */
  function fitHeroImg(im) {
    if (!im) return;
    /* 전신 그림은 세로로 길다 → 칸에 맞춰 줄이지 않고 온몸이 보이게 */
    im.style.width = 'auto'; im.style.height = 'auto';
    im.style.maxHeight = '52vh'; im.style.maxWidth = '100%';
    im.style.objectFit = 'contain'; im.style.margin = '0 auto';
  }
  var _look34 = window.VIEWS && VIEWS.look;
  if (_look34 && !_look34.__v34) {
    VIEWS.look = function (sc) {
      var r = _look34.apply(this, arguments);
      try {
        if (G && !G.monster) {
          var art = sc.querySelector('.heroart img');
          var u = window.heroFigUrl ? heroFigUrl() : '';
          if (art && u) { art.src = u; fitHeroImg(art); }
        }
      } catch (e) { }
      return r;
    };
    VIEWS.look.__v34 = 1;
  }
  var _hero34 = window.VIEWS && VIEWS.hero;
  if (_hero34 && !_hero34.__v34) {
    VIEWS.hero = function (sc) {
      var r = _hero34.apply(this, arguments);
      try { fitHeroImg(sc.querySelector('.heroart img')); } catch (e) { }
      return r;
    };
    VIEWS.hero.__v34 = 1;
  }

  /* 몸짓 확인: 그림마다 걸음 프레임이 실제로 달라지는지 재어 돌려준다 */
  V34.motionFacts = function (list) {
    list = list || ['img/iso/orc-m.png', 'img/iso/elf-f.png', 'img/btl/skeleton.png', 'img/art/race-beastwolf.png', 'img/btl/wolf.png', 'img/btl/slime.png'];
    return new Promise(function (res) {
      var out = [], left = list.length;
      list.forEach(function (src) {
        var im = new Image();
        im.onload = function () {
          try {
            var rig = MOTION.rigOf(src, im);
            function fr(ph) {
              var c = document.createElement('canvas'); c.width = 160; c.height = 220;
              var g = c.getContext('2d');
              MOTION.fig(g, im, { src: src, x: 80, y: 210, hpx: 150, flip: 1, ph: ph, moving: true, t: 0 });
              return g.getImageData(0, 0, 160, 220).data;
            }
            var a = fr(0.2), b2 = fr(2.1), diff = 0, solid = 0;
            for (var i = 0; i < a.length; i += 4) {
              var aa = a[i + 3] > 20, bb = b2[i + 3] > 20;
              if (aa || bb) solid++;
              if (Math.abs(a[i + 3] - b2[i + 3]) > 16 || (aa && bb && (Math.abs(a[i] - b2[i]) > 14 || Math.abs(a[i + 1] - b2[i + 1]) > 14))) diff++;
            }
            out.push({ src: src.split('/').pop(), mode: rig.mode, leg: Math.round(rig.leg * 100) / 100, ratio: solid ? Math.round(diff / solid * 1000) / 1000 : 0 });
          } catch (e) { out.push({ src: src, err: String(e) }); }
          if (--left === 0) res(out);
        };
        im.onerror = function () { out.push({ src: src, err: 1 }); if (--left === 0) res(out); };
        im.src = src;
      });
    });
  };

  /* ══ 7. 확인용 ═══════════════════════════════════════ */
  V34.facts = function () {
    var s = st();
    return {
      injuries: V34.injFacts(),
      injPen: V34.injPen(),
      wear: V34.wearFacts(),
      fug: V34.fugitives(),
      market: V34.marketFacts(G.place),
      retreats: s.retreats, encouraged: s.encouraged,
      treated: s.treated, repaired: s.repaired
    };
  };
})();
