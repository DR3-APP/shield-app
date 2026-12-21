/* =====================================================================
   درع — learn.js  (تاب «تعلّم»)
   1) الإطار: تاب جديد + شاشة رئيسية للأقسام + سجل أقسام (LRN.add)
   2) خط زمني تفاعلي للوقائع   3) لعبة «حرب ولا جريمة؟»
   4) محاكي Botnet / DDoS      5) محاكي «قائد الأزمة»
   بيتحمّل بعد notify.js. الأقسام التانية في learn2.js و plus.js بتتسجّل هنا.
   النقاط بتتطلب من السيرفر بقيم ثابتة (5 / 10 / 20 / 25)، وكل مكافأة مرة في اليوم.
   ===================================================================== */
(function () {
'use strict';
if (typeof TABS === 'undefined' || typeof render !== 'function' || typeof store === 'undefined') return;
const L = window.LRN = { S: [], cur: null, tm: [] };
const E = s => esc(String(s == null ? '' : s));
const shuf = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]] } return r };
L.E = E; L.shuf = shuf;
L.add = (id, o) => { if (!L.S.some(s => s.id === id)) { L.S.push(Object.assign({ id }, o)); L.S.sort((a, b) => (a.ord || 99) - (b.ord || 99)) } };
L.clr = () => { L.tm.forEach(clearTimeout); L.tm = [] };
L.redraw = id => { if (tab === 'learn' && L.cur === id) L.draw() };
L.later = (fn, ms) => { L.tm.push(setTimeout(fn, ms)) };
// مكافأة مرة واحدة في اليوم لكل مفتاح
L.once = k => { const s = store.get('lrn', {}); if (s[k] === day()) return false; s[k] = day(); store.set('lrn', s); return true };
// اكتمال القسم: بيتسجّل بس لما المستخدم يعمل النشاط فعلاً (مش بمجرد الفتح)
L.done = id => { const d = store.get('lrc', []); if (!d.includes(id)) { d.push(id); store.set('lrc', d) } };
// تقدّم جزئي: القسم بيكتمل لما تتسجّل total مفاتيح مختلفة
L.pt = (id, key, total) => { const p = store.get('lrp', {}), a = p[id] || []; if (!a.includes(key)) { a.push(key); p[id] = a; store.set('lrp', p) } if (a.length >= total) L.done(id) };
L.reward = (k, n) => { if (!L.once(k)) return false; try { addXp(n) } catch (e) { } return true };

/* ---------- 1) الإطار ---------- */
if (!TABS.some(t => t[0] === 'learn')) TABS.splice(Math.min(2, TABS.length), 0, ['learn', '🎓', 'تعلّم']);
{ const q = TABS.find(t => t[0] === 'quiz'); if (q) q[2] = 'التصيد' }

const css = document.createElement('style');
css.textContent = `
nav{overflow-x:auto;scrollbar-width:none}nav::-webkit-scrollbar{display:none}
nav button{flex:1 0 auto;min-width:56px}
nav button[data-t=learn]{--tc:#0ea5e9}
.lr-item{display:flex;gap:12px;align-items:center;text-align:right;width:100%;padding:14px;margin-bottom:10px;border-radius:14px}
.lr-item .i{font-size:1.7rem}.lr-item small{color:var(--mu)}.lr-item .ck{margin-inline-start:auto;color:var(--ok);font-weight:700}
.lr-tabs{display:flex;gap:6px;margin-bottom:10px}.lr-tabs button{flex:1;padding:8px 4px;font-size:.85rem}
.lr-tabs button[aria-pressed=true]{background:var(--ac);color:var(--bg);border-color:var(--ac);font-weight:700}
.lr-row{display:flex;gap:8px;padding:7px 0;border-bottom:1px solid var(--bd)}.lr-row:last-child{border:0}
.lr-row b{min-width:78px;color:var(--ac2)}
.lr-me{border-right:3px solid var(--ac2);padding:8px 10px;margin-top:10px;background:color-mix(in srgb,var(--ac2) 10%,transparent);border-radius:8px}
.lr-opt{display:block;width:100%;text-align:right;margin-bottom:8px}
.lr-bg{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin:10px 0}
.lr-dv{padding:6px 0;font-size:1.3rem;line-height:1.2;position:relative;border-width:2px}
.lr-dv.up{border-color:var(--ok)}.lr-dv.inf{background:color-mix(in srgb,var(--bad) 25%,transparent);border-color:var(--bad)}
.lr-dv small{display:block;font-size:.55rem;color:var(--mu)}
.lr-pill{display:inline-block;padding:2px 10px;border-radius:99px;border:1px solid var(--bd);font-size:.8rem;margin-inline-end:6px}
.lr-sc{font-weight:800;color:var(--ac)}
`;
document.head.appendChild(css);

