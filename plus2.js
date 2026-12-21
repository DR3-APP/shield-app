/* =====================================================================
   درع — plus2.js
   1) شاشة ترحيب   2) احتفال (قصاقيص + صوت اختياري)   3) ثيمات ألوان
   4) أوسمة   5) تحدي صديق (رابط)   6) تحدي السرعة   7) حماية السلسلة
   8) مهمة الأسبوع   9) إعدادات الإتاحة (خط/تباين/حركة)   10) شريط الأوفلاين
   بيتحمّل بعد classes.js. كل حاجة هنا على الجهاز، ومفيش اتصال جديد بالسيرفر.
   ===================================================================== */
(function () {
'use strict';
if (typeof store === 'undefined' || typeof render !== 'function' || typeof home !== 'function' || !window.EXT) return;
const EX = window.EXT, LR = window.LRN;
const E = s => esc(String(s == null ? '' : s));
const toast = m => { try { X.toast(m) } catch (e) { } };
const weekId = () => Math.floor((day() + 3) / 7);

/* ---------- الإعدادات (ثيم / خط / تباين / حركة / صوت) ---------- */
const getS = () => Object.assign({ acc: 'gold', fs: 100, hc: 0, rm: 0, snd: 0 }, store.get('set', {}) || {});
function applyS() {
  const s = getS(), r = document.documentElement;
  if (s.acc && s.acc != 'gold') r.dataset.acc = s.acc; else delete r.dataset.acc;
  r.style.fontSize = s.fs && s.fs != 100 ? s.fs + '%' : '';
  s.hc ? r.dataset.hc = '1' : delete r.dataset.hc;
  s.rm ? r.dataset.rm = '1' : delete r.dataset.rm;
}
applyS();
EX.setAcc = k => { const s = getS(); s.acc = k; store.set('set', s); applyS(); render() };
EX.setFs = v => { const s = getS(); s.fs = +v; store.set('set', s); applyS(); render() };
EX.tg = k => { const s = getS(); s[k] = s[k] ? 0 : 1; store.set('set', s); applyS(); if (k == 'snd' && s.snd) beep(); render() };
const _about = about;
about = function () {
  _about();
  const s = getS(), a = document.getElementById('app'); if (!a) return;
  const pb = (on, f, t) => `<button aria-pressed="${on}" onclick="${f}" style="flex:1">${t}</button>`;
  a.insertAdjacentHTML('beforeend', `<div class="card"><h2>🎛️ المظهر والإتاحة</h2>
<p class="sub">لون التطبيق</p><div class="row">${pb(s.acc == 'gold', "EXT.setAcc('gold')", '🟡 دهبي')}${pb(s.acc == 'green', "EXT.setAcc('green')", '🟢 أخضر')}${pb(s.acc == 'blue', "EXT.setAcc('blue')", '🔵 أزرق')}</div>
<p class="sub" style="margin-top:10px">حجم الخط</p><div class="row">${pb(s.fs == 100, 'EXT.setFs(100)', 'عادي')}${pb(s.fs == 112, 'EXT.setFs(112)', 'كبير')}${pb(s.fs == 125, 'EXT.setFs(125)', 'كبير جداً')}</div>
<div class="row" style="margin-top:10px">${pb(s.hc, "EXT.tg('hc')", '◐ تباين عالي')}${pb(s.rm, "EXT.tg('rm')", '⏸ تقليل الحركة')}${pb(s.snd, "EXT.tg('snd')", '🔔 صوت الاحتفال')}</div></div>`);
};

/* ---------- احتفال ---------- */
function beep() {
  try {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const c = new A(), t = c.currentTime;
    [660, 880, 1100].forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; o.type = 'sine'; g.gain.setValueAtTime(.0001, t + i * .12); g.gain.exponentialRampToValueAtTime(.18, t + i * .12 + .02); g.gain.exponentialRampToValueAtTime(.0001, t + i * .12 + .2); o.connect(g); g.connect(c.destination); o.start(t + i * .12); o.stop(t + i * .12 + .22) });
    setTimeout(() => { try { c.close() } catch (e) { } }, 900);
  } catch (e) { }
}
EX.party = function () {
  const s = getS(); if (s.snd) beep();
  if (s.rm || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  const cv = document.createElement('canvas'); cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:95';
  cv.width = innerWidth; cv.height = innerHeight; document.body.appendChild(cv);
  const x = cv.getContext('2d'), col = ['#e5b84f', '#4cc38a', '#6bb3ff', '#ff7b72', '#ffffff'];
  const P = Array.from({ length: 110 }, () => ({ x: cv.width / 2, y: cv.height * .35, vx: (Math.random() - .5) * 14, vy: -Math.random() * 13 - 3, w: 6 + Math.random() * 6, h: 4 + Math.random() * 5, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: col[Math.floor(Math.random() * col.length)] }));
  let f = 0; (function step() {
    x.clearRect(0, 0, cv.width, cv.height);
    P.forEach(p => { p.vy += .35; p.x += p.vx; p.y += p.vy; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.globalAlpha = Math.max(0, 1 - f / 140); x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); x.restore() });
    if (++f < 140) requestAnimationFrame(step); else cv.remove();
  })();
};

