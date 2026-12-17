/* =====================================================================
   درع — news.js  («أخبار وشائعات مصر»)
   الأدمن والمشرفين بينشروا حالة الخبر (شائعة/صحيح/مضلل/قيد التحقق) ومعاها المصدر.
   المستخدمين بيشوفوا ويبلّغوا عن شائعة. محتاج setup9.sql. بيتحمّل بعد staffchat.js.
   ===================================================================== */
(function () {
'use strict';
const N = window.NEWS = { items: [], reps: [], gov: '', vd: '', ok: true };
const rpc = (fn, b) => api('/rest/v1/rpc/' + fn, { m: 'POST', b: b || {} });
const meNow = () => store.get('me', null) || {};
const isStaff = () => { const m = meNow(); return !!(m.admin || m.mod) };
const GOVS = ['القاهرة','الجيزة','الإسكندرية','القليوبية','الشرقية','الدقهلية','الغربية','المنوفية','كفر الشيخ','البحيرة','دمياط','بورسعيد','الإسماعيلية','السويس','شمال سيناء','جنوب سيناء','الفيوم','بني سويف','المنيا','أسيوط','سوهاج','قنا','الأقصر','أسوان','البحر الأحمر','الوادي الجديد','مطروح'];
const VD = { fake: ['❌', 'شائعة', '#e5484d'], true: ['✅', 'صحيح', '#30a46c'], misleading: ['⚠️', 'مضلل', '#f5a524'], checking: ['🔍', 'قيد التحقق', '#6e8eff'] };
const goptions = sel => '<option value="">' + (sel === 'f' ? 'كل المحافظات' : 'كل الجمهورية / غير محدد') + '</option>' + GOVS.map(g => `<option>${g}</option>`).join('');
const fld = 'width:100%;font:inherit;padding:10px;border-radius:10px;border:1px solid var(--bd);background:var(--bg);color:var(--tx);margin-top:6px';
const err = r => r.s == 404 ? 'محتاج الأدمن يشغّل setup9.sql في Supabase.' : (r.j && r.j.message == 'forbidden') ? 'مالكش صلاحية.' : (r.j && r.j.message) ? r.j.message : 'فشل الاتصال';
const say = t => { const e = $('#nm'); if (e) e.textContent = t; if (window.X && X.toast) X.toast(t) };
const fmt = t => { try { return new Date(t).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }) } catch (e) { return '' } };

/* كارت في الرئيسية */
const _home = home;
home = function () {
  _home();
  const a = $('#app'); if (!a) return;
  a.insertAdjacentHTML('afterbegin', `<div class="card" style="cursor:pointer" onclick="go('news')"><h2>📰 أخبار وشائعات مصر</h2><p class="sub" style="margin:0">اتأكد من أي خبر قبل ما تصدّقه أو تشاركه: إجازات، قرارات، أخبار متداولة. اضغط للدخول.</p></div>`);
};
const _render = render;
render = function () {
  if (sess() && tab == 'news') { X.hdr(); nav(); page(); scrollTo(0, 0); return }
  _render();
};

