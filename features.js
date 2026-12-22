/* =====================================================================
   درع — features.js  (v4)
   بيتحمّل بعد app.html وبيضيف/يعدّل فوقه. كل الجديد جوه الكائن X.
   أقسام الملف:
   1) إعدادات وأدوات مساعدة   2) الستايل   3) الهيدر والقائمة والنوافذ
   4) الإشعارات والرسائل      5) التنبيهات الذكية   6) البروفايل
   7) لوحة المتصدرين والإحصائيات   8) تقرير الصورة
   9) قفل التطبيق (بصمة / PIN / نمط)   10) النشاط والتصفير   11) الربط
   ===================================================================== */
(function () {
'use strict';
const X = window.X = { N: [], A: [], nTab: 'msg', bf: 'all', online: true, nm: {}, hrtSet: new Set() };

/* ---------- 1) إعدادات وأدوات ---------- */
const LIMIT_H = 48;                       // مدة الغياب قبل تصفير النقاط (ساعات). لازم تطابق setup4.sql
const WARN_H = 24;                        // التحذير بيظهر لما يفضل أقل من كده
const LEVELS = [[0, 'مبتدئ'], [50, 'متدرب'], [150, 'محترف'], [400, 'خبير'], [1000, 'قائد']];
const RX_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const RX_AV = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const rpc = (fn, b) => api('/rest/v1/rpc/' + fn, { m: 'POST', b: b || {} });
const meId = () => (sess() || {}).uid;
const myName = () => (store.get('me', null) || {}).name || '';
const lvl = x => { let n = LEVELS[0][1]; for (const [m, l] of LEVELS) if (x >= m) n = l; return n };
const PAL = ['#b8862b', '#1f7a4d', '#3b82f6', '#8b5cf6', '#e5484d', '#14b8a6', '#f97316'];
function av(a, n, sz) {
  const s = sz || 36, ok = a && RX_AV.test(a), ch = [...(n || '?')][0] || '?';
  const c = PAL[[...(n || '?')].reduce((x, k) => x + k.charCodeAt(0), 0) % PAL.length];
  return `<span class="xav" style="width:${s}px;height:${s}px;font-size:${Math.round(s * .45)}px;background:${c}">${ok ? `<img alt="" src="${a}">` : esc(ch)}</span>`;
}
const empty = (i, t, s) => `<div style="text-align:center;padding:26px 8px;color:var(--mu)"><div style="font-size:2.6rem">${i}</div><b style="color:var(--tx)">${t}</b><p class="sub">${s || ''}</p></div>`;
function ago(t) {
  const s = (Date.now() - new Date(t)) / 1000;
  if (s < 60) return 'دلوقتي'; if (s < 3600) return 'من ' + Math.floor(s / 60) + ' دقيقة';
  if (s < 86400) return 'من ' + Math.floor(s / 3600) + ' ساعة'; return 'من ' + Math.floor(s / 86400) + ' يوم';
}
function fmtLeft(ms) { const h = Math.floor(ms / 36e5); return h >= 1 ? h + ' ساعة' : Math.max(1, Math.floor(ms / 6e4)) + ' دقيقة' }
const catOf = m => /مكالمة|اتصال/.test(m) ? 'مكالمات' : /واتساب/.test(m) ? 'واتساب' : /إيميل|بريد/.test(m) ? 'إيميل'
  : /إعلان|فيسبوك|انستجرام|إنستجرام|تيك|ماسنجر/.test(m) ? 'سوشيال' : /إشعار/.test(m) ? 'إشعارات' : 'رسائل SMS';

/* ---------- 2) الستايل ---------- */
const css = `
#th{display:none!important}
#xh{position:fixed;top:0;left:0;right:0;z-index:7;display:flex;align-items:center;gap:4px;padding:calc(env(safe-area-inset-top,0px) + 6px) 10px 6px;background:var(--bg);border-bottom:1px solid var(--bd)}
#xh[hidden]{display:none}
body.xon main{padding-top:70px}
.xb{width:40px;height:40px;border-radius:50%;padding:0;display:grid;place-items:center;border:0;background:none;color:var(--ac2);flex:none}
.xbd{position:absolute;top:0;left:0;min-width:18px;height:18px;border-radius:9px;background:var(--bad);color:#fff;font-size:.7rem;font-style:normal;display:grid;place-items:center;padding:0 4px}
.xsw{width:66px;height:34px;border-radius:17px;padding:0 4px;display:flex;align-items:center;justify-content:space-between;font-size:.95rem}
.xsw span{width:26px;height:26px;display:grid;place-items:center;border-radius:50%;opacity:.4}
.xsw.d span:first-child,.xsw:not(.d) span:last-child{background:var(--ac2);opacity:1}
.xmenu{position:fixed;top:calc(env(safe-area-inset-top,0px) + 54px);left:10px;z-index:30;background:var(--sf);border:1px solid var(--bd);border-radius:12px;min-width:230px;box-shadow:0 8px 24px #0006;overflow:hidden}
.xmenu button{display:flex;gap:10px;width:100%;border:0;border-radius:0;text-align:right;padding:13px 14px;background:none}
.xov{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:40;display:flex;align-items:center;justify-content:center;padding:14px}
.xbox{background:var(--sf);border:2px solid var(--ac2);border-radius:20px;padding:18px;width:100%;max-width:520px;max-height:92vh;overflow:auto}
.xfull .xbox{height:88vh;display:flex;flex-direction:column}
.xav{display:inline-grid;place-items:center;border-radius:50%;overflow:hidden;flex:none;font-weight:800;color:#fff}
.xav img{width:100%;height:100%;object-fit:cover}
.xrow{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--bd)}
.xrow[onclick]{cursor:pointer}
.xch{border-radius:20px;padding:6px 12px;font-size:.85rem}
.xch[aria-pressed="true"]{background:var(--ac);color:var(--bg);border-color:var(--ac)}
.xtoast{position:fixed;bottom:96px;left:50%;transform:translateX(-50%);background:var(--ac);color:var(--bg);padding:10px 16px;border-radius:20px;z-index:60;font-size:.9rem;max-width:90vw;text-align:center}
.xlock{position:fixed;inset:0;z-index:99;background:var(--bg);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center}
.xdots{display:flex;gap:14px;justify-content:center;margin:10px 0 16px}
.xdots i{width:16px;height:16px;border-radius:50%;border:2px solid var(--ac2)}
.xdots i.on{background:var(--ac2)}
.xkp{display:grid;grid-template-columns:repeat(3,72px);gap:10px;justify-content:center;direction:ltr}
.xkp button{height:60px;font-size:1.4rem;border-radius:50%;padding:0}
.xkp span{display:block}
.xnew{display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--bad);margin-left:6px}
nav button{--tc:var(--ac2);border-radius:14px}
nav button[aria-selected="true"]{color:var(--tc);background:color-mix(in srgb,var(--tc) 16%,transparent)}
nav button[data-t=home]{--tc:#c8932f}nav button[data-t=quiz]{--tc:#e5484d}nav button[data-t=pw]{--tc:#14b8a6}
nav button[data-t=ck]{--tc:#22a06b}nav button[data-t=sos]{--tc:#f97316}nav button[data-t=board]{--tc:#8b5cf6}
nav button[data-t=me]{--tc:#3b82f6}nav button[data-t=admin]{--tc:#94a3b8}
`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

/* ---------- 3) الهيدر والقائمة والنوافذ والتوست ---------- */
const SVG = {
  bell: '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>',
  cloud: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>',
  cloudoff: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 10h-1.26A8 8 0 0 0 9 4M5 7.3A8 8 0 0 0 9 20h9a5 5 0 0 0 1.6-.3"/><path d="M2 2l20 20"/></svg>',
  dots: '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>'
};
X.toast = function (m) {
  const o = $('.xtoast'); if (o) o.remove();
  const t = document.createElement('div'); t.className = 'xtoast'; t.textContent = m; document.body.appendChild(t);
  setTimeout(() => t.remove(), 3200);
};
X.modal = function (html, full) {
  X.close();
  const o = document.createElement('div'); o.id = 'xov'; o.className = 'xov' + (full ? ' xfull' : '');
  o.innerHTML = `<div class="xbox" role="dialog" aria-modal="true">${html}</div>`;
  o.addEventListener('click', e => { if (e.target === o) X.close() });
  document.body.appendChild(o);
};
X.close = () => { const o = $('#xov'); if (o) o.remove() };
X.nUnread = () => X.N.filter(n => !n.read).length + ((X.A[0] && X.A[0].id > store.get('annSeen', 0)) ? 1 : 0);
X.hdr = function () {
  let d = $('#xh');
  if (!d) { d = document.createElement('header'); d.id = 'xh'; document.body.prepend(d) }
  const on = !!sess() && tab != 'policy';
  d.hidden = !on; document.body.classList.toggle('xon', on);
  if (!on) return;
  const n = X.nUnread();
  d.innerHTML = `<button class="xb" style="padding:0" onclick="X.me()" aria-label="ملفي الشخصي">${av(store.get('av', ''), myName(), 38)}</button>
<b style="color:var(--ac2);margin:0 4px">درع</b>
<span class="xb" role="img" aria-label="${X.online ? 'متصل بالسحابة' : 'غير متصل'}" style="color:${X.online ? 'var(--ok)' : 'var(--mu)'}">${X.online ? SVG.cloud : SVG.cloudoff}</span>
<span style="flex:1"></span>
<button class="xb" style="position:relative" onclick="X.notif()" aria-label="الإشعارات">${SVG.bell}${n ? `<i class="xbd">${n > 9 ? '9+' : n}</i>` : ''}</button>
<button class="xsw ${dark() ? 'd' : ''}" id="xsw" onclick="togTh()" aria-label="تبديل الوضع الليلي والنهاري"><span>🌙</span><span>☀️</span></button>
<button class="xb" onclick="X.menu(event)" aria-label="القائمة">${SVG.dots}</button>`;
};
X.cloud = function (ok) { if (X.online !== ok) { X.online = ok; X.hdr() } };
X.me = function () { if (tab != 'prof' && tab != 'user') X.prev = tab; go('prof') };
X.menu = function (e) {
  e.stopPropagation();
  if ($('#xmenu')) { X.closeMenu(); return }
  const m = document.createElement('div'); m.id = 'xmenu'; m.className = 'xmenu';
  const it = [['🔄', 'تحديث البيانات الآن', 'X.refreshData()'], ['⬇️', 'تحديث التطبيق لآخر نسخة', 'X.updateApp()'],
    ['📲', 'تثبيت التطبيق', 'X.install()'], ['📷', 'QR كود الموقع', 'X.qr()'], ['❓', 'المساعدة وقواعد النقاط', 'X.help()'], ['🚪', 'تسجيل الخروج', 'logout()']];
  m.innerHTML = it.map(([i, t, f]) => `<button onclick="X.closeMenu();${f}"><span>${i}</span><span>${t}</span></button>`).join('');
  document.body.appendChild(m);
  setTimeout(() => document.addEventListener('click', X.closeMenu, { once: true }), 0);
};
X.closeMenu = () => { const m = $('#xmenu'); if (m) m.remove() };
X.refreshData = async function () {
  X.toast('جاري تحديث البيانات…');
  await X.activity(); await loadMe(); await X.poll(); render(); X.toast('تم التحديث ✅');
};
X.updateApp = async function () {
  X.toast('جاري تحديث التطبيق…');
  try {
    if (navigator.serviceWorker) { const rs = await navigator.serviceWorker.getRegistrations(); await Promise.all(rs.map(r => r.unregister())) }
    if (window.caches) { const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))) }
  } catch (e) { }
  setTimeout(() => location.reload(), 500);
};
X.install = function () {
  if (typeof dip !== 'undefined' && dip) dip.prompt();
  else X.toast('من قائمة المتصفح اختار «إضافة إلى الشاشة الرئيسية».');
};
X.help = function () {
  X.modal(`<h2>❓ المساعدة وقواعد النقاط</h2>
<p><b>إزاي أكسب نقاط؟</b> +5 لكل إجابة صح في اختبار التصيد (15 سؤال) و+25 بونص لو جبت الدرجة الكاملة. +10 لكل إجابة صح في تحدي اليوم (${DN} أسئلة) و+20 زيادة لو جاوبتهم كلهم صح. وكمان سؤال بونص يومي بـ +25 نقطة.</p>
<p><b>⚠️ قاعدة الغياب:</b> لو ما لعبتش تحدي اليوم أو اختبار التصيد لمدة <b>${LIMIT_H / 24} أيام</b>، نقاطك بتتصفّر. هنحذّرك قبلها بـ ${WARN_H} ساعة.</p>
<p><b>ملفك الشخصي:</b> اضغط على صورتك فوق عشان تغيّر اسمك وصورتك. أي حد يضغط على اسمك في لوحة المتصدرين هيشوف نقاطك ومستواك.</p>
<p><b>القفل:</b> من ملفك الشخصي تقدر تقفل التطبيق ببصمة أو رمز PIN أو نمط.</p>
<p><b>التحديث:</b> لو حاسس إن التطبيق قديم اختار «تحديث التطبيق» من القائمة ⋮.</p>
<button class="pri" style="width:100%" onclick="X.close()">تمام</button>`);
};

