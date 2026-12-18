/* ── v75: 세린 일행 명단·필드 동행 완성 ─────────────────────
   주인님 정정(2026-12-18): 세린은 지우지 말고 동료로 합류.
   ?v=74 재검증에서 세린은 패널·전투에만 있고 일행 명단(무리
   1명)과 마을·들판 필드 추종 모습이 없었다. 원인 둘:
   ① 일행 화면(wartales companions)이 문자열 동료 아이디를
      건너뛰어 이야기 동료가 명단에서 빠졌다.
   ② 이야기 동료(COMPS)에 그림(fig)이 없어 필드 추종
      (town/hunt/inside/journey)이 전부 빼 버렸다.
   이 판에서 이야기 동료 여섯에게 제 그림을 주고, 명단에
   카드로 세우며, 세린이 일행 목록에 실제로 들었는지
   매번 확인한다. 게시판 영어 코드·「잿빛빛」도 함께 걷는다. */
(function () {
  'use strict';
  var V = window.V75 = window.V75 || {};
  V.VER = 75;
  function es(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  /* 이야기 동료 그림 — 역할에 맞는 기존 그림으로 */
  var FIGS = {
    serin: 'img/btl/villager-f.png',   /* 약초꾼 세린 */
    kyle: 'img/btl/peddler.png',       /* 밀수업자 카일 */
    damwol: 'img/btl/ally-priest.png', /* 사제 담월 */
    gon: 'img/btl/smith.png',          /* 대장장이 곤 */
    arin: 'img/btl/alchemist.png',     /* 비술사 아린 */
    borii: 'img/btl/villager-m.png'    /* 정보상 보리 */
  };
  function giveFigs() {
    try {
      if (!window.COMPS) return;
      Object.keys(FIGS).forEach(function (id) {
        if (COMPS[id] && !COMPS[id].fig) COMPS[id].fig = FIGS[id];
      });
    } catch (e) { }
  }
  giveFigs();

  /* 세린이 일행 목록에 실제로 들었는지 확인(표시만이 아님) */
  function ensureSerin() {
    try {
      if (!window.G || !G.flags || !G.flags.serinmet) return;
      if (window.V74 && V74.joinSerin) V74.joinSerin();
      if (G.comps && G.comps.serin && G.party && G.party.indexOf('serin') < 0) {
        G.party.unshift('serin');
      }
    } catch (e) { }
  }
  V.ensureSerin = ensureSerin;

  /* 일행 명단에 이야기 동료 카드 세우기 */
  function rosterFix(sc) {
    try {
      if (!sc || !window.G || !G.party) return;
      var added = 0;
      G.party.forEach(function (id) {
        if (typeof id !== 'string' || !window.COMPS || !COMPS[id]) return;
        if (sc.querySelector('[data-v75comp="' + id + '"]')) return;
        var c = COMPS[id];
        var st = window.compStat ? compStat(id) : { hp: 40, def: 3 };
        var hp = Math.max(0, Math.round(st.hp || 40));
        var ar = Math.round((st.def || 3) * 2);
        var card = document.createElement('div');
        card.className = 'ptcard';
        card.setAttribute('data-v75comp', id);
        card.innerHTML =
          '<div class="ptface"><img src="' + es(c.fig || FIGS[id] || 'img/btl/villager-f.png') + '" alt="" style="width:100%;height:100%;object-fit:cover;object-position:50% 12%"></div>' +
          '<div class="ptmain"><div class="ptname">' + es(c.name) + ' · ' + es(c.role || '동료') + '</div>' +
          '<div class="ptsub">' + (G.level || 1) + '단계 · 사람 · 함께 걷는 동료</div>' +
          '<div class="ptbars"><div class="ptbar ar"><i style="width:' + Math.min(100, ar * 5) + '%"></i></div>' +
          '<div class="ptbar"><i style="width:100%"></i></div></div>' +
          '<div class="ptsub">방어구 ' + ar + ' · 체력 ' + hp + '/' + hp + (c.line ? ' · “' + es(c.line) + '”' : '') + '</div></div>';
        var first = sc.querySelector('.ptcard');
        if (first && first.nextSibling) sc.insertBefore(card, first.nextSibling);
        else if (first) first.parentNode.appendChild(card);
        else sc.appendChild(card);
        added++;
      });
      if (added) {
        var n = sc.querySelectorAll('.ptcard').length;
        sc.querySelectorAll('h2').forEach(function (h) {
          if (/무리 \d+명/.test(h.textContent)) {
            h.textContent = h.textContent.replace(/무리 \d+명/, '무리 ' + n + '명');
          }
        });
      }
    } catch (e) { }
  }
  V.rosterFix = rosterFix;

  if (window.VIEWS && VIEWS.party && !VIEWS.party.__v75) {
    var _party = VIEWS.party;
    VIEWS.party = function (sc) {
      ensureSerin(); giveFigs();
      var r = _party.apply(this, arguments);
      rosterFix(sc);
      return r;
    };
    VIEWS.party.__v75 = 1;
  }

  /* 문구 전수 정리: 게시판 영어 코드, 「잿빛빛」 중복 */
  function wording() {
    try {
      document.querySelectorAll('div, span, b, small, p, li').forEach(function (el) {
        if (el.children.length !== 0) return;
        var t = el.textContent || '';
        if (t.length > 200) return;
        var nt = t.replace(/\s*\((herb|pheasant|wood)\)/g, '')
                  .replace(/잿빛빛/g, '잿빛');
        if (nt !== t) el.textContent = nt;
      });
    } catch (e) { }
  }

  function fix() { giveFigs(); ensureSerin(); wording(); }
  V.fix = fix;
  setInterval(fix, 600);
  V.facts = function () {
    return {
      ver: 75,
      party: (window.G && G.party ? G.party.slice() : []),
      serinFig: !!(window.COMPS && COMPS.serin && COMPS.serin.fig)
    };
  };
})();
