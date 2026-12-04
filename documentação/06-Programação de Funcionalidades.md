# Programação de Funcionalidades

Esta seção apresenta as funcionalidades implementadas no StockSave, com o requisito atendido, os arquivos do código-fonte, a estrutura de dados usada, como acessar e quem desenvolveu.

A aplicação está publicada em **[https://stocksave.netlify.app](https://stocksave.netlify.app)**. As telas públicas abaixo são prints da aplicação no ar, com o visual atual: preço em etiqueta amarela, no estilo do encarte de supermercado, e menu numa barra fixa embaixo da tela, no celular. As telas da área do estabelecimento exigem login, por isso aparecem com o protótipo correspondente do [Projeto da Solução](04-Projeto%20da%20Solução.md).

O código-fonte fica na pasta [`código-fonte`](../código-fonte). O banco de dados está descrito no capítulo 4 e nos scripts de [`supabase/migrations`](../código-fonte/supabase/migrations). Para a apresentação, a pasta [`supabase/seed`](../código-fonte/supabase/seed) tem scripts que criam lojas e ofertas de exemplo.

| Funcionalidade | Requisitos | Responsável |
|---|---|---|
| Cadastro do estabelecimento | RF-01 | Arthur |
| Login do estabelecimento | RF-02 | Arthur e Kauan |
| Cadastro de oferta com IA e sugestão de preço | RF-03 a RF-06 | Arthur |
| Painel e pesquisa das próprias ofertas | RF-07, RF-15 | Arthur |
| Editar ou encerrar oferta | RF-07, RF-12 | Arthur e Kauan |
| Dados do estabelecimento | RF-13 | Arthur e Kauan |
| Lista de ofertas | RF-08 | Kauan |
| Pesquisa e filtros | RF-11 | Arthur |
| Detalhes da oferta e dúvidas com o StockBot | RF-09, RF-10 | Arthur e Kauan |
| Carrinho | RF-18 | Arthur |
| Conversa com o vendedor (login com Google) | RF-16, RF-19 | Arthur |
| Conversas da loja com os consumidores | RF-14, RF-17 | Arthur |

---

### Cadastro do estabelecimento

<img src="imagem/telas-reais/06-cadastro.png" alt="Tela de cadastro do estabelecimento" width="300">

*Tela real da aplicação publicada.*

#### Requisito atendido

- **RF-01:** O sistema deve permitir que o responsável cadastre o estabelecimento e a sua conta de acesso.

#### Artefatos da funcionalidade

- [`src/pages/estabelecimento/Cadastro.jsx`](../código-fonte/src/pages/estabelecimento/Cadastro.jsx)
- [`src/components/Campo.jsx`](../código-fonte/src/components/Campo.jsx)
- [`src/lib/estabelecimento.js`](../código-fonte/src/lib/estabelecimento.js)
- [`src/lib/formatos.js`](../código-fonte/src/lib/formatos.js)
- [`supabase/migrations/20261026000000_esquema_inicial.sql`](../código-fonte/supabase/migrations/20261026000000_esquema_inicial.sql)

#### Estrutura de Dados

Tabelas `estabelecimento` e `responsavel`, gravadas juntas pela função `cadastrar_estabelecimento` do banco, e a conta do responsável no Supabase Auth (e-mail e senha). O CNPJ e os telefones são gravados só com números.

#### Instruções de acesso

Acesse [https://stocksave.netlify.app](https://stocksave.netlify.app), toque em **Sou estabelecimento** e depois em **Cadastre seu estabelecimento**. Preencha seus dados, os dados da loja e o endereço, aceite a política de privacidade e toque em **Cadastrar**.

#### Responsável

Arthur Leandro Jacinto

---

### Login do estabelecimento

<img src="imagem/telas-reais/07-login.png" alt="Tela de login do estabelecimento" width="300">

*Tela real da aplicação publicada.*

#### Requisito atendido

- **RF-02:** O sistema deve permitir que o responsável faça login para acessar a área do estabelecimento.

#### Artefatos da funcionalidade

- [`src/pages/estabelecimento/Login.jsx`](../código-fonte/src/pages/estabelecimento/Login.jsx)
- [`src/components/RotaProtegida.jsx`](../código-fonte/src/components/RotaProtegida.jsx)
- [`src/lib/sessao.js`](../código-fonte/src/lib/sessao.js)
- [`src/lib/supabase.js`](../código-fonte/src/lib/supabase.js)

#### Estrutura de Dados

Supabase Auth (e-mail e senha). A área do estabelecimento só abre para quem tem um registro em `responsavel`, verificado pela função `meu_estabelecimento_id`.

#### Instruções de acesso

Em [https://stocksave.netlify.app/estabelecimento/login](https://stocksave.netlify.app/estabelecimento/login), informe o e-mail e a senha cadastrados e toque em **Entrar**.

#### Responsável

Arthur Leandro Jacinto e Kauan Gabriel Pereira Fernandes

---

### Cadastro de oferta com Inteligência Artificial e sugestão de preço

<img src="imagem/prototipos/10-cadastrar-oferta-dados-ia.png" alt="Protótipo da revisão dos dados lidos pela IA" width="300">

*Protótipo da tela (a área do estabelecimento exige login).*

#### Requisito atendido

- **RF-03:** identificar o produto a partir da foto, com Inteligência Artificial.
- **RF-04:** permitir que o responsável revise e corrija os dados identificados.
- **RF-05:** sugerir o preço promocional conforme a proximidade do vencimento.
- **RF-06:** publicar a oferta com o preço definido pelo responsável.

#### Artefatos da funcionalidade

- [`src/pages/estabelecimento/NovaOferta.jsx`](../código-fonte/src/pages/estabelecimento/NovaOferta.jsx)
- [`src/lib/imagem.js`](../código-fonte/src/lib/imagem.js)
- [`src/lib/oferta.js`](../código-fonte/src/lib/oferta.js)
- [`supabase/functions/analisar-produto/index.ts`](../código-fonte/supabase/functions/analisar-produto/index.ts)
- [`supabase/functions/sugerir-preco/index.ts`](../código-fonte/supabase/functions/sugerir-preco/index.ts)
- [`supabase/functions/_shared/gemini.ts`](../código-fonte/supabase/functions/_shared/gemini.ts)
- [`supabase/functions/_shared/http.ts`](../código-fonte/supabase/functions/_shared/http.ts)
- [`supabase/migrations/20261103000000_segunda_foto_reconhecimento.sql`](../código-fonte/supabase/migrations/20261103000000_segunda_foto_reconhecimento.sql)

#### Estrutura de Dados

Fotos no bucket `produtos` do Supabase Storage; resultado da leitura da IA na tabela `reconhecimento_ia` (com a segunda foto opcional da validade); oferta publicada na tabela `oferta` com status `ATIVA`. Faixas de desconto da função `sugerir-preco`: 60% no dia do vencimento, 50% até 2 dias, 35% de 3 a 6 dias e 20% a partir de 7 dias.

#### Instruções de acesso

Faça login, toque em **Nova oferta**, envie a foto da frente do produto e, se quiser, a da data de validade. Revise os dados preenchidos pela IA, confira o preço sugerido e toque em **Publicar**.

#### Responsável

Arthur Leandro Jacinto

---

### Painel e pesquisa das próprias ofertas

<img src="imagem/prototipos/08-painel-ofertas.png" alt="Protótipo do painel de ofertas" width="300">

*Protótipo da tela (a área do estabelecimento exige login).*

#### Requisito atendido

- **RF-07:** encerrar ofertas.
- **RF-15:** pesquisar as próprias ofertas por nome e por situação (ativas, rascunhos, encerradas e vencidas).

#### Artefatos da funcionalidade

- [`src/pages/estabelecimento/Painel.jsx`](../código-fonte/src/pages/estabelecimento/Painel.jsx)
- [`src/components/LayoutEstabelecimento.jsx`](../código-fonte/src/components/LayoutEstabelecimento.jsx)
- [`src/lib/oferta.js`](../código-fonte/src/lib/oferta.js)

#### Estrutura de Dados

Tabela `oferta`, filtrada pelo estabelecimento do responsável (regra de acesso RLS). Uma tarefa agendada (`pg_cron`) marca todo dia como `VENCIDA` as ofertas fora da validade.

#### Instruções de acesso

Depois do login, o painel abre sozinho. Use as abas Ativas, Rascunhos, Encerradas e Vencidas e o campo de pesquisa.

#### Responsável

Arthur Leandro Jacinto

---

### Editar ou encerrar oferta

<img src="imagem/prototipos/12-editar-encerrar-oferta.png" alt="Protótipo da edição de oferta" width="300">

*Protótipo da tela (a área do estabelecimento exige login).*

#### Requisito atendido

- **RF-07:** encerrar ofertas.
- **RF-12:** editar as informações de uma oferta publicada (dados, preço e quantidade).

#### Artefatos da funcionalidade

- [`src/pages/estabelecimento/EditarOferta.jsx`](../código-fonte/src/pages/estabelecimento/EditarOferta.jsx)
- [`src/lib/oferta.js`](../código-fonte/src/lib/oferta.js)

#### Estrutura de Dados

Tabela `oferta` (campos de dados do produto, `preco_promocional`, `quantidade` e `status`).

#### Instruções de acesso

No painel, toque em uma oferta, altere os dados e toque em **Salvar alterações**, ou toque em **Encerrar oferta**.

#### Responsável

Arthur Leandro Jacinto e Kauan Gabriel Pereira Fernandes

---

### Dados do estabelecimento

<img src="imagem/prototipos/14-meu-estabelecimento.png" alt="Protótipo da tela Meu estabelecimento" width="300">

*Protótipo da tela (a área do estabelecimento exige login).*

#### Requisito atendido

- **RF-13:** editar os dados do estabelecimento.

#### Artefatos da funcionalidade

- [`src/pages/estabelecimento/MeuEstabelecimento.jsx`](../código-fonte/src/pages/estabelecimento/MeuEstabelecimento.jsx)
- [`src/lib/estabelecimento.js`](../código-fonte/src/lib/estabelecimento.js)
- [`src/lib/formatos.js`](../código-fonte/src/lib/formatos.js)

#### Estrutura de Dados

Tabela `estabelecimento` (telefone, e-mail, endereço, horário de funcionamento e formas de pagamento).

#### Instruções de acesso

Depois do login, toque em **Minha loja**, altere os dados e toque em **Salvar alterações**.

#### Responsável

Arthur Leandro Jacinto e Kauan Gabriel Pereira Fernandes

---

### Lista de ofertas

<img src="imagem/telas-reais/01-inicio.png" alt="Tela inicial com a lista de ofertas" width="300">

*Tela real da aplicação publicada (parte de cima da página).*

#### Requisito atendido

- **RF-08:** listar as ofertas ativas para os consumidores.

#### Artefatos da funcionalidade

- [`src/pages/publico/Inicio.jsx`](../código-fonte/src/pages/publico/Inicio.jsx)
- [`src/components/ListaOfertasPublicas.jsx`](../código-fonte/src/components/ListaOfertasPublicas.jsx)
- [`src/components/CartaoOfertaPublica.jsx`](../código-fonte/src/components/CartaoOfertaPublica.jsx)
- [`src/components/Etiqueta.jsx`](../código-fonte/src/components/Etiqueta.jsx)
- [`src/components/LayoutPublico.jsx`](../código-fonte/src/components/LayoutPublico.jsx)
- [`src/components/Icone.jsx`](../código-fonte/src/components/Icone.jsx)
- [`src/components/Marca.jsx`](../código-fonte/src/components/Marca.jsx)
- [`src/lib/oferta.js`](../código-fonte/src/lib/oferta.js)

#### Estrutura de Dados

Tabelas `oferta` (só as com status `ATIVA`) e `estabelecimento` (nome e bairro da loja).

#### Instruções de acesso

Acesse [https://stocksave.netlify.app](https://stocksave.netlify.app). Não é preciso login.

#### Responsável

Kauan Gabriel Pereira Fernandes

---

### Pesquisa e filtros

<img src="imagem/telas-reais/02-pesquisar.png" alt="Tela de pesquisa com filtros" width="300">

*Tela real da aplicação publicada.*

#### Requisito atendido

- **RF-11:** pesquisar e filtrar ofertas por nome, categoria, bairro e prazo de validade.

#### Artefatos da funcionalidade

- [`src/pages/publico/PesquisarOfertas.jsx`](../código-fonte/src/pages/publico/PesquisarOfertas.jsx)
- [`src/lib/filtrosOfertas.js`](../código-fonte/src/lib/filtrosOfertas.js)
- [`src/lib/oferta.js`](../código-fonte/src/lib/oferta.js)

#### Estrutura de Dados

Tabelas `oferta` (`nome_produto`, `categoria`, `data_validade`) e `estabelecimento` (`bairro`).

#### Instruções de acesso

Toque em **Pesquisar** no menu (na barra de baixo, no celular) ou acesse [https://stocksave.netlify.app/pesquisar](https://stocksave.netlify.app/pesquisar). Digite o produto e toque em **Buscar**. Para filtrar, abra **Filtros e ordem**, escolha os filtros e toque em **Aplicar**.

#### Responsável

Arthur Leandro Jacinto

---

### Detalhes da oferta e dúvidas com o StockBot

<img src="imagem/telas-reais/03-detalhes-stockbot.png" alt="Detalhes da oferta com o StockBot respondendo" width="300">

*Tela real: o StockBot respondeu à pergunta sobre formas de pagamento com os dados da loja.*

#### Requisito atendido

- **RF-09:** mostrar os detalhes da oferta e do estabelecimento.
- **RF-10:** permitir que o consumidor tire dúvidas sobre a oferta com o StockBot, *chatbot* de Inteligência Artificial.

#### Artefatos da funcionalidade

- [`src/pages/publico/DetalhesOferta.jsx`](../código-fonte/src/pages/publico/DetalhesOferta.jsx)
- [`src/components/Etiqueta.jsx`](../código-fonte/src/components/Etiqueta.jsx)
- [`src/components/ChatDuvidas.jsx`](../código-fonte/src/components/ChatDuvidas.jsx)
- [`supabase/functions/chatbot/index.ts`](../código-fonte/supabase/functions/chatbot/index.ts)
- [`supabase/functions/_shared/gemini.ts`](../código-fonte/supabase/functions/_shared/gemini.ts)

#### Estrutura de Dados

Tabelas `oferta` e `estabelecimento`, lidas pela função `chatbot`, que monta o contexto para o Google Gemini. As perguntas e respostas não são gravadas no banco.

#### Instruções de acesso

Na lista, toque em uma oferta. Para falar com o StockBot, toque em **Tirar dúvidas**, digite a pergunta e toque em **Enviar**. Não é preciso login.

#### Responsável

Arthur Leandro Jacinto e Kauan Gabriel Pereira Fernandes

---

### Carrinho

<img src="imagem/telas-reais/15-carrinho.png" alt="Carrinho com produtos de uma loja" width="300">

*Tela real da aplicação publicada.*

#### Requisito atendido

- **RF-18:** permitir que o consumidor adicione produtos a um carrinho, separado por estabelecimento, sem que os produtos fiquem reservados.

#### Artefatos da funcionalidade

- [`src/pages/publico/Carrinho.jsx`](../código-fonte/src/pages/publico/Carrinho.jsx)
- [`src/lib/carrinho.js`](../código-fonte/src/lib/carrinho.js)
- [`src/pages/publico/DetalhesOferta.jsx`](../código-fonte/src/pages/publico/DetalhesOferta.jsx)

#### Estrutura de Dados

O carrinho fica no navegador (`localStorage`, chave `stocksave:carrinho`), como uma lista de itens:

```json
[
  { "ofertaId": 8, "nome": "Margarina Qualy Cremosa com Sal 500 g", "estabelecimentoId": 3, "nomeLoja": "Mercado Bom Preço", "quantidade": 1 }
]
```

Ao abrir o carrinho, os preços e as quantidades são conferidos de novo na tabela `oferta`, e o produto cuja oferta saiu do ar aparece como indisponível.

#### Instruções de acesso

Na oferta, escolha a quantidade e toque em **Adicionar ao carrinho**. Depois toque em **Carrinho** no menu, onde aparece a quantidade de itens. Não é preciso login.

#### Responsável

Arthur Leandro Jacinto

---

### Conversa com o vendedor (login com Google)

<img src="imagem/telas-reais/04-login-google.png" alt="Tela de entrada com a conta Google" width="300">

*Tela real do primeiro passo: o consumidor entra com a conta Google para falar com o vendedor. A conversa em si aparece no protótipo da Tela 4, no capítulo 4.*

#### Requisito atendido

- **RF-16:** permitir que o consumidor entre com a sua conta Google para conversar com o vendedor.
- **RF-19:** permitir que o consumidor converse com o vendedor para combinar a compra, o pagamento e a retirada ou entrega, e acompanhe as suas conversas.

#### Artefatos da funcionalidade

- [`src/pages/publico/ConversaVendedor.jsx`](../código-fonte/src/pages/publico/ConversaVendedor.jsx)
- [`src/pages/publico/MinhasConversas.jsx`](../código-fonte/src/pages/publico/MinhasConversas.jsx)
- [`src/components/RotaConsumidor.jsx`](../código-fonte/src/components/RotaConsumidor.jsx)
- [`src/components/JanelaConversa.jsx`](../código-fonte/src/components/JanelaConversa.jsx)
- [`src/components/ListaConversas.jsx`](../código-fonte/src/components/ListaConversas.jsx)
- [`src/lib/consumidor.js`](../código-fonte/src/lib/consumidor.js)
- [`src/lib/conversa.js`](../código-fonte/src/lib/conversa.js)
- [`src/lib/useConversas.js`](../código-fonte/src/lib/useConversas.js)
- [`supabase/migrations/20261118000000_carrinho_e_conversa_com_vendedor.sql`](../código-fonte/supabase/migrations/20261118000000_carrinho_e_conversa_com_vendedor.sql)

#### Estrutura de Dados

Tabelas `consumidor` (criado no primeiro acesso, com o aceite da LGPD), `conversa` (uma por consumidor e loja) e `mensagem` (remetente `CONSUMIDOR` ou `RESPONSAVEL`). As mensagens chegam na hora pelo Supabase Realtime.

#### Instruções de acesso

No carrinho, toque em **Falar com o vendedor** (ou faça isso direto na oferta). Entre com a conta Google, confirme nome e aceite, revise a mensagem com o pedido e envie. As conversas ficam em **Conversas**, no menu.

#### Responsável

Arthur Leandro Jacinto

---

### Conversas da loja com os consumidores

<img src="imagem/prototipos/13-conversas.png" alt="Protótipo das conversas da loja" width="300">

*Protótipo da tela (a área do estabelecimento exige login).*

#### Requisito atendido

- **RF-14:** permitir que o responsável visualize as conversas e os pedidos enviados pelos consumidores.
- **RF-17:** permitir que o responsável responda às mensagens dos consumidores.

#### Artefatos da funcionalidade

- [`src/pages/estabelecimento/Conversas.jsx`](../código-fonte/src/pages/estabelecimento/Conversas.jsx)
- [`src/pages/estabelecimento/ConversaLoja.jsx`](../código-fonte/src/pages/estabelecimento/ConversaLoja.jsx)
- [`src/components/JanelaConversa.jsx`](../código-fonte/src/components/JanelaConversa.jsx)
- [`src/components/ListaConversas.jsx`](../código-fonte/src/components/ListaConversas.jsx)
- [`src/lib/conversa.js`](../código-fonte/src/lib/conversa.js)
- [`src/lib/useConversas.js`](../código-fonte/src/lib/useConversas.js)

#### Estrutura de Dados

Tabelas `conversa` (filtrada pelo estabelecimento do responsável e ordenada por `atualizada_em`), `mensagem` e `consumidor` (nome e telefone de quem conversa).

#### Instruções de acesso

Depois do login, toque em **Conversas**, abra uma conversa, leia o pedido e responda.

#### Responsável

Arthur Leandro Jacinto
