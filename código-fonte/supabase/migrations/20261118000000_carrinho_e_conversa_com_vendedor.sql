-- StockSave · carrinho e conversa com o vendedor (substitui a reserva)
-- Como executar: Supabase > SQL Editor > New query > colar este arquivo > Run.
--
-- O que muda:
-- - A reserva deixa de existir: o consumidor monta um carrinho (no navegador) e combina a compra com o vendedor.
-- - A conversa passa a ser entre o consumidor e a loja (uma por par), e não mais por oferta.
-- - O StockBot só tira dúvidas e não guarda conversa: as mensagens no banco são só do consumidor e da loja.

drop table public.reserva;

-- Conversa: deixa de ter oferta e passa a ser única por consumidor e loja
drop trigger trg_conversa_estabelecimento on public.conversa;
drop function public.preencher_estabelecimento_conversa();
drop policy "Consumidor inicia conversa sobre oferta ativa" on public.conversa;
alter table public.conversa drop column oferta_id;
alter table public.conversa add column atualizada_em timestamptz not null default now();
alter table public.conversa
    add constraint conversa_consumidor_estabelecimento_key unique (consumidor_id, estabelecimento_id);

create policy "Consumidor inicia conversa com loja ativa" on public.conversa
    for insert to authenticated
    with check (
        consumidor_id = (select auth.uid())
        and exists (select 1 from public.estabelecimento e where e.id = conversa.estabelecimento_id and e.ativo)
    );

-- Mensagem: só consumidor e loja escrevem
alter table public.mensagem drop constraint mensagem_remetente_check;
alter table public.mensagem
    add constraint mensagem_remetente_check check (remetente in ('CONSUMIDOR', 'RESPONSAVEL'));

-- Cada mensagem nova atualiza a data da conversa, para as listas mostrarem as mais recentes primeiro.
create or replace function public.marcar_conversa_atualizada()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
    update public.conversa set atualizada_em = new.criada_em where id = new.conversa_id;
    return new;
end
$$;

create trigger trg_mensagem_atualiza_conversa
after insert on public.mensagem
for each row execute function public.marcar_conversa_atualizada();

create index idx_conversa_atualizada on public.conversa (atualizada_em desc);
