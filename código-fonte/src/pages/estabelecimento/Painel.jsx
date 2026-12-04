import { useEffect, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { STATUS_OFERTA, formatarData, formatarMoeda } from '../../lib/oferta'

// Tela 8 · RF-07, RF-16
export default function Painel() {
  const { estabelecimentoId } = useOutletContext()
  const [status, setStatus] = useState('ATIVA')
  const [busca, setBusca] = useState('')
  const [termo, setTermo] = useState('')
  const [ofertas, setOfertas] = useState(null)
  const [erro, setErro] = useState('')

  useEffect(() => {
    let consulta = supabase
      .from('oferta')
      .select('id, nome_produto, marca, url_imagem, data_validade, preco_original, preco_promocional, quantidade')
      .eq('estabelecimento_id', estabelecimentoId)
      .eq('status', status)
      .order('data_validade')
    if (termo) consulta = consulta.ilike('nome_produto', `%${termo}%`)

    let ativo = true
    consulta.then(({ data, error }) => {
      if (!ativo) return
      setErro(error ? 'Não foi possível carregar as ofertas.' : '')
      setOfertas(data ?? [])
    })
    return () => { ativo = false }
  }, [estabelecimentoId, status, termo])

  function pesquisar(evento) {
    evento.preventDefault()
    setOfertas(null)
    setTermo(busca.trim())
  }

  function trocarStatus(novoStatus) {
    setOfertas(null)
    setStatus(novoStatus)
  }

  return (
    <section className="pagina">
      <div className="titulo-com-acao">
        <h1>Minhas ofertas</h1>
        <Link to="/estabelecimento/ofertas/nova" className="botao">+ Nova oferta</Link>
      </div>

      <form className="busca busca-grande" onSubmit={pesquisar} role="search">
        <input type="search" placeholder="Pesquisar pelo nome do produto" value={busca}
          onChange={(e) => setBusca(e.target.value)} aria-label="Pesquisar ofertas" />
        <button type="submit">Pesquisar</button>
      </form>

      <div className="abas" role="tablist">
        {Object.entries(STATUS_OFERTA).map(([valor, rotulo]) => (
          <button key={valor} type="button" role="tab" aria-selected={status === valor}
            className={status === valor ? 'aba ativa' : 'aba'} onClick={() => trocarStatus(valor)}>
            {rotulo}
          </button>
        ))}
      </div>

      {erro && <p className="erro" role="alert">{erro}</p>}
      {ofertas === null && <p className="dica">Carregando...</p>}
      {ofertas?.length === 0 && (
        <p className="vazio">
          {termo ? `Nenhuma oferta encontrada para "${termo}".` : `Nenhuma oferta em "${STATUS_OFERTA[status]}".`}
        </p>
      )}

      <ul className="lista-ofertas">
        {ofertas?.map((oferta) => (
          <li key={oferta.id}>
            <Link to={`/estabelecimento/ofertas/${oferta.id}`} className="cartao-oferta">
              <img src={oferta.url_imagem} alt="" />
              <div>
                <h2>{oferta.nome_produto}</h2>
                {oferta.marca && <p className="dica">{oferta.marca}</p>}
                <p>
                  <s>{formatarMoeda(oferta.preco_original)}</s> <strong>{formatarMoeda(oferta.preco_promocional)}</strong>
                </p>
                <p className="dica">Validade {formatarData(oferta.data_validade)} · {oferta.quantidade} un.</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
