-- Categorias e subcategorias da Acqua Rios.
-- A dona inclui produto só numa categoria que já existe.

create table if not exists public.shop_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  parent_id uuid references public.shop_categories(id) on delete restrict,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create unique index if not exists shop_categories_sibling_name
  on public.shop_categories (
    coalesce(parent_id, '00000000-0000-0000-0000-000000000000'::uuid),
    lower(name)
  );

alter table public.shop_products
  add column if not exists category_id uuid references public.shop_categories(id) on delete restrict;

alter table public.shop_categories enable row level security;

drop policy if exists shop_categories_public_select on public.shop_categories;
create policy shop_categories_public_select
  on public.shop_categories for select
  using (true);

grant select on public.shop_categories to anon, authenticated, service_role;

create or replace function public._seed_shop_category(parent uuid, label text, ord int)
returns uuid
language plpgsql
as $$
declare
  found uuid;
begin
  select id into found
  from public.shop_categories
  where lower(name) = lower(label)
    and parent_id is not distinct from parent;
  if found is null then
    insert into public.shop_categories (name, parent_id, sort_order)
    values (label, parent, ord)
    returning id into found;
  else
    update public.shop_categories set sort_order = ord where id = found;
  end if;
  return found;
end;
$$;

do $$
declare
  velas uuid;
  sabonetes uuid;
  frutas uuid;
  liquido uuid;
  aroma uuid;
  spray uuid;
  difusor uuid;
  creme uuid;
  sais uuid;
  cristais uuid;
  espumante uuid;
  creme_nome text;
  creme_ord int := 1;
begin
  velas := public._seed_shop_category(null, 'Velas', 1);
  sabonetes := public._seed_shop_category(null, 'SABONETES GLICERINADOS', 10);
  frutas := public._seed_shop_category(sabonetes, 'Sabonetes Linha Frutas', 1);
  liquido := public._seed_shop_category(sabonetes, 'Sabonete líquido', 2);
  aroma := public._seed_shop_category(null, 'AROMATIZADOR DE AMBIENTE', 20);
  spray := public._seed_shop_category(aroma, 'Home spray 200mL', 1);
  difusor := public._seed_shop_category(aroma, 'Difusor de varetas de 100mL', 2);
  creme := public._seed_shop_category(null, 'CREME HIDRATANTE CORPORAL', 30);
  sais := public._seed_shop_category(null, 'SAIS DE BANHO RELAXANTE', 40);
  cristais := public._seed_shop_category(sais, 'Cristais de banho 400g', 1);
  espumante := public._seed_shop_category(sais, 'Sal de banho fino espumante 400g', 2);

  foreach creme_nome in array array[
    'Buquê de Rosas',
    'Favo de Mel',
    'Ervas',
    'Erva-doce',
    'Ágata',
    'Água Marinha',
    'Urban Man'
  ]
  loop
    perform public._seed_shop_category(creme, creme_nome, creme_ord);
    creme_ord := creme_ord + 1;
  end loop;

  update public.shop_products
  set category_id = velas, category = 'Velas'
  where lower(category) = 'velas' and category_id is null;
end;
$$;

