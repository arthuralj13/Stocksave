-- StockSave · esquema inicial do banco (Supabase / PostgreSQL)
-- Documentado em: documentação/04-Projeto da Solução.md, seção "Modelo de Dados".
-- Como executar: Supabase > SQL Editor > New query > colar este arquivo > Run.

create extension if not exists pg_cron with schema pg_catalog;


-- =========================================================================
-- Tabelas
-- =========================================================================

create table public.estabelecimento (
    id                     bigint generated always as identity primary key,
    nome_fantasia          varchar(120) not null,
    razao_social           varchar(150),
    cnpj                   char(14)     not null unique check (cnpj ~ '^[0-9]{14}$'),
    telefone               varchar(20)  not null,
    email                  varchar(150),
    cep                    char(8)      not null check (cep ~ '^[0-9]{8}$'),
    logradouro             varchar(150) not null,
    numero                 varchar(10),
    bairro                 varchar(80)  not null,
    cidade                 varchar(80)  not null,
    uf                     char(2)      not null,
    horario_funcionamento  varchar(200),
    formas_pagamento       varchar(200),  -- informativo e opcional: nenhum pagamento passa pela plataforma
    criado_em              timestamptz  not null default now(),
    ativo                  boolean      not null default true
);

-- Login por e-mail e senha (Supabase Auth). O e-mail e a senha ficam em auth.users.
create table public.responsavel (
    id                     uuid         primary key references auth.users (id) on delete cascade,
    estabelecimento_id     bigint       not null references public.estabelecimento (id),
    nome                   varchar(120) not null,
    telefone               varchar(20),
    consentimento_lgpd_em  timestamptz  not null,
    criado_em              timestamptz  not null default now(),
    ativo                  boolean      not null default true
);

-- Login com a conta Google (Supabase Auth). Excluir o consumidor apaga suas conversas e reservas (LGPD).
create table public.consumidor (
    id                     uuid         primary key references auth.users (id) on delete cascade,
    nome                   varchar(120) not null,
    email                  varchar(150) not null,
    telefone               varchar(20),
    consentimento_lgpd_em  timestamptz  not null,
    criado_em              timestamptz  not null default now()
);

-- Resultado original da IA; não é alterado depois de gravado.
create table public.reconhecimento_ia (
    id                      bigint generated always as identity primary key,
    responsavel_id          uuid          not null references public.responsavel (id),
    url_imagem              varchar(500)  not null,
    nome_identificado       varchar(150),
    marca_identificada      varchar(80),
    categoria_identificada  varchar(60),
    validade_identificada   date,
    preco_sugerido          numeric(10,2) check (preco_sugerido >= 0),
    confianca               numeric(4,3)  check (confianca between 0 and 1),
    tempo_processamento_ms  integer,
    criado_em               timestamptz   not null default now()
);

create table public.oferta (
    id                    bigint generated always as identity primary key,
    estabelecimento_id    bigint        not null references public.estabelecimento (id),
    reconhecimento_ia_id  bigint        not null unique references public.reconhecimento_ia (id),
    nome_produto          varchar(150)  not null,
    marca                 varchar(80),
    categoria             varchar(60),
    url_imagem            varchar(500)  not null,
    data_validade         date          not null,
    preco_original        numeric(10,2) not null check (preco_original > 0),
    preco_sugerido        numeric(10,2) check (preco_sugerido >= 0),
    preco_promocional     numeric(10,2) not null check (preco_promocional > 0),
    quantidade            integer       not null check (quantidade >= 0),
    status                varchar(10)   not null default 'RASCUNHO'
                          check (status in ('RASCUNHO', 'ATIVA', 'ENCERRADA', 'VENCIDA')),
    criado_em             timestamptz   not null default now(),
    publicada_em          timestamptz,
    encerrada_em          timestamptz,
    constraint ck_preco_promocional check (preco_promocional <= preco_original)
);

