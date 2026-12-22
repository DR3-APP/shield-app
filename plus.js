/* =====================================================================
   درع — plus.js
   1) فحص تسريب كلمة السر (k-anonymity مع Pwned Passwords) في تاب الأدوات
   2) فصلي: كود فصل + ترتيب الفصل + مقارنة الفصول (محتاج setup10.sql)
   3) شهادة إنجاز (صورة PNG بتتعمل على الجهاز)
   4) تحديث سياسة الخصوصية
   بيتحمّل بعد learn2.js.
   ===================================================================== */
(function () {
'use strict';
if (typeof pw !== 'function' || typeof board !== 'function' || typeof store === 'undefined') return;
const E = s => esc(String(s == null ? '' : s));
const P = window.PLS = {};

/* ---------- 1) فحص تسريب كلمة السر ---------- */
async function sha1(s) {
  const d = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(d)).map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase();
}
P.leak = async function () {
  const o = $('#lko'); if (!o) return;
  const p = ($('#p') || {}).value || '';
  if (!p) { o.innerHTML = '<p class="sub">اكتب كلمة سر للتجربة في الخانة اللي فوق الأول.</p>'; return }
  if (!(window.crypto && crypto.subtle)) { o.innerHTML = '<p class="sub">المتصفح مش بيدعم الفحص ده.</p>'; return }
  o.innerHTML = '<p class="sub">جاري الفحص…</p>';
  try {
    const h = await sha1(p), pre = h.slice(0, 5), suf = h.slice(5);
    const r = await fetch('https://api.pwnedpasswords.com/range/' + pre, { headers: { 'Add-Padding': 'true' } });
    if (!r.ok) throw new Error('bad');
    const t = await r.text(); let n = 0;
    t.split('\n').forEach(l => { const a = l.trim().split(':'); if (a[0] === suf) n = parseInt(a[1], 10) || 0 });
    o.innerHTML = n > 0
      ? `<div class="res wrong"><b>🔴 الكلمة دي ظهرت ${n.toLocaleString('ar-EG')} مرة في تسريبات معروفة.</b><br>ما تستخدمهاش في أي حساب، وغيّرها لو كانت كلمتك الحقيقية.</div>`
      : `<div class="res good"><b>🟢 ما لقيناهاش في التسريبات المعروفة.</b><br>ده مش معناه إنها قوية: لسه الطول والتنوع مهمين.</div>`;
  } catch (e) { o.innerHTML = '<div class="res">تعذّر الفحص دلوقتي. اتأكد من الإنترنت وجرّب تاني.</div>' }
};
{
  const _pw = pw;
  pw = function () {
    _pw();
    try {
      const cs = document.querySelectorAll('#app .card'), at = cs[1] || cs[0];
      const h = `<div class="card"><h2>🕵️ هل الكلمة دي اتسربت قبل كده؟</h2><p class="sub">اكتب كلمة للتجربة في الخانة اللي فوق ثم اضغط. الكلمة نفسها ما بتتبعتش: بنحسب بصمتها على جهازك ونبعت أول 5 حروف منها بس لخدمة Pwned Passwords (k-anonymity)، ونقارن النتيجة عندك.</p><button class="pri" style="width:100%" onclick="PLS.leak()">افحص التسريب</button><div id="lko" style="margin-top:10px"></div></div>`;
      if (at) at.insertAdjacentHTML('afterend', h);
    } catch (e) { }
  };
}

/* ---------- 2) فصلي ---------- */
const norm = c => String(c || '').toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 20);
const rpc = (fn, b) => api('/rest/v1/rpc/' + fn, { m: 'POST', b: b || {} });
const cerr = r => r.s == 404 ? 'الميزة دي محتاجة الأدمن يشغّل setup10.sql وsetup11.sql في Supabase.' : (r.j && /unknown_code/.test(r.j.message || '')) ? 'الكود ده مش صحيح أو موقوف. اطلب الكود من صاحب التطبيق.' : (r.j && /bad_code/.test(r.j.message || '')) ? 'الكود لازم يكون 2 إلى 20 حرف إنجليزي أو رقم أو - أو _.' : 'تعذّر الاتصال، جرّب تاني.';
function clsHtml() {
  const c = store.get('cls', null);
  return `<div class="card" id="clc"><h2>👥 فصلي</h2>${c
    ? `<p style="margin:0 0 8px">كود فصلك: <b dir="ltr">${E(c)}</b></p><div id="clm" class="sub">جاري التحميل…</div><div id="clr" class="sub"></div><button style="margin-top:8px" onclick="PLS.leave()">مغادرة الفصل</button>`
    : `<p class="sub">اكتب كود الفصل اللي المدرّس أو القائد اداه لك (حروف إنجليزية وأرقام) عشان تنافس زمايلك.</p><input id="cl" type="text" maxlength="20" placeholder="مثال: 3A-2027" style="margin-bottom:8px"><button class="pri" style="width:100%" onclick="PLS.join()">انضم</button><p id="clmsg" class="sub"></p>`}</div>`;
}
P.join = async function () {
  const c = norm(($('#cl') || {}).value), m = $('#clmsg');
  if (c.length < 2) { if (m) m.textContent = 'اكتب كود من حرفين على الأقل.'; return }
  if (m) m.textContent = 'لحظة…';
  const r = await rpc('set_class_code', { p_code: c });
  if (!r.ok) { if (m) m.textContent = cerr(r); return }
  store.set('cls', c); render();
};
P.leave = async function () {
  const r = await rpc('set_class_code', { p_code: '' });
  if (r.ok) { store.set('cls', null); render() } else if ($('#clm')) $('#clm').textContent = cerr(r);
};
async function clsSync() {
  if (!sess()) return;
  let c = store.get('cls', null);
  if (!c) {
    const r = await api('/rest/v1/profiles?id=eq.' + sess().uid + '&select=class_code');
    if (r.ok && r.j && r.j[0] && r.j[0].class_code) { store.set('cls', r.j[0].class_code); if (tab === 'board') render() }
    return;
  }
  const [m, b] = await Promise.all([
    api('/rest/v1/profiles?class_code=eq.' + encodeURIComponent(c) + '&hidden=not.is.true&banned=not.is.true&select=name,xp&order=xp.desc&limit=30'),
    rpc('class_board')]);
  const A = $('#clm'); if (!A || tab !== 'board') return;
  A.innerHTML = m.ok && Array.isArray(m.j) && m.j.length
    ? m.j.map((x, i) => `<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--bd)"><span>${['🥇', '🥈', '🥉'][i] || (i + 1) + '.'} ${E(x.name || 'مجهول')}</span><b>${E(x.xp)}</b></div>`).join('')
    : (m.ok ? 'لسه مفيش أعضاء ظاهرين.' : cerr(m));
  const R = $('#clr');
  if (R && b.ok && Array.isArray(b.j) && b.j.length)
    R.innerHTML = '<h2 style="margin:12px 0 6px">🏁 ترتيب الفصول (متوسط النقاط)</h2>' + b.j.map((x, i) => `<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--bd)"><span>${i + 1}. <bdi dir="ltr">${E(x.class_code)}</bdi> · ${E(x.members)} طالب</span><b>${E(x.avg_xp)}</b></div>`).join('');
}

