-- StockSave · dados de exemplo para a apresentação
-- Cria 4 lojas fictícias e 20 ofertas com as fotos de supabase/seed/fotos (já enviadas para produtos/exemplos).
--
-- Antes de rodar:
--   1. As contas das lojas precisam existir em Authentication > Users (com "Auto Confirm User"):
--      mercado.bompreco@, padaria.sol@, hortifruti.verde@ e mercadinho.ze@stocksave.teste
--   2. Se já rodou antes, rode primeiro limpar_dados_de_exemplo.sql.
--
-- As validades são calculadas a partir do dia em que o script roda (horário de Brasília).
-- Por isso, rode a limpeza e este script na véspera ou no dia da apresentação.
-- Os preços seguem a mesma regra de desconto da função sugerir-preco.
--
-- Como executar: Supabase > SQL Editor > New query > colar este arquivo > Run.

do $$
declare
    hoje        date := (now() at time zone 'America/Sao_Paulo')::date;
    pasta_fotos text := 'https://hxmkvyonwgromjkbykmg.supabase.co/storage/v1/object/public/produtos/exemplos/';
    loja        record;
    produto     record;
    v_usuario   uuid;
    v_loja      bigint;
    v_reconh    bigint;
    v_desconto  numeric;
    v_preco     numeric;
    v_ofertas   integer := 0;