/* ---------- الأوسمة ---------- */
const stt = () => store.get('st', { r: 0, w: 0, q: {} });
const lrcN = () => (store.get('lrc', []) || []).length;
const BD = [
  ['first', '🌱', 'أول خطوة', 'جاوب أول سؤال تصيد', () => stt().r + stt().w >= 1],
  ['hunter', '🎣', 'صياد التصيد', '30 إجابة صح في أسئلة التصيد', () => stt().r >= 30],
  ['streak3', '🔥', 'ثلاث أيام', 'سلسلة 3 أيام متواصلة', () => stkN() >= 3],
  ['streak7', '🔥', 'أسبوع متواصل', 'سلسلة 7 أيام', () => stkN() >= 7],
  ['pw', '🔑', 'سيد كلمات السر', 'استخدم مولّد كلمات السر 3 مرات', () => (store.get('pgn', 0) || 0) >= 3],
  ['learn', '🎓', 'طالب علم', 'أكمل 3 أقسام في تعلّم', () => lrcN() >= 3],
  ['scholar', '📚', 'خبير البحث', 'أكمل كل أقسام تعلّم', () => LR && lrcN() >= LR.S.length - 1],
  ['secure', '✅', 'حساباتي مؤمّنة', 'أكمل كل قائمة التأمين', () => store.get('ck', []).length >= CK.length],
  ['rank5', '🎖️', 'رقيب', 'وصل لرتبة رقيب', () => rankIdx(pts()) >= 4],
  ['cmd', '👑', 'قائد الدرع', 'وصل لأعلى رتبة', () => rankIdx(pts()) >= RANKS.length - 1],
  ['speed', '⚡', 'سريع البديهة', '8 من 10 في تحدي السرعة', () => (store.get('tmbest', 0) || 0) >= 8],
  ['friend', '🥊', 'متحدّي', 'ابعت تحدي لصديق', () => (store.get('chn', 0) || 0) >= 1],
  ['sharer', '📸', 'سفير الوعي', 'شارك بطاقة إنجازك', () => (store.get('shn', 0) || 0) >= 1],
  ['team', '👥', 'عضو فصل', 'انضم لفصل', () => !!store.get('cls', null)]
];
const bdEarned = () => BD.filter(b => { try { return b[4]() } catch (e) { return false } }).map(b => b[0]);
function bdCheck() {
  const have = store.get('bdg', null), now = bdEarned();
  if (have == null) { store.set('bdg', now); return }
  const nw = now.filter(i => !have.includes(i)); if (!nw.length) return;
  store.set('bdg', have.concat(nw));
  const first = BD.find(b => b[0] == nw[0]);
  toast(nw.length > 1 ? '🏅 حصلت على ' + nw.length + ' أوسمة جديدة!' : '🏅 وسام جديد: ' + first[2]); EX.party();
}
if (LR) LR.add('badges', { ord: 0, ic: '🏅', t: 'أوسمتي', d: 'اجمع الأوسمة باللي بتعمله في التطبيق', fn: b => {
  const e = bdEarned(); store.set('bdg', e);
  b.innerHTML = `<h1>🏅 أوسمتي</h1><p class="sub">${e.length} من ${BD.length} وسام.</p><div class="bd-g">${BD.map(x => `<div class="bd ${e.includes(x[0]) ? '' : 'off'}"><span class="i">${x[1]}</span><b>${E(x[2])}</b><small>${E(x[3])}</small></div>`).join('')}</div>`;
} });

