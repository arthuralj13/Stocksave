# Projeto da Solução

Esta seção apresenta como o **StockSave** será construído: a arquitetura da solução e as tecnologias de cada camada, o fluxo de atividades de cada perfil de usuário, o fluxo de telas e os protótipos de baixa fidelidade.

## Arquitetura da Solução

### Visão em camadas

A solução é organizada em quatro camadas. Os usuários acessam a **aplicação web** pelo navegador. A aplicação chama os **serviços e funções** em nuvem, e esses serviços leem e gravam na **camada de dados**. A Inteligência Artificial (Google Gemini) é um serviço externo chamado apenas pelas funções do servidor, para que a chave da API nunca fique exposta no navegador.

<img src="imagem/arquitetura/arquitetura-camadas.png" alt="Arquitetura em camadas do StockSave" width="100%">

| Camada | Responsabilidade | Tecnologias |
|---|---|---|
| Usuário | Consumidor e responsável pelo estabelecimento acessam pelo navegador | Navegador do smartphone ou computador |
| Aplicação | Telas da área pública e da área do estabelecimento | React, Vite, JavaScript, HTML5, CSS3, React Router, supabase-js · hospedagem no Netlify |
| Serviços / Funções | Autenticação (responsável com e-mail e senha, consumidor com conta Google), API de dados (cadastrar, pesquisar, editar e encerrar), conversa em tempo real com o vendedor e funções com as regras de negócio | Supabase Auth, Supabase PostgREST, Supabase Realtime, Supabase Edge Functions · Google Gemini API |
| Dados | Armazenamento dos registros e das fotos dos produtos | PostgreSQL, Supabase Storage, pg_cron |

### Nível 2: Diagrama de Contêineres

O diagrama de contêineres (modelo C4) mostra as partes executáveis do StockSave, a tecnologia de cada uma e como elas se comunicam.

<img src="imagem/arquitetura/c4-nivel2-conteineres.png" alt="Diagrama de contêineres do StockSave" width="100%">

- **Hospedagem Web (Netlify):** entrega os arquivos da aplicação ao navegador.
- **Single-Page Application (React + Vite):** todas as telas usadas pelo consumidor e pelo responsável. O carrinho do consumidor fica guardado no próprio navegador.
- **Autenticação (Supabase Auth):** login dos responsáveis com e-mail e senha e dos consumidores com a conta Google.
- **API de Dados (Supabase PostgREST):** cadastrar, pesquisar, editar e encerrar ofertas, editar o estabelecimento e registrar as conversas e mensagens, sempre respeitando as regras de acesso.
- **Funções de Serviço (Supabase Edge Functions):** `analisar-produto`, `sugerir-preco` e `chatbot`.
- **Tempo real (Supabase Realtime):** entrega na hora as mensagens trocadas entre o consumidor e o vendedor.
- **Armazenamento de Imagens (Supabase Storage)** e **Banco de Dados (PostgreSQL):** guardam as fotos e os registros.
- **Tarefa Agendada (pg_cron):** marca como vencidas as ofertas fora da validade.
- **Google Gemini API (externo):** lê o rótulo do produto e gera as respostas do StockBot às dúvidas dos consumidores.

### Nível 3: Diagrama de Componentes

O diagrama de componentes detalha o back-end: os recursos da API, as funções de serviço, os adaptadores de integração e a persistência, com os requisitos atendidos por cada componente.

<img src="imagem/arquitetura/c4-nivel3-componentes.png" alt="Diagrama de componentes do StockSave" width="100%">

## Fluxo de Atividades

### Funções por perfil de usuário

| Perfil | Função | Operação | Tela | Requisito |
|---|---|---|---|---|
| Consumidor | Ver a lista de ofertas | Consultar | 1 | RF-08 |
| Consumidor | Pesquisar e filtrar ofertas | **Pesquisar** | 2 | RF-11 |
| Consumidor | Ver detalhes da oferta | Consultar | 3 | RF-09 |
| Consumidor | Tirar dúvidas com o StockBot | Consultar | 3 | RF-10 |
| Consumidor | Adicionar produtos ao carrinho | **Cadastrar** (item) | 3, 15 | RF-18 |
| Consumidor | Alterar ou remover itens do carrinho | **Editar** | 15 | RF-18 |
| Consumidor | Entrar com a conta Google | Acessar | 4 | RF-16 |
| Consumidor | Enviar o pedido e conversar com o vendedor | **Cadastrar** (mensagem) | 4 | RF-19 |
| Consumidor | Acompanhar minhas conversas | **Pesquisar** | 5 | RF-19 |
| Responsável | Cadastrar estabelecimento e responsável | **Cadastrar** | 6 | RF-01 |
| Responsável | Fazer login | Acessar | 7 | RF-02 |
| Responsável | Pesquisar as próprias ofertas | **Pesquisar** | 8 | RF-15 |
| Responsável | Cadastrar oferta (foto, IA e preço) | **Cadastrar** | 9, 10, 11 | RF-03 a RF-06 |
| Responsável | Editar oferta | **Editar** | 12 | RF-12 |
| Responsável | Encerrar oferta | **Encerrar** | 12 | RF-07 |
| Responsável | Ver as conversas e os pedidos dos consumidores | **Pesquisar** | 13 | RF-14 |
| Responsável | Responder às mensagens dos consumidores | **Cadastrar** (mensagem) | 13 | RF-17 |
| Responsável | Editar dados do estabelecimento | **Editar** | 14 | RF-13 |

### Consumidor

<img src="imagem/fluxos/fluxo-atividades-consumidor.png" alt="Fluxo de atividades do consumidor" width="560">