const _render = render;
render = function () {
  if (tab === 'learn' && sess()) {
    thb(); if (window.X && !X.booted && X.boot) X.boot(); if (window.X && X.hdr) X.hdr(); nav(); L.draw(); scrollTo(0, 0); return;
  }
  _render();
};
L.draw = function () {
  const s = L.S.find(x => x.id === L.cur), A = $('#app');
  if (!A) return;
  if (!s) {
    const seen = store.get('lrc', []);
    A.innerHTML = `<h1>🎓 تعلّم</h1><p class="sub">من الورق للتطبيق: كل قسم هنا مبني على البحث «الحروب السيبرانية كبديل للحروب التقليدية». جرّب، العب، وافهم.</p>
<div class="card"><p style="margin:0">فتحت <b>${seen.filter(i => L.S.some(s => s.id === i)).length}</b> من <b>${L.S.length}</b> قسم</p><div class="bar"><i style="width:${Math.round(seen.filter(i => L.S.some(s => s.id === i)).length / Math.max(1, L.S.length) * 100)}%;background:var(--ac2)"></i></div></div>
${L.S.map(s => `<button class="lr-item" onclick="LRN.open('${s.id}')"><span class="i">${s.ic}</span><span><b>${E(s.t)}</b><br><small>${E(s.d)}</small></span>${seen.includes(s.id) ? '<span class="ck">✓</span>' : ''}</button>`).join('')}
<div class="src">خلاصة البحث: الحرب السيبرانية مكمّلة للتقليدية لا بديلة عنها، وحماية الفضاء السيبراني مسؤولية وطنية تبدأ بوعي الفرد.</div>`;
    return;
  }
  A.innerHTML = `<button onclick="LRN.home()">← رجوع لتعلّم</button><div id="lrb" style="margin-top:10px"></div>`;
  s.fn($('#lrb'));
  if (s.read && window.IntersectionObserver) { const t = document.querySelector('#lrb .src'); if (t) { const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { L.done(s.id); io.disconnect() } }); io.observe(t) } }
};
L.open = function (id) {
  L.clr(); L.cur = id;
  L.draw(); scrollTo(0, 0);
};
L.home = function () { L.clr(); L.cur = null; L.draw(); scrollTo(0, 0) };

// لو الصفحة اتفتحت على #learn
if (location.hash.slice(1) === 'learn' && sess()) { tab = 'learn'; render() }

// كارت في الرئيسية
{
  const _home = home;
  home = function () {
    _home();
    try {
      const cs = Array.from(document.querySelectorAll('#app .card')), t = cs.find(c => c.textContent.indexOf('تحدي اليوم') >= 0);
      const h = `<div class="card" style="border-color:#0ea5e9"><h2>🎓 تعلّم بالسيناريوهات</h2><p class="sub" style="margin:0 0 8px">محاكي قائد الأزمة، خط زمني للوقائع، لعبة «حرب ولا جريمة؟»، ومحاكي هجوم DDoS.</p><button class="pri" onclick="go('learn')">افتح تعلّم</button></div>`;
      if (t) t.insertAdjacentHTML('afterend', h); else $('#app').insertAdjacentHTML('beforeend', h);
    } catch (e) { }
  };
}
// تنضيف مفاتيح التعلّم عند الخروج
{
  const _lo = logout;
  logout = async function () { ['lrn', 'lrd', 'lrc', 'lrp', 'rq', 'org', 'cls'].forEach(k => { try { localStorage.removeItem(k) } catch (e) { } }); await _lo() };
}

