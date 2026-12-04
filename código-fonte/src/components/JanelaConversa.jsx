import { useEffect, useRef, useState } from 'react'
import { formatarHorario } from '../lib/conversa'

const TAMANHO_MAXIMO = 2000

// Chat entre consumidor e vendedor. Usada pelos dois lados; quem chama decide como enviar.
export default function JanelaConversa({ mensagens, carregando, erro, minhaOrigem, rotulos, textoInicial = '', aoEnviar, mensagemVazia }) {
  const [texto, setTexto] = useState(textoInicial)
  const [enviando, setEnviando] = useState(false)
  const [erroEnvio, setErroEnvio] = useState('')
  const fim = useRef(null)

  useEffect(() => {
    fim.current?.scrollIntoView({ block: 'end' })
  }, [mensagens.length])

  async function enviar(evento) {
    evento.preventDefault()
    const conteudo = texto.trim()
    if (!conteudo || enviando) return
    setErroEnvio('')
    setEnviando(true)
    try {
      await aoEnviar(conteudo)
      setTexto('')
    } catch (e) {
      setErroEnvio(e.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="janela-conversa">
      {carregando && <p className="dica">Carregando mensagens...</p>}
      {erro && <p className="erro" role="alert">Não foi possível carregar as mensagens. Atualize a página.</p>}
      {!carregando && !erro && mensagens.length === 0 && <p className="dica">{mensagemVazia}</p>}

      <ul className="mensagens">
        {mensagens.map((mensagem) => (
          <li key={mensagem.id} className={mensagem.remetente === minhaOrigem ? 'balao meu' : 'balao outro'}>
            <span className="autor">{rotulos[mensagem.remetente]} · {formatarHorario(mensagem.criada_em)}</span>
            {mensagem.conteudo}
          </li>
        ))}
      </ul>
      <div ref={fim} />

      {erroEnvio && <p className="erro" role="alert">{erroEnvio}</p>}
      <form className="envio-mensagem" onSubmit={enviar}>
        <textarea aria-label="Sua mensagem" placeholder="Escreva sua mensagem" rows={texto.includes('\n') ? 7 : 2}
          maxLength={TAMANHO_MAXIMO} value={texto} onChange={(e) => setTexto(e.target.value)} />
        <button type="submit" disabled={enviando || !texto.trim()}>{enviando ? 'Enviando...' : 'Enviar'}</button>
      </form>
    </div>
  )
}