/* ---------- الرئيسية: ترقية، حماية سلسلة، مهمة أسبوع، تحدي وارد ---------- */
const MIS = ['فعّل التحقق بخطوتين على واتساب', 'غيّر كلمة سر حساب مهم بكلمة قوية', 'راجع الأجهزة المتصلة بحساب جوجل', 'اعمل نسخة احتياطية لصورك وملفاتك', 'حدّث نظام موبايلك وتطبيقاتك', 'اقفل شاشة موبايلك ببصمة أو رمز قوي', 'اعمل مراجعة لصلاحيات 3 تطبيقات عندك', 'علّم أهلك أو صاحبك حاجة واحدة من درع', 'احذف تطبيقات ما بتستخدمهاش', 'راجع إعدادات الخصوصية في فيسبوك', 'فعّل تنبيهات الدخول على إيميلك', 'جرّب مولّد كلمات السر لحساب جديد'];
const canFreeze = () => store.get('frz', -1) !== weekId();
{
  const _stk = stkN;
  stkN = function () { const n = _stk(); if (n) return n; const s = store.get('stk', { last: 0, n: 0 }); return (s.last === day() - 2 && s.n > 0 && canFreeze()) ? s.n : 0 };
  const _dn = dNext;
  dNext = function () {
    try { if (di >= 2) { const s = store.get('stk', { last: 0, n: 0 }); if (s.last === day() - 2 && s.n > 0 && canFreeze()) { s.last = day() - 1; store.set('stk', s); store.set('frz', weekId()); toast('🧊 حماية السلسلة اشتغلت وحافظت على سلسلتك') } } } catch (e) { }
    _dn();
  };
  const _daily = daily;
  daily = function () { _daily(); try { const d = store.get('dly', null); if (d && d.d == day() && store.get('celd', 0) != day()) { store.set('celd', day()); EX.party() } } catch (e) { } };
}
EX.wk = function () {
  const m = store.get('wkm', null); if (m && m.w == weekId() && m.d) return;
  store.set('wkm', { w: weekId(), d: 1 }); LR.reward('wk', 5); toast('تمام! مهمة الأسبوع خلصت ✅'); EX.party(); render();
};
const _home = home;
home = function () {
  _home();
  try {
    const a = document.getElementById('app'); if (!a) return;
    const ri = rankIdx(pts()), last = store.get('lrk', null);
    if (last == null) store.set('lrk', ri); else if (ri > last) { store.set('lrk', ri); toast('🎖️ ترقّيت لرتبة «' + RANKS[ri] + '»'); EX.party() }
    bdCheck();
    const ch = a.querySelector('.hx-chips');
    if (ch) ch.insertAdjacentHTML('beforeend', `<span>🏅 ${(store.get('bdg', []) || []).length}</span>${canFreeze() ? '<span title="حماية السلسلة متاحة">🧊</span>' : ''}`);
    const m = store.get('wkm', null), done = m && m.w == weekId() && m.d, task = MIS[weekId() % MIS.length];
    const inc = store.get('chin', null);
    let h = '';
    if (inc) h += `<div class="card" style="border-color:var(--ac2)"><b>🥊 ${E(inc.n || 'صديق')} بيتحداك!</b><p class="sub" style="margin:4px 0 8px">حقّق ${E(inc.s)} من 8 في تحدي أسئلة. جاوب على نفس الأسئلة وقارن.</p><button class="pri" onclick="EXT.chAccept()">اقبل التحدي</button></div>`;
    h += `<div class="card"><h2 style="margin-bottom:4px">🎯 مهمة الأسبوع</h2><p style="margin:0 0 8px">${E(task)}</p>${done ? '<p class="sub" style="margin:0;color:var(--ok)">✅ خلصتها الأسبوع ده. مهمة جديدة الأسبوع الجاي.</p>' : '<button onclick="EXT.wk()">تمت ✅ (+5 نقاط)</button>'}</div>`;
    const t = a.querySelector('.tip'); if (t) t.insertAdjacentHTML('beforebegin', h);
    if (!store.get('onb', 0) && sess() && a.querySelector('.hx')) setTimeout(EX.ob, 350);
  } catch (e) { }
};