/* ---------- 2) خط زمني للوقائع ---------- */
const EV = [
  {
    y: '2007', n: 'إستونيا', ic: '🌐', when: '27 أبريل – 19 مايو 2007',
    why: 'بدأت بعد قرار نقل «النصب البرونزي» السوفييتي في تالين، وجاءت على موجتين، الثانية أكثر تنظيماً وطالت البنوك.',
    how: 'حجب خدمة موزّع (DDoS) عبر شبكات أجهزة مصابة، استخدمت ما يصل إلى مليون أو مليوني جهاز موزعة على 175 ولاية قضائية.',
    hit: 'تعطلت مواقع الرئاسة والبرلمان والبنوك والصحف، وتوقفت واجهات أكبر بنكين على الإنترنت نحو 45 إلى 90 دقيقة.',
    note: 'نفت روسيا مسؤوليتها، وأُدين شخص واحد فقط بجزء صغير من الهجمات. وأدت الواقعة لإنشاء مركز ناتو للدفاع السيبراني التعاوني في تالين عام 2008.',
    me: 'جهازك القديم بدون تحديثات ممكن يتحول لجزء من هجوم زي ده من غير ما تحس. حدّث جهازك.',
    q: { q: 'إيه اللي استُخدم في هجمات إستونيا؟', c: 'أجهزة مصابة بتبعت طلبات هائلة لنفس المواقع', w: ['اختراق قاعدة بيانات واحدة وسرقتها', 'قطع كابلات الإنترنت البحرية', 'رسائل تصيد لكل المواطنين'], e: 'ده بالظبط حجب الخدمة الموزّع (DDoS) عبر Botnet.' }
  },
  {
    y: '2010', n: 'ستوكسنت', ic: '💥', when: '2009 – 2010',
    why: 'رصد مفتشو الوكالة الدولية للطاقة الذرية ارتفاعاً غير معتاد في تلف أجهزة الطرد المركزي بمنشأة نطنز في إيران.',
    how: 'دودة استغلت أربع ثغرات غير معروفة في ويندوز، وانتقلت عبر وسائط التخزين لأن المنشأة معزولة عن الإنترنت، ثم غيّرت سرعة دوران أجهزة الطرد مع إخفاء الخلل.',
    hit: 'تلف أعداد كبيرة من أجهزة الطرد، وتتفاوت التقديرات من نحو 1200 إلى قرابة 2000 جهاز.',
    note: 'يُرجَّح على نطاق واسع أن الولايات المتحدة وإسرائيل صنعتاها دون اعتراف رسمي. ورغم ذلك لم تؤخر برنامج التخصيب الإيراني بشكل ملموس.',
    me: 'العزل عن الإنترنت ما حمىش المنشأة من فلاشة. ما توصّلش أي وسيط تخزين مجهول بجهازك.',
    q: { q: 'إزاي وصلت ستوكسنت لمنشأة معزولة عن الإنترنت؟', c: 'عن طريق وسائط التخزين (USB)', w: ['عن طريق الواي فاي العام', 'عن طريق رسائل واتساب', 'عن طريق كاميرات المراقبة'], e: 'وسائط التخزين كانت الجسر، وده سبب إن الفلاشة المجهولة خطر حقيقي.' }
  },
  {
    y: '2015', n: 'أوكرانيا', ic: '⚡', when: '23 ديسمبر 2015',
    why: 'أول هجوم سيبراني ناجح معروف على شبكة كهرباء، استهدف ثلاث شركات توزيع بعد اختراق مسبق للشبكات.',
    how: 'برمجيتا BlackEnergy وKillDisk، فتح القواطع عن بعد، ومحو الأنظمة، مع إغراق مركز الاتصال لمنع المستهلكين من معرفة ما يحدث.',
    hit: 'انقطاع الكهرباء عن نحو 230 ألف مستهلك من ساعة إلى 6 ساعات.',
    note: 'تُنسب العملية إلى مجموعة Sandworm الروسية. وتكررت المحاولات في 2016، ثم في أبريل 2022 بنسخة مطورة من برمجية Industroyer.',
    me: 'التصيد غالباً هو الباب الأول لأي اختراق كبير. كل رسالة غريبة تستاهل وقفة قبل ما تضغط.',
    q: { q: 'إيه وظيفة برمجية KillDisk في هجوم أوكرانيا؟', c: 'محو بيانات الأنظمة لتعطيل التعافي بعد الهجوم', w: ['زيادة سرعة الإنترنت', 'تشفير الصور الشخصية فقط', 'إرسال رسائل دعائية'], e: 'برمجيات المسح (Wipers) بتصعّب إعادة تشغيل الأنظمة بعد الهجوم.' }
  }
];
let tI = 0, tA = false;
L.add('timeline', { ord: 1, ic: '🕒', t: 'خط زمني للوقائع', d: 'إستونيا ← ستوكسنت ← أوكرانيا، وإيه اللي يخصك منها', fn: timeline });
function timeline(b) {
  const e = EV[tI];
  b.innerHTML = `<h1>🕒 خط زمني للوقائع</h1><p class="sub">من إرباك الخدمات إلى التخريب المادي إلى إظلام مناطق كاملة.</p>
<div class="lr-tabs" role="tablist">${EV.map((x, i) => `<button role="tab" aria-pressed="${i == tI}" onclick="LRN.tl(${i})">${x.ic} ${x.y}</button>`).join('')}</div>
<div class="card"><h2>${e.ic} ${E(e.n)}</h2>
<div class="lr-row"><b>التاريخ</b><span>${E(e.when)}</span></div>
<div class="lr-row"><b>الخلفية</b><span>${E(e.why)}</span></div>
<div class="lr-row"><b>الأسلوب</b><span>${E(e.how)}</span></div>
<div class="lr-row"><b>الأثر</b><span>${E(e.hit)}</span></div>
<div class="lr-row"><b>ملاحظة</b><span>${E(e.note)}</span></div>
<div class="lr-me"><b>ده يخصك إزاي؟</b><br>${E(e.me)}</div></div>
<div class="card"><h2>اختبر نفسك</h2><p>${E(e.q.q)}</p>${shuf([e.q.c].concat(e.q.w)).map(o => `<button class="lr-opt" onclick="LRN.tlA(this,${o === e.q.c ? 1 : 0})">${E(o)}</button>`).join('')}<div id="tlf"></div></div>
<div class="src">من البحث: المبحث الثالث «أبرز الوقائع السيبرانية». التطور من إرباك الخدمات إلى التخريب المادي إلى إظلام مناطق.</div>`;
}
L.tl = i => { tI = i; tA = false; L.draw() };
L.tlA = (btn, ok) => {
  if (tA) return; tA = true; const e = EV[tI]; L.pt('timeline', tI, EV.length);
  $('#tlf').innerHTML = `<div class="res ${ok ? 'good' : 'wrong'}"><b>${ok ? 'صح.' : 'مش دقيق. الصح: ' + E(e.q.c)}</b> ${E(e.q.e)}</div>`;
};