### Responsável pelo estabelecimento

<img src="imagem/fluxos/fluxo-atividades-responsavel.png" alt="Fluxo de atividades do responsável pelo estabelecimento" width="100%">

A criação de uma oferta leva **4 etapas** (foto → dados → preço → publicar), dentro do limite de 5 etapas definido no RNF-04.

## Fluxo de Telas

Os wireframes abaixo estão na ordem em que aparecem no fluxo de atividades. Os números indicam a sequência e as setas mostram a ação que leva de uma tela à outra.

<img src="imagem/fluxos/fluxo-telas-consumidor.png" alt="Fluxo de telas do consumidor" width="100%">

<img src="imagem/fluxos/fluxo-telas-responsavel.png" alt="Fluxo de telas do responsável pelo estabelecimento" width="100%">

## Protótipo

Desenvolver um protótipo é uma das maneiras mais ágeis e econômicas de validar uma ideia, conceito ou funcionalidade. Ele permite interagir, avaliar, modificar e aprovar as principais características de uma interface antes da fase de desenvolvimento.

### Protótipo de baixa fidelidade

As telas foram desenhadas para celular, pois a maioria dos consumidores e comerciantes deve acessar a aplicação pelo smartphone. Na versão para computador, o mesmo conteúdo é reorganizado em mais colunas. Elas estão na ordem do fluxo de atividades.

#### Consumidor

##### Tela 1 – Início: lista de ofertas

Lista as ofertas ativas com foto, preço original, preço promocional, validade e estabelecimento.
**Requisitos:** RF-08.

<img src="imagem/prototipos/01-inicio-ofertas.png" alt="Tela 1 - Início: lista de ofertas" width="320">

##### Tela 2 – Pesquisar e filtrar ofertas

O consumidor pesquisa pelo nome do produto e filtra por categoria, bairro e prazo de validade.
**Requisitos:** RF-11.

<img src="imagem/prototipos/02-pesquisar-ofertas.png" alt="Tela 2 - Pesquisar e filtrar ofertas" width="320">

##### Tela 3 – Detalhes da oferta

Mostra todas as informações da oferta e do estabelecimento. O consumidor escolhe a quantidade e pode adicionar o produto ao carrinho, falar direto com o vendedor ou tirar dúvidas com o StockBot, que responde com os dados da oferta e da loja. As dúvidas não exigem login e não ficam guardadas.
**Requisitos:** RF-09, RF-10, RF-18.

<img src="imagem/prototipos/03-detalhes-oferta.png" alt="Tela 3 - Detalhes da oferta" width="320">

##### Tela 15 – Carrinho

Os produtos ficam separados por loja, com a quantidade, o preço e o total de cada uma. O carrinho fica guardado no navegador e não exige login. Os produtos **não ficam reservados**: outras pessoas ainda podem comprá-los, e o carrinho avisa quando uma oferta acabou ou teve o estoque reduzido. Em cada loja, o botão "Falar com o vendedor" leva o pedido para a conversa.
**Requisitos:** RF-18.

<img src="imagem/prototipos/15-carrinho.png" alt="Tela 15 - Carrinho" width="320">

##### Tela 4 – Conversa com o vendedor

Na primeira vez, o consumidor entra com a conta Google e confirma nome, telefone (opcional) e o aceite da política de privacidade. A conversa já vem com uma mensagem pronta com os produtos, as quantidades e o total do pedido; o consumidor revisa e envia. Depois, combina com o vendedor o pagamento e a retirada ou entrega. Existe uma conversa por consumidor e loja.
**Requisitos:** RF-16, RF-19.

<img src="imagem/prototipos/04-conversa-vendedor.png" alt="Tela 4 - Conversa com o vendedor" width="320">

##### Tela 5 – Minhas conversas

Lista as conversas do consumidor com as lojas, das mais recentes para as mais antigas, com a última mensagem de cada uma.
**Requisitos:** RF-19.

<img src="imagem/prototipos/05-minhas-conversas.png" alt="Tela 5 - Minhas conversas" width="320">

#### Responsável pelo estabelecimento

##### Tela 6 – Cadastro do estabelecimento

Cadastro do responsável e do estabelecimento, com aceite da política de privacidade.
**Requisitos:** RF-01, RNF-05.

<img src="imagem/prototipos/06-cadastro-estabelecimento.png" alt="Tela 6 - Cadastro do estabelecimento" width="320">

##### Tela 7 – Login do estabelecimento

Acesso do responsável à área do estabelecimento.
**Requisitos:** RF-02.

<img src="imagem/prototipos/07-login.png" alt="Tela 7 - Login do estabelecimento" width="320">

##### Tela 8 – Painel: minhas ofertas e pesquisa

Lista as ofertas separadas em ativas, encerradas e vencidas, com pesquisa por nome e os atalhos para nova oferta, conversas e dados do estabelecimento.
**Requisitos:** RF-07, RF-15.

<img src="imagem/prototipos/08-painel-ofertas.png" alt="Tela 8 - Painel: minhas ofertas e pesquisa" width="320">

##### Tela 9 – Cadastrar oferta · Etapa 1: foto

O responsável fotografa o produto (rótulo e data de validade) para a análise da IA.
**Requisitos:** RF-03, RNF-04.

<img src="imagem/prototipos/09-cadastrar-oferta-foto.png" alt="Tela 9 - Cadastrar oferta: foto" width="320">

##### Tela 10 – Cadastrar oferta · Etapa 2: revisar dados da IA

Os campos preenchidos pela IA aparecem marcados e podem ser corrigidos. O responsável informa o preço original e a quantidade.
**Requisitos:** RF-03, RF-04.

