-- درع — setup11: قفل تعديل النقاط المباشر.
-- !! ما يتشغّلش غير بعد ما نسخة التطبيق الجديدة (feature/server-xp) تتدمج وتشتغل عند المستخدمين،
-- !! لأن النسخة القديمة بتبعت xp من المتصفح وهتتوقف.
revoke update (xp) on public.profiles from authenticated;
notify pgrst, 'reload schema';
