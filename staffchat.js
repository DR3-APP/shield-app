/* =====================================================================
   درع — staffchat.js  (غرفة الأدمن والمشرفين)
   تبويب «غرفة الإدارة» بيظهر للأدمن والمشرفين بس. محتاج setup8.sql.
   بيتحمّل بعد mod.js.
   ===================================================================== */
(function () {
'use strict';
const S = window.STAFF = { msgs: [], last: 0, timer: null, busy: false };
const meNow = () => store.get('me', null) || {};
const isStaff = () => { const m = meNow(); return !!(m.admin || m.mod) };
const rpc = (fn, b) => api('/rest/v1/rpc/' + fn, { m: 'POST', b: b || {} });

const _aat = addAdminTab;
addAdminTab = function () {
  _aat();
  const i = TABS.findIndex(t => t[0] == 'staff');
  if (isStaff()) { if (i < 0) TABS.push(['staff', '💬', 'غرفة الإدارة']) }
  else if (i >= 0) TABS.splice(i, 1);
};
const _logout = logout;
logout = async function () {
  stop(); S.msgs = []; S.last = 0;
  const i = TABS.findIndex(t => t[0] == 'staff'); if (i >= 0) TABS.splice(i, 1);
  await _logout();
};
const _render = render;
render = function () {
  if (tab != 'staff') stop();
  if (sess() && tab == 'staff') {
    if (!isStaff()) { tab = 'home'; _render(); return }
    X.hdr(); nav(); open_(); scrollTo(0, 0); return;
  }
  _render();
};
function stop() { if (S.timer) { clearInterval(S.timer); S.timer = null } }
function fmt(t) { try { return new Date(t).toLocaleString('ar-EG', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' }) } catch (e) { return '' } }
function err(r) {
  return r.s == 404 ? 'محتاج الأدمن يشغّل setup8.sql في Supabase.'
    : (r.j && r.j.message == 'forbidden') ? 'الغرفة دي للأدمن والمشرفين بس.'
    : (r.j && r.j.message) ? r.j.message : 'فشل الاتصال';
}
async function open_() {
  $('#app').innerHTML = `<h1>💬 غرفة الإدارة</h1>
<div class="card"><p class="sub" style="margin:0">مكان خاص بالأدمن والمشرفين بس. المستخدمين العاديين مش بيشوفوه. الرسايل بتتحدّث لوحدها.</p></div>
<div class="card"><div id="sc" style="max-height:55vh;overflow-y:auto;padding:4px 2px">جاري التحميل…</div>
<textarea id="sci" rows="2" maxlength="1000" placeholder="اكتب رسالة للإدارة" style="width:100%;font:inherit;padding:10px;border-radius:10px;border:1px solid var(--bd);background:var(--bg);color:var(--tx);margin-top:8px"></textarea>
<div class="row" style="margin-top:6px"><button class="pri" onclick="STAFF.send()">إرسال</button></div><p id="scm" class="sub"></p></div>`;
  S.msgs = []; S.last = 0;
  await poll(true);
  stop(); S.timer = setInterval(() => { if (tab == 'staff' && !document.hidden) poll(false); else if (tab != 'staff') stop() }, 5000);
}
async function poll(first) {
  if (S.busy) return; S.busy = true;
  const r = await rpc('staff_chat_list', { p_after: first ? 0 : S.last });
  S.busy = false;
  if (tab != 'staff') return;
  if (!r.ok || !Array.isArray(r.j)) { if (first) { const e = $('#sc'); if (e) e.textContent = err(r) } return }
  if (first) S.msgs = r.j;
  else if (r.j.length) S.msgs = S.msgs.concat(r.j);
  else return;
  S.last = S.msgs.length ? S.msgs[S.msgs.length - 1].id : 0;
  draw();
}
function draw() {
  const el = $('#sc'); if (!el) return;
  const s = sess(), mine = s && s.uid, adm = !!meNow().admin;
  const nearEnd = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  el.innerHTML = S.msgs.length ? S.msgs.map(m => {
    const own = m.uid == mine, can = own || adm;
    return `<div class="msg" style="${own ? 'border-color:var(--ac2)' : ''}"><b style="color:var(--ac2)">${esc(m.name || 'مجهول')}${m.is_admin ? ' 👑' : ' 🛂'}</b> <span class="sub">${fmt(m.created_at)}</span><br>${esc(m.text).replace(/\n/g, '<br>')}${can ? ` <button onclick="STAFF.del(${Number(m.id)})" style="font-size:12px">حذف</button>` : ''}</div>`;
  }).join('') : '<p class="sub">لسه مفيش رسايل. ابدأ الكلام 👋</p>';
  if (nearEnd || S.msgs.length) el.scrollTop = el.scrollHeight;
}
S.send = async function () {
  const i = $('#sci'), t = (i && i.value || '').trim(); if (!t) return;
  const r = await rpc('staff_chat_send', { p_text: t });
  if (r.ok) { i.value = ''; await poll(false) }
  else { const e = $('#scm'); if (e) e.textContent = err(r) }
};
S.del = async function (id) {
  const r = await rpc('staff_chat_delete', { p_id: id });
  if (r.ok) { S.msgs = S.msgs.filter(m => m.id != id); draw() }
  else { const e = $('#scm'); if (e) e.textContent = err(r) }
};
if (sess()) { try { addAdminTab() } catch (e) {} }
})();
