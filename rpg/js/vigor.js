/* ── 기력(體力): 오래 걷고 오래 일하면 빠지고, 쉬어야 돌아온다 ─────
   들판·길·마을 어디서나 기력이 보이고, 바닥에 가까우면 걸음이 느려지고
   손이 잘 안 붙는다. 여관 침대·야영·음식으로 회복한다. */
(function () {
  'use strict';
  function cl(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function fat() { return G ? cl(G.fatigue || 0, 0, 100) : 0; }
  function en() { return 100 - fat(); }

  window.vigorOf = function () { return { energy: en(), fatigue: fat(), mul: vigorMul(), tired: fat() >= 75, spent: fat() >= 95 }; };
  window.vigorMul = function () {
    var f = fat();
    if (f < 45) return 1;
    if (f < 70) return 1 - (f - 45) / 25 * .10;
    if (f < 90) return .90 - (f - 70) / 20 * .12;
    return .78 - (f - 90) / 10 * .16;
  };
  window.vigorAdd = function (n) { if (G) { G.fatigue = cl(fat() + n, 0, 100); } return fat(); };
  window.vigorHeal = function (n) { if (G) { G.fatigue = cl(fat() - n, 0, 100); toast('기력이 돌아왔다 · 기력 ' + Math.round(en())); } return fat(); };
  window.vigorSpent = function () { return fat() >= 95; };
  window.vigorBar = function () {
    var v = en();
    var cls = v < 20 ? 'hot' : v < 40 ? 'warn' : '';
    return '<div class="isob vgbar"><span>기력</span><i><b class="vg ' + cls + '" style="width:' + Math.round(v) + '%"></b></i><em>' + Math.round(v) + '</em></div>';
  };

  /* 머리판에 기력 막대 */
  if (window.hudHtml) {
    var oldHud = hudHtml;
    hudHtml = function () {
      var h = oldHud();
      var v = Math.round(en());
      var tag = '<span class="tag ' + (v < 25 ? 'hot' : '') + '">기력 ' + v + '</span>';
      h = h.replace('<span class="tag ' + (G.hunger < 25 ? 'hot' : '') + '\">배부름', tag + '<span class="tag ' + (G.hunger < 25 ? 'hot' : '') + '\">배부름');
      if (v < 20) h += '<div class="hudtags" style="margin-top:4px"><span class="tag hot" style="flex:1">몹시 지쳤다 · 쉬어야 한다 (기력 ' + v + ')</span></div>';
      return h;
    };
  }

  /* 기력이 바닥이면 채집·채광·낚시가 안 된다 */
  if (window.ACT && ACT.gather) {
    var oldGather = ACT.gather;
    ACT.gather = function (type) {
      if (vigorSpent()) { toast('너무 지쳐 손에 힘이 없다 · 쉬어야 한다'); return; }
      vigorAdd(type === 'ore' ? 7 : 5);
      return oldGather.apply(this, arguments);
    };
  }
  ['fish', 'fishOnce', 'mineHit'].forEach(function (n) {
    if (window.ACT && ACT[n]) {
      var old = ACT[n];
      ACT[n] = function () {
        if (vigorSpent()) { toast('너무 지쳐 손에 힘이 없다 · 쉬어야 한다'); return; }
        vigorAdd(n === 'fish' ? 4 : 5);
        return old.apply(this, arguments);
      };
    }
  });

  /* 들판에서 진지 야영 */
  ACT.setCamp = function () {
    if (UI.view !== 'hunt' && UI.view !== 'region') { toast('들판에서만 칠 수 있다'); return; }
    var cost = 0;
    modal('<h3>진지 야영</h3><p class="lead">길가에 불을 피우고 잠깐 눕는다. 스산하지만 몸은 쉰다.</p>' +
      '<p class="small">세 시간쯤 지나고 기력이 크게 돌아온다. 밤에는 위험하다.</p>' +
      '<div class="grid2 mt10"><button class="btn gold" onclick="closeModal();ACT.setCampDo()">불을 피운다</button>' +
      '<button class="btn ghost" onclick="closeModal()">그만둔다</button></div>');
  };
  ACT.setCampDo = function () {
    var night = window.isNight && isNight();
    advance(3);
    G.fatigue = cl(fat() - (night ? 26 : 34), 0, 100);
    G.hp = Math.min(window.hpMax ? hpMax() : G.hp, G.hp + Math.round((window.hpMax ? hpMax() : G.hp) * .18));
    toast('야영을 마쳤다 · 기력 ' + Math.round(en()));
    if (night && Math.random() < .45) {
      var pool = ['wolf', 'bandit', 'raider'].filter(function (id) { return window.MON && MON[id]; });
      if (pool.length && window.startBattle) {
        toast('불빛에 짐승이 몰려왔다');
        startBattle(pool[Math.floor(Math.random() * pool.length)], { back: 'hunt' });
        return;
      }
    }
    if (window.autoSave) autoSave();
    render();
  };

  /* 음식·차로 기력 회복 */
  if (window.ACT && ACT.eat) {
    var oldEat = ACT.eat;
    ACT.eat = function (id) {
      var r = oldEat.apply(this, arguments);
      try {
        if (window.ITEMS && ITEMS[id] && (ITEMS[id].heal || /차|수프|국|스튜/.test(ITEMS[id].name || ''))) vigorAdd(-6);
      } catch (e) { }
      return r;
    };
  }
})();
