/* مدخل سينمائي لمرجع الأنظمة السعودية: كائن ثلاثي الأبعاد من نقاط يتحوّل مع التمرير
   (نص ← علّة ← حجة ← حكم) ثم أرقام الموقع وزر الدخول. بلا مكتبات خارجية، ويعمل دون إنترنت. */
(function () {
  'use strict';
  var KEY = 'introSeen';
  var seen = false;
  try { seen = sessionStorage.getItem(KEY) === '1'; } catch (e) {}
  var forced = location.hash === '#intro';
  if ((seen || location.hash) && !forced) return;

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var STAGES = [
    { k: '١ · القراءة', h: 'نقرأ النص', p: 'كل حكم يبدأ بمادة. ٢٬٦٨٨ مادة من ثمانية أنظمة، تبحث فيها بالكلمة أو برقم المادة.' },
    { k: '٢ · العلّة', h: 'نستخرج العلّة', p: 'ماذا قصد النظام؟ روابط بين المواد، ومقارنة مادتين، وخريطة ذهنية تجمع الشتات.' },
    { k: '٣ · الحجة', h: 'نبني الحجة', p: 'مسارات خطوة بخطوة، وحاسبات المكافأة والإشعار ومواعيد الاعتراض.' },
    { k: '٤ · الحكم', h: 'نصل إلى الحكم', p: 'قاعة الجلسات: قاضٍ وكاتب وخصم، وتنتهي الجلسة بحكم ومحضر وتقييم.' }
  ];
  var STATS = [
    [2688, 'مادة نظامية'],
    [8, 'أنظمة سعودية'],
    [136, 'قضية ومشكلة تدريبية'],
    [4, 'جلسات ترافع']
  ];
  var OWNER = 'محمد غازي الحربي', PHONE = '0591180138';

  /* ---------- أنماط ---------- */
  var css = '#intro{position:fixed;inset:0;z-index:99999;background:#0E1714;color:#E6EEEA;overflow-y:auto;overflow-x:hidden;direction:rtl;font-family:"IBM Plex Sans Arabic",Tahoma,system-ui,sans-serif;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;transition:opacity .6s ease}' +
    '#intro.out{opacity:0;pointer-events:none}' +
    '#intro .track{height:640vh;position:relative}' +
    '#intro .stage{position:sticky;top:0;height:100vh;height:100dvh;overflow:hidden}' +
    '#intro canvas{position:absolute;inset:0;width:100%;height:100%;display:block}' +
    '#intro .vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(120% 90% at 50% 45%,transparent 55%,rgba(0,0,0,.7))}' +
    '#intro .txt{position:absolute;right:6vw;left:6vw;top:max(7vh,56px);opacity:0;transform:translateY(14px);transition:none;pointer-events:none}' +
    '#intro .kick{font-size:13px;letter-spacing:.04em;color:#4FD1AE;margin-bottom:10px;font-weight:600}' +
    '#intro .hd{font-size:clamp(46px,14vw,88px);line-height:1.08;font-weight:700;margin:0;color:#E6EEEA;text-shadow:0 0 40px rgba(79,209,174,.22)}' +
    '#intro .sub{margin:14px 0 0;max-width:34ch;font-size:clamp(15px,3.9vw,19px);line-height:1.9;color:#9FB1AA}' +
    '#intro .skip{position:absolute;top:max(14px,env(safe-area-inset-top));left:14px;z-index:3;background:rgba(255,255,255,.06);border:1px solid rgba(79,209,174,.35);color:#E6EEEA;border-radius:999px;padding:8px 16px;font:600 13px inherit;font-family:inherit;cursor:pointer;backdrop-filter:blur(6px)}' +
    '#intro .skip:focus-visible,#intro .go:focus-visible{outline:2px solid #4FD1AE;outline-offset:3px}' +
    '#intro .prog{position:absolute;right:0;top:0;height:2px;width:0;background:linear-gradient(90deg,#0B6B55,#4FD1AE);z-index:3}' +
    '#intro .hint{position:absolute;bottom:max(22px,env(safe-area-inset-bottom));left:0;right:0;text-align:center;font-size:12.5px;color:#9FB1AA;pointer-events:none;transition:opacity .3s}' +
    '#intro .hint i{display:block;margin:8px auto 0;width:1px;height:34px;background:linear-gradient(#4FD1AE,transparent);animation:ihint 1.8s ease-in-out infinite}' +
    '@keyframes ihint{0%{transform:scaleY(.2);transform-origin:top}60%{transform:scaleY(1);transform-origin:top}100%{transform:scaleY(1);transform-origin:bottom;opacity:0}}' +
    '#intro .fin{position:absolute;right:6vw;left:6vw;bottom:max(6vh,34px);opacity:0;pointer-events:none}' +
    '#intro .fin.on{pointer-events:auto}' +
    '#intro .grid{display:grid;grid-template-columns:1fr 1fr;gap:18px 14px;margin-bottom:26px}' +
    '#intro .grid b{display:block;font-size:clamp(34px,10vw,58px);font-weight:700;line-height:1;color:#E6EEEA;font-variant-numeric:tabular-nums;direction:ltr;text-align:right}' +
    '#intro .grid span{display:block;margin-top:6px;font-size:13.5px;color:#9FB1AA}' +
    '#intro .go{display:block;width:100%;max-width:420px;border:0;border-radius:14px;padding:16px 20px;background:#4FD1AE;color:#06201A;font:700 18px inherit;font-family:inherit;cursor:pointer;box-shadow:0 10px 40px rgba(79,209,174,.22)}' +
    '#intro .who{margin-top:16px;font-size:13px;color:#9FB1AA;line-height:1.9}' +
    '#intro .who a{color:#E6EEEA;text-decoration:none;border-bottom:1px solid rgba(79,209,174,.4)}' +
    '@media (min-width:900px){#intro .txt{right:8vw;left:auto;max-width:46vw}#intro .fin{right:8vw;left:auto;max-width:520px}#intro .grid{grid-template-columns:repeat(4,1fr)}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- هيكل ---------- */
  var el = document.createElement('div');
  el.id = 'intro'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'مقدمة مرجع الأنظمة السعودية');
  var tx = STAGES.map(function (s) {
    return '<div class="txt"><div class="kick">' + s.k + '</div><h2 class="hd">' + s.h + '</h2><p class="sub">' + s.p + '</p></div>';
  }).join('');
  var grid = STATS.map(function (s) { return '<div><b data-n="' + s[0] + '">0</b><span>' + s[1] + '</span></div>'; }).join('');
  el.innerHTML = '<div class="track"><div class="stage">' +
    '<canvas aria-hidden="true"></canvas><div class="vig"></div><div class="prog"></div>' +
    '<button class="skip" type="button">تخطي</button>' + tx +
    '<div class="fin"><div class="kick">جاهز للمرافعة</div><div class="grid">' + grid + '</div>' +
    '<button class="go" type="button">ادخل إلى المرجع</button>' +
    '<div class="who">' + OWNER + ' · <a href="tel:' + PHONE + '">' + PHONE + '</a><br>مرجع تعليمي وليس استشارة قانونية</div></div>' +
    '<div class="hint">مرّر للأسفل<i></i></div></div></div>';
  document.body.appendChild(el);
  document.documentElement.style.overflow = 'hidden';

  var canvas = el.querySelector('canvas'), ctx = canvas.getContext('2d');
  var txts = el.querySelectorAll('.txt'), fin = el.querySelector('.fin'), hint = el.querySelector('.hint'),
      prog = el.querySelector('.prog'), nums = el.querySelectorAll('.grid b');

  /* ---------- نقاط الأشكال ---------- */
  var N = reduce ? 900 : (innerWidth < 700 ? 1700 : 2800);
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function gauss() { return (rnd() + rnd() + rnd() - 1.5) / 1.5; }
  var S = [[], [], [], [], []];   // 5 أشكال، كل نقطة [x,y,z,wave]
  var i, a, b, t, p;

  // 0: هلال ريشي من غبار
  for (i = 0; i < N; i++) {
    p = [0, 0, 0, 0];
    if (rnd() < 0.2) { p = [gauss() * 0.32, gauss() * 0.32, gauss() * 0.32, 0]; }
    else {
      t = rnd(); a = -0.5 + t * 3.0; var w = (1 - t * 0.7) * 0.2, o = (rnd() - 0.5) * w;
      p = [Math.cos(a) * (0.78 + o), Math.sin(a) * (0.78 + o), gauss() * 0.14, 0];
    }
    S[0].push(p);
  }
  // 1: لبّ كروي متوهج
  for (i = 0; i < N; i++) {
    a = rnd() * 6.2832; b = Math.acos(2 * rnd() - 1); var r = 0.42 + Math.abs(gauss()) * 0.22 + (rnd() < 0.12 ? 0.25 : 0);
    S[1].push([r * Math.sin(b) * Math.cos(a), r * Math.cos(b), r * Math.sin(b) * Math.sin(a), 0]);
  }
  // 2: كرة سلكية فوق شبكة موجية
  var nw = Math.floor(N * 0.42);
  for (i = 0; i < N; i++) {
    if (i < nw) {
      var line = rnd() < 0.5; a = rnd() * 6.2832; b = rnd() * Math.PI;
      if (line) { var lat = Math.round(b / Math.PI * 9) / 9 * Math.PI; b = lat; }
      else { a = Math.round(a / 6.2832 * 14) / 14 * 6.2832; }
      S[2].push([0.5 * Math.sin(b) * Math.cos(a), 0.22 + 0.5 * Math.cos(b), 0.5 * Math.sin(b) * Math.sin(a), 0]);
    } else {
      var gx = Math.round((rnd() * 2.4 - 1.2) * 12) / 12, gz = (rnd() * 2.4 - 1.2);
      if (rnd() < 0.5) { var tmp = gx; gx = gz; gz = tmp; }
      S[2].push([gx, -0.62, gz, 1]);
    }
  }
  // 3: ميزان العدل
  for (i = 0; i < N; i++) {
    t = rnd(); var q = rnd(), s3;
    if (q < 0.11) s3 = [gauss() * 0.012, -0.7 + t * 1.3, gauss() * 0.012];                    // العمود
    else if (q < 0.20) { a = rnd() * 6.2832; s3 = [Math.cos(a) * (0.1 + t * 0.34), -0.74, Math.sin(a) * (0.1 + t * 0.34) * 0.5]; } // القاعدة
    else if (q < 0.33) s3 = [(t - 0.5) * 1.7, 0.6 + gauss() * 0.01, gauss() * 0.01];            // العارضة
    else if (q < 0.37) { a = rnd() * 6.2832; s3 = [Math.cos(a) * 0.07, 0.69 + Math.sin(a) * 0.07, 0]; } // الرأس
    else {
      var side = rnd() < 0.5 ? -1 : 1, cx = side * 0.85;
      if (q < 0.55) { var d = rnd() < 0.5 ? -1 : 1; s3 = [cx + d * 0.3 * t, 0.6 - t * 0.55, gauss() * 0.01]; }   // الحبال
      else { a = Math.PI + rnd() * Math.PI; var rr = 0.3 + (rnd() < 0.1 ? 0.01 : 0);
        s3 = [cx + Math.cos(a) * rr, 0.05 + Math.sin(a) * rr * 0.55, gauss() * 0.02]; }                           // الكفّتان
    }
    s3.push(0); S[3].push(s3);
  }
  // 4: حلقة هادئة
  for (i = 0; i < N; i++) {
    a = rnd() * 6.2832; var rr4 = 0.9 + gauss() * 0.1;
    S[4].push([Math.cos(a) * rr4 * 0.8, gauss() * 0.03 + 0.78, Math.sin(a) * rr4 * 0.5, 0]);
  }

  var cur = [], rate = [];
  for (i = 0; i < N; i++) { cur.push([S[0][i][0], S[0][i][1], S[0][i][2]]); rate.push(0.045 + rnd() * 0.09); }

  /* ---------- حجم الرسم ---------- */
  var W = 0, H = 0, dpr = 1;
  function fit() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
  }
  fit(); addEventListener('resize', fit);

  /* ---------- التمرير ---------- */
  var P = 0, sm = 0;
  function onScroll() {
    var max = el.scrollHeight - el.clientHeight;
    P = max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 0;
  }
  el.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  function ss(x) { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }
  function cl(x) { return Math.min(1, Math.max(0, x)); }

  /* ---------- الحلقة ---------- */
  var raf = 0, t0 = performance.now(), counted = false, cntT = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    var time = (now - t0) / 1000;
    sm += (P - sm) * 0.12;
    var s = sm * 4, k = Math.min(3, Math.floor(s)), f = ss((s - k - 0.3) / 0.4);
    if (s >= 4) { k = 3; f = 1; }
    var A = S[k], B = S[k + 1];

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#0E1714'; ctx.fillRect(0, 0, W, H);

    var base = Math.min(W, H * 0.8) * (W > 900 ? 0.5 : 0.62);
    var cx = W > 900 ? W * 0.3 : W * 0.5, cy = H * (W > 900 ? 0.52 : 0.6);
    var w3 = cl(1 - Math.abs(s - 3) * 1.4);
    var ang = (1 - w3) * (reduce ? 0.4 : time * 0.22 + sm * 3) + w3 * Math.sin(time * 0.55) * 0.3;
    var ca = Math.cos(ang), sa = Math.sin(ang), tilt = 0.28 * (1 - w3) + 0.04;
    var ct = Math.cos(tilt), stl = Math.sin(tilt);

    // توهج اللب
    var glow = [0.55, 1, 0.5, 0.12, 0.08];
    var gI = glow[k] * (1 - f) + glow[k + 1] * f;
    var gr = base * (0.35 + 0.35 * gI);
    var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, gr * 2.2);
    g.addColorStop(0, 'rgba(220,255,244,' + (0.9 * gI) + ')');
    g.addColorStop(0.18, 'rgba(79,209,174,' + (0.35 * gI) + ')');
    g.addColorStop(1, 'rgba(79,209,174,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    ctx.globalCompositeOperation = 'lighter';
    var fov = 3.2;
    for (var n = 0; n < N; n++) {
      var a0 = A[n], b0 = B[n], c = cur[n], r = rate[n];
      var tx2 = a0[0] + (b0[0] - a0[0]) * f, ty = a0[1] + (b0[1] - a0[1]) * f, tz = a0[2] + (b0[2] - a0[2]) * f;
      var wv = a0[3] + (b0[3] - a0[3]) * f;
      if (wv > 0.001) ty += wv * 0.09 * Math.sin(tx2 * 4 + time * 1.6) * Math.cos(tz * 4 - time * 1.2);
      c[0] += (tx2 - c[0]) * r; c[1] += (ty - c[1]) * r; c[2] += (tz - c[2]) * r;
      var x = c[0] * ca + c[2] * sa, z = -c[0] * sa + c[2] * ca, y = c[1];
      var y2 = y * ct - z * stl, z2 = y * stl + z * ct;
      var sc = fov / (fov + z2 + 1);
      var px = cx + x * base * sc, py = cy - y2 * base * sc;
      var al = 0.28 + 0.5 * sc;
      var sz = (0.9 + 1.5 * sc) * (W > 900 ? 1.15 : 1);
      var warm = 0.55 + 0.45 * sc;
      ctx.fillStyle = 'rgba(' + ((79 + 150 * warm * warm) | 0) + ',' + ((209 + 40 * warm) | 0) + ',' + ((174 + 66 * warm) | 0) + ',' + al.toFixed(2) + ')';
      ctx.fillRect(px - sz / 2, py - sz / 2, sz, sz);
    }

    // النصوص
    for (var j = 0; j < 4; j++) {
      var d = Math.abs(s - j), o = cl(1 - (d - 0.16) / 0.2);
      txts[j].style.opacity = o.toFixed(3);
      txts[j].style.transform = 'translateY(' + ((1 - o) * 14 * (s < j ? 1 : -1)).toFixed(1) + 'px)';
    }
    var fo = ss((s - 3.55) / 0.35);
    fin.style.opacity = fo.toFixed(3); fin.style.transform = 'translateY(' + ((1 - fo) * 18).toFixed(1) + 'px)';
    fin.classList.toggle('on', fo > 0.6);
    hint.style.opacity = cl(1 - s * 6).toFixed(2);
    prog.style.width = (sm * 100).toFixed(1) + '%';

    // عدّ الأرقام
    if (fo > 0.5 && !counted) { counted = true; cntT = now; }
    if (fo < 0.1) counted = false;
    var cp = counted ? ss(Math.min(1, (now - cntT) / 1400)) : 0;
    for (var q = 0; q < nums.length; q++) nums[q].textContent = Math.round(STATS[q][0] * cp).toLocaleString('en-US');
  }
  function start() { if (!raf) { t0 = performance.now() - 0; raf = requestAnimationFrame(frame); } }
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  start();

  /* ---------- الإغلاق ---------- */
  function close() {
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
    if (location.hash === '#intro') history.replaceState(null, '', location.pathname + location.search);
    el.classList.add('out');
    document.documentElement.style.overflow = '';
    setTimeout(function () { stop(); el.remove(); st.remove(); removeEventListener('keydown', onKey); }, 650);
  }
  function onKey(e) { if (e.key === 'Escape') close(); }
  addEventListener('keydown', onKey);
  el.querySelector('.skip').addEventListener('click', close);
  el.querySelector('.go').addEventListener('click', close);
  el.querySelector('.skip').focus({ preventScroll: true });
})();
