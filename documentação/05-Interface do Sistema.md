# Interface do Sistema

A interface do **StockSave** é uma aplicação web responsiva, publicada em [stocksave.netlify.app](https://stocksave.netlify.app), do tipo *Single-Page Application* (SPA), acessada pelo navegador do smartphone, do tablet ou do computador. Ela é dividida em duas áreas:

- **Área pública (consumidor):** lista de ofertas, pesquisa e filtros, detalhes da oferta com dúvidas respondidas pelo StockBot e carrinho, que não exigem login. Para conversar com o vendedor e acompanhar as suas conversas, o consumidor entra com a sua conta Google. Os produtos do carrinho não ficam reservados: a compra é combinada com o vendedor na conversa.
- **Área do estabelecimento (responsável):** cadastro, login, painel de ofertas, cadastro de oferta com IA, edição e encerramento de ofertas, conversas com os consumidores e dados do estabelecimento. Exige login com e-mail e senha.

As telas de cada área estão nos protótipos de baixa fidelidade do [Projeto da Solução](04-Projeto%20da%20Solução.md).

## Tecnologias Utilizadas

### Interface (front-end)

| Tecnologia | Para que é usada no StockSave |
|---|---|
| **HTML5** | Estrutura das páginas e dos formulários (cadastro, login, oferta, carrinho, conversa) |
| **CSS3** | Estilo, identidade visual e layout responsivo (Flexbox e Grid) |
| **JavaScript (ES6+)** | Lógica da interface: filtros, etapas da nova oferta, carrinho guardado no navegador e envio e recebimento de mensagens |
| **React** | Construção da interface em componentes reutilizáveis (card de oferta, botões, campos, balões do chat) |
| **Vite** | Ambiente de desenvolvimento e geração da versão de produção da aplicação |
| **React Router** | Navegação entre as telas sem recarregar a página |
| **supabase-js** | Biblioteca que conecta a interface ao back-end: login, leitura e gravação de dados, envio de fotos e mensagens em tempo real |

### Back-end, nuvem e Inteligência Artificial

| Tecnologia | Para que é usada no StockSave |
|---|---|
| **Supabase Auth** | Login dos responsáveis com e-mail e senha e dos consumidores com a conta Google (Google OAuth) |
| **PostgreSQL (Supabase)** | Banco de dados relacional em nuvem |
| **Supabase Storage** | Armazenamento das fotos dos produtos |
| **Supabase Realtime** | Entrega na hora das mensagens entre o consumidor e o vendedor |
| **Supabase Edge Functions** | Funções no servidor (TypeScript) para chamar a IA, sugerir o preço e responder às dúvidas pelo StockBot |
| **Google Gemini API** | Inteligência Artificial que lê o rótulo do produto e gera as respostas do StockBot |
| **Netlify** | Hospedagem da aplicação web, com HTTPS ([stocksave.netlify.app](https://stocksave.netlify.app)) |

### Ferramentas de desenvolvimento

| Ferramenta | Uso |
|---|---|
| **Visual Studio Code** | Editor de código |
| **Git e GitHub** | Versionamento do código e da documentação |
| **GitHub Projects** | Quadro Kanban para organizar as tarefas da equipe |
| **Figma** | Evolução dos protótipos de interface |

## Acompanhamento das Interfaces do Sistema

A tabela abaixo acompanha a situação de cada tela do StockSave, do protótipo até a implementação. Ela é atualizada a cada etapa do projeto.

**Última atualização:** 24/11/2026

**Legenda da situação:** ✅ Concluído · 🔄 Em andamento · ⏳ Não iniciado

| Tela | Perfil | Requisitos | Protótipo (baixa fidelidade) | Implementação | Responsável |
|---|---|---|---|---|---|
| 1 – Início: lista de ofertas | Consumidor | RF-08 | ✅ Concluído | ✅ Concluído | Kauan |
| 2 – Pesquisar e filtrar ofertas | Consumidor | RF-11 | ✅ Concluído | ✅ Concluído | Arthur |
| 3 – Detalhes da oferta e dúvidas com o StockBot | Consumidor | RF-09, RF-10, RF-18 | ✅ Concluído | ✅ Concluído | Arthur e Kauan |
| 15 – Carrinho | Consumidor | RF-18 | ✅ Concluído | ✅ Concluído | Arthur |
| 4 – Conversa com o vendedor | Consumidor | RF-16, RF-19 | ✅ Concluído | ✅ Concluído | Arthur |
| 5 – Minhas conversas | Consumidor | RF-19 | ✅ Concluído | ✅ Concluído | Arthur |
| 6 – Cadastro do estabelecimento | Responsável | RF-01 | ✅ Concluído | ✅ Concluído | Arthur |
| 7 – Login do estabelecimento | Responsável | RF-02 | ✅ Concluído | ✅ Concluído | Arthur e Kauan |
| 8 – Painel: minhas ofertas e pesquisa | Responsável | RF-07, RF-15 | ✅ Concluído | ✅ Concluído | Arthur |
| 9 – Cadastrar oferta: foto | Responsável | RF-03 | ✅ Concluído | ✅ Concluído | Arthur |
| 10 – Cadastrar oferta: revisar dados da IA | Responsável | RF-03, RF-04 | ✅ Concluído | ✅ Concluído | Arthur |
| 11 – Cadastrar oferta: preço e publicação | Responsável | RF-05, RF-06 | ✅ Concluído | ✅ Concluído | Arthur |
| 12 – Editar ou encerrar oferta | Responsável | RF-07, RF-12 | ✅ Concluído | ✅ Concluído | Arthur e Kauan |
| 13 – Conversas com os consumidores | Responsável | RF-14, RF-17 | ✅ Concluído | ✅ Concluído | Arthur |
| 14 – Meu estabelecimento | Responsável | RF-13 | ✅ Concluído | ✅ Concluído | Arthur e Kauan |

**Resumo:** 15 telas previstas · 15 protótipos concluídos · 15 telas implementadas.

Todas as telas estão no código-fonte e publicadas no Netlify. Em novembro, a reserva pelo chatbot foi substituída pelo **carrinho** (Tela 15) e pela **conversa direta com o vendedor** (Telas 4, 5 e 13): o consumidor junta os produtos de uma loja e envia o pedido na conversa, sem que eles fiquem reservados, e o StockBot passou a apenas tirar dúvidas sobre a oferta (Tela 3). Os prints das telas publicadas estão no capítulo [Programação de Funcionalidades](06-Programação%20de%20Funcionalidades.md).

## Estrutura Padrão das Páginas

Todas as telas seguem a mesma estrutura, pensada primeiro para o celular (*mobile first*):

| Região | Área pública | Área do estabelecimento |
|---|---|---|
| **Cabeçalho** | Logotipo StockSave e links Pesquisar, Carrinho, Conversas e "Sou estabelecimento" | Logotipo e links Nova oferta, Conversas e Meu estabelecimento |
| **Conteúdo** | Lista de ofertas, filtros, detalhes, carrinho ou conversa | Painel, formulários e conversas |
| **Ação principal** | Botão largo no fim da tela (ex.: "Adicionar ao carrinho") | Botão largo no fim da tela (ex.: "Publicar oferta") |
| **Rodapé** (computador) | Link da política de privacidade (LGPD) | Link da política de privacidade (LGPD) |

## Identidade Visual

Proposta inicial, que pode ser ajustada durante o desenvolvimento.

**Cores**

| Uso | Cor | Código |
|---|---|---|
| Cor principal (botões, links, cabeçalho) | Verde | `#1F8A5B` |
| Destaque de preço promocional e validade próxima | Laranja | `#E67E22` |
| Texto principal | Cinza-escuro | `#1F2933` |
| Texto secundário e bordas | Cinza | `#6B7280` |
| Fundo das páginas | Cinza-claro | `#F5F7F6` |
| Fundo dos cards e formulários | Branco | `#FFFFFF` |

O verde remete à redução do desperdício e à sustentabilidade (ODS 12). O laranja chama a atenção para o desconto e para a data de validade.

**Tipografia:** fonte **Inter** (Google Fonts), em tamanho mínimo de 16px no celular para facilitar a leitura.

## Responsividade

A interface se adapta ao tamanho da tela (RNF-01):

| Tela | Largura | Organização |
|---|---|---|
| Celular | até 767px | Uma coluna; ofertas em lista; ação principal no fim da tela |
| Tablet | 768px a 1023px | Ofertas em duas colunas |
| Computador | a partir de 1024px | Ofertas em três ou quatro colunas; filtros em uma coluna lateral |

## Iconografia

Os ícones ajudam a identificar as ações rapidamente, inclusive para usuários sem conhecimento técnico (RNF-04). Serão usados ícones de linha simples da biblioteca **Lucide**, sempre acompanhados de texto nos botões principais.

| Ação | Ícone |
|---|---|
| Pesquisar | lupa |
| Filtrar | funil |
| Fotografar produto | câmera |
| Conversar com o vendedor | balão de conversa |
| Carrinho | carrinho de compras |
| Editar | lápis |
| Encerrar oferta | X / círculo cortado |
| Validade | calendário |
| Localização do estabelecimento | marcador de mapa |
