/* 복깨비 무료 사주 결과지 (GTM 맞춤 HTML 태그용, ES5)
 * - 무료 상품의 결제 화면(?step=step_outro)을 덮고 무료 풀이를 보여 줌
 * - 카카오 로그인 손님만, 하루 1개 (같은 날 같은 상품은 다시 보기 가능)
 * - 사주 계산: lunar-javascript 1.7.8 (손님 휴대폰 안에서 계산)
 * - 풀이 글: 중간 서버(Cloudflare) → Claude API. WORKER 주소가 비어 있으면 시험 문구로 표시
 */
(function () {
  if (window.__bkbFreeEngine) return; window.__bkbFreeEngine = 1;

  var WORKER = 'https://bkb-free.netlify.app/api/free';                                   // 중간 서버 주소 (만든 뒤 넣음)
  var IMG = 'https://bokggaebi.github.io/free/';     // 결과지 그림 올린 곳
  var LIFE = '/f/cmv85zscr000102nxyyipsvrq';         // 평생사주
  var CHANNEL = 'https://pf.kakao.com/_yHxmaX/chat';   // 복깨비 카카오 채널 채팅방
  var TODAY = '/library?bkbfree=today';                       // 채널 메뉴 '오늘의 무료 풀이' 주소

  // 무료 상품 10개 (ready: 결과지까지 완성된 상품만 결제 화면을 가로챔)
  var P = {
    'cmwzrv84l000708l2v9gzmqaq': { name: '2027 띠별운세', hook: '2027년, 내 띠는 웃을까 울까?' },
    'cmwzrrm9n000207jjljpi18x7': {
      ready: true, key: 'bangjeon', name: '방전사주', hook: '배터리 1%, 충전해도 안 차는 이유',
      video: 'https://loisznqcftphaidyqtsp.supabase.co/storage/v1/object/public/site-assets/sites/cmur3lvcu000004ieqqc3w5x7/1608f4c4-1b17-4781-b723-32b44909aee2.mp4',
      loading: ['네 여덟 글자를 펼치는 중이야', '힘이 새는 자리를 찾고 있어', '다시 차오르는 방법을 고르는 중이야'],
      hello: '네가 왜 이렇게 지쳤는지,<br>답은 이미 네 여덟 글자 안에 있어.',
      choices: ['일, 끝나도 끝난 게 아니야', '사람, 만나고 오면 녹초야', '돈 걱정, 머리가 쉴 틈이 없어', '나 자신, 자꾸 나를 몰아붙여', '모르겠어, 그냥 다 귀찮아'],
      sections: ['나는 왜 쉬어도 지칠까', '내 힘을 몰래 갉아먹는 것', '다시 힘이 차오르는 나만의 방법'],
      imgs: ['bangjeon_r1.webp', 'bangjeon_r2.webp', 'bangjeon_r3.webp'],
      poster: 'bangjeon_cover.webp'
    },
    'cmwzrses8000607jjm8zqmxpl': { name: '손해사주', hook: '왜 맨날 나만 참고, 나만 손해일까?' },
    'cmwzrsmmx000207jvbg5jsqkr': { name: '숨은재능사주', hook: '아직 안 꺼내 쓴 무기가 있다' },
    'cmwzrsugd000707jvara54fc1': { name: '전생사주', hook: '전생의 버릇, 지금도 남아 있다' },
    'cmwzrtl5g000b07jjub2bgnyt': { name: '첫인상사주', hook: '남들 눈에 비친 나는 다르다' },
    'cmwzrtszs000g07jjw92t6k33': { name: '가족사주', hook: '제일 가까운데, 왜 제일 부딪칠까?' },
    'cmwzru0uh000308l2h6fv6aiw': { name: '외로움사주', hook: '사람들 속에 있어도 혼자인 느낌' },
    'cmwzru8oc000l07jjvypfhxx7': { name: '행운처방사주', hook: '모자란 기운, 이걸로 채운다' },
    'cmwzrugif000c07jv4gu7d9as': { name: '자존감사주', hook: '나는 왜 나를 못 믿을까?' }
  };

  // 사이트 전체: 영상이 뜨기 전 잠깐 보이는 회색 재생(삼각형) 표시 숨기기
  try {
    var gs = document.createElement('style');
    gs.textContent = 'video::-webkit-media-controls-start-playback-button,video::-webkit-media-controls-overlay-play-button{display:none!important;-webkit-appearance:none!important}';
    (document.head || document.documentElement).appendChild(gs);
  } catch (e) {}

  // ---------- 공통 ----------
  var TEST = /[?&]bkbtest=1/.test(location.search) || ls('bkb_free_test') === '1';
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function kstNow() { return new Date(Date.now() + 9 * 3600000); }
  function today() { return kstNow().toISOString().slice(0, 10); }
  function track(ev, extra) { try { window.dataLayer = window.dataLayer || []; var o = { event: ev }; for (var k in extra) o[k] = extra[k]; window.dataLayer.push(o); } catch (e) {} }
  function pidNow() { var m = location.pathname.match(/^\/f\/([a-z0-9]+)/); return m ? m[1] : ''; }
  function isOutro() { return /[?&]step=step_outro/.test(location.search); }
  function member() {
    var h = document.documentElement.innerHTML;
    if (/currentMember\\?"\s*:\s*null/.test(h)) return null;
    var m = h.match(/currentMember\\?"\s*:\s*\{[^}]*?\\?"name\\?"\s*:\s*\\?"([^"\\]+)/);
    return m ? m[1] : null;
  }
  function setRet(u) {
    var v = JSON.stringify({ u: u, t: Date.now() });
    ls('bkb_free_return', v);
    try { document.cookie = 'bkb_ret=' + encodeURIComponent(v) + ';path=/;max-age=600;domain=.bokggaebi.com;SameSite=Lax'; } catch (e) {}
  }
  function getRet() {
    var v = ls('bkb_free_return');
    if (!v) { var m = document.cookie.match(/(?:^|;\s*)bkb_ret=([^;]+)/); if (m) { try { v = decodeURIComponent(m[1]); } catch (e) {} } }
    try { return JSON.parse(v || 'null'); } catch (e) { return null; }
  }
  function clearRet() {
    try { localStorage.removeItem('bkb_free_return'); } catch (e) {}
    try { document.cookie = 'bkb_ret=;path=/;max-age=0;domain=.bokggaebi.com'; } catch (e) {}
  }
  function deviceId() { var d = ls('bkb_dev'); if (!d) { d = 'd' + Math.random().toString(36).slice(2) + Date.now().toString(36); ls('bkb_dev', d); } return d; }
  function progress(pid) { try { return (JSON.parse(ls('funnel-progress') || '{}'))[pid] || null; } catch (e) { return null; } }

  // ---------- 사주 계산 ----------
  var GAN_KO = { '甲': '갑', '乙': '을', '丙': '병', '丁': '정', '戊': '무', '己': '기', '庚': '경', '辛': '신', '壬': '임', '癸': '계' };
  var ZHI_KO = { '子': '자', '丑': '축', '寅': '인', '卯': '묘', '辰': '진', '巳': '사', '午': '오', '未': '미', '申': '신', '酉': '유', '戌': '술', '亥': '해' };
  var WX = { '甲': 0, '乙': 0, '寅': 0, '卯': 0, '丙': 1, '丁': 1, '巳': 1, '午': 1, '戊': 2, '己': 2, '辰': 2, '戌': 2, '丑': 2, '未': 2, '庚': 3, '辛': 3, '申': 3, '酉': 3, '壬': 4, '癸': 4, '亥': 4, '子': 4 };
  var WX_NAME = ['나무', '불', '흙', '쇠', '물'], WX_HAN = ['木', '火', '土', '金', '水'], WX_CLS = ['wood', 'fire', 'earth', 'metal', 'water'];
  var SS = { '比肩': '비견', '劫财': '겁재', '食神': '식신', '伤官': '상관', '偏财': '편재', '正财': '정재', '七杀': '편관', '正官': '정관', '偏印': '편인', '正印': '정인', '日主': '나 자신' };
  var DS = { '长生': '장생', '沐浴': '목욕', '冠带': '관대', '临官': '건록', '帝旺': '제왕', '衰': '쇠', '病': '병', '死': '사', '墓': '묘', '绝': '절', '胎': '태', '养': '양' };

  var LUNAR_SRC = ['https://cdn.jsdelivr.net/npm/lunar-javascript@1.7.8/lunar.js', 'https://unpkg.com/lunar-javascript@1.7.8/lunar.js', 'https://fastly.jsdelivr.net/npm/lunar-javascript@1.7.8/lunar.js'];
  function loadLunar(cb) {
    if (window.Lunar && window.Solar) return cb();
    var i = 0, done = false;
    var fin = function (e) { if (done) return; done = true; cb(e); };
    var next = function () {
      if (window.Lunar && window.Solar) return fin();
      if (i >= LUNAR_SRC.length) return fin('load');
      var s = document.createElement('script'), ok = false;
      s.src = LUNAR_SRC[i++];
      var tm = setTimeout(function () { if (!ok) next(); }, 6000);
      s.onload = function () { ok = true; clearTimeout(tm); if (window.Lunar && window.Solar) fin(); else next(); };
      s.onerror = function () { ok = true; clearTimeout(tm); next(); };
      document.head.appendChild(s);
    };
    next();
  }

  function calcSaju(fd) {
    var raw = String(fd.birthDate || ''), lunar = /\|lunar/.test(raw);
    var d = raw.split('|')[0].split('-'), y = +d[0], mo = +d[1], da = +d[2];
    var t = String(fd.birthTime || ''), hasTime = /^\d{1,2}:\d{2}$/.test(t);
    var hh = hasTime ? +t.split(':')[0] : 12, mi = hasTime ? +t.split(':')[1] : 0;
    var L = lunar ? window.Lunar.fromYmdHms(y, mo, da, hh, mi, 0) : window.Solar.fromYmdHms(y, mo, da, hh, mi, 0).getLunar();
    var e = L.getEightChar();
    var cols = [
      { k: 'time', label: '시주', sub: '태어난 시', gz: e.getTime(), ssg: e.getTimeShiShenGan(), ssz: e.getTimeShiShenZhi()[0], ds: e.getTimeDiShi() },
      { k: 'day', label: '일주', sub: '바로 너', gz: e.getDay(), ssg: '日主', ssz: e.getDayShiShenZhi()[0], ds: e.getDayDiShi() },
      { k: 'month', label: '월주', sub: '태어난 달', gz: e.getMonth(), ssg: e.getMonthShiShenGan(), ssz: e.getMonthShiShenZhi()[0], ds: e.getMonthDiShi() },
      { k: 'year', label: '연주', sub: '태어난 해', gz: e.getYear(), ssg: e.getYearShiShenGan(), ssz: e.getYearShiShenZhi()[0], ds: e.getYearDiShi() }
    ];
    if (!hasTime) cols[0].unknown = true;
    var cnt = [0, 0, 0, 0, 0];
    for (var i = 0; i < 4; i++) { if (cols[i].unknown) continue; cnt[WX[cols[i].gz.charAt(0)]]++; cnt[WX[cols[i].gz.charAt(1)]]++; }
    var dayGan = cols[1].gz.charAt(0);
    var max = Math.max.apply(null, cnt), min = Math.min.apply(null, cnt), many = [], few = [];
    for (i = 0; i < 5; i++) { if (cnt[i] === max) many.push(WX_NAME[i]); if (cnt[i] === min) few.push(WX_NAME[i]); }
    var solar = L.getSolar();
    var text = [
      '양력 ' + solar.toYmd() + (hasTime ? ' ' + t : ' (태어난 시간 모름 — 시주 없음)'),
      '여덟 글자: ' + cols.slice().reverse().filter(function (c) { return !c.unknown; }).map(function (c) { return c.label + ' ' + GAN_KO[c.gz.charAt(0)] + ZHI_KO[c.gz.charAt(1)] + '(' + WX_NAME[WX[c.gz.charAt(0)]] + '/' + WX_NAME[WX[c.gz.charAt(1)]] + ')'; }).join(', '),
      '일간(나): ' + GAN_KO[dayGan] + ' — ' + WX_NAME[WX[dayGan]] + ' 기운',
      '십성(천간/지지): ' + cols.slice().reverse().filter(function (c) { return !c.unknown; }).map(function (c) { return c.label + ' ' + SS[c.ssg] + '/' + SS[c.ssz]; }).join(', '),
      '오행 개수: ' + WX_NAME.map(function (n, j) { return n + ' ' + cnt[j]; }).join(', '),
      '가장 많은 기운: ' + many.join('·') + ' / 가장 적은 기운: ' + few.join('·') + (min === 0 ? ' (0개)' : '')
    ].join('\n');
    return { cols: cols, cnt: cnt, many: many, few: few, min: min, hasTime: hasTime, solar: solar.toYmd(), text: text, dayGan: dayGan };
  }

  // ---------- 화면 ----------
  var CSS = '#bkbF{position:fixed;inset:0;z-index:2147483000;background:#0b1022;overflow-y:auto;-webkit-overflow-scrolling:touch;color:#eef1ff;font-family:Pretendard,"Noto Sans KR",sans-serif}' +
    '#bkbF *{box-sizing:border-box}#bkbF .w{max-width:480px;margin:0 auto;padding-bottom:40px}' +
    '#bkbF .top{position:sticky;top:0;z-index:5;display:flex;align-items:center;justify-content:space-between;padding:12px 16px;background:rgba(11,16,34,.92);backdrop-filter:blur(6px)}' +
    '#bkbF .top a{color:#cfd6ff;text-decoration:none;font-size:14px}#bkbF .top b{font-size:14px}' +
    '#bkbF .cover{position:relative;aspect-ratio:9/14;overflow:hidden}#bkbF .cover video{width:100%;height:100%;object-fit:cover;display:block;background:transparent}#bkbF video::-webkit-media-controls,#bkbF video::-webkit-media-controls-start-playback-button,#bkbF video::-webkit-media-controls-overlay-play-button{display:none!important;-webkit-appearance:none}' +
    '#bkbF .cover .t{position:absolute;left:0;right:0;bottom:0;padding:60px 20px 22px;background:linear-gradient(transparent,rgba(11,16,34,.95))}' +
    '#bkbF .cover small{color:#ffd678;font-size:12px;letter-spacing:1px}#bkbF .cover h1{font-size:30px;font-weight:900;margin:6px 0}#bkbF .cover p{margin:0;color:#c4cbef;font-size:14px}' +
    '#bkbF .card{margin:18px 14px;padding:22px 16px 20px;border-radius:22px;background:radial-gradient(120% 70% at 50% 0%,#1e2a5c 0%,#121a3a 55%,#0d1330 100%);border:1px solid rgba(255,214,120,.25)}' +
    '#bkbF .tag{display:inline-block;font-size:11px;letter-spacing:2px;color:#ffd678;border:1px solid rgba(255,214,120,.5);border-radius:20px;padding:3px 10px}' +
    '#bkbF h2{font-size:20px;font-weight:900;margin:10px 0 4px}#bkbF .sub{font-size:12px;color:#aab3d9;margin-bottom:14px}#bkbF .sub b{color:#fff}' +
    '#bkbF table{width:100%;border-collapse:separate;border-spacing:5px 4px;table-layout:fixed}#bkbF th{font-size:13px;color:#cfd6ff;font-weight:700}#bkbF th small{display:block;font-size:10px;font-weight:400;color:#7f89b8}#bkbF th.me{color:#ffd678}' +
    '#bkbF td{text-align:center;font-size:11.5px;color:#c4cbef}#bkbF td.l{font-size:10px;color:#7f89b8;width:30px}#bkbF td.me{color:#ffd678}' +
    '#bkbF .blk{height:62px;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:900;font-size:21px;color:#fff;box-shadow:inset 0 -6px 12px rgba(0,0,0,.25),0 4px 10px rgba(0,0,0,.35)}#bkbF .blk small{font-size:11px;font-weight:500;opacity:.85}' +
    '#bkbF .wood{background:linear-gradient(160deg,#3fae6a,#1f6b3f)}#bkbF .fire{background:linear-gradient(160deg,#ff6b5a,#b3261e)}#bkbF .earth{background:linear-gradient(160deg,#ffcf5a,#d98a12);color:#3a2300}#bkbF .metal{background:linear-gradient(160deg,#e9edf5,#9aa3b5);color:#22283a}#bkbF .water{background:linear-gradient(160deg,#4a6fd8,#1c2f78)}' +
    '#bkbF .unk{background:rgba(255,255,255,.06);color:#6f78a6;border:1px dashed rgba(255,255,255,.2);box-shadow:none}#bkbF .mecol .blk{outline:2px solid #ffd678;outline-offset:2px}' +
    '#bkbF .sep{height:1px;background:linear-gradient(90deg,transparent,rgba(255,214,120,.4),transparent);margin:20px 0 16px}' +
    '#bkbF .ct{text-align:center;font-size:16px;font-weight:800}#bkbF .cs{text-align:center;font-size:11.5px;color:#aab3d9}' +
    '#bkbF .note{margin-top:6px;padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.06);font-size:13px;line-height:1.6}#bkbF .note b{color:#ffd678}' +
    '#bkbF .hi{margin:22px 18px 0;font-size:16px;line-height:1.7}#bkbF .hi b{color:#ffd678}' +
    '#bkbF .sec{margin:30px 0 0}#bkbF .sec img{width:100%;display:block;aspect-ratio:4/5;object-fit:cover;background:#121a3a}' +
    '#bkbF .sec .n{margin:18px 18px 4px;color:#ffd678;font-size:12px;letter-spacing:2px}#bkbF .sec h3{margin:0 18px 10px;font-size:21px;font-weight:900;line-height:1.4}' +
    '#bkbF .sec p{margin:0 18px 14px;font-size:15.5px;line-height:1.85;color:#e2e6fb;word-break:keep-all}' +
    '#bkbF .btn{display:block;margin:12px 18px;padding:16px;border-radius:14px;background:#d6231f;color:#fff;text-align:center;font-weight:800;font-size:16px;text-decoration:none;border:0;width:calc(100% - 36px);cursor:pointer}' +
    '#bkbF .btn.ghost{background:transparent;border:1px solid rgba(255,214,120,.5);color:#ffd678}#bkbF .btn.kakao{background:#fee500;color:#191600}' +
    '#bkbF .end{margin:34px 14px 0;padding:22px 16px;border-radius:22px;background:linear-gradient(160deg,#2a1530,#141a3a);border:1px solid rgba(255,214,120,.3)}#bkbF .end h4{margin:0 0 6px;font-size:18px}#bkbF .end p{margin:0 0 6px;color:#c4cbef;font-size:14px;line-height:1.6}#bkbF .end .btn{margin:12px 0 0;width:100%}' +
    '#bkbF .tm{margin:28px 0 0 18px;font-size:17px;font-weight:800}#bkbF .row{display:flex;gap:10px;overflow-x:auto;padding:12px 18px 4px;scrollbar-width:none}#bkbF .row::-webkit-scrollbar{display:none}' +
    '#bkbF .mini{flex:0 0 150px;min-height:110px;border-radius:16px;padding:14px;background:linear-gradient(160deg,#1e2a5c,#0d1330);border:1px solid rgba(255,255,255,.1);color:#fff;text-decoration:none}#bkbF .mini b{display:block;font-size:15px;margin-bottom:6px}#bkbF .mini span{font-size:12px;color:#aab3d9;line-height:1.5}#bkbF .mini i{font-style:normal;font-size:11px;color:#ffd678}' +
    '#bkbF .ld{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:30px;text-align:center}#bkbF .ld small{color:#ffd678;letter-spacing:2px;font-size:12px}#bkbF .ld h2{font-size:19px;margin:12px 0 26px}' +
    '#bkbF .bar{width:80%;max-width:340px;height:6px;border-radius:6px;background:rgba(255,255,255,.1);overflow:hidden}#bkbF .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffd678,#d6231f);transition:width .6s}#bkbF .pct{margin-top:10px;font-size:12px;color:#aab3d9}' +
    '#bkbF .box{min-height:100vh;display:flex;flex-direction:column;justify-content:center;padding:30px 4px;text-align:center}#bkbF .box h2{font-size:22px;line-height:1.5}#bkbF .box p{color:#c4cbef;line-height:1.7;margin:8px 18px 18px}#bkbF .clock{font-size:34px;font-weight:900;color:#ffd678;margin:6px 0 18px}' +
    '#bkbF .cursor{display:inline-block;width:8px;height:16px;background:#ffd678;vertical-align:-2px;animation:bkbb 1s infinite}@keyframes bkbb{50%{opacity:0}}' +
    '#bkbF .warn{margin:26px 18px 0;font-size:11px;color:#6f78a6;line-height:1.6;text-align:center}';

  var root = null;
  function open() {
    if (!document.getElementById('bkbFcss')) { var st = document.createElement('style'); st.id = 'bkbFcss'; st.textContent = CSS; document.head.appendChild(st); }
    if (!root) { root = document.createElement('div'); root.id = 'bkbF'; document.body.appendChild(root); document.documentElement.style.overflow = 'hidden'; }
    return root;
  }
  function close() { if (root) { root.remove(); root = null; document.documentElement.style.overflow = ''; } }
  function top(title) { return '<div class="top"><a href="/">← 홈</a><b>' + esc(title) + '</b><span style="width:40px"></span></div>'; }

  function showLogin(p) {
    var next = location.pathname + location.search;
    open().innerHTML = '<div class="w">' + top(p.name) + '<div class="box"><h2>카카오로 시작하면<br><span style="color:#ffd678">무료 풀이가 바로 열려</span></h2>' +
      '<p>하루 한 개, 매일 다른 무료 사주가 열려.<br>로그인하면 방금 적은 내용 그대로 이어서 볼 수 있어.</p>' +
      '<a class="btn kakao" id="bkbKakao" href="/auth/kakao/start?next=' + encodeURIComponent(next) + '">카카오로 3초 만에 시작하기</a></div></div>';
    var kb = document.getElementById('bkbKakao');
    if (kb) kb.addEventListener('click', function () { setRet(next); });
    track('bkb_free_login_wall', { product: p.key });
  }

  function showLimit(p, log) {
    var lp = P[log.pid] || {};
    open().innerHTML = '<div class="w">' + top(p.name) + '<div class="box"><h2>오늘의 무료 풀이는<br>이미 열어 봤어</h2>' +
      '<p>무료 사주는 하루에 한 개씩 열려.<br>다음 무료 풀이까지 남은 시간</p><div class="clock" id="bkbClock">--:--:--</div>' +
      '<a class="btn" href="/f/' + esc(log.pid) + '?step=step_outro">오늘 본 ' + esc(lp.name || '무료 풀이') + ' 다시 보기</a>' +
      '<a class="btn ghost" href="' + LIFE + '">기다리기 싫다면, 평생사주 보러 가기</a></div></div>';
    var tick = function () {
      var el = document.getElementById('bkbClock'); if (!el) return;
      var n = kstNow(), s = 86400 - (n.getUTCHours() * 3600 + n.getUTCMinutes() * 60 + n.getUTCSeconds());
      el.textContent = [Math.floor(s / 3600), Math.floor(s % 3600 / 60), s % 60].map(function (x) { return (x < 10 ? '0' : '') + x; }).join(':');
      setTimeout(tick, 1000);
    };
    tick();
    track('bkb_free_limit', { product: p.key });
  }

  function showLoading(p, name) {
    open().innerHTML = '<div class="w"><div class="ld"><small>' + esc(name) + '의 사주 분석 중</small><h2 id="bkbLdT">' + esc(p.loading[0]) + '</h2>' +
      '<div class="bar"><i id="bkbBar"></i></div><div class="pct" id="bkbPct">0%</div></div></div>';
    var pct = 0, i = 0;
    var timer = setInterval(function () {
      if (!document.getElementById('bkbBar')) return clearInterval(timer);
      pct = Math.min(95, pct + (pct < 60 ? 4 : pct < 85 ? 1.5 : 0.4));
      document.getElementById('bkbBar').style.width = pct + '%';
      document.getElementById('bkbPct').textContent = Math.round(pct) + '%';
      var idx = pct < 30 ? 0 : pct < 65 ? 1 : 2;
      if (idx !== i) { i = idx; document.getElementById('bkbLdT').textContent = p.loading[i]; }
    }, 600);
  }

  function wongukHtml(name, S) {
    var row = function (fn, cls) { return S.cols.map(function (c) { return fn(c); }).join(''); };
    var blk = function (ch, han, unknown) { if (unknown) return '<div class="blk unk">?<small>모름</small></div>'; return '<div class="blk ' + WX_CLS[WX[ch]] + '">' + (GAN_KO[ch] || ZHI_KO[ch]) + '<small>' + ch + '</small></div>'; };
    var h = '<div class="card"><span class="tag">네 사주 한눈에 보기</span><h2>' + esc(name) + '의 여덟 글자</h2>' +
      '<div class="sub">양력 ' + esc(S.solar) + ' · <b>일간 ' + GAN_KO[S.dayGan] + WX_NAME[WX[S.dayGan]] + '(' + S.dayGan + ')</b>이 바로 너야' + (S.hasTime ? '' : ' · 태어난 시간 모름') + '</div>' +
      '<table><tr><td class="l"></td>' + row(function (c) { return '<th' + (c.k === 'day' ? ' class="me"' : '') + '>' + c.label + '<small>' + c.sub + '</small></th>'; }) + '</tr>' +
      '<tr><td class="l">십성</td>' + row(function (c) { return '<td' + (c.k === 'day' ? ' class="me"' : '') + '>' + (c.unknown ? '-' : SS[c.ssg]) + '</td>'; }) + '</tr>' +
      '<tr><td class="l">천간</td>' + row(function (c) { return '<td' + (c.k === 'day' ? ' class="mecol"' : '') + '>' + blk(c.gz.charAt(0), 1, c.unknown) + '</td>'; }) + '</tr>' +
      '<tr><td class="l">지지</td>' + row(function (c) { return '<td' + (c.k === 'day' ? ' class="mecol"' : '') + '>' + blk(c.gz.charAt(1), 0, c.unknown) + '</td>'; }) + '</tr>' +
      '<tr><td class="l">십성</td>' + row(function (c) { return '<td>' + (c.unknown ? '-' : SS[c.ssz]) + '</td>'; }) + '</tr>' +
      '<tr><td class="l">운성</td>' + row(function (c) { return '<td>' + (c.unknown ? '-' : DS[c.ds]) + '</td>'; }) + '</tr></table>' +
      '<div class="sep"></div><div class="ct">네 안의 다섯 기운</div><div class="cs">여덟 글자 속 기운을 세어 봤어</div>' + ohaengSvg(S.cnt) +
      '<div class="note">많은 기운 <b>' + S.many.join('·') + '</b> · ' + (S.min === 0 ? '없는 기운 <b>' : '적은 기운 <b>') + S.few.join('·') + '</b><br>이 균형이 네 이야기의 열쇠야.</div></div>';
    return h;
  }

  function ohaengSvg(cnt) {
    var pos = [[180, 52], [306, 140], [258, 268], [102, 268], [54, 140]];
    var grad = [['#7ff0a8', '#1f6b3f'], ['#ffb3a6', '#b3261e'], ['#fff0b8', '#d98a12'], ['#ffffff', '#8b94a8'], ['#a9c0ff', '#1c2f78']];
    var dark = [0, 0, 1, 1, 0];
    var s = '<svg viewBox="0 0 360 330" width="100%"><defs>';
    for (var i = 0; i < 5; i++) s += '<radialGradient id="bkbg' + i + '"><stop offset="0" stop-color="' + grad[i][0] + '"/><stop offset="1" stop-color="' + grad[i][1] + '"/></radialGradient>';
    s += '<filter id="bkbgl"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
    s += '<polygon points="180,52 306,140 258,268 102,268 54,140" fill="none" stroke="rgba(255,214,120,.35)" stroke-width="1.5" stroke-dasharray="5 5"/>';
    s += '<polygon points="180,52 258,268 54,140 306,140 102,268" fill="none" stroke="rgba(255,120,120,.22)" stroke-width="1.2"/>';
    for (i = 0; i < 5; i++) {
      var x = pos[i][0], y = pos[i][1], c = cnt[i], r = c === 0 ? 24 : Math.min(44, 26 + c * 5), fc = dark[i] ? (i === 2 ? '#3a2300' : '#22283a') : '#fff';
      if (c === 0) s += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#141b3a" stroke="rgba(255,255,255,.35)" stroke-dasharray="4 4"/>';
      else s += '<g filter="url(#bkbgl)"><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#bkbg' + i + ')"/></g>';
      s += '<text x="' + x + '" y="' + (y - 1) + '" text-anchor="middle" font-size="20" font-weight="900" fill="' + (c === 0 ? '#6f78a6' : fc) + '">' + WX_HAN[i] + '</text>';
      s += '<text x="' + x + '" y="' + (y + 15) + '" text-anchor="middle" font-size="10" fill="' + (c === 0 ? '#6f78a6' : fc) + '">' + WX_NAME[i] + '</text>';
      s += '<text x="' + x + '" y="' + (y + r + 18) + '" text-anchor="middle" font-size="14" font-weight="800" fill="' + (c === 0 ? '#ff8a80' : '#eef1ff') + '">' + c + '개</text>';
    }
    return s + '</svg>';
  }

  function splitSections(txt) {
    var parts = String(txt || '').split(/^\s*##\s.*$/m).slice(1);
    return [0, 1, 2].map(function (i) { return (parts[i] || '').trim(); });
  }
  function paras(t) { return t ? t.split(/\n\s*\n|\n/).filter(function (x) { return x.trim(); }).map(function (x) { return '<p>' + esc(x.trim()).replace(/\*\*(.+?)\*\*/g, '<b style="color:#ffd678">$1</b>') + '</p>'; }).join('') : ''; }

  function render(pid, p, name, S, txt, done) {
    var secs = splitSections(txt);
    var box = document.getElementById('bkbRes');
    if (!box) {
      var h = '<div class="w" id="bkbRes">' + top(p.name) +
        '<div class="cover" style="background:#0b1022 url(' + IMG + (p.poster || '') + ') center/cover no-repeat"><video src="' + esc(p.video) + '"' + (p.poster ? ' poster="' + IMG + p.poster + '"' : '') + ' autoplay muted loop playsinline preload="auto" disablepictureinpicture controlslist="nodownload nofullscreen noremoteplayback"></video><div class="t"><small>' + esc(name) + '의 무료 사주</small><h1>' + esc(p.name) + '</h1><p>' + esc(p.hook) + '</p></div></div>' +
        '<div class="hi"><b>' + esc(name) + '</b>, 왔구나. ' + (p.hello || '') + '</div>' +
        (S ? wongukHtml(name, S) : '');
      for (var i = 0; i < 3; i++) {
        h += '<div class="sec"><img src="' + IMG + p.imgs[i] + '" alt="" loading="lazy"><div class="n">0' + (i + 1) + '</div><h3>' + esc(p.sections[i]) + '</h3><div id="bkbSec' + i + '"></div></div>';
      }
      h += '<div id="bkbEnd"></div></div>';
      open().innerHTML = h;
    }
    for (var k = 0; k < 3; k++) {
      var el = document.getElementById('bkbSec' + k);
      var html = secs[k] ? paras(secs[k]) : (done ? '' : '<p><span class="cursor"></span></p>');
      if (el && el.getAttribute('data-h') !== html) { el.innerHTML = html; el.setAttribute('data-h', html); }
    }
    var end = document.getElementById('bkbEnd');
    if (done && end && !end.innerHTML) {
      var e = '<div class="end"><h4>여기까지가 무료 풀이야</h4><p>힘이 새는 이유는 알았어. 이제 네 인생 전체 물길이 궁금하지 않아?<br>언제 터지고, 어디서 돈이 새는지 평생사주에 다 담았어.</p><a class="btn" href="' + LIFE + '">내 평생사주 열어 보기</a></div>' +
        '<div class="tm">내일 열리는 무료 사주</div><div class="row">';
      for (var id in P) if (id !== pid) e += '<a class="mini" href="/f/' + id + '"><i>무료</i><b>' + esc(P[id].name) + '</b><span>' + esc(P[id].hook) + '</span></a>';
      e += '</div><div class="warn">이 풀이는 명리학 이론에 근거한 참고 자료야. 의료·법률·투자 판단의 근거로 쓰지 말고, 중요한 결정은 꼭 전문가와 상의해.</div>';
      end.innerHTML = e;
    }
  }

  function sampleText(name) {
    return '## 1\n' + name + ', 너는 쉬어도 쉰 게 아니야. 몸은 소파에 누워 있는데 머릿속은 아직 회사에 앉아 있거든. 네 사주는 불 기운이 받쳐 주는 구조라, 남들보다 빨리 타오르고 빨리 닳아.\n\n주말에 열 시간을 자도 월요일이 무거운 건 게을러서가 아니야. 충전기는 꽂혀 있는데 콘센트에 전기가 안 들어오는 상태, 그게 지금의 너야.\n' +
      '## 2\n네 힘을 갉아먹는 건 사람이야. 만나고 오면 녹초가 된다고 했지? 네 사주엔 남의 기분까지 대신 짊어지는 자리가 있어. 웃어 주고, 맞춰 주고, 돌아오는 길에 혼자 꺼져.\n\n문제는 네가 그걸 \'원래 나는 이래\' 하고 넘긴다는 거야. 새는 구멍을 모르면 아무리 채워도 소용없어.\n' +
      '## 3\n너한테 필요한 건 더 긴 잠이 아니라 물 기운이야. 하루 20분, 휴대폰 없이 물 가까이 걷거나 따뜻한 물에 몸을 담가 봐. 머릿속 불이 가라앉아야 진짜 충전이 시작돼.\n\n그리고 일주일에 한 번은 아무하고도 약속 없는 저녁을 만들어. 그 저녁이 네 배터리를 다시 100%로 채우는 콘센트야.';
  }

  // 풀이 완성 → 카카오 채널로 안내
  function showDone(p, name) {
    open().innerHTML = '<div class="w"><div class="box">' +
      '<div style="font-size:46px">💌</div>' +
      '<h2>' + esc(name) + ', 풀이가 완성됐어</h2>' +
      '<p>카카오 채널 채팅방 아래 메뉴에서<br><b style="color:#ffd678">「오늘의 무료 풀이」</b>를 누르면 바로 열려.</p>' +
      '<a class="btn kakao" id="bkbGoCh" href="' + CHANNEL + '">카카오 채널에서 풀이 보기</a>' +
      '<a href="' + TODAY + '" style="display:block;margin-top:18px;font-size:13px;color:#7f89b8;text-decoration:underline">채널이 안 열리면 여기서 바로 보기</a>' +
      '</div></div>';
    var g = document.getElementById('bkbGoCh');
    if (g) g.addEventListener('click', function () { track('bkb_free_to_channel', { product: p.key }); });
  }

  // 결과 기록(저장된 것)으로 결과지 그리기
  function showRecord(rec) {
    var p = P[rec.pid];
    if (!p) return false;
    loadLunar(function (err) {
      var S = null;
      if (!err) { try { S = calcSaju(rec.fd || { birthDate: rec.birthDate, birthTime: rec.birthTime, gender: rec.gender }); } catch (e) { S = null; } }
      render(rec.pid, p, rec.name || '너', S, rec.txt, true);
      track('bkb_free_view', { product: p.key });
    });
    return true;
  }

  // 채널 메뉴 '오늘의 무료 풀이' 주소로 들어왔을 때
  var todayBusy = false;
  function runToday() {
    if (todayBusy) return; todayBusy = true;
    var day = today(), log = {};
    try { log = JSON.parse(ls('bkb_free_log') || '{}'); } catch (e) {}
    var rq = (location.search.match(/[?&]rid=([a-z0-9]+)/) || [])[1];
    open().innerHTML = '<div class="w"><div class="ld"><p style="text-align:center;color:#ffd678;margin:40vh 0 14px;font-size:16px">오늘 본 풀이 여는 중…</p><div class="bar"><i style="width:30%"></i></div></div></div>';
    setTimeout(function () { if (root && !document.getElementById('bkbRes') && !document.getElementById('bkbBirth') && !document.getElementById('bkbTodayLogin')) { root.innerHTML = '<div class="w">' + top('오늘의 무료 풀이') + '<div class="box"><h2>풀이를 여는 게 늦어지고 있어</h2><p>인터넷 연결을 확인하고 다시 눌러 줘.</p><a class="btn" href="javascript:location.reload()">다시 열기</a></div></div>'; } }, 20000);
    if (!rq && log.d === day && log.txt && P[log.pid]) { showRecord(log); return; }
    var fetchRid = function (rid) {
      fetch(WORKER + '?rid=' + rid).then(function (r) { return r.ok ? r.json() : null; }).then(function (rec) {
        if (rec && rec.txt && showRecord(rec)) { ls('bkb_free_log', JSON.stringify({ d: day, pid: rec.pid, txt: rec.txt, rid: rid, name: rec.name, fd: { birthDate: rec.birthDate, birthTime: rec.birthTime, gender: rec.gender } })); return; }
        findForm('풀이를 찾지 못했어. 생년월일을 다시 확인해 줘.');
      }).catch(function () { findForm('잠깐 연결이 불안정해. 다시 시도해 줘.'); });
    };
    if (rq) return fetchRid(rq);
    var who = member();
    if (!who) {
      open().innerHTML = '<div class="w">' + top('오늘의 무료 풀이') + '<div class="box"><h2>카카오로 로그인하면<br><span style="color:#ffd678">오늘 본 풀이가 바로 열려</span></h2><p>풀이를 볼 때 쓴 카카오 계정으로 로그인해 줘.</p>' +
        '<a class="btn kakao" id="bkbTodayLogin" href="/auth/kakao/start?next=' + encodeURIComponent(TODAY) + '">카카오로 3초 만에 로그인</a></div></div>';
      var tl = document.getElementById('bkbTodayLogin');
      if (tl) tl.addEventListener('click', function () { setRet(TODAY); });
      return;
    }
    function findForm(msg) {
      open().innerHTML = '<div class="w">' + top('오늘의 무료 풀이') + '<div class="box"><h2>' + esc(who) + ', 오늘 본 풀이를 찾을게</h2><p>' + (msg || '풀이 볼 때 넣은 생년월일만 입력해 줘.') + '</p>' +
        '<input id="bkbBirth" type="date" style="display:block;width:calc(100% - 36px);margin:0 18px 12px;padding:14px;border-radius:12px;border:1px solid rgba(255,214,120,.4);background:#121a3a;color:#fff;font-size:16px">' +
        '<button class="btn" id="bkbFind">풀이 열기</button>' +
        '<a class="btn ghost" href="/">오늘의 무료 사주 고르러 가기</a></div></div>';
      document.getElementById('bkbFind').onclick = function () {
        var b = document.getElementById('bkbBirth').value;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(b)) return;
        open().innerHTML = '<div class="w"><div class="ld"><div class="bar"><i style="width:50%"></i></div></div></div>';
        fetch(WORKER + '?member=' + encodeURIComponent(who) + '&birth=' + b).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
          if (j && j.rid) fetchRid(j.rid); else findForm('그 생년월일로 오늘 본 풀이가 없어. 다시 확인해 줘.');
        }).catch(function () { findForm('잠깐 연결이 불안정해. 다시 시도해 줘.'); });
      };
    }
    findForm();
  }

  // ---------- 실행 ----------
  var running = false;
  function run() {
    if (/[?&]bkbfree=today/.test(location.search)) { if (WORKER || TEST) runToday(); return; }
    var pid = pidNow(), p = P[pid];
    if (!p || !p.ready || !isOutro()) { if (root && !isOutro()) close(); return; }
    if (!WORKER && !TEST) return;   // 안전장치: 중간 서버 연결 전에는 손님 화면에 아무것도 안 함
    if (running) return; running = true;
    open().innerHTML = '<div class="w"><div class="ld"><div class="bar"><i style="width:5%"></i></div></div></div>';

    var who = member();
    if (!who && !TEST) { running = false; return showLogin(p); }

    var day = today(), log = {};
    try { log = JSON.parse(ls('bkb_free_log') || '{}'); } catch (e) {}
    var fp = progress(pid);
    var fd = fp && fp.formData;
    if (!fd || !fd.birthDate) {
      open().innerHTML = '<div class="w">' + top(p.name) + '<div class="box"><h2>입력한 내용이 없어</h2><p>처음부터 다시 적어 줘.</p><a class="btn" href="/f/' + pid + '">처음부터 하기</a></div></div>';
      running = false; return;
    }
    var name = String(fd.name || who || '너').slice(0, 20);

    if (log.d === day && log.pid !== pid && !TEST) { running = false; return showLimit(p, log); }

    loadLunar(function (err) {
      if (err) { open().innerHTML = '<div class="w"><div class="box"><h2>잠깐 연결이 불안정해</h2><a class="btn" href="javascript:location.reload()">다시 시도</a></div></div>'; running = false; return; }
      var S = calcSaju(fd);
      if (log.d === day && log.pid === pid && log.txt) { showDone(p, name); running = false; return; }

      var ans = (fp.answers || {}), choices = [];
      for (var k in ans) for (var q in ans[k]) { var m = String(ans[k][q]).match(/(\d+)$/); if (m && p.choices[+m[1] - 1]) choices.push(p.choices[+m[1] - 1]); }
      var worry = ''; for (var f in (fp.freeform || {})) worry += fp.freeform[f] + ' ';

      var rid = Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
      showLoading(p, name);
      track('bkb_free_start', { product: p.key });
      var finish = function (txt) {
        ls('bkb_free_log', JSON.stringify({ d: day, pid: pid, txt: txt, rid: rid, name: name, fd: { birthDate: fd.birthDate, birthTime: fd.birthTime, gender: fd.gender } }));
        showDone(p, name); running = false;
        track('bkb_free_done', { product: p.key });
      };

      if (!WORKER || ls('bkb_free_sample') === '1') { setTimeout(function () { finish(sampleText(name)); }, TEST ? 2500 : 4000); return; }

      fetch(WORKER, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pid: pid, rid: rid, member: who || '', device: deviceId(), name: name, gender: fd.gender, birthDate: String(fd.birthDate || '').split('|')[0], birthDateRaw: fd.birthDate, birthTime: fd.birthTime || '', saju: { text: S.text }, choices: choices, worry: worry.trim(), test: ls('bkb_free_testkey') || '' })
      }).then(function (r) {
        if (r.status === 429) { running = false; return showLimit(p, { pid: log.pid || pid }); }
        if (r.status === 401) { running = false; return showLogin(p); }
        if (!r.ok || !r.body) throw new Error('engine ' + r.status);
        var rd = r.body.getReader(), dec = new TextDecoder(), txt = '', first = true;
        var pump = function () {
          return rd.read().then(function (x) {
            if (x.done) return finish(txt);
            txt += dec.decode(x.value, { stream: true });

            return pump();
          });
        };
        return pump();
      }).catch(function () {
        open().innerHTML = '<div class="w"><div class="box"><h2>풀이가 잠깐 막혔어</h2><p>잠시 뒤 다시 눌러 줘.</p><a class="btn" href="javascript:location.reload()">다시 시도</a></div></div>';
        running = false;
      });
    });
  }

  // 카카오 로그인 후 첫 화면으로 돌아오면, 보던 무료 사주 결과 화면으로 다시 보내기 (10분 안, 로그인된 경우만)
  (function () {
    var r = getRet();
    if (!r || !r.u) return;
    if (Date.now() - r.t > 600000) { clearRet(); return; }
    if (location.pathname + location.search === r.u) { clearRet(); return; }
    if (/^\/auth\//.test(location.pathname)) return;
    // 로그인 후 홈에 떨어지면 홈·팝업이 비치지 않게 바로 가림막을 씌움
    var cover = null;
    if (location.pathname === '/' && !/bkbfree=/.test(location.search)) {
      cover = document.createElement('div');
      cover.setAttribute('style', 'position:fixed;inset:0;z-index:2147483646;background:#0b0b1f;color:#ffd678;display:flex;align-items:center;justify-content:center;font:700 17px Pretendard,"Noto Sans KR",sans-serif;text-align:center;line-height:1.6');
      cover.innerHTML = '로그인 완료!<br><span style="color:#c4cbef;font-weight:500;font-size:15px">보던 풀이로 돌아가는 중…</span>';
      (document.body || document.documentElement).appendChild(cover);
    }
    var tries = 0;
    var chk = setInterval(function () {
      tries++;
      if (tries === 20 && cover && !member()) { cover.remove(); cover = null; }
      if (member()) { clearInterval(chk); clearRet(); location.replace(r.u); }
      else if (tries > 50) { clearInterval(chk); if (cover) cover.remove(); clearRet(); }
    }, 300);
  })();

  // 표지에서 '시작하기'를 누르면, 로그인 안 한 손님에게 카카오 팝업을 먼저 띄움 (조선사주 방식)
  function showStartLogin(pid, p) {
    if (document.getElementById('bkbSheet')) return;
    if (!document.getElementById('bkbFcss')) { var st = document.createElement('style'); st.id = 'bkbFcss'; st.textContent = CSS; document.head.appendChild(st); }
    var back = '/f/' + pid + '?step=step_middle';
    var d = document.createElement('div'); d.id = 'bkbSheet';
    d.setAttribute('style', 'position:fixed;inset:0;z-index:2147483001;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:16px;font-family:Pretendard,"Noto Sans KR",sans-serif');
    d.innerHTML = '<div style="position:relative;width:100%;max-width:420px;max-height:96vh;overflow:auto;background:#0b0b1f;border-radius:26px;color:#eef1ff;text-align:center;border:1px solid rgba(255,214,120,.35);box-shadow:0 20px 60px rgba(0,0,0,.6)">' +
      '<button id="bkbSheetX" aria-label="닫기" style="position:absolute;right:10px;top:10px;z-index:3;background:rgba(0,0,0,.4);border:0;border-radius:50%;width:38px;height:38px;color:#fff;font-size:26px;line-height:38px;cursor:pointer">×</button>' +
      '<div style="position:relative;width:100%;aspect-ratio:4/5;background:#0b0b1f url(' + IMG + 'kakao_popup.webp?v=1) center top/cover no-repeat;border-radius:26px 26px 0 0">' +
      '<div style="position:absolute;left:0;right:0;bottom:3%;padding:0 18px">' +
      '<div style="font-size:15px;color:#c4cbef">카카오 채널 추가하면</div>' +
      '<div style="font-size:24px;font-weight:900;line-height:1.3;margin-top:2px">' + esc(p.name) + ' 무료 풀이<br><span style="color:#ffd678">매일 하나씩 바로 열려!</span></div>' +
      '</div></div>' +
      '<div style="padding:4px 20px 22px"><a id="bkbSheetGo" href="/auth/kakao/start?next=' + encodeURIComponent(back) + '" style="display:block;padding:19px;border-radius:16px;background:#fee500;color:#191600;font-weight:900;font-size:18px;text-decoration:none">💬 카카오로 3초 만에 시작하기</a></div></div>';
    document.body.appendChild(d);
    document.getElementById('bkbSheetX').onclick = function () { d.remove(); };
    d.addEventListener('click', function (e) { if (e.target === d) d.remove(); });
    document.getElementById('bkbSheetGo').addEventListener('click', function () { setRet(back); });
    track('bkb_free_login_start', { product: p.key });
  }
  document.addEventListener('click', function (e) {
    var pid = pidNow(), p = P[pid];
    if (!p || !p.ready || isOutro() || TEST) return;
    if (/[?&]step=/.test(location.search) && !/[?&]step=step_intro/.test(location.search)) return;
    var b = e.target && e.target.closest ? e.target.closest('button,a') : null;
    if (!b || !/시작하기/.test(b.innerText || '') || b.id === 'bkbSheetGo') return;
    if (member()) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    showStartLogin(pid, p);
  }, true);

  var last = '';
  setInterval(function () { var u = location.pathname + location.search; if (u !== last) { last = u; run(); } }, 300);
  run();
})();
