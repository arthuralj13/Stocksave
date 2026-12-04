import { useEffect, useState } from 'react'
import { formatarMoeda } from './oferta'
import { supabase } from './supabase'

// ---------------------------------------------------------------------------
// Mensagem pronta do pedido
// ---------------------------------------------------------------------------

export function montarMensagemPedido(itens) {
  const linhas = itens.map((item) => `• ${item.quantidade}× ${item.nome} (${formatarMoeda(item.preco)} cada)`)
  const total = Math.round(itens.reduce((soma, item) => soma + item.quantidade * item.preco, 0) * 100) / 100
  return `Olá! Gostaria de adquirir os produtos:\n${linhas.join('\n')}\n\nTotal: ${formatarMoeda(total)}\n\nComo podemos combinar o pagamento e a retirada?`
}

// A mensagem pronta passa pelo sessionStorage porque o login com o Google recarrega a página no meio do caminho.
const CHAVE_MENSAGEM_PRONTA = 'stocksave:mensagem-pronta'

export function guardarMensagemPronta(estabelecimentoId, texto, ofertaIds) {
  try {
    sessionStorage.setItem(CHAVE_MENSAGEM_PRONTA, JSON.stringify({ estabelecimentoId: String(estabelecimentoId), texto, ofertaIds }))
  } catch {
    // Sem armazenamento: o consumidor escreve a mensagem à mão.
  }
}

export function pegarMensagemPronta(estabelecimentoId) {
  try {
    const salva = JSON.parse(sessionStorage.getItem(CHAVE_MENSAGEM_PRONTA))
    return salva?.estabelecimentoId === String(estabelecimentoId) ? salva : null
  } catch {
    return null
  }
}

export function descartarMensagemPronta() {
  try {
    sessionStorage.removeItem(CHAVE_MENSAGEM_PRONTA)
  } catch {
    // nada a fazer
  }
}

// ---------------------------------------------------------------------------
// Conversas e mensagens
// ---------------------------------------------------------------------------

const CAMPOS_MENSAGEM = 'id, conversa_id, remetente, conteudo, criada_em'

export async function buscarConversaComLoja(consumidorId, estabelecimentoId) {
  const { data, error } = await supabase
    .from('conversa').select('id').eq('consumidor_id', consumidorId).eq('estabelecimento_id', estabelecimentoId).maybeSingle()
  if (error) throw error
  return data?.id ?? null
}

// A conversa só é criada na primeira mensagem, para a loja não receber conversas vazias.
export async function criarConversaComLoja(consumidorId, estabelecimentoId) {
  const { data, error } = await supabase
    .from('conversa').insert({ consumidor_id: consumidorId, estabelecimento_id: estabelecimentoId }).select('id').single()
  if (!error) return data.id
  // Outra aba criou a conversa ao mesmo tempo: usa a que já existe.
  if (error.code === '23505') {
    const existente = await buscarConversaComLoja(consumidorId, estabelecimentoId)
    if (existente) return existente
  }
  throw new Error('Não foi possível abrir a conversa. Tente de novo.')
}

export async function enviarMensagem({ conversaId, remetente, responsavelId = null, conteudo }) {
  const { data, error } = await supabase
    .from('mensagem')
    .insert({ conversa_id: conversaId, remetente, responsavel_id: responsavelId, conteudo })
    .select(CAMPOS_MENSAGEM)
    .single()
  if (error) throw new Error('Não foi possível enviar a mensagem. Tente de novo.')
  return data
}

// Conversas com a última mensagem de cada uma, das mais recentes para as mais antigas.
export async function listarConversas(coluna, valor) {
  const { data, error } = await supabase
    .from('conversa')
    .select('id, estabelecimento_id, atualizada_em, estabelecimento(nome_fantasia), consumidor(nome), mensagem(conteudo, remetente, criada_em)')
    .eq(coluna, valor)
    .order('atualizada_em', { ascending: false })
    .order('criada_em', { referencedTable: 'mensagem', ascending: false })
    .limit(1, { referencedTable: 'mensagem' })
  if (error) throw error
  return data.filter((conversa) => conversa.mensagem.length > 0)
}

function mesclar(atuais, novas) {
  const porId = new Map(atuais.map((mensagem) => [mensagem.id, mensagem]))
  novas.forEach((mensagem) => porId.set(mensagem.id, mensagem))
  return [...porId.values()].sort((a, b) => a.criada_em.localeCompare(b.criada_em) || a.id - b.id)
}

// Mensagens da conversa, atualizadas em tempo real (Supabase Realtime).
// conversaId undefined = ainda procurando; null = a conversa ainda não existe.
export function useMensagens(conversaId) {
  const [estado, setEstado] = useState({ conversaId: null, mensagens: [], erro: false })

  useEffect(() => {
    if (!conversaId) return
    let ativo = true

    supabase.from('mensagem').select(CAMPOS_MENSAGEM).eq('conversa_id', conversaId).order('criada_em').limit(500).then(
      ({ data, error }) => {
        if (!ativo) return
        setEstado((atual) => ({
          conversaId,
          mensagens: error ? [] : mesclar(atual.conversaId === conversaId ? atual.mensagens : [], data),
          erro: !!error,
        }))
      },
    )

    const canal = supabase
      .channel(`mensagens-${conversaId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'mensagem', filter: `conversa_id=eq.${conversaId}` },
        ({ new: mensagem }) => setEstado((atual) => (
          atual.conversaId === conversaId ? { ...atual, mensagens: mesclar(atual.mensagens, [mensagem]) } : atual
        )))
      .subscribe()

    return () => {
      ativo = false
      supabase.removeChannel(canal)
    }
  }, [conversaId])

  const carregado = conversaId === null || estado.conversaId === conversaId
  return {
    mensagens: carregado && conversaId ? estado.mensagens : [],
    erro: carregado && estado.erro,
    carregando: !carregado,
    // Mostra na hora a mensagem que a própria pessoa enviou, sem esperar o tempo real.
    adicionar: (mensagem) => setEstado((atual) => (
      atual.conversaId === mensagem.conversa_id ? { ...atual, mensagens: mesclar(atual.mensagens, [mensagem]) } : atual
    )),
  }
}

export function formatarHorario(dataHora) {
  return new Date(dataHora).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
}
