-- StockSave · remove os dados de exemplo
-- Apaga as lojas ligadas às contas @stocksave.teste, com suas ofertas, reconhecimentos da IA e conversas.
-- Não apaga: as contas de login (ficam para a próxima carga), as fotos do Storage e os dados das lojas reais.
-- Atenção: as conversas feitas com essas lojas (inclusive as da apresentação) também são apagadas.
--
-- Como executar: Supabase > SQL Editor > New query > colar este arquivo > Run.

do $$
declare
    v_lojas bigint[];
begin
    select array_agg(distinct r.estabelecimento_id) into v_lojas
    from public.responsavel r
    join auth.users u on u.id = r.id
    where u.email like '%@stocksave.teste';

    if v_lojas is null then
        raise notice 'Nenhum dado de exemplo encontrado.';
        return;
    end if;

    delete from public.conversa where estabelecimento_id = any(v_lojas);  -- as mensagens são apagadas junto
    delete from public.oferta where estabelecimento_id = any(v_lojas);
    delete from public.reconhecimento_ia
     where responsavel_id in (select id from public.responsavel where estabelecimento_id = any(v_lojas));
    delete from public.responsavel where estabelecimento_id = any(v_lojas);
    delete from public.estabelecimento where id = any(v_lojas);

    raise notice 'Dados de exemplo removidos: % loja(s).', array_length(v_lojas, 1);
end
$$;
