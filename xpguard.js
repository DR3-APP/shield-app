/* =====================================================================
   درع — xpguard.js
   النقاط بقت بتتحسب عند السيرفر: كل زيادة بتروح لدالة add_xp (setup9.sql)
   بقيم وحدود ثابتة، والسيرفر بيرجّع الرصيد الحقيقي. تعديل الجهاز لوحده ما بيأثرش.
   بيتحمّل آخر ملف (بعد staffchat.js).
   ===================================================================== */
(function () {
'use strict';
let chain = Promise.resolve(), warned = false;

addXp = function (n) {
  const d = Math.round(+n) || 0;
  if (d <= 0) return;
  store.set('xp', store.get('xp', 0) + d);            // عرض فوري، والسيرفر هو اللي بيحسم
  if (!sess()) return;
  chain = chain.then(async () => {
    const r = await api('/rest/v1/rpc/add_xp', { m: 'POST', b: { p_delta: d } });
    if (r.ok && typeof r.j === 'number') store.set('xp', r.j);
    else if (r.s == 404 && !warned) { warned = true; if (window.X) X.toast('النقاط محتاجة تشغيل setup9.sql في Supabase.') }
  }).catch(() => { });
};

// القديمة كانت بتبعت الرصيد كله من الجهاز. اتقفلت.
lbSend = async function () { };
})();