insert into public.shop_products (slug, name, description, price_cents, category, category_id, is_active, sort_order)
select v.slug, v.pname, '', 0, sub.name, sub.id, true, v.ord
from (
  values
    ('sabonete-frutas-mexerica', 'Mexerica', 'Sabonetes Linha Frutas', 'SABONETES GLICERINADOS', 101),
    ('sabonete-frutas-carambola', 'Carambola', 'Sabonetes Linha Frutas', 'SABONETES GLICERINADOS', 102),
    ('sabonete-frutas-maca-vermelha', 'Maçã-vermelha', 'Sabonetes Linha Frutas', 'SABONETES GLICERINADOS', 103),
    ('sabonete-frutas-maca-verde', 'Maçã-verde', 'Sabonetes Linha Frutas', 'SABONETES GLICERINADOS', 104),
    ('sabonete-frutas-pitangas', 'Pitangas', 'Sabonetes Linha Frutas', 'SABONETES GLICERINADOS', 105),
    ('sabonete-frutas-morangos', 'Morangos', 'Sabonetes Linha Frutas', 'SABONETES GLICERINADOS', 106),
    ('sabonete-frutas-maracuja', 'Maracujá', 'Sabonetes Linha Frutas', 'SABONETES GLICERINADOS', 107),
    ('sabonete-frutas-pera', 'Pêra', 'Sabonetes Linha Frutas', 'SABONETES GLICERINADOS', 108),
    ('sabonete-frutas-coco', 'Coco', 'Sabonetes Linha Frutas', 'SABONETES GLICERINADOS', 109),
    ('sabonete-frutas-goiaba', 'Goiaba', 'Sabonetes Linha Frutas', 'SABONETES GLICERINADOS', 110),
    ('sabonete-liquido-flores-do-campo', 'Flores do Campo', 'Sabonete líquido', 'SABONETES GLICERINADOS', 201),
    ('sabonete-liquido-buque-de-rosas', 'Buquê de Rosas', 'Sabonete líquido', 'SABONETES GLICERINADOS', 202),
    ('sabonete-liquido-favo-de-mel', 'Favo de Mel', 'Sabonete líquido', 'SABONETES GLICERINADOS', 203),
    ('sabonete-liquido-agata', 'Ágata', 'Sabonete líquido', 'SABONETES GLICERINADOS', 204),
    ('sabonete-liquido-agua-marinha', 'Água Marinha', 'Sabonete líquido', 'SABONETES GLICERINADOS', 205),
    ('sabonete-liquido-ervas', 'Ervas', 'Sabonete líquido', 'SABONETES GLICERINADOS', 206),
    ('sabonete-liquido-erva-doce', 'Erva-doce', 'Sabonete líquido', 'SABONETES GLICERINADOS', 207),
    ('sabonete-liquido-urban-man', 'Urban Man', 'Sabonete líquido', 'SABONETES GLICERINADOS', 208),
    ('home-spray-flor-de-cafe', 'Flor de Café', 'Home spray 200mL', 'AROMATIZADOR DE AMBIENTE', 301),
    ('home-spray-flor-de-seda', 'Flor de Seda', 'Home spray 200mL', 'AROMATIZADOR DE AMBIENTE', 302),
    ('home-spray-cacto-mandacaru', 'Cacto Mandacaru', 'Home spray 200mL', 'AROMATIZADOR DE AMBIENTE', 303),
    ('home-spray-canela-vinho-quente', 'Canela com vinho quente', 'Home spray 200mL', 'AROMATIZADOR DE AMBIENTE', 304),
    ('creme-buque-de-rosas', 'Buquê de Rosas', 'Buquê de Rosas', 'CREME HIDRATANTE CORPORAL', 401),
    ('creme-favo-de-mel', 'Favo de Mel', 'Favo de Mel', 'CREME HIDRATANTE CORPORAL', 402),
    ('creme-ervas', 'Ervas', 'Ervas', 'CREME HIDRATANTE CORPORAL', 403),
    ('creme-erva-doce', 'Erva-doce', 'Erva-doce', 'CREME HIDRATANTE CORPORAL', 404),
    ('creme-agata', 'Ágata', 'Ágata', 'CREME HIDRATANTE CORPORAL', 405),
    ('creme-agua-marinha', 'Água Marinha', 'Água Marinha', 'CREME HIDRATANTE CORPORAL', 406),
    ('creme-urban-man', 'Urban Man', 'Urban Man', 'CREME HIDRATANTE CORPORAL', 407),
    ('cristais-buque-de-rosas', 'Buquê de Rosas', 'Cristais de banho 400g', 'SAIS DE BANHO RELAXANTE', 501),
    ('cristais-agata', 'Ágata', 'Cristais de banho 400g', 'SAIS DE BANHO RELAXANTE', 502),
    ('cristais-agua-marinha', 'Água Marinha', 'Cristais de banho 400g', 'SAIS DE BANHO RELAXANTE', 503),
    ('cristais-camomila', 'Camomila', 'Cristais de banho 400g', 'SAIS DE BANHO RELAXANTE', 504),
    ('sal-espumante-buque-de-rosas', 'Buquê de Rosas', 'Sal de banho fino espumante 400g', 'SAIS DE BANHO RELAXANTE', 601),
    ('sal-espumante-agata', 'Ágata', 'Sal de banho fino espumante 400g', 'SAIS DE BANHO RELAXANTE', 602),
    ('sal-espumante-agua-marinha', 'Água Marinha', 'Sal de banho fino espumante 400g', 'SAIS DE BANHO RELAXANTE', 603),
    ('sal-espumante-camomila', 'Camomila', 'Sal de banho fino espumante 400g', 'SAIS DE BANHO RELAXANTE', 604)
) as v(slug, pname, sub_name, parent_name, ord)
join public.shop_categories parent
  on parent.parent_id is null and parent.name = v.parent_name
join public.shop_categories sub
  on sub.parent_id = parent.id and sub.name = v.sub_name
on conflict (slug) do nothing;

drop function if exists public._seed_shop_category(uuid, text, int);

notify pgrst, 'reload schema';