-- Uma conversa por consumidor e oferta. Participam o consumidor, o StockBot e os responsáveis da loja.
create table public.conversa (
    id                  bigint generated always as identity primary key,
    oferta_id           bigint      not null references public.oferta (id),
    consumidor_id       uuid        not null references public.consumidor (id) on delete cascade,
    estabelecimento_id  bigint      not null references public.estabelecimento (id),  -- preenchido pelo gatilho
    criada_em           timestamptz not null default now(),
    unique (oferta_id, consumidor_id)
);

create table public.mensagem (
    id              bigint generated always as identity primary key,
    conversa_id     bigint      not null references public.conversa (id) on delete cascade,
    remetente       varchar(12) not null check (remetente in ('CONSUMIDOR', 'STOCKBOT', 'RESPONSAVEL')),
    responsavel_id  uuid        references public.responsavel (id),
    conteudo        text        not null check (length(conteudo) between 1 and 2000),
    criada_em       timestamptz not null default now(),
    constraint ck_mensagem_responsavel check ((remetente = 'RESPONSAVEL') = (responsavel_id is not null))
);

-- Registrada pelo StockBot; o responsável confirma ou recusa.
create table public.reserva (
    id             bigint generated always as identity primary key,
    codigo         char(8)     not null unique
                   default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
    conversa_id    bigint      not null references public.conversa (id) on delete cascade,
    quantidade     integer     not null check (quantidade > 0),
    status         varchar(10) not null default 'PENDENTE'
                   check (status in ('PENDENTE', 'CONFIRMADA', 'RECUSADA')),
    criada_em      timestamptz not null default now(),
    respondida_em  timestamptz
);

-- Índices para as consultas mais frequentes
create index idx_responsavel_estabelecimento   on public.responsavel (estabelecimento_id);
create index idx_reconhecimento_responsavel    on public.reconhecimento_ia (responsavel_id);
create index idx_oferta_status_validade        on public.oferta (status, data_validade);
create index idx_oferta_estabelecimento        on public.oferta (estabelecimento_id);
create index idx_conversa_estabelecimento      on public.conversa (estabelecimento_id);
create index idx_conversa_consumidor           on public.conversa (consumidor_id);
create index idx_mensagem_conversa             on public.mensagem (conversa_id, criada_em);
create index idx_reserva_conversa              on public.reserva (conversa_id);


-- =========================================================================
-- Funções e gatilhos
-- =========================================================================

-- Estabelecimento do usuário logado (null se ele não for responsável). Usada nas regras de acesso.
create or replace function public.meu_estabelecimento_id()
returns bigint
language sql stable security definer set search_path = ''
as $$
    select estabelecimento_id from public.responsavel where id = auth.uid() and ativo
$$;

-- A conversa herda o estabelecimento da oferta, para o consumidor não poder informar outro.
create or replace function public.preencher_estabelecimento_conversa()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
    select estabelecimento_id into new.estabelecimento_id from public.oferta where id = new.oferta_id;
    return new;
end
$$;

create trigger trg_conversa_estabelecimento
before insert on public.conversa
for each row execute function public.preencher_estabelecimento_conversa();

-- Cadastro do estabelecimento e do responsável numa única operação (RF-01).
-- Chamada depois do sign-up, pelo próprio usuário, que já aceitou a política de privacidade na tela 6.
create or replace function public.cadastrar_estabelecimento(
    p_nome_responsavel       text,
    p_telefone_responsavel   text,
    p_nome_fantasia          text,
    p_razao_social           text,
    p_cnpj                   text,
    p_telefone               text,
    p_email                  text,
    p_cep                    text,
    p_logradouro             text,
    p_numero                 text,
    p_bairro                 text,
    p_cidade                 text,
    p_uf                     text,
    p_horario_funcionamento  text default null,
    p_formas_pagamento       text default null
)
returns bigint
language plpgsql security definer set search_path = ''
as $$
declare
    v_estabelecimento_id bigint;