/* ---------- 3) شهادة إنجاز ---------- */
const CERT_MIN = 3; // أقل رتبة (3 = عريف)
const elig = () => { try { return rankIdx(pts()) >= CERT_MIN } catch (e) { return false } };
function certHtml() {
  const ok = elig();
  return `<div class="card"><h2>🏅 شهادة إنجاز</h2><p class="sub">${ok ? 'مبروك! تقدر تطلّع شهادة بالاسم والرتبة وتشاركها.' : 'بتتفتح لما توصل رتبة «' + E(RANKS[CERT_MIN]) + '» (وانت دلوقتي «' + E(rank()) + '»). ارفع رتبتك باختبار التصيد وقائمة التأمين.'}</p><button class="pri" style="width:100%" ${ok ? '' : 'disabled'} onclick="PLS.cert()">طلّع الشهادة</button></div>`;
}
function draw() {
  const me = store.get('me', null) || {}, nm = me.name || 'مستخدم درع';
  const W = 1400, H = 990, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), F = '"Segoe UI",Tahoma,"Noto Naskh Arabic",sans-serif';
  g.fillStyle = '#14213a'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#b8862b'; g.lineWidth = 8; g.strokeRect(30, 30, W - 60, H - 60);
  g.lineWidth = 2; g.strokeRect(50, 50, W - 100, H - 100);
  g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '110px ' + F; g.fillStyle = '#e5b84f'; g.fillText('🛡️', W / 2, 160);
  g.fillStyle = '#e5b84f'; g.font = 'bold 72px ' + F; g.fillText('شهادة إنجاز', W / 2, 290);
  g.fillStyle = '#c9d0e0'; g.font = '36px ' + F; g.fillText('تُمنح هذه الشهادة إلى', W / 2, 380);
  g.fillStyle = '#ffffff'; g.font = 'bold 86px ' + F;
  let fs = 86; while (g.measureText(nm).width > W - 300 && fs > 36) { fs -= 4; g.font = 'bold ' + fs + 'px ' + F }
  g.fillText(nm, W / 2, 490);
  g.fillStyle = '#c9d0e0'; g.font = '38px ' + F;
  g.fillText('لوصوله إلى رتبة «' + rank() + '» في تطبيق «درع» للأمان الرقمي', W / 2, 600);
  g.fillText('نقاط الجاهزية: ' + pts() + ' من 1000  ·  النقاط: ' + store.get('xp', 0), W / 2, 670);
  g.fillStyle = '#e5b84f'; g.font = '32px ' + F;
  g.fillText(new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' }), W / 2, 760);
  g.fillStyle = '#8f9ab3'; g.font = '26px ' + F;
  g.fillText('مشروع بحثي: الحروب السيبرانية كبديل للحروب التقليدية', W / 2, 840);
  g.fillText('مدرسة شهداء 25 يناير الثانوية العسكرية', W / 2, 878);
  g.font = '22px ' + F; g.fillText('شهادة تعليمية داخل التطبيق وليست شهادة رسمية', W / 2, 935);
  return c;
}
P.cert = function () {
  if (!elig()) { if (window.X) X.toast('محتاج رتبة أعلى الأول.'); return }
  const c = draw();
  c.toBlob(b => {
    if (!b) { if (window.X) X.toast('تعذّر إنشاء الشهادة.'); return }
    const url = URL.createObjectURL(b); P.blob = b;
    const html = `<div style="display:flex;align-items:center;gap:8px"><h2 style="flex:1;margin:0">🏅 شهادتك</h2><button onclick="X.close()" aria-label="إغلاق" style="padding:6px 10px">✕</button></div><img src="${url}" alt="شهادة إنجاز" style="width:100%;border-radius:10px;margin:10px 0"><div class="row"><a class="pri" download="dir3-certificate.png" href="${url}" style="text-align:center;text-decoration:none;padding:10px;border-radius:10px">تنزيل الصورة</a><button onclick="PLS.shareCert()">مشاركة</button></div>`;
    if (window.X && X.modal) X.modal(html); else window.open(url, '_blank');
  }, 'image/png');
};
P.shareCert = async function () {
  try {
    const f = new File([P.blob], 'dir3-certificate.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: 'شهادتي في درع' });
    else if (window.X) X.toast('استخدم زرار التنزيل وشاركها من المعرض.');
  } catch (e) { }
};

{
  const _board = board;
  board = function () {
    _board();
    const a = $('#app'); if (!a) return;
    a.insertAdjacentHTML('beforeend', clsHtml() + certHtml());
    clsSync();
  };
}

/* ---------- 4) سياسة الخصوصية ---------- */
if (typeof PL !== 'undefined' && !window._plsPol) {
  window._plsPol = 1;
  PL.push(['١٢) فحص التسريب وكود الفصل والشهادة', [
    'فحص تسريب كلمة السر بيحسب بصمة الكلمة على جهازك ويبعت أول 5 حروف من البصمة بس لخدمة Pwned Passwords، والكلمة نفسها ما بتتبعتش ولا بتتخزن.',
    'كود الفصل اختياري. لو انضميت، الكود بيتخزن مع حسابك على Supabase، واسمك ونقاطك بيظهروا لأعضاء نفس الفصل في ترتيب الفصل (إلا لو اتخفى اسمك من اللوحة). تقدر تغادر الفصل في أي وقت.',
    'الشهادة بتتعمل كصورة على جهازك فقط ومبتتخزنش عندنا.'
  ]]);
}
})();
