/* 복깨비 무료사주 연결기 (GTM → 로더 → 이 파일)
 * 무료사주는 이제 별도 사이트(NEW)에서 돌아감.
 * 타이탄의 무료 상품 페이지·카드로 들어오면 새 사이트로 바로 보냄. 타이탄 상품·카드는 지우지 않음.
 */
(function () {
  if (window.__bkbFreeEngine) return; window.__bkbFreeEngine = 1;
  var NEW = 'https://free.bokggaebi.com';
  var MAP = {
    'cmwzrrm9n000207jjljpi18x7': '/p/bangjeon',   // 방전사주 (완성)
    'cmwzrv84l000708l2v9gzmqaq': '/p/ddi', 'cmwzrses8000607jjm8zqmxpl': '/', 'cmwzrsmmx000207jvbg5jsqkr': '/',
    'cmwzrsugd000707jvara54fc1': '/', 'cmwzrtl5g000b07jjub2bgnyt': '/', 'cmwzrtszs000g07jjw92t6k33': '/',
    'cmwzru0uh000308l2h6fv6aiw': '/', 'cmwzru8oc000l07jjvypfhxx7': '/', 'cmwzrugif000c07jv4gu7d9as': '/'
  };
  function target(path, search) {
    if (/[?&]bkbfree=today/.test(search || '')) return NEW + '/today';
    var m = /^\/f\/([a-z0-9]+)/.exec(path || '');
    if (m && MAP[m[1]]) return NEW + MAP[m[1]];
    return null;
  }
  function cover() {
    try {
      var c = document.createElement('div');
      c.setAttribute('style', 'position:fixed;inset:0;z-index:2147483647;background:#0b1022');
      (document.body || document.documentElement).appendChild(c);
    } catch (e) {}
  }
  function check() {
    var t = target(location.pathname, location.search);
    if (t) { cover(); location.replace(t); return true; }
    return false;
  }
  if (check()) return;
  // 홈 카드 등에서 무료 상품을 누르면 페이지 이동 전에 바로 새 사이트로
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var u; try { u = new URL(a.getAttribute('href'), location.href); } catch (er) { return; }
    if (u.host !== location.host) return;
    var t = target(u.pathname, u.search);
    if (!t) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    location.href = t;
  }, true);
  // 화면 전환(주소만 바뀌는 이동)도 감시
  var last = location.pathname + location.search;
  setInterval(function () { var u = location.pathname + location.search; if (u !== last) { last = u; check(); } }, 200);
})();