/* ---------- CSS ذاتي للترحيب والأوسمة (يشتغل حتى لو theme.css قديم في الكاش) ---------- */
function css() {
  if (document.getElementById('plus2css')) return;
  const st = document.createElement('style'); st.id = 'plus2css';
  st.textContent = `.ob{position:fixed;inset:0;z-index:90;display:grid;place-items:center;padding:20px;color:#fff;overflow:auto;background:radial-gradient(900px 500px at 80% 0,rgba(229,184,79,.2),transparent 70%),linear-gradient(160deg,#0a1220,#14213a 60%,#1d3562)}
.ob-c{width:100%;max-width:420px;text-align:center}.ob-s{display:flex;flex-direction:column;gap:10px;align-items:stretch}.ob-s[hidden]{display:none}
.ob-i{font-size:4.5rem;line-height:1}.ob h1{color:#e5b84f;margin:.2rem 0}.ob p{color:#c9d0e0;margin:0 0 10px;line-height:1.8}
.ob button{font:inherit;cursor:pointer;padding:14px;font-size:1rem;font-weight:700;border-radius:14px;background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.2)}
.ob button.pri{background:linear-gradient(135deg,#e5b84f,#b8862b);color:#0a1220;border:0}.ob .ob-skip{background:none;border:0;color:#c9d0e0;font-weight:400}
.ob-d{display:flex;gap:8px;justify-content:center;margin-top:18px}.ob-d i{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.3)}.ob-d i.on{background:#e5b84f;width:22px;border-radius:6px}
.bd-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;margin-top:10px}
.bd{display:flex;flex-direction:column;align-items:center;text-align:center;gap:2px;padding:14px 8px;border-radius:16px;background:var(--sf);border:1px solid var(--ac2)}
.bd .i{font-size:2.2rem;line-height:1.2}.bd small{color:var(--mu);font-size:.72rem;line-height:1.4}.bd.off{filter:grayscale(1);opacity:.5;border-color:var(--bd)}
#offb{position:fixed;top:0;left:0;right:0;z-index:99;background:#b3362e;color:#fff;text-align:center;font-size:.85rem;padding:6px 12px}`;
  document.head.appendChild(st);
}
css();

/* ---------- شاشة الترحيب ---------- */
EX.obGo = n => { document.querySelectorAll('.ob-s').forEach((x, i) => x.hidden = i != n); document.querySelectorAll('.ob-d i').forEach((x, i) => x.classList.toggle('on', i == n)) };
EX.obEnd = g => {
  store.set('onb', 1); if (g) store.set('goal', g);
  const o = document.getElementById('ob'); if (o) o.remove();
  if (g == 'student') go('quiz'); else if (g == 'work') { go('learn'); LR.open('org') } else if (g == 'safe') go('ck');
};
EX.ob = function () {
  if (document.getElementById('ob') || store.get('onb', 0) || !sess() || tab != 'home') return;
  css();
  const o = document.createElement('div'); o.id = 'ob'; o.className = 'ob'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'أهلاً بيك في درع');
  o.innerHTML = `<div class="ob-c">
<div class="ob-s"><div class="ob-i">🛡️</div><h1>أهلاً بيك في درع</h1><p>تطبيق بيعلّمك تحمي نفسك من النصب والاختراق، بشكل بسيط وبالتجربة.</p><button class="pri" onclick="EXT.obGo(1)">التالي</button></div>
<div class="ob-s" hidden><div class="ob-i">🎮</div><h1>تعلّم وانت بتلعب</h1><p>اختبارات تصيد، محاكي رسائل، تحدي يومي، ونقاط ورتب وأوسمة. كل ده على جهازك.</p><button class="pri" onclick="EXT.obGo(2)">التالي</button></div>
<div class="ob-s" hidden><div class="ob-i">🎯</div><h1>تحب تبدأ بإيه؟</h1><button class="pri" onclick="EXT.obEnd('student')">🎣 اختبار التصيد</button><button onclick="EXT.obEnd('work')">🏢 حماية مكان شغلي</button><button onclick="EXT.obEnd('safe')">✅ تأمين حساباتي</button><button class="ob-skip" onclick="EXT.obEnd('')">تخطي</button></div>
<div class="ob-d"><i class="on"></i><i></i><i></i></div></div>`;
  document.body.appendChild(o);
};