<img src="imagem/prototipos/10-cadastrar-oferta-dados-ia.png" alt="Tela 10 - Cadastrar oferta: revisar dados da IA" width="320">

##### Tela 11 – Cadastrar oferta · Etapas 3 e 4: preço e publicação

O sistema mostra o preço sugerido com base na validade. O responsável aceita ou altera o valor, confere o resumo e publica.
**Requisitos:** RF-05, RF-06.

<img src="imagem/prototipos/11-cadastrar-oferta-preco.png" alt="Tela 11 - Cadastrar oferta: preço e publicação" width="320">

##### Tela 12 – Editar ou encerrar oferta

O responsável edita os dados, o preço ou a quantidade da oferta, ou a encerra.
**Requisitos:** RF-07, RF-12.

<img src="imagem/prototipos/12-editar-encerrar-oferta.png" alt="Tela 12 - Editar ou encerrar oferta" width="320">

##### Tela 13 – Conversas com os consumidores

Lista as conversas da loja, com a última mensagem e o aviso das que aguardam resposta. Ao abrir uma conversa, o responsável vê o pedido enviado pelo consumidor, confirma a disponibilidade e combina o pagamento e a retirada ou entrega. As mensagens chegam na hora.
**Requisitos:** RF-14, RF-17.

<img src="imagem/prototipos/13-conversas.png" alt="Tela 13 - Conversas com os consumidores" width="320">

##### Tela 14 – Meu estabelecimento (editar dados)

O responsável edita endereço, telefone, horário e formas de pagamento do estabelecimento.
**Requisitos:** RF-13.

<img src="imagem/prototipos/14-meu-estabelecimento.png" alt="Tela 14 - Meu estabelecimento" width="320">

### Rastreabilidade: requisitos × telas

| Requisito | Tela(s) |
|---|---|
| RF-01 – Cadastro de estabelecimentos e responsáveis | 6 |
| RF-02 – Login do responsável | 7 |
| RF-03 – Identificação do produto por IA | 9, 10 |
| RF-04 – Revisão dos dados da IA | 10 |
| RF-05 – Sugestão de preço promocional | 11 |
| RF-06 – Aceitar ou alterar o preço | 11 |
| RF-07 – Encerrar oferta | 8, 12 |
| RF-08 – Lista de ofertas | 1 |
| RF-09 – Detalhes da oferta | 3 |
| RF-10 – Dúvidas com o StockBot | 3 |
| RF-11 – Pesquisar e filtrar ofertas | 2 |
| RF-12 – Editar oferta | 12 |
| RF-13 – Editar dados do estabelecimento | 14 |
| RF-14 – Ver conversas e pedidos | 13 |
| RF-15 – Pesquisar as próprias ofertas | 8 |
| RF-16 – Login do consumidor com Google | 4 |
| RF-17 – Responsável responde no chat | 13 |
| RF-18 – Carrinho | 3, 15 |
| RF-19 – Conversa com o vendedor | 4, 5 |

## Diagrama de Classes

O diagrama de classes mostra as classes do StockSave, seus atributos, as operações que correspondem às funções de cada perfil (cadastrar, pesquisar, editar e encerrar) e os relacionamentos entre elas. As classes seguem as mesmas entidades do modelo de dados.

<img src="imagem/banco-de-dados/diagrama-de-classes.png" alt="Diagrama de classes do StockSave" width="100%">

| Classe | Descrição |
| --- | --- |
| Estabelecimento | Mercado ou loja que publica as ofertas. |
| Responsavel | Usuário que administra o estabelecimento e entra com e-mail e senha. |
| Consumidor | Usuário que entra com a conta Google para conversar com o vendedor. |
| ReconhecimentoIA | Resultado original da IA para cada foto enviada. |
| Oferta | Produto próximo do vencimento anunciado com preço reduzido. |
| Conversa | Chat entre um consumidor e um estabelecimento. Existe uma por consumidor e loja. |
| Mensagem | Cada mensagem da conversa, enviada pelo consumidor ou por um responsável. |
| Carrinho e ItemCarrinho | Produtos escolhidos pelo consumidor, separados por loja. Ficam guardados no navegador, e não no banco, e não reservam o produto. |
| StockBot | Assistente de IA que responde às dúvidas sobre uma oferta. As perguntas e respostas não são guardadas. |

## Banco de Dados / Modelo de Dados

O modelo de dados do **StockSave** foi elaborado a partir dos requisitos funcionais e não funcionais do projeto. Ele contempla o cadastro de estabelecimentos e seus responsáveis (RF-01, RF-02, RF-13), o reconhecimento de produtos por Inteligência Artificial e a sugestão de preço (RF-03 a RF-06), o ciclo de vida e a pesquisa das ofertas (RF-07 a RF-09, RF-11, RF-12, RF-15), o login dos consumidores com a conta Google (RF-16) e a conversa entre o consumidor e o vendedor (RF-14, RF-17, RF-19). O carrinho (RF-18) fica guardado no navegador do consumidor, e as dúvidas respondidas pelo StockBot (RF-10) não são gravadas no banco.

Os dados são armazenados em um banco de dados PostgreSQL hospedado no Supabase, e as imagens dos produtos ficam no Supabase Storage, sendo guardada no banco apenas a URL de cada imagem (RNF-02). O login é feito pelo **Supabase Auth**: os responsáveis entram com e-mail e senha, e os consumidores com a conta Google. O e-mail e a senha ficam na tabela `auth.users`, gerenciada pelo próprio Supabase, e as tabelas `responsavel` e `consumidor` usam o mesmo identificador do usuário (`id`).

