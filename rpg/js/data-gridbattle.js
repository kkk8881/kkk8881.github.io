/* ── 격자 전장: 한 차례에 이동하고 한 번 행동한다 ─────────────
   9×7 칸. 지형마다 이동 비용과 방어가 다르고, 뒤치기와 사거리,
   진형과 사기가 실제로 결과를 바꾼다. */
(function () {
  var W = 7, H = 6;
  var TER = {
    '평지': { cost: 1, def: 0, mark: '·' }, '언덕': { cost: 2, def: 2, mark: '▲', range: 1 },
    '숲': { cost: 2, def: 2, mark: '♣', cover: 1 }, '늪': { cost: 3, def: -1, mark: '≈' },
    '눈': { cost: 2, def: 0, mark: '❄' }, '돌담': { cost: 3, def: 3, mark: '▥' },
    '물': { cost: 9, def: 0, mark: '~' }, '다리': { cost: 1, def: 0, mark: '=' }, '성문': { cost: 2, def: 3, mark: '▣' }
  };
  var FORM = { '어린진': { atk: 1, def: 0, move: 0, note: '가운데가 강하다' }, '학익진': { atk: 0, def: 1, move: 0, note: '옆을 막는다' }, '방진': { atk: 0, def: 2, move: -1, note: '단단하지만 느리다' }, '횡대': { atk: 1, def: 1, move: 0, note: '넓게 편다' } };
  function J(n, k) { return window.josa ? josa(n, k) : n; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function chance(p) { return Math.random() < p; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function G2() {
    if (!G.gb) G.gb = null;
    return G.gb;
  }
  function key(x, y) { return x + ',' + y; }
  window.gridInit = function () { return G2(); };
  window.gridStart = function (form) {
    var grid = {};
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var r = Math.random();
      var t = r < .5 ? '평지' : r < .6 ? '숲' : r < .68 ? '언덕' : r < .75 ? '돌담' : r < .82 ? '늪' : r < .89 ? '눈' : r < .95 ? '물' : '다리';
      if (y === 3 && x === 4) t = '다리';
      grid[key(x, y)] = { x: x, y: y, t: t };
    }
    var units = [
      { id: 'p', n: '나', side: 1, x: 1, y: 3, hp: 120, max: 120, atk: 24, def: 8, agi: 12, range: 1, face: '동', w: 4 },
      { id: 'a1', n: '동료 검사', side: 1, x: 1, y: 2, hp: 80, max: 80, atk: 18, def: 6, agi: 9, range: 1, face: '동', w: 3 },
      { id: 'a2', n: '길든 늑대', side: 1, x: 1, y: 4, hp: 60, max: 60, atk: 14, def: 4, agi: 15, range: 1, face: '동', w: 1 },
      { id: 'e1', n: '고블린', side: 2, x: 5, y: 1, hp: 60, max: 60, atk: 16, def: 4, agi: 11, range: 1, face: '서', w: 2 },
      { id: 'e2', n: '오크', side: 2, x: 5, y: 3, hp: 90, max: 90, atk: 22, def: 7, agi: 6, range: 1, face: '서', w: 5 },
      { id: 'e3', n: '궁수', side: 2, x: 6, y: 2, hp: 50, max: 50, atk: 15, def: 3, agi: 10, range: 4, face: '서', w: 2 }
    ];
    G.gb = { grid: grid, units: units, round: 1, order: [], idx: 0, log: [], form: form || '횡대', moved: 0, acted: 0, sel: 'p', auto: 0, done: 0 };
    gridOrder(); gridNext();
    return { ok: true, msg: '격자 전장 · ' + G.gb.form + ' · 7×6' };
  };
  function alive(side) { return G.gb.units.filter(function (u) { return u.hp > 0 && (!side || u.side === side); }); }
  function unitAt(x, y) { return G.gb.units.filter(function (u) { return u.hp > 0 && u.x === x && u.y === y; })[0]; }
  function speed(u) { return u.agi * 2 - u.w + (u.side === 1 && G.gb.form === '방진' ? -1 : 0); }
  window.gridOrder = function () {
    var B = G.gb; if (!B) return [];
    B.order = B.units.filter(function (u) { return u.hp > 0; }).sort(function (a, b) { return speed(b) - speed(a); }).map(function (u) { return u.id; });
    return B.order;
  };
  window.gridNext = function () {
    var B = G.gb; if (!B) return;
    B.order = B.order.filter(function (id) { var u = B.units.filter(function (x) { return x.id === id; })[0]; return u && u.hp > 0; });
    if (!B.order.length) { B.round++; gridOrder(); }
    B.idx = 0; B.moved = 0; B.acted = 0;
    var cur = B.units.filter(function (u) { return u.id === B.order[0]; })[0];
    if (cur && cur.side === 2) setTimeout(function () { gridEnemy(); }, 350);
  };
  function moveCost(u, x, y) { var c = B.cell(x, y); return c ? TER[c.t].cost : 9; }
  function Bcell(x, y) { return G.gb.grid[key(x, y)]; }
  window.gridMove = function (x, y) {
    var B = G.gb; if (!B) return { ok: false, msg: '전투가 없다' };
    var u = B.units.filter(function (z) { return z.id === B.order[0]; })[0]; if (!u || u.side !== 1) return { ok: false, msg: '내 차례가 아니다' };
    var dist = Math.abs(u.x - x) + Math.abs(u.y - y);
    if (dist !== 1) return { ok: false, msg: '한 칸씩만 움직인다' };
    var c = Bcell(x, y); if (!c || c.t === '물') return { ok: false, msg: '물로는 갈 수 없다' };
    var cost = TER[c.t].cost;
    if (B.moved + cost > 4 + Math.floor(u.agi / 6)) return { ok: false, msg: '이번 차례 이동력이 모자란다' };
    if (unitAt(x, y)) return { ok: false, msg: '그 칸에 누가 있다' };
    u.face = x > u.x ? '동' : x < u.x ? '서' : (y > u.y ? '남' : '북');
    u.x = x; u.y = y; B.moved += cost;
    B.log.push({ t: u.n + '이(가) ' + x + ',' + y + '로 움직였다 · ' + c.t + ' · 이동 ' + B.moved, c: 'me' });
    return { ok: true, msg: c.t + '로 한 칸 · 이동 ' + B.moved + '/' + (4 + Math.floor(u.agi / 6)) };
  };
  window.gridAttack = function (tx, ty) {
    var B = G.gb; if (!B) return { ok: false, msg: '전투가 없다' };
    var u = B.units.filter(function (z) { return z.id === B.order[0]; })[0]; if (!u || u.side !== 1) return { ok: false, msg: '내 차례가 아니다' };
    if (B.acted) return { ok: false, msg: '이미 행동했다' };
    var t = unitAt(tx, ty); if (!t || t.side === u.side) return { ok: false, msg: '칠 대상이 없다' };
    var dist = Math.abs(u.x - tx) + Math.abs(u.y - ty);
    if (dist > u.range) return { ok: false, msg: '사거리 밖이다 (' + dist + '/' + u.range + ')' };
    var back = (u.face === '동' && tx < u.x) || (u.face === '서' && tx > u.x);
    var side = (u.face === '동' && ty !== u.y);
    var dmg = Math.max(1, Math.round((u.atk - t.def * .4) * (1 + (back ? .5 : side ? .2 : 0)) * (0.9 + Math.random() * .2)));
    t.hp = Math.max(0, t.hp - dmg); B.acted = 1;
    B.log.push({ t: u.n + '의 공격! ' + t.n + '에게 ' + dmg + (back ? ' · 뒤치기!' : side ? ' · 옆치기' : ''), c: 'me' });
    if (t.hp <= 0) B.log.push({ t: t.n + '이(가) 쓰러졌다', c: 'sys' });
    gridEndTurn();
    return { ok: true, msg: t.n + '에게 ' + dmg + (back ? ' · 뒤치기' : ''), dmg: dmg, back: back };
  };
  window.gridEndTurn = function () {
    var B = G.gb; if (!B) return;
    if (!alive(1).length || !alive(2).length) { B.done = 1; B.log.push({ t: alive(1).length ? '이겼다' : '졌다', c: 'sys' }); return; }
    var cur = B.order.shift();
    if (B.order.length === 0) { B.round++; gridOrder(); }
    B.moved = 0; B.acted = 0;
    var next = B.units.filter(function (u) { return u.id === B.order[0]; })[0];
    if (next && next.side === 2) setTimeout(function () { gridEnemy(); }, 350);
  };
  window.gridEnemy = function () {
    var B = G.gb; if (!B || B.done) return;
    var e = B.units.filter(function (u) { return u.id === B.order[0]; })[0]; if (!e || e.side !== 2) return;
    var targets = alive(1); if (!targets.length) { B.done = 1; return; }
    var t = targets.sort(function (a, b) { return (Math.abs(e.x - a.x) + Math.abs(e.y - a.y)) - (Math.abs(e.x - b.x) + Math.abs(e.y - b.y)); })[0];
    var dist = Math.abs(e.x - t.x) + Math.abs(e.y - t.y);
    if (dist <= e.range) {
      var dmg = Math.max(1, Math.round((e.atk - t.def * .4) * (0.9 + Math.random() * .2)));
      t.hp = Math.max(0, t.hp - dmg); B.log.push({ t: e.n + '의 공격! ' + t.n + '에게 ' + dmg, c: 'foe' });
      if (t.hp <= 0) B.log.push({ t: t.n + '이(가) 쓰러졌다', c: 'sys' });
    } else {
      var dx = Math.sign(t.x - e.x), dy = Math.sign(t.y - e.y);
      var nx = e.x + (Math.abs(t.x - e.x) >= Math.abs(t.y - e.y) ? dx : 0), ny = e.y + (Math.abs(t.x - e.x) < Math.abs(t.y - e.y) ? dy : 0);
      if (!unitAt(nx, ny) && Bcell(nx, ny) && Bcell(nx, ny).t !== '물') { e.face = nx > e.x ? '동' : '서'; e.x = nx; e.y = ny; B.log.push({ t: e.n + '이(가) 다가온다', c: 'foe' }); }
    }
    gridEndTurn();
  };
  window.gridAuto = function (rounds) {
    var B = G.gb; if (!B) return { ok: false, msg: '전투가 없다' };
    for (var i = 0; i < (rounds || 40) && !B.done; i++) {
      var u = B.units.filter(function (z) { return z.id === B.order[0]; })[0]; if (!u) break;
      if (u.side === 1) {
        var t = alive(2).sort(function (a, b) { return (Math.abs(u.x - a.x) + Math.abs(u.y - a.y)) - (Math.abs(u.x - b.x) + Math.abs(u.y - b.y)); })[0];
        if (!t) break;
        if (Math.abs(u.x - t.x) + Math.abs(u.y - t.y) <= u.range) gridAttack(t.x, t.y);
        else { var dx = Math.sign(t.x - u.x), nx = u.x + dx; if (!unitAt(nx, u.y) && Bcell(nx, u.y) && Bcell(nx, u.y).t !== '물') gridMove(nx, u.y); else gridEndTurn(); }
      } else gridEnemy();
    }
    return { ok: true, msg: B.done ? '전투가 끝났다' : '자동 전투를 마쳤다', round: B.round };
  };
  window.gridFacts = function () {
    var B = G.gb; if (!B) return { on: 0 };
    return { on: 1, round: B.round, form: B.form, done: B.done, units: B.units.map(function (u) { return { n: u.n, side: u.side, hp: u.hp, x: u.x, y: u.y, face: u.face }; }), log: B.log.slice(-8), order: B.order };
  };

  function head(t) { return '<div class="pad"><div class="sechead"><span>' + t + '</span></div>'; }
  VIEWS.gridbattle = function (sc) {
    var B = G.gb;
    if (!B) { sc.innerHTML = head('격자 전장') + '<div class="card"><div class="small">7×6 칸 전장. 이동하고 한 번 행동한다. 지형·뒤치기·사거리·진형이 결과를 바꾼다.</div><button class="btn gold wide mt6" onclick="A(gridStartNow\')">전장을 연다</button></div>'; return; }
    var cur = B.units.filter(function (u) { return u.id === B.order[0]; })[0];
    sc.innerHTML = head('격자 전장 · ' + B.round + '판') +
      '<div class="small">순서 · ' + B.order.map(function (id, i) { var u = B.units.filter(function (x) { return x.id === id; })[0]; return (i + 1) + '.' + (u ? u.n : ''); }).join(' → ') + '</div>' +
      '<div class="small">진형 ' + B.form + ' · ' + (cur ? cur.n + '의 차례 · 이동 ' + B.moved + '/' + (4 + Math.floor(cur.agi / 6)) + (B.acted ? ' · 행동 마침' : '') : '') + '</div>' +
      '<table class="tbl" style="table-layout:fixed">' + Array.from({ length: H }).map(function (_, y) {
        return '<tr>' + Array.from({ length: W }).map(function (_, x) {
          var c = Bcell(x, y), u = unitAt(x, y);
          var label = u ? (u.side === 1 ? '아' : '적') + u.hp : (c ? TER[c.t].mark : '');
          return '<td style="text-align:center;padding:4px;' + (u ? 'background:' + (u.side === 1 ? '#2b3a2b' : '#4a2b2b') + ';' : '') + '" onclick="A(gridCellNow\',' + x + ',' + y + ')">' + label + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</table>' +
      '<div class="small mt6">지형 · 평지 · 숲(방어2) · 언덕(방어2·사거리+1) · 늪(이동3) · 눈 · 돌담(방어3) · 물(못 감) · 다리</div>' +
      '<div class="grid2 mt6"><button class="btn sm" onclick="A(gridAutoNow\')">자동 전투</button><button class="btn sm" onclick="A(gridNewNow\')">새 전장</button></div>' +
      '<div class="card"><h3>기록</h3>' + B.log.slice(-10).reverse().map(function (l) { return '<div class="small mb6">' + l.t + '</div>'; }).join('') + '</div>' +
      '<button class="btn ghost wide mt10" onclick="go(\'village\')">돌아간다</button>';
  };
  ACT.gridStartNow = function () { var r = gridStart(); toast(r.msg); render(); };
  ACT.gridNewNow = function () { G.gb = null; gridStart(); render(); };
  ACT.gridCellNow = function (x, y) { var B = G.gb; if (!B) return; var u = B.units.filter(function (z) { return z.id === B.order[0]; })[0]; if (!u || u.side !== 1) { toast('내 차례가 아니다'); return; } var t = unitAt(x, y); if (t && t.side === 2) { var r = gridAttack(x, y); toast(r.msg); } else { var r2 = gridMove(x, y); toast(r2.msg); } render(); };
  ACT.gridAutoNow = function () { var r = gridAuto(40); toast(r.msg); render(); };
})();
