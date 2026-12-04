import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ChatDuvidas from '../../components/ChatDuvidas'
import Etiqueta from '../../components/Etiqueta'
import Icone from '../../components/Icone'
import { adicionarAoCarrinho } from '../../lib/carrinho'
import { guardarMensagemPronta, montarMensagemPedido } from '../../lib/conversa'
import {
  buscarOfertaDisponivel, diasAteVencer, formatarData, percentualDesconto, textoVencimento,
} from '../../lib/oferta'

// Tela 3 · RF-09
export default function DetalhesOferta() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [resultado, setResultado] = useState({ id: null, oferta: null, erro: false })

  useEffect(() => {
    let ativo = true
    buscarOfertaDisponivel(id).then(
      (oferta) => ativo && setResultado({ id, oferta, erro: false }),
      () => ativo && setResultado({ id, oferta: null, erro: true }),
    )
    return () => { ativo = false }
  }, [id])

  const voltar = (
    <button type="button" className="voltar" onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}>
      <Icone nome="voltar" tamanho={18} /> Voltar
    </button>
  )

  if (resultado.id !== id) return <section className="pagina">{voltar}<p className="dica">Carregando oferta...</p></section>

  if (resultado.erro) {
    return (
      <section className="pagina">
        {voltar}
        <p className="erro" role="alert">Não foi possível carregar a oferta. Tente de novo.</p>
      </section>
    )
  }

  const { oferta } = resultado
  if (!oferta) {
    return (
      <section className="pagina">
        <h1>Oferta indisponível</h1>
        <p>Esta oferta foi encerrada, venceu ou não existe mais.</p>
        <Link to="/" className="botao">Ver outras ofertas</Link>
      </section>
    )
  }

  const loja = oferta.estabelecimento
  const endereco = [loja.logradouro, loja.numero].filter(Boolean).join(', ')

  return (
    <section className="pagina detalhes-oferta">
      {voltar}
      <div className="detalhes-topo">
        <div className="encarte-foto foto-oferta">
          <img src={oferta.url_imagem} alt={oferta.nome_produto} />
          <span className="selo-desconto">-{percentualDesconto(oferta)}%</span>
        </div>

        <div className="detalhes-info">
          <h1>{oferta.nome_produto}</h1>
          {(oferta.marca || oferta.categoria) && (
            <p className="detalhes-meta">
              {oferta.marca && <span>{oferta.marca}</span>}
              {oferta.categoria && <span>{oferta.categoria}</span>}
            </p>
          )}

          <Etiqueta de={oferta.preco_original} por={oferta.preco_promocional} grande />

          <div className="validade-bloco">
            <span className={diasAteVencer(oferta.data_validade) <= 2 ? 'carimbo urgente' : 'carimbo'}>
              Validade {formatarData(oferta.data_validade)}
            </span>
            <span>
              <strong>{textoVencimento(oferta.data_validade)}</strong>
              <br />{oferta.quantidade === 1 ? '1 unidade disponível' : `${oferta.quantidade} unidades disponíveis`}
            </span>
          </div>

          <AcoesOferta oferta={oferta} />

          <h2>Sobre a loja</h2>
          <div className="cartao-loja">
            <Icone nome="loja" />
            <div>
              <strong>{loja.nome_fantasia}</strong>
              <p>{endereco} – {loja.bairro}, {loja.cidade}/{loja.uf}</p>
              {loja.horario_funcionamento && <p>{loja.horario_funcionamento}</p>}
              {loja.formas_pagamento && <p>Aceita: {loja.formas_pagamento}</p>}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function AcoesOferta({ oferta }) {
  const navigate = useNavigate()
  const [quantidade, setQuantidade] = useState('1')
  const [adicionado, setAdicionado] = useState(false)
  const [mostrarDuvidas, setMostrarDuvidas] = useState(false)

  const unidades = Number(quantidade)
  const quantidadeValida = Number.isInteger(unidades) && unidades >= 1 && unidades <= oferta.quantidade

  function alterar(valor) {
    setQuantidade(String(Math.min(Math.max(1, valor || 1), oferta.quantidade)))
    setAdicionado(false)
  }

  function adicionar() {
    adicionarAoCarrinho({
      ofertaId: oferta.id,
      nome: oferta.nome_produto,
      estabelecimentoId: oferta.estabelecimento_id,
      nomeLoja: oferta.estabelecimento.nome_fantasia,
      quantidade: unidades,
      maximo: oferta.quantidade,
    })
    setAdicionado(true)
  }

  function falarComVendedor() {
    const mensagem = montarMensagemPedido([{ nome: oferta.nome_produto, quantidade: unidades, preco: oferta.preco_promocional }])
    guardarMensagemPronta(oferta.estabelecimento_id, mensagem, [])
    navigate(`/conversas/${oferta.estabelecimento_id}`)
  }

  return (
    <div className="acoes-oferta">
      <div className="campo campo-quantidade">
        <label htmlFor="quantidade">Quantidade <small>(até {oferta.quantidade})</small></label>
        <div className="contador">
          <button type="button" className="secundario" aria-label="Diminuir" disabled={unidades <= 1}
            onClick={() => alterar(unidades - 1)}>−</button>
          <input id="quantidade" type="number" inputMode="numeric" min={1} max={oferta.quantidade} step={1} value={quantidade}
            onChange={(e) => { setQuantidade(e.target.value); setAdicionado(false) }} />
          <button type="button" className="secundario" aria-label="Aumentar" disabled={unidades >= oferta.quantidade}
            onClick={() => alterar(unidades + 1)}>+</button>
        </div>
      </div>

      <button type="button" className="botao-largo" disabled={!quantidadeValida} onClick={adicionar}>Adicionar ao carrinho</button>
      {adicionado && (
        <p className="sucesso" role="status">Produto no carrinho. <Link to="/carrinho">Ver carrinho</Link></p>
      )}
      <button type="button" className="secundario botao-largo" disabled={!quantidadeValida} onClick={falarComVendedor}>
        Falar com o vendedor
      </button>
      <button type="button" className="secundario botao-largo" aria-expanded={mostrarDuvidas}
        onClick={() => setMostrarDuvidas((atual) => !atual)}>
        {mostrarDuvidas ? 'Fechar dúvidas' : 'Tirar dúvidas'}
      </button>
      {mostrarDuvidas && <ChatDuvidas ofertaId={oferta.id} />}
      <p className="dica centralizado">O pagamento e a retirada ou entrega são combinados com o vendedor no chat.</p>
    </div>
  )
}
