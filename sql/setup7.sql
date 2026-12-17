-- =====================================================================
-- setup7.sql — المشرف المحدود (Moderator)
-- شغّله في Supabase > SQL Editor (مرة واحدة) بعد setup4/5/6.
-- المشرف يقدر: يشوف المستخدمين، يبعت رسالة، يخفي/يظهر اسم في اللوحة، يمسح تعليق.
-- المشرف ما يقدرش: يحظر، يحذف حسابات، يعدّل النقاط، رسالة للكل، إعلانات،
--                  يشوف إيميلات، يرقّي حد لمشرف.
-- =====================================================================

alter table public.profiles add column if not exists is_mod boolean not null default false;

-- 1) حماية: ما حدّش يرقّي نفسه من الـ API. التغيير بيتم بس من الدوال تحت.
create or replace function public.guard_is_mod() returns trigger
language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    if current_user in ('authenticated', 'anon') then new.is_mod := false; end if;
  elsif new.is_mod is distinct from old.is_mod and current_user in ('authenticated', 'anon') then
    raise exception 'forbidden';
  end if;
  return new;
end $$;

drop trigger if exists trg_guard_is_mod on public.profiles;
create trigger trg_guard_is_mod before insert or update on public.profiles
  for each row execute function public.guard_is_mod();

-- 2) دوال مساعدة داخلية
create or replace function public.s7_is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false)
$$;

create or replace function public.s7_is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin or is_mod from public.profiles where id = auth.uid()), false)
$$;

-- بتبعت إشعار للمستخدم. بتكتشف اسم عمود المستخدم في جدول notifications لوحدها.
create or replace function public.s7_notify(p_uid uuid, p_kind text, p_text text) returns void
language plpgsql security definer set search_path = public as $$
declare col text;
begin
  select column_name into col from information_schema.columns
   where table_schema = 'public' and table_name = 'notifications'
     and column_name in ('user_id', 'uid', 'to_user', 'recipient')
   order by (column_name = 'user_id') desc limit 1;
  if col is null then raise exception 'notifications: مش لاقي عمود المستخدم، عدّل s7_notify'; end if;
  execute format('insert into public.notifications(%I, kind, text) values ($1, $2, $3)', col)
    using p_uid, p_kind, p_text;
end $$;

-- 3) ترقية/إلغاء مشرف (أدمن فقط)
create or replace function public.admin_set_mod(p_uid uuid, p_on boolean) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not public.s7_is_admin() then raise exception 'forbidden'; end if;
  update public.profiles set is_mod = p_on where id = p_uid and coalesce(is_admin, false) = false;
  if not found then raise exception 'مش لاقي المستخدم أو هو أدمن'; end if;
  begin
    perform public.s7_notify(p_uid, 'info',
      case when p_on then 'تم تعيينك مشرفاً في درع. هتلاقي تبويب «الإشراف» في القائمة.'
           else 'تم إنهاء صلاحيات الإشراف الخاصة بك.' end);
  exception when others then null; -- الإشعار اختياري
  end;
  return p_on;
end $$;

-- 4) دوال المشرف (أدمن أو مشرف)
create or replace function public.mod_list_users() returns json
language plpgsql security definer set search_path = public as $$
begin
  if not public.s7_is_staff() then raise exception 'forbidden'; end if;
  return (select coalesce(json_agg(row_to_json(t)), '[]'::json) from (
    select id, name, xp, hidden, banned, coalesce(is_mod, false) as is_mod,
           coalesce(is_admin, false) as is_admin, created_at
      from public.profiles order by xp desc nulls last limit 500) t);
end $$;

create or replace function public.mod_set_hidden(p_uid uuid, p_hidden boolean) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not public.s7_is_staff() then raise exception 'forbidden'; end if;
  if not public.s7_is_admin() and exists (
       select 1 from public.profiles where id = p_uid and (coalesce(is_admin, false) or coalesce(is_mod, false))) then
    raise exception 'forbidden';
  end if;
  update public.profiles set hidden = p_hidden where id = p_uid;
  return p_hidden;
end $$;

create or replace function public.mod_send_message(p_uid uuid, p_text text) returns boolean
language plpgsql security definer set search_path = public as $$
declare t text := btrim(coalesce(p_text, ''));
begin
  if not public.s7_is_staff() then raise exception 'forbidden'; end if;
  if length(t) < 1 or length(t) > 500 then raise exception 'الرسالة لازم تكون من 1 إلى 500 حرف'; end if;
  perform public.s7_notify(p_uid, 'msg', 'من المشرف: ' || t);
  return true;
end $$;

create or replace function public.mod_list_feedback() returns json
language plpgsql security definer set search_path = public as $$
begin
  if not public.s7_is_staff() then raise exception 'forbidden'; end if;
  return (select coalesce(json_agg(row_to_json(t)), '[]'::json) from (
    select id, name, rating, comment, created_at from public.feedback
     order by created_at desc limit 50) t);
end $$;

create or replace function public.mod_delete_feedback(p_id bigint) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not public.s7_is_staff() then raise exception 'forbidden'; end if;
  delete from public.feedback where id = p_id;
  return true;
end $$;

-- 5) صلاحيات التنفيذ
revoke all on function public.s7_notify(uuid, text, text) from public, anon, authenticated;
revoke all on function public.s7_is_admin() from public, anon;
revoke all on function public.s7_is_staff() from public, anon;
grant execute on function public.admin_set_mod(uuid, boolean) to authenticated;
grant execute on function public.mod_list_users() to authenticated;
grant execute on function public.mod_set_hidden(uuid, boolean) to authenticated;
grant execute on function public.mod_send_message(uuid, text) to authenticated;
grant execute on function public.mod_list_feedback() to authenticated;
grant execute on function public.mod_delete_feedback(bigint) to authenticated;
grant execute on function public.s7_is_admin() to authenticated;
grant execute on function public.s7_is_staff() to authenticated;

notify pgrst, 'reload schema';
