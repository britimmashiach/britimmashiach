-- Estudos: o texto só sai para líder, admin ou premium.
-- O catálogo do site lê pelo service role e não envia a coluna content ao navegador.

drop policy if exists "studies_select_public" on public.studies;
drop policy if exists "Estudos gratuitos sao publicos" on public.studies;
drop policy if exists "Estudos premium para assinantes" on public.studies;

drop policy if exists "studies_select_reservado" on public.studies;
create policy "studies_select_reservado"
  on public.studies
  for select
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and (p.role in ('admin', 'premium') or coalesce(p.is_leader, false))
    )
  );

revoke select (content) on table public.studies from anon, authenticated, public;

update public.studies
   set is_premium = true
 where slug = 'eshet-chayil';

update public.library_books
   set is_premium = true
 where slug = 'eshet-chayil';
