import { useOutletContext } from 'react-router-dom'
import ListaConversas from '../../components/ListaConversas'
import { useConversas } from '../../lib/useConversas'

// Tela 13 · RF-14: conversas dos consumidores com a loja.
export default function Conversas() {
  const { estabelecimentoId } = useOutletContext()
  const { conversas, carregando, erro } = useConversas('estabelecimento_id', estabelecimentoId)

  return (
    <section className="pagina formulario">
      <h1>Conversas</h1>
      <p className="dica">Pedidos e dúvidas dos consumidores. Combine aqui o pagamento e a retirada ou entrega.</p>
      <ListaConversas conversas={conversas} carregando={carregando} erro={erro}
        titulo={(conversa) => conversa.consumidor?.nome ?? 'Consumidor'}
        link={(conversa) => `/estabelecimento/conversas/${conversa.id}`}
        rotuloUltima={(mensagem) => (mensagem.remetente === 'RESPONSAVEL' ? 'Loja' : 'Cliente')}
        aguardando={(mensagem) => mensagem.remetente === 'CONSUMIDOR'}
        mensagemVazia="Nenhuma conversa ainda. Quando um consumidor falar com a loja, ela aparece aqui." />
    </section>
  )
}
