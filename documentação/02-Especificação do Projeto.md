# Especificação do Projeto

## Perfis de Usuários

O StockSave possui dois perfis de usuários: o **Responsável pelo Estabelecimento**, que cadastra e gerencia as ofertas, e o **Consumidor**, que busca e adquire os produtos anunciados.

<table>
  <tr>
    <th colspan="2">Responsável pelo Estabelecimento</th>
  </tr>
  <tr>
    <td width="150px"><b>Descrição</b></td>
    <td>Proprietários, gerentes ou funcionários autorizados de supermercados, mercados de bairro e outros estabelecimentos que comercializam produtos alimentícios. São responsáveis por cadastrar os produtos próximos da data de vencimento, validar o preço sugerido pelo sistema e negociar diretamente com os consumidores. Não possuem, necessariamente, conhecimento técnico avançado.</td>
  </tr>
  <tr>
    <td><b>Necessidades</b></td>
    <td>
      - Cadastrar produtos de forma rápida, com o mínimo de preenchimento manual;<br>
      - Utilizar uma imagem do produto para que a Inteligência Artificial identifique suas informações (nome, marca, data de validade etc.);<br>
      - Receber uma sugestão de preço promocional baseada na proximidade do vencimento, podendo aceitá-la ou alterá-la;<br>
      - Acompanhar, editar e encerrar as ofertas publicadas;<br>
      - Receber os pedidos e as mensagens dos consumidores no chat e responder a eles para combinar pagamento e retirada/entrega;<br>
      - Reduzir perdas financeiras e o descarte de produtos ainda adequados para consumo.
    </td>
  </tr>
</table>

<br>

<table>
  <tr>
    <th colspan="2">Consumidor</th>
  </tr>
  <tr>
    <td width="150px"><b>Descrição</b></td>
    <td>Pessoas interessadas em adquirir produtos próximos da data de vencimento por preços reduzidos. Utilizam a aplicação para encontrar ofertas disponíveis nos estabelecimentos cadastrados e entrar em contato com eles para concluir a compra. Podem ver as ofertas, tirar dúvidas com o StockBot e montar o carrinho sem cadastro; para conversar com o vendedor, entram com a sua conta Google.</td>
  </tr>
  <tr>
    <td><b>Necessidades</b></td>
    <td>
      - Encontrar rapidamente produtos disponíveis com desconto;<br>
      - Visualizar informações claras sobre cada oferta, como preço original, preço promocional, data de validade e estabelecimento;<br>
      - Filtrar ou pesquisar ofertas por produto, categoria ou localização;<br>
      - Tirar dúvidas sobre a oferta de forma simples, com o StockBot;<br>
      - Juntar em um carrinho os produtos de uma mesma loja e enviar o pedido ao vendedor;<br>
      - Entrar com a conta Google, sem precisar criar outra senha, para conversar com o vendedor;<br>
      - Acompanhar as suas conversas com as lojas em um só lugar;<br>
      - Combinar diretamente com o estabelecimento a forma de pagamento e de recebimento do produto;<br>
      - Utilizar uma interface simples e acessível.
    </td>
  </tr>
</table>


## Histórias de Usuários

Com base na análise dos perfis de usuários, foram identificadas as seguintes histórias de usuários:

| EU COMO... `QUEM`                   | QUERO/PRECISO ... `O QUE`                                                                 | PARA ... `PORQUE`                                                                 |
|-------------------------------------|-------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------|
| Responsável pelo estabelecimento    | Cadastrar meu estabelecimento na plataforma                                               | Poder anunciar produtos próximos do vencimento aos consumidores                   |
| Responsável pelo estabelecimento    | Enviar uma foto do produto para que a IA identifique suas informações                     | Reduzir o tempo gasto com preenchimento manual no cadastro das ofertas            |
| Responsável pelo estabelecimento    | Revisar e corrigir as informações identificadas pela IA antes de publicar a oferta        | Garantir que os dados exibidos aos consumidores estejam corretos                  |
| Responsável pelo estabelecimento    | Receber uma sugestão de preço promocional com base na proximidade da data de vencimento   | Definir um valor atrativo sem precisar calcular o desconto manualmente            |
| Responsável pelo estabelecimento    | Aceitar ou alterar o preço sugerido pelo sistema                                          | Manter o controle final sobre o valor de venda dos meus produtos                  |
| Responsável pelo estabelecimento    | Visualizar, editar e encerrar as ofertas que publiquei                                    | Manter as ofertas atualizadas conforme os produtos forem vendidos ou vencerem     |
| Responsável pelo estabelecimento    | Receber no painel os pedidos e as mensagens dos consumidores                              | Combinar pagamento e retirada/entrega de forma rápida e direta                    |
| Responsável pelo estabelecimento    | Responder às mensagens dos consumidores no chat                                           | Confirmar a disponibilidade dos produtos e combinar a retirada                    |
| Consumidor                          | Visualizar a lista de produtos disponíveis com desconto                                   | Encontrar oportunidades de compra por preços menores                              |
| Consumidor                          | Pesquisar e filtrar ofertas por nome, categoria ou localização                            | Encontrar rapidamente os produtos que me interessam                               |
| Consumidor                          | Ver os detalhes de cada oferta, como preço original, preço promocional e data de validade | Avaliar se a compra vale a pena antes de entrar em contato                        |
| Consumidor                          | Ver as informações do estabelecimento que anunciou o produto                              | Saber onde o produto está disponível e se é viável buscá-lo                       |
| Consumidor                          | Tirar dúvidas sobre a oferta com o StockBot                                               | Saber mais sobre o produto e a loja sem precisar esperar o vendedor               |
| Consumidor                          | Adicionar produtos ao carrinho                                                            | Juntar os produtos de uma mesma loja em um só pedido                              |
| Consumidor                          | Entrar com a minha conta Google                                                           | Conversar com o vendedor sem precisar criar outra senha                           |
| Consumidor                          | Conversar com o vendedor da loja                                                          | Combinar a forma de pagamento e de recebimento do produto                         |
| Consumidor                          | Acompanhar as minhas conversas com as lojas                                               | Ver as respostas dos vendedores em um só lugar                                    |

