-- درع — setup8: غرفة دردشة خاصة بالأدمن والمشرفين
-- لازم setup7.sql يكون اتشغّل قبله. شغّله في Supabase > SQL Editor.

create table if not exists public.staff_chat (
  id bigint generated always as identity primary key,
  uid uuid not null references auth.users(id) on delete cascade,
  name text,
  is_admin boolean not null default false,
  text text not null check (char_length(text) between 1 and 1000),
  created_at timestamptz not null default now()
);

-- مفيش وصول مباشر للجدول خالص: كله من خلال الدوال تحت
alter table public.staff_chat enable row level security;
revoke all on public.staff_chat from anon, authenticated;

create or replace function public.staff_chat_list(p_after bigint default 0) returns json
language plpgsql security definer set search_path = public as $$
begin
  if not public.s7_is_staff() then raise exception 'forbidden'; end if;
  return (select coalesce(json_agg(row_to_json(t) order by t.id), '[]'::json) from (
    select id, uid, name, is_admin, text, created_at
      from public.staff_chat
     where id > coalesce(p_after, 0)
     order by id desc limit 100) t);
end $$;

create or replace function public.staff_chat_send(p_text text) returns bigint
language plpgsql security definer set search_path = public as $$
declare nm text; adm boolean; nid bigint; t text := btrim(coalesce(p_text, ''));
begin
  if not public.s7_is_staff() then raise exception 'forbidden'; end if;
  if char_length(t) < 1 or char_length(t) > 1000 then raise exception 'نص الرسالة غير صالح'; end if;
  select name, coalesce(is_admin, false) into nm, adm from public.profiles where id = auth.uid();
  insert into public.staff_chat(uid, name, is_admin, text) values (auth.uid(), nm, adm, t) returning id into nid;
  return nid;
end $$;

-- الأدمن يمسح أي رسالة، والمشرف يمسح رسايله هو بس
create or replace function public.staff_chat_delete(p_id bigint) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not public.s7_is_staff() then raise exception 'forbidden'; end if;
  delete from public.staff_chat where id = p_id and (uid = auth.uid() or public.s7_is_admin());
  return true;
end $$;

revoke all on function public.staff_chat_list(bigint) from public, anon;
revoke all on function public.staff_chat_send(text) from public, anon;
revoke all on function public.staff_chat_delete(bigint) from public, anon;
grant execute on function public.staff_chat_list(bigint) to authenticated;
grant execute on function public.staff_chat_send(text) to authenticated;
grant execute on function public.staff_chat_delete(bigint) to authenticated;

notify pgrst, 'reload schema';