/* ---------- 4) الإشعارات والرسائل ---------- */
X.poll = async function () {
  if (!sess()) return;
  const [a, b] = await Promise.all([
    api('/rest/v1/notifications?select=id,kind,text,read,created_at&order=id.desc&limit=60'),
    api('/rest/v1/announcements?select=id,text&order=id.desc&limit=20')]);
  X.pe = a.ok ? 0 : a.s;                         // كود خطأ تحميل الرسائل (0 = تمام)
  if (a.ok && Array.isArray(a.j)) {
    const seen = X.N.reduce((m, n) => Math.max(m, n.id || 0), 0), first = !X.polled;
    X.N = a.j; X.polled = true;
    const fresh = a.j.filter(n => n.id > seen && !n.read);
    if (!first && fresh.length) X.toast(fresh.some(n => n.kind == 'msg') ? '📩 وصلتك رسالة جديدة' : '🔔 تنبيه جديد');
  }
  if (b.ok && Array.isArray(b.j)) X.A = b.j;
  X.hdr(); if ($('#xnb')) X.notifDraw();
};
X.notif = async function () {
  X.modal(`<div style="display:flex;align-items:center;gap:8px"><span style="font-size:1.6rem">🔔</span><h2 style="flex:1;margin:0;color:var(--ac2)">مركز الإشعارات والتنبيهات</h2><button onclick="X.close()" aria-label="إغلاق" style="padding:6px 10px">✕</button></div>
<div class="row" id="xnt" style="margin:12px 0"></div><div id="xnb" style="flex:1;overflow:auto">جاري التحميل…</div>
<button class="pri" style="width:100%;margin-top:10px" onclick="X.close()">المتابعة والعودة للشاشة الرئيسية</button>`, true);
  await X.poll(); X.notifDraw();
};
X.setN = t => { X.nTab = t; X.notifDraw() };
X.notifDraw = function () {
  const b = $('#xnb'); if (!b) return;
  const t = X.nTab, isMsg = n => n.kind == 'msg', live = X.alerts();
  const cnt = {
    msg: X.N.filter(n => isMsg(n) && !n.read).length,
    alr: X.N.filter(n => !isMsg(n) && !n.read).length + live.length,
    ann: (X.A[0] && X.A[0].id > store.get('annSeen', 0)) ? 1 : 0
  };
  $('#xnt').innerHTML = [['msg', 'الرسائل'], ['alr', 'التنبيهات'], ['ann', 'الإعلانات']].map(([k, l]) =>
    `<button class="xch" aria-pressed="${t == k}" onclick="X.setN('${k}')">${l}${cnt[k] ? ` (${cnt[k]})` : ''}</button>`).join('');
  let h = '';
  if (t == 'msg') {
    const L = X.N.filter(isMsg);
    h = L.length ? L.map(n => `<div class="msg">${(!n.read || n._new) ? '<i class="xnew"></i>' : ''}✉️ ${esc(n.text)}<br><small style="color:var(--mu)">${ago(n.created_at)}</small></div>`).join('')
      : (X.pe ? empty('⚠️', 'تعذّر تحميل الرسائل', 'كود الخطأ ' + X.pe + '. ده معناه إن فيه مشكلة في إعدادات Supabase (جدول notifications أو صلاحيات القراءة).') : empty('📭', 'مفيش رسائل', 'الرسائل اللي تيجيلك من إدارة التطبيق هتظهر هنا.'));
  } else if (t == 'alr') {
    const L = X.N.filter(n => !isMsg(n));
    h = live.map(a => `<div class="msg" style="border-color:${a.lv == 'bad' ? 'var(--bad)' : 'var(--bd)'}">${esc(a.t)}${a.go ? ` <button style="padding:4px 10px" onclick="X.close();go('${a.go}')">يلا</button>` : ''}</div>`).join('')
      + L.map(n => `<div class="msg">${(!n.read || n._new) ? '<i class="xnew"></i>' : ''}${n.kind == 'reset' ? '⚠️' : 'ℹ️'} ${esc(n.text)}<br><small style="color:var(--mu)">${ago(n.created_at)}</small></div>`).join('');
    if (!h) h = empty('✅', 'مفيش تنبيهات', 'كل حاجة تمام.');
  } else {
    h = X.A.length ? X.A.map(a => `<div class="msg">📢 ${esc(a.text)}</div>`).join('') : empty('📢', 'مفيش إعلانات حالياً', '');
    if (X.A[0]) store.set('annSeen', X.A[0].id);
  }
  b.innerHTML = h;
  // علّم الجديد كمقروء (من غير ما نخفي النقطة الحمرا في الجلسة دي)
  if (t != 'ann') {
    const ids = X.N.filter(n => !n.read && (t == 'msg') == isMsg(n)).map(n => n.id);
    if (ids.length) {
      X.N.forEach(n => { if (ids.includes(n.id)) { n._new = true; n.read = true } });
      api('/rest/v1/notifications?id=in.(' + ids.join(',') + ')', { m: 'PATCH', h: { Prefer: 'return=minimal' }, b: { read: true } });
    }
  }
  X.hdr();
};

