-- Proprietária da Acqua Rios. Não é admin e não entra no portal de líderes.

alter table public.profiles
  add column if not exists is_shop_owner boolean not null default false;

comment on column public.profiles.is_shop_owner is
  'Acesso a /loja/painel: alterar imagem e preço dos produtos da Acqua Rios. Não concede role admin.';

create index if not exists idx_profiles_is_shop_owner
  on public.profiles(is_shop_owner)
  where is_shop_owner = true;

-- A dona vê também os produtos ocultos, para ajustar foto e preço.
drop policy if exists shop_products_owner_select on public.shop_products;
create policy shop_products_owner_select
  on public.shop_products for select
  using (exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.is_shop_owner = true
  ));

-- Impede que a própria conta eleve role, liderança ou a flag da loja.
create or replace function public.protect_profile_privileges()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  caller_is_admin boolean;
begin
  if auth.uid() is null then
    return new;
  end if;

  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  ) into caller_is_admin;

  if caller_is_admin then
    return new;
  end if;

  new.role := old.role;
  new.is_leader := old.is_leader;
  new.is_mestre := old.is_mestre;
  new.is_shop_owner := old.is_shop_owner;
  new.leader_since := old.leader_since;
  new.formacao_concluida := old.formacao_concluida;
  new.formacao_concluida_at := old.formacao_concluida_at;
  return new;
end;
$$;

drop trigger if exists profiles_protect_privileges on public.profiles;
create trigger profiles_protect_privileges
  before update on public.profiles
  for each row execute procedure public.protect_profile_privileges();