async function page() {
  const A = $('#app');
  A.innerHTML = '<h1>📰 أخبار وشائعات مصر</h1><div class="card">جاري التحميل…</div>';
  const [r, q] = await Promise.all([rpc('news_list'), isStaff() ? rpc('news_reports_list') : Promise.resolve(null)]);
  if (tab != 'news') return;
  if (!r.ok || !Array.isArray(r.j)) { A.innerHTML = `<h1>📰 أخبار وشائعات مصر</h1><div class="card">${esc(err(r))}</div>`; return }
  N.items = r.j; N.reps = q && q.ok && Array.isArray(q.j) ? q.j : [];
  draw();
}
function draw() {
  const st = isStaff();
  $('#app').innerHTML = `<h1>📰 أخبار وشائعات مصر</h1>
<div class="card"><p class="sub" style="margin:0">كل خبر هنا بتراجعه إدارة التطبيق وعليه حالته ومصدره لو موجود. لما توصلك رسالة أو إعلان مش متأكد منه، دوّر هنا وبلّغ عنه. للتأكيد النهائي ارجع للمصدر الرسمي (مجلس الوزراء، الوزارة أو المحافظة المعنية).</p><p id="nm" class="sub"></p></div>
<div class="card"><div class="row"><select id="nf" onchange="NEWS.f()" style="${fld}">${goptions('f')}</select><select id="nv" onchange="NEWS.f()" style="${fld}"><option value="">كل الحالات</option>${Object.keys(VD).map(k => `<option value="${k}">${VD[k][0]} ${VD[k][1]}</option>`).join('')}</select></div></div>
<div id="nl"></div>
<div class="card"><h2>📣 سمعت شائعة؟ بلّغ عنها</h2><textarea id="rt" rows="3" maxlength="600" placeholder="اكتب الخبر اللي وصلك زي ما وصلك (10 حروف على الأقل). ما تكتبش بيانات شخصية." style="${fld}"></textarea><select id="rg" style="${fld}">${goptions('r')}</select><button class="pri" style="width:100%;margin-top:8px" onclick="NEWS.report()">إرسال البلاغ للإدارة</button></div>
${st ? staffUI() : ''}`;
  const f = $('#nf'), v = $('#nv'); if (f) f.value = N.gov; if (v) v.value = N.vd;
  list();
}
function staffUI() {
  return `<div class="card"><h2>🛂 نشر خبر (للإدارة)</h2>
<input id="pt" type="text" maxlength="150" placeholder="عنوان الخبر، مثال: تعطيل الدراسة في محافظة كذا" style="${fld};direction:rtl;text-align:right">
<textarea id="pb" rows="3" maxlength="1500" placeholder="التوضيح والحقيقة (اختياري)" style="${fld}"></textarea>
<select id="pv" style="${fld}">${Object.keys(VD).map(k => `<option value="${k}">${VD[k][0]} ${VD[k][1]}</option>`).join('')}</select>
<select id="pg" style="${fld}">${goptions('p')}</select>
<input id="pu" type="url" dir="ltr" maxlength="300" placeholder="رابط المصدر (اختياري، لازم يبدأ بـ https)" style="${fld}">
<button class="pri" style="width:100%;margin-top:8px" onclick="NEWS.post()">نشر</button></div>
<div class="card"><h2>📥 بلاغات المستخدمين (${N.reps.length})</h2>${N.reps.length ? N.reps.map((x, i) => `<div class="msg">${x.governorate ? '<b>' + esc(x.governorate) + '</b> · ' : ''}<span class="sub">${fmt(x.created_at)}</span><br>${esc(x.text)}<br><div class="row" style="margin-top:6px"><button onclick="NEWS.use(${i})">حوّله لخبر</button><button onclick="NEWS.done(${i})">تم</button></div></div>`).join('') : '<p class="sub">مفيش بلاغات جديدة.</p>'}</div>`;
}
function list() {
  const el = $('#nl'); if (!el) return;
  const st = isStaff(), me = sess(), adm = !!meNow().admin;
  const rows = N.items.filter(x => (!N.gov || x.governorate == N.gov) && (!N.vd || x.verdict == N.vd));
  el.innerHTML = rows.length ? rows.map(x => {
    const v = VD[x.verdict] || VD.checking, ok = x.source_url && /^https?:\/\//i.test(x.source_url);
    return `<div class="card" style="border-right:4px solid ${v[2]}"><b style="color:${v[2]}">${v[0]} ${v[1]}</b>${x.governorate ? ' · ' + esc(x.governorate) : ''} <span class="sub">· ${fmt(x.created_at)}</span>
<h2 style="margin:6px 0">${esc(x.title)}</h2>${x.body ? `<p style="margin:4px 0">${esc(x.body).replace(/\n/g, '<br>')}</p>` : ''}
${ok ? `<p style="margin:6px 0"><a href="${esc(x.source_url)}" target="_blank" rel="noopener noreferrer">🔗 المصدر</a></p>` : ''}
${st ? `<button onclick="NEWS.del(${Number(x.id)})" style="font-size:12px">حذف</button>` : ''}</div>`;
  }).join('') : '<div class="card"><p class="sub" style="margin:0">مفيش أخبار بالفلتر ده دلوقتي.</p></div>';
}
N.f = () => { N.gov = $('#nf').value; N.vd = $('#nv').value; list() };
N.report = async function () {
  const t = ($('#rt').value || '').trim(); if (t.length < 10) { say('اكتب الخبر بوضوح أكتر (10 حروف على الأقل).'); return }
  const r = await rpc('news_report', { p_text: t, p_gov: $('#rg').value });
  if (r.ok) { $('#rt').value = ''; say('وصل البلاغ للإدارة ✅ شكراً.') } else say(err(r));
};
N.post = async function () {
  const t = ($('#pt').value || '').trim(); if (t.length < 3) { say('اكتب عنوان الخبر.'); return }
  const u = ($('#pu').value || '').trim();
  if (u && !/^https?:\/\//i.test(u)) { say('الرابط لازم يبدأ بـ https://'); return }
  const r = await rpc('news_post', { p_title: t, p_body: $('#pb').value, p_verdict: $('#pv').value, p_gov: $('#pg').value, p_url: u });
  if (r.ok) { say('اتنشر ✅'); page() } else say(err(r));
};
N.del = async function (id) {
  const r = await rpc('news_delete', { p_id: id });
  if (r.ok) { N.items = N.items.filter(x => x.id != id); list(); say('اتحذف (لو كان خبرك أو انت أدمن).'); page() } else say(err(r));
};
N.use = function (i) { const x = N.reps[i]; if (!x) return; $('#pt').value = x.text.slice(0, 150); if (x.governorate) $('#pg').value = x.governorate; $('#pt').scrollIntoView({ behavior: 'smooth' }) };
N.done = async function (i) {
  const x = N.reps[i]; if (!x) return;
  const r = await rpc('news_report_resolve', { p_id: x.id });
  if (r.ok) { N.reps.splice(i, 1); draw() } else say(err(r));
};
})();
