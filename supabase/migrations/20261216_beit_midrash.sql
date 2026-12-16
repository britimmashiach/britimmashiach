-- Beit Midrash virtual. A cadeira autoriza câmera e microfone.
-- Quem só assiste fica no YouTube, fora desta tabela de presença.

alter table public.profiles
  add column if not exists beit_midrash_seat text not null default 'none'
    check (beit_midrash_seat in ('none', 'talmid', 'moreh'));

comment on column public.profiles.beit_midrash_seat is
  'none: só o YouTube. talmid: entra na sala com câmera e microfone. moreh: também compartilha a tela. O admin é o Rav e entra mesmo com none.';

create table if not exists public.beit_midrash_state (
  id smallint primary key default 1 check (id = 1),
  title text not null default 'Shiur',
  youtube_watch_url text,
  egress_id text,
  is_live boolean not null default false,
  updated_at timestamptz not null default now()
);

insert into public.beit_midrash_state (id, title)
values (1, 'Shiur')
on conflict (id) do nothing;

grant select on public.beit_midrash_state to anon, authenticated;
grant update on public.beit_midrash_state to authenticated;

alter table public.beit_midrash_state enable row level security;

drop policy if exists beit_midrash_state_read on public.beit_midrash_state;
create policy beit_midrash_state_read
  on public.beit_midrash_state for select
  using (true);

drop policy if exists beit_midrash_state_admin_write on public.beit_midrash_state;
create policy beit_midrash_state_admin_write
  on public.beit_midrash_state for update
  using (exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  ))
  with check (exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  ));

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
  new.beit_midrash_seat := old.beit_midrash_seat;
  new.leader_since := old.leader_since;
  new.formacao_concluida := old.formacao_concluida;
  new.formacao_concluida_at := old.formacao_concluida_at;
  return new;
end;
$$;
