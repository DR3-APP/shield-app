/* =====================================================================
   درع — classes.js  (أكواد الفصول بيولّدها الأدمن بس)
   1) كارت «أكواد الفصول» في لوحة الإدارة: ولّد، انسخ، ابعت واتساب، أوقف/فعّل
   2) رسائل الانضمام عند المستخدم: «تواصل مع الأدمن لو عايز كود فصل»
   لازم setup11.sql يتشغّل في Supabase. بيتحمّل بعد ext.js.
   ===================================================================== */
(function () {
'use strict';
if (typeof X === 'undefined' || !X.admTools || typeof api !== 'function') return;
const E = s => esc(String(s == null ? '' : s));
const rpc = (fn, b) => api('/rest/v1/rpc/' + fn, { m: 'POST', b: b || {} });
const C = window.CLSADM = { L: [] };
const WA = '201553803073';
const er = r => r.s == 404 ? 'شغّل setup11.sql في Supabase الأول.'
  : (r.j && r.j.message == 'forbidden') ? 'للأدمن بس.'
  : (r.j && r.j.message == 'code_exists') ? 'الكود ده موجود قبل كده.'
  : (r.j && r.j.message == 'bad_code') ? 'الكود 2 إلى 20 حرف إنجليزي أو رقم أو - أو _.'
  : 'فشل، جرّب تاني.';

function row(k) {
  return `<div class="msg" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;opacity:${k.active ? 1 : .55}">
<div style="flex:1;min-width:150px"><b dir="ltr" style="letter-spacing:.5px">${E(k.code)}</b> ${k.active ? '' : '<small style="color:var(--bad)">(موقوف)</small>'}<br><small style="color:var(--mu)">${E(k.label || 'بدون اسم')} · ${E(k.members)} عضو</small></div>
<button style="padding:6px 10px" data-c="${E(k.code)}" onclick="CLSADM.mem(this.dataset.c)" aria-label="الأعضاء">👥</button>
<button style="padding:6px 10px" data-c="${E(k.code)}" onclick="CLSADM.copy(this.dataset.c)">📋</button>
<button style="padding:6px 10px" data-c="${E(k.code)}" onclick="CLSADM.wa(this.dataset.c)">💬</button>
<button style="padding:6px 10px" data-c="${E(k.code)}" data-on="${k.active ? 0 : 1}" onclick="CLSADM.tog(this.dataset.c,this.dataset.on==1)">${k.active ? 'إيقاف' : 'تفعيل'}</button></div>`;
}
C.v = 'codes'; C.R = [];
C.draw = function () {
  const b = document.getElementById('xclsl'); if (!b) return;
  document.querySelectorAll('#xclt button').forEach(x => x.setAttribute('aria-pressed', x.dataset.v == C.v));
  const f = document.getElementById('xclf'); if (f) f.hidden = C.v != 'codes';
  if (C.v == 'rank') {
    b.innerHTML = C.R.length ? C.R.map((x, i) => `<button class="msg" style="display:flex;width:100%;gap:8px;align-items:center;text-align:right;opacity:${x.active ? 1 : .6}" data-c="${E(x.code)}" onclick="CLSADM.mem(this.dataset.c)"><span style="width:28px">${['🥇', '🥈', '🥉'][i] || (i + 1) + '.'}</span><span style="flex:1"><b dir="ltr">${E(x.code)}</b> <small style="color:var(--mu)">${E(x.label || '')}</small><br><small style="color:var(--mu)">${E(x.members)} عضو · إجمالي ${E(x.total_xp)} XP</small></span><b title="متوسط النقاط">${E(x.avg_xp)}</b></button>`).join('') + '<p class="sub">الرقم على الشمال = متوسط نقاط الفصل. اضغط على أي فصل تشوف أعضاءه.</p>' : '<div class="es"><span class="i">🏁</span>لسه مفيش فصول.</div>';
    return;
  }
  b.innerHTML = C.L.length ? C.L.map(row).join('') : '<div class="es"><span class="i">🎓</span>لسه مفيش أكواد. ولّد أول كود من فوق.</div>';
};
C.load = async function () {
  const [r, q] = await Promise.all([rpc('admin_list_class_codes'), rpc('admin_class_board')]), m = document.getElementById('xclsm');
  if (!r.ok || !Array.isArray(r.j)) { if (m) m.textContent = er(r); return }
  C.L = r.j; C.R = q.ok && Array.isArray(q.j) ? q.j : [];
  if (!q.ok && C.v == 'rank' && m) m.textContent = q.s == 404 ? 'شغّل setup12.sql في Supabase عشان الترتيب يظهر.' : er(q);
  C.draw();
};
C.view = function (v) { C.v = v; const m = document.getElementById('xclsm'); if (m) m.textContent = ''; if (v == 'rank') C.load(); else C.draw() };
C.cpl = function () { const t = (C.ML || []).map((x, i) => (i + 1) + '. ' + (x.name || 'مجهول') + ' - ' + x.xp).join('\n'); try { navigator.clipboard.writeText('فصل ' + C.MC + '\n' + t).then(() => X.toast('اتنسخت القائمة ✅')) } catch (e) { X.toast('تعذّر النسخ') } };
C.mem = async function (c) {
  C.MC = c; C.ML = [];
  X.modal(`<h2>👥 أعضاء <bdi dir="ltr">${E(c)}</bdi></h2><div id="xclm">جاري التحميل…</div><button style="width:100%;margin-top:10px" onclick="X.close()">إغلاق</button>`);
  const r = await rpc('admin_class_members', { p_code: c }), b = document.getElementById('xclm'); if (!b) return;
  if (!r.ok || !Array.isArray(r.j)) { b.textContent = r.s == 404 ? 'شغّل setup12.sql في Supabase الأول.' : er(r); return }
  C.ML = r.j; b.innerHTML = r.j.length ? r.j.map((x, i) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid var(--bd)"><span>${['🥇', '🥈', '🥉'][i] || (i + 1) + '.'} ${E(x.name || 'مجهول')}${x.hidden ? ' <small style="color:var(--mu)">(مخفي)</small>' : ''}${x.banned ? ' <small style="color:var(--bad)">(محظور)</small>' : ''}</span><b>${E(x.xp)}</b></div>`).join('') + `<p class="sub" style="margin-top:8px">${r.j.length} عضو · <button style="padding:4px 10px" onclick="CLSADM.cpl()">📋 انسخ القائمة</button></p>` : '<div class="es"><span class="i">👥</span>لسه محدش انضم للكود ده.</div>';
};
C.create = async function () {
  const lab = document.getElementById('xcln').value.trim(), cd = document.getElementById('xclc').value.trim(), m = document.getElementById('xclsm');
  if (!lab) { m.textContent = 'اكتب اسم الفصل أو الجروب الأول.'; return }
  m.textContent = 'لحظة…';
  const r = await rpc('admin_create_class_code', { p_label: lab, p_code: cd || null });
  if (!r.ok) { m.textContent = er(r); return }
  document.getElementById('xcln').value = ''; document.getElementById('xclc').value = '';
  m.innerHTML = `اتولّد الكود: <b dir="ltr">${E(r.j)}</b> ✅`;
  C.copy(r.j, true); C.load();
};
C.copy = function (c, quiet) {
  try { navigator.clipboard.writeText(c).then(() => { if (!quiet) X.toast('اتنسخ ✅') }, () => { }) } catch (e) { }
};
C.wa = function (c) {
  const t = 'كود الانضمام لفصلك في تطبيق درع: ' + c + '\nاكتبه في: الترتيب ← فصلي ← انضم\nhttps://dr3-app.github.io/shield-app/';
  window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
};
C.tog = async function (c, on) {
  const r = await rpc('admin_set_class_code_active', { p_code: c, p_active: on });
  if (!r.ok) { X.toast(er(r)); return }
  X.toast(on ? 'اتفعّل ✅' : 'اتوقف: محدش جديد هيقدر ينضم بيه'); C.load();
};

const _adm = X.admTools;
X.admTools = function () {
  _adm();
  const a = document.getElementById('xadm');
  if (!a || document.getElementById('xcls')) return;
  a.insertAdjacentHTML('afterend', `<div class="card" id="xcls"><h2>🎓 أكواد الفصول والجروبات</h2>
<p class="sub">محدش يقدر ينضم لفصل إلا بكود انت ولّدته هنا. اللي يطلب فصل أو كود بيتواصل معاك.</p>
<div class="row" id="xclt" style="margin-bottom:8px"><button data-v="codes" aria-pressed="true" onclick="CLSADM.view('codes')">🔑 الأكواد</button><button data-v="rank" aria-pressed="false" onclick="CLSADM.view('rank')">🏆 ترتيب الفصول</button></div>
<div id="xclf"><input id="xcln" type="text" maxlength="60" placeholder="اسم الفصل أو الجروب (مثال: 3/أ)" style="direction:rtl;text-align:right;margin-bottom:6px">
<input id="xclc" type="text" maxlength="20" placeholder="كود بتحدده بنفسك (اختياري، وإلا بيتولّد عشوائي)" style="margin-bottom:8px">
<button class="pri" style="width:100%" onclick="CLSADM.create()">⚙️ ولّد كود</button></div>
<p id="xclsm" class="sub" aria-live="polite"></p><div id="xclsl"></div></div>`);
  C.load();
};

/* ---- رسائل المستخدم عند الانضمام ---- */
const _fix = () => {
  const c = document.getElementById('clc'); if (!c || c.dataset.fx) return; c.dataset.fx = 1;
  if (document.getElementById('cl')) {
    const p = c.querySelector('p.sub');
    if (p) p.insertAdjacentHTML('afterend', `<p class="sub">عايز تعمل فصل أو كود لجروبك؟ <a href="https://wa.me/${WA}" target="_blank" rel="noopener" style="color:var(--ac2);font-weight:700">تواصل مع صاحب التطبيق</a>.</p>`);
  }
};
if (typeof render === 'function') {
  const _r = render;
  render = function () { _r(); setTimeout(_fix, 0); setTimeout(_fix, 400) };
}
window.addEventListener('load', () => {});
})();
