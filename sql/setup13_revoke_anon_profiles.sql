-- درع — setup13 (اتطبّق على Supabase بتاريخ 2026-12-17)
-- الزائر غير المسجّل ما بقاش يقدر يقرأ جدول profiles. كل قراءات التطبيق له بتحصل بعد تسجيل الدخول.
revoke all on public.profiles from anon;
notify pgrst, 'reload schema';