Os scripts do banco, com as tabelas, as funções, as regras de acesso, o armazenamento de fotos e a tarefa agendada, estão em [`código-fonte/supabase/migrations`](../código-fonte/supabase/migrations).

### Fluxo de criação de uma oferta

O estabelecimento não realiza cadastro manual de produtos. Toda oferta começa com o envio de uma foto:

1. O responsável envia a foto do produto e, se quiser, uma segunda foto da parte da embalagem com a data de validade.
2. A IA identifica as informações do produto (nome, marca, categoria e data de validade). Esse resultado é registrado na tabela `reconhecimento_ia`, e o sistema grava nela o preço promocional sugerido.
3. A partir do reconhecimento, é criada uma `oferta` com status `RASCUNHO`, já preenchida com os dados identificados.
4. O responsável revisa a oferta e, se quiser, edita alguma informação ou o preço sugerido (RF-04, RF-06).
5. O responsável publica a oferta, que passa para o status `ATIVA`.

Como o resultado original da IA fica guardado em `reconhecimento_ia` e os dados finais ficam em `oferta`, é possível comparar as duas tabelas para saber o que o responsável alterou.

### Fluxo do carrinho e da conversa com o vendedor

1. O consumidor vê as ofertas, tira dúvidas com o StockBot (RF-10) e monta o carrinho (RF-18) sem login. O carrinho fica no navegador e não reserva os produtos.
2. Ao tocar em "Falar com o vendedor", o consumidor entra com a conta Google (RF-16). No primeiro acesso, confirma o nome, o telefone (opcional) e o aceite da política de privacidade, e o cadastro é criado na tabela `consumidor`.
3. Na primeira mensagem para uma loja, é criada uma `conversa` entre aquele consumidor e o estabelecimento. Existe no máximo uma conversa por consumidor e loja.
4. A primeira mensagem já leva o pedido (produtos, quantidades e total). Cada mensagem é registrada em `mensagem`, com o remetente `CONSUMIDOR` ou `RESPONSAVEL`, e atualiza a data da conversa, para as listas mostrarem as mais recentes primeiro.
5. O responsável vê as conversas da loja (RF-14), confirma a disponibilidade e combina o pagamento e a retirada ou entrega (RF-17). As mensagens aparecem na hora para os dois lados (Supabase Realtime).

> **Observação (LGPD, RNF-05):** do consumidor são guardados apenas o nome, o e-mail da conta Google, o telefone (opcional) e a data em que ele aceitou a política de privacidade. Ao excluir o cadastro, o consumidor apaga também as suas conversas e mensagens. O responsável só vê os dados dos consumidores que conversaram com o seu estabelecimento.

### Diagrama Entidade-Relacionamento (DER)

```mermaid
erDiagram
    ESTABELECIMENTO ||--|{ RESPONSAVEL : "possui"
    ESTABELECIMENTO ||--o{ OFERTA : "publica"
    RESPONSAVEL ||--o{ RECONHECIMENTO_IA : "envia foto"
    RECONHECIMENTO_IA ||--o| OFERTA : "origina"
    CONSUMIDOR ||--o{ CONVERSA : "inicia"
    ESTABELECIMENTO ||--o{ CONVERSA : "atende"
    CONVERSA ||--o{ MENSAGEM : "contém"
    RESPONSAVEL ||--o{ MENSAGEM : "responde"

    ESTABELECIMENTO {
        bigint id PK
        string nome_fantasia
        string razao_social
        string cnpj UK
        string telefone
        string email
        string cep
        string logradouro
        string numero
        string bairro
        string cidade
        string uf
        string horario_funcionamento
        string formas_pagamento
        datetime criado_em
        boolean ativo
    }

    RESPONSAVEL {
        uuid id PK, FK
        bigint estabelecimento_id FK
        string nome
        string telefone
        datetime consentimento_lgpd_em
        datetime criado_em
        boolean ativo
    }

    CONSUMIDOR {
        uuid id PK, FK
        string nome
        string email
        string telefone
        datetime consentimento_lgpd_em
        datetime criado_em
    }

    RECONHECIMENTO_IA {
        bigint id PK
        uuid responsavel_id FK
        string url_imagem
        string nome_identificado
        string marca_identificada
        string categoria_identificada
        date validade_identificada
        decimal preco_sugerido
        decimal confianca
        int tempo_processamento_ms
        datetime criado_em
        string url_imagem_validade
    }

    OFERTA {
        bigint id PK
        bigint estabelecimento_id FK
        bigint reconhecimento_ia_id FK
        string nome_produto
        string marca
        string categoria
        string url_imagem
        date data_validade
        decimal preco_original
        decimal preco_sugerido
        decimal preco_promocional
        int quantidade
        string status
        datetime criado_em
        datetime publicada_em
        datetime encerrada_em
    }

    CONVERSA {
        bigint id PK
        uuid consumidor_id FK
        bigint estabelecimento_id FK
        datetime criada_em
        datetime atualizada_em
    }

    MENSAGEM {
        bigint id PK
        bigint conversa_id FK
        string remetente
        uuid responsavel_id FK
        string conteudo
        datetime criada_em
    }

```

#### Relacionamentos

