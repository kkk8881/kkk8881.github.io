/* ── 워테일즈식 전투: 전 배치·개인 턴·수리 ───────────────── */
(function () {
  'use strict';
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  var old = VIEWS.battle;
  VIEWS.battle = function (sc) {
    old(sc);
    try { decorate(sc); } catch (e) { }
  };
  function decorate(sc) {
    var B = UI.battle; if (!B) return;
    var box = sc.querySelector('.battle'); if (!box) return;
    // 전투 전 배치
    if (!B.deployed && !B.done) {
      var dep = document.createElement('div');
      dep.className = 'btlhud deploy';
      dep.innerHTML = '<div class="row between"><b style="font-size:13.5px;color:#f0dcae">전투 전 배치</b><span class="small">한 번 움직이면 자리를 바꿀 수 없다</span></div>' +
        '<div class="deployrow">' +
        '<button class="dep' + (B.slot === '앞' ? ' on' : '') + '" onclick="A(\'btlDeploy\',\'앞\')">앞줄<b>공격 +15%</b><i>맞기 쉽다</i></button>' +
        '<button class="dep' + (B.slot === '가운데' || !B.slot ? ' on' : '') + '" onclick="A(\'btlDeploy\',\'가운데\')">가운데<b>균형</b><i>무난하다</i></button>' +
        '<button class="dep' + (B.slot === '뒤' ? ' on' : '') + '" onclick="A(\'btlDeploy\',\'뒤\')">뒷줄<b>방어 +3</b><i>덜 맞는다</i></button>' +
        '</div>' +
        '<div class="small mt6">하늘색 칸이 설 자리다. 자리를 고른 뒤 첫 행동을 하면 배치가 끝난다.</div>' +
        '<button class="btn gold wide mt6" onclick="A(\'btlStart\')">이 자리로 전투를 시작한다</button>';
      var field = box.querySelector('.btlfield');
      if (field) {
        if (!B.deployed) box.classList.add('deploying');
        var inr = field.querySelector('.btlfieldin') || field;
        inr.appendChild(dep);
      } else {
        box.insertBefore(dep, box.firstChild);
      }
    }
    if (B.deployed) box.classList.remove('deploying');
    // 동료 개인 턴: 내가 고용한 동료만 손으로 움직인다. 지원 아군은 저희끼리 싸운다.
    if (B.allies && B.allies.length && !B.done) {
      var own = [], guests = [];
      B.allies.forEach(function (a, i) { (a.kind === 'guest' ? guests : own).push({ a: a, i: i }); });
      var row = document.createElement('div');
      row.className = 'btlhud';
      var h2 = '';
      if (own.length) {
        h2 += '<div class="row between"><b style="font-size:12.5px;color:#f0dcae">동료 차례</b><span class="small">한 명씩 골라 움직인다</span></div>' +
          '<div class="grid3 mt6">' + own.map(function (o) {
            var a = o.a;
            return '<button class="btn sm' + (a.hp <= 0 ? ' ghost' : '') + '" onclick="A(\'allyAct\',' + o.i + ')">' + esc(a.name) + '<br><span class="small">' + Math.max(0, Math.round(a.hp)) + '/' + Math.round(a.hpMax) + '</span></button>';
          }).join('') + '</div>';
      }
      if (guests.length) {
        h2 += '<div class="small mt6">지원 아군 · ' + guests.map(function (o) { return esc(o.a.name); }).join(' · ') + ' · 스스로 싸운다</div>';
      }
      row.innerHTML = h2;
      if (h2) box.insertBefore(row, box.firstChild);
    }
    // 결과: 모두 수리
    if (B.done && B.won) {
      var act = sc.querySelector('.bactions');
      if (act && !act.querySelector('.repair')) {
        var b2 = document.createElement('button');
        b2.className = 'btn repair'; b2.textContent = '모두 수리 (금화 15)';
        b2.onclick = function () { ACT.repairAll(); };
        act.insertBefore(b2, act.firstChild);
      }
    }
  }
  ACT.btlDeploy = function (slot) {
    var B = UI.battle; if (!B) return;
    B.slot = slot;
    if (slot === '앞') { G.buff = { atk: Math.max(2, Math.round((window.eff ? eff().atk : 4) * .15)), def: 0, agi: 0 }; }
    else if (slot === '뒤') { G.buff = { atk: 0, def: 3, agi: 0 }; }
    else { G.buff = null; }
    toast(slot + '줄에 섰다'); render();
  };
  ACT.btlStart = function () {
    var B = UI.battle; if (!B) return;
    B.deployed = 1; toast('전투를 시작한다'); render();
  };
  ACT.allyAct = function (i) {
    var B = UI.battle; if (!B || B.done) return;
    var a = B.allies[i]; if (!a || a.hp <= 0) { toast('그 동료는 쓰러졌다'); return; }
    if (a.acted) { toast('이번 수에 이미 움직였다'); return; }
    a.acted = 1;
    var d = Math.max(2, Math.round((a.atk || 6) * (0.9 + Math.random() * .2)));
    if (window.hurtFoe) hurtFoe(d);
    if (window.pushLog) pushLog(a.name + '이(가) 공격했다 · ' + d + ' 피해', 'me');
    if (B.foe.hp <= 0) { if (window.winBattle) winBattle(); render(); return; }
    if (window.turnEnd) turnEnd();
    render();
  };
  ACT.repairAll = function () {
    var B = UI.battle; if (!B) return;
    if (G.gold < 15) { toast('금화가 모자란다'); return; }
    gold(-15); B.armor = B.armorMax;
    toast('방어구를 모두 수리했다'); render();
  };
  // 라운드가 바뀌면 동료 행동 초기화
  var oldEnd = window.endRound;
  if (oldEnd) window.endRound = function () { try { (UI.battle && UI.battle.allies || []).forEach(function (a) { a.acted = 0; }); } catch (e) { } return oldEnd.apply(null, arguments); };
})();