/* ---------- 5) تحدي صديق ---------- */
const mul = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
const pick = (seed, n) => { const r = mul(seed), idx = Array.from({ length: ALL.length }, (_, i) => i); for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]] } return idx.slice(0, n).map(i => ALL[i]) };
let CH = null;
try {
  const u = new URLSearchParams(location.search), c = u.get('ch');
  if (c && /^\d{1,7}$/.test(c)) {
    store.set('chin', { seed: +c, s: Math.max(0, Math.min(8, +u.get('s') || 0)), n: String(u.get('n') || '').slice(0, 20), l: +u.get('l') || 0 });
    history.replaceState(null, '', location.pathname + location.hash);
  }
} catch (e) { }
function chMk(seed, from) { return { seed, q: pick(seed, 8), i: 0, s: 0, a: null, from } }
EX.chAccept = () => { const inc = store.get('chin', null); if (!inc) return; CH = chMk(inc.seed, inc); store.set('chin', null); go('learn'); LR.open('challenge') };
EX.chNew = () => { CH = chMk(1 + Math.floor(Math.random() * 999999), null); LR.draw() };
EX.chAns = v => { const q = CH.q[CH.i], ok = v === q.s; try { rec(q, ok) } catch (e) { } if (ok) CH.s++; CH.a = ok; LR.draw() };
EX.chNext = () => { CH.i++; CH.a = null; LR.draw() };
EX.chEnd = () => { CH = null; LR.draw() };
EX.chShare = async () => {
  const me = store.get('me', null) || {}, base = location.origin + location.pathname;
  const url = base + '?ch=' + CH.seed + '&s=' + CH.s + '&l=' + ALL.length + '&n=' + encodeURIComponent(me.name || 'صديقك');
  const txt = 'أنا حقّقت ' + CH.s + ' من 8 في تحدي درع للأمن الرقمي. تقدر تعدّيني؟ 🥊\n' + url;
  store.set('chn', (store.get('chn', 0) || 0) + 1);
  if (navigator.share) { try { await navigator.share({ title: 'تحدي درع', text: txt }); return } catch (e) { if (e && e.name == 'AbortError') return } }
  try { await navigator.clipboard.writeText(txt); toast('اتنسخ لينك التحدي ✅') } catch (e) { toast('انسخ اللينك: ' + url) }
};
function chal(b) {
  if (!CH) {
    b.innerHTML = `<h1>🥊 تحدي صديق</h1><p class="sub">8 أسئلة تصيد. بعد ما تخلّص تبعت لصاحبك لينك بنفس الأسئلة ونتيجتك، وهو يحاول يعدّيك.</p><div class="card"><button class="pri" style="width:100%" onclick="EXT.chNew()">ابدأ تحدي جديد</button></div>`; return;
  }
  if (CH.i >= CH.q.length) {
    LR.done('challenge');
    const f = CH.from; let cmp = '';
    if (f) cmp = `<div class="res ${CH.s > f.s ? 'good' : CH.s < f.s ? 'wrong' : ''}" ${CH.s == f.s ? 'style="border:1px solid var(--ac2)"' : ''}><b>${CH.s > f.s ? '🏆 عدّيت ' : CH.s < f.s ? 'لسه ' : '🤝 تعادل مع '}${E(f.n || 'صديقك')}</b> (${E(f.s)}/8 مقابل ${CH.s}/8)</div>` + (f.l && f.l !== ALL.length ? '<p class="sub">ملحوظة: نسخة التطبيق عند صديقك مختلفة، فممكن الأسئلة ما تتطابقش.</p>' : '');
    b.innerHTML = `<h1>${CH.s >= 6 ? '🛡️' : '⚠️'} نتيجتك</h1><div class="card"><p class="big">${CH.s}/8</p>${cmp}<div class="row" style="margin-top:10px"><button class="pri" onclick="EXT.chShare()">📤 ${f ? 'تحدّى حد تاني' : 'ابعت التحدي'}</button><button onclick="EXT.chEnd()">رجوع</button></div></div>`; return;
  }
  const q = CH.q[CH.i];
  b.innerHTML = `<p class="sub">تحدي · سؤال ${CH.i + 1} من 8</p><div class="card"><h2>الرسالة دي نصب ولا آمنة؟</h2><div class="msg">${E(q.m)}</div>${CH.a == null ? '<div class="row"><button onclick="EXT.chAns(true)">🎣 نصب</button><button onclick="EXT.chAns(false)">✅ آمنة</button></div>' : `<div class="res ${CH.a ? 'good' : 'wrong'}"><b>${CH.a ? 'إجابة صحيحة.' : 'إجابة غير صحيحة.'}</b> ${E(q.e)}</div><button class="pri" style="width:100%;margin-top:8px" onclick="EXT.chNext()">${CH.i == 7 ? 'النتيجة' : 'التالي'}</button>`}</div>`;
}
if (LR) LR.add('challenge', { ord: 4.5, ic: '🥊', t: 'تحدي صديق', d: 'نفس الأسئلة لصاحبك عن طريق لينك، وقارنوا النتيجة', fn: chal });

