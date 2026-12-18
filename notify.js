/* notify.js — تنبيهات على الجهاز (تحدي يومي + رسائل الإدارة). يتحمّل بعد xpguard.js */
(function () {
  const SUP = 'Notification' in window && 'serviceWorker' in navigator;
  const on = () => SUP && Notification.permission === 'granted' && store.get('ntf', true) !== false;
  const today = () => Math.floor(Date.now() / 864e5);

  async function show(title, body, tag) {
    try {
      const reg = await navigator.serviceWorker.ready;
      await reg.showNotification(title, { body, tag, icon: 'icon-192.png', badge: 'icon-192.png', dir: 'rtl', lang: 'ar', data: { url: 'app.html' } });
    } catch (e) {}
  }
  // حالة بتتخزن في الكاش عشان الـ service worker يقراها لما التطبيق مقفول
  async function syncState() {
    try {
      const s = store.get('dly', null);
      const c = await caches.open('dir3-state');
      await c.put('state', new Response(JSON.stringify({ enabled: on(), done: s && s.d || 0, noted: store.get('ntd', 0) })));
    } catch (e) {}
  }
  async function check() {
    if (!on() || !store.get('me', null)) return;
    const d = today(), s = store.get('dly', null), done = s && s.d == d, noted = store.get('ntd', 0);
    const h = new Date().getHours();
    if (!done && noted != d && h >= 8) {
      store.set('ntd', d);
      await show('🔥 التحدي اليومي جاهز', 'أسئلة جديدة وسؤال بونص مستنيينك. حافظ على سلسلتك!', 'daily');
    } else if (!done && h >= 19 && store.get('ntr', 0) != d) {
      store.set('ntr', d);
      await show('⏰ نسيت التحدي اليومي؟', 'لسه ماخلّصتش تحدي النهارده. دقايق وتخلّصه.', 'daily-r');
    }
    // رسائل الإدارة الجديدة
    if (typeof sess === 'function' && sess()) {
      const r = await api('/rest/v1/notifications?select=id,kind,text,read&read=eq.false&order=id.desc&limit=10');
      if (r.ok && Array.isArray(r.j)) {
        const last = store.get('nid', 0), fresh = r.j.filter(x => x.id > last).reverse();
        if (fresh.length) {
          store.set('nid', Math.max(...fresh.map(x => x.id)));
          if (last) for (const m of fresh.slice(-3)) await show('🛡️ درع', String(m.text || '').slice(0, 140), 'n' + m.id);
        }
      }
    }
    syncState();
  }
  async function enable() {
    if (!SUP) { X.toast('متصفحك مش بيدعم التنبيهات.'); return }
    const p = await Notification.requestPermission();
    if (p === 'granted') {
      store.set('ntf', true); X.toast('التنبيهات اتفعّلت ✅');
      show('🛡️ درع', 'تمام! هنفكّرك بالتحدي اليومي ونوصلك الأخبار.', 'welcome');
      try { const reg = await navigator.serviceWorker.ready; if (reg.periodicSync) await reg.periodicSync.register('dir-check', { minInterval: 12 * 36e5 }) } catch (e) {}
      check();
    } else X.toast('التنبيهات متقفولة. فعّلها من إعدادات المتصفح للموقع.');
    refreshUi();
  }
  function disable() { store.set('ntf', false); syncState(); X.toast('التنبيهات اتقفلت.'); refreshUi() }

  function card() {
    if (!SUP) return '';
    const g = Notification.permission === 'granted' && store.get('ntf', true) !== false;
    if (Notification.permission === 'denied') return '<div class="card" id="ntc"><h2>🔔 التنبيهات</h2><p class="sub">متقفولة من المتصفح. فعّلها من إعدادات الموقع.</p></div>';
    return `<div class="card" id="ntc"><h2>🔔 التنبيهات</h2><p class="sub">${g ? 'شغّالة: هنفكّرك بالتحدي اليومي ونوصلك رسايل الإدارة.' : 'فعّل التنبيهات عشان نفكّرك بالتحدي اليومي ونوصلك الأخبار.'}</p><button class="${g ? '' : 'pri'}" onclick="X.ntf.${g ? 'disable' : 'enable'}()">${g ? 'إيقاف التنبيهات' : 'تفعيل التنبيهات'}</button></div>`;
  }
  function refreshUi() { const o = document.getElementById('ntc'); if (o) o.outerHTML = card() }
  X.ntf = { enable, disable, check };

  const _r = render;
  render = function () {
    _r.apply(this, arguments);
    if ((tab === 'home' || tab === 'me') && store.get('me', null)) {
      const a = document.getElementById('app'), c = card();
      if (a && c && !document.getElementById('ntc')) a.insertAdjacentHTML('beforeend', c);
    }
    check();
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check() });
  setInterval(check, 6e4);
  setTimeout(check, 3000);
  if (SUP) navigator.serviceWorker.addEventListener('message', e => { if (e.data === 'open-daily' && typeof go === 'function') go('daily') });
})();
