/* ── 들판·길 위의 야영: 천막과 모닥불을 펴는 입체 화면 ─────────
   언제든 '야영하기'를 누르면 밤 들판에 천막을 세우고 불을 피운다.
   불빛이 땅을 붉게 물들이고, 불티가 하늘로 오르고, 천막이 바람에
   흔들린다. 여기서 요리하고, 자고, 장비를 손질하고, 불침번을 세운다. */
(function () {
  'use strict';
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  var IMG = {};
  function img(src) {
    if (IMG[src]) return IMG[src];
    var im = new Image(); im.src = src; IMG[src] = im; return im;
  }

  function C() {
    if (!G.camp2) G.camp2 = { nights: 0, watch: '', meals: 0, repaired: 0, log: [] };
    if (!G.camp2.log) G.camp2.log = [];
    return G.camp2;
  }
  window.campFacts = function () { var c = C(); return { nights: c.nights, watch: c.watch, meals: c.meals, repaired: c.repaired, left: window.fishLeft ? fishLeft() : 0 }; };

  VIEWS.tent = function (sc) {
    if (UI.view !== 'tent') UI.view = 'tent';
    var c = C();
    var night = (window.isNight ? isNight() : (G.hour >= 20 || G.hour < 6));
    var hourTxt = (function () { var h = G.hour; return h >= 5 && h < 10 ? '새벽' : h < 17 ? '낮' : h < 20 ? '저녁' : '밤'; })();
    sc.innerHTML = '<div class="pad" style="padding-bottom:2px"><div class="actline">야영</div>' +
      '<h2 style="font-size:20px;color:var(--gold3);margin-top:2px">불을 피웠다</h2>' +
      '<div class="small">' + escG(REG[G.place] && REG[G.place].name) + ' · ' + G.day + '일째 ' + hourTxt + ' · ' + escG(G.weather) + '</div></div>' +
      '<div class="tentwrap"><canvas id="campCv" aria-label="야영하는 들판"></canvas>' +
      '<div class="tentnote" id="campNote">불티가 하늘로 오른다</div></div>' +
      '<div class="pad">' +
      '<div class="sechead"><span>불가에 앉아</span></div>' +
      '<div class="grid2">' +
      '<button class="btn gold" onclick="A(\'campCook\')">요리한다</button>' +
      '<button class="btn" onclick="A(\'campRest\')">자고 일어난다</button>' +
      '<button class="btn" onclick="A(\'campRepair\')">장비를 손질한다</button>' +
      '<button class="btn" onclick="A(\'campWatch\')">불침번을 세운다</button>' +
      '</div>' +
      '<div class="card mt10"><div class="small">' +
      '불침번 · ' + (c.watch || '아직 세우지 않았다') + ' · 밤 습격을 막아 준다<br>' +
      '요리한 끼 · ' + c.meals + '번 · 손질한 장비 · ' + c.repaired + '번 · 지난 야영 · ' + c.nights + '번' +
      '</div></div>' +
      ((c.log || []).slice(-3).map(function (x) { return '<div class="small">· ' + es(x) + '</div>'; }).join('')) +
      '<button class="btn ghost wide mt12" onclick="A(\'campClose\')">야영을 걷고 길을 나선다</button>' +
      '</div>';
    startCamp(night);
  };

  function escG(s) { return String(s == null ? '' : s); }

  var RAF = 0, RES = [];
  function stop() { if (RAF) { cancelAnimationFrame(RAF); RAF = 0; } }
  window.campStop = stop;

  function startCamp(night) {
    stop();
    var cv = document.getElementById('campCv');
    if (!cv) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var W = cv.clientWidth || 360, H = Math.max(220, Math.round(W * 0.62));
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var g = cv.getContext('2d');
    var T0 = performance.now();
    var embers = [], sparks = [];
    var tentIm = img('img/town/monster_tent.webp');
    var fireIm = img('img/town/orc_bonfire.webp');
    var potIm = img('img/town/cauldron.webp');
    var treeIm = img('img/iso/tree-pine.png');
    var rockIm = img('img/iso/rock.png');
    var heroIm = img(window.heroFigUrl ? heroFigUrl() : 'img/btl/hero.png');
    var groundIm = img('img/iso/ground-dirt-d.jpg');

    function draw(t) {
      var dt = Math.min(0.05, (t - T0) / 1000); T0 = t;
      var s = W / 360;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      /* 하늘 */
      var sky = g.createLinearGradient(0, 0, 0, H);
      if (night) { sky.addColorStop(0, '#0a0d18'); sky.addColorStop(.55, '#141a26'); sky.addColorStop(1, '#241e18'); }
      else { sky.addColorStop(0, '#3a3a52'); sky.addColorStop(.6, '#6a5a52'); sky.addColorStop(1, '#8a7458'); }
      g.fillStyle = sky; g.fillRect(0, 0, W, H);
      /* 별 */
      if (night) {
        for (var i = 0; i < 46; i++) {
          var x = (i * 97 % 360) * s, y = ((i * 61) % 120) * s * .8;
          var a = .25 + .4 * Math.abs(Math.sin(t / 1400 + i));
          g.fillStyle = 'rgba(230,238,255,' + a + ')';
          g.fillRect(x, y, 1.2 * s, 1.2 * s);
        }
        var mg = g.createRadialGradient(W * .78, H * .16, 2, W * .78, H * .16, 44 * s);
        mg.addColorStop(0, 'rgba(238,240,230,.95)'); mg.addColorStop(.35, 'rgba(220,226,214,.35)'); mg.addColorStop(1, 'rgba(220,226,214,0)');
        g.fillStyle = mg; g.beginPath(); g.arc(W * .78, H * .16, 44 * s, 0, 6.2832); g.fill();
      }
      /* 먼 언덕 */
      g.fillStyle = night ? '#151a20' : '#4a4438';
      g.beginPath(); g.moveTo(0, H * .62);
      for (var hx = 0; hx <= W; hx += 24) g.lineTo(hx, H * .62 - Math.sin(hx / 90) * 10 * s);
      g.lineTo(W, H); g.lineTo(0, H); g.fill();
      /* 땅 */
      var gy = H * .70;
      if (groundIm.complete && groundIm.naturalWidth) {
        g.save(); g.beginPath(); g.ellipse(W * .5, gy + H * .14, W * .78, H * .40, 0, 0, 6.2832); g.clip();
        g.globalAlpha = .5; g.drawImage(groundIm, 0, gy - 14, W, H - gy + 28); g.restore();
      }
      var gg = g.createLinearGradient(0, gy - 8, 0, H);
      gg.addColorStop(0, 'rgba(58,46,32,0)'); gg.addColorStop(.35, 'rgba(52,40,28,.55)'); gg.addColorStop(1, 'rgba(24,18,12,.85)');
      g.fillStyle = gg; g.fillRect(0, gy - 8, W, H - gy + 8);
      /* 불가 둘레에 깔린 가죽자리 */
      g.fillStyle = 'rgba(70,52,34,.5)';
      g.beginPath(); g.ellipse(W * .40, gy + H * .30, W * .30, H * .10, 0, 0, 6.2832); g.fill();
      /* 먼 나무 */
      if (treeIm.complete && treeIm.naturalWidth) {
        [[.12, .70, .34], [.86, .68, .30], [.72, .66, .22]].forEach(function (p) {
          var th = H * p[2];
          g.globalAlpha = .8;
          g.drawImage(treeIm, W * p[0] - th * .18, H * p[1] - th, th * .36, th);
          g.globalAlpha = 1;
        });
      }
      /* 바위 */
      if (rockIm.complete && rockIm.naturalWidth) { g.globalAlpha = .85; g.drawImage(rockIm, W * .30, gy + H * .02, W * .13, H * .09); g.globalAlpha = 1; }

      /* 천막 */
      var tw = W * .30, th2 = tw * 0.8;
      if (tentIm.complete && tentIm.naturalWidth) {
        var sway = Math.sin(t / 900) * 1.2 * s;
        g.drawImage(tentIm, W * .60 + sway, gy - th2 * .2, tw, th2);
      } else {
        g.fillStyle = '#6a5a44'; g.beginPath(); g.moveTo(W * .6, gy); g.lineTo(W * .75, gy - th2 * .6); g.lineTo(W * .9, gy); g.fill();
      }

      /* 모닥불 */
      var fx = W * .40, fy = gy + H * .13;
      var flick = 1 + Math.sin(t / 90) * .06 + Math.sin(t / 43) * .03;
      var glow = g.createRadialGradient(fx, fy - 12 * s, 2, fx, fy - 6 * s, 120 * s * flick);
      glow.addColorStop(0, 'rgba(255,178,86,.55)'); glow.addColorStop(.45, 'rgba(220,110,40,.20)'); glow.addColorStop(1, 'rgba(180,80,30,0)');
      g.fillStyle = glow; g.beginPath(); g.ellipse(fx, fy - 8 * s, 120 * s, 62 * s, 0, 0, 6.2832); g.fill();
      if (fireIm.complete && fireIm.naturalWidth) {
        g.drawImage(fireIm, fx - 26 * s, fy - 40 * s, 52 * s, 48 * s);
      }
      /* 불꽃: 프로메테우스? 아니, 그 자리에서 그리는 혀 */
      for (var f2 = 0; f2 < 7; f2++) {
        var ph = t / (180 + f2 * 37) + f2;
        var fh = (18 + Math.sin(ph) * 7 + f2 * 1.4) * s;
        var fw = (7 - f2 * .5) * s;
        var col = f2 < 3 ? 'rgba(255,214,132,.85)' : f2 < 5 ? 'rgba(255,142,58,.7)' : 'rgba(200,70,30,.5)';
        g.fillStyle = col;
        g.beginPath();
        g.moveTo(fx + (f2 - 3) * 3.2 * s, fy - 4 * s);
        g.quadraticCurveTo(fx + (f2 - 3) * 3.2 * s - fw, fy - fh * .6, fx + (f2 - 3) * 3.2 * s + Math.sin(ph) * 2 * s, fy - fh);
        g.quadraticCurveTo(fx + (f2 - 3) * 3.2 * s + fw, fy - fh * .5, fx + (f2 - 3) * 3.2 * s, fy - 4 * s);
        g.fill();
      }
      /* 불티 */
      if (Math.random() < 0.5) embers.push({ x: fx + (Math.random() - .5) * 16 * s, y: fy - 10 * s, vx: (Math.random() - .5) * 10 * s, vy: -(22 + Math.random() * 26) * s, life: 1, r: (0.7 + Math.random() * 1.4) * s });
      for (var e2 = embers.length - 1; e2 >= 0; e2--) {
        var p = embers[e2];
        p.x += p.vx * .016; p.y += p.vy * .016; p.vy += 6 * .016; p.life -= .016 * .55;
        if (p.life <= 0) { embers.splice(e2, 1); continue; }
        g.fillStyle = 'rgba(255,' + Math.round(150 + 80 * p.life) + ',90,' + (p.life * .9) + ')';
        g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.2832); g.fill();
      }
      /* 통나무 의자 두 개 */
      [[-1.15, .55], [1.05, .30]].forEach(function (q) {
        var lx = fx + q[0] * 52 * s, ly = fy + 6 * s + q[1] * 10 * s;
        g.fillStyle = '#4a3722';
        g.beginPath(); g.ellipse(lx, ly, 17 * s, 6 * s, q[0] * .08, 0, 6.2832); g.fill();
        g.fillStyle = '#6a4f30';
        g.beginPath(); g.ellipse(lx - 2 * s, ly - 2 * s, 14 * s, 4.5 * s, q[0] * .08, 0, 6.2832); g.fill();
      });
      /* 장작 더미 */
      g.strokeStyle = '#4a3624'; g.lineWidth = 3 * s; g.lineCap = 'round';
      for (var wd = 0; wd < 4; wd++) {
        g.beginPath(); g.moveTo(fx + 34 * s + wd * 3 * s, fy + 18 * s - wd * 2.4 * s);
        g.lineTo(fx + 54 * s + wd * 2 * s, fy + 12 * s - wd * 2.4 * s); g.stroke();
      }
      /* 천막 앞 침구 */
      g.fillStyle = 'rgba(84,66,46,.92)';
      g.beginPath(); g.ellipse(W * .615, gy + 34 * s, 17 * s, 5 * s, -.04, 0, 6.2832); g.fill();
      g.fillStyle = 'rgba(118,96,68,.86)';
      g.beginPath(); g.ellipse(W * .615, gy + 31.5 * s, 14 * s, 3.8 * s, -.04, 0, 6.2832); g.fill();
      /* 냄비 */
      if (potIm.complete && potIm.naturalWidth) g.drawImage(potIm, fx + 26 * s, fy - 12 * s, 22 * s, 20 * s);
      /* 앉은 사람 */
      if (heroIm.complete && heroIm.naturalWidth) {
        var hh = 86 * s, hw = hh * (heroIm.naturalWidth / heroIm.naturalHeight);
        var hx = W * .245, hy = gy + H * .085;
        g.fillStyle = 'rgba(0,0,0,.32)';
        g.beginPath(); g.ellipse(hx, hy, 17 * s, 5.4 * s, 0, 0, 6.2832); g.fill();
        g.save();
        g.filter = 'drop-shadow(0 0 7px rgba(0,0,0,.75))';
        g.drawImage(heroIm, hx - hw / 2, hy - hh, hw, hh);
        g.restore();
      }
      /* 연기 */
      g.save();
      g.globalCompositeOperation = 'screen';
      for (var sm = 0; sm < 3; sm++) {
        var prog = ((t / 26 + sm * 20) % 60) / 60;
        var sy = fy - 40 * s - prog * 46 * s;
        var sa = .09 * (1 - prog);
        g.fillStyle = 'rgba(150,142,132,' + sa + ')';
        g.beginPath(); g.ellipse(fx + Math.sin(t / 700 + sm) * 6 * s, sy, (6 + prog * 5) * s, (3 + prog * 2.4) * s, 0, 0, 6.2832); g.fill();
      }
      g.restore();
      RAF = requestAnimationFrame(draw);
    }
    RAF = requestAnimationFrame(draw);
    var note = document.getElementById('campNote');
    if (note) note.textContent = night ? '밤이다 · 불침번을 세우면 습격을 막는다' : '불을 작게 피웠다 · 밤이 오면 크게 탄다';
  }

  /* ══ 불가의 일들 ═════════════════════════ */
  ACT.campCook = function () {
    var c = C();
    var have = function (id) { return (G.bag[id] || 0) > 0; };
    var dish = null;
    if (have('meat')) { takeItem('meat', 1); dish = { n: '불에 구운 고기', heal: 26, food: 26, id: 'campmeat' }; }
    else if (have('fish')) { takeItem('fish', 1); dish = { n: '소금구이', heal: 18, food: 22, id: 'campfish' }; }
    else if (have('bread')) { takeItem('bread', 1); dish = { n: '구운 빵', heal: 12, food: 18, id: 'campbread' }; }
    else if (have('herb')) { takeItem('herb', 1); dish = { n: '약초차', heal: 8, food: 8, id: 'campherb' }; }
    if (!dish) { toast('불에 올릴 것이 없다 · 고기나 생선, 빵을 구해 오라'); return; }
    if (!ITEMS[dish.id]) ITEMS[dish.id] = { id: dish.id, name: dish.n, kind: '요리', food: dish.food, heal: dish.heal, price: 18, sell: 8, desc: '모닥불에 구운 것. 몸이 데워진다.' };
    addItem(dish.id, 1);
    healHp(Math.round(dish.heal * .6));
    G.hunger = cl((G.hunger || 0) + dish.food, 0, 100);
    G.fatigue = cl((G.fatigue || 0) - 4, 0, 100);
    c.meals++; c.log.push(G.day + '일째 밤 · ' + dish.n + '을(를) 구웠다');
    advance(1);
    try { if (window.skillUp) skillUp('cook', 1); } catch (e) { }
    try { sfx('cook'); } catch (e) { }
    toast(dish.n + '을(를) 만들었다 · 배부름과 기력이 올랐다');
    render();
  };
  ACT.campRest = function () {
    var c = C();
    var night = (window.isNight ? isNight() : true);
    var hours = night ? (24 - G.hour + 6) % 24 || 6 : 4;
    advance(hours);
    G.hp = hpMax();
    G.mp = mpMax();
    G.fatigue = cl((G.fatigue || 0) - (night ? 46 : 26), 0, 100);
    G.hunger = cl((G.hunger || 0) - 8, 0, 100);
    c.nights++;
    c.log.push(G.day + '일째 · 잠들었다 깼다 (기력 ' + Math.round(100 - (G.fatigue || 0)) + ')');
    try { sfx('fire'); } catch (e) { }
    toast('잠에서 깼다 · 날이 바뀌었다');
    if (window.autoSave) autoSave();
    render();
  };
  ACT.campRepair = function () {
    var c = C();
    var cost = 4;
    if (G.gold < cost && !(G.bag.leather || G.bag.iron)) { toast('손질할 값이 없다 · 금화 ' + cost + '이나 가죽이 필요하다'); return; }
    if (G.gold >= cost) gold(-cost); else { takeItem('leather', 1); }
    advance(1);
    G.buff = { atk: 2, def: 3, agi: 0 };
    G.buffDay = G.day;
    c.repaired++;
    c.log.push(G.day + '일째 · 장비를 손질했다 (공격 +2 · 방어 +3)');
    try { if (window.skillUp) skillUp('craft', 1); } catch (e) { }
    try { sfx('pick'); } catch (e) { }
    toast('칼날을 세우고 가죽끈을 조였다 · 내일 하루 공격 +2 · 방어 +3');
    render();
  };
  ACT.campWatch = function () {
    var c = C();
    var people = [];
    (G.party || []).forEach(function (id) { var m = window.COMPS && COMPS[id]; if (m) people.push(m.name); });
    var name = people.length ? people[0] : G.name;
    c.watch = name + ' (나)';
    advance(2);
    G.fatigue = cl((G.fatigue || 0) - 6, 0, 100);
    var night = window.isNight ? isNight() : true;
    if (night && Math.random() < 0.5) {
      toast('불침번이 짐승의 기척을 먼저 알아챘다 · 습격을 막았다');
      G.fatigue = cl((G.fatigue || 0) + 8, 0, 100);
      c.log.push(G.day + '일째 밤 · 불침번이 습격을 막았다');
    } else {
      toast('불침번을 세웠다 · 밤이 조용히 지난다');
      c.log.push(G.day + '일째 밤 · 불침번을 세웠다');
    }
    try { sfx('ui'); } catch (e) { }
    render();
  };
})();