/* ---------- 3) حرب ولا جريمة؟ ---------- */
const CASES = [
  { t: 'حجب خدمة عن مواقع الرئاسة والبرلمان والبنوك بعد خلاف سياسي حول نقل نصب تذكاري، والدولة المشتبه فيها نفت.', k: 'w', a: 'غير محسوم، والإسناد جدلي', g: 'ضغط سياسي', x: 'مواقع الدولة والبنوك', n: 'إستونيا 2007. صعوبة الإسناد والقابلية للإنكار من خصائص الحرب السيبرانية.' },
  { t: 'دودة تدخل منشأة نووية معزولة عن الإنترنت عبر فلاشة وتغيّر سرعة أجهزة الطرد المركزي.', k: 'w', a: 'يُرجَّح دولة (دون اعتراف)', g: 'تخريب استراتيجي', x: 'منشأة نووية', n: 'ستوكسنت 2010.' },
  { t: 'اختراق مسبق لشبكات ثلاث شركات توزيع كهرباء، وفتح القواطع عن بعد، ومحو الأنظمة.', k: 'w', a: 'مجموعة تُنسب لدولة (Sandworm)', g: 'تخريب وضغط', x: 'شبكة كهرباء', n: 'أوكرانيا 2015، أول هجوم ناجح معروف على شبكة كهرباء.' },
  { t: 'رسالة «فودافون كاش: تم إيقاف محفظتك» برابط مزيف لسرقة بيانات المحفظة.', k: 'c', a: 'نصّاب أو عصابة', g: 'مكسب مالي', x: 'أفراد', n: 'جريمة سيبرانية: الغاية المال والهدف أفراد.' },
  { t: 'عصابة تشفّر بيانات مستشفى وتطلب فدية بالعملات الرقمية.', k: 'c', a: 'عصابة إجرامية', g: 'فدية مالية', x: 'مؤسسة', n: 'الأثر ممكن يكون خطير، لكن التصنيف بيعتمد على الفاعل والغاية: عصابة تبحث عن المال = جريمة.' },
  { t: 'جهة مرتبطة بدولة تمسح بيانات أنظمة شركة اتصالات قبل عملية عسكرية لتعطيل التعافي. (سيناريو افتراضي)', k: 'w', a: 'جهة ترعاها دولة', g: 'هدف عسكري', x: 'الاتصالات', n: 'فاعل مرتبط بدولة + غاية عسكرية + قطاع حيوي = حرب سيبرانية، وبتشبه استخدام برمجيات المسح (Wipers).' },
  { t: 'شخص يخترق حساب فيسبوك لفتاة ويبتزها لتحويل فلوس.', k: 'c', a: 'فرد', g: 'مكسب مالي', x: 'فرد', n: 'جريمة سيبرانية (ابتزاز). الواجب: حفظ الأدلة والإبلاغ.' },
  { t: 'موظف ساخط في شركة بيبيع بيانات العملاء لمنافس.', k: 'c', a: 'فرد من الداخل', g: 'مكسب مالي', x: 'بيانات الشركة', n: 'تهديد داخلي وجريمة: الاستراتيجية الوطنية تصنفه مصدراً مستقلاً للتهديد.' },
  { t: 'جماعة ترعاها دولة تخترق شبكات الاتصالات والبنوك في دولة أخرى للتجسس على قراراتها السياسية.', k: 'w', a: 'جماعة ترعاها دولة', g: 'تجسس / مكسب سياسي', x: 'قطاعات حرجة', n: 'التجسس لغاية سياسية بدعم دولة داخل في تعريف الحرب السيبرانية.' }
];
let G = null;
L.add('wc', { ord: 2, ic: '⚖️', t: 'حرب ولا جريمة؟', d: 'صنّف 9 حوادث حسب الفاعل والغاية والهدف', fn: wc });
function wc(b) {
  if (!G || G.done) G = { q: shuf(CASES), i: 0, s: 0, a: false, done: false };
  if (G.i >= G.q.length) {
    G.done = true; L.done('wc'); const ok = G.s >= 7, got = ok && L.reward('wc', 10);
    b.innerHTML = `<div class="card"><h2>نتيجتك</h2><p class="big">${G.s}/${G.q.length}</p><p>${G.s >= 8 ? 'ممتاز! فرّقت بين الاتنين بدقة.' : G.s >= 6 ? 'كويس. ركّز على الفاعل والغاية.' : 'راجع الفرق: الجريمة = أفراد وعصابات وهدفها مال، والحرب = دولة أو جهة ترعاها وهدفها سياسي أو عسكري.'}</p>${got ? '<p><b>+10 نقط للوحة المتصدرين</b></p>' : ''}<button class="pri" onclick="LRN.wcR()">العب تاني</button></div>
<div class="src">من البحث: الشكل (2) «الفرق بين الجريمة السيبرانية والحرب السيبرانية»، وفق الاستراتيجية الوطنية للأمن السيبراني.</div>`; return;
  }
  const c = G.q[G.i];
  b.innerHTML = `<h1>⚖️ حرب ولا جريمة؟</h1><p class="sub">حالة ${G.i + 1} من ${G.q.length}. ركّز على: الفاعل، الغاية، الهدف.</p>
<div class="card"><div class="msg">${E(c.t)}</div><div class="row"><button onclick="LRN.wcA('c')">🕵️ جريمة سيبرانية</button><button onclick="LRN.wcA('w')">🪖 حرب سيبرانية</button></div><div id="wcf"></div></div>`;
}
L.wcA = v => {
  if (G.a) return; G.a = true; const c = G.q[G.i], ok = v === c.k; if (ok) G.s++;
  $('#wcf').innerHTML = `<div class="res ${ok ? 'good' : 'wrong'}"><b>${ok ? 'صح.' : 'غلط.'} الإجابة: ${c.k == 'w' ? 'حرب سيبرانية' : 'جريمة سيبرانية'}</b>
<p style="margin:6px 0 0"><span class="lr-pill">الفاعل: ${E(c.a)}</span><span class="lr-pill">الغاية: ${E(c.g)}</span><span class="lr-pill">الهدف: ${E(c.x)}</span></p><p style="margin:6px 0 0">${E(c.n)}</p></div>
<div class="row" style="margin-top:10px"><button class="pri" onclick="LRN.wcN()">${G.i == G.q.length - 1 ? 'شوف النتيجة' : 'التالي'}</button></div>`;
};
L.wcN = () => { G.i++; G.a = false; L.draw() };
L.wcR = () => { G = null; L.draw() };