| Relacionamento | Cardinalidade | Descrição |
| --- | --- | --- |
| Estabelecimento — Responsável | 1 : N | Um estabelecimento possui um ou mais responsáveis autorizados; cada responsável pertence a um único estabelecimento. |
| Estabelecimento — Oferta | 1 : N | Um estabelecimento pode publicar várias ofertas. |
| Responsável — Reconhecimento IA | 1 : N | Cada foto enviada gera um registro de reconhecimento, associado ao responsável que a enviou. |
| Reconhecimento IA — Oferta | 1 : 0..1 | Toda oferta se origina de exatamente um reconhecimento. Um reconhecimento pode não gerar oferta, caso o responsável desista antes de concluir. |
| Consumidor — Conversa | 1 : N | Um consumidor pode conversar com várias lojas, mas tem só uma conversa com cada loja. |
| Estabelecimento — Conversa | 1 : N | Uma loja recebe conversas de vários consumidores. |
| Conversa — Mensagem | 1 : N | Uma conversa reúne as mensagens do consumidor e dos responsáveis da loja. |
| Responsável — Mensagem | 1 : N | Quando a mensagem é de um responsável, fica registrado qual responsável a enviou. |

### Esquema Relacional

- **estabelecimento** (<u>id</u>, nome_fantasia, razao_social, cnpj, telefone, email, cep, logradouro, numero, bairro, cidade, uf, horario_funcionamento, formas_pagamento, criado_em, ativo)
- **responsavel** (<u>*id*</u>, *estabelecimento_id*, nome, telefone, consentimento_lgpd_em, criado_em, ativo)
- **consumidor** (<u>*id*</u>, nome, email, telefone, consentimento_lgpd_em, criado_em)
- **reconhecimento_ia** (<u>id</u>, *responsavel_id*, url_imagem, nome_identificado, marca_identificada, categoria_identificada, validade_identificada, preco_sugerido, confianca, tempo_processamento_ms, criado_em, url_imagem_validade)
- **oferta** (<u>id</u>, *estabelecimento_id*, *reconhecimento_ia_id*, nome_produto, marca, categoria, url_imagem, data_validade, preco_original, preco_sugerido, preco_promocional, quantidade, status, criado_em, publicada_em, encerrada_em)
- **conversa** (<u>id</u>, *consumidor_id*, *estabelecimento_id*, criada_em, atualizada_em)
- **mensagem** (<u>id</u>, *conversa_id*, remetente, *responsavel_id*, conteudo, criada_em)

*Legenda: atributos <u>sublinhados</u> são chaves primárias; atributos em itálico são chaves estrangeiras. Em `responsavel` e `consumidor`, o `id` é ao mesmo tempo chave primária e chave estrangeira para `auth.users` (Supabase Auth).*

### Dicionário de Dados

#### Tabela `estabelecimento`

Armazena os estabelecimentos cadastrados na plataforma (RF-01, RF-09, RF-13).

| Atributo | Tipo | Restrições | Descrição |
| --- | --- | --- | --- |
| id | BIGINT | PK, gerado automaticamente | Identificador do estabelecimento. |
| nome_fantasia | VARCHAR(120) | NOT NULL | Nome exibido aos consumidores. |
| razao_social | VARCHAR(150) | | Razão social do estabelecimento. |
| cnpj | CHAR(14) | UNIQUE, NOT NULL | CNPJ sem pontuação, aceitando o formato alfanumérico (12 letras ou números + 2 dígitos verificadores). |
| telefone | VARCHAR(20) | NOT NULL, só números (10 ou 11 dígitos) | Telefone do estabelecimento, exibido nos detalhes da oferta. |
| email | VARCHAR(150) | | E-mail de contato do estabelecimento. |
| cep | CHAR(8) | NOT NULL, só números | CEP. |
| logradouro | VARCHAR(150) | NOT NULL | Rua/avenida. |
| numero | VARCHAR(10) | | Número do endereço. |
| bairro | VARCHAR(80) | NOT NULL | Bairro. |
| cidade | VARCHAR(80) | NOT NULL | Cidade. |
| uf | CHAR(2) | NOT NULL | Unidade federativa. |
| horario_funcionamento | VARCHAR(200) | | Horário de funcionamento, informado ao consumidor e usado pelo StockBot nas respostas. |
| formas_pagamento | VARCHAR(200) | | Formas de pagamento aceitas. Apenas informativo: nenhum pagamento passa pela plataforma. |
| criado_em | TIMESTAMPTZ | NOT NULL, DEFAULT agora | Data e hora do cadastro. |
| ativo | BOOLEAN | NOT NULL, DEFAULT true | Indica se o estabelecimento está ativo na plataforma. |

#### Tabela `responsavel`

Armazena os usuários que administram o estabelecimento e acessam o sistema com e-mail e senha (RF-01, RF-02). O e-mail e a senha ficam no Supabase Auth.

| Atributo | Tipo | Restrições | Descrição |
| --- | --- | --- | --- |
| id | UUID | PK, FK para `auth.users` | Mesmo identificador do usuário no Supabase Auth. |
| estabelecimento_id | BIGINT | FK, NOT NULL | Estabelecimento ao qual o responsável pertence. |
| nome | VARCHAR(120) | NOT NULL | Nome do responsável. |
| telefone | VARCHAR(20) | só números (10 ou 11 dígitos) | Telefone do responsável. |
| consentimento_lgpd_em | TIMESTAMPTZ | NOT NULL | Data e hora em que aceitou a política de privacidade (RNF-05). |
| criado_em | TIMESTAMPTZ | NOT NULL, DEFAULT agora | Data e hora do cadastro. |
| ativo | BOOLEAN | NOT NULL, DEFAULT true | Permite desativar o acesso sem excluir o registro. |

#### Tabela `consumidor`

Armazena os consumidores que entraram com a conta Google para conversar com o vendedor (RF-16, RF-19). Quem só navega pelas ofertas não precisa de cadastro.

