-- Technology Minute V7: member reading events and moderated comments.
create table public.minute_comments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  article_id text not null check(article_id ~ '^[a-f0-9]{20}$'),
  nickname text not null check(char_length(nickname) between 1 and 40),
  body text not null check(char_length(body) between 2 and 600),
  status text not null default 'pending' check(status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
create index minute_comments_article_status on public.minute_comments(article_id,status,created_at);
create index minute_comments_user on public.minute_comments(user_id);
alter table public.minute_comments enable row level security;
revoke all on public.minute_comments from anon,authenticated;
grant select(id,article_id,nickname,body,status,created_at) on public.minute_comments to anon,authenticated;
grant insert(article_id,nickname,body) on public.minute_comments to authenticated;
create policy minute_approved_comments on public.minute_comments for select to anon,authenticated using(status='approved');
create policy minute_insert_own_pending on public.minute_comments for insert to authenticated with check((select auth.uid())=user_id and status='pending');
create table public.minute_member_reads(
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  article_id text not null check(article_id ~ '^[a-f0-9]{20}$'),
  day date not null default (now() at time zone 'utc')::date,
  primary key(user_id,article_id,day)
);
alter table public.minute_member_reads enable row level security;
revoke all on public.minute_member_reads from anon,authenticated;
grant insert(article_id) on public.minute_member_reads to authenticated;
create policy minute_insert_own_read on public.minute_member_reads for insert to authenticated with check((select auth.uid())=user_id and day=(now() at time zone 'utc')::date);
create table public.minute_read_totals(
  article_id text primary key check(article_id ~ '^[a-f0-9]{20}$'),
  member_reads bigint not null default 0 check(member_reads>=0)
);
alter table public.minute_read_totals enable row level security;
revoke all on public.minute_read_totals from anon,authenticated;
grant select on public.minute_read_totals to anon,authenticated;
create policy minute_totals_public on public.minute_read_totals for select to anon,authenticated using(true);
create schema if not exists minute_private;
revoke all on schema minute_private from public,anon,authenticated;
create function minute_private.count_read() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.minute_read_totals(article_id,member_reads) values(new.article_id,1)
  on conflict(article_id) do update set member_reads=public.minute_read_totals.member_reads+1;
  return new;
end;
$$;
revoke all on function minute_private.count_read() from public,anon,authenticated;
create trigger minute_increment_read after insert on public.minute_member_reads for each row execute function minute_private.count_read();
