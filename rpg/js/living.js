/* ── 지도 위 사람·일행·행상인 수레의 실제 걷기 ─────────────────
   마을 사람이 일터·우물·장터·집 사이를 실제로 걸어 다니고,
   밤에는 집으로 들어간다. 세계 지도 위로는 행상인 수레·손수레·
   순례자·병사 부대가 길을 따라 오간다. 우리 일행은 줄지어 걷고
   짐수레를 끌며, 짐이 무거우면 느려진다. */
(function () {
  'use strict';
  var SPD = 21;                    // 마을 지도 좌표 1초에 걷는 거리
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function r1(n) { return Math.round(n * 10) / 10; }
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function hh(s) { var x = 2166136261; s = String(s || ''); for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = (x * 16777619) >>> 0; } return x >>> 0; }
  function isNightH() { return G && (G.hour >= 21 || G.hour < 6); }

  /* ── 1. 마을 사람 걷기 ─────────────────────── */
  function lv() {
    if (!G.lvn) G.lvn = { npc: {}, cars: null, met: {}, escort: null };
    if (!G.lvn.npc) G.lvn.npc = {};
    return G.lvn;
  }
  function band(h) {
    h = h == null ? G.hour : h;
    if (h < 6) return 'home';
    if (h < 8) return 'dawn';
    if (h < 12) return 'work';
    if (h < 13) return 'meal';
    if (h < 18) return 'work2';
    if (h < 20) return 'market';
    if (h < 21) return 'drink';
    return 'home';
  }
  function spotOf(job, place) {
    var j = String(job || '');
    if (/대장|야장/.test(j)) return 'smithy';
    if (/사제|승려|신전|사당|종지기|향지기/.test(j)) return 'temple';
    if (/경비|포졸|포두|병사|군졸/.test(j)) return 'gate';
    if (/농부|소작|머슴|목동|약초|나무꾼|숯|광부|광꾼/.test(j)) return 'field';
    if (/어부|사공|뱃사공|그물|등대/.test(j)) return 'dock';
    if (/상인|객주|장수|노점|무기|생선/.test(j)) return 'market';
    if (/여관|주막|주점|술/.test(j)) return 'tavern';
    if (/서기|사서|학자|선비|길드|향청/.test(j)) return 'work';
    if (/아이/.test(j)) return 'plaza';
    return 'work';
  }
  function anchors(m, role) {
    var out = [], chain = {
      home: ['home', 'house', 'plaza'], work: ['work', 'smithy', 'market', 'plaza'],
      smithy: ['smithy', 'work'], temple: ['temple', 'plaza'], gate: ['gate', 'plaza'],
      field: ['field', 'plaza'], dock: ['dock', 'market'], market: ['market', 'shop', 'plaza'],
      tavern: ['tavern', 'inn', 'plaza'], plaza: ['plaza', 'market', 'gate'], shop: ['shop', 'market']
    }[role] || ['plaza', 'market'];
    for (var c = 0; c < chain.length && !out.length; c++) {
      (m.b || []).forEach(function (b) {
        var rs = b.roles || (b.role ? [b.role] : []);
        if (rs.indexOf(chain[c]) >= 0) out.push({ x: b.x + b.w / 2, y: b.y + b.h + 3, w: b.w, h: b.h, bx: b.x, by: b.y });
      });
    }
    if (!out.length) out.push({ x: 180, y: 200, w: 60, h: 40, bx: 150, by: 170 });
    return out;
  }
  var ROLE_ORDER = ['home', 'shop', 'market', 'field', 'temple', 'smithy', 'gate', 'dock', 'work', 'tavern', 'plaza', 'well'];

  function desired(p, m, slot) {
    var b = band(), role;
    if (b === 'home') role = 'home';
    else if (b === 'work' || b === 'work2') role = spotOf(p.job, G.place);
    else if (b === 'meal') role = 'tavern';
    else if (b === 'market') role = 'market';
    else if (b === 'drink') role = 'tavern';
    else role = 'plaza';
    var a = anchors(m, role);
    var base = a[(hh(p.id + role + G.day) + (slot || 0) * 3) % a.length];
    // 건물 안 여러 자리 중 자기 자리 (사람마다 다르게)
    var hh2 = hh(p.id + role) + (slot || 0) * 37;
    var jx = base.bx != null ? base.bx + 10 + (hh2 % Math.max(12, base.w - 24)) : base.x;
    var jy = base.by != null ? base.by + base.h * .55 + ((hh2 >> 5) % Math.max(6, Math.round(base.h * .4))) : base.y;
    return { x: cl(jx, 18, 342), y: cl(jy, 56, 318) };
  }

  function initWalker(p, m) {
    var S = lv();
    if (!S.npc[G.place]) S.npc[G.place] = {};
    var w = S.npc[G.place][p.id];
    if (!w) {
      w = S.npc[G.place][p.id] = {
        id: p.id, name: p.name, job: p.job, x: p.x, y: p.y, tx: p.x, ty: p.y,
        path: null, i: 0, wait: 0.8 + (hh(p.id) % 30) / 10, dir: hh(p.id) % 2 ? 1 : -1,
        inside: 0, place: G.place, talk: 0, say: '', sayT: 0, band: band()
      };
    }
    w.job = p.job || w.job;
    w.name = p.name || w.name;
    return w;
  }
  /* 그려질 사람들의 자리를 살아 있는 상태로 만든다 */
  function seed(ppl) {
    if (!G || UI.view !== 'region') return;
    var m = window.tmLayoutOf ? tmLayoutOf(G.place) : null; if (!m) return;
    var S0 = lv();
    if (S0.atPlace !== G.place) { S0.atPlace = G.place; S0.enterAt = Date.now(); }
    (ppl || []).forEach(function (p, i) {
      var w = initWalker(p, m);
      if (w.slot == null) w.slot = i;
      p.x = w.x; p.y = w.y;
      if (w.inside) p.hide = 1;
    });
  }
  window.LV = window.LV || {};
  window.LV.seed = seed;

  function plan(w, m) {
    var d = desired(w, m, w.slot);
    if (Math.abs(d.x - w.x) < 6 && Math.abs(d.y - w.y) < 6) { w.path = null; w.wait = 2 + Math.random() * 4; return; }
    var pts = null;
    try { pts = window.twRoute ? window.twRoute(w.x, w.y, d.x, d.y) : null; } catch (e) { }
    if (!pts || pts.length < 2) {
      // 길이 막히면 조금 비켜서 기다린다
      w.wait = 3 + Math.random() * 3;
      return;
    }
    w.path = pts; w.i = 1; w.wait = 0;
    w.tx = (pts[pts.length - 1][0] + .5) * 4; w.ty = (pts[pts.length - 1][1] + .5) * 4 + 2;
  }
  function walkTick(dt) {
    if (!G || UI.view !== 'region' || !window.tmIsTown || !tmIsTown(G.place)) return;
    if ((UI.tmTab || '그림 지도') === '글 목록') return;
    var m = window.tmLayoutOf ? window.tmLayoutOf(G.place) : null; if (!m) return;
    var nodes = document.querySelectorAll('#tmMap svg .tmperson');
    if (!nodes.length) return;
    var S = lv(), P = S.npc[G.place] || {}, nightNow = isNightH(), b = band();
    var anySay = false;
    for (var sk in P) if (P[sk] && P[sk].say) { anySay = true; break; }
    if (!anySay) {
      var sgs = document.querySelectorAll('#tmMap svg .tmsayg');
      for (var si = 0; si < sgs.length; si++) sgs[si].parentNode.removeChild(sgs[si]);
    }
    for (var n = 0; n < nodes.length; n++) {
      var el = nodes[n], id = el.getAttribute('data-id');
      var w = P[id]; if (!w) continue;
      var mx = parseFloat(el.getAttribute('data-x')), my = parseFloat(el.getAttribute('data-y'));
      if (!isFinite(mx) || !isFinite(my)) continue;
      if (!isFinite(w.x) || !isFinite(w.y)) { w.x = mx; w.y = my; }
      // 밤에는 집으로
      if (w.band !== b) { w.band = b; plan(w, m); }
      // 집에 들어갔다 나오기
      if (b === 'home' && !w.inside) {
        var homeA = anchors(m, 'home'), hp = homeA[hh(id) % homeA.length];
        if (Math.hypot(homeA[0].x - w.x, homeA[0].y - w.y) < 14 || Math.hypot(hp.x - w.x, hp.y - w.y) < 14) {
          w.inside = 1; el.style.opacity = '.18'; el.classList.remove('wk');
        }
      } else if (b !== 'home' && w.inside) { w.inside = 0; el.style.opacity = ''; w.x += 4; }
      if (w.inside) {
        el.setAttribute('transform', 'translate(' + r1(w.x) + ',' + r1(w.y) + ')');
        continue;
      }
      if (w.wait > 0) {
        w.wait -= dt;
        // 가만히 서서 옆 사람과 이야기하기
        if (w.wait < 2.4 && w.wait > .2 && !w.talk && Math.random() < dt * .5) {
          w.talk = 2.6;
          try { var olds = document.querySelectorAll('#tmMap svg .tmsayg'); for (var oi = 0; oi < olds.length; oi++) olds[oi].parentNode.removeChild(olds[oi]); } catch (e) { }
          w.say = ['밥은 먹었소?', '오늘 값이 올랐소.', '바람이 차오.', '아이가 열이 있소.', '길이 막혔소.', '축제가 곧이오.', '조심해서 가시오.'][hh(id + G.day) % 7];
        }
        if (w.talk > 0) { w.talk -= dt; if (w.talk <= 0) { w.talk = 0; w.say = ''; } }
        continue;
      }
      if (!w.path) { plan(w, m); if (!w.path) continue; }
      var pt = w.path[w.i]; if (!pt) { w.path = null; w.wait = 2 + Math.random() * 5; continue; }
      var tx2 = (pt[0] + .5) * 4, ty2 = (pt[1] + .5) * 4 + 2;
      var dx = tx2 - w.x, dy = ty2 - w.y, dd = Math.hypot(dx, dy);
      var spd = SPD * dt * (w.say ? .4 : 1);
      if (dd <= spd) { w.x = tx2; w.y = ty2; w.i++; if (w.i >= w.path.length) { w.path = null; w.wait = 2 + Math.random() * 5; } }
      else { w.x += dx / dd * spd; w.y += dy / dd * spd; if (Math.abs(dx) > .2) w.dir = dx > 0 ? 1 : -1; }
      el.setAttribute('transform', 'translate(' + r1(w.x) + ',' + r1(w.y) + ')');
      el.setAttribute('data-x', r1(w.x)); el.setAttribute('data-y', r1(w.y));
      if (!w.path) el.classList.remove('wk'); else el.classList.add('wk');
      if (w.say) {
        var t = el.parentNode.querySelector('text.tmsay[data-for="' + id + '"]');
        if (!t) {
          var svg = document.querySelector('#tmMap svg'); if (svg) {
            var tx3 = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            tx3.setAttribute('class', 'tmsayg');
            var bw = Math.max(40, w.say.length * 8 + 12);
            tx3.innerHTML = '<rect x="' + r1(w.x - bw / 2) + '" y="' + r1(w.y - 42) + '" width="' + r1(bw) + '" height="14" rx="4" fill="rgba(12,8,5,.8)"/>' +
              '<text class="tmsay" data-for="' + es(id) + '" x="' + r1(w.x) + '" y="' + r1(w.y - 32) + '" text-anchor="middle" font-size="7.8" fill="#ffeac2">' + es(w.say) + '</text>';
            svg.appendChild(tx3);
          }
        }
      }
    }
  }

  /* ── 2. 세계 지도: 수레·순례자·병사 부대 ──────── */
  var CAR = {
    cart: { img: 'img/npc/sp-cart.png', w: 46, h: 17, spd: 3.1, name: '행상인 수레' },
    handcart: { img: 'img/npc/sp-handcart.png', w: 28, h: 14, spd: 3.6, name: '손수레' },
    pilgrim: { img: 'img/npc/sp-pilgrim.png', w: 10, h: 20, spd: 2.4, name: '순례자' },
    soldiers: { img: 'img/npc/sp-soldiers.png', w: 32, h: 15, spd: 3.4, name: '병사 부대' }
  };
  function townXY(id) {
    var WM = window.WM; if (!WM || !WM.POS[id]) return null;
    return [WM.POS[id][0] / 100 * WM.WW, WM.POS[id][1] / 100 * WM.WH];
  }
  function roadPath(a, b) {
    var A = townXY(a), B = townXY(b); if (!A || !B) return null;
    var ax = A[0], ay = A[1], bx = B[0], by = B[1];
    var mx = (ax + bx) / 2 + (ay - by) * .12, my = (ay + by) / 2 + (bx - ax) * .12;
    var pts = [];
    for (var t = 0; t <= 1.001; t += .035) {
      pts.push([(1 - t) * (1 - t) * ax + 2 * (1 - t) * t * mx + t * t * bx,
      (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * my + t * t * by]);
    }
    return { pts: pts, to: b, from: a };
  }
  function carsInit() {
    var S = lv();
    if (S.cars && S.cars.length) return S.cars;
    var roads = (window.WM && WM.ROADS) || [];
    var kinds = ['cart', 'handcart', 'pilgrim', 'soldiers', 'cart', 'pilgrim'];
    S.cars = kinds.map(function (k, i) {
      var rd = roads[(i * 5 + 3) % roads.length];
      var p = roadPath(rd[0], rd[1]) || { pts: [[40, 60]], to: 'village', from: 'forest' };
      return { kind: k, from: rd[0], to: rd[1], t: (i * .17) % 1, pts: p.pts, x: p.pts[0][0], y: p.pts[0][1], dir: 1, met: 0, spd: CAR[k].spd * (0.9 + (i % 3) * .08) };
    });
    return S.cars;
  }
  function nextRoad(c) {
    var roads = (window.WM && WM.ROADS) || [];
    var cand = roads.filter(function (r) { return r[0] === c.to || r[1] === c.to; });
    if (!cand.length) cand = roads;
    var rd = cand[Math.floor(Math.random() * cand.length)];
    var from = rd[0] === c.to ? rd[0] : rd[1];
    var to = rd[0] === c.to ? rd[1] : rd[0];
    var p = roadPath(from, to); if (!p) return;
    c.from = from; c.to = to; c.pts = p.pts; c.t = 0;
  }
  function carTick(dt) {
    if (!G || UI.view !== 'map') return;
    var cars = carsInit();
    var wx = (G.weather === '비' || G.weather === '눈') ? .62 : 1;
    var night = G.hour >= 20 || G.hour < 6;
    cars.forEach(function (c) {
      var sp = c.spd * wx * (night ? .85 : 1);
      c.t += (sp / 60) * dt * 3.4;
      if (c.t >= 1) { nextRoad(c); return; }
      var n = Math.floor(c.t * (c.pts.length - 1)), f = c.t * (c.pts.length - 1) - n;
      var a = c.pts[n], b = c.pts[Math.min(c.pts.length - 1, n + 1)];
      if (!a || !b) return;
      var nx = a[0] + (b[0] - a[0]) * f, ny = a[1] + (b[1] - a[1]) * f;
      if (Math.abs(nx - c.x) > .05) c.dir = nx > c.x ? 1 : -1;
      c.x = nx; c.y = ny;
      var g = document.getElementById('wmc_' + cars.indexOf(c));
      if (g && isFinite(c.x) && isFinite(c.y)) g.setAttribute('transform', 'translate(' + r1(c.x) + ',' + r1(c.y) + ')' + (c.dir < 0 ? ' scale(-1,1)' : ''));
    });
    // 마주치면
    if (lv().noMeet) return;
    var T = G.ww;
    if (!T || !T.x) return;
    if (document.getElementById('modal') && document.getElementById('modal').classList.contains('on')) return;
    for (var i = 0; i < cars.length; i++) {
      var c2 = cars[i];
      if (Math.hypot(c2.x - T.x, c2.y - T.y) < 10 && !c2.met) {
        c2.met = 1;
        meet(c2, i);
        break;
      }
    }
  }
  function meet(c, idx) {
    var kind = c.kind, nm = CAR[kind].name;
    var who = kind === 'soldiers' ? '병사 부대' : kind === 'pilgrim' ? '순례자' : '행상인';
    var line = kind === 'soldiers' ? '“길을 비켜라. 우리는 명을 받고 간다.”' :
      kind === 'pilgrim' ? '“신전까지 아직 멀구먼. 물 한 모금 얻을 수 있겠소?”' :
        '“수레에 물건이 있소. 값싸게 넘기겠소.”';
    var esc = kind === 'cart' || kind === 'handcart';
    modal('<div class="disc"><div class="sechead"><span>길에서 만났다</span></div>' +
      '<h3 style="font-size:21px;color:var(--gold3)">' + nm + '</h3>' +
      '<p class="lead">' + line + '</p>' +
      '<div class="grid2 mt10">' +
      '<button class="btn gold" onclick="closeModal();A(\'lvGreet\',' + idx + ')">인사한다</button>' +
      (esc ? '<button class="btn" onclick="closeModal();A(\'lvTrade\',' + idx + ')">물건을 본다</button>' : '') +
      (esc ? '<button class="btn" onclick="closeModal();A(\'lvEscort\',' + idx + ')">호위한다</button>' : '') +
      '<button class="btn ember" onclick="closeModal();A(\'lvFight\',' + idx + ')">싸운다</button>' +
      '<button class="btn ghost" onclick="closeModal();A(\'lvPass\',' + idx + ')">지나간다</button>' +
      '</div></div>');
  }
  ACT.lvGreet = function (i) {
    var c = carsInit()[i]; if (!c) return;
    var good = Math.random() < .5;
    if (good) { addRep('마을', 1); }
    if (c.kind === 'pilgrim') { G.hunger = cl(G.hunger + 3, 0, 100); toast('물 한 모금을 나눴다 · 기력이 조금 돌아왔다'); }
    else toast(good ? '서로 고개를 끄덕였다 · 평판이 조금 올랐다' : '어색하게 지나쳤다');
    render();
  };
  ACT.lvTrade = function (i) {
    var c = carsInit()[i]; if (!c) return;
    var wares = [['potion', 18], ['bread', 5], ['herb', 4], ['driedmeat', 12], ['rope', 14]].filter(function (x) { return ITEMS[x[0]]; });
    modal('<div class="disc"><div class="sechead"><span>행상인 수레</span></div><h3>수레 위의 물건</h3>' +
      '<div class="small">길에서 파는 값이라 조금 싸다.</div>' +
      wares.map(function (x, k) {
        return '<div class="item"><span class="ic">◆</span><span class="grow"><span class="nm">' + ITEMS[x[0]].name + '</span><span class="ds">' + ITEMS[x[0]].desc + '</span></span><span class="ct">' + x[1] + '</span><button class="btn sm" onclick="A(\'lvBuy\',' + i + ',' + k + ')">사기</button></div>';
      }).join('') +
      '<button class="btn ghost wide mt10" onclick="closeModal()">닫기</button></div>');
  };
  ACT.lvBuy = function (i, k) {
    var wares = [['potion', 18], ['bread', 5], ['herb', 4], ['driedmeat', 12], ['rope', 14]];
    var x = wares[k]; if (!x || !ITEMS[x[0]]) return;
    if (G.gold < x[1]) { toast('금화가 모자란다'); return; }
    gold(-x[1]); addItem(x[0], 1); toast(ITEMS[x[0]].name + '을(를) 샀다');
    render();
  };
  ACT.lvEscort = function (i) {
    var c = carsInit()[i]; if (!c) return;
    var L = lv();
    L.escort = { to: c.to, pay: 20 + Math.floor(Math.random() * 20), day: G.day };
    addRep('마을', 1);
    toast(CAR[c.kind].name + '을(를) ' + (REG[c.to] ? REG[c.to].name : '다음 마을') + '까지 호위한다 · 호위비 ' + L.escort.pay);
    render();
  };
  ACT.lvFight = function (i) {
    var c = carsInit()[i]; if (!c) return;
    var id = c.kind === 'soldiers' ? 'raider' : 'raider';
    try { startBattle(id, { back: 'map' }); } catch (e) { }
  };
  ACT.lvPass = function (i) { toast('수레를 비켜 지나갔다'); render(); };

  /* ── 3. 우리 일행 줄지어 걷기 + 짐수레 ───────── */
  function bagW() {
    var w = 0;
    for (var k in G.bag) { if (!G.bag[k]) continue; var it = ITEMS[k]; w += (it && it.price ? Math.max(1, it.price / 10) : 1) * G.bag[k]; }
    return w;
  }
  function speedMul() {
    var w = bagW();
    return cl(1 - w / 2600, .45, 1);          // 짐이 무거우면 느려진다
  }
  function hasCart() { return bagW() > 90 || G.flags.cart; }
  function followerPts(n) {
    var T = G.ww; if (!T) return [];
    if (!T.trail || T.trail.length < 2) return [[(T.x || 0) - n * 7, (T.y || 0) + 3 + (n % 2) * 2]];
    var out = [], need = 7 * n, acc = 0;
    for (var i = T.trail.length - 1; i > 0; i--) {
      var a = T.trail[i], b = T.trail[i - 1];
      var d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (acc + d >= need) {
        var f = (need - acc) / (d || 1);
        out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); return out;
      }
      acc += d;
    }
    var last = T.trail[0] || [T.x, T.y];
    out.push([last[0], last[1]]); return out;
  }
  function fig(x, y, sc, look) {
    if (window.lookMini && look) return '<g transform="translate(' + r1(x) + ',' + r1(y) + ') scale(' + sc + ')">' + window.lookMini(look) + '</g>';
    return '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(4 * sc) + '" fill="#8a6a4a"/>';
  }
  function myCompanionLooks() {
    var L = window.lookGet ? lookGet() : null;
    return [
      L,
      { clothColor: '#5a5a62', cloth: '가죽', skin: '#dcbb92', hair: '#241c18', weapon: '창', shield: '나무', cape: '없음', helm: '가죽모자' },
      { clothColor: '#4f6e62', cloth: '천', skin: '#e8c9a0', hair: '#3a2a20', weapon: '활', shield: '없음', cape: '#7a3a32', helm: '없음' },
      { clothColor: '#6a5a7a', cloth: '천', skin: '#e0bd95', hair: '#241c18', weapon: '지팡이', shield: '없음', cape: '없음', helm: '없음' }
    ];
  }
  function cartSvg(x, y) {
    return '<g transform="translate(' + r1(x) + ',' + r1(y) + ')">' +
      '<ellipse cx="0" cy="1" rx="8" ry="2.6" fill="rgba(0,0,0,.35)"/>' +
      '<image href="img/npc/sp-cart.png" x="-11" y="-9" width="22" height="8"/>' +
      '<circle cx="-6" cy="0" r="1.9" fill="#2a1e14"/><circle cx="4" cy="0" r="1.9" fill="#2a1e14"/>' +
      '</g>';
  }
  window.wwPartyColumn = function (x, y) {
    var T = G.ww, S = '';
    var looks = myCompanionLooks();
    // 동료는 발자취를 따라 줄지어
    for (var i = 1; i <= 3; i++) {
      var p = followerPts(i)[0] || [x - i * 6, y + 2];
      S += '<g class="wmfol" id="wmf' + i + '" data-n="' + i + '" transform="translate(' + r1(p[0]) + ',' + r1(p[1]) + ')">' +
        fig(0, 0, .68, looks[i] || looks[1]) + '</g>';
    }
    // 짐수레
    if (hasCart()) {
      var pc = followerPts(4)[0] || [x - 24, y + 4];
      S += '<g id="wmcart" transform="translate(' + r1(pc[0]) + ',' + r1(pc[1]) + ')">' + cartSvg(0, 0) + '</g>';
    }
    // 나(말 탄 모습) — id는 기존 것이 움직이도록 유지
    S += '<g id="wmParty" transform="translate(' + r1(x) + ',' + r1(y) + ')">' +
      '<ellipse cx="0" cy="3" rx="9" ry="3.4" fill="rgba(0,0,0,.35)"/>' +
      '<g transform="translate(-1,0)">' +
      '<path d="M-9,-4 Q-11,-10 -5,-11 L7,-11 Q11,-10 10,-5 L9,-1 L-8,-1 Z" fill="#6b4a2e" stroke="rgba(20,12,6,.5)" stroke-width=".6"/>' +
      '<path d="M-8,-11 Q-11,-16 -8,-18 Q-4,-19 -4,-15 L-3,-11 Z" fill="#6b4a2e"/>' +
      '<path d="M-7,-1 L-7,4 M-1,-1 L-1,4 M6,-1 L6,4 M9,-1 L9,4" stroke="#4a3220" stroke-width="1.6" stroke-linecap="round"/>' +
      (looks[0] ? '<g transform="translate(-1,-11) scale(.6)">' + window.lookMini(looks[0]) + '</g>' : '') +
      '</g>' +
      (window.SNK && SNK.st().on ? '<ellipse cx="0" cy="0" rx="15" ry="7" fill="none" stroke="rgba(140,180,200,.5)" stroke-dasharray="2 3"/>' : '') +
      '</g>';
    return S;
  };
  function folTick() {
    if (!G || UI.view !== 'map' || !G.ww) return;
    for (var i = 1; i <= 3; i++) {
      var g = document.getElementById('wmf' + i); if (!g) continue;
      var p = followerPts(i)[0]; if (!p || !isFinite(p[0]) || !isFinite(p[1])) continue;
      g.setAttribute('transform', 'translate(' + r1(p[0]) + ',' + r1(p[1]) + ')');
      g.classList.add('wk');
    }
    var c = document.getElementById('wmcart');
    if (c) { var pc = followerPts(4)[0]; if (pc) c.setAttribute('transform', 'translate(' + r1(pc[0]) + ',' + r1(pc[1]) + ')'); }
  }

  /* ── 4. 세계 지도에 수레 그리기 ─────────────── */
  window.wmCarArt = function () {
    var cars = carsInit(), s = '', night = G.hour >= 20 || G.hour < 6;
    cars.forEach(function (c, i) {
      var k = CAR[c.kind];
      if (!isFinite(c.x) || !isFinite(c.y)) return;
      s += '<g id="wmc_' + i + '" transform="translate(' + r1(c.x) + ',' + r1(c.y) + ')' + (c.dir < 0 ? ' scale(-1,1)' : '') + '">';
      s += '<ellipse cx="0" cy="0" rx="' + (k.w * .42) + '" ry="3" fill="rgba(0,0,0,.35)"/>';
      if (night) s += '<circle cx="0" cy="0" r="10" fill="#ffb45a" opacity=".16"/>';
      s += '<image href="' + k.img + '" x="' + (-k.w / 2) + '" y="' + (-k.h) + '" width="' + k.w + '" height="' + k.h + '" preserveAspectRatio="xMidYMax meet"/>';
      if (night) s += '<circle cx="' + (-k.w * .3) + '" cy="' + (-k.h * .8) + '" r="1.6" fill="#ffd08a"/>';
      s += '</g>';
    });
    return '<g id="wmCarLayer" class="wmcar">' + s + '</g>';
  };
  var oldFig = window.wmWalkFigure;
  window.wmWalkFigure = function () {
    var T = G.ww;
    if ((!T || !isFinite(T.x) || !isFinite(T.y)) && window.wwState) { try { T = window.wwState(); } catch (e) { } }
    if (!T || !isFinite(T.x)) return oldFig ? oldFig() : '';
    var s = window.wmCarArt();
    s += window.wwPartyColumn(T.x, T.y);
    // 흔적
    if (T.trail && T.trail.length > 1) {
      var d = 'M' + r1(T.trail[0][0]) + ',' + r1(T.trail[0][1]);
      for (var i = 1; i < T.trail.length; i++) d += ' L' + r1(T.trail[i][0]) + ',' + r1(T.trail[i][1]);
      s = '<path d="' + d + '" fill="none" stroke="#c9a05a" stroke-width="1.5" stroke-dasharray="3 3" opacity=".45"/>' + s;
    }
    return s;
  };

  /* ── 4.5 마을 경비병: 성문·광장·우물·장터 순찰 ─────
     낮에는 성문에 서고, 밤에는 횃불을 든 순찰조가 늘어난다.
     마을 치안이 낮으면 순찰이 줄고 소매치기·싸움이 는다. */
  function townOrder() {
    try {
      var p = window.lifePlace ? lifePlace(G.place) : null;
      if (p && p.mood != null) return cl(p.mood, 0, 100);
    } catch (e) { }
    return 60;
  }
  function guardCount() {
    var o = townOrder(), n = o < 35 ? 1 : o < 65 ? 2 : 3;
    if (isNightH()) n += 1;
    if (G.flags.wanted) n += 1;
    return n;
  }
  function waypoints(m) {
    var out = [];
    function add(b) { if (b) out.push({ x: b.x + b.w / 2, y: b.y + b.h + 3, role: (b.roles || [])[0] }); }
    var gate = null, plaza = null, well = null, market = null, temple = null;
    (m.b || []).forEach(function (b) {
      var rs = b.roles || [];
      if (!gate && rs.indexOf('gate') >= 0) gate = b;
      if (!plaza && rs.indexOf('plaza') >= 0) plaza = b;
      if (!well && rs.indexOf('well') >= 0) well = b;
      if (!market && rs.indexOf('market') >= 0) market = b;
      if (!temple && rs.indexOf('temple') >= 0) temple = b;
    });
    [gate, plaza, well, market, temple, plaza].forEach(add);
    (m.wall || []).forEach(function (w) { out.push({ x: w[0] + w[2] / 2, y: w[1] + w[3] + 4, role: 'wall' }); });
    return out;
  }
  function guards() {
    var S = lv();
    if (!S.guard) S.guard = {};
    var arr = S.guard[G.place];
    var m = window.tmLayoutOf ? tmLayoutOf(G.place) : null; if (!m) return (S.guard[G.place] = []);
    var wp = waypoints(m);
    if (!arr || !arr.length) {
      arr = S.guard[G.place] = [];
      for (var i = 0; i < 4; i++) {
        var p0 = wp[(i * 2) % Math.max(1, wp.length)] || { x: 180, y: 260 };
        arr.push({ x: p0.x + (i % 2) * 10, y: p0.y - (i % 2) * 8, path: null, i: 1, wait: i * .7, dir: 0, wpAt: i, torch: 0 });
      }
    }
    // 사람 수는 치안·밤에 따라 달라진다
    S.guardN = guardCount();
    return arr;
  }
  function guardTick(dt) {
    if (!G || UI.view !== 'region' || !window.tmIsTown || !tmIsTown(G.place)) return;
    if ((UI.tmTab || '그림 지도') === '글 목록') return;
    var m = window.tmLayoutOf ? tmLayoutOf(G.place) : null; if (!m) return;
    var S = lv(), gs2 = guards(), wp = waypoints(m);
    var night = isNightH(), me = window.twPlayer ? twPlayer() : null;
    var wanted = !!G.flags.wanted, chase = wanted || (G.rep && (G.rep['마을'] || 0) < -25);
    var n = S.guardN || guardCount();
    gs2.forEach(function (g, i) {
      g.active = i < n;
      if (!g.active) return;
      // 낮에는 첫 경비병이 성문에 선다
      if (!night && i === 0) {
        var gate = wp[0] || { x: 180, y: 300 };
        if (Math.hypot(gate.x - g.x, gate.y - g.y) > 4) {
          var pg0 = window.twRoute ? window.twRoute(g.x, g.y, gate.x, gate.y) : null;
          if (pg0 && pg0.length > 1) { g.path = pg0; g.i = 1; }
        }
        if (Math.abs(g.x - gate.x) < 5 && Math.abs(g.y - gate.y) < 5) { g.dir = -1.6; g.wait = Math.max(g.wait, .4); }
      }
      // 추격: 수배 중이면 따라붙는다
      if (chase && me) {
        var dd = Math.hypot(me.x - g.x, me.y - g.y);
        if (dd < 90) {
          var pch = window.twRoute ? window.twRoute(g.x, g.y, me.x, me.y) : null;
          if (pch && pch.length > 1 && (i % 2 === 0 || dd < 40)) { g.path = pch; g.i = 1; g.wait = 0; g.chase = 1; }
        }
      }
      // 발자취 (바뀐 동선이 눈에 보이게)
      g.trail = g.trail || [];
      if (!g._lt || Date.now() - g._lt > 260) {
        g._lt = Date.now();
        g.trail.push([g.x, g.y]);
        if (g.trail.length > 26) g.trail.shift();
      }
      if (g.check && Math.hypot(g.x - g.check.x, g.y - g.check.y) < 6) {
        if (!g.check.seen) { g.check.seen = Date.now(); }
        else if (Date.now() - g.check.seen > 2600) {
          g.check = null; g.alert = 0;
          // 순찰로 복귀
          var back = wp[(g.wpAt + 1) % wp.length];
          var pb = window.twRoute ? window.twRoute(g.x, g.y, back.x, back.y) : null;
          if (pb && pb.length > 1) { g.path = pb; g.i = 1; }
          g.wait = .4;
        }
      }
      if (g.wait > 0) { g.wait -= dt; return; }
      if (g.path) {
        var pt = g.path[g.i];
        if (!pt) { g.path = null; g.wait = 1 + Math.random() * 2.2; return; }
        var tx = (pt[0] + .5) * 4, ty = (pt[1] + .5) * 4 + 2;
        var dx = tx - g.x, dy = ty - g.y, d2 = Math.hypot(dx, dy);
        var spd = (g.chase ? 30 : 20) * dt;
        if (d2 <= spd) { g.x = tx; g.y = ty; g.i++; }
        else { g.x += dx / d2 * spd; g.y += dy / d2 * spd; }
        if (Math.abs(dx) + Math.abs(dy) > .3) g.dir = Math.atan2(dy, dx);
        if (g.i >= g.path.length) { g.path = null; g.chase = 0; g.wait = (g.wpAt === 0 && !night) ? 6 : 1.2 + Math.random() * 2.4; }
      } else {
        // 다음 지점으로
        var nx2 = wp[(g.wpAt + 1) % wp.length] || { x: 180, y: 260 };
        g.wpAt = (g.wpAt + 1) % wp.length;
        var pts = window.twRoute ? window.twRoute(g.x, g.y, nx2.x, nx2.y) : null;
        if (pts && pts.length > 1) { g.path = pts; g.i = 1; }
        else g.wait = 1.5;
      }
      var el = document.getElementById('twg_' + i);
      if (el && isFinite(g.x) && isFinite(g.y)) el.setAttribute('transform', 'translate(' + r1(g.x) + ',' + r1(g.y) + ')');
      var cp = document.getElementById('twgc_' + i);
      if (cp) cp.innerHTML = (window.SNK ? SNK.cone(g.x, g.y, g.dir, night ? 30 : 26, night ? 30 : 24, night ? '#ffc27a' : '#ffe0a8', night ? .13 : .08) : '');
    });
    // 치안이 낮으면 소매치기·싸움이 는다
    if (S.nextEvent == null) S.nextEvent = 40 + Math.random() * 60;
    S.nextEvent -= dt;
    if (S.nextEvent <= 0) {
      S.nextEvent = 60 + Math.random() * 90;
      var ord = townOrder();
      if (ord < 45 && Math.random() < .75) {
        var pick = Math.random() < .55;
        if (pick && G.gold > 0) {
          var loss = Math.min(G.gold, 3 + Math.floor(Math.random() * 8));
          gold(-loss);
          toast('소매치기가 스쳤다 · ' + loss + '금화가 사라졌다 · 치안이 낮다');
        } else if (!pick) {
          toast('저잣거리에서 주먹싸움이 붙었다 · 경비병이 달려간다');
        }
      } else if (ord >= 80 && Math.random() < .35) {
        toast('경비병 순찰이 촘촘하다 · 거리가 조용하다');
      }
    }
    // 소리 동심원 갱신
    try {
      var sg = document.querySelector('#tmMap svg .twsounds');
      if (sg && window.lvSoundArt) { var tmp = document.createElementNS('http://www.w3.org/2000/svg', 'g'); tmp.innerHTML = window.lvSoundArt(); sg.replaceWith(tmp); }
    } catch (e) { }
    if (!me || !window.SNK) return;
    if (document.getElementById('modal') && document.getElementById('modal').classList.contains('on')) return;
    var cov = window.twCoverAt ? twCoverAt(me.x, me.y) : 0;
    if (night) SNK.step(dt, cov, false, { threshold: .28 });
    // 가까이 오면 말을 걸 수 있다
    var near = null, nd = 1e9;
    gs2.forEach(function (g, i) {
      if (!g.active) return;
      var dd = Math.hypot(g.x - me.x, g.y - me.y);
      if (dd < nd) { nd = dd; near = { i: i, g: g, d: dd }; }
    });
    S.gNear = near && nd < 22 ? near : null;
    if (chase && near && nd < 9 && !S.chaseModal) {
      S.chaseModal = 1;
      S.lastChase = Date.now();
      var st = window.NAT ? window.NAT.of(G.place) : { name: '' };
      modal('<div class="disc"><div class="sechead"><span>추격</span></div>' +
        (window.portCard ? window.portCard({ role: 'guard', job: '경비병', line: '수배자를 찾는다. 멈춰라!' }) : '') +
        '<h3 style="font-size:20px;color:var(--gold3)">“수배자를 찾는다. 멈춰라!”</h3>' +
        '<p class="lead">' + es(window.NAT ? (window.NAT.east(G.place) ? '포졸' : '경비병') : '경비병') + '이(가) 창을 들고 따라붙는다. 이름이 수배 명부에 올라 있다.</p>' +
        '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal();A(\'gdSurrender\')">순순히 잡힌다</button>' +
        '<button class="btn" onclick="closeModal();A(\'gdBribe\')">뇌물을 준다 (30금화)</button>' +
        '<button class="btn ember" onclick="closeModal();A(\'gdFight\')">맞선다</button>' +
        '<button class="btn ghost" onclick="closeModal();A(\'gdRun\')">도망친다</button></div></div>');
      return;
    }
    if (!chase && night) {
      var seen = null;
      gs2.forEach(function (g, i) {
        if (!g.active || seen) return;
        var torch = G.bag && G.bag.torch ? 1.25 : 1;
        var s2 = SNK.sees(g.x, g.y, g.dir, 30, 30 * torch, { px: me.x, py: me.y, cover: cov, night: true });
        if (s2.seen) seen = g;
      });
      if (seen && !(SNK.st().on && cov > .26)) {
        S.caughtGuard = G.day;
        SNK.st().on = 0; SNK.st().g = .15;
        var nat2 = window.NAT ? window.NAT.of(G.place) : { name: '경비대' };
        modal('<div class="disc"><div class="sechead"><span>밤길 검문</span></div>' +
          (window.portCard ? window.portCard({ role: 'guard', job: window.NAT ? window.NAT.job('경비병', G.place) : '경비병', line: '이 밤에 무슨 일이오.' }) : '') +
          '<h3 style="font-size:20px;color:var(--gold3)">등불이 이쪽을 비춘다</h3>' +
          '<p class="lead">' + es(window.NAT ? window.NAT.job('경비병', G.place) : '경비병') + '이(가) 창을 세우고 다가온다. “이 밤에 무슨 일이오.”</p>' +
          '<div class="small">' + (window.NAT ? window.NAT.of(G.place).name : '') + ' · 문장 ' + (window.NAT ? window.NAT.markName(window.NAT.of(G.place).emblem) : '') + '</div>' +
          '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal();A(\'gdCheck\')">검문에 응한다</button>' +
          '<button class="btn" onclick="closeModal();A(\'gdBribe\')">뇌물을 준다 (12금화)</button>' +
          '<button class="btn ember" onclick="closeModal();A(\'gdFight\')">맞선다</button>' +
          '<button class="btn ghost" onclick="closeModal();A(\'gdRun\')">도망친다</button></div></div>');
      }
    }
  }
  /* 경비병 그림: 나라 문장이 붙은 갑옷·방패·창, 밤에는 횃불 */
  window.lvGuardArt = function () {
    if (!G || !G.place || !window.tmIsTown || !tmIsTown(G.place)) return '';
    var gs2 = guards(), n = lv().guardN || guardCount(), night = isNightH();
    var pre = (window.lvSoundArt ? window.lvSoundArt() : '') + '<g class="twtail">' + gs2.map(function (g, i) { return window.lvGuardTrail ? window.lvGuardTrail(g, i) : ''; }).join('') + '</g>';
    var st = window.NAT ? window.NAT.of(G.place) : { c1: '#4a5a6a', c2: '#c9a227', emblem: 'shield', east: false };
    var east = !!(window.NAT && window.NAT.east(G.place));
    var img = east ? 'img/npc/sp-eastman.jpg' : 'img/npc/sp-guard.jpg';
    var s = pre + '<g class="twguards">';
    gs2.forEach(function (g, i) {
      if (i >= n) return;
      if (!isFinite(g.x) || !isFinite(g.y)) return;
      var walk = g.path ? ' wk' : '';
      s += '<g id="twgc_' + i + '">' + (window.SNK ? SNK.cone(g.x, g.y, g.dir, night ? 30 : 26, night ? 30 : 24, night ? '#ffc27a' : '#ffe0a8', night ? .13 : .08) : '') + '</g>';
      s += '<g id="twg_' + i + '" class="tmperson' + walk + '" transform="translate(' + r1(g.x) + ',' + r1(g.y) + ')">' +
        '<ellipse cx="0" cy="1" rx="6" ry="2.4" fill="rgba(0,0,0,.42)"/>' +
        '<image href="' + img + '" x="-8.5" y="-34" width="17" height="34" preserveAspectRatio="xMidYMax meet"/>' +
        // 나라 색 어깨띠
        '<path d="M-6,-24 q6,3 12,0" fill="none" stroke="' + st.c1 + '" stroke-width="3" stroke-linecap="round" opacity=".9"/>' +
        // 방패와 문장
        '<g transform="translate(-7,-16)">' +
        '<path d="M0,-5 L4.6,-2.6 L3.3,3 L0,5 L-3.3,3 L-4.6,-2.6 Z" fill="' + st.c1 + '" stroke="#1a140f" stroke-width=".7"/>' +
        (window.NAT && window.NAT.markG ? window.NAT.markG(st.emblem, st.c2, 2.6) : '') + '</g>' +
        // 창
        '<line x1="7" y1="-2" x2="9.6" y2="-30" stroke="#8a6a44" stroke-width="1.3"/>' +
        '<path d="M9.6,-30 l1.6,-4 l-3.2,0 z" fill="#cfd6dc"/>' +
        // 서양 투구 / 동양 삿갓
        (east ? '<path d="M-8,-32 q8,-5 16,0 l-2,2 q-6,-3 -12,0 z" fill="#b9a06a" stroke="#2a2018" stroke-width=".5"/>'
          : '<path d="M-5,-33 q5,-4 10,0 l0,3 q-5,-2 -10,0 z" fill="#8a94a2" stroke="#2a2018" stroke-width=".5"/>') +
        (night ? '<circle cx="9.6" cy="-30" r="2.2" fill="#ffd08a"/><circle cx="9.6" cy="-30" r="6" fill="#ffb45a" opacity=".14"/>' : '') +
        (g.alert ? '<text y="-38" text-anchor="middle" font-size="9" font-weight="700" fill="#ffcf6a">!</text>' : '') +
        '</g>';
    });
    return s + '</g>';
  };

  /* ── 경비병과 말하기 ───────────────────────── */
  function nearGuard() { var S = lv(); return S.gNear || null; }
  window.lvGuardNear = nearGuard;
  ACT.gdTalk = function () {
    var n = nearGuard(); if (!n) { toast('가까이에 경비병이 없다'); return; }
    var east = window.NAT && window.NAT.east(G.place);
    var nm = window.NAT ? window.NAT.of(G.place).name : '';
    modal('<div class="disc"><div class="sechead"><span>' + (east ? '포졸' : '경비병') + '</span></div>' +
      '<h3 style="font-size:20px;color:var(--gold3)">“무슨 일이오.”</h3>' +
      '<p class="lead">' + es(nm) + '의 ' + (east ? '삿갓을 쓴 포졸' : '갑옷을 입은 경비병') + '이(가) 창을 세우고 선다.</p>' +
      '<div class="small">마을 치안 ' + Math.round(townOrder()) + ' · ' + (isNightH() ? '밤 순찰' : '낮 근무') + '</div>' +
      '<div class="grid2 mt10">' +
      '<button class="btn gold" onclick="closeModal();A(\'gdGreet\')">인사한다</button>' +
      '<button class="btn" onclick="closeModal();A(\'gdCheck\')">검문에 응한다</button>' +
      '<button class="btn" onclick="closeModal();A(\'gdBribe\')">뇌물을 준다 (12금화)</button>' +
      '<button class="btn ghost" onclick="closeModal()">지나간다</button></div></div>');
  };
  ACT.gdGreet = function () {
    addRep('마을', 1); G.lvGreetDay = G.day;
    toast('경비병이 고개를 끄덕인다 · “조심해서 가시오.”');
  };
  ACT.gdCheck = function () {
    if (G.flags.wanted) {
      modal('<div class="disc"><div class="sechead"><span>검문</span></div>' +
        '<h3 style="font-size:20px;color:#ffb08a">수배 명부에 이름이 있다</h3>' +
        '<p class="lead">경비병의 손이 창으로 간다. “네 이름이 명부에 있군.”</p>' +
        '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal();A(\'gdSurrender\')">잡힌다</button>' +
        '<button class="btn" onclick="closeModal();A(\'gdBribe\')">뇌물 (30금화)</button>' +
        '<button class="btn ember" onclick="closeModal();A(\'gdFight\')">맞선다</button>' +
        '<button class="btn ghost" onclick="closeModal();A(\'gdRun\')">도망친다</button></div></div>');
      return;
    }
    var rep = (G.rep && G.rep['마을']) || 0;
    if (rep < -15) {
      toast('경비병이 눈을 가늘게 뜬다 · “요즘 소문이 안 좋아.”'); addRep('마을', 0);
      return;
    }
    if (isNightH() && G.flags.gdTollDay !== G.day) {
      G.flags.gdTollDay = G.day;
      modal('<div class="disc"><div class="sechead"><span>검문</span></div><h3 style="font-size:20px;color:var(--gold3)">밤 통행료</h3>' +
        '<p class="lead">“밤길은 값이 있소. 성문을 지나려면 5금화.”</p>' +
        '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal();A(\'gdToll\')">5금화를 낸다</button>' +
        '<button class="btn ghost" onclick="closeModal();A(\'gdRefuse\')">사양한다</button></div></div>');
      return;
    }
    toast('경비병이 신분을 확인하고 길을 비켜 준다');
    addRep('마을', 0);
  };
  ACT.gdToll = function () {
    if (G.gold < 5) { toast('금화가 모자란다'); return; }
    gold(-5); toast('통행료를 냈다 · 성문이 열린다');
  };
  ACT.gdRefuse = function () { toast('경비병이 못마땅한 눈으로 물러선다'); addRep('마을', -1); };
  ACT.gdBribe = function () {
    var cost = G.flags.wanted ? 30 : 12;
    if (G.gold < cost) { toast('금화가 모자란다'); return; }
    gold(-cost);
    if (G.flags.wanted && chance(.55)) { delete G.flags.wanted; toast('뇌물이 통했다 · 수배가 풀렸다'); }
    else toast('조용히 금화를 쥐여 주었다 · 눈감아 준다');
    lv().chaseModal = 0; render();
  };
  ACT.gdSurrender = function () {
    var fine = Math.min(G.gold, 40);
    gold(-fine);
    G.flags.wanted = 0;
    lv().chaseModal = 0;
    toast('잡혀서 ' + fine + '금화를 물고 풀려났다 · 수배가 풀렸다');
    render();
  };
  ACT.gdFight = function () {
    try { startBattle('guard', { back: 'region' }); } catch (e) { }
  };
  ACT.gdRun = function () {
    var T = window.twPlayer ? twPlayer() : null;
    if (T) { T.x = cl(T.x + (Math.random() - .5) * 40, 24, 330); T.y = cl(T.y + 30, 60, 300); }
    lv().chaseModal = 0;
    toast('골목으로 빠져나왔다'); render();
  };


  /* ── 4.7 돌멩이 소리로 유인하기 ───────────────
     돌을 던지면 떨어진 자리에 소리가 퍼지고, 경비병·야짐승·사람이
     그쪽으로 고개를 돌려 걸어가 살펴본다. 순찰 동선이 실제로 바뀐다. */
  function sounds() {
    var S = lv();
    if (!S.sounds) S.sounds = [];
    return S.sounds;
  }
  function hearing(o) {
    // 날씨·밤·사람마다 다른 귀
    var base = o === 'guard' ? 1 : o === 'beast' ? 1.25 : 1;
    var w = G.weather === '비' ? .55 : G.weather === '눈' ? .7 : G.weather === '바람' ? .8 : 1;
    var night = isNightH() ? 1.15 : 1;
    return base * w * night;
  }
  ACT.lvThrow = function () {
    if (!window.tmIsTown || !tmIsTown(G.place)) { toast('여기서는 돌을 던질 수 없다'); return; }
    var me = window.twPlayer ? twPlayer() : null; if (!me) return;
    var m = window.tmLayoutOf ? tmLayoutOf(G.place) : null; if (!m) return;
    var dir = { n: -Math.PI / 2, s: Math.PI / 2, e: 0, w: Math.PI }[(G.tw && G.tw.dir) || 's'];
    // 가까운 경비병 반대쪽으로 던지는 게 요령
    var gd = window.lvGuardNear ? lvGuardNear() : null;
    if (gd) {
      dir = Math.atan2(me.y - gd.g.y, me.x - gd.g.x) + (Math.random() - .5) * .9;
    }
    var dist = 48 + Math.random() * 22;
    var tx = cl(me.x + Math.cos(dir) * dist, 16, 344), ty = cl(me.y + Math.sin(dir) * dist, 54, 320);
    var pts = window.twRoute ? window.twRoute(tx, ty, tx, ty) : null;
    sounds().push({ x: tx, y: ty, t: Date.now(), r: 4, power: 1 });
    toast('돌을 던졌다 · 툭');
    // 경비병이 들으면 달려간다
    var S = lv(), gs2 = guards(), n = S.guardN || guardCount();
    gs2.forEach(function (g, i) {
      if (i >= n) return;
      var d = Math.hypot(g.x - tx, g.y - ty);
      var hr = 62 * hearing('guard');
      if (d > hr) return;
      var wary = g.wary || 0;
      if (wary >= 2 && Math.random() < cl(.2 + wary * .22, .2, .85)) { g.wary = wary + 1; toast('경비병이 고개만 돌리고 말을 잇는다'); return; }
      g.wary = wary + 1;
      g.check = { x: tx, y: ty, t: Date.now(), seen: 0 };
      var p2 = window.twRoute ? window.twRoute(g.x, g.y, tx, ty) : null;
      if (p2 && p2.length > 1) { g.path = p2; g.i = 1; g.wait = 0; g.chase = 0; g.alert = 1; }
    });
    // 마을 사람도 잠깐 쳐다본다
    (S.npc[G.place] ? Object.keys(S.npc[G.place]) : []).forEach(function (k) {
      var w = S.npc[G.place][k];
      if (Math.hypot(w.x - tx, w.y - ty) < 55) { w.talk = 2.2; w.say = '무슨 소리지?'; }
    });
    render();
  };
  window.lvSoundArt = function () {
    var S = sounds(); if (!S.length) return '';
    var now = Date.now(), s = '<g class="twsounds">';
    S.forEach(function (o, i) {
      var age = (now - o.t) / 1000;
      if (age > 3.2) return;
      var r = 4 + age * 26;
      var op = cl(.7 - age * .22, 0, .7);
      s += '<g id="twsnd_' + i + '" transform="translate(' + r1(o.x) + ',' + r1(o.y) + ')">' +
        '<circle r="' + r1(r) + '" fill="none" stroke="#ffe6b0" stroke-width="1.4" opacity="' + op.toFixed(2) + '"/>' +
        '<circle r="' + r1(r * .55) + '" fill="none" stroke="#ffd08a" stroke-width="1" opacity="' + (op * .6).toFixed(2) + '"/>' +
        (age < 1.2 ? '<text y="-10" text-anchor="middle" font-size="8" font-weight="700" fill="#ffe6b0" opacity="' + cl(1.2 - age, 0, 1).toFixed(2) + '">툭</text>' : '') +
        '</g>';
    });
    return s + '</g>';
  };
  window.lvGuardTrail = function (g, i) {
    if (!g.trail || g.trail.length < 2) return '';
    var d = 'M' + g.trail.map(function (p) { return r1(p[0]) + ',' + r1(p[1]); }).join(' L');
    return '<path d="' + d + '" fill="none" stroke="#ffd08a" stroke-width="1" stroke-dasharray="2 3" opacity=".35"/>';
  };

  /* ── 5. 시계 ───────────────────────────────── */
  var last = 0;
  setInterval(function () {
    var now = Date.now(), dt = Math.min(.2, (now - (last || now)) / 1000); last = now;
    try { walkTick(dt); } catch (e) { }
    try { guardTick(dt); } catch (e) { }
    try { carTick(dt); } catch (e) { }
    try { folTick(); } catch (e) { }
  }, 90);

  /* 호위 보수: 약속한 마을에 닿으면 */
  var oldTravel2 = ACT.travel;
  if (oldTravel2) ACT.travel = function (id) {
    var L = lv();
    oldTravel2(id);
    if (L.escort && L.escort.to === id) {
      gold(L.escort.pay); addRep('마을', 2);
      toast('호위를 마쳤다 · ' + L.escort.pay + '금화를 받았다');
      L.escort = null;
    }
  };
  window.LV = { speedMul: speedMul, bagWeight: bagW, hasCart: hasCart, cars: carsInit, walkers: lv, meet: meet, seed: seed, guards: guards, guardNear: nearGuard, order: townOrder, guardCount: guardCount };
})();