/* ---------- 5) التنبيهات الذكية ---------- */
X.alerts = function () {
  const A = [], xp = store.get('xp', 0), la = store.get('la', 0), d = day(), done = (store.get('dly', {}) || {}).d == d;
  if (xp > 0 && la) {
    const left = LIMIT_H * 36e5 - (Date.now() - la);
    if (left <= 0) A.push({ lv: 'bad', t: `⚠️ نقاطك (${xp}) على وشك التصفير. جاوب على أي سؤال دلوقتي عشان تحافظ عليها.`, go: 'daily' });
    else if (left <= WARN_H * 36e5) A.push({ lv: 'bad', t: `⚠️ باقي ${fmtLeft(left)} ونقاطك (${xp}) هتتصفّر لو ما لعبتش تحدي اليوم أو اختبار التصيد.`, go: 'daily' });
  }
  const s = store.get('stk', { last: 0, n: 0 });
  if (!done && s.n > 0 && s.last == d - 1) A.push({ lv: 'bad', t: `🔥 سلسلتك (${s.n} يوم) هتنكسر لو ما خلّصتش تحدي النهارده.`, go: 'daily' });
  else if (!done) A.push({ lv: '', t: '🔥 تحدي اليوم لسه ما اتعملش.', go: 'daily' });
  const p = pts(), ri = rankIdx(p);
  if (ri < RT.length - 1) {
    const need = RT[ri + 1] - p, best = store.get('best', 0);
    A.push({ lv: '', t: `⭐ باقي ${need} نقطة وتبقى «${RANKS[ri + 1]}». ${best < Q.length ? 'حسّن نتيجتك في اختبار التصيد' : 'كمّل قائمة التأمين'}.`, go: best < Q.length ? 'quiz' : 'ck' });
  }
  return A;
};
X.homeCard = function () {
  const A = X.alerts(); if (!A.length || !$('#app')) return;
  const bad = A.some(a => a.lv == 'bad');
  $('#app').insertAdjacentHTML('afterbegin', `<div class="card" style="border-color:${bad ? 'var(--bad)' : 'var(--ac2)'}"><h2>⚡ تنبيهاتك</h2>${A.map(a => `<p style="margin:6px 0">${esc(a.t)}${a.go ? ` <button onclick="go('${a.go}')" style="padding:4px 10px">يلا</button>` : ''}</p>`).join('')}${X.rt && X.rt.count ? `<p class="sub" style="margin:8px 0 0" onclick="go('me')">⭐ تقييم المستخدمين: <b>${X.rt.avg}</b> من ${X.rt.count} تقييم · اضغط لقراءة الآراء</p>` : ''}</div>`);
};

/* ---------- 6) البروفايل ---------- */
X.open = function (id) {
  if (!RX_ID.test(id)) return;
  X.close(); if (tab != 'prof' && tab != 'user') X.prev = tab;
  if (id == meId()) { go('prof'); return }
  X.vu = id; go('user');
};
const backBtn = () => `<button onclick="go(X.prev&&X.prev!='prof'&&X.prev!='user'?X.prev:'home')">← رجوع</button>`;
/* آخر ظهور بالساعة (بتوقيت جهاز اللي بيتفرج) */
X.lastSeen = function (t) {
  const d = new Date(t), now = new Date(), diff = now - d;
  if (isNaN(d)) return '';
  if (diff < 6 * 6e4) return '🟢 متصل الآن';
  const tm = d.toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' });
  const sd = (a, b) => a.getFullYear() == b.getFullYear() && a.getMonth() == b.getMonth() && a.getDate() == b.getDate();
  const y = new Date(now); y.setDate(y.getDate() - 1);
  if (sd(d, now)) return 'آخر ظهور: النهارده الساعة ' + tm;
  if (sd(d, y)) return 'آخر ظهور: أمس الساعة ' + tm;
  return 'آخر ظهور: ' + d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' }) + ' الساعة ' + tm;
};

