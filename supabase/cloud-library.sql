
-- KİTAP DÜNYASI - BULUT KİTAPLIĞI

create table if not exists public.user_books (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id bigint not null,
  book_data jsonb not null,
  collection_type text not null
    check (collection_type in ('favorite', 'saved')),
  created_at timestamptz not null default now(),
  unique (user_id, book_id, collection_type)
);

alter table public.user_books enable row level security;

drop policy if exists "Users can view own books"
on public.user_books;

create policy "Users can view own books"
on public.user_books
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can add own books"
on public.user_books;

create policy "Users can add own books"
on public.user_books
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Users can delete own books"
on public.user_books;

create policy "Users can delete own books"
on public.user_books
for delete
to authenticated
using (auth.uid() = user_id);

create index if not exists user_books_user_id_idx
on public.user_books(user_id);

create index if not exists user_books_collection_idx
on public.user_books(user_id, collection_type);
