import { useEffect, useState } from 'react'
import { ORDENACOES, PRAZOS_VALIDADE, buscarBairrosComOfertas, buscarOfertasDisponiveis } from './oferta'

// Os filtros ficam na URL para sobreviverem ao "voltar" e poderem ser compartilhados por link.
export function lerFiltros(parametros) {
  const prazo = parametros.get('prazo') ?? ''
  const ordem = parametros.get('ordem') ?? ''
  return {
    busca: parametros.get('busca') ?? '',
    categoria: parametros.get('categoria') ?? '',
    bairro: parametros.get('bairro') ?? '',
    prazo: PRAZOS_VALIDADE.includes(Number(prazo)) ? prazo : '',
    ordem: ORDENACOES[ordem] ? ordem : 'validade',
  }
}

// Omite o que está vazio ou no valor padrão, para a URL ficar limpa.
export function filtrosParaParametros(filtros) {
  const parametros = new URLSearchParams()
  for (const [nome, valor] of Object.entries(filtros)) {
    const texto = String(valor ?? '').trim()
    if (texto && !(nome === 'ordem' && texto === 'validade')) parametros.set(nome, texto)
  }
  return parametros
}

export function useOfertasDisponiveis({ busca, categoria, bairro, prazo }) {
  const chave = JSON.stringify([busca, categoria, bairro, prazo])
  const [resultado, setResultado] = useState({ chave: null, ofertas: [], erro: false })

  useEffect(() => {
    let ativo = true
    buscarOfertasDisponiveis({ busca, categoria, bairro, prazo }).then(
      (ofertas) => ativo && setResultado({ chave, ofertas, erro: false }),
      () => ativo && setResultado({ chave, ofertas: [], erro: true }),
    )
    return () => { ativo = false }
  }, [chave, busca, categoria, bairro, prazo])

  return { ofertas: resultado.ofertas, erro: resultado.erro, carregando: resultado.chave !== chave }
}

export function useBairrosComOfertas() {
  const [bairros, setBairros] = useState([])

  useEffect(() => {
    let ativo = true
    // Se falhar, o filtro de bairro só fica sem opções; a lista de ofertas tem o próprio aviso de erro.
    buscarBairrosComOfertas().then((lista) => ativo && setBairros(lista), () => {})
    return () => { ativo = false }
  }, [])

  return bairros
}
