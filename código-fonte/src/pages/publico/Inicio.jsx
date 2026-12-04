import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import ListaOfertasPublicas from '../../components/ListaOfertasPublicas'
import { filtrosParaParametros, lerFiltros, useBairrosComOfertas, useOfertasDisponiveis } from '../../lib/filtrosOfertas'
import { CATEGORIAS, ORDENACOES, ordenarOfertas } from '../../lib/oferta'

// Tela 1 · RF-08
export default function Inicio() {
  const navigate = useNavigate()
  const [parametros, setParametros] = useSearchParams()
  const filtros = lerFiltros(parametros)
  const [busca, setBusca] = useState('')
  const bairros = useBairrosComOfertas()
  const { ofertas, carregando, erro } = useOfertasDisponiveis({ ...filtros, busca: '', prazo: '' })

  function alterarFiltro(nome, valor) {
    setParametros(filtrosParaParametros({ ...filtros, [nome]: valor }), { replace: true })
  }

  function pesquisar(evento) {
    evento.preventDefault()
    navigate(`/pesquisar?${filtrosParaParametros({ ...filtros, busca })}`)
  }

  return (
    <section className="pagina">
      <div className="topo-pagina">
        <h1>Ofertas perto de você</h1>
        <p className="subtitulo">Produtos perto da validade, com desconto, nas lojas do bairro.</p>
      </div>

      <form className="busca busca-grande" onSubmit={pesquisar} role="search">
        <input type="search" placeholder="Buscar produto..." aria-label="Buscar produto" value={busca}
          onChange={(e) => setBusca(e.target.value)} />
        <button type="submit">Buscar</button>
      </form>

      <div className="chips rolagem" role="group" aria-label="Categoria">
        {['', ...CATEGORIAS].map((categoria) => (
          <button key={categoria} type="button" className="chip" aria-pressed={filtros.categoria === categoria}
            onClick={() => alterarFiltro('categoria', categoria)}>
            {categoria || 'Todos'}
          </button>
        ))}
      </div>

      <div className="filtros-rapidos">
        <label>
          <span>Bairro</span>
          <select value={filtros.bairro} onChange={(e) => alterarFiltro('bairro', e.target.value)}>
            <option value="">Todos</option>
            {bairros.map((bairro) => <option key={bairro}>{bairro}</option>)}
          </select>
        </label>
        <label>
          <span>Ordenar</span>
          <select value={filtros.ordem} onChange={(e) => alterarFiltro('ordem', e.target.value)}>
            {Object.entries(ORDENACOES).map(([valor, rotulo]) => <option key={valor} value={valor}>{rotulo}</option>)}
          </select>
        </label>
      </div>

      <ListaOfertasPublicas ofertas={ordenarOfertas(ofertas, filtros.ordem)} carregando={carregando} erro={erro}
        mensagemVazia="Nenhuma oferta disponível com esses filtros no momento." />
    </section>
  )
}
