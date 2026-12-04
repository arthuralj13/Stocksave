
# Metodologia

Esta seção descreve a organização da equipe para a execução das tarefas do projeto e as ferramentas utilizadas para a manutenção dos códigos e demais artefatos.


## Gerenciamento de Projeto
A metodologia ágil escolhida para o desenvolvimento deste projeto foi o Scrum. Segundo Schwaber e Sutherland (2020), o Scrum é um framework leve que ajuda pessoas, times e organizações a gerar valor por meio de soluções adaptativas para problemas complexos, e se apoia em três pilares: transparência, inspeção e adaptação. A equipe escolheu o Scrum porque ele define papéis claros (Product Owner, Scrum Master e Developers) e permite entregar o projeto em partes, revisando o que foi feito ao fim de cada ciclo, o que combina com a divisão da disciplina em etapas.

### Divisão de Papéis

A equipe utiliza o Scrum como base para definição do processo de desenvolvimento. Como a equipe tem dois integrantes, cada um acumula um papel de gestão e também atua no desenvolvimento e no design.

- **Scrum Master:** Arthur Leandro Jacinto — conduz as reuniões, acompanha o andamento das tarefas no quadro Kanban e ajuda a remover impedimentos.
- **Product Owner:** Kauan Gabriel Pereira Fernandes — define as funcionalidades do StockSave e prioriza os itens do Product Backlog.
- **Equipe de Desenvolvimento:** Arthur Leandro Jacinto e Kauan Gabriel Pereira Fernandes.
- **Equipe de Design:** Arthur Leandro Jacinto e Kauan Gabriel Pereira Fernandes.


### Processo

A equipe utiliza o GitHub Projects para o acompanhamento do desenvolvimento do projeto. Cada etapa da disciplina é tratada como uma sprint:

1. **Planejamento da sprint:** no início de cada etapa, o Product Owner prioriza os itens do Backlog, e a equipe move para a coluna *To Do* as tarefas que serão feitas na etapa, já com um responsável.
2. **Execução:** cada integrante move suas tarefas pelo quadro conforme avança (*In Progress*, *Ready to Test*, *Testing* e *Done*).
3. **Revisão cruzada:** como a equipe tem dois integrantes, a tarefa de um é revisada ou testada pelo outro antes de ir para *Done*.
4. **Acompanhamento com o professor:** o status do quadro Kanban é apresentado nas reuniões com o professor orientador.
5. **Retrospectiva:** ao final de cada etapa, a equipe registra o que funcionou e o que deve mudar na etapa seguinte.

O quadro Kanban do projeto segue a estrutura abaixo:

- **Backlog:** representa o Product Backlog e recebe as tarefas do projeto a serem trabalhadas. Todas as atividades identificadas no decorrer do projeto também devem ser incorporadas a esta lista.
- **To Do:** representa o Sprint Backlog, ou seja, a lista das tarefas da etapa. As tarefas do To Do são definidas e distribuídas para os integrantes da equipe no início de cada etapa.
- **In Progress:** tarefas da etapa em desenvolvimento. Quando uma tarefa do To Do é iniciada por um integrante da equipe, ele a move para esta coluna.
- **Ready to Test:** tarefas da etapa prontas para teste. Assim que uma tarefa é finalizada, ela é movida para esta coluna pelo integrante que a finalizou.
- **Testing:** tarefas da etapa em revisão e/ou teste. O outro integrante revisa ou testa a tarefa e registra na descrição dela os resultados obtidos. Se houver ajustes, quem desenvolveu a tarefa os faz antes de movê-la para Done.
- **Done:** tarefas concluídas, que passaram pelos testes, foram ajustadas a partir dos feedbacks e estão prontas para ser entregues.

**Backlog inicial do projeto**

| Tarefa | Etiqueta | Situação |
|---|---|---|
| Documentação de Contexto | Documentação | Concluída |
| Especificação do Projeto (perfis, histórias e requisitos) | Documentação | Concluída |
| Metodologia | Documentação | Concluída |
| Projeto da Solução (arquitetura, fluxos e protótipos) | Documentação | Concluída |
| Modelo de dados e diagrama de classes | Documentação | Concluída |
| Interface do Sistema e tecnologias | Documentação | Concluída |
| Criar o quadro Kanban no GitHub Projects | Gerência de Projetos | A fazer |
| Criar o projeto React + Vite | Infraestrutura | Concluída |
| Scripts do banco de dados (tabelas, regras de acesso e armazenamento de fotos) | Infraestrutura | Concluída |
| Criar o projeto no Supabase e executar os scripts do banco | Infraestrutura | Concluída |
| Publicar a aplicação no Netlify | Infraestrutura | Concluída |
| Telas da área pública (Telas 1 a 5 e carrinho) | Desenvolvimento | Concluída |
| Telas da área do estabelecimento (Telas 6 a 14) | Desenvolvimento | Concluída |
| Integração com a IA para leitura do produto e sugestão de preço | Desenvolvimento | Concluída |
| Troca da reserva pelo carrinho e pela conversa com o vendedor | Desenvolvimento | Concluída |
| Chatbot StockBot para tirar dúvidas sobre a oferta | Desenvolvimento | Concluída |
| Dados de exemplo para a apresentação | Infraestrutura | Concluída |
| Testes de interface | Testes | Concluída |
| Referências Bibliográficas | Documentação | Concluída |
| Programação de Funcionalidades | Documentação | Concluída |