## Requisitos do Projeto

### Requisitos Funcionais

| ID    | Descrição                                                                                                              | Prioridade |
|-------|------------------------------------------------------------------------------------------------------------------------|------------|
| RF-01 | O sistema deve permitir o cadastro de estabelecimentos e de seus responsáveis.                                         | Alta       |
| RF-02 | O sistema deve permitir que o responsável pelo estabelecimento realize login.                                          | Alta       |
| RF-03 | O sistema deve identificar, por meio de Inteligência Artificial, as informações do produto (como nome, marca e data de validade) a partir de uma imagem enviada pelo responsável. | Alta |
| RF-04 | O sistema deve permitir que o responsável revise e corrija as informações identificadas pela IA antes da publicação.   | Alta       |
| RF-05 | O sistema deve sugerir um preço promocional com base na proximidade da data de vencimento do produto.                 | Alta       |
| RF-06 | O sistema deve permitir que o responsável aceite ou altere o preço sugerido.                                           | Alta       |
| RF-07 | O sistema deve permitir que o responsável encerre uma oferta publicada.                                                | Alta      |
| RF-08 | O sistema deve exibir aos consumidores a lista de ofertas disponíveis.                                                 | Alta       |
| RF-09 | O sistema deve exibir os detalhes de cada oferta, incluindo preço original, preço promocional, data de validade e estabelecimento responsável. | Alta |
| RF-10 | O sistema deve permitir que o consumidor tire dúvidas sobre a oferta com um chatbot de Inteligência Artificial (StockBot). | Alta |
| RF-11 | O sistema deve permitir que o consumidor pesquise ofertas por nome e as filtre por categoria, bairro e prazo de validade. | Alta |
| RF-12 | O sistema deve permitir que o responsável edite as informações de uma oferta publicada (dados, preço e quantidade). | Alta |
| RF-13 | O sistema deve permitir que o responsável edite os dados do estabelecimento. | Média |
| RF-14 | O sistema deve permitir que o responsável visualize as conversas e os pedidos enviados pelos consumidores ao estabelecimento. | Alta |
| RF-15 | O sistema deve permitir que o responsável pesquise suas ofertas por nome e status (ativas, encerradas e vencidas). | Média |
| RF-16 | O sistema deve permitir que o consumidor entre com a sua conta Google para conversar com o vendedor. | Alta |
| RF-17 | O sistema deve permitir que o responsável responda às mensagens dos consumidores. | Alta |
| RF-18 | O sistema deve permitir que o consumidor adicione produtos a um carrinho, separado por estabelecimento, sem que os produtos fiquem reservados. | Alta |
| RF-19 | O sistema deve permitir que o consumidor converse com o vendedor do estabelecimento para combinar a compra, o pagamento e a retirada ou entrega, e acompanhe as suas conversas. | Alta |

**Prioridade: Alta / Média / Baixa.

### Requisitos não Funcionais

| ID     | Descrição                                                                                                        | Prioridade |
|--------|------------------------------------------------------------------------------------------------------------------|------------|
| RNF-01 | O sistema deve ser responsivo, adaptando-se a computadores, tablets e smartphones.                              | Alta       |
| RNF-02 | O sistema deve ser hospedado e armazenar seus dados e imagens em um serviço de computação em nuvem.             | Alta       |
| RNF-03 | O sistema deve retornar a identificação do produto e a sugestão de preço em no máximo 20 segundos após o envio da imagem. | Média |
| RNF-04 | A criação de uma oferta deve poder ser concluída em no máximo 5 etapas, considerando usuários sem conhecimento técnico avançado. | Média |
| RNF-05 | O sistema deve tratar os dados pessoais dos usuários em conformidade com a LGPD (Lei nº 13.709/2018).           | Alta       |

**Prioridade: Alta / Média / Baixa.

