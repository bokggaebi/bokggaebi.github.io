
/* ── 결제 화면 새 모양 (2026-12-31) ── 이메일 먼저 + 쿠폰 2장 상자 + 이메일 없이 누르면 그때 안내.
   예전 분홍 띠·쿠폰팩 상자·코드 칸은 지우지 않고 숨기기만 함(회원 쿠폰은 숨은 코드 칸으로 자동 적용됨). 이 덩어리를 지우면 예전 모양으로 돌아감 ── */
(function () { try {
  if (window.__bkbPay2) return; window.__bkbPay2 = 1;
  var RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  var KAKAO = '<svg viewBox="0 0 24 24" width="16" height="16" style="flex:0 0 auto"><path fill="#191600" d="M12 3.2C6.6 3.2 2.3 6.6 2.3 10.8c0 2.7 1.8 5.1 4.5 6.4l-.9 3.4c-.1.3.3.6.6.4l4-2.6c.5.1 1 .1 1.5.1 5.4 0 9.7-3.4 9.7-7.7S17.4 3.2 12 3.2z"/></svg>';
  var st = document.createElement('style'); st.id = 'bkb-pay2-css';
  st.textContent = '#bkbg-ban,#bkbg-box,#bkbm-box,#bkbp-pre,#bkb-timer,section[data-bkb-cs]{display:none!important}'
    + 'img[data-bkb-hero]{height:auto!important;aspect-ratio:2.09/1;object-fit:cover!important;object-position:50% 58%}'
    + '#bkb-p2{margin-top:-14px!important;padding:12px;background:#faf5ec;border:1px solid #ecd9b4;border-radius:14px}'
    + '#bkb-p2 .t{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:41px}'
    + '#bkb-p2 .h{font-size:15px;font-weight:800;color:#222;white-space:nowrap}#bkb-p2 .h b{color:#e0245e}'
    + '#bkb-p2 .s{font-size:12px;color:#777;margin-top:2px;white-space:nowrap}'
    + '#bkb-p2 .k{display:flex;align-items:center;gap:6px;height:41px;box-sizing:border-box;padding:0 13px;border-radius:11px;font-weight:800;font-size:14px;white-space:nowrap;text-decoration:none;background:#fee500;color:#191600}'
    + '#bkb-p2 .k.d{background:#e6e6e8;color:#7b7b80;font-size:13px;padding:0 11px}'
    + '#bkb-p2 .c{display:flex;gap:8px;margin-top:10px}'
    + '#bkb-p2 .c div{flex:1;min-width:0;box-sizing:border-box;height:38px;display:flex;align-items:center;justify-content:center;gap:4px;background:#fff;border:1.5px dashed #f0c98a;border-radius:10px;font-size:13px;color:#444;white-space:nowrap}'
    + '#bkb-p2 .c b{font-size:15px;color:#e0245e}'
    + '#bkb-p2 .c .on{border:1.5px solid #7fcf9f;background:#e8f8ee;color:#0a7a3d;font-weight:700}#bkb-p2 .c .on b{color:#0a7a3d}'
    + '#bkb-p2 .c .use{background:#f1f1f2;border-color:#d8d8da;color:#999}#bkb-p2 .c .use b{color:#999;font-size:13px}'
    + '@media(max-width:350px){#bkb-p2 .k{font-size:12.5px;padding:0 9px}#bkb-p2 .k.d{font-size:11.5px;padding:0 8px}#bkb-p2 .c div{font-size:11.5px}#bkb-p2 .c b{font-size:13px}}'
    + '.bkb-req{margin-left:6px;font-size:12px;font-weight:800;color:#fff;background:#e0245e;border-radius:6px;padding:2px 7px;vertical-align:2px}'
    + 'p[data-bkb-ed]{font-size:14px!important;font-weight:700!important;color:#222!important}'
    + 'input[data-bkb-need]{border-color:#e0245e!important;box-shadow:0 0 0 3px rgba(224,36,94,.18)!important}'
    + '#bkb-need{margin:8px 0 0;font-size:14px;font-weight:700;color:#e0245e}'
    + 'button[data-bkb-l]{font-size:0!important}button[data-bkb-l]>svg{display:none}button[data-bkb-l]::after{content:attr(data-bkb-l);font-size:17px}button[data-bkb-off]{display:none!important}';
  (document.head || document.documentElement).appendChild(st);
  function g(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function member() { var a = document.querySelectorAll('script'); for (var i = 0; i < a.length; i++) { var c = a[i].textContent || ''; if (c.indexOf('currentMember') > -1 && /currentMember\\?"\s*:\s*\{\s*\\?"name\\?"\s*:\s*\\?"[^"\\]+/.test(c)) return true; } return false; }
  function pack() {
    var w; try { w = JSON.parse(g('bkb_welcome') || 'null'); } catch (e) { w = null; } if (!w || !w.issuedAt) return null;
    var k = new Date(w.issuedAt + 7 * 864e5 + 9 * 36e5), end = Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate(), 23, 59, 59) - 9 * 36e5;
    if (Date.now() > end) return null;
    var second = g('bkb_pack1_used') === '1';
    return { second: second, amt: second ? 2000 : 3000, until: (k.getUTCMonth() + 1) + '월 ' + k.getUTCDate() + '일까지' };
  }
  function won(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '원'; }
  function finalEl() { return document.querySelector('main [data-testid="payment-card-final"]'); }
  /* 쿠폰이 적용되면 타이탄이 코드 칸을 '적용된 쿠폰' 칸으로 바꾸므로 제목으로도 찾음 */
  function csec() { var c = document.querySelector('main input[placeholder="할인 쿠폰 코드"]'); if (c) return c.closest('section'); var h = document.querySelectorAll('main section h2'); for (var i = 0; i < h.length; i++) if ((h[i].textContent || '').trim() === '할인 쿠폰') return h[i].closest('section'); return null; }
  function set(el, k, v) { if (el.getAttribute(k) !== v) el.setAttribute(k, v); }
  var need = 0;
  function tip(em, msg) { var t = document.getElementById('bkb-need'); if (!msg) { if (t) t.remove(); em.removeAttribute('data-bkb-need'); return; } if (!t) { t = document.createElement('p'); t.id = 'bkb-need'; t.setAttribute('role', 'alert'); em.parentElement.insertBefore(t, em.nextSibling); } if (t.textContent !== msg) t.textContent = msg; set(em, 'data-bkb-need', '1'); }
  function run() {
    if (location.pathname.indexOf('/f/') !== 0 || !/[?&]step=step_outro/.test(location.search)) { need = 0; return; }
    var em = document.querySelector('main input[placeholder="name@example.com"]'), cs = csec(), fe = finalEl();
    if (!em || !cs || !fe) return;
    var es = em.closest('section'), p = es && es.parentElement, bt = document.querySelector('main button[data-bkb-pay]');
    if (!es || !cs || es === cs || !p) return;
    if (!bt) { var bs = p.querySelectorAll('button'); for (var i = 0; i < bs.length; i++) if ((bs[i].textContent || '').trim() === '일반 결제') bt = bs[i]; }
    set(cs, 'data-bkb-cs', '1');
    /* 그림 */
    var im = document.querySelector('main img'); if (im && !im.hasAttribute('data-bkb-hero') && !p.contains(im)) im.setAttribute('data-bkb-hero', '1');
    /* 이메일 제목·설명 */
    var h = es.querySelector('h2'), d = es.querySelector('h2+p');
    if (h && !h.querySelector('.bkb-req')) h.innerHTML = '결과지 받을 이메일<span class="bkb-req">필수</span>';
    if (d && !d.hasAttribute('data-bkb-ed')) { d.setAttribute('data-bkb-ed', '1'); d.textContent = '이메일을 입력해야 결과지를 받을 수 있어요'; }
    /* 쿠폰 상자 */
    var price = parseInt(fe.textContent.replace(/\D/g, ''), 10) || 0, isM = member(), I = isM ? pack() : null, box = document.getElementById('bkb-p2');
    var sec = fe.closest('section') || fe.parentElement.parentElement, ok = /쿠폰 할인/.test(sec.textContent || '');
    var html = '';
    if (!isM) html = '<div class="t"><div><div class="h">가입하면 <b>쿠폰 2장</b></div><div class="s">가입한 날부터 7일 동안</div></div><a class="k" href="/auth/kakao/start?next=' + encodeURIComponent(location.pathname + location.search) + '">' + KAKAO + '카카오 3초 가입</a></div><div class="c"><div>이번 풀이 <b>−3,000원</b></div><div>다음 풀이 <b>−2,000원</b></div></div>';
    else if (I) html = '<div class="t"><div><div class="h">내 <b>쿠폰 ' + (I.second ? 1 : 2) + '장</b></div><div class="s">' + I.until + '</div></div><span class="k d">✓ 카카오 가입 완료</span></div><div class="c">' + (I.second
      ? '<div class="use">첫 풀이 <b>사용 완료</b></div><div class="' + (ok ? 'on' : '') + '">' + (ok ? '✓ ' : '') + '이번 풀이 <b>−2,000원</b></div>'
      : '<div class="' + (ok ? 'on' : '') + '">' + (ok ? '✓ ' : '') + '이번 풀이 <b>−3,000원</b></div><div>다음 풀이 <b>−2,000원</b></div>') + '</div>';
    if (!html) { if (box) box.remove(); }
    else {
      if (!box || box.parentElement !== p) { if (box) box.remove(); box = document.createElement('div'); box.id = 'bkb-p2'; p.insertBefore(box, es.nextSibling); }
      if (box.dataset.h !== html) { box.innerHTML = html; box.dataset.h = html; }
      var o = String((parseInt(es.style.order || '0', 10) || 0) + 1); if (box.style.order !== o) box.style.order = o;
    }
    /* 결제 버튼 */
    var v = em.value.trim(), good = RE.test(v);
    if (good) { need = 0; tip(em, ''); } else if (need) tip(em, v ? '이메일 주소를 다시 확인해 주세요' : '결과지 받으실 이메일을 입력해 주세요');
    if (!bt) return;
    var label = (!good && I && !ok && price > I.amt) ? '쿠폰가 ' + won(price - I.amt) + ' 결제하기' : won(price) + ' 결제하기';
    set(bt, 'data-bkb-l', label);
    var gb = document.getElementById('bkb-paygo');
    if (!good && bt.disabled) {
      if (!gb || gb.parentElement !== bt.parentElement) { if (gb) gb.remove(); gb = document.createElement('button'); gb.type = 'button'; gb.id = 'bkb-paygo'; gb.className = bt.className; gb.style.cssText = bt.style.cssText; bt.parentElement.insertBefore(gb, bt.nextSibling);
        gb.addEventListener('click', function () { need = 1; run(); var e = document.querySelector('main input[placeholder="name@example.com"]'); if (e) { e.scrollIntoView({ block: 'center' }); e.focus({ preventScroll: true }); } }); }
      if (gb.textContent !== label) gb.textContent = label; if (gb.style.display) gb.style.display = ''; set(bt, 'data-bkb-off', '1');
    } else { if (gb) gb.remove(); bt.removeAttribute('data-bkb-off'); }
  }
  var q = 0; function sched() { if (q) return; q = setTimeout(function () { q = 0; try { run(); } catch (e) {} }, 60); }
  new MutationObserver(sched).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('input', sched, true); setInterval(sched, 700); sched();
} catch (e) {} })();
