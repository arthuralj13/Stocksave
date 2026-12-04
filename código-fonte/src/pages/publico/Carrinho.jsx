import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { alterarQuantidade, removerDoCarrinho, useCarrinho } from '../../lib/carrinho'
import { guardarMensagemPronta, montarMensagemPedido } from '../../lib/conversa'
import { buscarOfertasDoCarrinho, formatarMoeda } from '../../lib/oferta'

// Junta cada item com a oferta atual (null se saiu do ar) e separa por loja.
function agruparPorLoja(itens, ofertas) {
  const porId = new Map(ofertas.map((oferta) => [oferta.id, oferta]))
  const grupos = new Map()
  for (const item of itens) {
    const oferta = porId.get(item.ofertaId) ?? null
    const chave = String(item.estabelecimentoId)
    if (!grupos.has(chave)) grupos.set(chave, { estabelecimentoId: item.estabelecimentoId, nomeLoja: item.nomeLoja, linhas: [] })
    // Se a loja diminuiu o estoque depois que o produto entrou no carrinho, vale o que ainda há.
    const quantidade = oferta ? Math.min(item.quantidade, oferta.quantidade) : item.quantidade
    grupos.get(chave).linhas.push({ item, oferta, quantidade })
  }
  return [...grupos.values()]
}

function GrupoDaLoja({ grupo }) {
  const navigate = useNavigate()
  const disponiveis = grupo.linhas.filter((linha) => linha.oferta)
  const total = disponiveis.reduce((soma, linha) => soma + linha.quantidade * linha.oferta.preco_promocional, 0)

  function falarComVendedor() {
    const mensagem = montarMensagemPedido(disponiveis.map((linha) => ({
      nome: linha.oferta.nome_produto, quantidade: linha.quantidade, preco: linha.oferta.preco_promocional,
    })))
    guardarMensagemPronta(grupo.estabelecimentoId, mensagem, disponiveis.map((linha) => linha.item.ofertaId))
    navigate(`/conversas/${grupo.estabelecimentoId}`)
  }

  return (
    <section className="grupo-carrinho">
      <h2>{grupo.nomeLoja}</h2>
      <ul>
        {grupo.linhas.map(({ item, oferta, quantidade }) => (
          <li key={item.ofertaId} className={oferta ? 'item-carrinho' : 'item-carrinho indisponivel'}>
            {oferta && <img src={oferta.url_imagem} alt="" />}
            <div>
              <Link to={`/ofertas/${item.ofertaId}`}>{oferta?.nome_produto ?? item.nome}</Link>
              {oferta ? (
                <>
                  <p className="dica">{formatarMoeda(oferta.preco_promocional)} cada</p>
                  <div className="quantidade-carrinho">
                    <button type="button" className="secundario" aria-label="Diminuir" disabled={quantidade <= 1}
                      onClick={() => alterarQuantidade(item.ofertaId, quantidade - 1)}>−</button>
                    <span aria-label="Quantidade">{quantidade}</span>
                    <button type="button" className="secundario" aria-label="Aumentar" disabled={quantidade >= oferta.quantidade}
                      onClick={() => alterarQuantidade(item.ofertaId, quantidade + 1)}>+</button>
                    <strong>{formatarMoeda(quantidade * oferta.preco_promocional)}</strong>
                  </div>
                  {item.quantidade > oferta.quantidade && <p className="aviso">Só há {oferta.quantidade} disponível(is).</p>}
                </>
              ) : (
                <p className="aviso">Indisponível: a oferta foi encerrada, vendida ou venceu.</p>
              )}
              <button type="button" className="link-remover" onClick={() => removerDoCarrinho([item.ofertaId])}>Remover</button>
            </div>
          </li>
        ))}
      </ul>

      {disponiveis.length > 0 && <p className="total-carrinho">Total: <strong>{formatarMoeda(total)}</strong></p>}
      <button type="button" className="botao-largo" disabled={disponiveis.length === 0} onClick={falarComVendedor}>
        Falar com o vendedor
      </button>
    </section>
  )
}

// Carrinho (novo requisito): os produtos ficam separados por loja, e a compra é combinada com o vendedor.
export default function Carrinho() {
  const itens = useCarrinho()
  const chave = itens.map((item) => item.ofertaId).sort((a, b) => a - b).join(',')
  const [resultado, setResultado] = useState({ chave: null, ofertas: [], erro: false })

  // Só consulta o banco quando muda a lista de produtos, não a quantidade.
  useEffect(() => {
    let ativo = true
    buscarOfertasDoCarrinho(chave ? chave.split(',').map(Number) : []).then(
      (ofertas) => ativo && setResultado({ chave, ofertas, erro: false }),
      () => ativo && setResultado({ chave, ofertas: [], erro: true }),
    )
    return () => { ativo = false }
  }, [chave])

  return (
    <section className="pagina formulario">
      <h1>Carrinho</h1>

      {itens.length === 0 ? (
        <>
          <p>Seu carrinho está vazio.</p>
          <Link to="/" className="botao">Ver ofertas</Link>
        </>
      ) : resultado.chave !== chave ? (
        <p className="dica">Carregando...</p>
      ) : resultado.erro ? (
        <p className="erro" role="alert">Não foi possível carregar o carrinho. Tente de novo.</p>
      ) : (
        <>
          <p className="dica">
            Os produtos não ficam reservados: o vendedor confirma a disponibilidade e combina pagamento e retirada no chat.
          </p>
          {agruparPorLoja(itens, resultado.ofertas).map((grupo) => <GrupoDaLoja key={grupo.estabelecimentoId} grupo={grupo} />)}
        </>
      )}
    </section>
  )
}
