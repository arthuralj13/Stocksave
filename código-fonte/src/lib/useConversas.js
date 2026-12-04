import { useEffect, useState } from 'react'
import { listarConversas } from './conversa'

// Conversas de um consumidor ou de uma loja (coluna = 'consumidor_id' ou 'estabelecimento_id').
export function useConversas(coluna, valor) {
  const chave = `${coluna}:${valor}`
  const [resultado, setResultado] = useState({ chave: null, conversas: [], erro: false })

  useEffect(() => {
    let ativo = true
    listarConversas(coluna, valor).then(
      (conversas) => ativo && setResultado({ chave, conversas, erro: false }),
      () => ativo && setResultado({ chave, conversas: [], erro: true }),
    )
    return () => { ativo = false }
  }, [chave, coluna, valor])

  return { conversas: resultado.conversas, erro: resultado.erro, carregando: resultado.chave !== chave }
}