/* ── 비회원 결제 화면: 가입 유도 (회원 화면과 같은 모양, 누르는 곳은 노란 버튼 하나) ── */
(function () {
  if (window.__bkbGuestPay) return; window.__bkbGuestPay = 1;
  var KAKAO = '<svg viewBox="0 0 24 24" width="17" height="17" style="flex:0 0 auto"><path fill="#191600" d="M12 3.2C6.6 3.2 2.3 6.6 2.3 10.8c0 2.7 1.8 5.1 4.5 6.4l-.9 3.4c-.1.3.3.6.6.4l4-2.6c.5.1 1 .1 1.5.1 5.4 0 9.7-3.4 9.7-7.7S17.4 3.2 12 3.2z"/></svg>';
  var DESC_G = '가입하면 쿠폰이 자동으로 적용돼요.', descOrig = null;
  function member() {
    try { var a = document.querySelectorAll('script'); for (var i = 0; i < a.length; i++) { var c = a[i].textContent || ''; if (c.indexOf('currentMember') > -1 && /currentMember\\?"\s*:\s*\{\s*\\?"name\\?"\s*:\s*\\?"[^"\\]+/.test(c)) return true; } } catch (e) {}
    return false;
  }
  function welcome() {
    try { var w = JSON.parse(localStorage.getItem('bkb_welcome') || 'null'); return !!(w && w.issuedAt); } catch (e) { return false; }
  }
  function leaf(t) { var m = document.querySelector('main'); if (!m) return null; var a = m.querySelectorAll('*'); for (var i = 0; i < a.length; i++) if (!a[i].children.length && (a[i].textContent || '').trim() === t) return a[i]; return null; }
  function won(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '원'; }
  function price() {
    var l = leaf('최종 결제금액'); if (!l) return 0;
    var p = l.parentElement, t = p ? p.textContent.replace(/[^0-9]/g, '') : ''; return parseInt(t, 10) || 0;
  }
  function payPage() { return /[?&]step=step_outro/.test(location.search) && !!document.querySelector('input[placeholder="할인 쿠폰 코드"]'); }
  function clear() {
    ['bkbg-ban', 'bkbg-box'].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
    if (descOrig !== null) { var d = document.getElementById('bkbg-desc'); if (d) { d.textContent = descOrig; d.removeAttribute('id'); } descOrig = null; }
  }
  function fixMember() {
    var m = document.querySelector('main'); if (!m) return;
    var a = m.querySelectorAll('span'); for (var i = 0; i < a.length; i++) {
      var s = a[i], t = s.textContent || '';
      if (s.children.length) continue;
      if (t.indexOf('님만을 위한 가입 할인') > -1) { s.textContent = t.replace('님만을 위한 가입 할인', '님만을 위한 할인'); }
      if (t.indexOf('님만을 위한 할인') > -1 && !s.__bkbfix) { s.__bkbfix = 1; s.style.whiteSpace = 'nowrap'; s.style.overflow = 'hidden'; s.style.textOverflow = 'ellipsis'; s.style.minWidth = '0'; if (s.parentElement) s.parentElement.style.gap = '8px'; }
      if (t.indexOf('남은 시간') === 0 && !s.__bkbfix2) { s.__bkbfix2 = 1; s.style.whiteSpace = 'nowrap'; s.style.flex = '0 0 auto'; s.style.fontSize = '12px'; }
    }
  }
  // 채널 추가를 미룬 회원(쿠폰 없음)에게 결제 화면에서 한 번 더 안내 (2026-11-29)
  function clearM() { var e = document.getElementById('bkbm-box'); if (e) e.remove(); }
  function memberBtn() {
    var skip = false; try { skip = localStorage.getItem('bkb_test') === '1'; } catch (e) {}
    if (welcome() || skip) { clearM(); return; }
    if (document.getElementById('bkbm-box')) return;
    var es = leaf('이메일'); if (!es) return;
    while (es.parentElement && !es.parentElement.querySelector('input')) es = es.parentElement;
    var pr = price(), after = pr > 3000 ? won(pr - 3000) : '';
    var r = encodeURIComponent(location.pathname + location.search);
    var x = document.createElement('div'); x.id = 'bkbm-box';
    x.setAttribute('style', 'margin:0 0 24px;padding:14px;background:#faf5ec;border:1px solid #ecd9b4;border-radius:16px;text-align:center');
    x.innerHTML = '<div style="font-size:16px;font-weight:800;color:#e0245e">🎁 채널만 추가하면 복채 5,000원 쿠폰팩</div>' +
      '<div style="font-size:14px;color:#444;margin-top:6px">' + (after ? '이번 결제가 <b style="color:#e0245e">' + after + '</b>으로 내려가요' : '이번 결제에 3,000원 바로 적용') + '</div>' +
      '<a href="https://free.bokggaebi.com/mchk?r=' + r + '" style="margin-top:12px;display:flex;align-items:center;justify-content:center;gap:7px;background:#fee500;color:#191600;font-weight:800;font-size:16px;padding:15px 10px;border-radius:14px;text-decoration:none">' + KAKAO + '채널 추가하고 3,000원 할인받기</a>' +
      '<div style="font-size:12.5px;color:#8a8a8a;margin-top:10px">추가 안 하고 결제해도 돼요</div>';
    es.parentElement.insertBefore(x, es);
  }
  function run() {
    fixMember();
    if (!payPage()) { clear(); clearM(); return; }
    if (member()) { clear(); memberBtn(); return; } clearM();   // 로그아웃한 기존 회원 기기(쿠폰 기록 남음)도 비회원과 똑같이 가입 버튼 보여 줌 (2026-11-29)
    var pr = price(), after = pr > 3000 ? won(pr - 3000) : '';
    if (!document.getElementById('bkbg-ban')) {
      var es = leaf('이메일'); if (!es) return;
      while (es.parentElement && !es.parentElement.querySelector('input')) es = es.parentElement;
      var b = document.createElement('div'); b.id = 'bkbg-ban';
      b.setAttribute('style', 'margin:0 0 24px;padding:14px 16px;text-align:center;background-image:linear-gradient(90deg,#ff3d7f,#ff7a59);border-radius:12px;color:#fff;font-size:16px;font-weight:700;box-shadow:0 4px 14px rgba(255,61,127,.25)');
      b.innerHTML = '🎁 잠깐! 가입하면 <b style="color:#fff3a6">복채 5,000원</b> 드려요';
      es.parentElement.insertBefore(b, es);
    }
    if (!document.getElementById('bkbg-box')) {
      var h = leaf('할인 쿠폰'); if (!h) return; var desc = h.nextElementSibling; if (!desc) return;
      if (descOrig === null) { descOrig = desc.textContent; desc.id = 'bkbg-desc'; } desc.textContent = DESC_G;
      var R = function (l, r) { return '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;font-size:15px;color:#222"><span style="white-space:nowrap">' + l + '</span><span style="font-size:13px;color:#888;white-space:nowrap">' + r + '</span></div>'; };
      var next = encodeURIComponent(location.pathname + location.search);
      var x = document.createElement('div'); x.id = 'bkbg-box';
      x.setAttribute('style', 'margin:12px 0 14px;padding:14px;background:#faf5ec;border:1px solid #ecd9b4;border-radius:16px');
      x.innerHTML = '<div style="padding:14px 16px;background:#fff;border:1.5px dashed #f0c98a;border-radius:12px"><div style="font-size:16px;font-weight:800;color:#e0245e">🎁 복채 5,000원 쿠폰팩</div>' +
        R('○ 첫 번째 풀이 <b>3,000원</b>', '이번 결제에 적용') + R('○ 두 번째 풀이 <b>2,000원</b>', '두 번째 결제 때') +
        '<div id="bkbg-after" style="margin-top:12px;padding-top:12px;border-top:1px solid #f0e6d6;font-size:14.5px;font-weight:800;color:#e0245e">⏰ 가입하면 지금 <span>' + after + '</span>에 결제돼요</div></div>' +
        '<a href="/auth/kakao/start?next=' + next + '" style="margin-top:12px;display:flex;align-items:center;justify-content:center;gap:7px;background:#fee500;color:#191600;font-weight:800;font-size:16px;padding:15px 10px;border-radius:14px;text-decoration:none">' + KAKAO + '카카오로 3초 가입하고 쿠폰 받기</a>' +
        '<div style="font-size:12.5px;color:#8a8a8a;margin-top:10px;text-align:center">가입 안 하고 결제해도 돼요</div>';
      desc.parentElement.insertBefore(x, desc.nextSibling);
    }
    var af = document.getElementById('bkbg-after'); if (af) { af.style.display = after ? '' : 'none'; var sp = af.querySelector('span'); if (sp && sp.textContent !== after) sp.textContent = after; }
  }
  var q = 0; function sched() { if (q) return; q = setTimeout(function () { q = 0; try { run(); } catch (e) {} }, 150); }
  new MutationObserver(sched).observe(document.documentElement, { childList: true, subtree: true });
  setInterval(sched, 1000); sched();
})();

/* ── 쿠폰팩 1인 1회: 회원 보관함(타이탄 결제 기록) 수로 쿠폰 결정 ──
   보관함 0개 → 첫 번째 3,000원 / 1개 → 두 번째 2,000원 / 2개 이상 → 쿠폰 없음
   (기존 GTM 쿠폰 스크립트는 그대로 두고, 그 스크립트가 보는 표시만 맞춰 줌) */
(function () {
  if (window.__bkbOrderGate) return; window.__bkbOrderGate = 1;
  var C1 = '복채 쿠폰팩 · 첫 번째 풀이 3,000원', C2 = '복채 쿠폰팩 · 두 번째 풀이 2,000원';
  var LS = window.localStorage, SS = window.sessionStorage;
  function g(k) { try { return LS.getItem(k); } catch (e) { return null; } }
  function s(k, v) { try { if (v === null) LS.removeItem(k); else LS.setItem(k, v); } catch (e) {} }
  function member() {
    try { var a = document.querySelectorAll('script'); for (var i = 0; i < a.length; i++) { var c = a[i].textContent || ''; if (c.indexOf('currentMember') > -1 && /currentMember\\?"\s*:\s*\{\s*\\?"name\\?"\s*:\s*\\?"[^"\\]+/.test(c)) return true; } } catch (e) {}
    return false;
  }
  function count(html) {
    if (html.indexOf('아직 보관된 리포트가 없습니다') > -1) return 0;
    var n = 0;
    try {
      var d = new DOMParser().parseFromString(html, 'text/html'), m = d.querySelector('main') || d.body, seen = {};
      var a = m.querySelectorAll('a[href]');
      for (var i = 0; i < a.length; i++) { var h = a[i].getAttribute('href') || ''; if (/\/library\/|report|result/i.test(h) && !seen[h]) { seen[h] = 1; n++; } }
    } catch (e) {}
    return n > 0 ? n : 1; /* 비어 있지 않은데 셀 수 없으면 최소 1개로 봄 */
  }
  function apply(n) {
    var w = null; try { w = JSON.parse(g('bkb_welcome') || 'null'); } catch (e) {}
    if (n >= 2) {
      if (w && w.issuedAt && !w.gate) { s('bkb_welcome_orig', JSON.stringify(w)); s('bkb_welcome', JSON.stringify({ issuedAt: Date.now() - 30 * 86400e3, member: true, gate: 1 })); }
      s('bkb_pack1_used', '1');
    } else {
      if (w && w.gate) { var o = g('bkb_welcome_orig'); s('bkb_welcome', o); s('bkb_welcome_orig', null); }
      s('bkb_pack1_used', n === 1 ? '1' : null);
    }
  }
  function leafIs(t) { var a = document.querySelectorAll('main *'); for (var i = 0; i < a.length; i++) if (!a[i].children.length && (a[i].textContent || '').trim() === t) return true; return false; }
  function fix(n) {
    /* 결제 화면에 이미 잘못된 쿠폰이 들어가 있으면 빼서 다시 맞춰지게 함 */
    if (!/[?&]step=step_outro/.test(location.search)) return;
    var bad = (n >= 1 && leafIs(C1)) || (n >= 2 && leafIs(C2)) || (n === 0 && leafIs(C2));
    if (!bad) return;
    var b = document.querySelector('button[aria-label="할인 쿠폰 해제"]'); if (b) b.click();
  }
  var busy = false;
  function run(force) {
    if (busy || !member()) return;
    var c = null; try { c = JSON.parse(SS.getItem('bkb_ord') || 'null'); } catch (e) {}
    var pay = /[?&]step=step_outro/.test(location.search);
    if (c && !force && Date.now() - c.t < (pay ? 15e3 : 60e3)) { apply(c.n); fix(c.n); return; }
    busy = true;
    fetch('/library', { credentials: 'same-origin', cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (h) {
      busy = false; if (!h) return;
      var n = count(h); try { SS.setItem('bkb_ord', JSON.stringify({ n: n, t: Date.now() })); } catch (e) {}
      apply(n); fix(n);
    }).catch(function () { busy = false; });
  }
  run(true);
  setInterval(function () { run(false); }, 2000);
})();

/* ── 첫 화면 '🎁 무료 사주' 칸 제목 옆 '전체보기' → 무료 사주 전체 목록(2칸 격자) ── */
(function () {
  if (window.__bkbFreeAll) return; window.__bkbFreeAll = 1;
  function put() {
    if (location.pathname !== '/') return;
    var hs = document.querySelectorAll('h2,h3');
    for (var i = 0; i < hs.length; i++) {
      var h = hs[i];
      if ((h.textContent || '').indexOf('무료 사주') < 0 || h.querySelector('.bkb-all')) continue;
      h.style.display = 'flex'; h.style.alignItems = 'center'; h.style.justifyContent = 'space-between';
      var a = document.createElement('a');
      a.className = 'bkb-all'; a.href = 'https://free.bokggaebi.com/'; a.textContent = '전체보기 ›';
      a.style.cssText = 'font-size:13px;font-weight:600;color:#aab3d9;text-decoration:none;flex-shrink:0;margin-left:8px';
      h.appendChild(a);
    }
  }
  put(); setInterval(put, 1000);
})();
