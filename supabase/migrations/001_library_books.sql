-- Run once in Supabase: SQL Editor → New query → paste → Run
-- Also enable Email auth under Authentication → Providers if you use sign-in.

create table if not exists public.library_books (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  isbn text not null,
  title text not null,
  authors text[] not null default '{}',
  thumbnail text,
  published_date text,
  description text,
  average_rating numeric,
  ratings_count integer,
  info_link text,
  categories text[] not null default '{}',
  rating_source text check (rating_source in ('googleBooks', 'openLibrary')),
  personal_rating smallint check (personal_rating >= 1 and personal_rating <= 5),
  notes text,
  saved_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, isbn)
);

create index if not exists library_books_user_saved_at_idx
  on public.library_books (user_id, saved_at desc);

alter table public.library_books enable row level security;

create policy "Users read own library"
  on public.library_books for select
  using (auth.uid() = user_id);

create policy "Users insert own library"
  on public.library_books for insert
  with check (auth.uid() = user_id);

create policy "Users update own library"
  on public.library_books for update
  using (auth.uid() = user_id);

create policy "Users delete own library"
  on public.library_books for delete
  using (auth.uid() = user_id);

create or replace function public.set_library_books_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists library_books_updated_at on public.library_books;
create trigger library_books_updated_at
  before update on public.library_books
  for each row execute function public.set_library_books_updated_at();