X.pv = async function (uid, self) {
  const A = $('#app'), my = tab;
  A.innerHTML = backBtn() + `<div class="card" style="text-align:center;margin-top:12px">جاري التحميل…</div>`;
  const r = await rpc('get_profile', { p_uid: uid });
  if (tab != my) return;
  let p = r.ok && r.j;
  if (!p && self) p = { id: uid, name: myName(), xp: store.get('xp', 0), avatar: store.get('av', ''), pos: 0, created_at: null, last_active: null, offline: true };
  if (!p) { A.innerHTML = backBtn() + `<div class="card" style="margin-top:12px">${r.s == 404 ? 'محتاج تشغّل setup4.sql في Supabase الأول.' : 'الملف ده مش متاح.'}</div>`; return }
  X.pa = undefined;
  const joined = p.created_at ? new Date(p.created_at).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long' }) : '—';
  const act = p.last_active ? X.lastSeen(p.last_active) : '';
  A.innerHTML = backBtn() + `<div class="card" style="text-align:center;margin-top:12px">
<div id="xavw">${av(p.avatar, p.name, 104)}</div>
<h1 id="xpn" style="margin:.5rem 0 0">${esc(p.name || 'مجهول')}</h1>
<p class="sub">المستوى: <b style="color:var(--ac2)">${lvl(p.xp)}</b></p>
<div class="row" style="justify-content:center;text-align:center">
<div class="card" style="margin:0"><div class="big">${p.xp}</div><small>نقطة</small></div>
${p.xp > 0 && p.pos ? `<div class="card" style="margin:0"><div class="big">#${p.pos}</div><small>في اللوحة</small></div>` : ''}</div>
<p class="sub" style="margin-top:12px">${act ? act + ' · ' : ''}مشترك منذ ${joined}</p></div>`
    + (self ? `<div class="card"><h2>✏️ تعديل ملفي</h2>
<label for="xnm">الاسم</label><input id="xnm" type="text" maxlength="40" value="${esc(p.name || '')}" style="direction:rtl;text-align:right;margin:4px 0 10px">
<div class="row"><button onclick="$('#xfi').click()">📷 اختيار صورة</button><button onclick="X.avClear()">🗑️ إزالة الصورة</button></div>
<input id="xfi" type="file" accept="image/*" hidden onchange="X.avPick(this)">
<button class="pri" style="width:100%;margin-top:10px" onclick="X.saveProf()">حفظ</button><p id="xpm" class="sub">${p.offline ? 'تعديل الملف محتاج اتصال وتشغيل setup4.sql.' : ''}</p></div>
<div class="card"><h2>🔒 قفل التطبيق</h2><div id="xlk">…</div></div>
<div class="card"><h2>📋 تقرير الجاهزية</h2><p class="sub">صورة جاهزة للمشاركة فيها رتبتك ونقاطك.</p><button style="width:100%" onclick="X.report()">إنشاء التقرير</button></div>` : (isAdm() ? `<div class="card"><button class="pri" style="width:100%" onclick="X.msgTo('${uid}')">✉️ إرسال رسالة لـ ${esc(p.name || 'المستخدم')}</button></div>` : ''));
  X.nm[uid] = p.name;
  if (self) X.lockCard();
};
X.avPick = async function (inp) {
  const f = inp.files && inp.files[0]; if (!f) return;
  try {
    const url = URL.createObjectURL(f);
    const img = await new Promise((s, j) => { const i = new Image(); i.onload = () => s(i); i.onerror = j; i.src = url });
    const m = Math.min(img.width, img.height), c = document.createElement('canvas'); c.width = c.height = 96;
    c.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, 96, 96);
    URL.revokeObjectURL(url); X.pa = c.toDataURL('image/jpeg', .72);
    $('#xavw').innerHTML = av(X.pa, $('#xnm').value, 104); $('#xpm').textContent = 'اضغط «حفظ» عشان الصورة تتثبّت.';
  } catch (e) { X.toast('الصورة دي ما اتقراتش. جرّب صورة تانية.') }
  inp.value = '';
};
X.avClear = function () { X.pa = ''; $('#xavw').innerHTML = av('', $('#xnm').value, 104); $('#xpm').textContent = 'اضغط «حفظ» عشان الصورة تتشال.' };
X.saveProf = async function () {
  const n = $('#xnm').value.trim(), m = $('#xpm');
  if (n.length < 1 || n.length > 40) { m.textContent = 'الاسم لازم يكون من 1 إلى 40 حرف.'; return }
  m.textContent = 'لحظة…';
  const r = await rpc('update_profile', { p_name: n, p_avatar: X.pa === undefined ? null : X.pa });
  if (!r.ok) { m.textContent = r.s == 404 ? 'محتاج تشغّل setup4.sql في Supabase.' : 'فشل الحفظ: ' + ((r.j && r.j.message) || ''); return }
  const me = store.get('me', {}) || {}; me.name = n; store.set('me', me);
  if (X.pa !== undefined) store.set('av', X.pa);
  X.pa = undefined; X.hdr(); X.toast('اتحفظ ✅'); m.textContent = 'اتحفظ.'; $('#xpn').textContent = n;
};

/* ---------- 7) لوحة المتصدرين والإحصائيات ---------- */
X.drawLb = async function () {
  const r = await rpc('leaderboard', { lim: 20 }); let rows, cloud = false;
  if (r.ok && Array.isArray(r.j)) { rows = r.j; cloud = true } else { rows = (await lbTop()).rows }
  const b = $('#lb'); if (!b) return;
  if (!rows.length) { b.innerHTML = empty('🏆', 'لسه مفيش حد في اللوحة', 'ابدأ اختبار أو تحدي اليوم عشان اسمك يظهر.'); return }
  const adm = isAdm(); b.innerHTML = rows.map((x, i) => {
    const id = x.id && RX_ID.test(x.id) ? x.id : '', me = id && id == meId(); if (id) X.nm[id] = x.name;
    return `<div class="xrow" ${id ? `onclick="X.open('${id}')"` : ''} style="${me ? 'background:color-mix(in srgb,var(--ac2) 14%,transparent);border-radius:10px;padding-inline:6px' : ''}"><span style="width:26px;text-align:center">${['🥇', '🥈', '🥉'][i] || (i + 1)}</span>${av(x.avatar, x.name, 38)}<span style="flex:1">${esc(x.name || 'مجهول')}${me ? ' (أنت)' : ''}</span>${adm && id && !me ? `<button class="xch" onclick="event.stopPropagation();X.msgTo('${id}')" aria-label="إرسال رسالة">✉️</button>` : ''}<b>${x.xp}</b></div>`;
  }).join('') + `<p class="sub" style="margin-top:8px">${cloud ? 'اضغط على أي اسم عشان تشوف ملفه ونقاطه.' : 'دلوقتي بتظهر نتيجتك أنت بس.'}</p>`;
};
X.setBf = k => { X.bf = k; X.drawStats() };
X.drawStats = function () {
  const el = $('#xst'); if (!el) return;
  const xp = store.get('xp', 0), s = store.get('st', { r: 0, w: 0, q: {} }), tot = s.r + s.w, acc = tot ? Math.round(s.r / tot * 100) : 0;
  const cats = {};
  ALL.forEach(q => { const c = catOf(q.m), o = s.q[q.id] || { r: 0, w: 0 }, k = cats[c] || (cats[c] = { r: 0, w: 0 }); k.r += o.r; k.w += o.w });
  const wrong = ALL.filter(q => ((s.q[q.id] || {}).w || 0) > 0);
  const chips = [['all', 'الكل (' + ALL.length + ')'], ['wrong', 'أخطائي (' + wrong.length + ')']]
    .concat(Object.keys(cats).map(c => [c, c + (cats[c].r + cats[c].w ? ' ' + Math.round(cats[c].r / (cats[c].r + cats[c].w) * 100) + '%' : '')]));
  if (!chips.some(c => c[0] == X.bf)) X.bf = 'all';
  const list = X.bf == 'all' ? ALL : X.bf == 'wrong' ? wrong : ALL.filter(q => catOf(q.m) == X.bf);
  el.innerHTML = `<div class="card"><h2>إحصائياتك</h2><p>نقاطك: <b>${xp}</b> · السلسلة: <b>${stkN()}</b> يوم</p><p>الأسئلة: ${tot} · الصحيح ${acc}%</p><div class="bar"><i style="width:${acc}%;background:var(--ok)"></i></div>
<p class="sub" style="margin-top:12px">اضغط على أي فلتر عشان تصفّي الأسئلة فورًا. «أخطائي» هو وضع المراجعة.</p>
<div class="row" style="gap:6px">${chips.map(([k, l]) => `<button class="xch" aria-pressed="${X.bf == k}" data-k="${esc(k)}" onclick="X.setBf(this.dataset.k)">${esc(l)}</button>`).join('')}</div>
<div style="margin-top:10px">${list.length ? list.map(q => { const o = s.q[q.id] || { r: 0, w: 0 }; return `<details><summary>${o.r + o.w ? (o.w > o.r ? '❌' : '✅') : '⚪'} ${esc(q.m.slice(0, 55))}…</summary><div class="msg">${esc(q.m)}</div><p><b>الإجابة الصح:</b> ${q.s ? 'نصب 🎣' : 'آمنة ✅'} · صح ${o.r} / غلط ${o.w}</p><p class="sub">${esc(q.e)}</p></details>` }).join('') : empty('🎉', 'مفيش أسئلة هنا', X.bf == 'wrong' ? 'ما غلطتش في أي سؤال لسه.' : '')}</div></div>`;
};

/* ---------- 8) تقرير الصورة ---------- */
X.report = async function () {
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), F = '"Segoe UI",Tahoma,"Noto Naskh Arabic",sans-serif';
  g.fillStyle = '#14213a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#b8862b'; g.lineWidth = 6; g.strokeRect(36, 36, W - 72, H - 72);
  g.direction = 'rtl'; g.textAlign = 'center';
  const T = (t, y, sz, col, w) => { g.font = `${w || 700} ${sz}px ${F}`; g.fillStyle = col; g.fillText(t, W / 2, y) };
  const rr = (x, y, w, h, col) => { g.fillStyle = col; g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, h / 2) : g.rect(x, y, w, h); g.fill() };
  T('تقرير جاهزية «درع»', 150, 62, '#e5b84f');
  const a = store.get('av', ''); let drawn = false;
  if (a && RX_AV.test(a)) {
    try {
      const im = await new Promise((s, j) => { const i = new Image(); i.onload = () => s(i); i.onerror = j; i.src = a });
      g.save(); g.beginPath(); g.arc(W / 2, 330, 110, 0, 7); g.clip(); g.drawImage(im, W / 2 - 110, 220, 220, 220); g.restore();
      g.strokeStyle = '#b8862b'; g.lineWidth = 6; g.beginPath(); g.arc(W / 2, 330, 110, 0, 7); g.stroke(); drawn = true;
    } catch (e) { }
  }
  if (!drawn) T('🛡️', 390, 200, '#e5b84f', 400);
  T(myName() || 'مستخدم درع', 520, 56, '#ffffff');
  T('الرتبة: ' + rank(), 610, 66, '#e5b84f');
  const p = pts(); rr(120, 660, 840, 30, '#2c3b58'); if (p > 0) rr(960 - 840 * p / 1000, 660, 840 * p / 1000, 30, '#b8862b');
  T(p + ' / 100 نقطة جاهزية', 740, 40, '#a3adc2', 500);
  const rows = [['اختبار التصيد', store.get('best', 0) + ' / ' + Q.length], ['إجراءات التأمين', store.get('ck', []).length + ' / ' + CK.length],
    ['سلسلة الأيام', stkN() + ' يوم'], ['نقاط المنافسة', String(store.get('xp', 0))]];
  rows.forEach(([l, v], i) => {
    const y = 870 + i * 100; g.textAlign = 'right'; g.font = `600 46px ${F}`; g.fillStyle = '#eef0f5'; g.fillText(l, W - 140, y);
    g.textAlign = 'left'; g.fillStyle = '#e5b84f'; g.fillText(v, 140, y);
    g.strokeStyle = '#2c3b58'; g.lineWidth = 2; g.beginPath(); g.moveTo(140, y + 28); g.lineTo(W - 140, y + 28); g.stroke();
  });
  g.textAlign = 'center'; T('وعيك هو خط دفاعك الأول', 1260, 40, '#e5b84f', 600); T('dr3-app.github.io/shield-app', 1310, 30, '#a3adc2', 400);
  c.toBlob(b => {
    if (!b) { X.toast('تعذّر إنشاء الصورة.'); return }
    X.blob = b;
    X.modal(`<h2>📋 تقريرك</h2><img alt="تقرير الجاهزية" src="${URL.createObjectURL(b)}" style="width:100%;border-radius:12px"><div class="row" style="margin-top:10px"><button class="pri" onclick="X.shareImg()">مشاركة</button><button onclick="X.saveImg()">حفظ الصورة</button></div><button style="width:100%;margin-top:8px" onclick="X.close()">إغلاق</button>`);
  }, 'image/png');
};
X.shareImg = async function () {
  const f = new File([X.blob], 'dir3-report.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: 'تقرير جاهزية درع' }) } catch (e) { } return }
  X.saveImg();
};
X.saveImg = function (n) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(X.blob); a.download = (typeof n == 'string' && n) || 'dir3-report.png';
  document.body.appendChild(a); a.click(); a.remove();
};

/* ---------- 9) قفل التطبيق: بصمة / PIN / نمط ---------- */
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const rnd = () => hex(crypto.getRandomValues(new Uint8Array(8)));
async function sha(s) { return hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))) }
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function bioOk() { try { return !!(window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()) } catch (e) { return false } }
async function bioEnable() {
  const c = await navigator.credentials.create({
    publicKey: {
      challenge: crypto.getRandomValues(new Uint8Array(32)), rp: { name: 'درع' },
      user: { id: crypto.getRandomValues(new Uint8Array(16)), name: 'dir3-lock', displayName: 'قفل درع' },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' }, timeout: 60000, attestation: 'none'
    }
  });
  return b64(c.rawId);
}
const bioCheck = L => navigator.credentials.get({ publicKey: { challenge: crypto.getRandomValues(new Uint8Array(32)), allowCredentials: [{ type: 'public-key', id: unb64(L.id) }], userVerification: 'required', timeout: 60000 } });

function padPin(el, len, done) {
  let v = '';
  const draw = () => {
    el.innerHTML = `<div class="xdots">${Array.from({ length: len }, (_, i) => `<i class="${i < v.length ? 'on' : ''}"></i>`).join('')}</div><div class="xkp">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => k === '' ? '<span></span>' : `<button type="button" data-k="${k}">${k}</button>`).join('')}</div>`;
    el.querySelectorAll('button').forEach(b => b.onclick = () => {
      const k = b.dataset.k; if (k == '⌫') v = v.slice(0, -1); else if (v.length < len) v += k;
      draw(); if (v.length == len) { const c = v; v = ''; setTimeout(() => { done(c); draw() }, 120) }
    });
  };
  draw();
}
function padPat(el, done) {
  const pt = i => [50 + (i % 3) * 100, 50 + Math.floor(i / 3) * 100];
  el.innerHTML = `<svg viewBox="0 0 300 300" width="260" height="260" style="touch-action:none;max-width:100%"><polyline fill="none" stroke="var(--ac2)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" points=""/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<circle data-i="${i}" cx="${pt(i)[0]}" cy="${pt(i)[1]}" r="16" fill="var(--sf)" stroke="var(--ac2)" stroke-width="4"/>`).join('')}</svg>`;
  const svg = el.firstChild, pl = svg.querySelector('polyline'); let seq = [], drag = false, cur = null;
  const pos = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) * 300 / r.width, (e.clientY - r.top) * 300 / r.height] };
  const draw = () => {
    pl.setAttribute('points', seq.map(i => pt(i).join(',')).concat(cur ? [cur.join(',')] : []).join(' '));
    svg.querySelectorAll('circle').forEach(c => c.setAttribute('fill', seq.includes(+c.dataset.i) ? 'var(--ac2)' : 'var(--sf)'));
  };
  const hit = ([x, y]) => { for (let i = 0; i < 9; i++) { const [px, py] = pt(i); if (Math.hypot(x - px, y - py) < 34 && !seq.includes(i)) { seq.push(i); return } } };
  svg.addEventListener('pointerdown', e => { drag = true; seq = []; try { svg.setPointerCapture(e.pointerId) } catch (x) { } cur = pos(e); hit(cur); draw() });
  svg.addEventListener('pointermove', e => { if (!drag) return; cur = pos(e); hit(cur); draw() });
  const end = () => { if (!drag) return; drag = false; cur = null; const c = seq.join('-'), n = seq.length; draw(); setTimeout(() => { seq = []; draw() }, 300); if (n) done(c) };
  svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
}
// شاشة القفل. cancel=true معناها بنتحقق قبل تغيير الإعدادات (فيه زر إلغاء)
X.lockUI = function (ok, cancel) {
  const L = store.get('lock', null);
  if (!L) { ok && ok(); return }
  if ($('#xlock')) return;
  const o = document.createElement('div'); o.id = 'xlock'; o.className = 'xlock';
  o.innerHTML = `<div style="font-size:3.4rem">🛡️</div><h1 style="margin:0">درع مقفول</h1><p class="sub" id="xlm" style="margin:0">${L.t == 'bio' ? 'اتأكد إنه إنت عشان تكمّل.' : L.t == 'pin' ? 'اكتب الرمز السري.' : 'ارسم النمط.'}</p><div id="xlp"></div>${L.t == 'bio' ? '<button class="pri" id="xlb" style="min-width:240px">🔓 افتح بالبصمة</button>' : ''}${cancel ? '<button id="xlc">إلغاء</button>' : '<button id="xlo" style="border:0;background:none;color:var(--mu);text-decoration:underline">نسيت؟ سجّل خروج وادخل بإيميلك وكلمة سرك</button>'}`;
  document.body.appendChild(o);
  const msg = s => { const m = $('#xlm'); if (m) m.textContent = s };
  const fin = () => { o.remove(); ok && ok() };
  const wait = () => Math.ceil((store.get('lu', 0) - Date.now()) / 1000);
  const tryCode = async c => {
    const w = wait(); if (w > 0) { msg('استنى ' + w + ' ثانية.'); return }
    let good = false; try { good = (await sha(L.salt + c)) === L.h } catch (e) { }
    if (good) { store.set('lf', 0); fin() } else {
      const n = store.get('lf', 0) + 1; store.set('lf', n);
      if (n >= 5) { store.set('lu', Date.now() + 30000); store.set('lf', 0); msg('محاولات كتير. استنى 30 ثانية.') } else msg('غلط. جرّب تاني.');
    }
  };
  if (L.t == 'pin') padPin($('#xlp'), 4, tryCode);
  else if (L.t == 'pat') padPat($('#xlp'), tryCode);
  else {
    const bio = async () => { try { await bioCheck(L); fin() } catch (e) { msg('اتلغى أو فشل. جرّب تاني.') } };
    $('#xlb').onclick = bio; setTimeout(bio, 250);
  }
  const c = $('#xlc'); if (c) c.onclick = () => o.remove();
  const lo = $('#xlo'); if (lo) lo.onclick = () => { localStorage.removeItem('lock'); o.remove(); logout() };
};
X.lockShow = () => X.lockUI(() => { }, false);
X.lockCard = async function () {
  const el = $('#xlk'); if (!el) return;
  const L = store.get('lock', null), bio = await bioOk(), nm = { bio: 'البصمة', pin: 'رمز PIN', pat: 'النمط' };
  if (!$('#xlk')) return;
  el.innerHTML = `<p>${L ? `القفل شغّال: <b>${nm[L.t]}</b>. التطبيق بيطلبه عند الفتح وبعد ما تسيبه دقيقة.` : 'اختار الطريقة اللي تناسبك لقفل التطبيق على جهازك.'}</p>
<div class="row">${bio ? `<button onclick="X.lockSetup('bio')">👆 بصمة</button>` : ''}<button onclick="X.lockSetup('pin')">🔢 رمز PIN</button><button onclick="X.lockSetup('pat')">🔷 نمط</button></div>
${L ? `<button style="width:100%;margin-top:8px;color:var(--bad)" onclick="X.lockOff()">إيقاف القفل</button>` : ''}
<p class="sub">ده قفل محلي على جهازك بيمنع حد من فتح التطبيق، ومش بديل لكلمة سر حسابك.</p>`;
};
X.lockSetup = function (t) { store.get('lock', null) ? X.lockUI(() => X.lockSetup2(t), true) : X.lockSetup2(t) };
X.lockOff = function () { X.lockUI(() => { localStorage.removeItem('lock'); X.lockCard(); X.toast('اتقفل القفل.') }, true) };
X.lockSetup2 = async function (t) {
  if (t == 'bio') {
    try { store.set('lock', { t: 'bio', id: await bioEnable() }); X.toast('اتفعّل القفل بالبصمة ✅') } catch (e) { X.toast('ما اتفعلش. تأكد إن فيه بصمة أو قفل شاشة على جهازك.') }
    X.lockCard(); return;
  }
  if (!(window.crypto && crypto.subtle)) { X.toast('المتصفح ده ما يدعمش التشفير المطلوب (محتاج https).'); return }
  const pin = t == 'pin', t1 = pin ? 'اختار رمز من 4 أرقام' : 'ارسم نمط (4 نقط على الأقل)'; let first = null;
  X.modal(`<h2 id="xst2">${t1}</h2><div id="xsp" style="text-align:center"></div><p id="xsm" class="sub"></p><button style="width:100%" onclick="X.close()">إلغاء</button>`);
  const msg = s => { const m = $('#xsm'); if (m) m.textContent = s }, title = s => { const m = $('#xst2'); if (m) m.textContent = s };
  const cb = async c => {
    if (!pin && c.split('-').length < 4) { msg('لازم 4 نقط على الأقل.'); return }
    if (first === null) { first = c; title('كرّر نفس ' + (pin ? 'الرمز' : 'النمط') + ' للتأكيد'); msg(''); return }
    if (c !== first) { first = null; title(t1); msg('مش متطابق. ابدأ من جديد.'); return }
    const salt = rnd(); store.set('lock', { t, salt, h: await sha(salt + c) }); X.close(); X.toast('اتفعّل القفل ✅'); X.lockCard();
  };
  pin ? padPin($('#xsp'), 4, cb) : padPat($('#xsp'), cb);
};
window.addEventListener('online', () => { if (sess()) X.poll() });
document.addEventListener('visibilitychange', () => { if (!document.hidden && sess()) X.poll() });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) X.hid = Date.now(); else if (X.hid && Date.now() - X.hid > 60000 && sess()) X.lockShow();
});

