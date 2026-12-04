# StockSave · código-fonte

Aplicação web (React + Vite) com back-end no Supabase, publicada em [stocksave.netlify.app](https://stocksave.netlify.app). Veja a arquitetura em
`documentação/04-Projeto da Solução.md` e as funcionalidades em `documentação/06-Programação de Funcionalidades.md`.

## Como rodar

1. Instale as dependências: `npm install`
2. Copie `.env.example` para `.env` e preencha com os dados do Supabase.
3. Inicie o servidor de desenvolvimento: `npm run dev`

O arquivo `.env` não vai para o GitHub. A chave do Google Gemini fica nos *secrets* das Edge Functions, nunca no navegador.

## Estrutura

- `src/pages/publico/`: telas do consumidor (1 a 5 e o carrinho, Tela 15)
- `src/pages/estabelecimento/`: telas do responsável (6 a 14)
- `src/components/`: layouts, rotas protegidas (responsável e consumidor), chat e componentes reutilizáveis
- `src/lib/`: conexão com o Supabase, carrinho, conversas e funções de apoio
- `supabase/functions/`: Edge Functions (`analisar-produto`, `sugerir-preco`, `chatbot`); o código comum fica em `_shared/`
- `supabase/migrations/`: scripts SQL do banco
- `supabase/seed/`: dados de exemplo para a apresentação (`dados_de_exemplo.sql`, `limpar_dados_de_exemplo.sql` e as fotos dos produtos); as instruções estão no começo de cada script
