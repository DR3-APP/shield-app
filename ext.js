/* =====================================================================
   درع — ext.js  (إضافات التصميم الجديد + أفكار جديدة)
   1) بطاقة الرتبة (حلقة تقدم) + اختصارات سريعة + نصيحة اليوم في الرئيسية
   2) محاكي رسائل التصيد (شات شبه واتساب)   3) قاموس المصطلحات
   4) مولّد كلمات سر آمن (في تاب كلمة السر)  5) وضع عرض البحث (شرائح)
   بيتحمّل آخر ملف بعد plus.js. أي قسم بيتسجّل في «تعلّم» عن طريق LRN.add.
   ===================================================================== */
(function () {
'use strict';
if (typeof store === 'undefined' || typeof render !== 'function' || typeof home !== 'function') return;
const E = s => esc(String(s == null ? '' : s));
const EX = window.EXT = {};

/* ---------- 1) الرئيسية ---------- */
const TIPS = [
  'فعّل التحقق بخطوتين على واتساب وإيميلك. دي أسرع طريقة تقفل بيها الباب على أي حد.',
  'ما تبعتش كود التفعيل (OTP) لأي حد، حتى لو قال إنه من البنك أو من أقرب صديق.',
  'الرابط المختصر بيخبّي الوجهة. اطلب الرابط الكامل قبل ما تفتح.',
  'استخدم كلمة سر مختلفة لكل حساب. مدير كلمات السر بيسهّلها عليك.',
  'جملة من 4 كلمات عشوائية أقوى وأسهل في الحفظ من كلمة قصيرة معقدة.',
  'الرسالة اللي بتستعجلك أو بتخوّفك («حسابك هيتقفل خلال ساعة») غالباً نصب.',
  'حدّث موبايلك وتطبيقاتك أول ما التحديث ينزل. أغلب الثغرات بتتقفل فيه.',
  'ما تشحنش موبايلك من أي كمبيوتر أو شاحن عام مجهول.',
  'قبل ما تحمّل تطبيق، اتأكد إنه من المتجر الرسمي، وراجع الصلاحيات اللي بيطلبها.',
  'لو حد من صحابك طلب فلوس على الشات، كلّمه تليفون الأول.',
  'الواي فاي العام مش مكان مناسب للبنك أو الحسابات المهمة.',
  'اعمل نسخة احتياطية لصورك وملفاتك. فدية الاختراق بتفقد قوتها لو معاك نسخة.',
  'فلاشة USB لقيتها في الشارع؟ ما توصلهاش بجهازك. ستوكسنت دخلت المنشآت بالطريقة دي.',
  'راجع أجهزتك المتصلة بحساباتك من الإعدادات، واخرج من أي جهاز مش بتعرفه.',
  'مفيش بنك أو شركة هتطلب كلمة سرك أو الرقم السري في مكالمة أو رسالة.',
  'اقفل شاشة موبايلك ببصمة أو رمز قوي، مش 0000.',
  'اتأكد من القفل 🔒 وعنوان الموقع قبل ما تكتب بيانات الدفع.',
  'بلّغ عن رسائل النصب بدل ما تمسحها بس. ده بيحمي غيرك.',
  'الحرب السيبرانية مكمّلة للتقليدية، وأول خط دفاع فيها هو وعي الفرد.',
  'لو اتنصب عليك: غيّر كلمات السر، بلّغ البنك، وبلّغ الجهات الرسمية فوراً.'
];
const _home = home;
home = function () {
  _home();
  try {
    const a = document.getElementById('app'); if (!a) return;
    const p = pts(), ri = rankIdx(p), nxt = RT[ri + 1], C = 326.7;
    const need = nxt == null ? 'وصلت لأعلى رتبة 👑' : 'فاضل ' + Math.max(0, nxt - p) + ' نقطة على «' + RANKS[ri + 1] + '»';
    const tip = TIPS[day() % TIPS.length];
    const html = `<div class="hx" id="hx"><div class="hx-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="bg" cx="60" cy="60" r="52"/><circle class="fg" id="hxf" cx="60" cy="60" r="52" stroke-dasharray="${C}" stroke-dashoffset="${C}"/></svg><div class="hx-c"><b>${p}</b><small>من 1000</small></div></div>
<div class="hx-t"><small>رتبتك</small><h2>${E(rank())}</h2><p>${E(need)}</p><div class="hx-chips"><span>🔥 ${stkN()} يوم</span><span>⭐ ${store.get('xp', 0)} XP</span></div></div></div>
<div class="qa"><button onclick="go('quiz')"><b>🎣</b>تصيد</button><button onclick="go('daily')"><b>🔥</b>التحدي</button><button onclick="go('sos')"><b>🚨</b>طوارئ</button><button onclick="go('learn')"><b>🎓</b>تعلّم</button></div>
<div class="card" style="display:flex;gap:10px;align-items:center"><div style="flex:1"><b>📸 شارك إنجازك</b><br><small style="color:var(--mu)">بطاقة بصورة جاهزة برتبتك ونقاطك.</small></div><button class="pri" onclick="EXT.card()">اعمل بطاقة</button></div>
<div class="card tip"><div class="i">💡</div><div><small>نصيحة اليوم</small><p style="margin:2px 0 0">${E(tip)}</p></div></div>`;
    const sub = a.querySelector('.sub');
    if (sub) sub.insertAdjacentHTML('afterend', html); else a.insertAdjacentHTML('afterbegin', html);
    requestAnimationFrame(() => requestAnimationFrame(() => { const f = document.getElementById('hxf'); if (f) f.style.strokeDashoffset = C * (1 - p / 1000) }));
  } catch (e) { }
};

/* ---------- 4) مولّد كلمة السر ---------- */
const SETS = { a: 'abcdefghijkmnopqrstuvwxyz', A: 'ABCDEFGHJKLMNPQRSTUVWXYZ', n: '23456789', s: '!@#$%^&*-_=+?' };
function rnd(n) { // اختيار منتظم بدون انحياز (rejection sampling)
  const lim = Math.floor(0x100000000 / n) * n, b = new Uint32Array(1);
  do { crypto.getRandomValues(b) } while (b[0] >= lim);
  return b[0] % n;
}
EX.gen = function () {
  const L = +document.getElementById('pgl').value, sets = Object.keys(SETS).filter(k => document.getElementById('pg_' + k).checked);
  const o = document.getElementById('pgo'); if (!sets.length) { o.textContent = 'اختار نوع حروف واحد على الأقل'; return }
  const all = sets.map(k => SETS[k]).join(''); let r;
  do { r = Array.from({ length: L }, () => all[rnd(all.length)]).join('') } while (!sets.every(k => [...r].some(c => SETS[k].includes(c))));
  o.textContent = r; EX.pw = r;
  const m = document.getElementById('pgm'); if (m) m.textContent = '';
};
EX.len = function () { document.getElementById('pgv').textContent = document.getElementById('pgl').value; EX.gen() };
EX.copy = function () {
  const m = document.getElementById('pgm'); if (!EX.pw) return;
  try { navigator.clipboard.writeText(EX.pw).then(() => { m.textContent = 'تم النسخ ✓' }, () => { m.textContent = 'انسخها بالضغط المطوّل على الكلمة.' }) } catch (e) { m.textContent = 'انسخها بالضغط المطوّل على الكلمة.' }
};
const _pw = pw;
pw = function () {
  _pw();
  const a = document.getElementById('app'); if (!a) return;
  a.insertAdjacentHTML('beforeend', `<div class="card"><h2>🎲 مولّد كلمة سر آمن</h2><p class="sub">بيتولّد على جهازك بعشوائية آمنة، ومش بيتخزن ولا بيتبعت.</p>
<div class="pg-out" id="pgo" dir="ltr">—</div>
<label style="display:block">الطول: <b id="pgv">16</b><input id="pgl" type="range" min="12" max="32" value="16" style="width:100%" oninput="EXT.len()"></label>
<div class="row" style="margin:8px 0;font-size:.9rem"><label><input type="checkbox" id="pg_a" checked onchange="EXT.gen()"> a-z</label><label><input type="checkbox" id="pg_A" checked onchange="EXT.gen()"> A-Z</label><label><input type="checkbox" id="pg_n" checked onchange="EXT.gen()"> 0-9</label><label><input type="checkbox" id="pg_s" checked onchange="EXT.gen()"> !@#</label></div>
<div class="row"><button class="pri" onclick="EXT.gen()">🔄 ولّد</button><button onclick="EXT.copy()">📋 انسخ</button></div><p class="sub" id="pgm" style="margin:6px 0 0" aria-live="polite"></p></div>`);
  try { EX.gen() } catch (e) { }
};


/* ---------- بطاقة المشاركة ---------- */
EX.card = async function () {
  try {
    const me = store.get('me', null) || {}, p = pts(), W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d'), F = '"Segoe UI",Tahoma,"Noto Naskh Arabic",sans-serif';
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0a1220'); g.addColorStop(.6, '#14213a'); g.addColorStop(1, '#2b4a82');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    const rg = x.createRadialGradient(W * .8, 0, 10, W * .8, 0, 700); rg.addColorStop(0, 'rgba(229,184,79,.3)'); rg.addColorStop(1, 'rgba(229,184,79,0)'); x.fillStyle = rg; x.fillRect(0, 0, W, H);
    x.direction = 'rtl'; x.textAlign = 'center';
    // درع
    x.beginPath(); x.moveTo(540, 150); x.lineTo(700, 215); x.lineTo(700, 330); x.quadraticCurveTo(700, 430, 540, 500); x.quadraticCurveTo(380, 430, 380, 330); x.lineTo(380, 215); x.closePath();
    const sg = x.createLinearGradient(380, 150, 700, 500); sg.addColorStop(0, '#e5b84f'); sg.addColorStop(1, '#b8862b'); x.fillStyle = sg; x.fill();
    x.strokeStyle = '#0a1220'; x.lineWidth = 26; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(485, 330); x.lineTo(525, 372); x.lineTo(600, 280); x.stroke();
    x.fillStyle = '#e5b84f'; x.font = '800 92px ' + F; x.fillText('درع', 540, 640);
    x.fillStyle = '#c9d0e0'; x.font = '34px ' + F; x.fillText(me.name ? me.name : 'مستخدم درع', 540, 720);
    x.fillStyle = '#fff'; x.font = '800 110px ' + F; x.fillText(rank(), 540, 860);
    x.fillStyle = 'rgba(255,255,255,.14)'; x.fillRect(190, 920, 700, 26); x.fillStyle = '#e5b84f'; x.fillRect(190, 920, 700 * p / 100, 26);
    x.fillStyle = '#c9d0e0'; x.font = '36px ' + F; x.fillText('جاهزيتي الأمنية ' + p + '/1000  ·  🔥 ' + stkN() + ' يوم  ·  ' + store.get('xp', 0) + ' XP', 540, 1010);
    x.fillStyle = '#fff'; x.font = '700 44px ' + F; x.fillText('وعيك هو خط دفاعك الأول', 540, 1150);
    x.fillStyle = '#e5b84f'; x.font = '34px ' + F; x.fillText('dr3-app.github.io/shield-app', 540, 1220);
    const blob = await new Promise(r => c.toBlob(r, 'image/png')), f = new File([blob], 'dir3-card.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: 'درع', text: 'جرّب تطبيق درع للأمان الرقمي' }); return } catch (e) { if (e && e.name == 'AbortError') return } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'dir3-card.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    if (window.X && X.toast) X.toast('البطاقة اتحمّلت ✅');
  } catch (e) { if (window.X && X.toast) X.toast('تعذّر عمل البطاقة.') }
};

/* ---------- أقسام «تعلّم» ---------- */
if (window.LRN) {
  const LR = window.LRN;

  /* 2) محاكي رسائل التصيد */
  const SC = [
    { k: 'num', t: 'صديق غيّر رقمه', who: 'رقم جديد', st: 'غير محفوظ عندك', steps: [
      { m: ['أهلاً، أنا صاحبك، موبايلي ضاع وده رقمي الجديد 🙏'], o: [
        { t: 'تمام يا صديقي! عامل إيه؟', ok: false, f: 'ما اتأكدتش من هويته. النصّاب بيستغل ثقتك في الاسم.', n: 1 },
        { t: 'اتصل بيه على رقمه القديم أو كلّمه صوت الأول', ok: true, f: 'ممتاز. التحقق من تاني قناة هو أقوى دفاع.', n: 1 }] },
      { m: ['معلش محتاج منك 3000 جنيه ضروري دلوقتي، بعتهم على المحفظة دي وأرجّعهم بكرة'], o: [
        { t: 'أبعت على طول، ده صاحبي', ok: false, f: 'الاستعجال + طلب فلوس من رقم جديد = علامات نصب كلاسيكية.', n: 2 },
        { t: 'مش هبعت حاجة قبل ما أسمع صوتك أو أكلّم أهلك', ok: true, f: 'قرار سليم. لو هو فعلاً، هيتفهّم.', n: 2 }] }
    ] },
    { k: 'buy', t: 'مشتري «جاد» على السوق الإلكتروني', who: 'مشتري', st: 'متصل', steps: [
      { m: ['أنا عايز أشتري الموبايل اللي معروض عندك دلوقتي', 'هبعتلك رابط الدفع الآمن عشان أحوّلك الفلوس'], o: [
        { t: 'ابعت الرابط، شكراً', ok: false, f: 'روابط «الدفع الآمن» من مشتري مجهول بتسرق بيانات الكارت. البيع محتاج تحويل منك أنت للمشتري مش العكس.', n: 1 },
        { t: 'هنتقابل ونتسلّم في مكان عام ونتدفع كاش', ok: true, f: 'ممتاز. تسليم مباشر في مكان عام بيقفل باب النصب.', n: 1 }] },
      { m: ['اكتب رقم كارتك و CVV والكود اللي هيوصلك عشان أحوّل المبلغ'], o: [
        { t: 'أكتب الأرقام، هو هيحوّل فعلاً', ok: false, f: 'للاستلام محدش يحتاج CVV أو كود التفعيل. ده سرقة بيانات.', n: 2 },
        { t: 'أبلّغ عن الحساب وأقفل المحادثة', ok: true, f: 'صح. ما تشاركش رقم الكارت أو أي كود أبداً.', n: 2 }] }
    ] }
  ];
  SC.push(
    { k: 'bank', t: 'موظف البنك على التليفون', who: 'خدمة العملاء', st: 'مكالمة نصية', steps: [
      { m: ['مساء الخير، معاك من أمن البنك. فيه عملية مشبوهة على حسابك بـ 8000 جنيه.', 'عشان أوقفها لازم أتأكد إنك صاحب الحساب.'], o: [
        { t: 'أيوه أنا، اتصرف بسرعة!', ok: false, f: 'الخوف والاستعجال هما سلاح النصّاب. ما تتفاعلش قبل ما تتأكد.', n: 1 },
        { t: 'هقفل وأكلّم البنك من الرقم المطبوع ورا الكارت', ok: true, f: 'ممتاز. اتصل أنت بالرقم الرسمي، ما تعتمدش على اللي اتصل بيك.', n: 1 }] },
      { m: ['تمام، قولي رقم الكارت والرقم السري، وكود التفعيل اللي هيوصلك دلوقتي.'], o: [
        { t: 'أقوله، ده البنك', ok: false, f: 'مفيش بنك بيطلب الرقم السري أو كود التفعيل، أبداً.', n: 2 },
        { t: 'ما أقولش حاجة. البنك مش بيطلب الأكواد', ok: true, f: 'صح. الكود ده مفتاح حسابك.', n: 2 }] }
    ] },
    { k: 'ship', t: 'رسالة «شحنتك متوقفة»', who: 'شحن سريع', st: 'SMS', steps: [
      { m: ['شحنتك رقم 88213 متوقفة بسبب رسوم ناقصة 15 جنيه.', 'ادفع من هنا خلال ساعتين: http://eg-post-pay.top/track'], o: [
        { t: 'أدفع، المبلغ بسيط', ok: false, f: 'المبلغ الصغير بيخليك تتساهل، لكن الرابط بيسرق بيانات الكارت.', n: 1 },
        { t: 'أتجاهل الرابط وأراجع طلباتي من التطبيق الرسمي', ok: true, f: 'تمام. وكمان لاحظ نهاية الرابط .top المشبوهة.', n: 1 }] },
      { m: ['آخر فرصة! الشحنة هترجع وهتتحاسب على غرامة.'], o: [
        { t: 'أضغط الرابط بسرعة', ok: false, f: 'التهديد بغرامة هدفه إنك تتصرف من غير تفكير.', n: 2 },
        { t: 'أحظر الرقم وأبلّغ عن الرسالة كنصب', ok: true, f: 'ممتاز. التبليغ بيحمي ناس تانية.', n: 2 }] }
    ] },
    { k: 'job', t: 'عرض شغل من البيت', who: 'شركة توظيف', st: 'متصل', steps: [
      { m: ['عندنا فرصة شغل من البيت بدخل 15000 جنيه شهرياً، من غير خبرة.', 'بس لازم تدفع 500 جنيه رسوم تدريب الأول.'], o: [
        { t: 'أدفع، ده استثمار في شغلي', ok: false, f: 'الشغل الحقيقي ما بيطلبش فلوس منك، ده نصب مؤكد.', n: 1 },
        { t: 'أرفض وأدوّر على الشركة وتقييماتها الأول', ok: true, f: 'صح. دخل كبير من غير خبرة + رسوم مقدّمة = نصب.', n: 1 }] },
      { m: ['ابعتلي صورة بطاقتك وبياناتك البنكية عشان نعمل عقدك.'], o: [
        { t: 'أبعت البيانات', ok: false, f: 'صورة البطاقة وبيانات البنك ممكن تتستخدم في سرقة هويتك.', n: 2 },
        { t: 'أقطع التواصل وأبلّغ الجهات المختصة', ok: true, f: 'قرار سليم. ما تشاركش أوراقك مع جهة ما تتأكدتش منها.', n: 2 }] }
    ] }
  );
  let CS = null;
  const chBubbles = () => CS.log.map(x => `<div class="ch-b ${x.me ? 'ch-out' : 'ch-in'}">${E(x.t)}</div>`).join('');
  function chat(b) {
    if (!CS) {
      b.innerHTML = `<h1>💬 محاكي رسائل التصيد</h1><p class="sub">محادثة شبه واتساب. تصرّف زي ما هتتصرف في الواقع، وشوف النتيجة. اختار سيناريو:</p>${SC.map((s, i) => `<button class="lr-item" onclick="EXT.chStart(${i})"><span class="i">📱</span><span><b>${E(s.t)}</b><br><small>${s.steps.length} مواقف</small></span></button>`).join('')}`;
      return;
    }
    const s = SC[CS.i];
    if (CS.n >= s.steps.length) {
      LR.done('chat'); const ok = CS.s === s.steps.length, got = ok && LR.reward('ch_' + s.k, 10);
      b.innerHTML = `<h1>${ok ? '🛡️ تصرّف سليم' : '⚠️ وقعت في فخ'}</h1><div class="card"><p class="big">${CS.s}/${s.steps.length}</p><p>${ok ? 'عدّيت كل المواقف صح.' + (got ? ' +10 نقاط.' : '') : 'جرّب تاني وركّز على علامات الاستعجال وطلب الفلوس أو الأكواد.'}</p><div class="row"><button class="pri" onclick="EXT.chStart(${CS.i})">إعادة</button><button onclick="EXT.chHome()">سيناريوهات تانية</button></div></div>`;
      return;
    }
    const st = s.steps[CS.n];
    b.innerHTML = `<div class="ch-hd"><div class="av">؟</div><div><b>${E(s.who)}</b><small>${E(s.st)}</small></div></div><div class="ch-win" id="chw">${chBubbles()}</div>
<div id="cho">${CS.fb ? `<div class="res ${CS.fb.ok ? 'good' : 'wrong'}"><b>${CS.fb.ok ? 'تصرّف سليم.' : 'لأ.'}</b> ${E(CS.fb.f)}</div><button class="pri" style="width:100%;margin-top:8px" onclick="EXT.chNext()">كمّل</button>` : st.o.map((o, i) => `<button class="lr-opt" onclick="EXT.chPick(${i})">${E(o.t)}</button>`).join('')}</div>`;
    const w = document.getElementById('chw'); if (w) w.scrollTop = w.scrollHeight;
  }
  const chPush = () => { const s = SC[CS.i], st = s.steps[CS.n]; st.m.forEach(t => CS.log.push({ t })) };
  EX.chStart = i => { CS = { i, n: 0, s: 0, log: [], fb: null }; chPush(); LR.draw() };
  EX.chHome = () => { CS = null; LR.draw() };
  EX.chPick = k => { const o = SC[CS.i].steps[CS.n].o[k]; CS.log.push({ t: o.t, me: 1 }); if (o.ok) CS.s++; CS.fb = o; LR.draw() };
  EX.chNext = () => { CS.fb = null; CS.n++; if (CS.n < SC[CS.i].steps.length) chPush(); LR.draw() };
  LR.add('chat', { ord: 6, ic: '💬', t: 'محاكي رسائل التصيد', d: 'اتصرّف قدام «نصّاب» في محادثة شبه واتساب', fn: chat });

  /* 3) القاموس */
  const GL = [
    ['التصيد', 'Phishing', 'رسالة أو موقع مزيّف بيخدعك عشان تدّي بياناتك.'],
    ['الهندسة الاجتماعية', 'Social Engineering', 'خداع الإنسان نفسه بدل كسر النظام.'],
    ['حجب الخدمة', 'DDoS', 'إغراق موقع بطلبات كتير لحد ما يقع. حصل في إستونيا 2007.'],
    ['شبكة البوت نت', 'Botnet', 'أجهزة مخترقة بيتحكم فيها مهاجم عن بُعد لتنفيذ هجمات.'],
    ['ثغرة يوم الصفر', 'Zero-day', 'ثغرة مش معروفة للمطوّر ومفيش ليها تحديث. استغلتها ستوكسنت.'],
    ['برمجية الفدية', 'Ransomware', 'بتشفّر ملفاتك وتطلب فلوس عشان ترجّعها.'],
    ['البرمجية الخبيثة', 'Malware', 'أي برنامج مصمم يضر الجهاز أو يسرق البيانات.'],
    ['التحقق بخطوتين', '2FA', 'طبقة حماية تانية غير كلمة السر، زي كود على الموبايل.'],
    ['كلمة التمرير', 'Passphrase', 'جملة طويلة من كلمات عشوائية، قوية وسهلة الحفظ.'],
    ['الجدار الناري', 'Firewall', 'بيفلتر الاتصالات الداخلة والخارجة من الجهاز أو الشبكة.'],
    ['التشفير', 'Encryption', 'تحويل البيانات لشكل مش مقروء إلا لمن معاه المفتاح.'],
    ['شبكة افتراضية خاصة', 'VPN', 'نفق مشفّر بين جهازك والإنترنت.'],
    ['المنشآت الحيوية', 'Critical Infrastructure', 'الكهرباء والمياه والبنوك والاتصالات. هدف رئيسي في الحرب السيبرانية.'],
    ['التهديد المستمر المتقدم', 'APT', 'جماعة مهاجمة منظّمة (غالباً مدعومة من دولة) بتفضل متخفية فترة طويلة.'],
    ['فريق الاستجابة للطوارئ', 'CERT', 'فريق وطني بيتعامل مع الحوادث السيبرانية. لمصر CERT وطني.'],
    ['دليل تالين', 'Tallinn Manual', 'دراسة خبراء بتشرح انطباق القانون الدولي على العمليات السيبرانية، نسخته الثانية فيها 154 قاعدة.'],
    ['هجوم السلسلة', 'Supply-chain attack', 'اختراق مورّد أو تحديث رسمي للوصول لعملاء كتير.'],
    ['الاحتيال الصوتي', 'Vishing', 'تصيّد بالمكالمات، زي «موظف البنك» اللي بيطلب الكود.'],
    ['التصيد النصي', 'Smishing', 'تصيّد برسائل SMS وفيها رابط أو رقم للتواصل.'],
    ['النسخ الاحتياطي', 'Backup', 'نسخة من ملفاتك في مكان تاني، أحسن علاج للفدية.']
  ];
  const glRow = g => `<div class="card"><div class="gl-t"><b>${E(g[0])}</b><small>${E(g[1])}</small></div><p style="margin:4px 0 0">${E(g[2])}</p></div>`;
  EX.glF = () => {
    const q = document.getElementById('glq').value.trim().toLowerCase();
    const r = GL.filter(g => !q || (g[0] + ' ' + g[1] + ' ' + g[2]).toLowerCase().includes(q));
    if (q.length >= 3) LR.done('gloss');
    document.getElementById('glr').innerHTML = r.length ? r.map(glRow).join('') : '<p class="sub">مفيش نتيجة.</p>';
  };
  function gloss(b) {
    b.innerHTML = `<h1>📖 قاموس المصطلحات</h1><p class="sub">${GL.length} مصطلح بالعربي والإنجليزي. ابحث بأي لغة.</p><input id="glq" type="text" placeholder="ابحث…" oninput="EXT.glF()" style="margin-bottom:10px"><div id="glr">${GL.map(glRow).join('')}</div>`;
  }
  LR.add('gloss', { ord: 7, ic: '📖', t: 'قاموس المصطلحات', d: 'تصيد، فدية، يوم الصفر، APT… بالعربي والإنجليزي', fn: gloss });

  /* 6) راجع أخطاءك */
  let RV = null;
  const wrongList = () => { const st = store.get('st', { q: {} }).q || {}; return ALL.filter(q => { const o = st[q.id]; return o && o.w > o.r }) };
  function review(b) {
    if (!RV) {
      const L = wrongList();
      b.innerHTML = `<h1>🔁 راجع أخطاءك</h1><p class="sub">الأسئلة اللي غلطت فيها أكتر مما صح. كل إجابة صح بتقرّبك من إنها تختفي من القائمة.</p>
<div class="card"><p class="big">${L.length}</p><p>${L.length ? 'سؤال محتاج مراجعة.' : 'مفيش أخطاء متراكمة. شغل ممتاز! 🎉 جرّب اختبار التصيد أو تحدي اليوم عشان تجمع بيانات أكتر.'}</p>${L.length ? '<button class="pri" style="width:100%" onclick="EXT.rvStart()">ابدأ المراجعة</button>' : ''}</div>`;
      return;
    }
    if (RV.i >= RV.q.length) {
      LR.done('review');
      const got = RV.s >= Math.ceil(RV.q.length / 2) && LR.reward('rv', 5);
      b.innerHTML = `<h1>✅ خلّصت المراجعة</h1><div class="card"><p class="big">${RV.s}/${RV.q.length}</p><p>${got ? 'ممتاز، +5 نقاط. ' : ''}الأسئلة اللي صح فيها هتخرج من القائمة مع الوقت.</p><div class="row"><button class="pri" onclick="EXT.rvEnd()">رجوع</button></div></div>`;
      return;
    }
    const q = RV.q[RV.i];
    b.innerHTML = `<p class="sub">مراجعة · سؤال ${RV.i + 1} من ${RV.q.length}</p><div class="card"><h2>الرسالة دي نصب ولا آمنة؟</h2><div class="msg">${E(q.m)}</div>
<div id="rvf">${RV.a == null ? `<div class="row"><button onclick="EXT.rvAns(true)">🎣 نصب</button><button onclick="EXT.rvAns(false)">✅ آمنة</button></div>` : `<div class="res ${RV.a ? 'good' : 'wrong'}"><b>${RV.a ? 'إجابة صحيحة.' : 'إجابة غير صحيحة.'}</b> ${E(q.e)}</div><button class="pri" style="width:100%;margin-top:8px" onclick="EXT.rvNext()">التالي</button>`}</div></div>`;
  }
  EX.rvStart = () => { RV = { q: LR.shuf(wrongList()).slice(0, 8), i: 0, s: 0, a: null }; LR.draw() };
  EX.rvAns = v => { const q = RV.q[RV.i], ok = v === q.s; try { rec(q, ok) } catch (e) { } if (ok) RV.s++; RV.a = ok; LR.draw() };
  EX.rvNext = () => { RV.i++; RV.a = null; LR.draw() };
  EX.rvEnd = () => { RV = null; LR.draw() };
  LR.add('review', { ord: 3, ic: '🔁', t: 'راجع أخطاءك', d: 'الأسئلة اللي غلطت فيها، تتعاد لحد ما تتقنها', fn: review });

  /* 5) وضع عرض البحث */
  const SL = [
    { h: 'الحروب السيبرانية كبديل للحروب التقليدية', b: ['بحث: إياد تامر ممدوح كامل', 'مدرسة شهداء 25 يناير الثانوية العسكرية'], n: 'اضغط التالي، أو استخدم الأسهم في الكيبورد.' },
    { h: 'إشكالية البحث', b: ['هل الحرب السيبرانية بديل عن الحرب التقليدية؟', 'ولا مكمّلة لها؟', 'وإيه دور القانون الدولي ومصر في ده؟'] },
    { h: 'إستونيا 2007', big: '175 دولة', b: ['هجمات حجب خدمة على مواقع حكومية وبنوك وإعلام', 'ملايين الأجهزة بتشارك في الهجوم', 'بنوك اتعطّلت من 45 إلى 90 دقيقة'], n: 'النتيجة: تأسيس مركز الناتو للدفاع السيبراني في تالين 2008.' },
    { h: 'ستوكسنت 2009–2010', big: '4 ثغرات', b: ['دودة اتنشرت عن طريق USB', 'استغلت 4 ثغرات «يوم الصفر»', 'أضرّت بحوالي 1200–2000 جهاز طرد مركزي'], n: 'أول سلاح سيبراني بيسبب ضرر مادي معروف.' },
    { h: 'أوكرانيا 2015', big: '230 ألف', b: ['23 ديسمبر 2015: انقطاع كهرباء لحوالي 230 ألف مستهلك', 'من ساعة لحد 6 ساعات', 'BlackEnergy وKillDisk، ونُسب الهجوم لجماعة Sandworm'], n: 'في 2022 ظهر Industroyer2 في هجوم تاني.' },
    { h: 'القانون الدولي', big: '154 قاعدة', b: ['دليل تالين 2.0 (2017): خبراء شرحوا إزاي بينطبق القانون الدولي', 'اتفاق GGE بالأمم المتحدة 2015: 11 معيار طوعي', 'OEWG يوليو 2025، واتفاقية الأمم المتحدة للجرائم السيبرانية 2024'] },
    { h: 'الموقف المصري', big: '6 برامج', b: ['الدستور مادة 31', 'قانون 175 لسنة 2018 وقانون 151 لسنة 2020', 'المجلس الأعلى للأمن السيبراني وCERT وطني', 'الاستراتيجية الوطنية 2023–2027 بـ 6 برامج'] },
    { h: 'توصيات البحث', b: ['تقوية التشريعات والتعاون الدولي', 'حماية المنشآت الحيوية', 'بناء الكوادر البشرية', 'نشر الوعي الرقمي عند الأفراد'], n: 'درع هو تطبيق عملي للتوصية الأخيرة.' },
    { h: 'الخلاصة', b: ['الحرب السيبرانية مكمّلة للتقليدية، مش بديل عنها', 'حماية الفضاء السيبراني مسؤولية وطنية', 'وتبدأ بوعي كل فرد'], n: 'شكراً لحسن استماعكم 🛡️' }
  ];
  let PI = 0;
  const prKey = e => { if (e.key === 'ArrowLeft') EX.prGo(1); else if (e.key === 'ArrowRight') EX.prGo(-1); else if (e.key === 'Escape') EX.prClose() };
  function prDraw() {
    const s = SL[PI], o = document.getElementById('pro'); if (!o) return;
    o.querySelector('.pr-body').innerHTML = `<h1>${E(s.h)}</h1>${s.big ? `<div class="big2">${E(s.big)}</div>` : ''}<ul>${s.b.map(x => `<li>${E(x)}</li>`).join('')}</ul>${s.n ? `<div class="pr-n">${E(s.n)}</div>` : ''}`;
    o.querySelector('.bar i').style.width = ((PI + 1) / SL.length * 100) + '%';
    o.querySelector('.pr-c').textContent = (PI + 1) + '/' + SL.length;
    o.querySelector('.pr-nav button.go').textContent = PI == SL.length - 1 ? 'إنهاء' : 'التالي ←';
  }
  EX.prGo = d => { if (PI + d >= SL.length) { LR.done('pres'); return EX.prClose() } PI = Math.max(0, PI + d); prDraw() };
  EX.prClose = () => { const o = document.getElementById('pro'); if (o) o.remove(); document.removeEventListener('keydown', prKey) };
  EX.prOpen = () => {
    EX.prClose(); PI = 0;
    const o = document.createElement('div'); o.id = 'pro'; o.className = 'pr-ov'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'عرض البحث');
    o.innerHTML = `<div class="pr-top"><button onclick="EXT.prClose()" aria-label="إغلاق">✕</button><div class="bar"><i style="background:#e5b84f"></i></div><span class="pr-c"></span></div><div class="pr-body"></div><div class="pr-nav"><button onclick="EXT.prGo(-1)">→ السابق</button><button class="go" onclick="EXT.prGo(1)">التالي ←</button></div>`;
    document.body.appendChild(o); document.addEventListener('keydown', prKey); prDraw();
  };
  function pres(b) {
    b.innerHTML = `<h1>🎬 عرض البحث</h1><p class="sub">${SL.length} شرائح بتلخّص بحث «الحروب السيبرانية كبديل للحروب التقليدية». مناسبة للتقديم قدام الفصل أو اللجنة.</p><div class="card"><ul style="padding-right:18px;margin:0">${SL.slice(1).map(s => `<li>${E(s.h)}</li>`).join('')}</ul></div><button class="pri" style="width:100%" onclick="EXT.prOpen()">▶ ابدأ العرض</button><p class="sub" style="margin-top:8px">الأسهم ← → في الكيبورد، أو الأزرار على الموبايل. Esc للخروج.</p>`;
  }
  LR.add('pres', { ord: 8, ic: '🎬', t: 'عرض البحث', d: 'شرائح جاهزة للتقديم من التطبيق مباشرة', fn: pres });
}
})();