/* ---------- 10) النشاط وتصفير النقاط ---------- */
X.touch = function () {
  const t = Date.now(); store.set('la', t);
  if (sess() && t - (X.lt || 0) > 3e5) { X.lt = t; rpc('touch_activity') }
};
X.activity = async function () {
  const r = await rpc('activity_status', { p_ms: store.get('la', 0) || null });
  if (r.ok && r.j) {
    X.srv = true; store.set('la', new Date(r.j.last_active).getTime());
    if (r.j.reset) { X.reset = true; X.toast('نقاطك اتصفّرت بسبب الغياب. ابدأ من جديد! 💪') }
  } else if (r.s == 404) X.srv = false;
};
X.boot = async function () {
  if (X.booted || !sess()) return; X.booted = true;
  await X.activity(); await loadMe(); if (X.reset) { store.set('xp', 0); X.reset = false }
  await Promise.all([X.poll(), X.loadRating()]); render();
  if (!X.timer) X.timer = setInterval(() => { if (!document.hidden && sess()) X.poll() }, 30000);
};

/* ---------- 11) الربط مع التطبيق الأصلي ---------- */
const _api = api;
api = async function (p, o, r) { const x = await _api(p, o, r); X.cloud(x.s !== 0); return x };
loadMe = async function () {
  const s = sess(); if (!s) return;
  let r = await api('/rest/v1/profiles?id=eq.' + s.uid + '&select=name,xp,is_admin,banned,avatar');
  if (!(r.ok && r.j && r.j[0])) r = await api('/rest/v1/profiles?id=eq.' + s.uid + '&select=name,xp,is_admin,banned');
  const p = r.ok && r.j && r.j[0]; if (!p) return;
  store.set('me', { name: p.name, admin: !!p.is_admin }); store.set('xp', p.xp || 0);
  store.set('flags', { banned: !!p.banned }); store.set('av', p.avatar || ''); addAdminTab(); X.hdr();
};
thb = function () { const s = $('#xsw'); if (s) s.classList.toggle('d', dark()) };
nav = function () { $('#nav').innerHTML = TABS.map(([k, i, l]) => `<button role="tab" data-t="${k}" aria-selected="${k == tab}" onclick="go('${k}')"><b>${i}</b>${l}</button>`).join('') };
const _render = render;
render = function () {
  X.hdr();
  if (sess() && tab != 'policy') {
    if (!X.booted) X.boot();
    if (tab == 'prof' || tab == 'user') { nav(); X.pv(tab == 'prof' ? meId() : X.vu, tab == 'prof'); scrollTo(0, 0); return }
  }
  _render();
  if (sess() && tab == 'home') X.homeCard();
};
board = function () {
  $('#app').innerHTML = `<h1>🏆 التقدم</h1><div class="card"><h2>لوحة المتصدرين</h2><div id="lb" class="sub">جاري التحميل…</div></div><div id="xst"></div>`;
  X.drawStats(); X.drawLb();
};
acct = function () {
  const me = store.get('me', null) || {};
  return `<div class="card"><div style="display:flex;align-items:center;gap:12px">${av(store.get('av', ''), me.name, 48)}<div style="flex:1"><b>${esc(me.name || '')}</b>${me.admin ? ' · أدمن' : ''}</div></div><div class="row" style="margin-top:10px"><button class="pri" onclick="X.me()">👤 ملفي الشخصي</button><button onclick="logout()">تسجيل الخروج</button></div></div>`;
};
rep = function () { X.report() };
const _rec = rec; rec = function (q, ok) { _rec(q, ok); X.touch() };
const _logout = logout;
logout = async function () {
  X.booted = false; X.N = []; X.A = []; ['la', 'av', 'annSeen', 'lock', 'lu', 'lf'].forEach(k => { try { localStorage.removeItem(k) } catch (e) { } });
  const l = $('#xlock'); if (l) l.remove(); X.close();
  await _logout(); X.hdr();
};
const _sos = sos;
sos = function () {
  _sos(); const c = $('#app .card');
  if (c) c.insertAdjacentHTML('afterbegin', `<input id="xsq" type="text" placeholder="🔍 ابحث (مثلاً: بنك، هاكر، ابتزاز)" oninput="X.sosf(this.value)" style="direction:rtl;text-align:right;margin-bottom:8px"><div id="xse"></div>`);
};
X.sosf = function (q) {
  q = q.trim(); let n = 0;
  document.querySelectorAll('#app details').forEach(d => { const m = !q || d.textContent.includes(q); d.style.display = m ? '' : 'none'; if (m) n++; d.open = !!q && m });
  $('#xse').innerHTML = n ? '' : empty('🔍', 'مفيش نتيجة', 'جرّب كلمة تانية.');
};
const _adminList = adminList;
adminList = function () {
  _adminList();
  document.querySelectorAll('#ul details').forEach(d => {
    const i = d.querySelector('input[id^="x"]'); if (!i) return; const id = i.id.slice(1); if (!RX_ID.test(id)) return;
    d.insertAdjacentHTML('beforeend', `<div style="margin-top:10px"><textarea id="xm${id}" rows="2" maxlength="500" placeholder="رسالة خاصة للمستخدم ده" style="width:100%;font:inherit;padding:10px;border-radius:10px;border:1px solid var(--bd);background:var(--bg);color:var(--tx)"></textarea><div class="row" style="margin-top:6px"><button onclick="X.adSend('${id}')">✉️ إرسال رسالة</button><button onclick="X.adClr('${id}')">مسح الصورة والاسم</button></div></div>`);
  });
  X.decorFb(); X.admTools();
};
X.adSend = async function (id) {
  const t = $('#xm' + id).value.trim(); if (!t) return;
  const r = await rpc('admin_send_message', { p_uid: id, p_text: t });
  X.toast(r.ok ? 'الرسالة اتبعتت ✅' : X.err(r, 'setup4.sql')); if (r.ok) $('#xm' + id).value = '';
};
X.adClr = async function (id) {
  const r = await rpc('admin_reset_profile', { p_uid: id });
  X.toast(r.ok ? 'اتمسحت الصورة واتغيّر الاسم ✅' : X.err(r, 'setup4.sql'));
};