begin
    for loja in
        select * from (values
            ('mercado.bompreco@stocksave.teste', 'Mercado Bom Preço', 'Bom Preço Comércio de Alimentos Ltda', '48291537000184',
             '3132221001', 'contato@bompreco.teste', '30160011', 'Rua da Bahia', '1000', 'Centro',
             'Seg a sáb, 7h às 21h; dom, 8h às 13h', 'Pix, dinheiro e cartão', 'Carlos Andrade'),
            ('padaria.sol@stocksave.teste', 'Padaria Sol', 'Padaria e Confeitaria Sol Ltda', '51720384000158',
             '3132252002', null, '30130151', 'Rua Pernambuco', '850', 'Savassi',
             'Todos os dias, 6h às 20h', 'Pix e cartão', 'Ana Ribeiro'),
            ('hortifruti.verde@stocksave.teste', 'Hortifrúti Verde', 'Verde Hortifrutigranjeiros Ltda', '63948125000168',
             '3134813003', null, '31015180', 'Rua Itajubá', '300', 'Floresta',
             'Seg a sáb, 8h às 19h', 'Pix e dinheiro', 'Paulo Mendes'),
            ('mercadinho.ze@stocksave.teste', 'Mercadinho do Zé', null, '27405816000151',
             '3133844004', null, '30640070', 'Avenida Afonso Vaz de Melo', '640', 'Barreiro',
             'Seg a sáb, 7h às 20h', 'Dinheiro e Pix', 'José Ferreira')
        ) as l(email, nome_fantasia, razao_social, cnpj, telefone, email_loja, cep, logradouro, numero, bairro,
               horario, pagamento, responsavel)
    loop
        select id into v_usuario from auth.users where email = loja.email;
        if v_usuario is null then
            raise exception 'Conta % não encontrada. Crie em Authentication > Users antes de rodar este script.', loja.email;
        end if;
        if exists (select 1 from public.responsavel where id = v_usuario) then
            raise exception 'A conta % já tem uma loja. Rode primeiro limpar_dados_de_exemplo.sql.', loja.email;
        end if;

        insert into public.estabelecimento (
            nome_fantasia, razao_social, cnpj, telefone, email, cep, logradouro, numero, bairro, cidade, uf,
            horario_funcionamento, formas_pagamento
        ) values (
            loja.nome_fantasia, loja.razao_social, loja.cnpj, loja.telefone, loja.email_loja, loja.cep, loja.logradouro,
            loja.numero, loja.bairro, 'Belo Horizonte', 'MG', loja.horario, loja.pagamento
        )
        returning id into v_loja;

        insert into public.responsavel (id, estabelecimento_id, nome, consentimento_lgpd_em)
        values (v_usuario, v_loja, loja.responsavel, now());

        for produto in
            select * from (values
                -- Mercado Bom Preço
                ('mercado.bompreco@stocksave.teste', 'leite-uht-integral-porto-alegre-1l', true,
                 'Leite UHT Integral Porto Alegre 1 L', 'Porto Alegre', 'Laticínios', 5.99, 1, 12, 0.96),
                ('mercado.bompreco@stocksave.teste', 'margarina-qualy-cremosa-com-sal-500g', true,
                 'Margarina Qualy Cremosa com Sal 500 g', 'Qualy', 'Laticínios', 9.49, 5, 8, 0.94),
                ('mercado.bompreco@stocksave.teste', 'linguica-calabresa-tropeira-400g', true,
                 'Linguiça Calabresa Tropeira 400 g', 'Tropeira', 'Frios e embutidos', 18.90, 2, 5, 0.81),
                ('mercado.bompreco@stocksave.teste', 'lasanha-galo-pre-cozida-200g', true,
                 'Lasanha Galo Pré-Cozida 200 g', 'Galo', 'Mercearia', 8.99, 4, 6, 0.92),
                ('mercado.bompreco@stocksave.teste', 'macarrao-linguine-galo-500g', true,
                 'Macarrão Linguine Galo 500 g', 'Galo', 'Mercearia', 6.49, 10, 15, 0.90),
                ('mercado.bompreco@stocksave.teste', 'aji-sal-churrasco-ajinomoto', true,
                 'Aji-Sal Churrasco Ajinomoto', 'Ajinomoto', 'Mercearia', 7.99, 14, 10, 0.93),
                -- Padaria Sol
                ('padaria.sol@stocksave.teste', 'panettone-newbread-gotas-chocolate-400g', false,
                 'Panettone Newbread Gotas de Chocolate 400 g', 'Newbread', 'Padaria', 19.90, 0, 4, 0.95),
                ('padaria.sol@stocksave.teste', 'rosquinhas-barbieri-coco', true,
                 'Rosquinhas Barbieri Coco', 'Barbieri', 'Doces e biscoitos', 8.49, 3, 9, 0.93),
                ('padaria.sol@stocksave.teste', 'biscoito-polvilho-delma-parmesao-chia-90g', true,
                 'Biscoito de Polvilho Delma Parmesão e Chia 90 g', 'Delma', 'Doces e biscoitos', 6.99, 6, 7, 0.91),
                ('padaria.sol@stocksave.teste', 'biscoito-cream-cracker-vilma-170g', true,
                 'Biscoito Cream Cracker Vilma 170 g', 'Vilma', 'Doces e biscoitos', 4.79, 9, 14, 0.97),
                ('padaria.sol@stocksave.teste', 'cafe-fino-grao-tradicional-500g', true,
                 'Café Fino Grão Tradicional 500 g', 'Fino Grão', 'Bebidas', 19.90, 12, 6, 0.89),
                -- Hortifrúti Verde
                ('hortifruti.verde@stocksave.teste', 'aveia-em-flocos-pacha-500g', true,
                 'Aveia em Flocos Pachá 500 g', 'Pachá', 'Mercearia', 8.90, 7, 8, 0.95),
                ('hortifruti.verde@stocksave.teste', 'feijao-carioca-pacha-1kg', true,
                 'Feijão Carioca Pachá 1 kg', 'Pachá', 'Mercearia', 9.99, 13, 10, 0.94),
                ('hortifruti.verde@stocksave.teste', 'fuba-mimoso-pacha-1kg', true,
                 'Fubá Mimoso Pachá 1 kg', 'Pachá', 'Mercearia', 5.49, 2, 6, 0.96),
                ('hortifruti.verde@stocksave.teste', 'cha-leao-erva-doce-10-saches', true,
                 'Chá Leão Erva-Doce 10 sachês', 'Leão', 'Bebidas', 6.79, 5, 5, 0.92),
                ('hortifruti.verde@stocksave.teste', 'azeite-gallo-classico-extra-virgem', true,
                 'Azeite Gallo Clássico Extra Virgem', 'Gallo', 'Mercearia', 39.90, 11, 3, 0.88),
                -- Mercadinho do Zé
                ('mercadinho.ze@stocksave.teste', 'batata-palha-3-irmaos-100g', true,
                 'Batata Palha 3 Irmãos 100 g', '3 Irmãos', 'Mercearia', 7.49, 3, 10, 0.94),
                ('mercadinho.ze@stocksave.teste', 'refresco-vilma-manga', true,
                 'Refresco em Pó Vilma Manga', 'Vilma', 'Bebidas', 3.99, 0, 20, 0.90),
                ('mercadinho.ze@stocksave.teste', 'hipercalorico-dark-mass-3kg', true,
                 'Hipercalórico Dark Mass Chocolate 3 kg', 'Dark Lab', 'Outros', 129.90, 8, 2, 0.87),
                ('mercadinho.ze@stocksave.teste', 'creatina-dark-lab-150g', false,
                 'Creatina Dark Lab 150 g', 'Dark Lab', 'Outros', 79.90, 6, 3, 0.85)
            ) as p(email_loja, arquivo, tem_foto_validade, nome, marca, categoria, preco_original, dias, quantidade, confianca)
            where p.email_loja = loja.email
        loop
            -- Mesma regra de sugerir-preco: vence hoje 60%; 1-2 dias 50%; 3-6 dias 35%; 7 ou mais 20%.
            v_desconto := case
                when produto.dias = 0 then 0.60
                when produto.dias <= 2 then 0.50
                when produto.dias <= 6 then 0.35
                else 0.20
            end;
            v_preco := greatest(0.01, round(produto.preco_original * (1 - v_desconto), 2));

            insert into public.reconhecimento_ia (
                responsavel_id, url_imagem, url_imagem_validade, nome_identificado, marca_identificada,
                categoria_identificada, validade_identificada, preco_sugerido, confianca, tempo_processamento_ms
            ) values (
                v_usuario,
                pasta_fotos || produto.arquivo || '.jpg',
                case when produto.tem_foto_validade then pasta_fotos || produto.arquivo || '-validade.jpg' end,
                produto.nome, produto.marca, produto.categoria, hoje + produto.dias, v_preco, produto.confianca,
                4000 + (random() * 6000)::int
            )
            returning id into v_reconh;

            insert into public.oferta (
                estabelecimento_id, reconhecimento_ia_id, nome_produto, marca, categoria, url_imagem, data_validade,
                preco_original, preco_sugerido, preco_promocional, quantidade, status, publicada_em
            ) values (
                v_loja, v_reconh, produto.nome, produto.marca, produto.categoria, pasta_fotos || produto.arquivo || '.jpg',
                hoje + produto.dias, produto.preco_original, v_preco, v_preco, produto.quantidade, 'ATIVA', now()
            );
            v_ofertas := v_ofertas + 1;
        end loop;
    end loop;

    raise notice 'Dados de exemplo criados: 4 lojas e % ofertas, com validades a partir de %.', v_ofertas, hoje;
end
$$;