| Atributo | Tipo | Restrições | Descrição |
| --- | --- | --- | --- |
| id | UUID | PK, FK para `auth.users` | Mesmo identificador do usuário no Supabase Auth. |
| nome | VARCHAR(120) | NOT NULL | Nome do consumidor, vindo da conta Google. |
| email | VARCHAR(150) | NOT NULL | E-mail da conta Google. |
| telefone | VARCHAR(20) | só números (10 ou 11 dígitos) | Telefone opcional, para o estabelecimento combinar a retirada. |
| consentimento_lgpd_em | TIMESTAMPTZ | NOT NULL | Data e hora em que aceitou a política de privacidade (RNF-05). |
| criado_em | TIMESTAMPTZ | NOT NULL, DEFAULT agora | Data e hora do cadastro. |

#### Tabela `reconhecimento_ia`

Registra cada foto enviada e o resultado retornado pela Inteligência Artificial (RF-03, RF-05). Os dados desta tabela não são alterados pelo responsável: eles representam exatamente o que a IA identificou, o que permite comparar com os dados finais da oferta e medir o tempo de resposta (RNF-03).

| Atributo | Tipo | Restrições | Descrição |
| --- | --- | --- | --- |
| id | BIGINT | PK, gerado automaticamente | Identificador do reconhecimento. |
| responsavel_id | UUID | FK, NOT NULL | Responsável que enviou a foto. |
| url_imagem | VARCHAR(500) | NOT NULL | URL da foto no Supabase Storage. |
| nome_identificado | VARCHAR(150) | | Nome do produto identificado pela IA. |
| marca_identificada | VARCHAR(80) | | Marca identificada pela IA. |
| categoria_identificada | VARCHAR(60) | | Categoria identificada pela IA, entre as categorias da aplicação (ex.: Laticínios, Padaria, Bebidas). |
| validade_identificada | DATE | | Data de validade identificada pela IA. |
| preco_sugerido | NUMERIC(10,2) | CHECK ≥ 0 | Preço promocional sugerido pelo sistema. |
| confianca | NUMERIC(4,3) | CHECK entre 0 e 1 | Grau de confiança informado pela IA no reconhecimento. |
| tempo_processamento_ms | INTEGER | | Tempo total de processamento em milissegundos. |
| criado_em | TIMESTAMPTZ | NOT NULL, DEFAULT agora | Data e hora do envio. |
| url_imagem_validade | VARCHAR(500) | | URL da segunda foto (opcional), da parte da embalagem com a data de validade. |

#### Tabela `oferta`

Representa um produto anunciado com preço reduzido (RF-04 a RF-09, RF-11, RF-12, RF-15). Os dados do produto são preenchidos automaticamente a partir do reconhecimento da IA e podem ser editados pelo responsável antes da publicação.

| Atributo | Tipo | Restrições | Descrição |
| --- | --- | --- | --- |
| id | BIGINT | PK, gerado automaticamente | Identificador da oferta. |
| estabelecimento_id | BIGINT | FK, NOT NULL | Estabelecimento que publicou a oferta. |
| reconhecimento_ia_id | BIGINT | FK, UNIQUE, NOT NULL | Reconhecimento da IA que originou a oferta. |
| nome_produto | VARCHAR(150) | NOT NULL | Nome do produto, identificado pela IA e confirmado ou editado pelo responsável. |
| marca | VARCHAR(80) | | Marca do produto. |
| categoria | VARCHAR(60) | | Categoria do produto. |
| url_imagem | VARCHAR(500) | NOT NULL | URL da imagem exibida ao consumidor. |
| data_validade | DATE | NOT NULL | Data de validade confirmada pelo responsável. |
| preco_original | NUMERIC(10,2) | NOT NULL, CHECK > 0 | Preço normal do produto. |
| preco_sugerido | NUMERIC(10,2) | CHECK ≥ 0 | Preço sugerido pelo sistema no momento da criação. |
| preco_promocional | NUMERIC(10,2) | NOT NULL, CHECK > 0 e ≤ preco_original | Preço final definido pelo responsável. |
| quantidade | INTEGER | NOT NULL, CHECK ≥ 0 | Quantidade de unidades disponíveis. |
| status | VARCHAR(10) | NOT NULL, DEFAULT 'RASCUNHO' | Situação da oferta (ver tabela abaixo). |
| criado_em | TIMESTAMPTZ | NOT NULL, DEFAULT agora | Data e hora de criação. |
| publicada_em | TIMESTAMPTZ | | Data e hora em que a oferta foi publicada. |
| encerrada_em | TIMESTAMPTZ | | Data e hora em que a oferta foi encerrada ou venceu. |

**Valores possíveis de `status`:**

| Valor | Significado |
| --- | --- |
| RASCUNHO | Oferta criada a partir do reconhecimento da IA, aguardando revisão do responsável. Não é exibida aos consumidores. |
| ATIVA | Oferta publicada e visível na lista de ofertas (RF-08). |
| ENCERRADA | Oferta encerrada manualmente pelo responsável (RF-07). |
| VENCIDA | Oferta encerrada automaticamente após a data de validade, por uma tarefa diária (pg_cron). |

#### Tabela `conversa`

Registra a conversa entre um consumidor e um estabelecimento (RF-14, RF-19). Participam o consumidor e os responsáveis da loja.

