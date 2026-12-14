-- Run this in Supabase Dashboard -> SQL Editor.
-- Allows owner sign-in via verified Email (quannguyenthanh558@gmail.com) or server-verified GitHub (@QuanBlue),
-- enforces MFA assurance level aal2 whenever verified factors exist, isolates admin drafts from public reads,
-- and enforces image/PDF MIME types and 5 MB max upload size on the 'portfolio' storage bucket.

-- 0. Owner check helper (server-verified identities & MFA AAL2) -------------
create or replace function public.is_portfolio_owner()
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  is_owner_email boolean := false;
  is_owner_github boolean := false;
  has_verified_mfa boolean := false;
begin
  if uid is null then
    return false;
  end if;

  -- Server-verified email ownership: email must be confirmed on auth.users
  select exists (
    select 1
    from auth.users u
    where u.id = uid
      and lower(coalesce(u.email, '')) = 'quannguyenthanh558@gmail.com'
      and u.email_confirmed_at is not null
  ) into is_owner_email;

  -- Server-verified GitHub OAuth identity (never trusts mutable user_metadata)
  select exists (
    select 1
    from auth.identities i
    where i.user_id = uid
      and i.provider = 'github'
      and lower(coalesce(
        i.identity_data ->> 'user_name',
        i.identity_data ->> 'preferred_username',
        ''
      )) = 'quanblue'
  ) into is_owner_github;

  if not (is_owner_email or is_owner_github) then
    return false;
  end if;

  -- Enforce AAL2 assurance level whenever the owner has any verified MFA factor enrolled
  select exists (
    select 1
    from auth.mfa_factors f
    where f.user_id = uid
      and f.status = 'verified'
  ) into has_verified_mfa;

  if has_verified_mfa and coalesce(auth.jwt() ->> 'aal', '') <> 'aal2' then
    return false;
  end if;

  return true;
end;
$$;

revoke all on function public.is_portfolio_owner() from public;
grant execute on function public.is_portfolio_owner() to authenticated;

-- 1. Content table ('main' = public published data, 'admin_drafts' = owner-only) -
create table if not exists public.portfolio_content (
  id         text primary key default 'main',
  data       jsonb       not null,
  updated_at timestamptz not null default now()
);

alter table public.portfolio_content enable row level security;

drop policy if exists "public can read content" on public.portfolio_content;
create policy "public can read content"
  on public.portfolio_content for select
  using (id = 'main');

drop policy if exists "owner can read drafts" on public.portfolio_content;
create policy "owner can read drafts"
  on public.portfolio_content for select to authenticated
  using (public.is_portfolio_owner());

drop policy if exists "owner can insert content" on public.portfolio_content;
create policy "owner can insert content"
  on public.portfolio_content for insert to authenticated
  with check (id in ('main', 'admin_drafts') and public.is_portfolio_owner());

drop policy if exists "owner can update content" on public.portfolio_content;
create policy "owner can update content"
  on public.portfolio_content for update to authenticated
  using      (id in ('main', 'admin_drafts') and public.is_portfolio_owner())
  with check (id in ('main', 'admin_drafts') and public.is_portfolio_owner());

-- 2. Media & document bucket (public read, owner-only raster + PDF <= 5 MB) --
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio',
  'portfolio',
  true,
  5242880,
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'application/pdf']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "public can read images" on storage.objects;
create policy "public can read images"
  on storage.objects for select
  using (bucket_id = 'portfolio');

drop policy if exists "owner can upload images" on storage.objects;
create policy "owner can upload images"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'portfolio'
    and public.is_portfolio_owner()
    and lower(storage.extension(name)) in ('png', 'jpg', 'jpeg', 'webp', 'gif', 'pdf')
    and (storage.foldername(name))[1] in ('avatars', 'projects', 'blog', 'media', 'documents')
  );

drop policy if exists "owner can update images" on storage.objects;
create policy "owner can update images"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'portfolio'
    and public.is_portfolio_owner()
  )
  with check (
    bucket_id = 'portfolio'
    and public.is_portfolio_owner()
    and lower(storage.extension(name)) in ('png', 'jpg', 'jpeg', 'webp', 'gif', 'pdf')
    and (storage.foldername(name))[1] in ('avatars', 'projects', 'blog', 'media', 'documents')
  );

drop policy if exists "owner can delete images" on storage.objects;
create policy "owner can delete images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'portfolio' and public.is_portfolio_owner());
