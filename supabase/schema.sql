create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category_id uuid references public.categories(id) on delete set null,
  author_id uuid references auth.users(id) on delete set null,
  author_name text,
  summary text,
  content text not null,
  featured_image_url text,
  status text not null check (status in ('draft', 'published')) default 'draft',
  language text not null check (language in ('dv', 'en')) default 'dv',
  is_rtl boolean not null default true,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_articles_updated_at on public.articles;
create trigger trg_articles_updated_at
before update on public.articles
for each row execute function public.set_updated_at();

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

alter table public.articles enable row level security;
alter table public.categories enable row level security;
alter table public.profiles enable row level security;

drop policy if exists "Allow read articles" on public.articles;
create policy "Allow read articles" on public.articles
for select using (true);

drop policy if exists "Allow write articles" on public.articles;
create policy "Allow write articles" on public.articles
for all using (true) with check (true);

drop policy if exists "Allow read categories" on public.categories;
create policy "Allow read categories" on public.categories
for select using (true);

drop policy if exists "Allow write categories" on public.categories;
create policy "Allow write categories" on public.categories
for all using (true) with check (true);

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile" on public.profiles
for select using (auth.uid() = id);

drop policy if exists "Users can write own profile" on public.profiles;
create policy "Users can write own profile" on public.profiles
for all using (auth.uid() = id) with check (auth.uid() = id);

insert into storage.buckets (id, name, public)
values ('article-images', 'article-images', true)
on conflict (id) do nothing;

drop policy if exists "Public read article images" on storage.objects;
create policy "Public read article images" on storage.objects
for select using (bucket_id = 'article-images');

drop policy if exists "Public write article images" on storage.objects;
create policy "Public write article images" on storage.objects
for all using (bucket_id = 'article-images') with check (bucket_id = 'article-images');
