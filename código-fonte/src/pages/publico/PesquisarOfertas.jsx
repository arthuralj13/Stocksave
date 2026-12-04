import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Icone from '../../components/Icone'
import ListaOfertasPublicas from '../../components/ListaOfertasPublicas'
import { filtrosParaParametros, lerFiltros, useBairrosComOfertas, useOfertasDisponiveis } from '../../lib/filtrosOfertas'
import { CATEGORIAS, ORDENACOES, PRAZOS_VALIDADE, ordenarOfertas } from '../../lib/oferta'

function FormularioFiltros({ inicial, bairros, aoAplicar }) {
  const [rascunho, setRascunho] = useState(inicial)
  const alterar = (nome, valor) => setRascunho((atual) => ({ ...atual, [nome]: valor }))
  const ativos = [inicial.categoria, inicial.bairro, inicial.prazo].filter(Boolean).length

  function enviar(evento) {
    evento.preventDefault()
    aoAplicar(rascunho)
  }

  function limpar() {
    const semFiltros = { busca: rascunho.busca, categoria: '', bairro: '', prazo: '', ordem: 'validade' }
    setRascunho(semFiltros)
    aoAplicar(semFiltros)
  }

  return (
    <form onSubmit={enviar}>
      <div className="busca busca-grande" role="search">
        <input type="search" placeholder="Buscar produto..." aria-label="Buscar produto" value={rascunho.busca}
          onChange={(e) => alterar('busca', e.target.value)} />
        <button type="submit">Buscar</button>
      </div>

      <details className="painel-filtros">
        <summary>
          Filtros e ordem
          {ativos > 0 && <span className="selo-contador">{ativos}</span>}
        </summary>

        <p className="titulo-foto">Categoria</p>
        <div className="chips" role="group" aria-label="Categoria">
          {['', ...CATEGORIAS].map((categoria) => (
            <button key={categoria} type="button" className="chip" aria-pressed={rascunho.categoria === categoria}
              onClick={() => alterar('categoria', categoria)}>
              {categoria || 'Todas'}
            </button>
          ))}
        </div>

        <div className="grupo">
          <label className="campo">
            <span>Bairro</span>
            <select value={rascunho.bairro} onChange={(e) => alterar('bairro', e.target.value)}>
              <option value="">Todos</option>
              {bairros.map((bairro) => <option key={bairro}>{bairro}</option>)}
            </select>
          </label>
          <label className="campo">
            <span>Vence em até</span>
            <select value={rascunho.prazo} onChange={(e) => alterar('prazo', e.target.value)}>
              <option value="">Qualquer prazo</option>
              {PRAZOS_VALIDADE.map((dias) => <option key={dias} value={dias}>{dias} dias</option>)}
            </select>
          </label>
        </div>

        <label className="campo">
          <span>Ordenar por</span>
          <select value={rascunho.ordem} onChange={(e) => alterar('ordem', e.target.value)}>
            {Object.entries(ORDENACOES).map(([valor, rotulo]) => <option key={valor} value={valor}>{rotulo}</option>)}
          </select>
        </label>

        <div className="acoes">
          <button type="button" className="secundario" onClick={limpar}>Limpar filtros</button>
          <button type="submit">Aplicar</button>
        </div>
      </details>
    </form>
  )
}

function textoResultado(quantidade, busca) {
  const encontradas = quantidade === 1 ? '1 oferta encontrada' : `${quantidade} ofertas encontradas`
  return busca ? <><strong>{encontradas}</strong> para "{busca}"</> : <strong>{encontradas}</strong>
}

// Tela 2 · RF-11
export default function PesquisarOfertas() {
  const [parametros, setParametros] = useSearchParams()
  const filtros = lerFiltros(parametros)
  const bairros = useBairrosComOfertas()
  const { ofertas, carregando, erro } = useOfertasDisponiveis(filtros)

  return (
    <section className="pagina">
      <Link to="/" className="voltar"><Icone nome="voltar" tamanho={18} /> Início</Link>
      <h1>Pesquisar ofertas</h1>

      {/* A chave recria o formulário quando a URL muda por fora, como no link "Pesquisar" do menu. */}
      <FormularioFiltros key={parametros.toString()} inicial={filtros} bairros={bairros}
        aoAplicar={(novos) => setParametros(filtrosParaParametros(novos))} />

      {!carregando && !erro && <p className="resultado-busca">{textoResultado(ofertas.length, filtros.busca)}</p>}
      <ListaOfertasPublicas ofertas={ordenarOfertas(ofertas, filtros.ordem)} carregando={carregando} erro={erro}
        mensagemVazia="Tente outro termo ou limpe os filtros." />
    </section>
  )
}
