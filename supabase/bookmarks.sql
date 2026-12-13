
create table if not exists public.user_bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id bigint not null,
  book_title text not null,
  position integer not null default 0,
  note text not null default '',
  created_at timestamptz not null default now()
);

alter table public.user_bookmarks enable row level security;

drop policy if exists "Users read own bookmarks"
on public.user_bookmarks;

create policy "Users read own bookmarks"
on public.user_bookmarks
for select to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users add own bookmarks"
on public.user_bookmarks;

create policy "Users add own bookmarks"
on public.user_bookmarks
for insert to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Users delete own bookmarks"
on public.user_bookmarks;

create policy "Users delete own bookmarks"
on public.user_bookmarks
for delete to authenticated
using (auth.uid() = user_id);

create index if not exists user_bookmarks_user_book_idx
on public.user_bookmarks(user_id, book_id);
