-- CampusStore Permissions and RLS Policies (Assignment 8)
-- Configures read-only public access for anon and authenticated roles.
-- Neither role receives INSERT, UPDATE, or DELETE privileges on catalogue tables.

-- 1. Explicitly revoke write privileges and grant SELECT only
revoke insert, update, delete, truncate on table public.category from anon, authenticated;
revoke insert, update, delete, truncate on table public.products from anon, authenticated;

grant select on table public.category to anon, authenticated;
grant select on table public.products to anon, authenticated;

-- 2. Keep RLS enabled
alter table public.category enable row level security;
alter table public.products enable row level security;

-- 3. Create idempotent read-only SELECT policies
drop policy if exists "Allow public read access to category" on public.category;
create policy "Allow public read access to category"
  on public.category
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow public read access to products" on public.products;
create policy "Allow public read access to products"
  on public.products
  for select
  to anon, authenticated
  using (true);

-- 4. Verification queries
select grantee, table_name, privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in ('category', 'products')
  and grantee in ('anon', 'authenticated')
order by table_name, grantee, privilege_type;

select schemaname, tablename, policyname, roles, cmd, qual
from pg_policies
where schemaname = 'public'
  and tablename in ('category', 'products')
order by tablename, policyname;
