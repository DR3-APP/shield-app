/* =====================================================================
   درع — tools-extra.js
   1) حالة الهاتف (بطارية + مدة التشغيل المتبقية + معلومات الجهاز والشبكة)
   2) فاحص الملفات المحمّلة (محلي بالكامل، الملف ما بيترفعش)
   بيتحمّل بعد app.html وقبل features.js، وبيضيف كروت في تاب «الأدوات».
   ===================================================================== */
(function () {
  'use strict';
  const T = window.TX = { bat: null, info: null };
  const fmtN = n => String(n);

  /* ---------------- 1) حالة الهاتف ---------------- */
  function fmtDur(sec) {
    if (!isFinite(sec) || sec <= 0) return null;
    const m = Math.round(sec / 60), h = Math.floor(m / 60), r = m % 60;
    if (h && r) return h + ' ساعة و ' + r + ' دقيقة';
    if (h) return h + ' ساعة';
    return Math.max(1, r) + ' دقيقة';
  }
  // عينات للتقدير لما المتصفح مايدّيش وقت متبقي
  function sample(b) {
    try {
      const L = store.get('bh', []), now = Date.now(), last = L[L.length - 1];
      if (last && now - last.t < 60000 && last.c === b.charging) return;
      L.push({ t: now, l: Math.round(b.level * 100), c: b.charging });
      store.set('bh', L.slice(-30));
    } catch (e) { }
  }
  function estimate(b) {
    // تقدير من العينات المسجلة على نفس حالة الشحن
    try {
      const L = store.get('bh', []).filter(x => x.c === b.charging && Date.now() - x.t < 6 * 36e5);
      if (L.length < 2) return null;
      const a = L[0], z = L[L.length - 1], dt = (z.t - a.t) / 36e5, dl = z.l - a.l;
      if (dt < 0.15) return null;
      if (!b.charging && dl < 0) { const rate = -dl / dt; return rate > 0 ? Math.round(b.level * 100) / rate * 3600 : null }
      if (b.charging && dl > 0) { const rate = dl / dt; return rate > 0 ? (100 - Math.round(b.level * 100)) / rate * 3600 : null }
    } catch (e) { }
    return null;
  }
  function batHtml() {
    const b = T.bat;
    if (!b) return `<p class="sub">متصفحك مش بيدّي بيانات البطارية (آيفون/سفاري وفايرفوكس مش بيدعموها). افتح التطبيق من كروم على أندرويد.</p>`;
    const p = Math.round(b.level * 100), col = p <= 15 && !b.charging ? 'var(--bad)' : p <= 30 && !b.charging ? 'var(--ac2)' : 'var(--ok)';
    let left = null, est = false;
    if (b.charging) { left = fmtDur(b.chargingTime) } else { left = fmtDur(b.dischargingTime) }
    if (!left) { const e = estimate(b); if (e) { left = fmtDur(e); est = true } }
    const lbl = b.charging ? (p >= 100 ? 'مشحون بالكامل' : 'بيشحن') : 'شغّال على البطارية';
    const tl = left ? (b.charging ? (p >= 100 ? '' : 'باقي على الشحن الكامل: ') : 'هيقعد حوالي: ') + `<b>${left}</b>${est ? ' (تقدير تقريبي من استخدامك)' : ''}`
      : 'مش قادر أحسب المدة دلوقتي. سيب التطبيق مفتوح شوية وهقدّر من سرعة نزول الشحن.';
    let tip = '';
    if (!b.charging && p <= 15) tip = '🔴 البطارية ضعيفة. اشحن قريب، وفعّل وضع توفير الطاقة.';
    else if (!b.charging && p <= 30) tip = '🟠 البطارية قربت تخلص. قلّل السطوع وقفل التطبيقات اللي مش محتاجها.';
    return `<div style="display:flex;align-items:baseline;justify-content:space-between"><span class="big">${p}%</span><b>${lbl}${b.charging ? ' ⚡' : ''}</b></div>
<div style="height:14px;border-radius:8px;background:var(--bd);overflow:hidden;margin:8px 0"><div style="height:100%;width:${p}%;background:${col}"></div></div>
<p style="margin:6px 0">${tl}</p>${tip ? `<p class="sub" style="margin:6px 0 0">${tip}</p>` : ''}`;
  }
  function batDraw() { const e = $('#txb'); if (e) e.innerHTML = batHtml() }
  async function batInit() {
    if (!T.bat && navigator.getBattery) {
      try {
        const b = await navigator.getBattery(); T.bat = b;
        ['levelchange', 'chargingchange', 'chargingtimechange', 'dischargingtimechange'].forEach(ev => b.addEventListener(ev, () => { sample(b); batDraw() }));
        if (!T.bt) T.bt = setInterval(() => { if (T.bat) { sample(T.bat); batDraw() } }, 60000);
      } catch (e) { }
    }
    if (T.bat) sample(T.bat);
    batDraw();
  }

  function parseOS() {
    const ua = navigator.userAgent || '';
    let m;
    if ((m = ua.match(/Android\s+([\d.]+)/))) return { os: 'Android', v: m[1] };
    if ((m = ua.match(/OS\s+(\d+)[_\d]*\s+like Mac OS X/))) return { os: 'iOS', v: m[1] };
    return { os: (navigator.userAgentData && navigator.userAgentData.platform) || 'غير معروف', v: '' };
  }
  async function infoLoad() {
    const o = parseOS(), ud = navigator.userAgentData;
    if (ud) {
      try {
        const h = await ud.getHighEntropyValues(['platformVersion', 'model']);
        if (h.platformVersion && /android/i.test(ud.platform || o.os)) o.v = h.platformVersion;
        if (h.model) o.model = h.model;
      } catch (e) { }
    }
    o.major = parseInt(o.v, 10) || 0;
    const c = navigator.connection || {};
    o.net = c.effectiveType ? { t: c.effectiveType, d: c.downlink, rtt: c.rtt, sv: !!c.saveData } : null;
    o.ram = navigator.deviceMemory || 0; o.cores = navigator.hardwareConcurrency || 0;
    o.scr = screen.width + '×' + screen.height;
    o.pwa = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    o.https = location.protocol === 'https:';
    o.chrome = (navigator.userAgent.match(/Chrome\/(\d+)/) || [])[1] || '';
    try { if (navigator.storage && navigator.storage.estimate) { const s = await navigator.storage.estimate(); o.use = s.usage || 0 } } catch (e) { }
    T.info = o; return o;
  }
  function osVerdict(o) {
    if (!o.major) return ['', 'مقدرتش أعرف إصدار النظام.'];
    if (o.os === 'Android') {
      if (o.major <= 11) return ['bad', `أندرويد ${o.major}: غالباً بطّل ياخد تحديثات أمان. لو في تحديث متاح نزّله، ولو لأ فكّر في جهاز أحدث للحاجات الحساسة.`];
      if (o.major <= 13) return ['warn', `أندرويد ${o.major}: راجع الإعدادات ← تحديث النظام وتأكد إن تحديثات الأمان نازلة.`];
      return ['ok', `أندرويد ${o.major}: إصدار حديث نسبياً. حافظ على التحديثات.`];
    }
    if (o.os === 'iOS') {
      if (o.major <= 16) return ['bad', `iOS ${o.major}: إصدار قديم. حدّث لو جهازك بيدعم تحديث أحدث.`];
      return ['ok', `iOS ${o.major}: حافظ على التحديثات.`];
    }
    return ['', 'نظام: ' + o.os];
  }
  function infoHtml(o) {
    const v = osVerdict(o), ic = { bad: '🔴', warn: '🟠', ok: '🟢', '': 'ℹ️' }[v[0]];
    const rows = [];
    rows.push(['النظام', (o.os || '?') + (o.v ? ' ' + o.v : '') + (o.model ? ' · ' + esc(o.model) : '')]);
    rows.push(['الشاشة', o.scr]);
    if (o.ram) rows.push(['الذاكرة (تقريباً)', '≥ ' + o.ram + ' جيجا']);
    if (o.cores) rows.push(['أنوية المعالج', fmtN(o.cores)]);
    rows.push(['الإنترنت', navigator.onLine ? 'متصل' + (o.net ? ' · ' + o.net.t + (o.net.d ? ' · ' + o.net.d + ' ميجابت/ث' : '') : '') : 'مفيش اتصال']);
    if (o.use) rows.push(['مساحة بيانات درع', (o.use / 1048576).toFixed(1) + ' ميجا']);
    rows.push(['درع متثبّت كتطبيق', o.pwa ? 'أيوه' : 'لأ (متصفح)']);
    const tips = [];
    if (o.net && o.net.sv) tips.push('وضع توفير البيانات شغّال.');
    if (!o.https) tips.push('🔴 الصفحة مش HTTPS.');
    return `<div class="res ${v[0] == 'bad' ? 'wrong' : v[0] == 'ok' ? 'good' : ''}"><b>${ic} ${esc(v[1])}</b></div>
<div style="margin-top:8px">${rows.map(r => `<div style="display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid var(--bd)"><span class="sub" style="margin:0">${r[0]}</span><b dir="auto">${r[1]}</b></div>`).join('')}</div>
${tips.length ? `<p class="sub" style="margin:8px 0 0">${tips.join(' ')}</p>` : ''}
<p class="sub" style="margin:8px 0 0">المتصفح مش بيسمح لأي موقع يشوف المساحة الفاضية أو التطبيقات المثبتة أو إعدادات قفل الشاشة. الأرقام فوق اللي المتصفح بيدّيها بس. تأكد بنفسك إن فيه قفل شاشة وإن Play Protect شغّال.</p>`;
  }
  function devHtml() {
    return `<div class="card"><h2>📱 حالة الهاتف</h2><p class="sub">البيانات بتتقرا من متصفحك ومش بتتبعت لأي حد.</p>
<div id="txb">جاري القراءة…</div><button style="width:100%;margin-top:10px" onclick="TX.refresh()">تحديث</button></div>
<div class="card"><h2>🧪 معلومات الجهاز والنظام</h2><div id="txi">جاري القراءة…</div></div>`;
  }
  T.refresh = async function () { await batInit(); const o = await infoLoad(); const e = $('#txi'); if (e) e.innerHTML = infoHtml(o) };

  /* ---------------- 2) فاحص الملفات المحمّلة ---------------- */
  const DANGER = ['exe', 'scr', 'bat', 'cmd', 'com', 'pif', 'msi', 'msp', 'vbs', 'vbe', 'js', 'jse', 'wsf', 'wsh', 'hta', 'lnk', 'ps1', 'jar', 'apk', 'xapk', 'apks', 'dll', 'reg', 'iso', 'dmg', 'pkg', 'sh', 'crx', 'deb', 'appimage'];
  const MACRO = ['docm', 'xlsm', 'pptm', 'dotm', 'xlam', 'xlsb'];
  const PLAIN = ['pdf', 'txt', 'jpg', 'jpeg', 'png', 'gif', 'webp', 'mp3', 'mp4', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'csv'];
  const RX_DBL = /\.(pdf|docx?|xlsx?|pptx?|jpe?g|png|gif|txt|mp3|mp4|csv)\s*\.(exe|scr|bat|cmd|apk|js|vbs|jar|lnk|msi|com|ps1|hta|sh)$/i;
  const hex = (u, n) => Array.from(u.slice(0, n)).map(x => x.toString(16).padStart(2, '0')).join('');
  const lat = u => { let s = ''; const k = 32768; for (let i = 0; i < u.length; i += k) s += String.fromCharCode.apply(null, u.subarray(i, i + k)); return s };
  function kind(u) {
    const h = hex(u, 8);
    if (h.startsWith('4d5a')) return 'exe';
    if (h.startsWith('7f454c46')) return 'elf';
    if (h.startsWith('504b0304') || h.startsWith('504b0506')) return 'zip';
    if (h.startsWith('25504446')) return 'pdf';
    if (h.startsWith('ffd8ff')) return 'jpg';
    if (h.startsWith('89504e47')) return 'png';
    if (h.startsWith('47494638')) return 'gif';
    if (h.startsWith('52617221')) return 'rar';
    if (h.startsWith('377abcaf')) return '7z';
    if (h.startsWith('d0cf11e0')) return 'ole';
    if (h.startsWith('2321')) return 'script';
    return '';
  }
  async function readBytes(f) {
    const MAX = 25 * 1048576;
    if (f.size <= MAX) return new Uint8Array(await f.arrayBuffer());
    const a = new Uint8Array(await f.slice(0, 4 << 20).arrayBuffer()), b = new Uint8Array(await f.slice(f.size - (4 << 20)).arrayBuffer());
    const u = new Uint8Array(a.length + b.length); u.set(a); u.set(b, a.length); u._partial = true; u._head = a; return u;
  }
  async function sha256(f) {
    if (f.size > 100 * 1048576 || !(window.crypto && crypto.subtle)) return '';
    try { const d = await crypto.subtle.digest('SHA-256', await f.arrayBuffer()); return Array.from(new Uint8Array(d)).map(x => x.toString(16).padStart(2, '0')).join('') } catch (e) { return '' }
  }
  async function scanFile(f) {
    let s = 0; const R = [], add = (n, t) => { s += n; R.push(t) };
    const name = f.name || '', ext = (name.match(/\.([^.\s]+)$/) || [])[1] ? name.match(/\.([^.\s]+)$/)[1].toLowerCase() : '';
    if (/[\u202e\u202d]/.test(name)) add(4, 'اسم الملف فيه رمز بيقلب اتجاه الكتابة عشان يخبّي الامتداد الحقيقي.');
    if (RX_DBL.test(name)) add(4, 'الملف شكله مستند أو صورة، لكن امتداده الحقيقي برنامج تشغيل. دي حيلة معروفة.');
    if (DANGER.indexOf(ext) >= 0) {
      if (ext === 'apk' || ext === 'xapk' || ext === 'apks') add(3, 'ده ملف تثبيت تطبيق أندرويد. ما تثبّتوش إلا لو جاي من الناشر الرسمي، والأفضل من Google Play.');
      else add(3, 'امتداد .' + ext + ' بيشغّل كود على جهازك. ما تفتحوش إلا لو متأكد من مصدره.');
    }
    if (MACRO.indexOf(ext) >= 0) add(3, 'مستند فيه ماكرو (.' + ext + '). الماكرو بيشغّل كود وكتير بيتستخدم في الاختراق.');
    let u = null;
    try { u = await readBytes(f) } catch (e) { R.push('مقدرتش أقرا محتوى الملف.') }
    if (u) {
      const k = kind(u), txt = lat(u);
      const declaredPlain = PLAIN.indexOf(ext) >= 0;
      if (k === 'exe' || k === 'elf') {
        if (DANGER.indexOf(ext) < 0) add(5, 'محتوى الملف برنامج تنفيذي رغم إن امتداده ' + (ext ? '.' + ext : 'مش واضح') + '. ده تمويه شديد الخطورة.');
        else if (k === 'exe') add(1, 'الملف برنامج تنفيذي ويندوز.');
      }
      if (k === 'script' && declaredPlain) add(3, 'الملف سكربت رغم إن امتداده بيقول إنه ' + ext + '.');
      if (['jpg', 'png', 'gif', 'pdf'].indexOf(ext === 'jpeg' ? 'jpg' : ext) >= 0 && k && k !== (ext === 'jpeg' ? 'jpg' : ext) && ['zip', 'rar', '7z', 'ole'].indexOf(k) >= 0) add(3, 'نوع المحتوى مش بيطابق الامتداد (امتداده ' + ext + ' ومحتواه ' + k + ').');
      if (k === 'zip') {
        if (txt.indexOf('AndroidManifest.xml') >= 0) { if (ext !== 'apk' && ext !== 'xapk' && ext !== 'apks') add(3, 'جوه الملف تطبيق أندرويد (APK) متخبّي بامتداد تاني.') ; else if (txt.indexOf('classes.dex') >= 0) R.push('فيه كود تطبيق (classes.dex) كالمعتاد في ملفات APK.') }
        if (txt.indexOf('vbaProject.bin') >= 0) add(3, 'جوه المستند ماكرو (vbaProject.bin).');
        if (/\.(exe|scr|bat|cmd|js|vbs|lnk|hta|ps1|msi)/i.test(txt.slice(0, 200000)) && ['docx', 'xlsx', 'pptx', 'apk', 'jar'].indexOf(ext) < 0) add(3, 'الأرشيف فيه ملفات تشغيل جواه.');
      }
      if (k === 'pdf' || ext === 'pdf') {
        const p = u._partial ? lat(u._head) : txt;
        if (/\/(JavaScript|JS)\b/.test(p)) add(2, 'الـ PDF فيه كود JavaScript. ملفات PDF العادية نادراً بتحتاجه.');
        if (/\/(Launch|OpenAction)\b/.test(p)) add(2, 'الـ PDF بيحاول يشغّل إجراء تلقائي عند الفتح.');
        if (/\/EmbeddedFile\b/.test(p)) add(1, 'الـ PDF فيه ملف مرفق جواه.');
      }
      if (u._partial) R.push('الملف كبير، فحصت أول وآخر 4 ميجا بس.');
    }
    if (f.size === 0) add(1, 'الملف فاضي.');
    const h = await sha256(f);
    const lv = s >= 4 ? ['wrong', '🔴 خطر: ما تفتحوش'] : s >= 2 ? ['', '🟠 مشبوه: افتحه بحذر'] : ['good', '🟢 مفيش علامات خطر واضحة'];
    return { name, size: f.size, h, s, R, lv };
  }
  const mb = n => n < 1048576 ? (n / 1024).toFixed(0) + ' ك.ب' : (n / 1048576).toFixed(1) + ' ميجا';
  T.scan = async function (inp) {
    const files = Array.from(inp.files || []).slice(0, 10), o = $('#fo');
    if (!files.length) return;
    o.innerHTML = '<p class="sub">جاري الفحص على جهازك…</p>';
    let html = '';
    for (const f of files) {
      const r = await scanFile(f);
      html += `<div class="res ${r.lv[0]}" ${r.lv[0] ? '' : 'style="border:1px solid var(--ac2)"'}><b>${r.lv[1]}</b><p style="margin:6px 0 0"><bdi dir="ltr">${esc(r.name)}</bdi> · ${mb(r.size)}</p>
${r.R.length ? `<ul style="padding-right:20px;margin:6px 0 0">${r.R.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
${r.h ? `<p class="sub" style="margin:8px 0 0">SHA-256: <bdi dir="ltr" style="word-break:break-all;font-size:.75rem">${r.h}</bdi></p>
<div class="row" style="margin-top:6px"><a class="pri" style="padding:8px 12px;border-radius:10px;text-decoration:none" href="https://www.virustotal.com/gui/file/${r.h}" target="_blank" rel="noopener">شوف الملف على VirusTotal</a></div>` : '<p class="sub" style="margin:8px 0 0">الملف كبير على حساب الـ hash هنا.</p>'}</div>`;
    }
    o.innerHTML = html + `<p class="sub">ده فحص أولي للشكل والمحتوى، مش بديل لمضاد فيروسات. زرار VirusTotal بيفتح صفحة بنتيجة الملف لو معروف عندهم، من غير ما نرفع الملف. لو مش معروف، ما تفتحوش لو شاكك فيه.</p>`;
  };
  function fileHtml() {
    return `<div class="card"><h2>📂 فاحص الملفات المحمّلة</h2>
<p class="sub">المتصفح مش بيسمح لأي موقع يشوف فولدر التحميلات لوحده. اختار الملف اللي نزّلته من كروم أو جوجل (من «التنزيلات») والفحص بيحصل على جهازك، والملف ما بيترفعش.</p>
<label for="ff" class="pri" style="display:block;text-align:center;padding:12px;border-radius:10px;cursor:pointer;font-weight:700">اختار ملف أو أكتر للفحص</label>
<input id="ff" type="file" multiple style="position:absolute;opacity:0;width:1px;height:1px" onchange="TX.scan(this)">
<div id="fo" style="margin-top:10px"></div>
<details style="margin-top:8px"><summary>إزاي أخلّي كروم وأندرويد يفحصوا تلقائي؟</summary>
<ul style="padding-right:20px;margin:6px 0 0"><li>كروم: الإعدادات ← الخصوصية والأمان ← التصفح الآمن، واختار «حماية محسّنة».</li><li>أندرويد: افتح Google Play ← صورة حسابك ← Play Protect ← فحص.</li><li>ما تفعّلش «مصادر غير معروفة» إلا لحظة التثبيت من مصدر موثوق، وبعدين اقفلها.</li></ul><p class="sub" style="margin:6px 0 0">أسماء القوائم ممكن تختلف حسب الجهاز والإصدار.</p></details></div>`;
  }

  /* ---------------- ربط بتاب الأدوات ---------------- */
  if (typeof pw === 'function') {
    const _pw = pw;
    pw = function () { _pw(); const a = $('#app'); if (!a) return; a.insertAdjacentHTML('beforeend', devHtml() + fileHtml()); T.refresh() };
  }
})();
