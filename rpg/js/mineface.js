/* ── 광산: 광맥 앞에서 캐는 장면 ───────────────────────────────
   칸(타일)로 된 바둑판 대신, 갱의 벽 앞에 선 일행이 곡괭이를 휘두르고
   바위가 갈라지며 광물이 드러나는 장면으로 보여 준다.
   캐는 규칙(층·곡괭이·잔량·사고)은 data-mining2.js의 mineStrike를 그대로 쓴다. */
(function () {
  'use strict';

  var FACES = {
    warm: { src: 'img/art/face-warm.jpg', pts: [[38, 58], [45, 50], [51, 43]] },
    cool: { src: 'img/art/face-cool.jpg', pts: [[37, 60], [44, 52], [50, 45]] },
    crystal: { src: 'img/art/face-crystal.jpg', pts: [[40, 60], [47, 53], [53, 58]] }
  };
  var ORE = {
    ore: { n: '철광석', a: '#8f9aa6', b: '#d2dbe3', c: '#4e565f' },
    copper: { n: '구리광', a: '#c07a45', b: '#e5a771', c: '#7b4726' },
    silver: { n: '은광석', a: '#c9d6de', b: '#f0f8fc', c: '#8b98a1' },
    coal: { n: '석탄', a: '#2f2f36', b: '#4c4c55', c: '#141418' },
    crystal: { n: '수정', a: '#8f7ad8', b: '#c6b8f4', c: '#5b4d9d' },
    jade: { n: '옥', a: '#6fae86', b: '#a6dcb8', c: '#3d6c50' },
    heartstone: { n: '심장돌', a: '#d0574f', b: '#f28e7d', c: '#7c2a26' },
    starmetal: { n: '별철', a: '#7a86c8', b: '#bcc6f2', c: '#454e86' },
    stone: { n: '석재', a: '#8c877a', b: '#c2bba8', c: '#524d44' },
    salt: { n: '소금', a: '#d6d6cd', b: '#f4f4ec', c: '#a4a49a' },
    goldstone: { n: '금광석', a: '#c9a44a', b: '#f2d885', c: '#7d6526' },
    moontear: { n: '월루', a: '#9fc6d8', b: '#dff2fa', c: '#5d7f92' }
  };
  function oreOf(k) { return ORE[k] || { n: (window.ITEMS && ITEMS[k] ? ITEMS[k].name : k), a: '#9a9a92', b: '#c8c8c0', c: '#5f5f58' }; }
  function oreName(k) { return (window.ITEMS && ITEMS[k] && ITEMS[k].name) || oreOf(k).n; }

  function el(id) { return document.getElementById(id); }
  function pct(v) { return (Math.round(v * 10) / 10) + '%'; }

  /* 광물 덩이 그림 */
  function oreSvg(k, cls) {
    var c = oreOf(k);
    return '<svg class="oreic ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' +
      '<polygon points="12,2.4 20.6,7.3 20.6,16.7 12,21.6 3.4,16.7 3.4,7.3" fill="' + c.a + '"/>' +
      '<polygon points="12,2.4 20.6,7.3 12,12.2 3.4,7.3" fill="' + c.b + '"/>' +
      '<polygon points="3.4,7.3 12,12.2 12,21.6 3.4,16.7" fill="' + c.c + '" opacity=".92"/>' +
      '<polygon points="12,12.2 20.6,7.3 20.6,16.7 12,21.6" fill="' + c.c + '" opacity=".62"/>' +
      '<polygon points="12,2.4 15.2,4.2 12,6.4 8.8,4.2" fill="#fff" opacity=".55"/>' +
      '<polyline points="12,2.4 12,12.2 12,21.6" stroke="#000" stroke-opacity=".18" stroke-width=".5" fill="none"/>' +
      '</svg>';
  }

  /* 부서진 광물 조각(덩이가 아니라 깨진 파편) */
  function debrisSvg(k) {
    var c = oreOf(k);
    return '<svg viewBox="0 0 40 40" class="mfdeb" aria-hidden="true">' +
      '<polygon points="8,18 15,7 23,10 20,20" fill="' + c.b + '"/>' +
      '<polygon points="8,18 20,20 17,31 7,27" fill="' + c.a + '"/>' +
      '<polygon points="24,14 34,12 36,22 27,25" fill="' + c.a + '"/>' +
      '<polygon points="24,14 27,25 22,29 20,20" fill="' + c.c + '"/>' +
      '<polygon points="17,31 26,27 30,34 20,36" fill="' + c.c + '"/>' +
      '<polygon points="9,17 14,9 17,19" fill="#fff" opacity=".5"/>' +
      '</svg>';
  }

  /* ── 상태 ─────────────────────────────────────── */
  function MF() {
    if (!G.mf) G.mf = { site: null, gains: {}, log: [], day: 0, hits: 0 };
    if (!G.mf.gains) G.mf.gains = {};
    if (!G.mf.log) G.mf.log = [];
    return G.mf;
  }
  function siteId() {
    var M = MF();
    if (M.site && window.mineById && mineById(M.site)) return M.site;
    var L = window.MINES || [];
    for (var i = 0; i < L.length; i++) if (L[i].region === G.place) return L[i].id;
    var own = Object.keys((G.mine && G.mine.rights) || {});
    return own[0] || (L[0] && L[0].id) || 'm1';
  }
  function faceOf(depth) { return depth <= 2 ? 'warm' : (depth <= 4 ? 'cool' : 'crystal'); }

  /* ── 화면 ─────────────────────────────────────── */
  function tpl() {
    var id = siteId(), M = MF();
    if (window.miningInit) miningInit();
    var b = window.mineById ? mineById(id) : null;
    var st = window.mineState ? mineState(id) : { reserve: 0 };
    var depth = window.mineDepth ? mineDepth(id) : 1;
    var lay = window.mineLayerInfo ? mineLayerInfo(id) : { hard: 1, risk: 2 };
    var pick = (window.mine2Init ? mine2Init().pick : 1) || 1;
    var pk = (window.MINE_PICKS || [{ n: '낡은 곡괭이', power: 1 }])[pick - 1] || { n: '곡괭이', power: 1 };
    var face = faceOf(depth);
    var have = !!(G.mine && G.mine.rights && G.mine.rights[id]);
    var needHits = Math.ceil(lay.hard * 6 / Math.max(1, pk.power));
    var prog = (mine2Init() && mine2Init().progress) || 0;

    return '<div class="mfx">' +
      '<section class="mfstage" id="mfStage" data-face="' + face + '">' +
        '<div class="mfbg" id="mfBgA"></div><div class="mfbg" id="mfBgB"></div>' +
        '<div class="mflight"></div><div class="mfvig"></div>' +
        '<div class="mfmotes"></div>' +
        '<svg class="mfrock" id="mfRock" viewBox="0 0 100 100" preserveAspectRatio="none">' +
          '<defs><filter id="mfsoft" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation=".7"/></filter>' +
          '<filter id="mfsoft2" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation=".22"/></filter></defs></svg>' +
        '<div class="mfveil" id="mfVeil"></div>' +
        '<div class="mfcrush" id="mfCrush"></div>' +
        '<div class="mfminer" id="mfMiner">' +
          '<img class="mfhero" src="' + (window.heroFigUrl ? heroFigUrl() : 'img/btl/hero.png') + '" alt="">' +
          '<svg class="mfpick" id="mfPick" viewBox="0 0 100 100" aria-hidden="true">' +
            '<path d="M31,92 L63,34" stroke="#4a3120" stroke-width="7.4" stroke-linecap="round" fill="none"/>' +
            '<path d="M31,92 L63,34" stroke="#7d5731" stroke-width="5.2" stroke-linecap="round" fill="none"/>' +
            '<path d="M33,88 L62,37" stroke="#a3784a" stroke-width="1.5" opacity=".6" stroke-linecap="round" fill="none"/>' +
            '<path d="M47,46 Q66,26 90,21 L93,27 Q70,36 53,55 Z" fill="#8f99a2"/>' +
            '<path d="M47,46 Q66,26 90,21 L91,23.5 Q68,30 50,49 Z" fill="#c8d2da"/>' +
            '<path d="M50,52 Q68,37 92,31 L94,36 Q70,45 55,60 Z" fill="#6d767e"/>' +
            '<circle cx="66" cy="34" r="3.1" fill="#3b4147"/>' +
          '</svg>' +
        '</div>' +
        '<div class="mfplate"><span class="k" id="mfK">광산 · ' + depth + '층</span><b id="mfName">' + (b ? b.name : '광산') + '</b>' +
          '<span class="d" id="mfSub">잔량 ' + Math.round(st.reserve) + ' · ' + lay.hard + '단 굳기 · 위험 ' + lay.risk + '%</span></div>' +
        '<div class="mfhud"><span>곡괭이 <b>' + pk.n + '</b></span><i>·</i><span>한 번에 <b>' + pk.power + '</b></span><i>·</i><span id="mfHp">체력 ' + Math.round(G.hp) + '</span></div>' +
        '<div class="mfgain" id="mfGain"></div>' +
        '<div class="mfctl">' +
          '<button class="mfhit" id="mfHit" onclick="A(\'mfStrike\')">' + (have ? '곡괭이질' : '채굴권이 필요하다') + '</button>' +
          '<button class="mfagain" onclick="A(\'mfStrike3\')">세 번 캔다</button>' +
        '</div>' +
        '<div class="mfdep"><div class="mfdepl"><i style="width:' + Math.min(100, prog / needHits * 100).toFixed(1) + '%"></i></div>' +
          '<span>' + depth + '층 · 이 층을 뚫으려면 ' + Math.max(0, needHits - prog) + '번 더</span>' +
          '<em>' + [1, 2, 3, 4, 5, 6].map(function (n) { return '<b class="' + (n === depth ? 'on' : '') + '">' + n + '</b>'; }).join('') + '</em></div>' +
      '</section>' +
      '<aside class="mfside">' +
        '<div class="mfhead"><span class="k">' + (b ? (REG[b.region] ? REG[b.region].name : '') : '') + ' · 갱 안</span>' +
          '<h3>' + (b ? b.name : '광산') + '</h3>' +
          '<div class="mfrem"><b>' + Math.round(st.reserve) + '</b><span>남은 광맥</span><em>' + (have ? '내 채굴권' : '채굴권 없음') + '</em></div></div>' +
        (have ? '' : '<button class="btn gold wide" onclick="A(\'mineBuy\',\'' + id + '\')">채굴권을 산다 · ' + (window.mineMinePrice ? num(mineMinePrice(id)) : '') + '전</button>') +
        '<div class="mfsec">오늘 캔 것</div>' +
        '<div class="mfgains" id="mfGains">' + gainsHtml() + '</div>' +
        '<div class="mfsec">몸과 장비</div>' +
        '<div class="mfbars" id="mfBars">' + barsHtml(pk) + '</div>' +
        '<div class="mfsec">이 갱</div>' +
        '<div class="mfsite">' + (b ? '<p>' + (b.desc || '') + '</p>' : '') +
          '<div class="mfsitef"><span>깊이 <b>' + (b ? b.depth : '') + '층</b></span><span>물 <b>' + (b ? b.water : '') + '</b></span>' +
          '<span>독가스 <b>' + (b ? b.gas : '') + '</b></span><span>경비 <b>' + (b ? b.guard : '') + '</b></span></div>' +
          (have ? '<div class="mfsiter">내 채굴권 · ' + G.mine.rights[id].day + '일째에 샀다 · ' + num(G.mine.rights[id].price) + '전</div>' : '') +
        '</div>' +
        '<div class="mfsec">장부</div>' +
        '<div class="mflog" id="mfLog">' + logHtml() + '</div>' +
        '<div class="mfbtns"><div class="grid3"><button class="btn ghost sm" onclick="A(\'mineGearA\',\'pick\')">곡괭이 바꾸기</button>' +
          '<button class="btn ghost sm" onclick="go(\'mines\')">광산 관리</button>' +
          '<button class="btn ghost sm" onclick="go(\'region\')">광산에서 나온다</button></div></div>' +
      '</aside></div>';
  }

  function gainsHtml() {
    var M = MF(), keys = Object.keys(M.gains).filter(function (k) { return M.gains[k] > 0; });
    if (!keys.length) return '<div class="mfempty">아직 캔 것이 없다. 곡괭이를 들어라.</div>';
    return keys.map(function (k) {
      return '<div class="mfg" data-k="' + k + '">' + oreSvg(k) + '<span>' + oreName(k) + '</span><b>' + M.gains[k] + '</b></div>';
    }).join('');
  }
  function barsHtml(pk) {
    var M = MF(), id = siteId();
    var st = window.mineState ? mineState(id) : { reserve: 0 };
    var b = window.mineById ? mineById(id) : { reserve: 1 };
    var maxHp = window.levelBase ? levelBase(G.level || 1).hp : 100;
    return '<div class="mfb"><span>기력</span><i><b class="fat" style="width:' + Math.round(G.fatigue || 0) + '%"></b></i><em>' + Math.round(G.fatigue || 0) + '</em></div>' +
      '<div class="mfb"><span>체력</span><i><b class="hp" style="width:' + Math.round(clamp((G.hp || 0) / maxHp * 100, 0, 100)) + '%"></b></i><em>' + Math.round(G.hp) + '</em></div>' +
      '<div class="mfb"><span>광맥</span><i><b class="res" style="width:' + Math.round(clamp(st.reserve / (b.reserve || 1) * 100, 0, 100)) + '%"></b></i><em>' + Math.round(st.reserve) + '</em></div>' +
      '<div class="mfbnote">' + (pk ? pk.n + ' · 한 번에 ' + pk.power : '') + ' · 곡괭이질 한 번에 기력 4</div>';
  }
  function logHtml() {
    var M = MF();
    if (!M.log.length) return '<div class="mfempty">아직 장부가 비어 있다.</div>';
    return M.log.slice(-8).reverse().map(function (e) {
      return '<div class="mfl"><b>' + e.d + '일째</b><span>' + e.t + '</span></div>';
    }).join('');
  }

  function paintFace(face) {
    var st = el('mfStage'); if (!st) return;
    var A = el('mfBgA'), B = el('mfBgB');
    if (!A) return;
    if (st.dataset.face === face && A.classList.contains('on')) return;
    st.dataset.face = face;
    var src = 'url("' + FACES[face].src + '")';
    if (!A.classList.contains('on')) { A.style.backgroundImage = src; A.classList.add('on'); B.style.backgroundImage = src; return; }
    B.style.backgroundImage = src; B.classList.add('on');
    setTimeout(function () { A.style.backgroundImage = src; B.classList.remove('on'); }, 1100);
  }

  /* 곡괭이를 광부의 손에 맞춘다(크기가 바뀌어도 손 위치를 따라간다) */
  function placePick() {
    var m = document.querySelector('.mfminer'), hero = document.querySelector('.mfhero'), pick = el('mfPick');
    if (!m || !hero || !pick) return;
    var mw = m.offsetWidth; if (!mw) return;
    var pw = mw * 1.12;
    pick.style.width = pw + 'px';
    pick.style.height = pw + 'px';
    var handX = hero.offsetLeft + hero.offsetWidth * .56;
    var handY = hero.offsetTop + hero.offsetHeight * .5;
    pick.style.left = (handX - pw * .31) + 'px';
    pick.style.top = (handY - pw * .92) + 'px';
  }
  window.addEventListener('resize', function () { try { placePick(); } catch (e) { } });

  function refresh() {
    var id = siteId(), M = MF();
    if (window.miningInit) miningInit();
    var st = window.mineState ? mineState(id) : null;
    var depth = window.mineDepth ? mineDepth(id) : 1;
    var lay = window.mineLayerInfo ? mineLayerInfo(id) : { hard: 1, risk: 0 };
    var pick = (window.mine2Init ? mine2Init().pick : 1) || 1;
    var pk = (window.MINE_PICKS || [{ n: '곡괭이', power: 1 }])[pick - 1] || { n: '곡괭이', power: 1 };
    var needHits = Math.ceil(lay.hard * 6 / Math.max(1, pk.power));
    var prog = (window.mine2Init ? (mine2Init().progress || 0) : 0);
    paintFace(faceOf(depth));
    var k = el('mfK'); if (k) k.textContent = '광산 · ' + depth + '층';
    var s = el('mfSub');
    if (s) s.textContent = '잔량 ' + Math.round(st ? st.reserve : 0) + ' · ' + lay.hard + '단 굳기 · 위험 ' + (lay.risk || 0) + '%';
    var rem = document.querySelector('.mfrem b'); if (rem && st) rem.textContent = Math.round(st.reserve);
    var hp = el('mfHp'); if (hp) hp.textContent = '체력 ' + Math.round(G.hp);
    var g = el('mfGains'); if (g) g.innerHTML = gainsHtml();
    var bars = el('mfBars'); if (bars) bars.innerHTML = barsHtml(pk);
    var lg = el('mfLog'); if (lg) lg.innerHTML = logHtml();
    var dep = document.querySelector('.mfdepl i'); if (dep) dep.style.width = Math.min(100, prog / needHits * 100).toFixed(1) + '%';
    var dt = document.querySelector('.mfdep span'); if (dt) dt.textContent = depth + '층 · 이 층을 뚫으려면 ' + Math.max(0, needHits - prog) + '번 더';
    var dn = document.querySelectorAll('.mfdep em b');
    for (var i = 0; i < dn.length; i++) dn[i].classList.toggle('on', i + 1 === depth);
    var veil = el('mfVeil');
    if (veil) {
      var left = st ? clamp(st.reserve / Math.max(1, (window.mineById ? mineById(id).reserve : 1)), 0, 1) : 1;
      veil.style.opacity = (0.10 + left * 0.32).toFixed(2);
    }
    var bt = el('mfHit');
    if (bt) bt.textContent = (G.mine && G.mine.rights && G.mine.rights[id]) ? '곡괭이질' : '채굴권이 필요하다';
  }

  /* ── 캐기 ─────────────────────────────────────── */
  function crackColor(k) { return oreOf(k); }
  var crackN = 0;
  function drawCracks(pt, color) {
    var svg = el('mfRock'); if (!svg) return;
    crackN++;
    var ns = 'http://www.w3.org/2000/svg';
    var g = document.createElementNS(ns, 'g');
    g.setAttribute('class', 'mfcrk');

    /* 1) 부드러운 그늘: 파낸 자리 */
    var shade = document.createElementNS(ns, 'g');
    shade.setAttribute('filter', 'url(#mfsoft)');
    for (var q = 0; q < 3; q++) {
      var e = document.createElementNS(ns, 'ellipse');
      var rx = 2.6 + Math.random() * 1.6, ry = 1.9 + Math.random() * 1.1;
      e.setAttribute('cx', (pt[0] + (Math.random() - .5) * 2.2).toFixed(2));
      e.setAttribute('cy', (pt[1] + (Math.random() - .5) * 1.8).toFixed(2));
      e.setAttribute('rx', rx.toFixed(2)); e.setAttribute('ry', ry.toFixed(2));
      e.setAttribute('fill', q === 0 ? '#080503' : '#0d0805');
      e.setAttribute('opacity', q === 0 ? '.62' : '.45');
      shade.appendChild(e);
    }
    /* 파인 자리 위쪽에 빛이 걸린 테 */
    var lip = document.createElementNS(ns, 'path');
    lip.setAttribute('d', 'M' + (pt[0] - 2.6) + ',' + (pt[1] - 1.5) + ' Q' + pt[0] + ',' + (pt[1] - 2.6) + ' ' + (pt[0] + 2.6) + ',' + (pt[1] - 1.3));
    lip.setAttribute('fill', 'none'); lip.setAttribute('stroke', 'rgba(255,222,178,.22)');
    lip.setAttribute('stroke-width', '.5'); lip.setAttribute('stroke-linecap', 'round');
    lip.setAttribute('filter', 'url(#mfsoft)');
    g.appendChild(shade); g.appendChild(lip);

    /* 2) 잔금 */
    for (var i = 0; i < 3; i++) {
      var a = (Math.random() - .5) * 2.6 + (i - 1) * .7;
      var len = 2.4 + Math.random() * 3.6;
      var x = pt[0], y = pt[1], d = 'M' + x + ',' + y;
      var steps = 2 + Math.floor(Math.random() * 3);
      for (var st = 0; st < steps; st++) {
        x += Math.cos(a) * len / steps * (1 + Math.random() * .5);
        y += Math.sin(a) * len / steps * (1 + Math.random() * .5);
        d += ' L' + x.toFixed(2) + ',' + y.toFixed(2);
      }
      var p1 = document.createElementNS(ns, 'path');
      p1.setAttribute('d', d); p1.setAttribute('fill', 'none');
      p1.setAttribute('stroke', 'rgba(10,6,4,.7)'); p1.setAttribute('stroke-width', '.42');
      p1.setAttribute('stroke-linecap', 'round'); p1.setAttribute('filter', 'url(#mfsoft2)');
      var p2 = document.createElementNS(ns, 'path');
      p2.setAttribute('d', d); p2.setAttribute('fill', 'none');
      p2.setAttribute('stroke', 'rgba(255,236,206,.2)'); p2.setAttribute('stroke-width', '.16');
      p2.setAttribute('stroke-linecap', 'round');
      g.appendChild(p1); g.appendChild(p2);
    }

    /* 3) 드러난 광물의 빛: 작고 밝게 */
    var gl = document.createElementNS(ns, 'g');
    gl.setAttribute('class', 'mfshard');
    for (var j = 0; j < 5; j++) {
      var cx = pt[0] + (Math.random() - .5) * 3.4, cy = pt[1] + (Math.random() - .5) * 2.2;
      var r = .18 + Math.random() * .26;
      var poly = document.createElementNS(ns, 'polygon');
      poly.setAttribute('points', (cx - r) + ',' + cy + ' ' + cx + ',' + (cy - r * 1.4) + ' ' + (cx + r) + ',' + cy + ' ' + cx + ',' + (cy + r * .9));
      poly.setAttribute('fill', color.a);
      poly.setAttribute('opacity', '.55');
      gl.appendChild(poly);
    }
    g.appendChild(gl);
    svg.appendChild(g);
    if (svg.childNodes.length > 11) svg.removeChild(svg.firstChild);
  }

  /* 바위에서 떨어져 나오는 광물 덩이 */
  function popChunk(pt, k) {
    var host = el('mfCrush'); if (!host) return;
    var d = document.createElement('div');
    d.className = 'mfchunk';
    d.style.left = pt[0] + '%'; d.style.top = pt[1] + '%';
    var dx = (18 + Math.random() * 10).toFixed(1) + '%'; d.style.setProperty('--fx', dx);
    d.innerHTML = debrisSvg(k);
    host.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 1500);
    var p = document.createElement('i');
    p.className = 'mfdust';
    p.style.left = pt[0] + '%'; p.style.top = pt[1] + '%';
    host.appendChild(p);
    setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 1100);
  }
  function flashAt(pt, color) {
    var host = el('mfCrush'); if (!host) return;
    var d = document.createElement('i');
    d.className = 'mfflash';
    d.style.left = pt[0] + '%'; d.style.top = pt[1] + '%';
    d.style.background = 'radial-gradient(circle,' + color.b + 'cc,' + color.a + '55 38%,transparent 68%)';
    host.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 620);
  }
  function sparkBurst(pt, color) {
    var host = el('mfCrush'); if (!host) return;
    for (var i = 0; i < 12; i++) {
      var d = document.createElement('i');
      var a = Math.random() * Math.PI * 2, r = 6 + Math.random() * 26;
      d.className = 'mfspark';
      d.style.left = pt[0] + '%'; d.style.top = pt[1] + '%';
      d.style.setProperty('--dx', (Math.cos(a) * r).toFixed(1) + 'px');
      d.style.setProperty('--dy', (Math.sin(a) * r * .7 + 10).toFixed(1) + 'px');
      d.style.setProperty('--s', (2 + Math.random() * 4).toFixed(1) + 'px');
      d.style.background = Math.random() > .5 ? color.b : color.a;
      d.style.animationDelay = (Math.random() * .06).toFixed(2) + 's';
      host.appendChild(d);
      (function (n) { setTimeout(function () { if (n.parentNode) n.parentNode.removeChild(n); }, 900); })(d);
    }
  }

  function floatGain(txt, color) {
    var host = el('mfGain'); if (!host) return;
    var d = document.createElement('div');
    d.className = 'mffloat';
    d.innerHTML = txt;
    d.style.color = color || '#f3dfb4';
    host.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 1500);
  }

  var busy = 0;
  function strikeOnce(cb) {
    var id = siteId(), M = MF();
    if (window.miningInit) miningInit();
    if (!(G.mine && G.mine.rights && G.mine.rights[id])) { toast('채굴권이 있어야 캔다'); if (cb) cb(); return; }
    var st = window.mineState ? mineState(id) : null;
    if (st && st.reserve <= 0) { toast('광맥이 다했다'); if (cb) cb(); return; }
    var r = null;
    UI.mfQuiet = 1;
    try { r = window.mineStrike ? mineStrike(id) : null; } catch (e) { r = null; }
    UI.mfQuiet = 0;
    if (!r || !r.ok) { toast((r && r.msg) || '캐지 못했다'); if (cb) cb(); return; }
    M.hits = (M.hits || 0) + 1;
    var keys = Object.keys(r.got || {});
    var col = keys.length ? oreOf(keys[0]) : { a: '#9a9a92', b: '#cfcfc8' };
    var depth = window.mineDepth ? mineDepth(id) : 1;
    var face = FACES[faceOf(depth)];
    var pts = face.pts, pt = pts[M.hits % pts.length];

    /* 동작 */
    var stage = el('mfStage');
    if (stage) {
      stage.classList.remove('hit'); void stage.offsetWidth; stage.classList.add('hit');
      setTimeout(function () { stage.classList.remove('hit'); }, 460);
    }
    drawCracks(pt, col);
    setTimeout(function () { sparkBurst(pt, col); }, 90);
    flashAt(pt, col);
    if (keys.length) popChunk(pt, keys[0]);

    /* 얻은 것 */
    var gained = [];
    keys.forEach(function (k) {
      var n = r.got[k] || 0; if (!n) return;
      M.gains[k] = (M.gains[k] || 0) + n;
      gained.push(oreName(k) + ' ' + n);
    });
    if (gained.length) {
      M.log.push({ d: G.day, t: '<b>' + gained.join(' · ') + '</b> 캐냈다.' });
      if (M.log.length > 60) M.log.shift();
      setTimeout(function () {
        floatGain(oreSvg(keys[0]) + '<span>+' + gained.join(' + ') + '</span>', '#ffe3ae');
        var tray = el('mfGains');
        if (tray) {
          tray.innerHTML = gainsHtml();
          var first = tray.querySelector('.mfg');
          if (first) { first.classList.add('pop'); setTimeout(function () { first.classList.remove('pop'); }, 700); }
        }
      }, 210);
    } else {
      M.log.push({ d: G.day, t: '바위만 조금 떨어졌다.' });
    }
    if (r.accident) {
      M.log.push({ d: G.day, t: '<b>' + r.accident + '</b> 사고 · 몸을 다쳤다.' });
      setTimeout(function () { floatGain(r.accident + ' 사고', '#e88f7a'); }, 320);
    }
    setTimeout(function () { refresh(); if (cb) cb(); }, 240);
  }

  ACT.mfStrike = function () {
    if (busy) return;
    busy = 1;
    strikeOnce(function () { setTimeout(function () { busy = 0; }, 260); });
  };
  ACT.mfStrike3 = function () {
    if (busy) return;
    busy = 1;
    var n = 0;
    function go2() {
      if (n >= 3) { busy = 0; return; }
      n++;
      strikeOnce(function () { setTimeout(go2, 220); });
    }
    go2();
  };
  ACT.mfEnter = function (id) {
    var M = MF();
    M.site = id || siteId();
    M.gains = {}; M.log = []; M.hits = 0; M.day = G.day;
    if (window.miningInit) miningInit();
    go('mine');
  };

  /* ── 화면 붙이기 ─────────────────────────────── */
  /* 캐는 동안에는 알림을 띄우지 않는다(장면 안에서 보여 준다) */
  var __toast2 = (typeof toast === 'function') ? toast : null;
  if (__toast2) toast = function (m) { if (UI.mfQuiet) return; return __toast2(m); };

  var oldMine = VIEWS.mine;      /* 칸으로 파는 옛 화면은 '갱 안을 걸어 다니며 판다'로 남긴다 */
  VIEWS.blockmine = oldMine;
  VIEWS.mine = function (sc) {
    /* 옛 칸 파기 화면으로 들어가려는 경우에는 그 화면을 그린다 */
    if (UI.bwWanted) { UI.bwWanted = 0; if (VIEWS.blockmine) return VIEWS.blockmine(sc); }
    if (window.miningInit) miningInit();
    MF();
    sc.innerHTML = tpl();
    paintFace(faceOf(window.mineDepth ? mineDepth(siteId()) : 1));
    refresh();
    placePick();
    setTimeout(placePick, 120);
  };

  /* 이 화면은 지도와 같이 화면을 넓게 쓴다 */
  var __render0 = render;
  render = function () {
    var on = UI.view === 'mine';
    document.documentElement.classList.toggle('scenemode', on);
    __render0();
  };

  /* '블록으로 광산에 들어간다'는 옛 화면으로 (화면 이름은 mine 그대로) */
  var __bwEnter = ACT.bwEnterMine;
  if (__bwEnter) ACT.bwEnterMine = function (id) { UI.bwWanted = 1; return __bwEnter.apply(this, arguments); };

  var oldMinesV = VIEWS.mines;
  VIEWS.mines = function (sc) {
    if (oldMinesV) oldMinesV(sc);
    var id = siteId();
    var top = document.createElement('div');
    top.className = 'pad';
    top.style.paddingBottom = '0';
    top.innerHTML = '<button class="btn gold wide" onclick="A(\'mfEnter\',\'' + id + '\')">갱에 들어가 광맥을 캔다</button>';
    sc.insertBefore(top, sc.firstChild);
    /* 옛 칸 파기 단추 이름을 분명히 */
    var olds = sc.querySelectorAll('button');
    for (var i = 0; i < olds.length; i++) {
      if ((olds[i].textContent || '').indexOf('블록으로') >= 0) olds[i].textContent = '옛 방식(칸으로 파기)으로 들어간다';
    }
  };
})();
