-- StockSave · CNPJ alfanumérico e padronização dos telefones
-- Como executar: Supabase > SQL Editor > New query > colar este arquivo > Run.

-- CNPJ: desde julho de 2026 a Receita emite CNPJ com letras.
-- Formato: 12 caracteres (A-Z ou 0-9) + 2 dígitos verificadores numéricos, sem pontuação.
alter table public.estabelecimento drop constraint estabelecimento_cnpj_check;
alter table public.estabelecimento
    add constraint estabelecimento_cnpj_check check (cnpj ~ '^[0-9A-Z]{12}[0-9]{2}$');

-- Telefones: gravados só com números (DDD + número, 10 ou 11 dígitos).
-- A máscara (31) 98765-4321 é aplicada apenas na tela.
update public.estabelecimento set telefone = regexp_replace(telefone, '\D', '', 'g');
update public.responsavel     set telefone = regexp_replace(telefone, '\D', '', 'g') where telefone is not null;
update public.consumidor      set telefone = regexp_replace(telefone, '\D', '', 'g') where telefone is not null;

alter table public.estabelecimento
    add constraint estabelecimento_telefone_check check (telefone ~ '^[0-9]{10,11}$');
alter table public.responsavel
    add constraint responsavel_telefone_check check (telefone ~ '^[0-9]{10,11}$');
alter table public.consumidor
    add constraint consumidor_telefone_check check (telefone ~ '^[0-9]{10,11}$');