/* ---------- 12) قلب الأدمن على التعليقات + رسالة من الأدمن + QR ---------- */
const SITE = 'https://dr3-app.github.io/shield-app/';
const QR_SVG = '<svg viewBox="0 0 41 41" class="segno"><path fill="#fff" d="M0 0h41v41h-41z"/><path class="qrline" stroke="#14213a" d="M2 2.5h7m1 0h5m2 0h1m1 0h1m1 0h5m1 0h2m1 0h1m1 0h7m-37 1h1m5 0h1m1 0h1m1 0h3m1 0h1m1 0h2m2 0h1m1 0h1m1 0h1m2 0h2m1 0h1m5 0h1m-37 1h1m1 0h3m1 0h1m1 0h1m2 0h1m2 0h1m3 0h1m1 0h1m1 0h3m1 0h2m2 0h1m1 0h3m1 0h1m-37 1h1m1 0h3m1 0h1m3 0h4m2 0h3m1 0h2m1 0h1m1 0h2m3 0h1m1 0h3m1 0h1m-37 1h1m1 0h3m1 0h1m9 0h3m3 0h2m1 0h1m4 0h1m1 0h3m1 0h1m-37 1h1m5 0h1m1 0h1m2 0h1m1 0h2m10 0h4m1 0h1m5 0h1m-37 1h7m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h7m-29 1h1m6 0h2m5 0h1m2 0h1m2 0h1m-27 1h3m1 0h1m1 0h4m1 0h5m1 0h1m4 0h1m1 0h1m1 0h4m2 0h3m-37 1h1m2 0h1m1 0h1m1 0h3m1 0h1m3 0h1m2 0h2m1 0h1m2 0h2m1 0h1m2 0h1m2 0h1m-30 1h4m1 0h1m1 0h2m8 0h1m3 0h4m1 0h3m3 0h1m-32 1h1m1 0h1m1 0h3m2 0h2m1 0h4m1 0h1m3 0h2m2 0h3m-33 1h5m1 0h1m1 0h2m2 0h1m2 0h1m5 0h2m1 0h4m1 0h2m1 0h1m1 0h1m1 0h1m-37 1h1m2 0h3m1 0h1m1 0h3m3 0h1m1 0h1m1 0h1m2 0h3m3 0h2m3 0h2m-35 1h1m1 0h2m2 0h1m2 0h1m1 0h1m1 0h2m2 0h2m2 0h1m1 0h1m2 0h2m2 0h4m2 0h1m-37 1h1m2 0h3m3 0h1m3 0h1m2 0h2m2 0h4m3 0h1m2 0h3m2 0h1m-36 1h1m1 0h2m1 0h4m3 0h1m1 0h1m1 0h1m5 0h2m1 0h2m3 0h3m1 0h1m1 0h1m-37 1h2m2 0h2m1 0h1m1 0h2m2 0h1m2 0h1m2 0h1m1 0h4m3 0h1m2 0h1m2 0h1m-34 1h2m2 0h3m1 0h4m1 0h1m2 0h1m4 0h1m1 0h1m1 0h4m5 0h2m-37 1h1m2 0h2m2 0h5m2 0h1m1 0h1m1 0h2m1 0h3m2 0h1m1 0h2m5 0h2m-35 1h1m1 0h1m1 0h1m1 0h3m2 0h1m2 0h1m1 0h1m4 0h1m1 0h3m1 0h8m-37 1h1m6 0h1m2 0h1m5 0h4m2 0h2m5 0h1m1 0h1m2 0h1m-35 1h2m2 0h1m1 0h5m1 0h1m2 0h2m4 0h2m1 0h1m2 0h1m2 0h1m2 0h4m-37 1h2m3 0h1m1 0h1m4 0h3m3 0h3m2 0h2m1 0h1m3 0h2m3 0h2m-36 1h1m2 0h4m1 0h1m2 0h3m1 0h1m4 0h3m6 0h1m1 0h4m-36 1h3m2 0h1m1 0h1m1 0h2m2 0h1m1 0h2m5 0h1m1 0h1m1 0h3m1 0h1m2 0h1m-34 1h1m5 0h1m1 0h2m1 0h2m1 0h2m1 0h1m2 0h1m5 0h1m3 0h1m2 0h1m1 0h2m-37 1h1m4 0h1m2 0h4m1 0h1m3 0h1m1 0h1m1 0h2m1 0h1m3 0h2m5 0h2m-37 1h1m2 0h2m1 0h3m2 0h1m1 0h1m3 0h2m5 0h3m1 0h5m1 0h3m-29 1h1m3 0h1m1 0h1m4 0h10m3 0h1m2 0h1m-36 1h7m2 0h1m1 0h1m3 0h1m1 0h1m1 0h1m2 0h1m1 0h1m3 0h1m1 0h1m1 0h2m2 0h1m-37 1h1m5 0h1m3 0h2m3 0h3m2 0h2m6 0h1m3 0h1m-33 1h1m1 0h3m1 0h1m1 0h1m1 0h2m1 0h1m2 0h1m1 0h2m1 0h2m1 0h9m1 0h1m1 0h1m-37 1h1m1 0h3m1 0h1m1 0h2m5 0h3m1 0h1m5 0h2m1 0h1m1 0h1m1 0h2m-34 1h1m1 0h3m1 0h1m1 0h1m8 0h2m2 0h1m1 0h2m1 0h2m1 0h1m1 0h1m4 0h1m-37 1h1m5 0h1m3 0h1m1 0h2m2 0h1m1 0h2m2 0h2m3 0h3m1 0h1m4 0h1m-37 1h7m2 0h3m1 0h1m1 0h1m4 0h1m2 0h4m5 0h1m1 0h3"/></svg>';
function isAdm() { return !!(store.get('me', null) || {}).admin }
X.qr = function () {
  X.modal(`<h2>📷 QR كود الموقع</h2><p class="sub">أي حد يعمل Scan للكود ده بكاميرا موبايله هيفتح درع على طول.</p>
<div style="background:#fff;padding:6px;border-radius:12px;max-width:300px;margin:0 auto"><div style="width:100%">${QR_SVG.replace('<svg ', '<svg style="width:100%;height:auto;display:block" ')}</div></div>
<p class="sub" style="text-align:center;direction:ltr;word-break:break-all">${SITE}</p>
<div class="row"><button class="pri" onclick="X.qrSave()">حفظ كصورة</button><button onclick="X.shareSite()">مشاركة الرابط</button></div>
<button style="width:100%;margin-top:8px" onclick="X.close()">إغلاق</button>`);
};
X.qrSave = function () {
  const svg = QR_SVG.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="1025" height="1025" '), img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas'); c.width = c.height = 1025; const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, 1025, 1025); g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0, 1025, 1025);
    c.toBlob(b => { X.blob = b; X.saveImg('dir3-qr.png') }, 'image/png');
  };
  img.onerror = () => X.toast('تعذّر حفظ الصورة.');
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
};
X.shareSite = async function () {
  if (navigator.share) { try { await navigator.share({ title: 'درع — أمانك الرقمي', url: SITE }) } catch (e) { } return }
  try { await navigator.clipboard.writeText(SITE); X.toast('تم نسخ الرابط.') } catch (e) { X.toast('انسخ الرابط من تحت.') }
};
// رسالة من الأدمن لأي مستخدم (من لوحة المتصدرين أو من ملفه)
X.msgTo = function (id, name) {
  if (!RX_ID.test(id)) return; name = name || X.nm[id] || 'المستخدم';
  X.modal(`<h2>✉️ رسالة إلى ${esc(name)}</h2><textarea id="xmt" rows="4" maxlength="500" placeholder="اكتب رسالتك…" style="width:100%;font:inherit;padding:10px;border-radius:10px;border:1px solid var(--bd);background:var(--bg);color:var(--tx)"></textarea><p id="xmr" class="sub"></p><div class="row"><button class="pri" onclick="X.msgSend('${id}')">إرسال</button><button onclick="X.close()">إلغاء</button></div>`);
};
X.msgSend = async function (id) {
  const t = $('#xmt').value.trim(); if (!t) return;
  const r = await rpc('admin_send_message', { p_uid: id, p_text: t });
  if (r.ok) { X.close(); X.toast('الرسالة اتبعتت ✅') } else $('#xmr').textContent = X.err(r, 'setup4.sql');
};
// قلب الأدمن على التعليقات (بيتضاف جنب زرار «حذف» في لوحة الإدارة)
X.decorFb = async function () {
  const bs = [...document.querySelectorAll('#app button[onclick^="adFb("]')]; if (!bs.length) return;
  if (!X.hrtLoaded) {
    const r = await api('/rest/v1/feedback?select=id&hearted=eq.true');
    X.hrtOk = !!(r.ok && Array.isArray(r.j)); if (X.hrtOk) X.hrtSet = new Set(r.j.map(x => String(x.id))); X.hrtLoaded = true;
    if (!X.hrtOk) X.toast('شغّل setup5.sql في Supabase عشان زرار القلب يظهر.');
  }
  if (!X.hrtOk) return;
  bs.forEach(b => {
    if (b.dataset.h) return; const m = (b.getAttribute('onclick') || '').match(/adFb\((\d+)\)/); if (!m) return;
    b.dataset.h = 1; const h = document.createElement('button'), id = m[1];
    h.textContent = X.hrtSet.has(id) ? '❤️ اتعمل قلب' : '🤍 قلب'; h.style.marginInlineEnd = '6px'; h.onclick = () => X.heart(id, h); b.before(h);
  });
};
X.heart = async function (id, btn) {
  const on = !X.hrtSet.has(id); btn.disabled = true;
  const r = await rpc('admin_heart_feedback', { p_id: Number(id), p_on: on }); btn.disabled = false;
  if (!r.ok) { X.toast(X.err(r, 'setup5.sql')); return }
  on ? X.hrtSet.add(id) : X.hrtSet.delete(id); btn.textContent = on ? '❤️ اتعمل قلب' : '🤍 قلب';
  X.toast(on ? (r.j && r.j.notified ? 'اتبعت إشعار لصاحب التعليق ❤️' : 'اتعمل قلب. (مفيش إشعار: التعليق من غير حساب أو اتبلّغ قبل كده.)') : 'اتشال القلب.');
};


