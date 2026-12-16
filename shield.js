/* =====================================================================
   درع — shield.js
   1) الحماية التلقائية: فحص أي رابط/نص بيتشارك لدرع، وفحص الرابط المنسوخ (اختياري)
   2) فحص حماية سريع بدرجة + تذكير أسبوعي
   3) كاشف الشائعات والمعلومات المضللة + أسئلة عليه في الاختبار
   مهم: تطبيق ويب ما يقدرش يفحص ملفات الجهاز أو يشتغل في الخلفية،
   فده مش مضاد فيروسات. بيتحمّل بعد features.js.
   ===================================================================== */
(function () {
'use strict';
const SH = window.SH = {};
const URLRX = /(?:https?:\/\/|www\.)[^\s<>"'،]+/i;
const getUrl = s => { const m = (s || '').match(URLRX); return m ? m[0].replace(/[).,;!?؟،]+$/, '') : '' };
const WEEK = 7 * 864e5;
const recent = t => !!t && Date.now() - t < WEEK;

/* ---------- 1) استلام المشاركة (Share Target) ---------- */
try {
  const P = new URLSearchParams(location.search);
  if (P.has('url') || P.has('text') || P.has('title')) {
    const raw = [P.get('url'), P.get('text'), P.get('title')].filter(Boolean).join(' ');
    const u = getUrl(raw), t = (P.get('text') || '').slice(0, 1500);
    if (u || t) sessionStorage.setItem('shr', JSON.stringify({ u: u, t: t }));
    history.replaceState(null, '', location.pathname + location.hash);
  }
} catch (e) { }

SH.fill = function (p) {
  if (!p) return;
  const i = $('#lk'), t = $('#mt');
  if (p.u && i) { i.value = p.u; lkScan() }
  if (p.t && t) { t.value = p.t; SH.rumor() }
  const target = (p.u && i) ? i : t;
  if (target && target.scrollIntoView) target.scrollIntoView({ block: 'center' });
  if (window.X && X.toast) X.toast('فحصنا اللي شاركته على جهازك 🛡️');
};
const _render = render;
render = function () {
  let p = null;
  try { p = JSON.parse(sessionStorage.getItem('shr') || 'null') } catch (e) { }
  if (p && sess() && tab != 'policy') {
    try { sessionStorage.removeItem('shr') } catch (e) { }
    tab = 'pw'; _render(); setTimeout(() => SH.fill(p), 80); return;
  }
  _render();
};

/* ---------- فحص الرابط المنسوخ (اختياري) ---------- */
SH.setCb = async function (on) {
  store.set('cbw', !!on);
  if (on) {
    try { await navigator.clipboard.readText() }
    catch (e) { store.set('cbw', false); X.toast('المتصفح رفض إذن الحافظة. الميزة اتقفلت.'); SH.drawAuto() }
  }
};
SH.scanClip = function () {
  X.close(); const u = SH.cu; if (!u) return;
  tab = 'pw'; render(); setTimeout(() => SH.fill({ u: u }), 120);
};
document.addEventListener('visibilitychange', async () => {
  if (document.hidden || !sess() || !store.get('cbw', false) || !navigator.clipboard || !navigator.clipboard.readText) return;
  try {
    const u = getUrl(await navigator.clipboard.readText());
    if (!u || sessionStorage.getItem('cbl') === u) return;
    sessionStorage.setItem('cbl', u); SH.cu = u;
    X.modal(`<h2>🔗 لقينا رابط منسوخ</h2><p dir="ltr" style="word-break:break-all;text-align:left">${esc(u.slice(0, 120))}</p><p class="sub">تحب نفحصه قبل ما تفتحه؟ الفحص على جهازك.</p><div class="row"><button class="pri" onclick="SH.scanClip()">افحصه</button><button onclick="X.close()">تجاهل</button></div>`);
  } catch (e) { }
});

/* ---------- كروت تاب «الأدوات» ---------- */
SH.drawAuto = function () {
  const el = $('#sha'); if (!el) return;
  el.innerHTML = `<h2>🛡️ الحماية التلقائية</h2>
<label class="ck"><input type="checkbox" ${store.get('cbw', false) ? 'checked' : ''} onchange="SH.setCb(this.checked)"><span>افحص أي رابط أنسخه لما أفتح درع (هيطلب إذن الحافظة)</span></label>
<p style="margin:8px 0 4px">📤 <b>المشاركة المباشرة:</b> بعد تثبيت درع على الشاشة، افتح أي رسالة واتساب أو SMS واضغط «مشاركة» ثم «درع»، وهنفحص الرابط والنص تلقائياً على جهازك.</p>
<p class="sub" style="margin:6px 0 0">⚠️ بصراحة: تطبيق الويب ما يقدرش يفحص ملفات الجهاز أو يشتغل في الخلفية، فمقدرش أكشف فيروسات مخفية. الحماية الحقيقية هي Play Protect وتحديثات النظام والتحميل من المتجر الرسمي. درع بيساعدك تكتشف الخداع قبل ما تقع فيه.</p>`;
};
function osOk() {
  const o = window.TX && TX.info; if (!o || !o.major) return null;
  if (o.os === 'Android') return o.major >= 12;
  if (o.os === 'iOS') return o.major >= 17;
  return null;
}
SH.drawCk = function () {
  const el = $('#shc'); if (!el) return;
  const ck = store.get('ck', []).length;
  const items = [
    ['قفل التطبيق مفعّل', !!store.get('lock', null), 'من ملفك الشخصي'],
    ['قائمة التأمين: 7 إجراءات أو أكتر', ck >= 7, 'تبويب التأمين'],
    ['الصفحة مفتوحة بـ HTTPS', location.protocol === 'https:', ''],
    ['نظام الجهاز حديث', osOk(), 'حدّث النظام من الإعدادات'],
    ['فحصت ملف خلال آخر 7 أيام', recent(store.get('lsc', 0)), 'استخدم فاحص الملفات تحت'],
    ['فحصت بـ Play Protect أو مضاد فيروسات خلال 7 أيام', recent(store.get('lpp', 0)), 'اضغط الزرار بعد ما تفحص']
  ];
  const known = items.filter(x => x[1] !== null), good = known.filter(x => x[1]).length;
  const sc = known.length ? Math.round(good / known.length * 100) : 0;
  el.innerHTML = `<h2>🩺 فحص حماية سريع</h2><div class="big">${sc}%</div>
<div class="bar"><i style="width:${sc}%;background:${sc >= 80 ? 'var(--ok)' : sc >= 50 ? 'var(--ac2)' : 'var(--bad)'}"></i></div>
${items.map(x => `<div style="display:flex;gap:8px;padding:6px 0;border-bottom:1px solid var(--bd)"><span>${x[1] === null ? '➖' : x[1] ? '✅' : '❌'}</span><span style="flex:1">${x[0]}</span>${x[1] === false && x[2] ? `<small style="color:var(--mu)">${x[2]}</small>` : ''}</div>`).join('')}
<button style="width:100%;margin-top:10px" onclick="SH.pp()">✅ فحصت بـ Play Protect أو مضاد فيروسات دلوقتي</button>
<p class="sub" style="margin:8px 0 0">ده فحص إرشادي لعاداتك، مش فحص للفيروسات. الأسطر اللي بتقول «فحصت» بتتسجل لما تعملها أنت.</p>`;
};
SH.pp = function () { store.set('lpp', Date.now()); SH.drawCk(); X.toast('اتسجّل. فكّرك بعد أسبوع.') };

// بيسجّل وقت آخر فحص ملف ويحدّث الكارت
if (window.TX && TX.scan) {
  const _s = TX.scan;
  TX.scan = async function (inp) { await _s.call(TX, inp); store.set('lsc', Date.now()); SH.drawCk() };
}
if (window.TX && TX.refresh) {
  const _r = TX.refresh;
  TX.refresh = async function () { await _r.call(TX); SH.drawCk() };
}
// تذكير أسبوعي في تنبيهاتك
if (window.X && X.alerts) {
  const _a = X.alerts;
  X.alerts = function () {
    const A = _a();
    if (!recent(store.get('lpp', 0)) && !recent(store.get('lsc', 0)))
      A.push({ lv: '', t: '🩺 عدّى أسبوع من غير فحص حماية. افتح الأدوات وافحص ملف أو شغّل Play Protect.', go: 'pw' });
    return A;
  };
}

/* ---------- 3) كاشف الشائعات ---------- */
const RULES = [
  [/(انشر|شير|share|وزع|وزّع|ابعت|أرسل|ارسل).{0,40}(كل|لكل|اصدقاء|أصدقاء|معارف|جروب|المجموعات|قبل|فور|حالا|حالاً|بسرعة)/i, 2, 'بيضغط عليك تنشره بسرعة لكل معارفك.'],
  [/(قبل (ما )?(يت|تت|ين|تن)(حذف|مسح)|قبل (ال)?حذف)/, 2, 'بيقولك انشره قبل ما يتحذف، وده بيمنعك من التحقق.'],
  [/(عاجل|خطير|صادم|فضيحة|كارثة|لن تصدق|مش هتصدق|سري للغاية|تسريب|حصري)/, 1, 'ألفاظ صادمة بتشدّ الانتباه أكتر مما بتوصّل معلومة.'],
  [/(منقول|وصلني|وصلتني|قالولي|مصدر (مطلع|موثوق|خاص)|دكتور كبير|حد (مقرب|قريب)|شخص (مهم|كبير))/, 2, 'المصدر مجهول أو غير مسمّى.'],
  [/(يشفي|علاج نهائي|يعالج جميع|معجزة|يقضي على (السرطان|الفيروس|السكر)|من غير (دواء|أدوية))/, 3, 'ادعاء صحي مبالغ فيه. اسأل طبيب أو مصدر طبي رسمي.'],
  [/(ستحذف|سيتم (حظر|إغلاق|تعليق|حذف)|هيتقفل|هتتقفل|هتتحذف)/, 1, 'تهديد بإغلاق أو حذف عشان تستعجل.'],
  [/(مجاناً|مجانا|ببلاش|اربح|اكسب|جائزة|جايزة|هدية|سحب)/, 2, 'وعد بجائزة أو ربح، وده أسلوب نصب مشهور.'],
  [/(اضغط|ادخل|افتح|حمل|حمّل|نزل|نزّل).{0,25}(الرابط|اللينك|link)/i, 1, 'بيطلب منك تضغط على رابط.'],
  [/([!！]{3,}|[؟?]{3,}|!؟|؟!)/, 1, 'علامات تعجب كتير بتدل على تحريض عاطفي.']
];
SH.rumor = function () {
  const t = ($('#mt').value || '').trim(), o = $('#mo');
  if (t.length < 10) { o.innerHTML = '<p class="sub">الصق نص أطول عشان أقدر أفحصه.</p>'; return }
  let s = 0; const N = [];
  RULES.forEach(([rx, w, m]) => { if (rx.test(t)) { s += w; N.push(m) } });
  const hasSrc = /(المصدر|رابط|https?:\/\/|www\.)/i.test(t);
  if (!hasSrc && t.length > 80) { s += 1; N.push('مفيش رابط أو مصدر تقدر ترجعله وتتأكد.') }
  if (/(وزارة|هيئة|منظمة|رسمي|الجريدة)/.test(t)) N.push('بيذكر جهة رسمية. أول حاجة تعملها تدخل موقع الجهة نفسها بنفسك وتتأكد.');
  const lv = s >= 5 ? ['wrong', '🔴 غالباً مضلل أو نصب: ما تنشروش'] : s >= 2 ? ['', '🟠 محتاج تحقق قبل ما تصدقه أو تنشره'] : ['good', '🟢 مفيش علامات واضحة، لكن اتأكد برضه'];
  const q = encodeURIComponent(t.replace(/\s+/g, ' ').slice(0, 120));
  o.innerHTML = `<div class="res ${lv[0]}" ${lv[0] ? '' : 'style="border:1px solid var(--ac2)"'}><b>${lv[1]}</b>${N.length ? `<ul style="padding-right:20px;margin:6px 0 0">${N.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
<p class="sub" style="margin:8px 0 0">ده فحص لأسلوب الكتابة بس، مش بيقول لك الخبر صح ولا غلط. الخبر الحقيقي ممكن يكتب بأسلوب صادم، والكاذب ممكن يكتب بهدوء.</p></div>
<h3 style="margin:12px 0 4px">إزاي تتأكد في 5 خطوات</h3>
<ol><li>دوّر على المصدر الأصلي وما تكتفيش بالنقل.</li><li>شوف تاريخ النشر. الأخبار القديمة بتتقدّم كأنها جديدة.</li><li>شوف هل نشره أكتر من موقع إخباري معروف بنفس التفاصيل.</li><li>لو فيه صورة أو فيديو: دوّر عليه بالبحث العكسي.</li><li>لو بيطلب فلوس أو بيانات أو رابط، اعتبره نصب لحد ما تتأكد.</li></ol>
<p class="sub" style="margin:8px 0 4px">فحص أعمق (بيفتح موقع خارجي ويبعتله أول جزء من النص، فما تكتبش بيانات شخصية):</p>
<div class="row"><a class="pri" style="text-align:center;text-decoration:none;padding:10px;border-radius:10px" target="_blank" rel="noopener noreferrer" href="https://toolbox.google.com/factcheck/explorer/search/${q}">Google Fact Check</a><a style="text-align:center;text-decoration:none;padding:10px;border-radius:10px;border:1px solid var(--bd);color:var(--tx)" target="_blank" rel="noopener noreferrer" href="https://fatabyyano.net/?s=${q}">فتبيّنوا</a><a style="text-align:center;text-decoration:none;padding:10px;border-radius:10px;border:1px solid var(--bd);color:var(--tx)" target="_blank" rel="noopener noreferrer" href="https://lens.google.com/">بحث عكسي بالصورة</a></div>`;
};

const _pw = pw;
pw = function () {
  _pw();
  const a = $('#app'); if (!a) return;
  const first = a.querySelector('.sub');
  const top = `<div class="card" id="sha"></div><div class="card" id="shc"></div>`;
  first ? first.insertAdjacentHTML('afterend', top) : a.insertAdjacentHTML('afterbegin', top);
  a.insertAdjacentHTML('beforeend', `<div class="card"><h2>📰 كاشف الشائعات والمعلومات المضللة</h2><p class="sub">الصق الخبر أو الرسالة اللي وصلتك، وهنقولك فيها علامات تضليل ولا لأ. الفحص على جهازك.</p><textarea id="mt" rows="4" maxlength="1500" placeholder="الصق النص هنا" style="width:100%;font:inherit;padding:10px;border-radius:10px;border:1px solid var(--bd);background:var(--bg);color:var(--tx)"></textarea><button class="pri" style="width:100%;margin-top:8px" onclick="SH.rumor()">افحص النص</button><div id="mo" style="margin-top:10px"></div></div>`);
  SH.drawAuto(); SH.drawCk();
};

/* ---------- أسئلة المعلومات المضللة في الاختبار ---------- */
const MIS = [
  { m: 'واتساب: «عاجل! الحكومة هتقفل الإنترنت بكرة. انشرها لكل اللي تعرفهم قبل ما الرسالة تتحذف!!!»', s: true, e: 'خبر عاجل + ضغط للنشر + غير مسمّى المصدر. ده نمط شائعات معروف. اتأكد من الجهة الرسمية قبل ما تنشر.' },
  { m: 'إعلان: «دواء طبيعي يشفي السكر نهائياً في أسبوع من غير أدوية. اطلب الآن!»', s: true, e: 'الادعاءات الطبية المبالغة نصب وخطر على صحتك. استشر طبيب ومصدر طبي رسمي.' },
  { m: 'منشور فيه صورة فيضان مكتوب عليها «حصل النهارده». البحث العكسي بيوري إن الصورة من 2011.', s: true, e: 'صورة قديمة معاد نشرها كأنها جديدة. البحث العكسي بيكشفها.' },
  { m: 'خبر على صفحة فيسبوك مجهولة: «وزارة الصحة أعلنت…» من غير رابط ولا تاريخ.', s: true, e: 'جهة رسمية بدون رابط أو تاريخ. ادخل موقع الجهة نفسها وتأكد.' },
  { m: 'فيديو لشخصية مشهورة بتقول كلام غريب جداً، حركة الشفايف مش متزامنة مع الصوت، وبيطلب منك تحويل فلوس.', s: true, e: 'غالباً Deepfake. المحتوى المولّد بالذكاء الاصطناعي بيستخدم في النصب.' },
  { m: 'رسالة: «تم تسريب بياناتك! شوف لو بياناتك اتسربت من هنا: leak-check.top»', s: true, e: 'تخويف + رابط من دومين غريب. الغرض سرقة بياناتك.' },
  { m: 'وصلك خبر من صاحبك، وإنت دورت بنفسك في جوجل ولقيته منشور في أكتر من موقع إخباري معروف بتاريخ النهارده.', s: false, e: 'تحققت بنفسك من أكتر من مصدر معروف وبتاريخ واضح: ده السلوك الصح.' },
  { m: 'خبر منشور على الموقع الرسمي للجهة نفسها بتاريخ النهارده، وبنفس التفاصيل عند مواقع إخبارية متعددة.', s: false, e: 'مصدر أصلي وتأكيد من مصادر تانية. مع ذلك راجع التاريخ دايماً.' }
];
if (typeof ALL !== 'undefined' && typeof newRound === 'function' && !window._misAdded) {
  window._misAdded = 1;
  MIS.forEach(q => { q.id = ALL.length; ALL.push(q) });
  newRound();
}

/* ---------- سياسة الخصوصية: أقسام للمميزات الجديدة ---------- */
PL.push(['١١) الحماية التلقائية وكاشف الشائعات', [
  'فحص الرابط والنص بيتم على جهازك. لو ضغطت على زرار خارجي (VirusTotal أو Google Fact Check أو فتبيّنوا) بيتفتح موقعهم وبيتبعتلهم الرابط أو أول جزء من النص حسب سياستهم.',
  'فحص الرابط المنسوخ اختياري ومقفول افتراضياً، وبيطلب إذن الحافظة. درع بيقرا الحافظة وقت فتح التطبيق بس ومش بيخزّنها ولا بيبعتها.',
  'لما بتشارك رابط أو نص لدرع من تطبيق تاني، المحتوى بيتفحص على جهازك ومش بيتخزن.',
  'درجة «فحص الحماية السريع» وتواريخ آخر فحص بتتخزن على جهازك بس.']]);
PL.push(['١٢) المشرفين', [
  'الأدمن ممكن يعيّن مستخدم كمشرف بصلاحيات محدودة. المشرف بيشوف الأسماء والنقاط والتعليقات، ويقدر يبعت رسالة لمستخدم ويخفي اسم من اللوحة ويمسح تعليق مسيء.',
  'المشرف ما بيشوفش الإيميلات ولا يقدر يحظر أو يحذف حسابات أو يعدّل النقاط.']]);
})();