/* ---------- 4) محاكي Botnet / DDoS ---------- */
const BN = 30, NEED = 12;
let B = null;
function bnInit() {
  const ic = ['📱', '💻', '🖥️', '📱', '📱', '💻'];
  B = { up: Array(BN).fill(false), inf: Array(BN).fill(false), run: false, load: 0, msg: '', ord: shuf(Array.from({ length: BN }, (_, i) => i)), ic: Array.from({ length: BN }, (_, i) => ic[i % ic.length]), p: 30 };
  bnP(30);
}
function bnP(p) { B.p = p; B.up = Array(BN).fill(false); B.ord.slice(0, Math.round(BN * p / 100)).forEach(i => B.up[i] = true) }
L.add('botnet', { ord: 3, ic: '🤖', t: 'محاكي هجوم DDoS', d: 'شوف إزاي أجهزة قديمة بتوقّع موقع، وإزاي التحديث بيوقف ده', fn: botnet });
function botnet(b) {
  if (!B) bnInit();
  const ninf = B.inf.filter(Boolean).length, nup = B.up.filter(Boolean).length;
  b.innerHTML = `<h1>🤖 محاكي Botnet / DDoS</h1><p class="sub">الأجهزة القديمة (⚪) بتتصاب. الأجهزة المحدّثة (🟢) بتقاوم. لو اتصاب ${NEED} جهاز أو أكتر، الموقع المستهدف بيقع.</p>
<div class="card"><label for="bp">نسبة الأجهزة المحدّثة: <b id="bpv">${Math.round(nup / BN * 100)}%</b></label>
<input id="bp" type="range" min="0" max="100" step="5" value="${B.p}" ${B.run ? 'disabled' : ''} oninput="LRN.bnS(this.value)" style="width:100%">
<p class="sub" style="margin:4px 0">اضغط على أي جهاز لتحديثه أو إلغاء تحديثه. الجهاز الأول <b>جهازك</b>.</p>
<div class="lr-bg" id="bg">${B.up.map((u, i) => `<button class="lr-dv ${B.inf[i] ? 'inf' : u ? 'up' : ''}" ${B.run ? 'disabled' : ''} onclick="LRN.bnT(${i})" aria-label="جهاز ${i + 1}">${B.inf[i] ? '🔴' : B.ic[i]}<small>${i == 0 ? 'جهازك' : u ? 'محدّث' : 'قديم'}</small></button>`).join('')}</div>
<p style="margin:0">أجهزة مصابة: <b>${ninf}</b> من ${BN}</p>
<p style="margin:8px 0 2px">🖥️ الموقع المستهدف (الحِمل):</p><div class="bar"><i id="bl" style="width:${B.load}%;background:${B.load >= 100 ? 'var(--bad)' : B.load > 60 ? 'var(--ac2)' : 'var(--ok)'}"></i></div>
<div id="bm" class="res" style="${B.msg ? '' : 'display:none'}">${B.msg}</div>
<div class="row" style="margin-top:10px"><button class="pri" ${B.run ? 'disabled' : ''} onclick="LRN.bnRun()">▶️ شغّل الهجوم</button><button ${B.run ? 'disabled' : ''} onclick="LRN.bnReset()">↺ من الأول</button></div></div>
<div class="card"><h2>إيه اللي بيحصل؟</h2><ol><li>إصابة الأجهزة ببرمجية خبيثة.</li><li>المهاجم بيصدر أوامر للأجهزة المصابة.</li><li>كلها بتغرق الموقع بطلبات حتى يتوقف.</li></ol><p class="sub" style="margin:0">زي هجمات إستونيا 2007: ملايين الأجهزة المصابة، وأصحابها مش دريانين.</p></div>
<div class="src">من البحث: الشكل (3) «كيف يعمل هجوم حجب الخدمة الموزع (DDoS)».</div>`;
}
L.bnS = v => { if (B.run) return; bnP(+v); B.inf = Array(BN).fill(false); B.load = 0; B.msg = ''; L.draw() };
L.bnT = i => { if (B.run) return; B.up[i] = !B.up[i]; B.inf = Array(BN).fill(false); B.load = 0; B.msg = ''; B.p = Math.round(B.up.filter(Boolean).length / BN * 100); L.draw() };
L.bnReset = () => { if (B.run) return; B.inf = Array(BN).fill(false); B.load = 0; B.msg = ''; L.draw() };
L.bnRun = () => {
  if (B.run) return; B.run = true; B.inf = Array(BN).fill(false); B.load = 0;
  const tg = []; B.up.forEach((u, i) => { if (!u) tg.push(i) });
  B.msg = '١) البرمجية الخبيثة بتدوّر على أجهزة قديمة…'; L.draw();
  tg.forEach((idx, k) => L.later(() => { B.inf[idx] = true; L.redraw('botnet') }, 150 + k * 50));
  const t1 = 300 + tg.length * 50;
  L.later(() => { B.msg = '٢) المهاجم بيبعت أمر للأجهزة المصابة…'; L.redraw('botnet') }, t1);
  L.later(() => {
    B.msg = '٣) الأجهزة المصابة بتغرق الموقع بالطلبات…'; B.load = Math.min(100, Math.round(tg.length / NEED * 100)); L.redraw('botnet');
  }, t1 + 800);
  L.later(() => {
    const down = tg.length >= NEED; B.run = false; L.pt('botnet', down ? 'down' : 'safe', 2);
    B.msg = down ? `<b>❌ الموقع وقع.</b> اتصاب ${tg.length} جهاز والمطلوب ${NEED}. أجهزة قديمة كتير = هجوم ناجح.` : `<b>✅ الهجوم فشل.</b> اتصاب ${tg.length} جهاز بس، أقل من ${NEED}. التحديث قلّل عدد الأجهزة اللي المهاجم يقدر يستخدمها.`;
    L.redraw('botnet');
  }, t1 + 1900);
};

