-- Promoções da Acqua Rios, visíveis na vitrine enquanto estiverem ativas.

create table if not exists public.shop_promotions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  product_id uuid references public.shop_products(id) on delete set null,
  product_name text,
  product_slug text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_shop_promotions_active
  on public.shop_promotions (is_active, created_at desc);

alter table public.shop_promotions enable row level security;

drop policy if exists shop_promotions_public_select on public.shop_promotions;
create policy shop_promotions_public_select
  on public.shop_promotions for select
  using (is_active = true);

grant select on public.shop_promotions to anon, authenticated, service_role;

notify pgrst, 'reload schema';