begin
    if auth.uid() is null then
        raise exception 'É preciso estar autenticado.';
    end if;
    if exists (select 1 from public.responsavel where id = auth.uid()) then
        raise exception 'Este usuário já está vinculado a um estabelecimento.';
    end if;
    if exists (select 1 from public.consumidor where id = auth.uid()) then
        raise exception 'Esta conta já é usada como consumidor.';
    end if;

    insert into public.estabelecimento (
        nome_fantasia, razao_social, cnpj, telefone, email, cep, logradouro, numero,
        bairro, cidade, uf, horario_funcionamento, formas_pagamento
    ) values (
        p_nome_fantasia, p_razao_social, p_cnpj, p_telefone, p_email, p_cep, p_logradouro, p_numero,
        p_bairro, p_cidade, p_uf, p_horario_funcionamento, p_formas_pagamento
    )
    returning id into v_estabelecimento_id;

    insert into public.responsavel (id, estabelecimento_id, nome, telefone, consentimento_lgpd_em)
    values (auth.uid(), v_estabelecimento_id, p_nome_responsavel, p_telefone_responsavel, now());

    return v_estabelecimento_id;
end
$$;

revoke execute on function public.cadastrar_estabelecimento from public, anon;
grant execute on function public.cadastrar_estabelecimento to authenticated;


-- =========================================================================
-- Regras de acesso (Row Level Security)
-- Mensagens do StockBot e reservas são gravadas pela Edge Function "chatbot",
-- com a chave de serviço, que não passa por estas regras.
-- =========================================================================

alter table public.estabelecimento   enable row level security;
alter table public.responsavel       enable row level security;
alter table public.consumidor        enable row level security;
alter table public.reconhecimento_ia enable row level security;
alter table public.oferta            enable row level security;
alter table public.conversa          enable row level security;
alter table public.mensagem          enable row level security;
alter table public.reserva           enable row level security;

-- estabelecimento
create policy "Todos veem estabelecimentos ativos" on public.estabelecimento
    for select to anon, authenticated using (ativo);
create policy "Responsável vê o próprio estabelecimento" on public.estabelecimento
    for select to authenticated using (id = (select public.meu_estabelecimento_id()));
create policy "Responsável edita o próprio estabelecimento" on public.estabelecimento
    for update to authenticated
    using (id = (select public.meu_estabelecimento_id()))
    with check (id = (select public.meu_estabelecimento_id()));

-- responsavel
create policy "Responsável vê a equipe do seu estabelecimento" on public.responsavel
    for select to authenticated using (estabelecimento_id = (select public.meu_estabelecimento_id()));
create policy "Responsável edita os próprios dados" on public.responsavel
    for update to authenticated
    using (id = (select auth.uid()))
    with check (id = (select auth.uid()));

-- consumidor
create policy "Consumidor vê os próprios dados" on public.consumidor
    for select to authenticated using (id = (select auth.uid()));
create policy "Responsável vê consumidores que conversaram com a loja" on public.consumidor
    for select to authenticated
    using (exists (
        select 1 from public.conversa c
        where c.consumidor_id = consumidor.id
          and c.estabelecimento_id = (select public.meu_estabelecimento_id())
    ));
create policy "Consumidor cria o próprio cadastro" on public.consumidor
    for insert to authenticated
    with check (id = (select auth.uid()) and (select public.meu_estabelecimento_id()) is null);
create policy "Consumidor edita os próprios dados" on public.consumidor
    for update to authenticated
    using (id = (select auth.uid()))
    with check (id = (select auth.uid()));
create policy "Consumidor exclui os próprios dados" on public.consumidor
    for delete to authenticated using (id = (select auth.uid()));

-- reconhecimento_ia
create policy "Responsável vê os próprios reconhecimentos" on public.reconhecimento_ia
    for select to authenticated using (responsavel_id = (select auth.uid()));
create policy "Responsável registra reconhecimentos" on public.reconhecimento_ia
    for insert to authenticated
    with check (responsavel_id = (select auth.uid()) and (select public.meu_estabelecimento_id()) is not null);

-- oferta
create policy "Todos veem ofertas ativas" on public.oferta
    for select to anon, authenticated using (status = 'ATIVA');
create policy "Responsável vê as ofertas da loja" on public.oferta
    for select to authenticated using (estabelecimento_id = (select public.meu_estabelecimento_id()));
create policy "Responsável cria ofertas da loja" on public.oferta
    for insert to authenticated with check (estabelecimento_id = (select public.meu_estabelecimento_id()));