/* ---------- 13) تقييم وآراء للكل + رسالة للكل + فحص الإعداد ---------- */
X.err = r => r.s == 0 ? 'مفيش اتصال بالإنترنت.'
  : r.s == 404 ? 'الدالة مش موجودة في Supabase. افتح 🩺 فحص الإعداد في لوحة الإدارة.'
  : (r.j && r.j.message == 'forbidden') ? 'الحساب ده مش أدمن.'
  : (r.j && r.j.message) ? 'فشل: ' + r.j.message : 'فشل (كود ' + r.s + ').';
const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n);
X.loadRating = async function () {
  const [a, b] = await Promise.all([rpc('app_rating'), rpc('public_feedback', { lim: 40 })]);
  X.rtOk = !!(a.ok && a.j); if (X.rtOk) X.rt = a.j; X.fbp = (b.ok && Array.isArray(b.j)) ? b.j : [];
};
X.drawRating = function () {
  const el = $('#xrc'); if (!el || X.rtOk === undefined) return;
  if (!X.rtOk) { el.innerHTML = isAdm() ? `<div class="card"><p class="sub">عشان تقييم المستخدمين يظهر، شغّل setup6.sql في Supabase.</p></div>` : ''; return }
  const r = X.rt, n = r.count || 0;
  const dist = [5, 4, 3, 2, 1].map(k => { const c = r['d' + k] || 0; return `<div style="display:flex;align-items:center;gap:8px"><span style="width:14px">${k}</span><div class="bar" style="flex:1;margin:4px 0"><i style="width:${n ? Math.round(c / n * 100) : 0}%;background:var(--ac2)"></i></div><small style="width:30px;text-align:left">${c}</small></div>` }).join('');
  const list = X.fbp.slice(0, X.fbAll ? 40 : 6).map(f => `<div class="msg"><div style="display:flex;gap:8px;align-items:center">${av('', f.name, 28)}<b>${esc(f.name)}</b><span style="color:var(--ac2);margin-inline-start:auto">${stars(f.rating)}</span></div><div style="margin-top:6px">${esc(f.comment)}</div>${f.hearted ? '<small style="color:var(--bad)">❤️ الأدمن عمل قلب</small> ' : ''}<small style="color:var(--mu)">${ago(f.created_at)}</small></div>`).join('');
  el.innerHTML = `<div class="card"><h2>⭐ تقييم المستخدمين</h2>${n ? `<div style="display:flex;align-items:center;gap:14px"><div class="big" style="font-size:2.6rem">${r.avg}</div><div><div style="color:var(--ac2);font-size:1.3rem">${stars(Math.round(r.avg))}</div><small>من ${n} تقييم</small></div></div><div style="margin-top:10px">${dist}</div>` : empty('⭐', 'لسه مفيش تقييمات', 'كن أول واحد يقيّم التطبيق من تحت.')}${list ? `<h3 style="margin:14px 0 6px">آراء المستخدمين</h3>${list}${X.fbp.length > 6 && !X.fbAll ? `<button style="width:100%" onclick="X.fbAll=1;X.drawRating()">عرض المزيد</button>` : ''}` : ''}</div>`;
};
const _about = about;
about = function () {
  _about(); const s = $('#app .sub'); if (s) s.insertAdjacentHTML('afterend', '<div id="xrc"></div>');
  X.drawRating(); X.loadRating().then(X.drawRating);
};
const _fbHtml = fbHtml;
fbHtml = function () { return _fbHtml().replace('قيّم التطبيق واكتب ملاحظتك. ', 'قيّم التطبيق واكتب ملاحظتك. ⚠️ التقييم والتعليق بيظهروا لكل المستخدمين باسمك. ') };

