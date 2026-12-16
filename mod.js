/* =====================================================================
   درع — mod.js  (المشرف المحدود)
   الأدمن يرقّي مستخدم لمشرف من «لوحة الإدارة > المستخدمين».
   المشرف بيشوف تبويب «الإشراف» وبصلاحيات محدودة (مفيش حظر ولا حذف ولا نقاط).
   لازم setup7.sql يكون اتشغّل في Supabase. بيتحمّل بعد features.js.
   ===================================================================== */
(function () {
'use strict';
const mrpc = (fn, b) => api('/rest/v1/rpc/' + fn, { m: 'POST', b: b || {} });
const RXU = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const M = window.MOD = { U: [], F: [], q: '', modsOk: false };
const meNow = () => store.get('me', null) || {};
const err = r => r.s == 404 ? 'محتاج الأدمن يشغّل setup7.sql في Supabase.'
  : (r.j && r.j.message == 'forbidden') ? 'مالكش صلاحية للإجراء ده.'
  : (r.j && r.j.message) ? r.j.message : (X.err ? X.err(r) : 'فشل');

/* ---- 1) معرفة هل المستخدم مشرف، وإظهار التبويب ---- */
const _loadMe = loadMe;
loadMe = async function () {
  await _loadMe();
  const s = sess(); if (!s) return;
  const r = await api('/rest/v1/profiles?id=eq.' + s.uid + '&select=is_mod');
  const me = meNow(); me.mod = !!(r.ok && r.j && r.j[0] && r.j[0].is_mod); store.set('me', me);
  addAdminTab();
  if (X.hdr) X.hdr();
};
const _aat = addAdminTab;
addAdminTab = function () {
  _aat();
  const me = meNow(), i = TABS.findIndex(t => t[0] == 'mod');
  if (me.mod && !me.admin) { if (i < 0) TABS.push(['mod', '🛂', 'الإشراف']) }
  else if (i >= 0) TABS.splice(i, 1);
};
const _logout = logout;
logout = async function () {
  const i = TABS.findIndex(t => t[0] == 'mod'); if (i >= 0) TABS.splice(i, 1);
  await _logout();
};
const _acct = acct;
acct = function () { const h = _acct(); const me = meNow(); return me.mod && !me.admin ? h.replace('</b>', '</b> · مشرف') : h };

/* ---- 2) تبويب الإشراف ---- */
const _render = render;
render = function () {
  if (sess() && tab == 'mod') {
    const me = meNow();
    if (!me.mod && !me.admin) { tab = 'home'; _render(); return }
    X.hdr(); nav(); modPanel(); scrollTo(0, 0); return;
  }
  _render();
};
async function modPanel() {
  const A = $('#app');
  A.innerHTML = '<h1>🛂 لوحة الإشراف</h1><div class="card">جاري التحميل…</div>';
  const [u, f] = await Promise.all([mrpc('mod_list_users'), mrpc('mod_list_feedback')]);
  if (tab != 'mod') return;
  if (!u.ok || !Array.isArray(u.j)) { A.innerHTML = `<h1>🛂 لوحة الإشراف</h1><div class="card">${esc(err(u))}</div>`; return }
  M.U = u.j; M.F = Array.isArray(f.j) ? f.j : []; modDraw();
}
function modDraw() {
  $('#app').innerHTML = `<h1>🛂 لوحة الإشراف</h1>
<div class="card"><h2>صلاحياتك</h2>
<p style="margin:4px 0">✅ تشوف المستخدمين ونقاطهم · ✅ تبعت رسالة لمستخدم · ✅ تخفي/تظهر اسم من اللوحة · ✅ تمسح تعليق مسيء.</p>
<p class="sub" style="margin:6px 0 0">❌ مفيش حظر أو حذف حسابات · ❌ تعديل النقاط · ❌ رسالة أو إعلان للكل · ❌ إيميلات المستخدمين · ❌ ترقية مشرفين. دي للأدمن بس.</p>
<p id="mmsg" class="sub"></p></div>
<div class="card"><h2>👥 المستخدمين (${M.U.length})</h2><input type="text" placeholder="ابحث بالاسم" value="${esc(M.q)}" oninput="MOD.search(this.value)" style="direction:rtl;text-align:right;margin-bottom:8px"><div id="mul"></div></div>
<div class="card"><h2>آراء المستخدمين</h2>${M.F.length ? M.F.map((x, i) => `<div class="msg"><b style="color:var(--ac2)">${'★'.repeat(x.rating)}${'☆'.repeat(5 - x.rating)}</b> ${esc(x.name || '')}<br>${esc(x.comment || '')}<br><button onclick="MOD.delFb(${i})">حذف التعليق</button></div>`).join('') : '<p class="sub">لسه مفيش آراء.</p>'}</div>`;
  modList();
}
function modList() {
  const q = M.q.trim().toLowerCase(), el = $('#mul'); if (!el) return;
  const rows = [];
  M.U.forEach((x, i) => { if (!q || (x.name || '').toLowerCase().includes(q)) rows.push([x, i]) });
  el.innerHTML = rows.slice(0, 100).map(([x, i]) => {
    const staff = x.is_admin || x.is_mod;
    return `<details><summary>${esc(x.name || 'مجهول')} · <b>${x.xp}</b>${x.is_admin ? ' 👑' : x.is_mod ? ' 🛂' : ''}${x.hidden ? ' 🙈' : ''}${x.banned ? ' ⛔' : ''}</summary>
<textarea id="mm${i}" rows="2" maxlength="500" placeholder="رسالة للمستخدم ده" style="width:100%;font:inherit;padding:10px;border-radius:10px;border:1px solid var(--bd);background:var(--bg);color:var(--tx);margin-top:8px"></textarea>
<div class="row" style="margin-top:6px"><button onclick="MOD.send(${i})">✉️ إرسال</button>${staff ? '' : `<button onclick="MOD.hide(${i})">${x.hidden ? 'إظهار في اللوحة' : 'إخفاء من اللوحة'}</button>`}</div></details>`;
  }).join('') || '<p class="sub">مفيش نتائج.</p>';
}
const say = t => { const e = $('#mmsg'); if (e) e.textContent = t; if (window.X && X.toast) X.toast(t) };
M.search = v => { M.q = v; modList() };
M.send = async function (i) {
  const u = M.U[i], t = (($('#mm' + i) || {}).value || '').trim();
  if (!u || !RXU.test(u.id) || !t) return;
  const r = await mrpc('mod_send_message', { p_uid: u.id, p_text: t });
  if (r.ok) { $('#mm' + i).value = ''; say('الرسالة اتبعتت ✅') } else say(err(r));
};
M.hide = async function (i) {
  const u = M.U[i]; if (!u || !RXU.test(u.id)) return;
  const r = await mrpc('mod_set_hidden', { p_uid: u.id, p_hidden: !u.hidden });
  if (r.ok) { u.hidden = !u.hidden; modList(); say(u.hidden ? 'اتخفى من اللوحة.' : 'اتظهر في اللوحة.') } else say(err(r));
};
M.delFb = async function (i) {
  const f = M.F[i]; if (!f) return;
  const r = await mrpc('mod_delete_feedback', { p_id: f.id });
  if (r.ok) { M.F.splice(i, 1); modDraw(); say('اتمسح التعليق.') } else say(err(r));
};

/* ---- 3) من لوحة الأدمن: ترقية/إلغاء مشرف ---- */
const _admin = admin;
admin = async function () {
  await _admin();
  if (typeof AU === 'undefined' || !AU.length || tab != 'admin') return;
  const r = await api('/rest/v1/profiles?select=id&is_mod=eq.true');
  if (r.ok && Array.isArray(r.j)) {
    const s = new Set(r.j.map(x => x.id)); AU.forEach(x => x.is_mod = s.has(x.id)); M.modsOk = true; adminList();
  }
};
const _al = adminList;
adminList = function () {
  _al();
  if (!M.modsOk) return;
  document.querySelectorAll('#ul details').forEach(d => {
    const inp = d.querySelector('input[id^="x"]'); if (!inp) return;
    const id = inp.id.slice(1); if (!RXU.test(id)) return;
    const u = uOf(id); if (!u) return;
    if (u.is_mod) { const sm = d.querySelector('summary'); if (sm) sm.insertAdjacentHTML('beforeend', ' 🛂') }
    d.insertAdjacentHTML('beforeend', `<div class="row" style="margin-top:8px"><button onclick="MOD.toggle('${id}')">${u.is_mod ? '🛂 إلغاء صلاحية المشرف' : '🛂 ترقية لمشرف (صلاحيات محدودة)'}</button></div>`);
  });
};
M.toggle = function (id) {
  const u = uOf(id); if (!u || !RXU.test(id)) return;
  const on = !u.is_mod;
  X.modal(`<h2>${on ? 'ترقية لمشرف' : 'إلغاء الإشراف'}</h2>
<p><b>${esc(u.name || 'المستخدم')}</b></p>
${on ? '<p>هيقدر: يشوف المستخدمين، يبعت رسايل لمستخدم، يخفي اسم من اللوحة، يمسح تعليق.<br>مش هيقدر: يحظر، يحذف، يعدّل نقاط، رسالة للكل، إعلانات، إيميلات، ترقية حد.</p>' : '<p>هيرجع مستخدم عادي.</p>'}
<div class="row"><button class="pri" onclick="MOD.toggle2('${id}',${on})">تأكيد</button><button onclick="X.close()">إلغاء</button></div>`);
};
M.toggle2 = async function (id, on) {
  X.close();
  const r = await mrpc('admin_set_mod', { p_uid: id, p_on: on });
  if (r.ok) { const u = uOf(id); if (u) u.is_mod = on; if (typeof adminDraw == 'function') adminDraw(); X.toast(on ? 'اتعيّن مشرف ✅' : 'اتلغت صلاحية الإشراف.') }
  else X.toast(err(r));
};
})();
