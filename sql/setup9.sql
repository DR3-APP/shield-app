-- درع — setup9: قسم «أخبار وشائعات مصر»
-- لازم setup7.sql يكون اتشغّل قبله. شغّله في Supabase > SQL Editor.

create table if not exists public.news_items (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 3 and 150),
  body text check (body is null or char_length(body) <= 1500),
  verdict text not null check (verdict in ('fake','true','misleading','checking')),
  governorate text check (governorate is null or char_length(governorate) <= 30),
  source_url text check (source_url is null or source_url ~* '^https?://'),
  author uuid references auth.users(id) on delete set null,
  author_name text,
  created_at timestamptz not null default now()
);
create table if not exists public.news_reports (
  id bigint generated always as identity primary key,
  uid uuid not null references auth.users(id) on delete cascade,
  text text not null check (char_length(text) between 10 and 600),
  governorate text,
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.news_items enable row level security;
alter table public.news_reports enable row level security;
revoke all on public.news_items from anon, authenticated;
revoke all on public.news_reports from anon, authenticated;

create or replace function public.news_list() returns json
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'forbidden'; end if;
  return (select coalesce(json_agg(row_to_json(t) order by t.id desc), '[]'::json) from (
    select id, title, body, verdict, governorate, source_url, author_name, created_at
      from public.news_items order by id desc limit 100) t);
end $$;

create or replace function public.news_post(p_title text, p_body text, p_verdict text, p_gov text, p_url text) returns bigint
language plpgsql security definer set search_path = public as $$
declare nm text; nid bigint;
begin
  if not public.s7_is_staff() then raise exception 'forbidden'; end if;
  select name into nm from public.profiles where id = auth.uid();
  insert into public.news_items(title, body, verdict, governorate, source_url, author, author_name)
  values (btrim(p_title), nullif(btrim(coalesce(p_body,'')),''), p_verdict,
          nullif(btrim(coalesce(p_gov,'')),''), nullif(btrim(coalesce(p_url,'')),''), auth.uid(), nm)
  returning id into nid;
  return nid;
end $$;

create or replace function public.news_delete(p_id bigint) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not public.s7_is_staff() then raise exception 'forbidden'; end if;
  delete from public.news_items where id = p_id and (author = auth.uid() or public.s7_is_admin());
  return true;
end $$;

-- أي مستخدم مسجّل يبلّغ عن شائعة (حد أقصى 5 في اليوم)
create or replace function public.news_report(p_text text, p_gov text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'forbidden'; end if;
  if (select count(*) from public.news_reports where uid = auth.uid() and created_at > now() - interval '1 day') >= 5 then
    raise exception 'وصلت للحد اليومي للبلاغات (5). جرّب بكرة.';
  end if;
  insert into public.news_reports(uid, text, governorate)
  values (auth.uid(), btrim(coalesce(p_text,'')), nullif(btrim(coalesce(p_gov,'')),''));
  return true;
end $$;

create or replace function public.news_reports_list() returns json
language plpgsql security definer set search_path = public as $$
begin
  if not public.s7_is_staff() then raise exception 'forbidden'; end if;
  return (select coalesce(json_agg(row_to_json(t) order by t.id desc), '[]'::json) from (
    select id, text, governorate, created_at from public.news_reports
     where not resolved order by id desc limit 100) t);
end $$;

create or replace function public.news_report_resolve(p_id bigint) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not public.s7_is_staff() then raise exception 'forbidden'; end if;
  update public.news_reports set resolved = true where id = p_id;
  return true;
end $$;

revoke all on function public.news_list() from public, anon;
revoke all on function public.news_post(text,text,text,text,text) from public, anon;
revoke all on function public.news_delete(bigint) from public, anon;
revoke all on function public.news_report(text,text) from public, anon;
revoke all on function public.news_reports_list() from public, anon;
revoke all on function public.news_report_resolve(bigint) from public, anon;
grant execute on function public.news_list() to authenticated;
grant execute on function public.news_post(text,text,text,text,text) to authenticated;
grant execute on function public.news_delete(bigint) to authenticated;
grant execute on function public.news_report(text,text) to authenticated;
grant execute on function public.news_reports_list() to authenticated;
grant execute on function public.news_report_resolve(bigint) to authenticated;

notify pgrst, 'reload schema';