/* ---------- 6) تحدي السرعة ---------- */
let TM = null; const TSEC = 10;
function tmTick() {
  const bar = document.getElementById('tmb'); if (!TM || !bar || TM.a != null) return;
  const left = TSEC - (Date.now() - TM.t0) / 1000;
  if (left <= 0) { EX.tmAns(null); return }
  bar.style.width = (left / TSEC * 100) + '%'; bar.style.background = left < 3 ? 'var(--bad)' : 'var(--ac2)';
  const n = document.getElementById('tmn'); if (n) n.textContent = Math.ceil(left);
  LR.later(tmTick, 100);
}
function timed(b) {
  if (!TM) { b.innerHTML = `<h1>⚡ تحدي السرعة</h1><p class="sub">10 أسئلة، ${TSEC} ثواني لكل سؤال. لو الوقت خلّص السؤال بيتحسب غلط. أفضل نتيجة ليك: <b>${store.get('tmbest', 0) || 0}/10</b>.</p><div class="card"><button class="pri" style="width:100%" onclick="EXT.tmStart()">ابدأ</button></div>`; return }
  if (TM.i >= TM.q.length) {
    LR.done('timed'); const best = Math.max(store.get('tmbest', 0) || 0, TM.s); store.set('tmbest', best); const got = TM.s >= 8 && LR.reward('tm', 10);
    b.innerHTML = `<h1>⚡ النتيجة</h1><div class="card"><p class="big">${TM.s}/10</p><p>${TM.s >= 8 ? 'سريع ودقيق! ' + (got ? '+10 نقاط.' : '') : 'كمّل تدريب، السرعة بتيجي مع التكرار.'} أفضل نتيجة: ${best}/10</p><div class="row"><button class="pri" onclick="EXT.tmStart()">إعادة</button><button onclick="EXT.tmEnd()">رجوع</button></div></div>`; bdCheck(); return;
  }
  const q = TM.q[TM.i];
  b.innerHTML = `<p class="sub">سؤال ${TM.i + 1} من 10 · الوقت: <b id="tmn">${TSEC}</b></p><div class="bar"><i id="tmb" style="width:100%;background:var(--ac2)"></i></div><div class="card"><h2>نصب ولا آمنة؟</h2><div class="msg">${E(q.m)}</div>${TM.a == null ? '<div class="row"><button onclick="EXT.tmAns(true)">🎣 نصب</button><button onclick="EXT.tmAns(false)">✅ آمنة</button></div>' : `<div class="res ${TM.a ? 'good' : 'wrong'}"><b>${TM.a ? 'صح.' : TM.to ? 'الوقت خلّص.' : 'غلط.'}</b> ${E(q.e)}</div><button class="pri" style="width:100%;margin-top:8px" onclick="EXT.tmNext()">${TM.i == 9 ? 'النتيجة' : 'التالي'}</button>`}</div>`;
  if (TM.a == null) { TM.t0 = Date.now(); LR.later(tmTick, 100) }
}
EX.tmStart = () => { TM = { q: LR.shuf(ALL).slice(0, 10), i: 0, s: 0, a: null, to: false }; LR.clr(); LR.draw() };
EX.tmAns = v => { if (!TM || TM.a != null) return; const q = TM.q[TM.i]; TM.to = v === null; const ok = v === q.s; try { rec(q, ok) } catch (e) { } if (ok) TM.s++; TM.a = ok; LR.draw() };
EX.tmNext = () => { TM.i++; TM.a = null; TM.to = false; LR.clr(); LR.draw() };
EX.tmEnd = () => { TM = null; LR.clr(); LR.draw() };
if (LR) LR.add('timed', { ord: 2.5, ic: '⚡', t: 'تحدي السرعة', d: '10 أسئلة تصيد، 10 ثواني لكل سؤال', fn: timed });

/* ---------- عدّادات للأوسمة ---------- */
{
  const _cp = EX.copy; EX.copy = function () { _cp.apply(this, arguments); if (EX.pw) store.set('pgn', (store.get('pgn', 0) || 0) + 1) };
  const _cd = EX.card; EX.card = async function () { await _cd.apply(this, arguments); store.set('shn', (store.get('shn', 0) || 0) + 1); bdCheck() };
}

/* ---------- شريط الأوفلاين ---------- */
function offBar() {
  let b = document.getElementById('offb');
  if (navigator.onLine === false) {
    if (!b) { b = document.createElement('div'); b.id = 'offb'; b.setAttribute('role', 'status'); b.textContent = '📡 مفيش اتصال بالنت. التدريبات شغالة، لكن اللوحات والحسابات محتاجة اتصال.'; document.body.appendChild(b) }
  } else if (b) b.remove();
}
addEventListener('online', offBar); addEventListener('offline', offBar); offBar();
})();
