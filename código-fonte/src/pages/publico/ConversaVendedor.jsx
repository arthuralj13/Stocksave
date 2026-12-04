import { useEffect, useState } from 'react'
import { Link, useOutletContext, useParams } from 'react-router-dom'
import JanelaConversa from '../../components/JanelaConversa'
import { removerDoCarrinho } from '../../lib/carrinho'
import {
  buscarConversaComLoja, criarConversaComLoja, descartarMensagemPronta, enviarMensagem, pegarMensagemPronta, useMensagens,
} from '../../lib/conversa'
import { supabase } from '../../lib/supabase'
import Icone from '../../components/Icone'

const ROTULOS = { CONSUMIDOR: 'Você', RESPONSAVEL: 'Loja' }

function Conversa({ estabelecimentoId }) {
  const { consumidor } = useOutletContext()
  const [loja, setLoja] = useState(undefined)
  const [conversaId, setConversaId] = useState(undefined)
  const [pronta] = useState(() => pegarMensagemPronta(estabelecimentoId))
  const { mensagens, carregando, erro, adicionar } = useMensagens(conversaId)

  useEffect(() => {
    let ativo = true
    Promise.all([
      supabase.from('estabelecimento').select('id, nome_fantasia, horario_funcionamento').eq('id', estabelecimentoId).maybeSingle(),
      buscarConversaComLoja(consumidor.id, estabelecimentoId),
    ]).then(
      ([{ data }, idExistente]) => {
        if (!ativo) return
        setLoja(data ?? null)
        setConversaId(idExistente)
      },
      () => ativo && setLoja(null),
    )
    return () => { ativo = false }
  }, [estabelecimentoId, consumidor.id])

  async function aoEnviar(conteudo) {
    const id = conversaId ?? await criarConversaComLoja(consumidor.id, Number(estabelecimentoId))
    const mensagem = await enviarMensagem({ conversaId: id, remetente: 'CONSUMIDOR', conteudo })
    if (id === conversaId) adicionar(mensagem)
    else setConversaId(id)
    // O pedido foi enviado: os produtos saem do carrinho.
    if (pronta) {
      removerDoCarrinho(pronta.ofertaIds ?? [])
      descartarMensagemPronta()
    }
  }

  if (loja === undefined) return <p className="dica">Carregando...</p>
  if (loja === null) return <p>Loja não encontrada ou indisponível.</p>

  return (
    <>
      <h1>{loja.nome_fantasia}</h1>
      {loja.horario_funcionamento && <p className="dica">{loja.horario_funcionamento}</p>}
      {pronta && conversaId !== undefined && (
        <p className="dica">Preparamos uma mensagem com o seu pedido. Revise e toque em Enviar.</p>
      )}
      <JanelaConversa mensagens={mensagens} carregando={carregando} erro={erro} minhaOrigem="CONSUMIDOR" rotulos={ROTULOS}
        textoInicial={pronta?.texto ?? ''} aoEnviar={aoEnviar}
        mensagemVazia="Combine com o vendedor o pagamento e a retirada ou entrega." />
    </>
  )
}

// Tela 4 · RF-10: conversa do consumidor com o vendedor da loja.
export default function ConversaVendedor() {
  const { estabelecimentoId } = useParams()

  return (
    <section className="pagina formulario">
      <Link to="/minhas-conversas" className="voltar"><Icone nome="voltar" tamanho={18} /> Minhas conversas</Link>
      {/^\d+$/.test(estabelecimentoId)
        ? <Conversa key={estabelecimentoId} estabelecimentoId={estabelecimentoId} />
        : <p>Loja não encontrada ou indisponível.</p>}
    </section>
  )
}