| Atributo | Tipo | Restrições | Descrição |
| --- | --- | --- | --- |
| id | BIGINT | PK, gerado automaticamente | Identificador da conversa. |
| consumidor_id | UUID | FK, NOT NULL | Consumidor que iniciou a conversa. |
| estabelecimento_id | BIGINT | FK, NOT NULL | Estabelecimento com quem o consumidor conversa. Só pode ser uma loja ativa. |
| criada_em | TIMESTAMPTZ | NOT NULL, DEFAULT agora | Data e hora de início da conversa. |
| atualizada_em | TIMESTAMPTZ | NOT NULL, DEFAULT agora | Data e hora da última mensagem, atualizada pelo banco a cada mensagem nova. |

Restrição: só pode haver uma conversa por consumidor e estabelecimento (UNIQUE em `consumidor_id`, `estabelecimento_id`).

#### Tabela `mensagem`

Guarda as mensagens trocadas em cada conversa (RF-17, RF-19). As mensagens aparecem na hora para os participantes (Supabase Realtime). As dúvidas respondidas pelo StockBot não são gravadas aqui.

| Atributo | Tipo | Restrições | Descrição |
| --- | --- | --- | --- |
| id | BIGINT | PK, gerado automaticamente | Identificador da mensagem. |
| conversa_id | BIGINT | FK, NOT NULL | Conversa à qual a mensagem pertence. |
| remetente | VARCHAR(12) | NOT NULL, CHECK IN ('CONSUMIDOR', 'RESPONSAVEL') | Quem enviou a mensagem. |
| responsavel_id | UUID | FK | Responsável que enviou a mensagem. Preenchido só quando o remetente é `RESPONSAVEL`. |
| conteudo | TEXT | NOT NULL, de 1 a 2000 caracteres | Texto da mensagem. |
| criada_em | TIMESTAMPTZ | NOT NULL, DEFAULT agora | Data e hora do envio. |

### Modelo Físico do Banco de Dados

Abaixo está o script de criação das tabelas e dos índices em PostgreSQL (Supabase), no estado atual do banco, ou seja, depois de aplicadas as quatro migrações da pasta [`código-fonte/supabase/migrations`](../código-fonte/supabase/migrations):

| Migração | O que faz |
| --- | --- |
| `20261026000000_esquema_inicial.sql` | Cria as tabelas, as funções, as regras de acesso (RLS), o armazenamento das fotos, o tempo real e a tarefa agendada. |
| `20261027000000_cnpj_alfanumerico_e_telefones.sql` | Aceita o CNPJ com letras e grava os telefones só com números. |
| `20261103000000_segunda_foto_reconhecimento.sql` | Acrescenta a segunda foto (data de validade) ao reconhecimento da IA. |
| `20261118000000_carrinho_e_conversa_com_vendedor.sql` | Remove a reserva e passa a conversa a ser entre o consumidor e a loja. |