// أدوات الأدمن: رسالة للكل + اختبار + فحص الإعداد
X.admTools = function () {
  if ($('#xadm') || !$('#app')) return;
  const html = `<div class="card" id="xadm"><h2>📣 رسالة لكل المستخدمين</h2><textarea id="xbc" rows="3" maxlength="500" placeholder="هتظهر في تبويب «الرسائل» عند كل مستخدم" style="width:100%;font:inherit;padding:10px;border-radius:10px;border:1px solid var(--bd);background:var(--bg);color:var(--tx)"></textarea><div class="row" style="margin-top:6px"><button class="pri" onclick="X.broadcast()">إرسال للكل</button><button onclick="X.selfTest()">اختبار: ابعت لنفسي</button><button onclick="X.diag()">🩺 فحص الإعداد</button></div></div>`;
  const h = $('#app h1'); h ? h.insertAdjacentHTML('afterend', html) : $('#app').insertAdjacentHTML('afterbegin', html);
};
X.broadcast = function () {
  const t = $('#xbc').value.trim(); if (!t) { X.toast('اكتب الرسالة الأول.'); return }
  X.modal(`<h2>تأكيد الإرسال</h2><p>هتبعت الرسالة دي لكل المستخدمين؟</p><div class="msg">${esc(t)}</div><div class="row"><button class="pri" onclick="X.broadcast2()">أيوه، ابعت</button><button onclick="X.close()">إلغاء</button></div>`);
};
X.broadcast2 = async function () {
  const t = (($('#xbc') || {}).value || '').trim(); X.close(); if (!t) return;
  const r = await rpc('admin_broadcast', { p_text: t });
  if (r.ok) { X.toast('اتبعتت لـ ' + r.j + ' مستخدم ✅'); const e = $('#xbc'); if (e) e.value = '' } else X.toast(X.err(r));
};
X.selfTest = async function () {
  const r = await rpc('admin_send_message', { p_uid: meId(), p_text: 'رسالة تجريبية ✅ ' + new Date().toLocaleTimeString('ar-EG') });
  if (!r.ok) { X.toast(X.err(r)); return }
  await X.poll(); const got = X.N.some(n => n.kind == 'msg' && /رسالة تجريبية/.test(n.text));
  X.toast(got ? 'وصلت ✅ النظام شغال. شوفها في 🔔 ثم الرسائل.' : 'اتبعتت بس ما ظهرتش عندك: مشكلة صلاحيات قراءة جدول notifications.');
};
X.diag = async function () {
  X.modal('<h2>🩺 فحص الإعداد</h2><div id="xdg">جاري الفحص…</div><button style="width:100%;margin-top:10px" onclick="X.close()">إغلاق</button>');
  const r = await rpc('setup_check'), b = $('#xdg'); if (!b) return;
  if (!r.ok || !r.j) { b.innerHTML = `<p>${r.s == 404 ? 'دالة الفحص مش موجودة. شغّل <b>setup6.sql</b> الأول وبعدها جرّب تاني.' : esc(X.err(r))}</p>`; return }
  const F = {
    notifications: ['جدول الإشعارات', 'setup4.sql'], col_avatar: ['عمود الصورة', 'setup4.sql'], col_last_active: ['عمود آخر نشاط', 'setup4.sql'],
    fn_activity_status: ['دالة النشاط', 'setup4.sql'], fn_touch_activity: ['دالة تسجيل النشاط', 'setup4.sql'], fn_update_profile: ['دالة تعديل الملف', 'setup4.sql'],
    fn_leaderboard: ['دالة اللوحة', 'setup4.sql'], fn_get_profile: ['دالة البروفايل', 'setup4.sql'], fn_admin_send_message: ['دالة رسالة الأدمن', 'setup4.sql'],
    trg_guard: ['حماية الصلاحيات', 'setup4.sql'], col_hearted: ['عمود القلب', 'setup5.sql'], fn_admin_heart_feedback: ['دالة القلب', 'setup5.sql'],
    fn_admin_broadcast: ['دالة الرسالة للكل', 'setup6.sql'], fn_app_rating: ['دالة التقييم', 'setup6.sql'],
    fn_public_feedback: ['دالة آراء المستخدمين', 'setup6.sql'], col_is_public: ['عمود ظهور التعليق', 'setup6.sql'],
    col_is_mod: ['عمود المشرف', 'setup7.sql'], fn_mod_list_users: ['دالة قائمة المشرف', 'setup7.sql'], fn_mod_send_message: ['دالة رسالة المشرف', 'setup7.sql'], fn_admin_set_mod: ['دالة ترقية مشرف', 'setup7.sql'],
    tbl_staff_chat: ['جدول غرفة الإدارة', 'setup8.sql'], fn_staff_chat_send: ['دالة إرسال الغرفة', 'setup8.sql'],
    fn_add_xp: ['دالة النقاط', 'setup9.sql'], trg_guard_xp: ['حارس النقاط والصلاحيات', 'setup9.sql'], notif_select_policy: ['صلاحية قراءة الرسائل', 'setup9.sql'], xp_funcs_definer: ['دوال النقاط تعمل بصلاحيات المالك', 'setup9.sql']
  };
  const miss = new Set();
  b.innerHTML = Object.keys(F).map(k => { const ok = r.j[k]; if (!ok) miss.add(F[k][1]); return `<div class="xrow"><span>${ok ? '✅' : '❌'}</span><span style="flex:1">${F[k][0]}</span><small style="color:var(--mu)">${F[k][1]}</small></div>` }).join('')
    + (miss.size ? `<p style="color:var(--bad)">ناقص: شغّل ${[...miss].join(' و ')} في Supabase (كل ملف لوحده، وتأكد إنه خلّص بـ Success).</p>` : '<p style="color:var(--ok)">كل حاجة متظبطة ✅</p>');
};

// سياسة الخصوصية: قسم جديد للمميزات الجديدة
PL.push(['١٠) فحص الملفات وحالة الهاتف', [
  'فاحص الملفات بيقرا الملف اللي إنت بتختاره على جهازك بس. الملف ومحتواه واسمه ما بيترفعوش لأي سيرفر.',
  'زرار VirusTotal بيفتح موقعهم برقم تعريف الملف (SHA-256) لو إنت ضغطت عليه، وده بيخضع لسياستهم.',
  'حالة الهاتف (البطارية والشبكة ومعلومات الجهاز) بتتقرا من المتصفح وبتتعرض عندك بس، ومش بتتخزن ولا بتتبعت.']]);
PL.push(['٩) الصورة والملف الشخصي والنشاط', [
  'الصورة اللي بترفعها بتتصغّر على جهازك وبتتخزن مع اسمك عند Supabase، وبتظهر في لوحة المتصدرين وفي ملفك الشخصي لباقي المستخدمين. تقدر تشيلها في أي وقت.',
  'بنسجّل وقت آخر نشاط ليك (إجابة في اختبار أو تحدي) عشان نطبّق قاعدة تصفير النقاط بعد الغياب.',
  'الرسائل والتنبيهات بتتخزن عند Supabase وبتظهر ليك إنت بس.',
  'التقييم والتعليق اللي بتكتبهم في «رأيك يهمنا» بيظهروا لباقي المستخدمين باسمك (من غير إيميلك). التعليقات اللي اتكتبت قبل التحديث ده ما بتظهرش. وتقدر تطلب حذف تعليقك من صاحب التطبيق.',
  'قفل التطبيق (بصمة أو PIN أو نمط) بيتخزن على جهازك بس، ومش بيتبعت لأي سيرفر.']]);

/* تشغيل أولي */
X.hdr();
if (sess()) { X.lockShow(); X.boot() }
})();