create policy "Responsável edita ofertas da loja" on public.oferta
    for update to authenticated
    using (estabelecimento_id = (select public.meu_estabelecimento_id()))
    with check (estabelecimento_id = (select public.meu_estabelecimento_id()));

-- conversa
create policy "Participantes veem a conversa" on public.conversa
    for select to authenticated
    using (consumidor_id = (select auth.uid()) or estabelecimento_id = (select public.meu_estabelecimento_id()));
create policy "Consumidor inicia conversa sobre oferta ativa" on public.conversa
    for insert to authenticated
    with check (
        consumidor_id = (select auth.uid())
        and exists (select 1 from public.oferta o where o.id = conversa.oferta_id and o.status = 'ATIVA')
    );

-- mensagem
create policy "Participantes veem as mensagens" on public.mensagem
    for select to authenticated
    using (exists (
        select 1 from public.conversa c
        where c.id = mensagem.conversa_id
          and (c.consumidor_id = (select auth.uid()) or c.estabelecimento_id = (select public.meu_estabelecimento_id()))
    ));
create policy "Consumidor envia mensagens na própria conversa" on public.mensagem
    for insert to authenticated
    with check (
        remetente = 'CONSUMIDOR' and responsavel_id is null
        and exists (select 1 from public.conversa c where c.id = mensagem.conversa_id and c.consumidor_id = (select auth.uid()))
    );
create policy "Responsável envia mensagens nas conversas da loja" on public.mensagem
    for insert to authenticated
    with check (
        remetente = 'RESPONSAVEL' and responsavel_id = (select auth.uid())
        and exists (
            select 1 from public.conversa c
            where c.id = mensagem.conversa_id and c.estabelecimento_id = (select public.meu_estabelecimento_id())
        )
    );

-- reserva
create policy "Participantes veem a reserva" on public.reserva
    for select to authenticated
    using (exists (
        select 1 from public.conversa c
        where c.id = reserva.conversa_id
          and (c.consumidor_id = (select auth.uid()) or c.estabelecimento_id = (select public.meu_estabelecimento_id()))
    ));
create policy "Responsável confirma ou recusa reservas pendentes" on public.reserva
    for update to authenticated
    using (
        status = 'PENDENTE'
        and exists (
            select 1 from public.conversa c
            where c.id = reserva.conversa_id and c.estabelecimento_id = (select public.meu_estabelecimento_id())
        )
    )
    with check (status in ('CONFIRMADA', 'RECUSADA'));

-- Colunas que podem ser alteradas pela aplicação (as demais ficam protegidas)
revoke update on public.estabelecimento from anon, authenticated;
grant update (nome_fantasia, razao_social, telefone, email, cep, logradouro, numero, bairro, cidade, uf,
              horario_funcionamento, formas_pagamento)
    on public.estabelecimento to authenticated;

revoke update on public.responsavel from anon, authenticated;
grant update (nome, telefone) on public.responsavel to authenticated;

revoke update on public.consumidor from anon, authenticated;
grant update (nome, telefone) on public.consumidor to authenticated;

revoke update on public.reserva from anon, authenticated;
grant update (status, respondida_em) on public.reserva to authenticated;


-- =========================================================================
-- Fotos dos produtos (Supabase Storage)
-- Cada estabelecimento grava na pasta com o seu id: produtos/<estabelecimento_id>/<arquivo>
-- =========================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('produtos', 'produtos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "Responsável envia fotos para a pasta da loja" on storage.objects
    for insert to authenticated
    with check (
        bucket_id = 'produtos'
        and (storage.foldername(name))[1] = (select public.meu_estabelecimento_id())::text
    );


-- =========================================================================
-- Chat em tempo real (Supabase Realtime) e tarefa agendada (pg_cron)
-- =========================================================================

alter publication supabase_realtime add table public.mensagem, public.reserva;

-- Todo dia às 03:05 UTC (00:05 em Brasília), marca como vencidas as ofertas fora da validade.
select cron.schedule(
    'marcar-ofertas-vencidas',
    '5 3 * * *',
    $$
    update public.oferta
       set status = 'VENCIDA', encerrada_em = now()
     where status = 'ATIVA' and data_validade < current_date
    $$
);
