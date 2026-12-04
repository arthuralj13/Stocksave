import { useEffect, useState } from 'react'
import { Link, useOutletContext, useParams } from 'react-router-dom'
import JanelaConversa from '../../components/JanelaConversa'
import { enviarMensagem, useMensagens } from '../../lib/conversa'
import { formatarTelefone } from '../../lib/formatos'
import { supabase } from '../../lib/supabase'
import Icone from '../../components/Icone'

const ROTULOS = { CONSUMIDOR: 'Cliente', RESPONSAVEL: 'Loja' }

// Tela 13 · RF-14: o vendedor responde ao consumidor.
export default function ConversaLoja() {
  const { conversaId } = useParams()
  const { estabelecimentoId } = useOutletContext()
  const [resultado, setResultado] = useState({ conversaId: null, conversa: null })
  const idValido = /^\d+$/.test(conversaId)
  const { mensagens, carregando, erro, adicionar } = useMensagens(idValido && resultado.conversa ? Number(conversaId) : undefined)

  useEffect(() => {
    let ativo = true
    const consulta = idValido
      ? supabase.from('conversa').select('id, consumidor(nome, telefone)').eq('id', conversaId)
        .eq('estabelecimento_id', estabelecimentoId).maybeSingle()
      : Promise.resolve({ data: null })
    consulta.then(({ data }) => ativo && setResultado({ conversaId, conversa: data ?? null }))
    return () => { ativo = false }
  }, [conversaId, estabelecimentoId, idValido])

  async function aoEnviar(conteudo) {
    const { data } = await supabase.auth.getSession()
    const mensagem = await enviarMensagem({
      conversaId: Number(conversaId), remetente: 'RESPONSAVEL', responsavelId: data.session?.user.id, conteudo,
    })
    adicionar(mensagem)
  }

  const conversa = resultado.conversa

  return (
    <section className="pagina formulario">
      <Link to="/estabelecimento/conversas" className="voltar"><Icone nome="voltar" tamanho={18} /> Conversas</Link>
      {resultado.conversaId !== conversaId && <p className="dica">Carregando...</p>}
      {resultado.conversaId === conversaId && !conversa && <p>Conversa não encontrada.</p>}
      {resultado.conversaId === conversaId && conversa && (
        <>
          <h1>{conversa.consumidor?.nome ?? 'Consumidor'}</h1>
          {conversa.consumidor?.telefone && <p className="dica">Telefone: {formatarTelefone(conversa.consumidor.telefone)}</p>}
          <JanelaConversa mensagens={mensagens} carregando={carregando} erro={erro} minhaOrigem="RESPONSAVEL"
            rotulos={ROTULOS} aoEnviar={aoEnviar} mensagemVazia="Nenhuma mensagem ainda." />
        </>
      )}
    </section>
  )
}
