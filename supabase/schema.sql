
-- KİTAP DÜNYASI DATABASE
-- Supabase SQL Editor üzerinden çalıştırılır.

create extension if not exists pgcrypto;

-- Kullanıcı profilleri
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'user'
    check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

-- Kullanıcının kitaplığı
create table if not exists public.user_library (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id text not null,
  book_title text not null,
  author text,
  cover_url text,
  is_favorite boolean not null default false,
  added_at timestamptz not null default now(),
  unique(user_id, book_id)
);

-- Okuma ilerlemesi
create table if not exists public.reading_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id text not null,
  book_title text not null,
  position integer not null default 0 check (position >= 0),
  updated_at timestamptz not null default now(),
  unique(user_id, book_id)
);

-- Yer imleri
create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id text not null,
  position integer not null default 0 check (position >= 0),
  note text,
  created_at timestamptz not null default now()
);

-- Yeni kullanıcıya otomatik profil oluştur
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', '')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.user_library enable row level security;
alter table public.reading_progress enable row level security;
alter table public.bookmarks enable row level security;

-- Profil görüntüleme ve düzenleme
create policy "Kullanıcı kendi profilini görebilir"
on public.profiles for select
to authenticated
using (auth.uid() = id);

create policy "Kullanıcı kendi profilini düzenleyebilir"
on public.profiles for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id and role = 'user');

-- Kitaplık
create policy "Kendi kitaplığını görüntüle"
on public.user_library for select
to authenticated
using (auth.uid() = user_id);

create policy "Kitaplığa ekle"
on public.user_library for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Kitaplığı güncelle"
on public.user_library for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Kitaplıktan sil"
on public.user_library for delete
to authenticated
using (auth.uid() = user_id);

-- Okuma ilerlemesi
create policy "Kendi ilerlemeni gör"
on public.reading_progress for select
to authenticated
using (auth.uid() = user_id);

create policy "İlerleme kaydet"
on public.reading_progress for insert
to authenticated
with check (auth.uid() = user_id);

create policy "İlerlemeyi güncelle"
on public.reading_progress for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "İlerlemeyi sil"
on public.reading_progress for delete
to authenticated
using (auth.uid() = user_id);

-- Yer imleri
create policy "Kendi yer imlerini gör"
on public.bookmarks for select
to authenticated
using (auth.uid() = user_id);

create policy "Yer imi ekle"
on public.bookmarks for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Yer imini güncelle"
on public.bookmarks for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Yer imini sil"
on public.bookmarks for delete
to authenticated
using (auth.uid() = user_id);
