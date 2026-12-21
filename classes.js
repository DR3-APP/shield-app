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
<button style="padding:6px 10px" data-c="${E(k.code)}" onclick="CLSADM.copy(this.dataset.c)">📋</button>
<button style="padding:6px 10px" data-c="${E(k.code)}" onclick="CLSADM.wa(this.dataset.c)">💬</button>
<button style="padding:6px 10px" data-c="${E(k.code)}" data-on="${k.active ? 0 : 1}" onclick="CLSADM.tog(this.dataset.c,this.dataset.on==1)">${k.active ? 'إيقاف' : 'تفعيل'}</button></div>`;
}
C.draw = function () {
  const b = document.getElementById('xclsl'); if (!b) return;
  b.innerHTML = C.L.length ? C.L.map(row).join('') : '<p class="sub">لسه مفيش أكواد.</p>';
};
C.load = async function () {
  const r = await rpc('admin_list_class_codes'), m = document.getElementById('xclsm');
  if (!r.ok || !Array.isArray(r.j)) { if (m) m.textContent = er(r); return }
  C.L = r.j; C.draw();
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
<input id="xcln" type="text" maxlength="60" placeholder="اسم الفصل أو الجروب (مثال: 3/أ)" style="direction:rtl;text-align:right;margin-bottom:6px">
<input id="xclc" type="text" maxlength="20" placeholder="كود بتحدده بنفسك (اختياري، وإلا بيتولّد عشوائي)" style="margin-bottom:8px">
<button class="pri" style="width:100%" onclick="CLSADM.create()">⚙️ ولّد كود</button>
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