/* ---------- 5) قائد الأزمة ---------- */
const SC = {
  grid: {
    ic: '⚡', t: 'انقطاع الكهرباء', who: 'أنت مدير مركز التحكم في شركة توزيع كهرباء.', max: 8, pass: 7, link: 'مستوحى من أوكرانيا 2015. التوصية رقم 2 في البحث: تكثيف المناورات السيبرانية والتدريب على إدارة الأزمات.',
    start: 'a0',
    n: {
      a0: { t: 'الساعة 3:40 عصراً. محطات توزيع بتفصل لوحدها، والمشغّلين بيشوفوا المؤشر بيتحرك من غير ما حد يلمسه. وفي نفس الوقت خط اتصال العملاء بيرن بلا توقف. أول خطوة؟', c: [
        ['اعزل الشبكة المخترقة عن باقي الأنظمة وشغّل المحطات يدوياً', 'a2', 2, 'قرار سليم: العزل والتشغيل اليدوي بيقطعوا سيطرة المهاجم عن بعد ويحافظوا على باقي المنظومة.'],
        ['أعيد تشغيل كل الأنظمة فوراً', 'a1', -1, 'إعادة التشغيل العشوائية ممكن تضيّع أدلة، وبرمجيات المسح بتعطّل التعافي.'],
        ['أستنى لحد ما حد يأكد إنه هجوم', 'a1b', -2, 'الانتظار بيدي المهاجم وقت أطول للضرر.']] },
      a1: { t: 'النتيجة: ظهرت رسالة مسح على عدة أجهزة وضاعت أجزاء من السجلات. لسه تقدر تشغّل المحطات يدوياً.', c: [['كمّل', 'a2', 0, '']] },
      a1b: { t: 'النتيجة: انفصلت 3 محطات إضافية قبل ما حد يتصرف، والتشغيل اليدوي بقى أصعب.', c: [['كمّل', 'a2', 0, '']] },
      a2: { t: 'اتصال العملاء مغرق ومحدش قادر يبلّغ بالأعطال، والناس مش عارفة إيه اللي بيحصل. تعمل إيه؟', c: [
        ['أنشر بيان رسمي عبر قنوات بديلة: انقطاع قيد التحقيق وبنشتغل على الإصلاح', 'a3', 2, 'التواصل الواضح بيقلل الذعر والشائعات، وده مهم خصوصاً لما الاتصال مغرق.'],
        ['أسكت لحد ما أفهم كل حاجة', 'a3', -1, 'الصمت بيسيب الشائعات تملا الفراغ.'],
        ['أنفي إن في أي مشكلة', 'a3', -2, 'النفي المضلل بيضيّع ثقة الناس لما الحقيقة تظهر.']] },
      a3: { t: 'الكهرباء بدأت ترجع تدريجياً. فريق الأمن لقى إن الاختراق بدأ من إيميل تصيد من أسابيع. خطوتك التالية؟', c: [
        ['أبلّغ المركز الوطني للاستعداد لطوارئ الحاسبات والشبكات وأحفظ السجلات وصور الأنظمة للتحليل الجنائي الرقمي', 'a4', 2, 'ده الصح: الإبلاغ وحفظ الأدلة بيساعدوا تعرف الهجوم جه إزاي ومين وراه.'],
        ['أمسح الأجهزة المصابة وأكمّل شغل', 'a4', -2, 'المسح بيضيّع الأدلة اللازمة للتحليل.'],
        ['أعلن فوراً إن دولة معينة هي المسؤولة', 'a4', -1, 'الإسناد صعب، والاتهام المتسرع من غير أدلة خطر. ملاحقة هجمات إستونيا قضائياً كانت شبه مستحيلة.']] },
      a4: { t: 'الكهرباء رجعت. إزاي تمنع التكرار؟', c: [
        ['أراجع الصلاحيات، أفصل شبكة التحكم عن الشبكة الإدارية، أفعّل التحقق بخطوتين، وأدرّب الموظفين على التصيد وأعمل مناورة', 'end', 2, 'منظومة دفاع كاملة: تقنية وبشرية.'],
        ['أحدّث السيرفرات بس', 'end', 0, 'التحديث مهم، لكن الباب كان إنسان: لازم تدريب وفصل شبكات.'],
        ['أفترض إن الموضوع انتهى', 'end', -1, 'الهجوم اتكرر في 2016 و2022. الخطر بيرجع.']] }
    }
  },
  office: {
    ic: '🏢', t: 'إيميل «المدير»', who: 'أنت موظف حسابات في مؤسسة.', max: 6, pass: 5, link: 'مستوحى من الاستراتيجية الوطنية: الموظف قد يعرّض بيانات مؤسسته للخطر دون قصد بسبب التصيد والهندسة الاجتماعية.',
    start: 'b0',
    n: {
      b0: { t: 'وصلك إيميل من «المدير العام»: «محتاج تحويل عاجل دلوقتي لمورد جديد، ومتقولش لحد». إيه تعمل؟', c: [
        ['أتأكد بمكالمة على رقمه المعروف قبل أي تحويل', 'b2', 2, 'التحقق بقناة تانية هو الحل: الاستعجال والسرية علامات هندسة اجتماعية.'],
        ['أسأل زميل عبر نفس سلسلة الإيميل', 'b2', -1, 'الرد على نفس الإيميل ممكن يوصّل للمهاجم، والتحقق لازم يكون بقناة تانية.'],
        ['أحوّل بسرعة عشان الموضوع عاجل', 'b1', -2, 'السرعة هي اللي المحتال عايزها.']] },
      b1: { t: 'النتيجة: اتضح إن الإيميل منتحل، والمبلغ راح. بس لسه في فرصة تقلل الضرر لو بلّغت بسرعة.', c: [['كمّل', 'b2', 0, '']] },
      b2: { t: 'اتضح إنه انتحال، وزميلك كان ضغط على رابط في نفس الإيميل وسجّل دخوله. تعمل إيه؟', c: [
        ['أبلّغ مسؤول الأمن فوراً، وزميلي يغيّر كلمة سره ويفعّل التحقق بخطوتين، ونراجع نشاط حسابه', 'b3', 2, 'الإبلاغ المبكر بيحاصر الضرر.'],
        ['أقوله ما يقولش لحد عشان ما يتعاقبش', 'b3', -1, 'الإخفاء بيسمح للمهاجم يكمّل. لازم بيئة تشجّع على الإبلاغ.'],
        ['أستنى لبكرة', 'b3', 0, 'كل ساعة تأخير بتدي المهاجم فرصة.']] },
      b3: { t: 'مسؤول الأمن بيسأل: إيه الدرس الأهم؟', c: [
        ['التحقق بقناة تانية قبل أي طلب مالي أو حساس، والإبلاغ المبكر من غير خوف', 'end', 2, 'ده الدرس الصح.'],
        ['نمنع الإيميل الخارجي كله', 'end', -1, 'المنع الكلي مش عملي، والحل في الوعي والإجراءات.'],
        ['نعمل تدريب واحد في السنة وخلاص', 'end', 0, 'التدريب لازم يتكرر، مع محاكاة تصيد ومناورات.']] }
    }
  }
};
let C = null;
L.add('crisis', { ord: 4, ic: '🎖️', t: 'قائد الأزمة', d: 'سيناريوهات متفرعة: انقطاع كهرباء، وإيميل المدير', fn: crisis });
function crisis(b) {
  if (!C) {
    b.innerHTML = `<h1>🎖️ قائد الأزمة</h1><p class="sub">اتخذ قرارات في وقت حقيقي، والنتيجة بتتغير حسب اختيارك.</p>${Object.keys(SC).map(k => `<button class="lr-item" onclick="LRN.cs('${k}')"><span class="i">${SC[k].ic}</span><span><b>${E(SC[k].t)}</b><br><small>${E(SC[k].who)}</small></span></button>`).join('')}`;
    return;
  }
  const s = SC[C.k], n = s.n[C.n];
  if (C.n === 'end') {
    L.done('crisis'); const r = C.s / s.max, got = C.s >= s.pass && L.reward('cs_' + C.k, 10);
    b.innerHTML = `<div class="card"><h2>${s.ic} نهاية السيناريو</h2><p class="big">${C.s}/${s.max}</p><p>${r >= .85 ? '🟢 قائد أزمة محترف: قراراتك عزلت الضرر وحفظت الأدلة.' : r >= .5 ? '🟠 أداء كويس، بس راجع القرارات اللي خسّرتك نقط.' : '🔴 محتاج مراجعة: جرّب تاني وركّز على العزل والإبلاغ وحفظ الأدلة.'}</p>${got ? '<p><b>+10 نقط للوحة المتصدرين</b></p>' : ''}<div class="row"><button class="pri" onclick="LRN.cs('${C.k}')">جرّب تاني</button><button onclick="LRN.csX()">سيناريو تاني</button></div></div><div class="src">${E(s.link)}</div>`;
    return;
  }
  b.innerHTML = `<p class="sub">${s.ic} ${E(s.t)} · النقاط: <span class="lr-sc">${C.s}</span></p><div class="card"><p class="sub" style="margin-top:0">${E(s.who)}</p><div class="msg">${E(n.t)}</div>${n.c.map((c, i) => `<button class="lr-opt" onclick="LRN.csA(${i})">${E(c[0])}</button>`).join('')}<div id="csf"></div></div>`;
}
L.cs = k => { C = { k, n: SC[k].start, s: 0, a: false }; L.draw() };
L.csX = () => { C = null; L.draw() };
L.csA = i => {
  if (C.a) return; C.a = true; const c = SC[C.k].n[C.n].c[i]; C.s += c[2];
  document.querySelectorAll('#lrb .lr-opt').forEach((b, j) => { b.disabled = true; if (j == i) b.style.borderColor = 'var(--ac2)' });
  $('#csf').innerHTML = (c[3] ? `<div class="res ${c[2] > 0 ? 'good' : c[2] < 0 ? 'wrong' : ''}" ${c[2] == 0 ? 'style="border:1px solid var(--ac2)"' : ''}>${E(c[3])}</div>` : '') + `<div class="row" style="margin-top:10px"><button class="pri" onclick="LRN.csN('${c[1]}')">التالي</button></div>`;
};
L.csN = n => { C.n = n; C.a = false; L.draw(); scrollTo(0, 0) };
})();