```sql
CREATE TABLE public.estabelecimento (
    id                     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome_fantasia          VARCHAR(120) NOT NULL,
    razao_social           VARCHAR(150),
    cnpj                   CHAR(14)     NOT NULL UNIQUE CHECK (cnpj ~ '^[0-9A-Z]{12}[0-9]{2}$'),
    telefone               VARCHAR(20)  NOT NULL CHECK (telefone ~ '^[0-9]{10,11}$'),
    email                  VARCHAR(150),
    cep                    CHAR(8)      NOT NULL CHECK (cep ~ '^[0-9]{8}$'),
    logradouro             VARCHAR(150) NOT NULL,
    numero                 VARCHAR(10),
    bairro                 VARCHAR(80)  NOT NULL,
    cidade                 VARCHAR(80)  NOT NULL,
    uf                     CHAR(2)      NOT NULL,
    horario_funcionamento  VARCHAR(200),
    formas_pagamento       VARCHAR(200),
    criado_em              TIMESTAMPTZ  NOT NULL DEFAULT now(),
    ativo                  BOOLEAN      NOT NULL DEFAULT TRUE
);

CREATE TABLE public.responsavel (
    id                     UUID         PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
    estabelecimento_id     BIGINT       NOT NULL REFERENCES public.estabelecimento (id),
    nome                   VARCHAR(120) NOT NULL,
    telefone               VARCHAR(20)  CHECK (telefone ~ '^[0-9]{10,11}$'),
    consentimento_lgpd_em  TIMESTAMPTZ  NOT NULL,
    criado_em              TIMESTAMPTZ  NOT NULL DEFAULT now(),
    ativo                  BOOLEAN      NOT NULL DEFAULT TRUE
);

CREATE TABLE public.consumidor (
    id                     UUID         PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
    nome                   VARCHAR(120) NOT NULL,
    email                  VARCHAR(150) NOT NULL,
    telefone               VARCHAR(20)  CHECK (telefone ~ '^[0-9]{10,11}$'),
    consentimento_lgpd_em  TIMESTAMPTZ  NOT NULL,
    criado_em              TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE public.reconhecimento_ia (
    id                      BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    responsavel_id          UUID          NOT NULL REFERENCES public.responsavel (id),
    url_imagem              VARCHAR(500)  NOT NULL,
    nome_identificado       VARCHAR(150),
    marca_identificada      VARCHAR(80),
    categoria_identificada  VARCHAR(60),
    validade_identificada   DATE,
    preco_sugerido          NUMERIC(10,2) CHECK (preco_sugerido >= 0),
    confianca               NUMERIC(4,3)  CHECK (confianca BETWEEN 0 AND 1),
    tempo_processamento_ms  INTEGER,
    criado_em               TIMESTAMPTZ   NOT NULL DEFAULT now(),
    url_imagem_validade     VARCHAR(500)
);

CREATE TABLE public.oferta (
    id                    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    estabelecimento_id    BIGINT        NOT NULL REFERENCES public.estabelecimento (id),
    reconhecimento_ia_id  BIGINT        NOT NULL UNIQUE REFERENCES public.reconhecimento_ia (id),
    nome_produto          VARCHAR(150)  NOT NULL,
    marca                 VARCHAR(80),
    categoria             VARCHAR(60),
    url_imagem            VARCHAR(500)  NOT NULL,
    data_validade         DATE          NOT NULL,
    preco_original        NUMERIC(10,2) NOT NULL CHECK (preco_original > 0),
    preco_sugerido        NUMERIC(10,2) CHECK (preco_sugerido >= 0),
    preco_promocional     NUMERIC(10,2) NOT NULL CHECK (preco_promocional > 0),
    quantidade            INTEGER       NOT NULL CHECK (quantidade >= 0),
    status                VARCHAR(10)   NOT NULL DEFAULT 'RASCUNHO'
                          CHECK (status IN ('RASCUNHO', 'ATIVA', 'ENCERRADA', 'VENCIDA')),
    criado_em             TIMESTAMPTZ   NOT NULL DEFAULT now(),
    publicada_em          TIMESTAMPTZ,
    encerrada_em          TIMESTAMPTZ,
    CONSTRAINT ck_preco_promocional CHECK (preco_promocional <= preco_original)
);

CREATE TABLE public.conversa (
    id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    consumidor_id       UUID        NOT NULL REFERENCES public.consumidor (id) ON DELETE CASCADE,
    estabelecimento_id  BIGINT      NOT NULL REFERENCES public.estabelecimento (id),
    criada_em           TIMESTAMPTZ NOT NULL DEFAULT now(),
    atualizada_em       TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT conversa_consumidor_estabelecimento_key UNIQUE (consumidor_id, estabelecimento_id)
);

CREATE TABLE public.mensagem (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    conversa_id     BIGINT      NOT NULL REFERENCES public.conversa (id) ON DELETE CASCADE,
    remetente       VARCHAR(12) NOT NULL CHECK (remetente IN ('CONSUMIDOR', 'RESPONSAVEL')),
    responsavel_id  UUID        REFERENCES public.responsavel (id),
    conteudo        TEXT        NOT NULL CHECK (length(conteudo) BETWEEN 1 AND 2000),
    criada_em       TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_mensagem_responsavel CHECK ((remetente = 'RESPONSAVEL') = (responsavel_id IS NOT NULL))
);

-- Índices para as consultas mais frequentes
CREATE INDEX idx_responsavel_estabelecimento ON public.responsavel (estabelecimento_id);
CREATE INDEX idx_reconhecimento_responsavel  ON public.reconhecimento_ia (responsavel_id);
CREATE INDEX idx_oferta_status_validade      ON public.oferta (status, data_validade);
CREATE INDEX idx_oferta_estabelecimento      ON public.oferta (estabelecimento_id);
CREATE INDEX idx_conversa_estabelecimento    ON public.conversa (estabelecimento_id);
CREATE INDEX idx_conversa_consumidor         ON public.conversa (consumidor_id);
CREATE INDEX idx_conversa_atualizada         ON public.conversa (atualizada_em DESC);
CREATE INDEX idx_mensagem_conversa           ON public.mensagem (conversa_id, criada_em);
```

### Rastreabilidade com os Requisitos

| Requisito | Entidades envolvidas |
| --- | --- |
| RF-01 — Cadastro de estabelecimentos e responsáveis | estabelecimento, responsavel (função `cadastrar_estabelecimento`) |
| RF-02 — Login do responsável | Supabase Auth (e-mail e senha), responsavel |
| RF-03 — Identificação do produto por IA | reconhecimento_ia |
| RF-04 — Revisão das informações identificadas | oferta (nome_produto, marca, categoria, data_validade), comparada com reconhecimento_ia |
| RF-05 — Sugestão de preço promocional | reconhecimento_ia (preco_sugerido), oferta (preco_sugerido) |
| RF-06 — Aceitar ou alterar o preço sugerido | oferta (preco_promocional) |
| RF-07 — Encerrar oferta | oferta (status, encerrada_em) |
| RF-08 — Listar ofertas disponíveis | oferta (status = 'ATIVA') |
| RF-09 — Detalhes da oferta | oferta, estabelecimento |
| RF-10 — Dúvidas com o StockBot | oferta, estabelecimento (lidos pela função `chatbot`; as perguntas não são gravadas) |
| RF-11 — Pesquisar e filtrar ofertas | oferta (nome_produto, categoria, data_validade), estabelecimento (bairro) |
| RF-12 — Editar oferta | oferta |
| RF-13 — Editar dados do estabelecimento | estabelecimento |
| RF-14 — Ver conversas e pedidos | conversa (estabelecimento_id, atualizada_em), mensagem, consumidor |
| RF-15 — Pesquisar as próprias ofertas | oferta (nome_produto, status) |
| RF-16 — Login do consumidor com Google | Supabase Auth (conta Google), consumidor |
| RF-17 — Responsável responde no chat | mensagem (remetente = 'RESPONSAVEL', responsavel_id) |
| RF-18 — Carrinho | guardado no navegador do consumidor; oferta (preço e quantidade atuais) |
| RF-19 — Conversa com o vendedor | conversa (consumidor_id, estabelecimento_id), mensagem (remetente = 'CONSUMIDOR') |
| RNF-02 — Armazenamento em nuvem | url_imagem em reconhecimento_ia e oferta |
| RNF-03 — Tempo de resposta da IA | reconhecimento_ia (tempo_processamento_ms) |
| RNF-05 — LGPD | senha no Supabase Auth; consentimento_lgpd_em em responsavel e consumidor; exclusão do consumidor apaga suas conversas e mensagens |
