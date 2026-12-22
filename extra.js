/* درع — extra.js: اختبار قبلي/بعدي (التصحيح على السيرفر) + شهادة + تقرير الفصول + بلّغ عن نصب */
(function () {
'use strict';
const L = window.LRN; if (!L) return;
const E = L.E, rpc = (f, b) => api('/rest/v1/rpc/' + f, { m: 'POST', b: b || {} });
const err = r => !r.s ? 'مفيش اتصال بالسيرفر.' : r.s == 404 ? 'الميزة محتاجة تشغيل extra.sql في Supabase.' : E((r.j && r.j.message) || 'حصل خطأ.');
const wrap = (t, h) => `<div class="card"><h2>${t}</h2>${h}</div>`;
const btn = (t, f, c = 'pri') => `<button class="${c}" style="width:100%;margin-top:8px" onclick="${f}">${t}</button>`;
const inp = 'style="width:100%;font:inherit;padding:12px;border-radius:10px;border:1px solid var(--bd);background:var(--bg);color:var(--tx)"';
const X2 = window.X2 = {};
let box, T = null, busy = false;

async function assess(b) {
  box = b; if (T) return draw();
  b.innerHTML = wrap('📊 قيس مستواك', 'جاري التحميل…');
  const r = await rpc('assess_status'); if (!b.isConnected) return;
  if (!r.ok) { b.innerHTML = wrap('📊 قيس مستواك', err(r)); return }
  const s = r.j, pre = s.pre, post = s.post;
  let h = `<p class="sub">6 أسئلة قبل التدريب و6 بعده، والتصحيح على السيرفر. 5 من 6 في البعدي = شهادة.</p>
<p>قبل: <b>${pre == null ? '—' : pre + '/6'}</b> · بعد: <b>${post == null ? '—' : post + '/6'}</b>${pre != null && post != null ? ` · التغيّر: <b dir="ltr">${post >= pre ? '+' : ''}${Math.round((post - pre) / 6 * 100)}%</b>` : ''}</p>`;
  if (pre == null) h += btn('ابدأ الاختبار القبلي', "X2.start('pre')");
  else if (post == null || post < 5) h += btn('ابدأ الاختبار البعدي', "X2.start('post')") + '<p class="sub">اتدرّب الأول. المحاولة البعدية مرة كل 24 ساعة.</p>';
  h = wrap('📊 قيس مستواك', h);
  if (s.cert) h += wrap('🎓 شهادتك', `<p>كود التحقق: <b dir="ltr">${E(s.cert.code)}</b></p>` + btn('حمّل الشهادة', 'X2.png()'));
  X2.cert = s.cert;
  h += wrap('🔍 اتأكد من شهادة', `<input id="vc" ${inp} placeholder="كود الشهادة" dir="ltr">${btn('تحقّق', 'X2.verify()')}<p id="vr"></p>`);
  if ((store.get('me', null) || {}).admin) h += wrap('🏫 تقرير الفصول', btn('اعرض التقرير', 'X2.report()') + '<div id="rr"></div>');
  b.innerHTML = h;
}
function draw() {
  const q = T.q[T.i];
  box.innerHTML = wrap(`سؤال ${T.i + 1} من ${T.q.length}`, `<div class="msg">${E(q.msg)}</div><div class="row"><button onclick="X2.ans(true)">🎣 نصب</button><button onclick="X2.ans(false)">✅ آمنة</button></div><p id="am" class="sub"></p>`);
}
X2.start = async p => {
  const r = await rpc('assess_questions', { p_phase: p });
  if (!r.ok || !r.j || !r.j.length) { box.insertAdjacentHTML('afterbegin', wrap('تنبيه', err(r))); return }
  T = { p, q: r.j, i: 0, a: {} }; draw();
};
X2.ans = async v => {
  if (!T || busy) return;
  T.a[T.q[T.i].id] = v;
  if (T.i < T.q.length - 1) { T.i++; return draw() }
  busy = true;
  const r = await rpc('assess_submit', { p_phase: T.p, p_answers: T.a });
  busy = false;
  if (!r.ok) { const m = $('#am'); if (m) m.innerHTML = err(r) + ' دوس إجابتك تاني.'; return }
  T = null; L.done('assess'); assess(box);
};
X2.verify = async () => {
  const r = await rpc('verify_cert', { p_code: $('#vc').value.trim() });
  $('#vr').innerHTML = !r.ok ? err(r) : r.j ? `✅ شهادة صحيحة: <b>${E(r.j.name)}</b> (${E(r.j.score)}/6) بتاريخ ${E(r.j.date)}` : '❌ الكود مش موجود.';
};
X2.png = () => {
  const s = X2.cert, c = document.createElement('canvas'); c.width = 1200; c.height = 850;
  const g = c.getContext('2d'); g.fillStyle = '#0e1626'; g.fillRect(0, 0, 1200, 850);
  g.strokeStyle = '#e5b84f'; g.lineWidth = 10; g.strokeRect(30, 30, 1140, 790);
  g.textAlign = 'center'; g.direction = 'rtl';
  [['🛡️ درع', 90, 170], ['شهادة إتمام التدريب على كشف التصيد', 44, 290], [s.name, 68, 430], ['اجتاز الاختبار البعدي بنتيجة ' + s.score + '/6', 36, 540], [s.date, 30, 610], ['كود التحقق: ' + s.code, 30, 740]]
    .forEach(([t, z, y]) => { g.fillStyle = z > 50 ? '#e5b84f' : '#eef0f5'; g.font = `bold ${z}px Tahoma,sans-serif`; g.fillText(t, 600, y, 1080) });
  const a = document.createElement('a'); a.download = 'shahada.png'; a.href = c.toDataURL(); a.click();
};
X2.report = async () => {
  const r = await rpc('class_report');
  $('#rr').innerHTML = !r.ok ? err(r) : r.j.length ? r.j.map(x => `<p><b dir="ltr">${E(x.class_code)}</b> · ${E(x.cat)} · ${x.phase == 'pre' ? 'قبلي' : 'بعدي'}: غلط <b>${E(x.wrong_pct)}%</b> (${E(x.students)} طالب)</p>`).join('') : '<p class="sub">لسه مفيش فصل فيه 5 طلبة أو أكتر حلّوا الاختبار.</p>';
};

async function scam(b) {
  b.innerHTML = wrap('🚩 بلّغ عن رسالة نصب', `<p class="sub">امسح أي اسم أو رقم أو بيانات شخصية قبل ما تبعت.</p><textarea id="sr" rows="4" maxlength="500" ${inp}></textarea>${btn('ابعت البلاغ', 'X2.send()')}<p id="sm" class="sub"></p>`) + '<div id="sl"></div>';
  const r = await rpc('news_reports_list'), el = b.querySelector('#sl');
  if (r.ok && Array.isArray(r.j) && el) el.innerHTML = wrap('📥 بلاغات مستنية المراجعة', r.j.map(x => `<div class="msg">${E(x.text)}<br><button onclick="X2.ok(${Number(x.id)},this)">تمت المراجعة</button></div>`).join('') || '<p class="sub">مفيش بلاغات.</p>');
}
X2.send = async () => {
  const t = $('#sr').value.trim(), m = $('#sm');
  if (t.length < 10) { m.textContent = 'اكتب نص الرسالة (10 حروف على الأقل).'; return }
  const r = await rpc('news_report', { p_text: t, p_gov: '' });
  if (r.ok) { $('#sr').value = ''; m.textContent = 'وصل البلاغ للمشرفين، شكراً.' } else m.innerHTML = err(r);
};
X2.ok = async (id, el) => { const r = await rpc('news_report_resolve', { p_id: id }); if (r.ok) el.parentElement.remove() };

L.add('assess', { ord: 0.5, ic: '📊', t: 'قيس مستواك وخد شهادة', d: 'اختبار قبلي وبعدي بتصحيح على السيرفر', fn: assess });
L.add('scam', { ord: 20, ic: '🚩', t: 'بلّغ عن رسالة نصب', d: 'ابعت للمشرفين رسالة وصلتك', fn: scam });
// الخروج بيمسح التقدم من الجهاز، فبنحفظ نسخة لكل حساب ونرجّعها لما يدخل تاني
const KEEP = ['lrc', 'lrp', 'lrd', 'org', 'cls', 'best', 'ck', 'st', 'stk', 'fb'];
const restore = () => {
  const s = sess(); if (!s || !s.uid) return;
  const k = 'bk_' + s.uid, d = store.get(k, null); if (!d) return;
  Object.keys(d).forEach(n => store.set(n, d[n]));
  localStorage.removeItem(k);
};
// ونسخة على السيرفر، عشان التقدم يرجع حتى من جهاز تاني
let pulled = null, last = '';
const snap = () => { const d = {}; KEEP.forEach(n => { const v = store.get(n, null); if (v !== null) d[n] = v }); return d };
const uni = (a, b) => [...new Set([...(a || []), ...(b || [])])];
function merge(d) {
  Object.keys(d).forEach(n => {
    if (!KEEP.includes(n)) return;
    const v = store.get(n, null);
    if (v === null) store.set(n, d[n]);
    else if (n === 'lrc') store.set(n, uni(v, d[n]));
    else if (n === 'best') store.set(n, Math.max(v, d[n]));
    else if (n === 'lrp') { Object.keys(d[n]).forEach(k => { v[k] = uni(v[k], d[n][k]) }); store.set(n, v) }
  });
}
async function push() {
  const s = sess(); if (!s || pulled !== s.uid) return; // ما نكتبش فوق السيرفر قبل ما نقرا منه
  const d = snap(), j = JSON.stringify(d); if (j === last) return;
  const r = await api('/rest/v1/progress?on_conflict=uid', { m: 'POST', h: { Prefer: 'resolution=merge-duplicates,return=minimal' }, b: { uid: s.uid, data: d } });
  if (r.ok) last = j;
}
let pulling = false;
async function pull() {
  const s = sess(); if (!s || pulled === s.uid || pulling) return;
  pulling = true;
  const r = await api('/rest/v1/progress?uid=eq.' + s.uid + '&select=data');
  pulling = false;
  if (!r.ok || !Array.isArray(r.j) || (sess() || {}).uid !== s.uid) return;
  const before = JSON.stringify(snap());
  if (r.j[0]) merge(r.j[0].data);
  pulled = s.uid;
  if (JSON.stringify(snap()) !== before && ['home', 'learn', 'ck', 'board'].includes(tab)) render();
  push();
}
setInterval(() => { pull(); push() }, 15000);
document.addEventListener('visibilitychange', () => { if (document.hidden) push() });
const _lo = logout; logout = async function () {
  try { await push() } catch (e) { }
  pulled = null; last = '';
  const s = sess();
  if (s && s.uid) { const d = {}; KEEP.forEach(n => { const v = store.get(n, null); if (v !== null) d[n] = v }); store.set('bk_' + s.uid, d) }
  T = null; X2.cert = null; await _lo();
};
const _rn = render; render = function () { restore(); _rn(); pull() };
restore(); pull();
})();
