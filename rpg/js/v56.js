/* ── v56: 들판 흙길 자연화 · 연꽃 붓그림 · 밤 채집물 반사광 · 지도 자리표 정리 ──
   ① 흙길(오솔길·큰길): isofield·fieldlink 가 다시 그린다(점선이 찍던 둥근
      도장과 물결 가장자리를 걷고, 한 폭의 띠 + 흙·잔돌·풀결).
   ② 연꽃: tools/gen_art56.py 가 붓그림 한 장으로 다시 그렸다.
   ③ 밤에 바닥에 묻히던 어두운 채집물: 그림을 밝히고(gen_art56), 빛을 누른
      뒤에 달빛 반사광을 한 겹 더한다(isofield.drawNightSheen).
   ④ 지도 자리표: 그 땅의 채집물이 서는 판에서는 옛 약초밭·광맥·열매 자리표를
      그 땅의 채집물 이름을 단 자리표로 바꾼다(dungeonmap). 벌목터·어장처럼
      채집물로 대신할 수 없는 자리만 따로 남긴다. */
(function () {
  'use strict';
  var V56 = window.V56 = window.V56 || {};
  V56.VER = 56;
  V56.quiet = 0;

  /* ══ 1. 밤에 어두워 바닥에 묻히는 채집물 ═════════════════════ */
  V56.DARK = { tombmoss: 1, nightmoss: 1, ironheap: 1, abysssh: 1, abyssmoss: 1, gravmoss: 1, bogmoss: 1, soulshroom: 1 };
  V56.darkProp = function (kind) { return !!V56.DARK[kind]; };

  /* ══ 2. 지도 자리표 — 그 땅의 채집물 이름으로 ═══════════════
     자리는 예전 자리표가 서던 곳 그대로 쓴다(지도 모양이 갑자기 달라지지 않게). */
  var SLOTS = [[90, 300], [40, 162], [300, 62], [200, 250], [352, 196]];
  V56.resSpots = function (region) {
    var G = (window.V53 && V53.gatherOf) ? V53.gatherOf(region) : null;
    if (!G || !G.props) return null;
    /* 덤불조차 자라지 않는 특수 고장은 지도 자리표를 두지 않는다(예전과 같다) */
    if (window.V54 && V54.isBare && V54.isBare(region)) return null;
    var out = [], i = 0, keys = Object.keys(G.props);
    for (var k = 0; k < keys.length && i < 3; k++) {
      var p = G.props[keys[k]];
      out.push({ k: 'prop', id: keys[k], name: p.n, mark: String(p.n).charAt(0),
        x: SLOTS[i][0], y: SLOTS[i][1] });
      i++;
    }
    var r = (window.REG || {})[region] || {};
    /* 벌목터: 그 땅 들판에 나무 베는 자리가 실제로 서는 곳 */
    if (i < SLOTS.length && r.gathers && r.gathers.wood) {
      out.push({ k: 'wood', x: SLOTS[i][0], y: SLOTS[i][1] }); i++;
    }
    /* 어장: 물고기가 있는 땅에만 */
    if (i < SLOTS.length && r.fish && r.fish.length) {
      out.push({ k: 'fish', x: SLOTS[i][0], y: SLOTS[i][1] });
    }
    return out;
  };

  /* ══ 3. 지도 자리표에서 채집물을 거둔다 (들판에서 캐는 것과 같은 문) ══ */
  V56.gatherProp = function (region, kind) {
    var p = (window.V53 && V53.propOf) ? V53.propOf(region, kind) : null;
    if (!p || !p.get) return null;
    if ((G.fatigue || 0) >= 96) { toast('기력이 바닥나 손이 안 움직인다 · 쉬어야 한다'); return null; }
    var get = p.get, main = get[0], extra = get[1], p0 = get[2] || 0;
    if (!ITEMS[main]) main = 'herb';
    var mine = (p.act === '캔다');
    var tier = (G.tools && G.tools[mine ? 'mine' : 'gather']) || 1;
    var n = 1 + (Math.random() < .3 + tier * .1 ? 1 : 0);
    var got = [];
    for (var i = 0; i < n; i++) { addItem(main, 1); got.push(itemName(main)); }
    if (extra && ITEMS[extra] && Math.random() < p0) { addItem(extra, 1); got.push(itemName(extra)); }
    G.fatigue = Math.min(100, (G.fatigue || 0) + 2);
    try { if (window.masteryUp) masteryUp(mine ? 'mine' : 'gather'); } catch (e) { }
    try { questProgress('gather', main, 1); } catch (e) { }
    toast('거뒀다 · ' + got.join(', '));
    try { refreshSide(); } catch (e) { }
    return got;
  };

  /* ══ 4. 검사에 답한다 ═══════════════════════════════════════ */
  V56.mapSpots = function (region) {
    var m = (window.huntMapOf) ? huntMapOf(region) : null;
    return (m && m.spots) ? m.spots : [];
  };
  V56.mapFacts = function (region) {
    var sp = V56.mapSpots(region), out = { props: [], wood: 0, fish: 0, old: 0, marks: [] };
    sp.forEach(function (p) {
      if (p.k === 'prop') { out.props.push(p.name); out.marks.push(p.mark); }
      else if (p.k === 'wood') out.wood = 1;
      else if (p.k === 'fish') out.fish = 1;
      else if (p.k === 'herb' || p.k === 'ore' || p.k === 'food') out.old++;
    });
    return out;
  };
  V56.darkList = function () { return Object.keys(V56.DARK); };
  V56.facts = function () {
    var out = { on: !!(window.V56D || true), ver: V56.VER, dark: V56.darkList(), maps: {} };
    ['village', 'forest', 'tomb', 'tower', 'port', 'canyon', 'peaks', 'lake', 'swamp', 'coast',
      'ruins', 'fortress', 'capital', 'plains', 'temple', 'domain'].forEach(function (r) {
      out.maps[r] = V56.mapFacts(r);
    });
    return out;
  };
  window.V56 = V56;
})();
