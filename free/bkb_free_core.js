/* 복깨비 무료사주 연결기 (GTM → 로더 → 이 파일)
 * 무료사주는 이제 별도 사이트(NEW)에서 돌아감.
 * 타이탄의 무료 상품 페이지·카드로 들어오면 새 사이트로 바로 보냄. 타이탄 상품·카드는 지우지 않음.
 */
(function () {
  if (window.__bkbFreeEngine) return; window.__bkbFreeEngine = 1;
  var NEW = 'https://free.bokggaebi.com';
  var MAP = {
    'cmwzrrm9n000207jjljpi18x7': '/p/bangjeon',   // 방전사주 (완성)
    'cmwzrv84l000708l2v9gzmqaq': '/p/ddi', 'cmwzrses8000607jjm8zqmxpl': '/p/sonhae', 'cmwzrsmmx000207jvbg5jsqkr': '/p/jaeneung',
    'cmwzrsugd000707jvara54fc1': '/p/jeonsaeng', 'cmwzrtl5g000b07jjub2bgnyt': '/p/cheotinsang', 'cmwzrtszs000g07jjw92t6k33': '/p/gajok',
    'cmwzru0uh000308l2h6fv6aiw': '/p/oeroum', 'cmwzru8oc000l07jjvypfhxx7': '/p/haengun', 'cmwzrugif000c07jv4gu7d9as': '/p/jajon'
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

/* ── 회원가입만 하면 쿠폰팩 지급 (2026-12-31) ──
   예전: 가입 + 카카오 채널 추가를 확인해야 쿠폰. 지금: 가입만 하면 바로.
   채널 확인 화면(free.bokggaebi.com/mchk)으로 보내는 GTM 동작은 '건너뜀' 표시로 멈추고, 회원이면 쿠폰 기록을 여기서 만듦.
   1인 1회(결제 0건 3,000원·1건 2,000원·2건 이상 없음)는 아래 __bkbOrderGate가 그대로 맡음. 지우면 예전 방식으로 돌아감 */
(function () {
  if (window.__bkbJoinCoupon) return; window.__bkbJoinCoupon = 1;
  function mem() {
    try { var a = document.querySelectorAll('script'); for (var i = 0; i < a.length; i++) { var c = a[i].textContent || ''; if (c.indexOf('currentMember') > -1 && /currentMember\\?"\s*:\s*\{\s*\\?"name\\?"\s*:\s*\\?"[^"\\]+/.test(c)) return true; } } catch (e) {}
    return false;
  }
  function run() {
    try {
      sessionStorage.setItem('bkb_ch_skip', '1');
      if (localStorage.getItem('bkb_test') === '1' || localStorage.getItem('bkb_welcome') || localStorage.getItem('bkb_welcome_orig') || !mem()) return;
      localStorage.setItem('bkb_welcome', JSON.stringify({ issuedAt: Date.now(), member: true, join: 1 }));
      localStorage.setItem('bkb_pack_new', '1');
    } catch (e) {}
  }
  run(); document.addEventListener('DOMContentLoaded', run); var n = 0, iv = setInterval(function () { run(); if (++n > 20) clearInterval(iv); }, 500);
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
    clearM(); return; /* 2026-12-31: 가입만 하면 쿠폰이 나오므로 채널 추가 상자는 안 보임 */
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

/* ===== 복깨비 아이콘 메뉴 (I안) ===== */
(function () { if (window.__bkbIcon) return; window.__bkbIcon = 1;
  var ORDER = ["인생", "연애", "궁합", "재회", "결혼", "재물", "직업", "신년", "살풀이", "무료"], ICON = {"인생": "<svg viewBox=\"0 0 24 24\"><defs><linearGradient id=\"bkbg_IDX\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#a3b4ff\"/><stop offset=\"1\" stop-color=\"#5b6cff\"/></linearGradient></defs><path d=\"M2 20l6.5-10 4 5.5 3-4L22 20z\" fill=\"url(#bkbg_IDX)\"/><circle cx=\"17.5\" cy=\"6\" r=\"2.8\" fill=\"#fff3c4\"/></svg>", "연애": "<svg viewBox=\"0 0 24 24\"><defs><linearGradient id=\"bkbg_IDX\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ff9fb4\"/><stop offset=\"1\" stop-color=\"#ff4d73\"/></linearGradient></defs><path d=\"M12 21s-8.5-5.2-8.5-11.4A4.6 4.6 0 0 1 12 6.6a4.6 4.6 0 0 1 8.5 3c0 6.2-8.5 11.4-8.5 11.4z\" fill=\"url(#bkbg_IDX)\"/><ellipse cx=\"8\" cy=\"9.5\" rx=\"1.8\" ry=\"1.2\" fill=\"#fff\" opacity=\".55\"/></svg>", "궁합": "<svg viewBox=\"0 0 24 24\"><defs><linearGradient id=\"bkbg_IDX\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffc27a\"/><stop offset=\"1\" stop-color=\"#ff8a1f\"/></linearGradient></defs><circle cx=\"8.8\" cy=\"12\" r=\"5.6\" fill=\"none\" stroke=\"url(#bkbg_IDX)\" stroke-width=\"3\"/><circle cx=\"15.2\" cy=\"12\" r=\"5.6\" fill=\"none\" stroke=\"url(#bkbg_IDX)\" stroke-width=\"3\"/></svg>", "재회": "<svg viewBox=\"0 0 24 24\"><defs><linearGradient id=\"bkbg_IDX\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#d7b8ff\"/><stop offset=\"1\" stop-color=\"#9a63ff\"/></linearGradient></defs><path d=\"M5 11a7 7 0 0 1 12.2-4.6L15 8.6h6.2V2.4l-2.1 2.1A10 10 0 0 0 2 11z\" fill=\"url(#bkbg_IDX)\"/><path d=\"M19 13a7 7 0 0 1-12.2 4.6L9 15.4H2.8v6.2l2.1-2.1A10 10 0 0 0 22 13z\" fill=\"url(#bkbg_IDX)\"/></svg>", "결혼": "<svg viewBox=\"0 0 24 24\"><defs><linearGradient id=\"bkbg_IDX\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffb5e2\"/><stop offset=\"1\" stop-color=\"#ff5fb7\"/></linearGradient></defs><circle cx=\"12\" cy=\"15\" r=\"5.8\" fill=\"none\" stroke=\"url(#bkbg_IDX)\" stroke-width=\"3\"/><path d=\"M12 11.2 7.6 6.4 9.6 3.2h4.8l2 3.2z\" fill=\"#dff3ff\"/><path d=\"M7.6 6.4h8.8L12 11.2z\" fill=\"#a9dcff\"/><path d=\"M9.6 3.2 12 6.4 14.4 3.2z\" fill=\"#fff\"/><path d=\"M12 6.4v4.8\" stroke=\"#7cc6f5\" stroke-width=\".6\"/><circle cx=\"17.6\" cy=\"3.6\" r=\".9\" fill=\"#fff\"/></svg>", "재물": "<svg viewBox=\"0 0 24 24\"><defs><linearGradient id=\"bkbg_IDX\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffe27a\"/><stop offset=\"1\" stop-color=\"#f2a900\"/></linearGradient></defs><circle cx=\"15.5\" cy=\"9\" r=\"6\" fill=\"url(#bkbg_IDX)\"/><circle cx=\"15.5\" cy=\"9\" r=\"4.3\" fill=\"none\" stroke=\"#fff6c8\" stroke-width=\"1\" opacity=\".7\"/><circle cx=\"9\" cy=\"14.5\" r=\"7\" fill=\"url(#bkbg_IDX)\" stroke=\"#fff6c8\" stroke-width=\"1\"/><circle cx=\"9\" cy=\"14.5\" r=\"5.1\" fill=\"none\" stroke=\"#fff6c8\" stroke-width=\"1.1\" opacity=\".75\"/><text x=\"9\" y=\"17.4\" font-size=\"8\" font-weight=\"900\" text-anchor=\"middle\" fill=\"#fff\">₩</text><ellipse cx=\"6.6\" cy=\"10.8\" rx=\"1.8\" ry=\"1\" fill=\"#fff\" opacity=\".6\"/></svg>", "직업": "<svg viewBox=\"0 0 24 24\"><defs><linearGradient id=\"bkbg_IDX\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#8fdcff\"/><stop offset=\"1\" stop-color=\"#1fa8e8\"/></linearGradient></defs><rect x=\"2.5\" y=\"7\" width=\"19\" height=\"13\" rx=\"2.6\" fill=\"url(#bkbg_IDX)\"/><path d=\"M8.5 7V5.2A1.7 1.7 0 0 1 10.2 3.5h3.6a1.7 1.7 0 0 1 1.7 1.7V7\" fill=\"none\" stroke=\"url(#bkbg_IDX)\" stroke-width=\"2\"/><rect x=\"10\" y=\"11.5\" width=\"4\" height=\"3\" rx=\".8\" fill=\"#fff\" opacity=\".85\"/></svg>", "신년": "<svg viewBox=\"0 0 24 24\"><defs><linearGradient id=\"bkbg_IDX\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ff9b8f\"/><stop offset=\"1\" stop-color=\"#f0473a\"/></linearGradient></defs><rect x=\"3\" y=\"4.5\" width=\"18\" height=\"16.5\" rx=\"3\" fill=\"url(#bkbg_IDX)\"/><rect x=\"3\" y=\"4.5\" width=\"18\" height=\"5\" rx=\"2.5\" fill=\"#fff\" opacity=\".28\"/><rect x=\"7\" y=\"2.5\" width=\"2.2\" height=\"4.5\" rx=\"1.1\" fill=\"#fff\"/><rect x=\"14.8\" y=\"2.5\" width=\"2.2\" height=\"4.5\" rx=\"1.1\" fill=\"#fff\"/><path d=\"M12 11.3l1.4 2.8 3.1.4-2.2 2.1.5 3-2.8-1.5-2.8 1.5.5-3-2.2-2.1 3.1-.4z\" fill=\"#fff\"/></svg>", "살풀이": "<svg viewBox=\"0 0 24 24\"><defs><linearGradient id=\"bkbg_IDX\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffb26b\"/><stop offset=\"1\" stop-color=\"#ff5a1f\"/></linearGradient></defs><path d=\"M12 22c-4.6 0-7.5-3-7.5-6.9 0-4.1 3.4-6.2 4-10.3 2.3 1.6 3.5 3.5 3.5 5.8 1.1-1.1 1.7-2.3 1.7-4 3 2.3 5.8 5.3 5.8 8.6 0 3.9-2.9 6.8-7.5 6.8z\" fill=\"url(#bkbg_IDX)\"/><path d=\"M12 21c-1.9 0-3.1-1.2-3.1-2.9 0-1.8 1.5-2.8 1.8-4.6 1.4 1 2.4 2.3 2.4 3.6.5-.5.8-1 .8-1.8 1.2 1 2 2 2 3 0 1.6-1.4 2.7-3.9 2.7z\" fill=\"#fff3c4\"/></svg>", "무료": "<svg viewBox=\"0 0 24 24\"><defs><linearGradient id=\"bkbg_IDX\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#8ff0b4\"/><stop offset=\"1\" stop-color=\"#22b866\"/></linearGradient></defs><rect x=\"3\" y=\"10\" width=\"18\" height=\"11\" rx=\"2\" fill=\"url(#bkbg_IDX)\"/><rect x=\"2\" y=\"7\" width=\"20\" height=\"4.5\" rx=\"1.6\" fill=\"url(#bkbg_IDX)\"/><rect x=\"10.6\" y=\"7\" width=\"2.8\" height=\"14\" fill=\"#fff\" opacity=\".9\"/><path d=\"M12 7c-3 0-5.3-1-5.3-2.6S9.3 2.3 12 7zM12 7c3 0 5.3-1 5.3-2.6S14.7 2.3 12 7z\" fill=\"#fff\"/></svg>"}, FREE = 'https://free.bokggaebi.com/', n = 0;
  var css = '#bkb-ic{display:grid;grid-template-columns:repeat(5,1fr);gap:10px 2px;padding:12px 0 14px}'
   + '.bkb-it{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0;text-decoration:none!important}'
   + '.bkb-it b{font-size:12.5px;font-weight:600;color:#e6e6ea;line-height:1}'
   + '.bkb-t{position:relative;width:100%;max-width:62px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:radial-gradient(120% 100% at 50% 0%,#2c2a33,#141318);border:1px solid rgba(233,196,106,.45);box-shadow:0 4px 10px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.08)}'
   + '.bkb-t svg{width:30px;height:30px}'
   + '.bkb-t em{position:absolute;top:-5px;right:-5px;font-style:normal;font-size:10px;font-weight:800;background:#ff4d3d;color:#fff;width:18px;height:18px;border-radius:50%;display:flex;align-items:center;justify-content:center}'
   + '.bkb-on .bkb-t{border-color:#f3d27a;box-shadow:0 0 0 1px #f3d27a,0 0 12px rgba(243,210,122,.4)}.bkb-on b{color:#f3d27a}'
   + '#bkb-icr{display:none;position:absolute;left:0;right:0;top:100%;padding:4px 0 9px 20px;border-top:1px solid rgba(255,255,255,.06);box-shadow:0 8px 14px rgba(0,0,0,.5)}#bkb-icr.on{display:block}'
   + '#bkb-icr .rs{display:flex;gap:10px;overflow-x:auto;padding-right:44px;scrollbar-width:none}#bkb-icr .rs::-webkit-scrollbar{display:none}'
   + '#bkb-icr .bkb-it{flex:0 0 auto;gap:4px}#bkb-icr .bkb-t{max-width:none}#bkb-icr .bkb-it b{font-size:11px}'
   + '#bkb-icr .bkb-t{width:50px;height:34px;border-radius:10px}#bkb-icr .bkb-t svg{width:24px;height:24px}#bkb-icr .bkb-t em{width:15px;height:15px;font-size:9px}'
   + '#bkb-icr .fd{position:absolute;right:0;top:0;bottom:0;width:56px;background:linear-gradient(to right,rgba(17,17,20,0),#111114 55%);display:flex;align-items:center;justify-content:flex-end;padding-right:12px;pointer-events:none}'
   + '#bkb-icr .ar{pointer-events:auto;cursor:pointer;width:26px;height:26px;border-radius:50%;background:#2a2930;color:#fff;display:flex;align-items:center;justify-content:center;font-size:18px;line-height:1}'
   + '#bkb-cpb{display:none;margin-left:auto;margin-right:10px;background:#fee500;color:#191600!important;font-size:12.5px;font-weight:800;padding:6px 11px;border-radius:999px;text-decoration:none!important;box-shadow:0 0 10px rgba(254,229,0,.35);white-space:nowrap}#bkb-cpb.on{display:inline-block}'
   + 'html.bkb-icon div.sticky.top-0>nav{display:none!important}'
   + 'html.bkb-menu div.aspect-\\[4\\/5\\]>img.object-cover{object-position:50% 0%!important}';
  function links() { var m = {}, as = document.querySelectorAll('div.sticky.top-0 nav a');
    for (var i = 0; i < as.length; i++) m[as[i].textContent.trim()] = as[i].getAttribute('href'); return m; }
  function items(m) { var cur = new URLSearchParams(location.search).get('menu'), h = '';
    for (var i = 0; i < ORDER.length; i++) { var k = ORDER[i], href = k === '무료' ? FREE : m[k]; if (!href) continue;
      var on = cur && href.indexOf(cur) > -1 ? ' bkb-on' : '';
      h += '<a class="bkb-it' + on + '" href="' + href + '"><span class="bkb-t">' + ICON[k].replace(/bkbg_IDX/g, 'bkbg' + (++n)) + (k === '무료' ? '<em>N</em>' : '') + '</span><b>' + k + '</b></a>'; }
    return h; }
  /* 2026-12-04: 상단 가입 띠(GTM)는 처음 한 번만 회원 여부를 봐서, 회원 정보가 늦게 읽히면 '받기'로 굳음 → 회원 여부와 안 맞는 띠는 지워서 GTM이 다시 만들게 함 (작은 '쿠폰 받기' 버튼도 띠를 따라감) */
  var bkbMem = '';
  function memName() { if (bkbMem) return bkbMem; var ss = document.querySelectorAll('script');
    for (var i = 0; i < ss.length; i++) { var f = ss[i].textContent || ''; if (f.indexOf('currentMember') < 0) continue;
      var g = f.match(/currentMember\\?":\{\\?"name\\?":\\?"([^"\\]+)/); if (g) { bkbMem = g[1]; return bkbMem; } }
    return ''; }
  function fixBand() { try { var b = document.getElementById('bkb-chcard'); if (!b) return;
    var isJoin = b.tagName === 'A', mem = !!memName();
    if ((isJoin && mem) || (!isJoin && !mem)) b.remove(); } catch (e) { } }
  function put() {
    if (location.pathname !== '/') { document.documentElement.classList.remove('bkb-icon'); return; }
    var st = document.querySelector('div.sticky.top-0'); if (!st || !st.querySelector('nav a')) return;
    if (!document.getElementById('bkb-ic-css')) { var s = document.createElement('style'); s.id = 'bkb-ic-css'; s.textContent = css; document.head.appendChild(s); }
    var m = links(), key = location.search;
    var g = document.getElementById('bkb-ic');
    if (!g || g.getAttribute('data-k') !== key) { if (g) g.remove(); g = document.createElement('div'); g.id = 'bkb-ic'; g.setAttribute('data-k', key); g.innerHTML = items(m); }
    fixBand();
    var cc = document.getElementById('bkb-chcard'), after = cc || st;
    if (after.nextElementSibling !== g) after.parentNode.insertBefore(g, after.nextSibling);
    var r = document.getElementById('bkb-icr');
    if (!r || r.getAttribute('data-k') !== key) { if (r) r.remove(); r = document.createElement('div'); r.id = 'bkb-icr'; r.setAttribute('data-k', key);
      r.innerHTML = '<div class="rs">' + items(m) + '</div><span class="fd"><span class="ar">›</span></span>';
      r.querySelector('.ar').onclick = function () { r.querySelector('.rs').scrollBy({ left: 220, behavior: 'smooth' }); }; }
    if (r.parentNode !== st) st.appendChild(r);
    var bg = getComputedStyle(st).backgroundColor; r.style.background = bg; r.querySelector('.fd').style.background = 'linear-gradient(to right,rgba(0,0,0,0),' + bg + ' 55%)';
    var hd = st.querySelector('header'), c = document.getElementById('bkb-cpb');
    if (hd && !c) { c = document.createElement('a'); c.id = 'bkb-cpb'; c.textContent = '💬 쿠폰 받기'; hd.insertBefore(c, hd.lastElementChild); }
    if (c) { var hr = cc ? cc.getAttribute('href') : '/auth/kakao/start'; if (hr) { c.href = hr; c.style.removeProperty('display'); } else { c.removeAttribute('href'); c.style.setProperty('display', 'none', 'important'); } } /* 2026-12-03: 쿠폰 이미 받은 회원은 띠에 링크가 없어 404 나던 것 → 버튼 숨김 */
    document.documentElement.classList.add('bkb-icon');
    document.documentElement.classList.toggle('bkb-menu', !!new URLSearchParams(location.search).get('menu')); tick(); }
  function tick() { var st = document.querySelector('div.sticky.top-0'), g = document.getElementById('bkb-ic'), r = document.getElementById('bkb-icr'), c = document.getElementById('bkb-cpb'), cc = document.getElementById('bkb-chcard');
    if (!st || !g || !r) return; var hb = st.querySelector('header').getBoundingClientRect().bottom;
    r.classList.toggle('on', g.getBoundingClientRect().bottom < hb + 60);
    if (c) c.classList.toggle('on', !!cc && cc.getBoundingClientRect().bottom < hb); }
  window.addEventListener('scroll', tick, { passive: true });
  put(); setInterval(put, 700); })();

/* ===== 메뉴 화면 카드 가격 표시 (자동 맞춤) ===== */
(function () { if (window.__bkbPrice) return; window.__bkbPrice = 1;
  var st = document.createElement('style');
  st.textContent = '.bkb-pr{width:100%;margin-top:4px}.bkb-pr .l1{display:inline-flex;align-items:baseline;gap:4px;white-space:nowrap;font-size:14px}'
    + '.bkb-pr .pc{color:#ff5a5a;font-weight:800;font-size:.94em}.bkb-pr .dp{color:#fff;font-weight:800;font-size:1.04em}'
    + '.bkb-pr .op{color:#8a8a93;font-size:11.5px;margin-top:2px;white-space:nowrap}';
  document.head.appendChild(st);
  function won(n) { return Number(n).toLocaleString('ko-KR') + '원'; }
  function fit(box) { var l = box.querySelector('.l1'); if (!l) return; var fs = 14; l.style.fontSize = fs + 'px';
    while (l.offsetWidth > box.clientWidth && fs > 10) { fs -= 0.5; l.style.fontSize = fs + 'px'; } }
  function fitAll() { var b = document.querySelectorAll('.bkb-pr'); for (var i = 0; i < b.length; i++) fit(b[i]); }
  function get(id) {
    return fetch('/f/' + id, { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (t) {
      var o = (t.match(/originalPrice\\?"\s*:\s*([0-9]+)/) || [])[1], d = (t.match(/discountedPrice\\?"\s*:\s*([0-9]+)/) || [])[1];
      return { o: o == null ? null : +o, d: d == null ? null : +d }; }); }
  function html(v) { if (v.d == null && v.o == null) return '';
    var d = v.d != null ? v.d : v.o, o = v.o;
    if (!d) return '<div class="l1"><span class="dp">무료</span></div>';
    if (!o || o <= d) return '<div class="l1"><span class="dp">' + won(d) + '</span></div>';
    return '<div class="l1"><span class="pc">' + Math.round((1 - d / o) * 100) + '% 할인</span><span class="dp">' + won(d) + '</span></div><div class="op">정가 <s>' + won(o) + '</s></div>'; }
  function run() {
    if (location.pathname !== '/' || !new URLSearchParams(location.search).get('menu')) return;
    var ims = document.querySelectorAll('div.aspect-\\[4\\/5\\]>img.object-cover');
    for (var i = 0; i < ims.length; i++) { (function (a) {
      if (!a || a.getAttribute('data-bkbp')) return; var m = (a.getAttribute('href') || '').match(/\/f\/([^/?#]+)/); if (!m) return;
      var p = a.querySelector('p'); if (!p) return; a.setAttribute('data-bkbp', '1');
      var w = p.parentElement; w.style.flexDirection = 'column'; w.style.alignItems = 'flex-start'; w.style.justifyContent = 'center';
      get(m[1]).then(function (v) { var h = html(v); if (!h) return; var box = document.createElement('div'); box.className = 'bkb-pr'; box.innerHTML = h; w.appendChild(box); p.style.display = 'none'; box.style.marginTop = '0';
        var im = a.querySelector('div.aspect-\\[4\\/5\\]'); if (im) im.style.aspectRatio = '2 / 3'; fit(box); }).catch(function () {});
    })(ims[i].closest('a')); } }
  window.addEventListener('resize', fitAll);
  run(); setInterval(run, 800); })();

/* ── 회원 결제 화면: 쿠폰팩을 이메일보다 먼저 보여 주기 (2026-12-02) ──
   타이탄은 이메일이 들어가야 쿠폰을 결제 금액에 넣어 줌 → 그 전에도 쿠폰팩 상자를 미리 보여 주고,
   '할인 쿠폰' 칸을 '이메일' 칸 위로 올림. 이메일을 넣으면 기존 GTM 쿠폰 스크립트가 그대로 적용하고, 상자는 '적용 완료'로 바뀜. */
(function () {
  if (window.__bkbPackFirst) return; window.__bkbPackFirst = 1;
  var LS = window.localStorage;
  function g(k) { try { return LS.getItem(k); } catch (e) { return null; } }
  function member() {
    try { var a = document.querySelectorAll('script'); for (var i = 0; i < a.length; i++) { var c = a[i].textContent || ''; if (c.indexOf('currentMember') > -1 && /currentMember\\?"\s*:\s*\{\s*\\?"name\\?"\s*:\s*\\?"[^"\\]+/.test(c)) return true; } } catch (e) {}
    return false;
  }
  function heading(t) { var h = document.querySelectorAll('main h2'); for (var i = 0; i < h.length; i++) if ((h[i].textContent || '').trim() === t) return h[i]; return null; }
  function won(n) { return n.toLocaleString('ko-KR') + '원'; }
  function applied() {
    var s = document.querySelectorAll('main section'); for (var i = 0; i < s.length; i++) { var t = s[i].innerText || ''; if (t.indexOf('최종 결제금액') > -1) return t.indexOf('쿠폰 할인') > -1; } return false;
  }
  function finalPrice() {
    var s = document.querySelectorAll('main section'); for (var i = 0; i < s.length; i++) {
      var t = s[i].innerText || ''; if (t.indexOf('최종 결제금액') > -1) { var m = t.split('최종 결제금액')[1].match(/([\d,]+)\s*원/); if (m) return +m[1].replace(/,/g, ''); }
    } return 0;
  }
  function info() {
    var w; try { w = JSON.parse(g('bkb_welcome') || 'null'); } catch (e) { w = null; }
    if (!w || !w.issuedAt) return null;
    var end = (function(ts){var k=new Date(ts+7*864e5+9*36e5);return Date.UTC(k.getUTCFullYear(),k.getUTCMonth(),k.getUTCDate(),23,59,59)-9*36e5;})(w.issuedAt); if (Date.now() > end) return null;
    var d = new Date(end + 9 * 36e5), second = g('bkb_pack1_used') === '1';
    return { amt: second ? 2000 : 3000, second: second, until: (d.getUTCMonth() + 1) + '월 ' + d.getUTCDate() + '일' };
  }
  function clear() {
    var b = document.getElementById('bkbp-pre'); if (b) b.remove();
    var h = document.querySelectorAll('[data-bkb-hid]'); for (var i = 0; i < h.length; i++) { h[i].style.display = ''; h[i].removeAttribute('data-bkb-hid'); }
  }
  function hide(el) { if (el && !el.hasAttribute('data-bkb-hid')) { el.style.display = 'none'; el.setAttribute('data-bkb-hid', '1'); } }
  function run() {
    var em = document.querySelector('input[placeholder="name@example.com"]');
    if (!em) { clear(); return; } var isMem = member(); /* 2026-12-04: 비회원도 쿠폰 칸을 이메일 위로 */
    var es = em.closest('section'), ch = heading('할인 쿠폰'), cs = ch && ch.closest('section');
    if (!es || !cs || es.parentElement !== cs.parentElement) return;
    var p = es.parentElement;
    if (p.dataset.bkbOrd !== '1') {
      p.style.display = 'flex'; p.style.flexDirection = 'column';
      var kids = p.children; for (var i = 0; i < kids.length; i++) kids[i].style.order = String(i * 10);
      p.dataset.bkbOrd = '1';
    }
    var eo = parseInt(es.style.order || '0', 10) || 0; cs.style.order = String(eo - 5); var tmb = document.getElementById('bkb-timer'); if (tmb && tmb.parentElement === p) tmb.style.order = '-100'; /* 2026-12-03: 할인 띠가 늦게 끼어들어도 순서 유지 */
    if (!isMem) { var gb = document.getElementById('bkbg-ban'); if (gb && gb.parentElement !== cs) cs.insertBefore(gb, cs.firstChild); clear();
      /* 2026-12-31: 비회원에게도 쿠폰 코드 칸과 '적용' 버튼을 안 보임 (코드는 공개한 적 없음, 칸은 지우지 않고 숨기기만) */
      var ci = document.querySelector('input[placeholder="할인 쿠폰 코드"]'), cr = ci;
      while (cr && cr !== cs && !cr.querySelector('button')) cr = cr.parentElement;
      if (cr && cr !== cs && !cr.querySelector('#bkbg-box') && !cr.contains(ch)) hide(cr); else if (ci) hide(ci);
      return; }
    var I = info();
    if (!I) { clear(); if (!applied()) hide(cs); return; } /* 2026-12-31: 쓸 쿠폰이 없는 회원에게는 빈 코드 칸을 안 보임 */
    if (cs.hasAttribute('data-bkb-hid')) { cs.style.display = ''; cs.removeAttribute('data-bkb-hid'); }
    var ok = applied();
    hide(document.getElementById('bkb-pack'));
    hide(document.getElementById('bkb-hint'));
    for (var sib = ch.nextElementSibling; sib; sib = sib.nextElementSibling) if (sib.id !== 'bkbp-pre') hide(sib);
    if (ch.parentElement !== cs) for (var sib2 = ch.parentElement.nextElementSibling; sib2; sib2 = sib2.nextElementSibling) hide(sib2);
    var fp = finalPrice(), after = ok ? (fp ? won(fp) : '') : (fp > I.amt ? won(fp - I.amt) : '');
    var R = function (l, r, dim) { return '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;font-size:15px;color:' + (dim ? '#aaa' : '#222') + '"><span style="white-space:nowrap">' + l + '</span><span style="font-size:13px;color:#888;white-space:nowrap">' + r + '</span></div>'; };
    var html = '<div style="padding:14px 16px;background:#fff;border:1.5px dashed #f0c98a;border-radius:12px"><div style="font-size:16px;font-weight:800;color:#e0245e">🎁 복채 5,000원 쿠폰팩</div>' +
      (I.second ? R('✓ 첫 번째 풀이 <b>3,000원</b>', '사용 완료', 1) + R('✓ 두 번째 풀이 <b>2,000원</b>', '이번 결제에 적용')
                : R('✓ 첫 번째 풀이 <b>3,000원</b>', '이번 결제에 적용') + R('○ 두 번째 풀이 <b>2,000원</b>', '두 번째 결제 때')) +
      '<div style="margin-top:12px;padding-top:12px;border-top:1px solid #f0e6d6;font-size:14.5px;font-weight:800;color:#e0245e">⏰ ' + (I.second ? '' : '두 장 모두 ') + I.until + '까지만 쓸 수 있어요</div></div>' +
      (ok ? '<div style="margin-top:12px;text-align:center;font-size:15px;font-weight:800;color:#0a7a3d;background:#e8f8ee;border-radius:12px;padding:12px 10px">✓ 쿠폰 적용 완료' + (after ? ' · 지금 ' + after + '에 결제돼요' : '') + '</div>'
          : (after ? '<div id="bkbp-go" style="margin-top:12px;text-align:center;font-size:15px;font-weight:800;color:#191600;background:#fee500;border-radius:12px;padding:12px 10px;cursor:pointer">📧 아래에 이메일만 넣으면 지금 ' + after + '에 결제돼요</div>' : ''));
    var b = document.getElementById('bkbp-pre');
    if (!b) {
      b = document.createElement('div'); b.id = 'bkbp-pre';
      b.setAttribute('style', 'margin:12px 0 14px;padding:14px;background:#faf5ec;border:1px solid #ecd9b4;border-radius:16px');
      ch.parentNode.insertBefore(b, ch.nextSibling);
      b.addEventListener('click', function (e) { if (e.target.closest('#bkbp-go')) { var x = document.querySelector('input[placeholder="name@example.com"]'); if (x) { x.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(function () { try { x.focus(); } catch (er) {} }, 350); } } });
    }
    if (b.dataset.h !== html) { b.innerHTML = html; b.dataset.h = html; }
  }
  var q = 0; function sched() { if (q) return; q = setTimeout(function () { q = 0; try { run(); } catch (e) {} }, 150); }
  new MutationObserver(sched).observe(document.documentElement, { childList: true, subtree: true });
  setInterval(sched, 1000); sched();
})();

/* ── 카카오 가입 후 결제 화면 자동 복귀 (2026-12-02) ──
   가입 버튼(/auth/kakao/start?next=…)을 누를 때 돌아갈 주소를 기억해 두었다가,
   로그인 직후 사이트 첫 화면(/)에 떨어지면 그 주소로 되돌려 보냄. 5분 안에만 동작. */
(function () {
  if (window.__bkbRet) return; window.__bkbRet = 1;
  var KEY = 'bkb_ret', MAX = 5 * 60 * 1000;
  function get() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function del() { try { localStorage.removeItem(KEY); } catch (e) {} }
  function safe(u) { return typeof u === 'string' && u.charAt(0) === '/' && u.charAt(1) !== '/' && u.charAt(1) !== '\\'; }
  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href*="/auth/kakao/start"]') : null;
    if (!a) return;
    try {
      var u = new URL(a.getAttribute('href'), location.origin);
      var nx = u.searchParams.get('next');
      if (safe(nx) && nx.split('?')[0] !== '/') localStorage.setItem(KEY, JSON.stringify({ u: nx, t: Date.now() }));
    } catch (e) {}
  }, true);
  function isMember() {
    var s = document.querySelectorAll('script');
    for (var i = 0; i < s.length; i++) {
      var t = s[i].textContent || '';
      if (t.indexOf('currentMember') < 0) continue;
      if (/currentMember\\*"\s*:\s*\{/.test(t)) return true;
      if (/currentMember\\*"\s*:\s*null/.test(t)) return false;
    }
    return null;
  }
  var tries = 0;
  function check() {
    var r = get(); if (!r) return;
    if (!r.u || !safe(r.u) || Date.now() - r.t > MAX) { del(); return; }
    var m = isMember();
    if (m === null && tries++ < 5) { setTimeout(check, 500); return; }
    if (m !== true) return;                       // 아직 로그인 전이면 그대로 둠
    del();
    if (location.pathname === '/' && location.pathname + location.search !== r.u) { window.__bkbGoing = 1; location.replace(r.u); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', check); else check();
})();

/* ── 결제 화면 할인 띠 글자 키우기 (2026-12-02) ── */
(function () {
  if (document.getElementById('bkb-timer-size')) return;
  var s = document.createElement('style'); s.id = 'bkb-timer-size';
  s.textContent = '#bkb-timer{font-size:16px!important;padding:13px 14px!important}#bkb-left{font-size:15px!important}';
  (document.head || document.documentElement).appendChild(s);
})();

/* ── 로그아웃 상태에서는 "쿠폰팩이 주머니에 들어왔어요" 축하 팝업 안 띄우기 (2026-12-02) ── */
(function () {
  if (window.__bkbPnFix) return; window.__bkbPnFix = 1;
  function isMember() {
    var s = document.querySelectorAll('script');
    for (var i = 0; i < s.length; i++) {
      var t = s[i].textContent || '';
      if (t.indexOf('currentMember') < 0) continue;
      if (/currentMember\\*"\s*:\s*\{/.test(t)) return true;
      if (/currentMember\\*"\s*:\s*null/.test(t)) return false;
    }
    return null;
  }
  function run() {
    if (isMember() !== false) return;
    try { localStorage.removeItem('bkb_pack_new'); } catch (e) {}
    var el = document.getElementById('bkb-packnew'); if (el) el.remove();
  }
  run();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  new MutationObserver(function () { if (document.getElementById('bkb-packnew')) run(); })
    .observe(document.documentElement, { childList: true, subtree: true });
})();


/* ── 복깨비 앱(홈 화면 설치) + 오늘의 운세 (2026-12-03) ── */
(function () {
  if (window.__bkbApp) return; window.__bkbApp = 1;
  var BASE = 'https://bokggaebi.github.io/free/';
  var ORIGIN = location.origin;
  var UA = navigator.userAgent || '';
  var isKakao = /KAKAOTALK/i.test(UA);
  var isIOS = /iPhone|iPad|iPod/i.test(UA) || (/Macintosh/i.test(UA) && navigator.maxTouchPoints > 1); /* 2026-12-04: 아이패드(데스크톱 모드)도 */
  var isAndroid = /Android/i.test(UA);
  /* 인스타·페이스북·스레드·틱톡 등 앱 안 브라우저 */
  /* 2026-12-04: 네이버·밴드·다음·라인 앱 추가 + 아이폰에서 'Safari' 표시가 없는 화면(앱 안 화면)도 앱 안으로 봄 */
  var isInAppOther = !isKakao && (/Instagram|FBAN|FBAV|FB_IAB|FB4A|Barcelona|Threads|musical_ly|TikTok|Bytedance|trill|NAVER|BAND\/|DaumApps|DaumDevice|Line\/|; wv\)/i.test(UA) || (isIOS && !/Safari\//i.test(UA) && !window.navigator.standalone));
  var deferred = null;
  window.BKF_ICON = BASE + 'bkf_icon_b192.png';

  /* 1) 앱 설치 정보: 아이콘을 누르면 항상 첫 화면(/?app=1)으로 */
  try {
    if (!document.querySelector('link[rel="manifest"]')) {
      var mf = {
        name: '복깨비 사주', short_name: '복깨비', id: '/', start_url: ORIGIN + '/?app=1', scope: ORIGIN + '/',
        display: 'standalone', background_color: '#000000', theme_color: '#0b0a12',
        icons: [
          { src: BASE + 'bkf_icon_b192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: BASE + 'bkf_icon_b512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: BASE + 'bkf_icon_bmask512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      };
      var l = document.createElement('link'); l.rel = 'manifest';
      l.href = 'data:application/manifest+json,' + encodeURIComponent(JSON.stringify(mf));
      document.head.appendChild(l);
      var ai = document.createElement('link'); ai.rel = 'apple-touch-icon'; ai.setAttribute('sizes', '180x180'); ai.href = BASE + 'bkf_icon_b180.png'; document.head.appendChild(ai);
      /* 2026-12-04: 아이폰에서 홈 화면 아이콘이 사파리 탭이 아니라 '앱 창'으로 열리게 */
      [['apple-mobile-web-app-capable', 'yes'], ['mobile-web-app-capable', 'yes'], ['apple-mobile-web-app-status-bar-style', 'black']].forEach(function (m) { var e = document.createElement('meta'); e.name = m[0]; e.content = m[1]; document.head.appendChild(e); });
      var mt = document.createElement('meta'); mt.name = 'apple-mobile-web-app-title'; mt.content = '복깨비'; document.head.appendChild(mt);
    }
  } catch (e) { }
  /* 2026-12-03: 크롬이 보내는 '설치 가능' 신호 = 이 폰에 앱이 없음. 앱이 깔려 있으면 신호가 안 옴 */
  var installable = false;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferred = e; installable = true;
  });
  window.addEventListener('appinstalled', function () { deferred = null; installable = false; setInstalled(); });

  /* 앱으로 열었는지 판단 */
  var qs = new URLSearchParams(location.search);
  try { if (qs.get('app') === '1') sessionStorage.setItem('bkb_app', '1'); } catch (e) { }
  function inApp() {
    try {
      if (window.matchMedia('(display-mode: standalone)').matches || window.matchMedia('(display-mode: fullscreen)').matches) return true;
      if (window.matchMedia('(display-mode: minimal-ui)').matches) return true;
      if (window.navigator.standalone) return true;
      if ((document.referrer || '').indexOf('android-app://') === 0) return true;
      return sessionStorage.getItem('bkb_app') === '1';
    } catch (e) { return false; }
  }
  /* 2026-12-03: 이 기기에서 앱 설치를 마쳤는지 (크롬이 '설치됨'을 알려 줄 때 기록) */
  try { localStorage.removeItem('bkb_installed'); } catch (e) { } /* 예전 방식 기록 지우기 (앱을 지워도 남아서 잘못 판단했음) */
  function canSee() { return inApp(); }
  function unPulse() { var c = document.querySelector('[data-bkb-fcard] .bkb-fcard'); if (c) { c.classList.remove('bkb-pulse'); var tg = c.querySelector('.tg'); if (tg) tg.textContent = '매일 무료'; } }
  function setInstalled() { try { sessionStorage.removeItem('bkb_tapped'); } catch (e) { } unPulse(); var b = document.getElementById('bkb-sheet-bg'); if (b) b.remove(); }
  if (inApp()) { try { sessionStorage.removeItem('bkb_tapped'); } catch (e) { } }
  if (qs.get('app') === '1') { try { qs.delete('app'); history.replaceState(history.state, '', location.pathname + (qs.toString() ? '?' + qs : '') + location.hash); } catch (e) { } }

  /* 공통 스타일 */
  var css = '#bkb-sheet-bg{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:2147483000;display:flex;align-items:flex-end;justify-content:center}' +
    '#bkb-sheet{width:100%;max-width:480px;background:#fff7e8;border-radius:22px 22px 0 0;padding:22px 22px calc(22px + env(safe-area-inset-bottom));font-family:"Noto Sans KR",-apple-system,sans-serif;color:#2a1a08;box-sizing:border-box;word-break:keep-all}' +
    '#bkb-sheet .bd{display:inline-block;font-size:13px;font-weight:700;background:#ffe08a;color:#6b4a00;border-radius:8px;padding:3px 9px}' +
    '#bkb-sheet .ic{width:76px;height:76px;border-radius:18px;display:block;margin:14px 0 10px;box-shadow:0 6px 18px rgba(0,40,120,.25)}' +
    '#bkb-sheet h2{margin:0 0 8px;font-size:23px;line-height:1.4;font-weight:900}#bkb-sheet p{margin:0;font-size:15px;line-height:1.6;color:#6b5a44}' +
    '#bkb-sheet .go{display:block;width:100%;margin-top:18px;background:#e2522b;color:#fff;border:0;border-radius:14px;padding:16px;font-size:17px;font-weight:700;font-family:inherit;cursor:pointer}' +
    '#bkb-sheet .later{display:block;width:100%;margin-top:8px;background:none;border:0;color:#9a8a74;font-size:14px;padding:10px;font-family:inherit;cursor:pointer}' +
    '#bkb-sheet ol{margin:14px 0 0;padding-left:20px;font-size:15px;line-height:1.8;color:#2a1a08}#bkb-sheet ol b{color:#e2522b}' +
    '#bkb-page{position:fixed;inset:0;z-index:2147483100;background:#fff7e8;overflow-y:auto;font-family:"Noto Sans KR",-apple-system,sans-serif;color:#2a1a08;word-break:keep-all;-webkit-overflow-scrolling:touch}' +
    '#bkb-page .in{max-width:480px;margin:0 auto;padding:48px 24px calc(28px + env(safe-area-inset-bottom));box-sizing:border-box;min-height:100%;display:flex;flex-direction:column}' +
    '#bkb-page .top{display:flex;align-items:center;gap:16px}#bkb-page .top img{width:92px;height:92px;border-radius:22px;box-shadow:0 8px 22px rgba(0,40,120,.25)}' +
    '#bkb-page .top b{display:block;font-size:26px;font-weight:900}#bkb-page .top span{display:block;margin-top:4px;font-size:14px;color:#9a6a2a;font-weight:700}' +
    '#bkb-page .bd{display:inline-block;margin-top:26px;font-size:13px;font-weight:700;background:#ffe08a;color:#6b4a00;border-radius:8px;padding:3px 9px;align-self:flex-start}' +
    '#bkb-page h2{margin:10px 0 8px;font-size:24px;line-height:1.4;font-weight:900}#bkb-page p{margin:0;font-size:15px;line-height:1.6;color:#6b5a44}' +
    '#bkb-page .go{display:block;width:100%;margin-top:28px;background:#e2522b;color:#fff;border:0;border-radius:14px;padding:18px;font-size:19px;font-weight:800;font-family:inherit;cursor:pointer}' +
    '#bkb-page .later{display:block;width:100%;margin-top:8px;background:none;border:0;color:#9a8a74;font-size:14px;padding:10px;font-family:inherit;cursor:pointer}' +
    '#bkb-page ol{margin:22px 0 0;padding-left:20px;font-size:16px;line-height:1.9}#bkb-page ol b{color:#e2522b}' +
    '#bkb-fortune{position:fixed;inset:0;z-index:2147482000;overflow-y:auto;background:#0b0a12;-webkit-overflow-scrolling:touch}' +
    '.bkb-fcard{position:relative;display:block;aspect-ratio:9/16;width:100%;overflow:hidden;border-radius:.75rem;background:radial-gradient(circle at 50% 38%,#1d3c9a 0,#0d1640 55%,#070a1c 100%);text-decoration:none;color:#fff}' +
    '.bkb-fcard img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover}' +
    '.bkb-fcard .tg{display:none;position:absolute;left:50%;bottom:44px;transform:translateX(-50%);white-space:nowrap;z-index:2;font-size:11px;font-weight:700;background:#FEE500;color:#1a1300;border-radius:6px;padding:2px 7px}' +
    '.bkb-fcard .tx{position:absolute;left:0;right:0;bottom:0;padding:10px 10px 12px;background:linear-gradient(to top,rgba(0,0,0,.85),rgba(0,0,0,.4),transparent)}' +
    '@keyframes bkbPulse{0%,100%{box-shadow:0 0 0 0 rgba(254,229,0,.9)}50%{box-shadow:0 0 0 8px rgba(254,229,0,0)}}.bkb-fcard.bkb-pulse{animation:bkbPulse 1.2s ease-in-out infinite;outline:3px solid #FEE500;outline-offset:-3px}.bkb-fcard.bkb-pulse .tg{display:block}' +
    '.bkb-fcard .tx b{display:block;font-size:14px;line-height:1.35}.bkb-fcard .tx span{display:block;margin-top:4px;font-size:11px;line-height:1.35;color:rgba(255,255,255,.8)}';
  function addCss() { if (document.getElementById('bkb-app-css')) return; var s = document.createElement('style'); s.id = 'bkb-app-css'; s.textContent = css; (document.head || document.documentElement).appendChild(s); }

  /* 2) 설치 안내 창 */
  function closeSheet() { var b = document.getElementById('bkb-sheet-bg'); if (b) b.remove(); }
  function sheet(inner) {
    addCss(); closeSheet();
    var bg = document.createElement('div'); bg.id = 'bkb-sheet-bg';
    bg.innerHTML = '<div id="bkb-sheet"><span class="bd">매일 무료</span><img class="ic" src="' + BASE + 'bkf_icon_b192.png" alt="">' + inner + '<button class="later" data-x="1">나중에 할게요</button></div>';
    bg.addEventListener('click', function (e) { if (e.target === bg || e.target.closest('[data-x]')) closeSheet(); });
    document.body.appendChild(bg);
    quietPop();
    return bg;
  }
  /* 2026-12-03: 설치 팝업이 뜨면 첫 화면 이벤트 팝업(58% 할인)이 뒤에 겹치지 않게 — 이벤트 팝업 자체의 '닫기'를 대신 눌러 줌(이번 방문만, 다음 방문엔 다시 뜸) */
  function quietPop() {
    var n = 0;
    (function go() {
      var p = document.getElementById('bkb-pop');
      if (p) {
        var c = [].slice.call(p.querySelectorAll('button,a,[data-x],span,div')).filter(function (x) { return (x.textContent || '').trim() === '닫기' && !x.children.length; })[0];
        if (c) { c.click(); return; }
      }
      if (n++ < 20) setTimeout(go, 400);
    })();
  }
  var HEAD = '<h2>오늘 내 운의 흐름,<br>매일 무료로 챙겨요</h2><p>연애·재물·일·건강, 내 사주로 읽는 하루 점수.<br>복깨비 앱을 설치하면 매일 바로 열려요.</p>';
  var BTN = '앱 설치하고 무료 운세 보기';
  var GUIDE_IOS = '<ol><li>화면 아래 <b>공유 버튼</b>(네모에 위쪽 화살표)을 누르세요</li><li><b>홈 화면에 추가</b>를 누르세요</li><li>홈 화면의 <b>복깨비</b> 아이콘으로 열면 오늘의 운세가 보여요</li></ol>';
  var GUIDE_AND = '<ol><li>브라우저 오른쪽 위나 아래의 <b>메뉴(⋮ 또는 ≡)</b>를 누르세요</li><li><b>앱 설치</b> 또는 <b>홈 화면에 추가</b>를 누르세요</li><li>홈 화면의 <b>복깨비</b> 아이콘으로 열면 오늘의 운세가 보여요</li></ol>';
  function tapped() { try { return sessionStorage.getItem('bkb_tapped') === '1'; } catch (e) { return false; } }
  function doPrompt(onFail) {
    var tries = 0;
    (function go() {
      if (deferred) { var d = deferred; deferred = null; try { d.prompt(); closeSheet(); if (d.userChoice) d.userChoice.then(function (r) { if (r && r.outcome === 'accepted') { installable = false; setInstalled(); } }); } catch (e) { onFail(); } return; }
      if (tries++ < 8) { setTimeout(go, 250); return; }
      onFail();
    })();
  }
  var GUIDE_OUT = '<ol><li>화면 오른쪽 위 <b>⋯</b> 버튼을 누르세요</li><li><b>외부 브라우저로 열기</b>(또는 Chrome·Safari로 열기)를 누르세요</li><li>열린 화면에서 <b>오늘의 운세</b>를 다시 눌러 주세요</li></ol>';
  var TAP_URL = ORIGIN + '/?bkf=tap';
  function showInstall() {
    /* 카톡: 팝업 없이 바로 크롬으로 → 크롬에서 안내 팝업 */
    if (isKakao) { location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(TAP_URL); return; }
    /* 인스타·페이스북·스레드·틱톡 등 */
    if (isInAppOther) {
      /* 2026-12-04: 바깥 브라우저(안드로이드=크롬, 아이폰=사파리)로 바로 넘기기 → 안 넘어가면 글 안내 대신 메뉴 옆 노란 말풍선 하나 */
      try {
        if (isAndroid) location.href = 'intent://' + TAP_URL.replace(/^https?:\/\//, '') + '#Intent;scheme=https;package=com.android.chrome;end';
        else location.href = 'x-safari-' + TAP_URL;
      } catch (e) { }
      setTimeout(function () { if (document.visibilityState === 'visible') menuTip(); }, 1500);
      return;
    }
    /* 크롬·삼성인터넷·사파리: 안내 팝업 → 버튼 → 설치 창 */
    var bg = sheet(HEAD + '<button class="go" data-go="1">' + BTN + '</button>');
    bg.querySelector('[data-go]').onclick = function () {
      var btn = this;
      if (isIOS) { closeSheet(); shareTip(); return; } /* 2026-12-04: 글 안내 3줄 대신 공유 버튼 옆 노란 말풍선 */
      doPrompt(function () { closeSheet(); showFortuneNow(); }); /* 2026-12-03: 설치 창을 못 띄우면(이미 설치됨 등) 글 안내 대신 바로 운세 */
    };
  }
  /* 2-1) 카톡에서 넘어온 손님: 첫 화면 대신 설치 전용 화면 */
  function closePage() { var p = document.getElementById('bkb-page'); if (p) p.remove(); document.documentElement.style.overflow = ''; }
  function installPage() {
    addCss(); closePage();
    var pg = document.createElement('div'); pg.id = 'bkb-page';
    pg.innerHTML = '<div class="in"><div class="top"><img src="' + BASE + 'bkf_icon_b192.png" alt=""><div><b>복깨비</b><span>복깨비 사주 · 오늘의 운세</span></div></div>' +
      '<span class="bd">매일 무료</span>' + HEAD.replace('<h2>', '<h2>') +
      '<div class="act"><button class="go" data-go="1">' + BTN + '</button></div><button class="later" data-x="1">나중에 할게요</button></div>';
    document.body.appendChild(pg);
    document.documentElement.style.overflow = 'hidden';
    pg.querySelector('[data-x]').onclick = closePage;
    var act = pg.querySelector('.act');
    pg.querySelector('[data-go]').onclick = function () {
      if (isIOS) { closePage(); shareTip(); return; }
      var tries = 0;
      (function go() {
        if (deferred) {
          var d = deferred; deferred = null;
          try {
            d.prompt();
            if (d.userChoice) d.userChoice.then(function (r) {
              if (r && r.outcome === 'accepted') act.innerHTML = '<p style="margin-top:24px;font-size:17px;color:#2a1a08"><b>설치 완료!</b><br>홈 화면에 생긴 <b>복깨비</b> 아이콘을 눌러 열어 주세요.</p>';
            });
          } catch (e) { act.innerHTML = GUIDE_AND; }
          return;
        }
        if (tries++ < 8) { setTimeout(go, 250); return; }
        act.innerHTML = GUIDE_AND;
      })();
    };
  }
  /* 2026-12-04: 노란 말풍선 (글 따라 하기 안내 대신) — 아이폰 공유 버튼 / 앱 안 화면 메뉴를 가리킴 */
  var tipCss = '#bkb-tip-bg{position:fixed;inset:0;z-index:2147483200;background:rgba(0,0,0,.45)}' +
    '#bkb-tip{position:fixed;z-index:2147483300;background:#FEE500;color:#191600;font:800 16px/1.4 "Noto Sans KR",-apple-system,sans-serif;border-radius:14px;padding:11px 15px;box-shadow:0 6px 20px rgba(0,0,0,.45);white-space:nowrap;word-break:keep-all}' +
    '#bkb-tip b{font-weight:900}#bkb-tip:after{content:"";position:absolute;border:9px solid transparent}' +
    '#bkb-tip.down{left:50%;bottom:calc(16px + env(safe-area-inset-bottom));transform:translateX(-50%)}#bkb-tip.down:after{left:50%;bottom:-17px;transform:translateX(-50%);border-top-color:#FEE500}' +
    '#bkb-tip.up{right:10px;top:calc(10px + env(safe-area-inset-top))}#bkb-tip.up:after{right:16px;top:-17px;border-bottom-color:#FEE500}' +
    '@keyframes bkbTip{0%,100%{margin-top:0;margin-bottom:0}50%{margin-top:4px;margin-bottom:4px}}#bkb-tip{animation:bkbTip 1.2s ease-in-out infinite}';
  function tip(html, pos) {
    if (!document.getElementById('bkb-tip-css')) { var s = document.createElement('style'); s.id = 'bkb-tip-css'; s.textContent = tipCss; (document.head || document.documentElement).appendChild(s); }
    var ob = document.getElementById('bkb-tip-bg'); if (ob) ob.remove(); var ot = document.getElementById('bkb-tip'); if (ot) ot.remove();
    var bg = document.createElement('div'); bg.id = 'bkb-tip-bg';
    var t = document.createElement('div'); t.id = 'bkb-tip'; t.className = pos; t.innerHTML = html;
    function off() { bg.remove(); t.remove(); }
    bg.onclick = off; t.onclick = off;
    document.body.appendChild(bg); document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) off(); }, 25000);
  }
  function shareTip() {
    var top = /CriOS|EdgiOS|FxiOS|iPad|Macintosh/i.test(UA); /* 아이폰 크롬 등·아이패드는 공유 버튼이 위쪽 */
    tip('여기 <b>⬆</b> 누르고 → <b>홈 화면에 추가</b>', top ? 'up' : 'down');
  }
  function menuTip() {
    tip((isIOS ? '<b>⋯</b> 누르고 → <b>Safari로 열기</b>' : '<b>⋮</b> 누르고 → <b>다른 브라우저로 열기</b>'), 'up');
  }
  function showDone() {
    sheet('<h2>설치 완료!</h2><p>홈 화면에 생긴 <b>복깨비</b> 아이콘을 눌러 열어 주세요.<br>첫 화면의 <b>오늘의 운세</b>에서 매일 무료로 볼 수 있어요.</p>');
  }

  /* 3) 오늘의 운세 화면 (앱 안에서만) */
  var loading = false;
  function loadFortune(cb) {
    if (window.BKFUI) return cb();
    if (loading) return; loading = true;
    var s = document.createElement('script'); s.src = BASE + 'bkf_fortune.js?v=1';
    s.onload = function () { loading = false; cb(); }; s.onerror = function () { loading = false; };
    document.head.appendChild(s);
  }
  function closeFortune() {
    var f = document.getElementById('bkb-fortune'); if (f) f.remove();
    document.documentElement.style.overflow = '';
  }
  window.BKF_CLOSE = function () {
    if (history.state && history.state.bkf) history.back(); else closeFortune();
  };
  function openFortune(push, waitN) {
    if (canSee()) { showFortuneNow(push); return; }
    /* 카톡·인스타 등 앱 안 브라우저, 아이폰: 크롬 신호를 받을 수 없으니 기존대로 */
    if (isKakao || isInAppOther || isIOS) { showInstall(); return; }
    /* 크롬·삼성 인터넷·PC: '설치 가능' 신호가 있으면 설치 팝업, 없으면(이미 설치됨) 바로 운세 — 신호가 늦게 올 수 있어 최대 1.5초 기다림 */
    var n = 0;
    (function wait() {
      if (installable) { showInstall(); return; }
      if (n++ < (waitN || 6)) { setTimeout(wait, 250); return; }
      showFortuneNow(push);
    })();
  }
  function showFortuneNow(push) {
    addCss(); unPulse(); try { sessionStorage.removeItem('bkb_tapped'); } catch (e) { }
    loadFortune(function () {
      if (document.getElementById('bkb-fortune')) return;
      var box = document.createElement('div'); box.id = 'bkb-fortune';
      var root = document.createElement('div'); box.appendChild(root);
      document.body.appendChild(box);
      document.documentElement.style.overflow = 'hidden';
      if (push) { try { history.pushState({ bkf: 1 }, '', location.pathname + location.search); } catch (e) { } }
      window.BKFUI.mount(root);
    });
  }
  window.addEventListener('popstate', function () { if (document.getElementById('bkb-fortune')) closeFortune(); });
  window.bkbOpenFortune = function () { openFortune(true); };

  /* 4) 첫 화면 무료 메뉴 맨 앞에 '오늘의 운세' 카드 */
  function addCard() {
    if (location.pathname !== '/') return;
    var ps = document.querySelectorAll('a p');
    for (var i = 0; i < ps.length; i++) {
      if (ps[i].textContent.trim() !== '무료') continue;
      var a = ps[i].closest('a'), slide = a && a.parentElement, track = slide && slide.parentElement;
      if (!track || track.querySelector('[data-bkb-fcard]')) continue;
      addCss();
      var ns = document.createElement('div');
      ns.className = slide.className; ns.setAttribute('data-bkb-fcard', '1');
      ns.innerHTML = '<a class="bkb-fcard" href="/?bkf=1"><span class="tg">매일 무료</span><img src="' + BASE + 'bkf_today_cover.webp" alt="오늘의 운세 — 앱 설치하면 매일 무료예요"><div class="tx"><b>오늘 내 점수는 몇 점?</b></div></a>';
      ns.querySelector('a').addEventListener('click', function (e) { e.preventDefault(); openFortune(true); });
      if (tapped() && !canSee()) { addCss(); var fa = ns.querySelector('.bkb-fcard'); fa.classList.add('bkb-pulse'); fa.querySelector('.tg').textContent = '여기를 눌러 주세요'; }
      track.insertBefore(ns, track.firstChild);
    }
  }

  /* 5) 주소로 들어온 경우 (/?bkf=1 운세, /?bkf=install 설치 안내) */
  function fromUrl() {
    var v = new URLSearchParams(location.search).get('bkf');
    if (!v) return;
    try { var q = new URLSearchParams(location.search); q.delete('bkf'); history.replaceState(history.state, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash); } catch (e) { }
    if (v === 'install' || v === 'tap') { if (canSee()) { openFortune(false); return; } try { sessionStorage.setItem('bkb_tapped', '1'); } catch (e) { } if (isKakao || isInAppOther) { highlight(); return; } openFortune(false, 16); } /* 카톡에서 넘어온 직후엔 크롬 신호가 늦을 수 있어 최대 4초 기다림 */
    else openFortune(false);
  }

  function highlight() {
    var n = 0;
    (function f() {
      var c = document.querySelector('[data-bkb-fcard] .bkb-fcard');
      if (!c) { if (n++ < 20) setTimeout(f, 300); return; }
      addCss();
      c.classList.add('bkb-pulse');
      var tg = c.querySelector('.tg'); if (tg) tg.textContent = '여기를 눌러 주세요';
      c.scrollIntoView({ block: 'center', behavior: 'smooth' });
    })();
  }
  function start() {
    addCard(); fromUrl();
    var t = null;
    new MutationObserver(function () { if (t) return; t = setTimeout(function () { t = null; addCard(); }, 300); })
      .observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* ── 결제 화면 할인 띠: 접은 폴드폰 등 좁은 화면에서 페이지가 옆으로 밀리지 않게 (2026-12-03) ──
   어제 키운 글자(16px)가 한 줄을 고집해 페이지를 417px로 밀어냄 → 폭에 맞춰 조금 줄고, 좁으면 두 줄 */
(function () {
  if (document.getElementById('bkb-timer-fit')) return;
  var s = document.createElement('style'); s.id = 'bkb-timer-fit';
  s.textContent = '#bkb-timer#bkb-timer{font-size:clamp(13px,4.2vw,16px)!important;flex-wrap:wrap;gap:4px 8px}' +
    '#bkb-timer#bkb-timer>span:first-child{min-width:0}#bkb-left#bkb-left{font-size:clamp(12px,3.9vw,15px)!important;white-space:nowrap}';
  (document.head || document.documentElement).appendChild(s);
})();

/* ── 나갈 때 잡는 팝업: 쿠폰 적용 전·후 상관없이 같은 금액·같은 마감 안내 (2026-12-03) ──
   쿠폰팩 있는 회원 = "할인 받은 (상품 할인 + 쿠폰)원" + "⏰ ○월 ○일이 지나면 쿠폰팩 5,000원이 모두 사라져요" */
(function () {
  if (window.__bkbExitFix) return; window.__bkbExitFix = 1;
  function isMember() {
    var s = document.querySelectorAll('script');
    for (var i = 0; i < s.length; i++) {
      var t = s[i].textContent || '';
      if (t.indexOf('currentMember') < 0) continue;
      if (/currentMember\\*"\s*:\s*\{/.test(t)) return true;
      if (/currentMember\\*"\s*:\s*null/.test(t)) return false;
    }
    return null;
  }
  function pack() {
    try {
      var w = JSON.parse(localStorage.getItem('bkb_welcome') || 'null'); if (!w || !w.issuedAt) return null;
      var d = new Date((function(ts){var k=new Date(ts+7*864e5+9*36e5);return Date.UTC(k.getUTCFullYear(),k.getUTCMonth(),k.getUTCDate(),23,59,59)-9*36e5;})(w.issuedAt)); if (d.getTime() < Date.now()) return null;
      return { dl: d, second: localStorage.getItem('bkb_pack1_used') === '1' };
    } catch (e) { return null; }
  }
  function leaves() { var m = document.querySelector('main'); return m ? m.querySelectorAll('*') : []; }
  function discounts() {
    var a = leaves(), n = 0;
    for (var i = 0; i < a.length; i++) { if (a[i].children.length) continue; var t = (a[i].textContent || '').replace(/\s/g, ''); if (/^-[\d,]+원$/.test(t)) n += parseInt(t.replace(/[^\d]/g, ''), 10); }
    return n;
  }
  function applied() { var a = leaves(); for (var i = 0; i < a.length; i++) if (!a[i].children.length && (a[i].textContent || '').indexOf('복채 쿠폰팩 · ') > -1) return true; return false; }
  function fix(e) {
    if (e.getAttribute('data-bkb-fixed')) return;
    var p = pack(); if (!p || isMember() === false) return;
    var amt = p.second ? 2000 : 3000;
    var total = discounts() + (applied() ? 0 : amt);
    var sp = e.querySelector('span[style*="ff3d7f"]'); if (sp && total > 0) sp.textContent = total.toLocaleString() + '원';
    var box = '<div style="margin-top:12px;background:#fff4f8;border-radius:10px;padding:10px 8px;font-size:12.5px;font-weight:700;color:#d6336c;line-height:1.5">⏰ ' +
      (p.dl.getMonth() + 1) + '월 ' + p.dl.getDate() + '일이 지나면<br>쿠폰팩 5,000원이 모두 사라져요</div>';
    var stay = e.querySelector('#bkb-stay');
    if (stay) {
      var prev = stay.previousElementSibling;
      if (prev && /지나면|할인된 가격 그대로/.test(prev.textContent || '')) prev.outerHTML = box;
      else stay.insertAdjacentHTML('beforebegin', box);
    }
    e.setAttribute('data-bkb-fixed', '1');
  }
  new MutationObserver(function () { var e = document.getElementById('bkb-exit'); if (e) fix(e); })
    .observe(document.documentElement, { childList: true, subtree: true });
})();

/* 카카오 이메일 → 결제 화면 이메일 기억 칸(bkb_email)으로 옮기기 — 채널 확인 서버가 10분짜리 쿠키(bkb_em)로 넘겨 줌, 읽으면 바로 지움 */
(function(){
  try{
    var m=document.cookie.match(/(?:^|;\s*)bkb_em=([^;]+)/); if(!m) return;
    var v=''; try{v=decodeURIComponent(m[1]).trim()}catch(e){}
    document.cookie='bkb_em=; Domain=bokggaebi.com; Path=/; Max-Age=0; Secure; SameSite=Lax';
    if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && !localStorage.getItem('bkb_email')) localStorage.setItem('bkb_email',v);
  }catch(e){}
})();

/* ☰ 메뉴 '무료' 목록 맨 위에 '오늘의 운세' 한 줄 (2026-12-03) — 누르면 /?bkf=1 → 앱이 아니면 설치 팝업, 앱이면 운세 화면 */
(function () {
  if (window.__bkbMenuToday) return; window.__bkbMenuToday = 1;
  function add() {
    var d = document.querySelector('[role=dialog]'); if (!d) return;
    var bs = d.querySelectorAll('button[aria-expanded]');
    for (var i = 0; i < bs.length; i++) {
      if ((bs[i].textContent || '').trim() !== '무료') continue;
      var ul = bs[i].parentElement && bs[i].parentElement.querySelector('ul');
      if (!ul || ul.querySelector('[data-bkb-today]')) return;
      var ref = ul.querySelector('a');
      var li = document.createElement('li'); li.setAttribute('data-bkb-today', '1');
      var a = document.createElement('a');
      a.className = ref ? ref.className : 'block py-2 text-[15px]';
      a.href = '/?bkf=1';
      a.innerHTML = '오늘의 운세 <span style="font-size:11px;font-weight:800;background:#FEE500;color:#1a1300;border-radius:5px;padding:1px 6px;margin-left:4px;vertical-align:1px">매일 무료</span>';
      li.appendChild(a); ul.insertBefore(li, ul.firstChild);
    }
  }
  new MutationObserver(add).observe(document.documentElement, { childList: true, subtree: true });
  add();
})();

/* ── 결제 화면 '나가기' 갇힘 방지 (2026-12-04) ──
   결제 화면이 새로 열린 경우(카카오 가입·채널 확인 후 돌아옴, 새로고침)에 뒤로 가기·'나갈래요'를 눌러도
   결제 화면이 다시 열려 갇히던 문제. 원인: 뒤로 가기 팝업용 가짜 방문 기록(bkbGuard)을 끼워 넣으면 사이트가 결제 화면을 다시 불러옴.
   → 새로 열린 결제 화면에서만: 가짜 기록은 넣지 않고, '나갈래요'와 뒤로 가기는 이전 단계(상세 안내)로 확실히 보냄.
   사이트 안에서 단계를 따라온 평소 흐름은 예전 그대로(뒤로 가기 팝업 한 번). (2026-12-04 사용자 지적으로 범위 좁힘) */
(function () {
  if (window.__bkbLeaveFix) return; window.__bkbLeaveFix = 1;
  var OUT = /[?&]step=step_outro/;
  function overlay() { return location.pathname + '?step=step_overlay'; }
  var direct = OUT.test(location.search); /* 결제 화면을 새로 연 경우 */
  try {
    var bo = JSON.parse(sessionStorage.getItem('bkb_back_out') || 'null');
    sessionStorage.removeItem('bkb_back_out');
    if (direct && bo && bo.p === location.pathname && Date.now() - bo.t < 8000) { location.replace(overlay()); return; }
  } catch (e) { }
  try {
    var op = history.pushState;
    history.pushState = function (s) { if (direct && s && s.bkbGuard) return; return op.apply(history, arguments); }; /* 새로 열린 결제 화면에서만 막음 — 평소 흐름은 예전 그대로 */
  } catch (e) { }
  window.addEventListener('popstate', function () {
    if (direct && OUT.test(location.search)) {
      try { sessionStorage.setItem('bkb_back_out', JSON.stringify({ p: location.pathname, t: Date.now() })); } catch (e) { }
      location.replace(overlay());
    }
  });
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('#bkb-leave') : null;
    if (!b || !direct || !OUT.test(location.search)) return; /* 평소 흐름은 예전 '나갈래요' 그대로 */
    e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    var x = document.getElementById('bkb-exit'); if (x) x.remove();
    location.href = overlay();
  }, true);
})();

/* ── 첫 화면 회원 추천 칸 "○○대 남성에게 추천하는 사주예요" 글자 키우고 주황 바탕으로 (2026-12-04 사용자 요청: 너무 작고 안 띈다) ──
   GTM이 만드는 분홍 칸(글자 12px)을 GTM은 건드리지 않고 덮어씀: 16px 굵게, 주황 바탕 + 흰 글자 */
(function () {
  if (document.getElementById('bkb-recchip')) return;
  var s = document.createElement('style'); s.id = 'bkb-recchip';
  s.textContent = 'div[style*="rgba(255,0,136,.08)"][style*="font-size:12px"]{font-size:16px!important;font-weight:700!important;padding:7px 12px!important;border-radius:8px!important;background:#ff7a1a!important;color:#fff!important}';
  (document.head || document.documentElement).appendChild(s);
})();

/* ── 첫 화면 카드 가격 자동 맞춤 (2026-12-04) ──
 * 화면 꾸미기에서 카드 제목·부제에 손으로 쓴 "58% 할인 ○○원 / 정가 ○○원"을
 * 판매상품관리의 실제 가격(페이지에 함께 오는 상품 정보)으로 맞춰 보여 줌. 타이탄 설정은 건드리지 않음. */
(function () {
  if (window.__bkbCardPrice) return; window.__bkbCardPrice = 1;
  var PR = null;
  function load() {
    if (PR && Object.keys(PR).length) return PR;
    PR = {};
    try {
      var ss = document.scripts, s = '';
      for (var i = 0; i < ss.length; i++) { var t = ss[i].textContent || ''; if (t.indexOf('discountedPrice') > -1) s += t; }
      s = s.replace(/\\\\"/g, '"').replace(/\\"/g, '"');
      var re = /"id":"(c[a-z0-9]{24})"[^{}]*?"originalPrice":(\d+),"discountedPrice":(\d+)/g, m;
      while ((m = re.exec(s))) PR[m[1]] = [+m[2], +m[3]];
    } catch (e) {}
    return PR;
  }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '원'; }
  function strike(s) { var o = ''; for (var i = 0; i < s.length; i++) o += s.charAt(i) + '̶'; return o; }
  function fix() {
    if (location.pathname !== '/') return;
    var P = load(), as = document.querySelectorAll('a[href*="/f/"]');
    for (var i = 0; i < as.length; i++) {
      var a = as[i]; if ((a.className || '').indexOf('aspect-[9/16]') < 0) continue;
      var id = (/\/f\/([a-z0-9]+)/.exec(a.getAttribute('href') || '') || [])[1], p = P[id];
      if (!p || !p[0] || !p[1] || p[1] >= p[0]) continue;
      var pct = Math.round((1 - p[1] / p[0]) * 100), ps = a.querySelectorAll('p');
      for (var j = 0; j < ps.length; j++) {
        var el = ps[j], t = el.textContent, v = null;
        if (el.children.length) continue;
        if (/^\d+% 할인 [\d,]+원$/.test(t)) v = pct + '% 할인 ' + fmt(p[1]);
        else if (/^정가 /.test(t) && /\d/.test(t)) v = '정가 ' + strike(fmt(p[0]));
        if (v && t !== v) el.textContent = v;
      }
    }
  }
  var tm = null;
  function later() { if (tm) return; tm = setTimeout(function () { tm = null; fix(); }, 150); }
  fix();
  try { new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
  var n = 0, iv = setInterval(function () { fix(); if (++n > 20) clearInterval(iv); }, 1000);
})();

/* ── 로고 30% 키우기 + 가입 쿠폰 띠 바탕을 아이콘 칸과 같은 짙은 그레이로 (2026-12-04) ── */
(function () {
  if (document.getElementById('bkb-logoband')) return;
  var st = document.createElement('style'); st.id = 'bkb-logoband';
  st.textContent =
    'header a img[src*="28ef7fc8"]{height:34px!important;width:auto!important;max-height:none!important}' +
    '#bkb-chcard{background:radial-gradient(120% 100% at 50% 0%,#2c2a33,#141318)!important;background-image:radial-gradient(120% 100% at 50% 0%,#2c2a33,#141318)!important}';
  (document.head || document.documentElement).appendChild(st);
})();

/* ── 처음 온 손님(이름·생년월일 입력 전) 추천 칸 "처음이라면 이 사주부터" (2026-12-04) ──
 * 이름을 넣은 손님은 GTM 'bkb-greet'(○○ 님에게 딱 맞는 사주)가 나오므로 이 칸은 안 보임.
 * 상품 순서: 20대 여성·남성 추천을 섞은 젊은층 위주. 카드는 첫 화면에 있는 카드를 복사(가격 자동 맞춤 그대로 적용). */
(function () {
  if (window.__bkbGuestRec) return; window.__bkbGuestRec = 1;
  var ID = 'bkb-greet2';
  var LIST = ['cmvhyv8g8000808i8njt9d809', 'cmvhz6dgy000f08i89dv3us6a', 'cmw953mks000j08jmk7cuxpdo', 'cmvewiuh8001406l5xo8nrnnt',
    'cmvhqytpa000202phayvaoly6', 'cmvhrduqq000302qhzwgv5ozg', 'cmvhrh9nt000k08l61nafv7w3', 'cmvgvg0nu000o08lfn8n8xiq3'];
  // 솔로탈출 · 썸 · 속마음 · 재회 · 궁합 · 이직취업운 · 합격 · 재물
  function hasName() {
    try {
      var g = JSON.parse(localStorage.getItem('funnel-progress') || 'null'); if (!g) return false;
      for (var k in g) { var h = g[k]; if (h && h.formData && h.formData.name && String(h.formData.name).trim()) return true; }
    } catch (e) {}
    return false;
  }
  function run() {
    if (location.pathname !== '/') return;
    var mine = document.getElementById(ID);
    if (hasName() || document.getElementById('bkb-greet')) { if (mine) mine.remove(); return; }
    if (mine) return;
    var sec = document.querySelector('section.space-y-10'); if (!sec || !sec.firstElementChild) return;
    var cards = [];
    for (var i = 0; i < LIST.length; i++) {
      var as = sec.querySelectorAll('a[href*="/f/' + LIST[i] + '"]');
      for (var j = 0; j < as.length; j++) {
        var a = as[j], w = a.closest('[class*="basis-"]');
        if (w && a.querySelector('img') && /원/.test(a.innerText)) { cards.push(w.cloneNode(true)); break; }
      }
    }
    if (cards.length < 4) return;
    var b = document.createElement('div'); b.id = ID;
    b.innerHTML = '<div style="display:flex;align-items:center;gap:6px;margin-bottom:12px"><span style="font-size:20px">🔥</span>' +
      '<h2 style="font-size:19px;font-weight:800;margin:0;line-height:1.3">처음이라면 이 사주부터</h2></div>' +
      '<div class="bkb-row" style="display:flex;overflow-x:auto;scroll-snap-type:x mandatory;margin-left:-12px;-webkit-overflow-scrolling:touch;scrollbar-width:none"></div>';
    var row = b.querySelector('.bkb-row');
    for (var c = 0; c < cards.length; c++) { cards[c].style.scrollSnapAlign = 'start'; row.appendChild(cards[c]); }
    sec.insertBefore(b, sec.firstElementChild.nextSibling);
  }
  var n = 0, iv = setInterval(function () { try { run(); } catch (e) {} if (++n > 40) clearInterval(iv); }, 300);
  var busy = false;
  try {
    new MutationObserver(function () {
      if (busy) return; busy = true;
      setTimeout(function () { busy = false; try { run(); } catch (e) {} }, 400);
    }).observe(document.body, { childList: true, subtree: true });
  } catch (e) {}
})();


/* ── 첫 화면 무료 카드: '무료' 가격 줄 숨기고 그 자리에 소제목(작은 글씨) (2026-12-05) ── */
(function () {
  if (window.__bkbFreeCardTxt) return; window.__bkbFreeCardTxt = 1;
  var IDS = ['cmwzrrm9n000207jjljpi18x7', 'cmwzrv84l000708l2v9gzmqaq', 'cmwzrses8000607jjm8zqmxpl', 'cmwzrsmmx000207jvbg5jsqkr',
    'cmwzrsugd000707jvara54fc1', 'cmwzrtl5g000b07jjub2bgnyt', 'cmwzrtszs000g07jjw92t6k33', 'cmwzru0uh000308l2h6fv6aiw',
    'cmwzru8oc000l07jjvypfhxx7', 'cmwzrugif000c07jv4gu7d9as'];
  function fix() {
    for (var k = 0; k < IDS.length; k++) {
      var as = document.querySelectorAll('a[href*="/f/' + IDS[k] + '"]');
      for (var i = 0; i < as.length; i++) {
        var g = as[i].querySelector('.bg-gradient-to-t');
        if (!g || g.getAttribute('data-bkbft')) continue;
        var ps = g.querySelectorAll('p');
        if (ps.length < 2 || (ps[0].textContent || '').trim() !== '무료') continue;
        ps[0].style.display = 'none';
        ps[1].style.marginTop = '0'; ps[1].style.fontSize = '12px'; ps[1].style.fontWeight = '500'; ps[1].style.color = '#fff';
        g.setAttribute('data-bkbft', '1');
      }
    }
  }
  fix(); setInterval(fix, 1000);
})();


/* ── 아이콘 메뉴: 맨 앞 '전체' + '무료' 앞 '오늘의 운세' (12개 = 한 줄 6칸 2줄) + 누를 때 사이트를 새로 열지 않고 목록만 바꾸기 (2026-12-05)
   이유: 아이콘을 누를 때마다 새로 열려서 ① 뒤로 가기가 누른 수만큼 쌓임 ② 하단 회색칸이 작아졌다 커짐 → 타이탄 자체 이동(router.replace)으로 바꿈
   '오늘의 운세'는 첫 화면 카드와 같은 /?bkf=1 (원래대로 새로 열림) */
(function () {
  if (window.__bkbIcAll) return; window.__bkbIcAll = 1;
  var ALL = '<svg viewBox="0 0 24 24"><defs><linearGradient id="GID" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset="1" stop-color="#f3c14a"/></linearGradient></defs>'
    + '<rect x="3" y="3" width="8" height="8" rx="2.2" fill="url(#GID)"/><rect x="13" y="3" width="8" height="8" rx="2.2" fill="url(#GID)"/>'
    + '<rect x="3" y="13" width="8" height="8" rx="2.2" fill="url(#GID)"/><rect x="13" y="13" width="8" height="8" rx="2.2" fill="url(#GID)"/></svg>';
  var TODAY = '<svg viewBox="0 0 24 24"><defs><linearGradient id="GID" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fe3ff"/><stop offset="1" stop-color="#2f7bff"/></linearGradient></defs>'
    + '<path d="M12 22c-4.6 0-7.5-3-7.5-6.9 0-4.1 3.4-6.2 4-10.3 2.3 1.6 3.5 3.5 3.5 5.8 1.1-1.1 1.7-2.3 1.7-4 3 2.3 5.8 5.3 5.8 8.6 0 3.9-2.9 6.8-7.5 6.8z" fill="url(#GID)"/>'
    + '<path d="M12 21c-1.9 0-3.1-1.2-3.1-2.9 0-1.8 1.5-2.8 1.8-4.6 1.4 1 2.4 2.3 2.4 3.6.5-.5.8-1 .8-1.8 1.2 1 2 2 2 3 0 1.6-1.4 2.7-3.9 2.7z" fill="#e6f7ff"/></svg>';
  var st = document.createElement('style');
  st.textContent = '#bkb-ic{grid-template-columns:repeat(6,1fr)!important;gap:10px 4px!important}#bkb-ic .bkb-t svg{width:26px;height:26px}.bkb-today b{white-space:nowrap;letter-spacing:-.5px}';
  (document.head || document.documentElement).appendChild(st);
  var seq = 0; /* 그림 색(그라데이션) 이름이 겹치면 숨은 줄 때문에 그림이 안 보여서 하나씩 다른 이름 */
  function mk(cls, href, svg, name) { var a = document.createElement('a'); a.className = 'bkb-it ' + cls; a.href = href;
    a.innerHTML = '<span class="bkb-t">' + svg.replace(/GID/g, 'bkbgX' + (++seq)) + '</span><b>' + name + '</b>'; return a; }
  function fix() {
    if (location.pathname !== '/') return;
    var on = !new URLSearchParams(location.search).get('menu');
    var ids = ['bkb-ic', 'bkb-icr'];
    for (var i = 0; i < ids.length; i++) {
      var g = document.getElementById(ids[i]); if (!g) continue;
      var box = ids[i] === 'bkb-icr' ? g.querySelector('.rs') : g; if (!box) continue;
      var a = box.querySelector('.bkb-all'); if (!a) { a = mk('bkb-all', '/', ALL, '전체'); box.insertBefore(a, box.firstChild); }
      if (a.classList.contains('bkb-on') !== on) a.classList.toggle('bkb-on', on);
      if (!box.querySelector('.bkb-today')) box.insertBefore(mk('bkb-today', '/?bkf=1', TODAY, '오늘의 운세'), box.querySelector('a.bkb-it[href^="https://free."]'));
    }
  }
  fix(); setInterval(fix, 300);
  try { new MutationObserver(fix).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) { }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a.bkb-it') : null; if (!a) return;
    var h = a.getAttribute('href') || '';
    if (h.charAt(0) !== '/' || h.indexOf('bkf=') > -1 || location.pathname !== '/') return;
    var r = window.next && window.next.router; if (!r || !r.replace) return;
    e.preventDefault(); e.stopPropagation();
    try { r.replace(h); window.scrollTo(0, 0); } catch (x) { location.href = h; }
  }, true);
})();

/* ── '오늘의 운세' 아이콘: 첫 화면에 오늘의 운세 카드가 있으면 그 카드를 누른 것과 똑같이(새로 열지 않음), 없으면 /?bkf=1 (2026-12-05) ── */
(function () {
  if (window.__bkbIcToday2) return; window.__bkbIcToday2 = 1;
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a.bkb-today') : null; if (!a) return;
    var c = document.querySelector('[data-bkb-fcard] .bkb-fcard'); if (!c) return;
    e.preventDefault(); e.stopPropagation(); c.click();
  }, true);
})();

/* ── 아이콘 메뉴 보완 (2026-12-05): ① 카테고리 화면에서는 첫 화면용 '처음이라면 이 사주부터'(#bkb-greet2, GTM) 숨김
   ② '전체'는 첫 화면을 새로 열기(슬라이드·추천 줄·무료 칸 순서가 원래대로) — 방문 기록은 안 쌓이게 replace ── */
(function () {
  if (window.__bkbIcFix2) return; window.__bkbIcFix2 = 1;
  var st = document.createElement('style');
  st.textContent = 'html.bkb-onmenu #bkb-greet2{display:none!important}';
  (document.head || document.documentElement).appendChild(st);
  function mark() { var m = location.pathname === '/' && !!new URLSearchParams(location.search).get('menu');
    if (document.documentElement.classList.contains('bkb-onmenu') !== m) document.documentElement.classList.toggle('bkb-onmenu', m); }
  mark(); setInterval(mark, 200);
  window.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a.bkb-all') : null; if (!a) return;
    e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    /* 2026-12-05: '전체'도 새로 열지 않고 바로 — 테두리 즉시, 첫 화면은 미리 받아 둔 것으로(추천 칸 순서는 아래 '아이콘 즉시 전환'이 바로잡음) */
    var all = document.querySelectorAll('a.bkb-it');
    for (var i = 0; i < all.length; i++) { var on = all[i].classList.contains('bkb-all'); if (all[i].classList.contains('bkb-on') !== on) all[i].classList.toggle('bkb-on', on); }
    document.documentElement.classList.remove('bkb-onmenu');
    var r = window.next && window.next.router;
    if (!r || !r.replace || location.pathname !== '/') { location.replace('/'); return; }
    if (!new URLSearchParams(location.search).get('menu')) { window.scrollTo(0, 0); return; }
    try { r.replace('/'); window.scrollTo(0, 0); } catch (x) { location.replace('/'); }
  }, true);
})();


/* ── 아이콘 즉시 전환 (2026-12-05, 사용자: "0.4초도 느리다") ──
   ① 첫 화면이 열리면 아이콘 메뉴(인생~살풀이) 목록을 타이탄 방식으로 미리 받아 둠(router.prefetch full) → 누르면 서버 안 기다리고 바로 바뀜
      (미리 받기 전이면 예전처럼 타이탄이 불러옴, 4분마다·화면 복귀 때 다시 받아 둠)
   ② 누르는 순간 노란 테두리 바로 옮김
   ③ 카테고리 화면 카드 가격: 첫 화면 카드에 적힌 가격을 기억해 두었다가 바로 표시(없을 때만 예전처럼 상품 페이지에서 읽음)
   ④ 카테고리 화면에서는 이름 넣은 손님용 'OO 님에게 딱 맞는 사주'(#bkb-greet, GTM)도 숨김 — GTM은 안 건드림 */
(function () {
  if (window.__bkbFastIc) return; window.__bkbFastIc = 1;
  var st = document.createElement('style');
  st.textContent = 'html.bkb-onmenu #bkb-greet,html.bkb-onmenu #bkb-greet2{display:none!important}';
  (document.head || document.documentElement).appendChild(st);

  function isMenu() { return location.pathname === '/' && !!new URLSearchParams(location.search).get('menu'); }

  /* ① 미리 받아 두기 */
  var last = 0;
  function prefetch() {
    if (location.pathname !== '/' || document.visibilityState === 'hidden') return false;
    var r = window.next && window.next.router; if (!r || !r.prefetch) return false;
    var as = document.querySelectorAll('a.bkb-it[href^="/?menu="]'), seen = {}, n = 0;
    for (var i = 0; i < as.length; i++) {
      var h = as[i].getAttribute('href'); if (seen[h]) continue; seen[h] = 1; n++;
      try { r.prefetch(h, { kind: 'full' }); } catch (e) { }
    }
    if (isMenu()) { try { r.prefetch('/', { kind: 'full' }); } catch (e) { } }
    if (n) last = Date.now();
    return n > 0;
  }
  var tries = 0, iv = setInterval(function () { if (prefetch() || ++tries > 60) clearInterval(iv); }, 300);
  setInterval(function () { if (Date.now() - last > 240000) prefetch(); }, 30000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && Date.now() - last > 240000) prefetch(); });

  /* ② 누르는 순간 테두리 옮기기 (기존 이동 코드보다 먼저 실행) */
  window.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a.bkb-it') : null; if (!a) return;
    var h = a.getAttribute('href') || '';
    if (h.indexOf('/?menu=') !== 0 && h !== '/') return;
    var all = document.querySelectorAll('a.bkb-it');
    for (var i = 0; i < all.length; i++) { var on = (all[i].getAttribute('href') || '') === h; if (all[i].classList.contains('bkb-on') !== on) all[i].classList.toggle('bkb-on', on); }
    document.documentElement.classList.toggle('bkb-onmenu', h !== '/');
    if (h !== '/') setTimeout(function () { var r = window.next && window.next.router; try { if (r && r.prefetch) r.prefetch('/', { kind: 'full' }); } catch (x) { } }, 300);
  }, true);

  /* ③ 가격 바로 표시 */
  var PR = {};
  try { PR = JSON.parse(sessionStorage.getItem('bkb_pr2') || '{}') || {}; } catch (e) { PR = {}; }
  function num(s) { return +String(s).replace(/[^0-9]/g, ''); }
  function grab() {
    if (isMenu()) return;
    var as = document.querySelectorAll('a[href*="/f/"]'), got = 0;
    for (var i = 0; i < as.length; i++) {
      var m = (as[i].getAttribute('href') || '').match(/\/f\/([^/?#]+)/); if (!m) continue;
      var t = (as[i].innerText || '').replace(/\u0336/g, '');
      var d = t.match(/할인\s*([0-9][0-9,]*)\s*원/), o = t.match(/정가\s*([0-9][0-9,]*)\s*원/);
      if (d && o) { var v = { o: num(o[1]), d: num(d[1]) }; if (!PR[m[1]] || PR[m[1]].o !== v.o || PR[m[1]].d !== v.d) { PR[m[1]] = v; got++; } }
    }
    if (got) try { sessionStorage.setItem('bkb_pr2', JSON.stringify(PR)); } catch (e) { }
  }
  function won(n) { return Number(n).toLocaleString('ko-KR') + '원'; }
  function html(v) { var d = v.d, o = v.o;
    if (!d) return '<div class="l1"><span class="dp">무료</span></div>';
    if (!o || o <= d) return '<div class="l1"><span class="dp">' + won(d) + '</span></div>';
    return '<div class="l1"><span class="pc">' + Math.round((1 - d / o) * 100) + '% 할인</span><span class="dp">' + won(d) + '</span></div><div class="op">정가 <s>' + won(o) + '</s></div>'; }
  function fit(box) { var l = box.querySelector('.l1'); if (!l) return; var fs = 14; l.style.fontSize = fs + 'px';
    while (l.offsetWidth > box.clientWidth && fs > 10) { fs -= 0.5; l.style.fontSize = fs + 'px'; } }
  function apply() {
    if (!isMenu()) return;
    var ims = document.querySelectorAll('div.aspect-\\[4\\/5\\]>img.object-cover');
    for (var i = 0; i < ims.length; i++) {
      var a = ims[i].closest('a'); if (!a || a.getAttribute('data-bkbp')) continue;
      var m = (a.getAttribute('href') || '').match(/\/f\/([^/?#]+)/); if (!m || !PR[m[1]]) continue;
      var p = a.querySelector('p'); if (!p) continue; a.setAttribute('data-bkbp', '1');
      var w = p.parentElement; w.style.flexDirection = 'column'; w.style.alignItems = 'flex-start'; w.style.justifyContent = 'center';
      var box = document.createElement('div'); box.className = 'bkb-pr'; box.innerHTML = html(PR[m[1]]); box.style.marginTop = '0';
      w.appendChild(box); p.style.display = 'none';
      var im = a.querySelector('div.aspect-\\[4\\/5\\]'); if (im) im.style.aspectRatio = '2 / 3';
      fit(box);
    }
  }
  /* 첫 화면 추천 칸('OO 님에게 딱 맞는'·'처음이라면')은 항상 첫 칸(BEST) 바로 아래 — 새로 열지 않고 돌아올 때 순서가 바뀌는 것 방지 */
  function order() {
    if (location.pathname !== '/' || isMenu()) return;
    var sec = document.querySelector('section.space-y-10'); if (!sec) return;
    var first = null, c = sec.firstElementChild;
    for (; c; c = c.nextElementSibling) { if (c.tagName === 'TEMPLATE' || c.id === 'bkb-greet' || c.id === 'bkb-greet2') continue; first = c; break; }
    if (!first) return;
    var ids = ['bkb-greet2', 'bkb-greet'];
    for (var i = 0; i < ids.length; i++) { var g = document.getElementById(ids[i]);
      if (g && g.parentElement === sec && (first.compareDocumentPosition(g) & Node.DOCUMENT_POSITION_PRECEDING)) sec.insertBefore(g, first.nextSibling); }
  }
  function onChange() { if (isMenu()) { document.documentElement.classList.add('bkb-onmenu'); apply(); } else order(); }
  try { new MutationObserver(onChange).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) { }
  setTimeout(grab, 1500); setTimeout(grab, 4000); setTimeout(grab, 8000); apply();
})();

/* ── 상품 진행 화면(/f/…) 1단계 시작 영상 위 왼쪽 위 로고 숨김 (2026-12-05 사용자 요청: 로고는 첫 화면에만) — ☰ 메뉴·그림자 띠는 그대로 ── */
(function () {
  if (window.__bkbFLogo) return; window.__bkbFLogo = 1;
  var st = document.createElement('style');
  st.textContent = 'html.bkb-fpage header a[href="/"]{visibility:hidden!important}';
  (document.head || document.documentElement).appendChild(st);
  function mark() { var f = location.pathname.indexOf('/f/') === 0;
    if (document.documentElement.classList.contains('bkb-fpage') !== f) document.documentElement.classList.toggle('bkb-fpage', f); }
  mark(); setInterval(mark, 200);
})();

/* ── 상품 진행 화면(/f/…) 폰 화면 맞춤 (2026-12-05 사용자 요청)
   ① 접은 폴더블처럼 아주 좁은 화면(가로:세로 0.43 이하)에서는 화면 전체 영상·배경 그림을 폭에 맞춰 다 보이게(좌우 잘림·글자 잘림 방지) — 상세 안내 말풍선 그림은 말풍선 위치 때문에 그대로
   ② '다음으로' 버튼이 폰 아래로 너무 내려가는 것 — 화면 높이를 실제 보이는 높이(innerHeight)로 맞추고, 버튼 아래 여백을 16px 더 */
(function () {
  if (window.__bkbFFit) return; window.__bkbFFit = 1;
  var st = document.createElement('style');
  st.textContent = '@media (max-aspect-ratio: 43/100){html.bkb-fpage main video.object-cover,html.bkb-fpage main img.z-0.object-cover{object-fit:contain!important}}'
    + 'html.bkb-fpage main section.pb-8{padding-bottom:calc(2rem + 16px + env(safe-area-inset-bottom))!important}'
    + 'html.bkb-fpage main section.pb-10{padding-bottom:calc(2.5rem + 16px + env(safe-area-inset-bottom))!important}';
  (document.head || document.documentElement).appendChild(st);
  function fit() {
    if (location.pathname.indexOf('/f/') !== 0) return;
    var h = window.innerHeight; if (!h) return;
    var ds = document.querySelectorAll('div.isolate.overflow-hidden.bg-black');
    for (var i = 0; i < ds.length; i++) { var d = ds[i]; if ((d.className || '').indexOf('h-[100dvh]') < 0) continue;
      if (d.style.height !== h + 'px') d.style.height = h + 'px'; }
  }
  fit(); setInterval(fit, 300);
  window.addEventListener('resize', fit);
  try { window.visualViewport && window.visualViewport.addEventListener('resize', fit); } catch (e) { }
})();

/* ── 접은 폴더블 잘림 보완 (2026-12-05): 브라우저 주소창·도구줄 때문에 실제 화면이 덜 길어져 0.43 기준에 안 걸렸음 →
   폭 350px 이하(접은 폴더블) 또는 가로:세로 1:2 이하 화면이면 전체 화면 영상·배경 그림을 다 보이게 ── */
(function () {
  if (window.__bkbFFit2) return; window.__bkbFFit2 = 1;
  var st = document.createElement('style');
  st.textContent = '@media (max-width: 350px), (max-aspect-ratio: 1/2){html.bkb-fpage main video.object-cover,html.bkb-fpage main img.z-0.object-cover{object-fit:contain!important}}';
  (document.head || document.documentElement).appendChild(st);
})();
/* __bkbEmailFill (2026-12-05): 결제 화면에서 가입하고 돌아온 직후 이메일 칸이 비어 쿠폰이 안 붙던 문제 — 회원이면 저장된 이메일을 채워 쿠폰 자동 적용되게 */
(function(){if(window.__bkbEmailFill)return;window.__bkbEmailFill=1;var RE=/^[^@\s]+@[^@\s]+\.[^@\s]+$/;function run(){try{if(location.pathname.indexOf('/f/')!==0||location.search.indexOf('step_outro')<0)return;var m=document.querySelector('main');if(!m||/가입하고 쿠폰 받기/.test(m.innerText))return;var e=localStorage.getItem('bkb_email')||'';if(!RE.test(e))return;var i=m.querySelector('input[type=email]');if(!i||i.value||i.getAttribute('data-bkbef')||document.activeElement===i)return;i.setAttribute('data-bkbef','1');var s=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;s.call(i,e);i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));i.dispatchEvent(new Event('blur',{bubbles:true}));}catch(x){}}setInterval(run,800);})();
/* __bkbLandHome (2026-12-05): 광고 등 사이트 밖에서 상품 시작 화면으로 바로 들어온 손님이 뒤로 가기로 나갈 때, 나가기 전에 복깨비 첫 화면을 한 번 거치게 (그 창에서 1번만) */
(function(){if(window.__bkbLandHome)return;window.__bkbLandHome=1;try{var p=location.pathname,s=location.search;if(p.indexOf('/f/')!==0)return;var st=(s.match(/[?&]step=([^&]+)/)||[])[1];if(st&&st!=='step_intro')return;var r=document.referrer||'';if(/^https?:\/\/([^\/]*\.)?bokggaebi\.com/i.test(r))return;if(sessionStorage.getItem('bkb_landhome'))return;sessionStorage.setItem('bkb_landhome','1');var go=function(){try{if(location.pathname!==p)return;var u=location.pathname+location.search+location.hash;var hs=history.state;history.replaceState(hs,'','/');history.pushState(hs,'',u);}catch(e){}};if(document.readyState==='complete')setTimeout(go,600);else window.addEventListener('load',function(){setTimeout(go,600);});}catch(e){}})();
/* __bkbPayBack (2026-12-05): 폰 결제 후 결과지에서 뒤로 가기를 누르면 이미 끝난 토스 결제 페이지('일시적인 오류')로 가던 문제 — 결제 버튼을 누른 그 창에서 결과지에 도착하면 뒤로 가기가 복깨비 첫 화면으로 가게 (보관함·메일로 연 결과지는 그대로) */
(function(){if(window.__bkbPayBack)return;window.__bkbPayBack=1;var RX=/^\/order\/[^\/]+\/result\/?$/;try{window.addEventListener('popstate',function(e){try{if(e.state&&e.state.bkb&&location.pathname==='/')location.replace('/');}catch(x){}});document.addEventListener('click',function(ev){try{if(location.pathname.indexOf('/f/')!==0)return;var b=ev.target&&ev.target.closest&&ev.target.closest('button');if(b&&/결제/.test(b.innerText||''))sessionStorage.setItem('bkb_paying',String(Date.now()));}catch(e){}},true);var done=0;var iv=setInterval(function(){try{if(done)return;var p=location.pathname;if(!RX.test(p))return;var t=+(sessionStorage.getItem('bkb_paying')||0);if(!t||Date.now()-t>7200000)return;done=1;clearInterval(iv);sessionStorage.removeItem('bkb_paying');setTimeout(function(){try{if(location.pathname!==p)return;var u=location.pathname+location.search+location.hash;var hs=history.state;history.replaceState({bkb:1},'','/');history.pushState(hs,'',u);}catch(e){}},600);}catch(e){}},700);}catch(e){}})();

/* ── 한국 시간 통일 (2026-12-07): 보관함 날짜를 주문번호(cuid) 시각으로 한국 날짜 표시 ── */
(function(){try{function fix(){if(!/\/library/.test(location.pathname))return;var as=document.querySelectorAll('a[href*="/order/"]');for(var i=0;i<as.length;i++){var m=(as[i].getAttribute('href')||'').match(/order\/c([a-z0-9]{8})/);if(!m)continue;var ts=parseInt(m[1],36);if(!(ts>1.6e12&&ts<4e12))continue;var k=new Date(ts+9*36e5),txt=(k.getUTCMonth()+1)+'월 '+k.getUTCDate()+'일';var sp=as[i].querySelectorAll('span');for(var j=0;j<sp.length;j++){var s=sp[j],v=(s.textContent||'').trim();if(s.children.length===0&&/^\d{1,2}월 \d{1,2}일$/.test(v)&&v!==txt)s.textContent=txt;}}}fix();setInterval(fix,800);}catch(e){}})();

/* ── 보관함: 회원이 다른 이메일·휴대폰으로 결제한 리포트도 함께 보이게 (2026-12-07) ── */
(function(){try{
var KEY='bkb_contacts',cache={},order=[],autoDone=false,EMPTY=/보관된 리포트가 없습니다/;
function norm(v){v=(v||'').trim();if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))return v.toLowerCase();var p=v.replace(/[\s-]/g,'');if(/^01[016789]\d{7,8}$/.test(p))return p;return '';}
function getC(){try{var a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}}
function addC(v){v=norm(v);if(!v)return '';try{var c=getC().filter(function(x){return x!==v;});c.unshift(v);localStorage.setItem(KEY,JSON.stringify(c.slice(0,5)));}catch(e){}return v;}
function onInp(e){var t=e.target;if(t&&t.tagName==='INPUT'&&t.type!=='password')addC(t.value);}
document.addEventListener('change',onInp,true);document.addEventListener('focusout',onInp,true);
function isLib(){return /\/library\/?$/.test(location.pathname);}
function main(){return document.querySelector('main');}
function loggedIn(m){return !m.querySelector('input:not(.bkb-x)');}
function emptyCard(m){var els=m.querySelectorAll('h1,h2,h3,p,div');for(var i=0;i<els.length;i++){var e=els[i];if(e.children.length===0&&EMPTY.test(e.textContent)){var c=e;for(var k=0;k<4&&c.parentElement;k++){c=c.parentElement;if(/rounded/.test(c.className)&&/border/.test(c.className))return c;}return e.parentElement;}}return null;}
function render(){var list=document.getElementById('bkb-extra-list');if(!list)return;var m=main();var n=0;for(var i=0;i<order.length;i++){var id=order[i];if(m.querySelector('a[href*="'+id+'"]:not([data-bkb])'))continue;if(!list.querySelector('a[data-bkb="'+id+'"]')){var w=document.createElement('div');w.innerHTML=cache[id];var a=w.firstElementChild;if(!a)continue;a.setAttribute('data-bkb',id);list.appendChild(a);}n++;}var ec=emptyCard(m);if(ec)ec.style.display=n?'none':'';}
function load(c,manual){var msg=document.querySelector('#bkb-extra .bkb-msg');if(manual&&msg)msg.textContent='찾는 중…';return fetch('/library?contact='+encodeURIComponent(c),{credentials:'omit',cache:'no-store'}).then(function(r){return r.text();}).then(function(h){var d=new DOMParser().parseFromString(h,'text/html');var as=d.querySelectorAll('a[href*="/order/"]'),n=0;for(var i=0;i<as.length;i++){var mm=(as[i].getAttribute('href')||'').match(/order\/([a-z0-9]+)/);if(!mm)continue;n++;if(!cache[mm[1]]){cache[mm[1]]=as[i].outerHTML;order.push(mm[1]);}}render();var msg2=document.querySelector('#bkb-extra .bkb-msg');if(manual&&msg2)msg2.textContent=n?n+'건을 찾아 위에 함께 보관했어요.':'이 이메일로 결제된 리포트가 없어요. 결제할 때 입력한 이메일과 같은지 확인해 주세요.';}).catch(function(){var msg3=document.querySelector('#bkb-extra .bkb-msg');if(manual&&msg3)msg3.textContent='잠시 후 다시 시도해 주세요.';});}
function ensure(){if(!isLib()){autoDone=false;return;}var m=main();if(!m||!loggedIn(m))return;var box=document.getElementById('bkb-extra');if(!box||!m.contains(box)){var ref=null,fa=m.querySelector('a[href*="/order/"]:not([data-bkb])');if(fa)ref=fa.parentElement;else ref=emptyCard(m);if(!ref||!ref.parentNode)return;box=document.createElement('div');box.id='bkb-extra';box.innerHTML='<div id="bkb-extra-list" class="mt-3 space-y-3"></div><div class="mt-6 rounded-lg border p-4 border-white/15 bg-white/[0.06]"><div style="font-size:15px;font-weight:700;color:#fff;margin-bottom:6px">다른 이메일로 결제하셨나요?</div><div style="font-size:13px;color:rgba(255,255,255,.65);margin-bottom:10px;line-height:1.5">결제할 때 입력한 이메일을 넣으면 그 리포트도 여기에 함께 보여 드려요.</div><div style="display:flex;gap:8px"><input class="bkb-x" type="text" inputmode="email" placeholder="결제할 때 입력한 이메일" style="flex:1;min-width:0;height:44px;border-radius:8px;border:1px solid rgba(255,255,255,.2);background:rgba(0,0,0,.3);color:#fff;padding:0 12px;font-size:16px"><button type="button" class="bkb-go" style="height:44px;padding:0 16px;border-radius:8px;background:#fff;color:#111;font-weight:700;font-size:15px;cursor:pointer">조회</button></div><div class="bkb-msg" style="font-size:13px;color:#fac806;margin-top:8px"></div></div>';ref.parentNode.insertBefore(box,ref.nextSibling);var go=function(){var inp=box.querySelector('.bkb-x');var v=addC(inp.value);var msg=box.querySelector('.bkb-msg');if(!v){msg.textContent='이메일을 정확히 입력해 주세요.';return;}load(v,true);};box.querySelector('.bkb-go').addEventListener('click',go);box.querySelector('.bkb-x').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();go();}});}render();if(!autoDone){autoDone=true;getC().forEach(function(c){load(c,false);});}}
try{var q=new URLSearchParams(location.search).get('contact');if(q)addC(q);}catch(e){}
setInterval(ensure,800);ensure();
}catch(e){}})();

/* ── 결제 버튼 누를 때 화면의 이메일·휴대폰 기억 (미리 채워진 값도) (2026-12-07) ── */
(function(){try{function norm(v){v=(v||'').trim();if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))return v.toLowerCase();var p=v.replace(/[\s-]/g,'');if(/^01[016789]\d{7,8}$/.test(p))return p;return '';}function save(){if(/\/library/.test(location.pathname))return;var ins=document.querySelectorAll('input');var c;try{c=JSON.parse(localStorage.getItem('bkb_contacts')||'[]');if(!Array.isArray(c))c=[];}catch(e){c=[];}var ch=false;for(var i=0;i<ins.length;i++){if(ins[i].type==='password')continue;var v=norm(ins[i].value);if(v){c=c.filter(function(x){return x!==v;});c.unshift(v);ch=true;}}if(ch){try{localStorage.setItem('bkb_contacts',JSON.stringify(c.slice(0,5)));}catch(e){}}}document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('button,a,[role=button],input[type=submit]');if(b)save();},true);document.addEventListener('submit',save,true);window.addEventListener('pagehide',save);}catch(e){}})();

/* ── 보관함 찾기 문구: 휴대폰 빼고 이메일만 (결제 화면에 휴대폰 칸 없음, 2026-12-07) ── */
(function(){try{function fix(){if(!/\/library/.test(location.pathname))return;var m=document.querySelector('main');if(!m)return;var els=m.querySelectorAll('h1,h2,h3,p,span,label,div');for(var i=0;i<els.length;i++){var e=els[i];if(e.children.length)continue;var t=(e.textContent||'').trim();if(t==='이메일·휴대폰으로 리포트 찾기')e.textContent='이메일로 리포트 찾기';else if(t==='이메일 또는 휴대폰 번호')e.textContent='결제할 때 입력한 이메일';}var ins=m.querySelectorAll('input:not(.bkb-x)');for(var j=0;j<ins.length;j++){var p=ins[j].getAttribute('placeholder')||'';if(/휴대폰|전화번호/.test(p))ins[j].setAttribute('placeholder','결제할 때 입력한 이메일');}}setInterval(fix,800);fix();}catch(e){}})();

/* ── 이미 결제 기록이 있는 회원이 다른 앱 안 브라우저(페이스북·인스타 등)에서 다시 로그인해도 "쿠폰팩이 주머니에 들어왔어요" 팝업 다시 띄우지 않기 (2026-12-07) ── */
(function () {
  try {
    if (window.__bkbPnOrd) return; window.__bkbPnOrd = 1;
    var released = false;
    function ordN() { try { var o = JSON.parse(sessionStorage.getItem('bkb_ord') || 'null'); return (o && typeof o.n === 'number') ? o.n : null; } catch (e) { return null; } }
    function isMember() {
      var s = document.querySelectorAll('script');
      for (var i = 0; i < s.length; i++) {
        var t = s[i].textContent || '';
        if (t.indexOf('currentMember') < 0) continue;
        if (/currentMember\\*"\s*:\s*\{/.test(t)) return true;
        if (/currentMember\\*"\s*:\s*null/.test(t)) return false;
      }
      return null;
    }
    function show(el) { if (el && el.__bkbHold) { el.style.visibility = ''; el.__bkbHold = 0; } }
    function run() {
      var el = document.getElementById('bkb-packnew');
      if (isMember() !== true) { show(el); return; }
      var n = ordN();
      if (n === null) { if (el && !released && !el.__bkbHold) { el.__bkbHold = 1; el.style.visibility = 'hidden'; } return; }
      if (n >= 1) { try { localStorage.removeItem('bkb_pack_new'); } catch (e) {} if (el) el.remove(); }
      else show(el);
    }
    run();
    new MutationObserver(function () { if (document.getElementById('bkb-packnew')) run(); })
      .observe(document.documentElement, { childList: true, subtree: true });
    setInterval(run, 500);
    setTimeout(function () { released = true; if (ordN() === null) show(document.getElementById('bkb-packnew')); }, 6000);
  } catch (e) {}
})();

/* 신년사주 12월 한정 특가 띠 — 시작 화면(화면 맨 위 왼쪽, 영상 자막 안 가리게) + 결제 화면(제목 아래). 2027-01-01 0시(한국 시간)부터 자동으로 안 보임 */
(function () { try {
  if (window.__bkbNyBand) return; window.__bkbNyBand = 1;
  var PID = 'cmvhqug0z000508l8wp4ebadw';
  var END = Date.UTC(2026, 11, 31, 15, 0, 0); /* = 2027-01-01 00:00 KST */
  var HTML = '<span style="margin-right:6px">⏰ 신년 특가</span>' +
    '<s style="opacity:.75;font-weight:400;margin-right:5px">75,000원</s>' +
    '<b style="color:#ffe14d;margin-right:4px">64%</b><b style="font-size:15px">26,900원</b>';
  var CSS = 'box-sizing:border-box;display:flex;align-items:center;justify-content:center;flex-wrap:nowrap;white-space:nowrap;' +
    'height:38px;padding:0 12px;border-radius:10px;background:linear-gradient(90deg,#c8102e,#ff4b2b);color:#fff;' +
    'font-size:13px;font-weight:600;letter-spacing:-.02em;box-shadow:0 4px 14px rgba(200,16,46,.35);pointer-events:none;';
  function rm(id) { var e = document.getElementById(id); if (e) e.remove(); }
  var HTML_S = '<span style="margin-right:5px">⏰ 신년 특가</span>' +
    '<s style="opacity:.75;font-weight:400;margin-right:4px">75,000원</s>' +
    '<b style="color:#ffe14d;margin-right:3px">64%</b><b style="font-size:14px">26,900원</b>';
  function make(id, extra, html) { var d = document.createElement('div'); d.id = id; d.style.cssText = CSS + extra; d.innerHTML = html || HTML; return d; }
  function run() {
    var on = location.pathname.indexOf('/f/' + PID) > -1 && Date.now() < END;
    var step = (location.search.match(/[?&]step=([^&]+)/) || [])[1] || '';
    /* 시작 화면 */
    var btn = null;
    if (on && (step === 'step_intro' || step === '')) {
      var bs = document.querySelectorAll('main button');
      for (var i = 0; i < bs.length; i++) { if ((bs[i].textContent || '').trim() === '시작하기') { btn = bs[i]; break; } }
    }
    if (btn) {
      var r = btn.getBoundingClientRect(), m = document.querySelector('main'), mr = m ? m.getBoundingClientRect() : { left: 0, width: innerWidth };
      var a = document.getElementById('bkb-nyband-a');
      if (!a) { a = make('bkb-nyband-a', 'position:fixed;z-index:50;top:14px;height:34px;padding:0 10px;border-radius:9px;font-size:12.5px;letter-spacing:-.03em;', HTML_S); document.body.appendChild(a); }
      a.style.left = (mr.left + 12) + 'px'; /* 폭은 글자 길이에 맞춤 */
    } else rm('bkb-nyband-a');
    /* 결제 화면 */
    var hd = null;
    if (on && step === 'step_outro') {
      var hs = document.querySelectorAll('main header');
      for (var j = 0; j < hs.length; j++) { if ((hs[j].textContent || '').indexOf('결제하기') > -1) { hd = hs[j]; break; } }
      if (hd && (document.querySelector('main') || document.body).textContent.indexOf('26,900원') < 0) hd = null; /* 가격이 26,900원이 아니면 띠를 안 보임 */
    }
    if (hd) {
      var b = document.getElementById('bkb-nyband-b');
      if (!b || b.previousElementSibling !== hd) { rm('bkb-nyband-b'); b = make('bkb-nyband-b', 'margin:12px 20px 0;'); hd.parentNode.insertBefore(b, hd.nextSibling); }
    } else rm('bkb-nyband-b');
  }
  run(); setInterval(run, 500);
} catch (e) {} })();

/* 진행 화면 버튼·영상 위치 정리 (2026-12-07, __bkbIntroBtn 교체)
   ① 접은 폴더블처럼 세로로 긴 화면: 다음 단계로 넘어갈 때 잠깐 뜨는 정지 그림도 영상처럼 다 보이게(contain) — 커졌다 작아지는 현상 없앰
   ② 세로로 긴 화면에서 영상·그림 아래에 검은 여백이 생기면 버튼을 영상 바로 아래로 올림 (펼친 폴더블·일반 폰은 그대로)
   ③ 첫 화면 '시작하기' 버튼 16px 내림은 주소가 아니라 첫 화면 자체에 붙여, 다음 단계로 넘어가는 동안 버튼이 튀지 않게 */
(function () { try {
  if (window.__bkbIntroBtn) return; window.__bkbIntroBtn = 1;
  var st = document.createElement('style');
  st.textContent = '@media (max-width: 350px), (max-aspect-ratio: 1/2){html.bkb-fpage main section > img.object-cover{object-fit:contain!important}}';
  (document.head || document.documentElement).appendChild(st);
  var queued = false;
  function run() {
    queued = false;
    if (location.pathname.indexOf('/f/') < 0) return;
    var ss = document.querySelectorAll('main section');
    for (var i = 0; i < ss.length; i++) {
      var s = ss[i];
      var media = s.querySelector(':scope > video.object-cover, :scope > img.z-0.object-cover');
      var bar = null; /* 버튼이 든 맨 아래 칸 (첫 화면 z-20, 다른 단계 z-10) */
      for (var c = s.children.length - 1; c >= 0; c--) { var ch = s.children[c]; if (ch.tagName === 'DIV' && ch.classList.contains('relative') && ch.querySelector('button')) { bar = ch; break; } }
      if (!media || !bar) { if (s.__bkbPb) { s.style.removeProperty('padding-bottom'); s.__bkbPb = 0; } continue; }
      var intro = s.classList.contains('bg-black') && s.classList.contains('pb-10');
      if (s.__bkbCls !== s.className) { if (s.__bkbPb) s.style.removeProperty('padding-bottom'); s.__bkbPb = 0; s.__bkbCls = s.className; }
      if (!s.__bkbPb) s.__bkbBase = parseFloat(getComputedStyle(s).paddingBottom) || 0;
      var target = s.__bkbBase - (intro ? 16 : 0);
      var fit = getComputedStyle(media).objectFit;
      var btn = null, bs = bar.querySelectorAll('button'), ba = 0;
      var bmax = -1; /* 맨 아래 줄 버튼(다음으로·시작하기) — 선택지 버튼은 제외 */
      for (var k = 0; k < bs.length; k++) { var rr = bs[k].getBoundingClientRect(); if (rr.height && Math.round(rr.bottom) > bmax + 2) { bmax = Math.round(rr.bottom); ba = 0; } if (rr.height && Math.round(rr.bottom) >= bmax - 2 && rr.width * rr.height > ba) { ba = rr.width * rr.height; btn = bs[k]; } }
      if (fit === 'contain' && btn) {
        var r = s.getBoundingClientRect(), bb = btn.getBoundingClientRect();
        var nw = media.videoWidth || media.naturalWidth || 720, nh = media.videoHeight || media.naturalHeight || 1280;
        var dh = Math.min(r.height, r.width * nh / nw);
        var contentBottom = r.top + (r.height + dh) / 2;
        var cur = parseFloat(getComputedStyle(s).paddingBottom) || 0;
        var need = cur + (bb.bottom - (contentBottom + 10 + bb.height));
        if (need > target) target = need;
      }
      target = Math.round(target);
      if (s.__bkbPb !== target + 1) { s.style.setProperty('padding-bottom', target + 'px', 'important'); s.__bkbPb = target + 1; }
      if (media.tagName === 'VIDEO') {
        var op = (intro && fit === 'cover') ? '50% 100%' : '';
        if (media.style.objectPosition !== op) media.style.objectPosition = op;
      }
    }
  }
  function q() { if (!queued) { queued = true; requestAnimationFrame(run); } }
  run();
  new MutationObserver(q).observe(document.documentElement, { childList: true, subtree: true });
  addEventListener('resize', q); document.addEventListener('loadedmetadata', q, true); document.addEventListener('load', q, true);
  setInterval(run, 500);
} catch (e) {} })();

/* ── 결제 화면 동의 문구: 한 줄로 보이게 글자 14→11.13px (2026-12-25) — 지우면 원래 크기 ── */
(function () { try { if (window.__bkbConsentSize) return; window.__bkbConsentSize = 1; var s = document.createElement('style'); s.textContent = 'p[data-bkb-consent-line]{font-size:11.13px!important;letter-spacing:-.02em!important}'; (document.head || document.documentElement).appendChild(s); } catch (e) {} })();
try { var bkbNv = document.createElement('meta'); bkbNv.name = 'naver-site-verification'; bkbNv.content = 'b96e2c3e62945921560c5682ae753f172cda0b5b'; document.head.appendChild(bkbNv); } catch (e) {}

/* ── 결제 화면 '뒤로' 복귀 때 결제 버튼 꺼짐 고침 (2026-12-30) ──
   카카오 로그인·다른 페이지에 갔다가 '뒤로'로 오면 동의 체크가 겉으로만 체크되고 사이트 안쪽 값은 풀려 결제 버튼이 안 켜짐.
   동의 칸이 한 줄 문구로 바뀐 결제 화면에서, 겉과 속이 어긋났을 때만 '전체 동의'를 다시 맞춤. 지우면 원래대로 ── */
(function () { try {
  if (window.__bkbAgreeSync) return; window.__bkbAgreeSync = 1;
  var tries = 0, lastEl = null;
  function inner(el) { for (var k in el) if (k.indexOf('__reactProps$') === 0) return el[k] && el[k].checked; }
  function run() { try {
    if (location.pathname.indexOf('/f/') !== 0 || !/[?&]step=step_outro/.test(location.search)) return;
    if (!document.querySelector('p[data-bkb-consent-line]')) return;
    var c = document.querySelectorAll('main input[type="checkbox"]'); if (!c.length) return;
    if (c[0] !== lastEl) { lastEl = c[0]; tries = 0; }
    var off = false; for (var i = 0; i < c.length; i++) if (c[i].checked && inner(c[i]) === false) off = true;
    if (!off) { tries = 0; return; }
    if (tries >= 5) return; tries++;
    if (c[0].checked) c[0].checked = false;
    c[0].click();
  } catch (e) {} }
  setInterval(run, 400); addEventListener('pageshow', function () { setTimeout(run, 50); }); run();
} catch (e) {} })();

/* 팝업 그림의 설명 글(화면 읽어 주는 기능용)을 되돌린 가격에 맞춤 (2026-12-31) */
(function () { try {
  var M = { 'ny_open_pop.jpg': '새해맞이 오픈 이벤트 전 품목 58% 할인', 'ny_dec_pop.jpg': '2027 신년사주 신년 특가 26,900원' }, n = 0;
  var iv = setInterval(function () { var p = document.getElementById('bkb-pop'); if (p) { var a = p.querySelectorAll('img'); for (var i = 0; i < a.length; i++) { if ((a[i].alt || '').indexOf('14,900') > -1) a[i].alt = M['ny_open_pop.jpg']; if ((a[i].alt || '').indexOf('18,900') > -1) a[i].alt = M['ny_dec_pop.jpg']; } } if (++n > 60) clearInterval(iv); }, 500);
} catch (e) {} })();

/* 첫 화면 팝업 첫 장: 손님 기기에 저장된 옛 그림(bkb-pop-v1)을 새 그림으로 한 번 교체 — 그림을 또 바꾸면 아래 VER만 바꾸면 됨 (2026-12-31) */
(function () { try {
  var VER = '1231', U = 'https://bokggaebi.github.io/free/ny_open_pop.jpg', K = 'bkb_pop_ver';
  if (localStorage.getItem(K) === VER) return;
  if (window.caches) caches.open('bkb-pop-v1').then(function (c) {
    return fetch(U + '?v=' + VER, { cache: 'reload' }).then(function (r) { if (!r.ok) return; return c.put(U, r).then(function () { localStorage.setItem(K, VER); }); });
  }).catch(function () {});
  var n = 0, iv = setInterval(function () {
    var a = document.querySelectorAll('#bkb-pop img');
    for (var i = 0; i < a.length; i++) if (/^blob:/.test(a[i].src) && /전 품목/.test(a[i].alt || '')) a[i].src = U + '?v=' + VER;
    if (++n > 100) clearInterval(iv);
  }, 100);
} catch (e) {} })();

/* ── 카카오 가입 직후 이메일 자동 입력 (2026-12-31) ──
   방금 비회원이던 브라우저가 회원이 되면(10분 안) 우리 서버(free.bokggaebi.com/mchk)를 한 번 거쳐, 손님이 동의한 카카오 이메일을 받아 결제 화면 칸에 넣음.
   채널 추가 여부와 상관없음. 오래전 로그인한 회원은 보내지 않음(갑자기 카카오 로그인 창이 뜨는 일 방지) ── */
(function () { try {
  if (window.__bkbJoinEmail) return; window.__bkbJoinEmail = 1;
  var K = 'bkb_was_guest', done = 0, t0 = Date.now();
  function st() { var s = document.querySelectorAll('script'); for (var i = 0; i < s.length; i++) { var t = s[i].textContent || ''; if (t.indexOf('currentMember') < 0) continue; if (/currentMember\\*"\s*:\s*\{/.test(t)) return true; if (/currentMember\\*"\s*:\s*null/.test(t)) return false; } return null; }
  function run() { try {
    if (done) return; var m = st(); if (m === null) return;
    if (m === false) { done = 1; localStorage.setItem(K, String(Date.now())); return; }
    var g = +(localStorage.getItem(K) || 0); if (!g) { done = 1; return; }
    if (Date.now() - g > 6e5 || localStorage.getItem('bkb_email')) { done = 1; localStorage.removeItem(K); return; }
    var p = location.pathname; if (p !== '/' && p.indexOf('/f/') !== 0) return;
    if (window.__bkbGoing) return; if (p === '/' && localStorage.getItem('bkb_ret') && Date.now() - t0 < 1500) return; /* 결제 화면으로 되돌아가는 동작이 있으면 그게 먼저, 없으면 바로 */
    done = 1; localStorage.removeItem(K);
    location.replace('https://free.bokggaebi.com/mchk?r=' + encodeURIComponent(p + location.search));
  } catch (e) {} }
  run(); var n = 0, iv = setInterval(function () { run(); if (done || ++n > 25) clearInterval(iv); }, 200);
} catch (e) {} })();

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
    + '#bkb-p2 .x{font-size:15px;font-weight:800;color:#e0245e;margin:0 0 6px;line-height:1.35;white-space:nowrap}'
    + 'input[data-bkb-need2]{border-color:#e0245e!important;box-shadow:0 0 0 3px rgba(224,36,94,.18)!important}p[data-bkb-ed][data-bkb-red]{color:#e0245e!important}'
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
    if (!isM) html = '<div class="x">🎁 회원가입하면 추가 혜택이 있어요</div><div class="t"><div><div class="h">가입 혜택 <b>쿠폰 2장</b></div><div class="s">가입한 날부터 7일 동안</div></div><a class="k" href="/auth/kakao/start?next=' + encodeURIComponent(location.pathname + location.search) + '">' + KAKAO + '카카오 3초 가입</a></div><div class="c"><div>이번 풀이 <b>−3,000원</b></div><div>다음 풀이 <b>−2,000원</b></div></div>';
    else if (I) html = '<div class="x">🎁 회원 혜택을 받고 있어요</div><div class="t"><div><div class="h">내 <b>쿠폰 ' + (I.second ? 1 : 2) + '장</b></div><div class="s">' + I.until + '</div></div><span class="k d">✓ 카카오 가입 완료</span></div><div class="c">' + (I.second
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
    /* 비었을 때는 글을 더 띄우지 않고 칸과 위 설명만 빨갛게 (같은 말 중복 방지), 주소가 틀렸을 때만 안내 */
    if (good) need = 0; tip(em, need && v && !good ? '이메일 주소를 다시 확인해 주세요' : '');
    if (need) { set(em, 'data-bkb-need2', '1'); if (d) set(d, 'data-bkb-red', '1'); } else { em.removeAttribute('data-bkb-need2'); if (d) d.removeAttribute('data-bkb-red'); }
    if (!bt) return;
    var label = (!good && I && !ok && price > I.amt) ? '쿠폰가 ' + won(price - I.amt) + ' 결제하기' : won(price) + ' 결제하기';
    set(bt, 'data-bkb-l', label);
    var gb = document.getElementById('bkb-paygo');
    if (!good && bt.disabled) {
      if (!gb || gb.parentElement !== bt.parentElement) { if (gb) gb.remove(); gb = document.createElement('button'); gb.type = 'button'; gb.id = 'bkb-paygo'; gb.className = bt.className; gb.style.cssText = bt.style.cssText; bt.parentElement.insertBefore(gb, bt.nextSibling);
        gb.addEventListener('click', function () { need = 1; run(); var e = document.querySelector('main input[placeholder="name@example.com"]'); if (e) { e.scrollIntoView({ block: 'center' }); e.focus({ preventScroll: true }); } }); }
      if (gb.textContent !== label) gb.textContent = label; if (gb.className !== bt.className) gb.className = bt.className; if (gb.style.cssText !== bt.style.cssText) gb.style.cssText = bt.style.cssText; /* 화면 아래 고정 모양은 늦게 붙으므로 매번 맞춤 */ set(bt, 'data-bkb-off', '1');
    } else { if (gb) gb.remove(); bt.removeAttribute('data-bkb-off'); }
  }
  var q = 0; function sched() { if (q) return; q = setTimeout(function () { q = 0; try { run(); } catch (e) {} }, 60); }
  new MutationObserver(sched).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('input', sched, true); setInterval(sched, 700); sched();
} catch (e) {} })();

/* ── 카드 창에서 나오면 예전 모양 결제 화면(/order/…/pay) 대신 원래 결제 화면으로 돌려보냄 (2027-01-02) ── 이 덩어리를 지우면 예전으로 돌아감 ── */
(function () { try {
  if (window.__bkbPay3) return; window.__bkbPay3 = 1;
  function saved(pid) { try { var o = JSON.parse(localStorage.getItem('funnel-progress') || '{}')[pid]; return !!(o && o.formData); } catch (e) { return false; } }
  function back() {
    var m = location.pathname.match(/^\/order\/([^\/]+)\/pay\/?$/); if (!m || window.__bkbPay3Go) return;
    var pid = new URLSearchParams(location.search).get('productId') || '', mine = null;
    try { mine = sessionStorage.getItem('checkout:' + m[1]); } catch (e) {}
    if (!mine || !/^[a-z0-9]{20,40}$/.test(pid) || !saved(pid)) return;
    window.__bkbPay3Go = 1; location.replace('/f/' + pid + '?step=step_outro');
  }
  back(); setInterval(back, 300);
} catch (e) {} })();