*O quadro Kanban ainda será criado no GitHub Projects. Quando isso acontecer, a imagem do quadro será adicionada aqui.*




### Etiquetas

As tarefas do quadro recebem uma etiqueta de acordo com o tipo de atividade:

| Etiqueta | Quando usar |
|---|---|
| Bug | Correção de erro no código |
| Desenvolvimento | Construção de telas e funcionalidades |
| Documentação | Escrita e atualização dos capítulos da documentação |
| Gerência de Projetos | Organização da equipe, do quadro e das entregas |
| Infraestrutura | Configuração do Supabase, do Netlify e do ambiente de desenvolvimento |
| Testes | Testes das telas e das funcionalidades |

### Ferramentas

A equipe utiliza o **GitHub** para guardar o código e a documentação, o **GitHub Projects** para organizar as tarefas, o **Visual Studio Code** como editor e o **Supabase** como ambiente de banco de dados e back-end em nuvem.

Os artefatos do projeto são desenvolvidos a partir de diversas plataformas e a relação dos ambientes com seu respectivo propósito é apresentada na tabela que se segue.

| AMBIENTE | PLATAFORMA | LINK DE ACESSO |
|---|---|---|
| Repositório de código fonte | GitHub | [Repositório do StockSave](https://github.com/ICEI-PUC-Minas-PBR-ADS/pbr-ads-2026-2-p5-tiaai-1640101-pbr-ads-2026-2-p5-tiaai-1640-Stock-Save) |
| Documentos do projeto | GitHub | [Pasta documentação](https://github.com/ICEI-PUC-Minas-PBR-ADS/pbr-ads-2026-2-p5-tiaai-1640101-pbr-ads-2026-2-p5-tiaai-1640-Stock-Save/tree/main/documentação) |
| Projeto de Interface | Protótipos no repositório | [Pasta de protótipos](https://github.com/ICEI-PUC-Minas-PBR-ADS/pbr-ads-2026-2-p5-tiaai-1640101-pbr-ads-2026-2-p5-tiaai-1640-Stock-Save/tree/main/documentação/imagem/prototipos) |
| Gerenciamento do Projeto | GitHub Projects | A criar |
| Banco de dados e back-end | Supabase | Em uso (os scripts do banco estão no repositório) |
| Editor de código | Visual Studio Code | — |
| Hospedagem | Netlify | [stocksave.netlify.app](https://stocksave.netlify.app) |


### Estratégia de Organização de Codificação 

Todos os artefatos relacionados à implementação do StockSave ficam na pasta [código-fonte](../código-fonte/README.md), organizada assim:

```
código-fonte/
├── src/                        # aplicação web (React + Vite)
│   ├── pages/
│   │   ├── publico/            # Telas 1 a 5 e carrinho (consumidor)
│   │   └── estabelecimento/    # Telas 6 a 14 (responsável)
│   ├── components/             # layouts, rota protegida e campos reutilizáveis
│   ├── lib/                    # conexão com o Supabase e funções de apoio
│   ├── styles/                 # estilos globais e identidade visual
│   ├── App.jsx                 # rotas da aplicação
│   └── main.jsx                # ponto de entrada
├── supabase/
│   ├── functions/              # funções do servidor (analisar-produto, sugerir-preco e chatbot)
│   ├── migrations/             # scripts SQL do banco
│   └── seed/                   # dados de exemplo para a apresentação
├── index.html
├── package.json
└── vite.config.js
```

Regras para o desenvolvimento:

- Cada tela tem um responsável, registrado no quadro Kanban e no acompanhamento das interfaces (Capítulo 5).
- O desenvolvimento é feito em uma *branch* por tarefa (ex.: `tela-01-lista-ofertas`), e a tarefa só entra na `main` depois de revisada pelo outro integrante.
- As mensagens de commit são escritas em português e descrevem o que foi feito.
