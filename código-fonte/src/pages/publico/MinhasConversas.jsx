import { useOutletContext } from 'react-router-dom'
import ListaConversas from '../../components/ListaConversas'
import { useConversas } from '../../lib/useConversas'

// Tela 5 · RF-15: conversas do consumidor com as lojas.
export default function MinhasConversas() {
  const { consumidor } = useOutletContext()
  const { conversas, carregando, erro } = useConversas('consumidor_id', consumidor.id)

  return (
    <section className="pagina formulario">
      <h1>Minhas conversas</h1>
      <p className="dica">Olá, {consumidor.nome}!</p>
      <ListaConversas conversas={conversas} carregando={carregando} erro={erro}
        titulo={(conversa) => conversa.estabelecimento?.nome_fantasia ?? 'Loja indisponível'}
        link={(conversa) => `/conversas/${conversa.estabelecimento_id}`}
        rotuloUltima={(mensagem) => (mensagem.remetente === 'CONSUMIDOR' ? 'Você' : 'Loja')}
        mensagemVazia="Você ainda não conversou com nenhuma loja. Escolha uma oferta e toque em Falar com o vendedor." />
    </section>
  )
}
