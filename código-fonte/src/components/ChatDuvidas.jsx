import { useState } from 'react'
import { chamarFuncao } from '../lib/oferta'

const SAUDACAO = 'Olá! Sou o StockBot. Posso tirar dúvidas sobre este produto e a loja. Para comprar, use "Falar com o vendedor".'
const SUGESTOES = ['Até quando vale a validade?', 'Qual o horário da loja?', 'Quais formas de pagamento aceitam?']
const TAMANHO_MAXIMO = 500

// StockBot: tira dúvidas sobre a oferta. Não exige login e a conversa não é guardada (RF-10).
export default function ChatDuvidas({ ofertaId }) {
  const [mensagens, setMensagens] = useState([])
  const [pergunta, setPergunta] = useState('')
  const [pensando, setPensando] = useState(false)
  const [erro, setErro] = useState('')

  async function perguntar(texto) {
    const conteudo = texto.trim()
    if (!conteudo || pensando) return
    const historico = mensagens.slice(-10)

    setMensagens((atuais) => [...atuais, { autor: 'consumidor', texto: conteudo }])
    setPergunta('')
    setErro('')
    setPensando(true)
    try {
      const { resposta } = await chamarFuncao('chatbot', { oferta_id: ofertaId, pergunta: conteudo, historico })
      setMensagens((atuais) => [...atuais, { autor: 'stockbot', texto: resposta }])
    } catch (e) {
      // Devolve a pergunta para o campo, para o consumidor tentar de novo sem redigitar.
      setMensagens((atuais) => atuais.slice(0, -1))
      setPergunta(conteudo)
      setErro(e.message)
    } finally {
      setPensando(false)
    }
  }

  return (
    <section className="chat-duvidas" aria-label="Dúvidas com o StockBot">
      <ul className="mensagens">
        <li className="balao outro"><span className="autor">StockBot</span>{SAUDACAO}</li>
        {mensagens.map((mensagem, indice) => (
          <li key={indice} className={mensagem.autor === 'consumidor' ? 'balao meu' : 'balao outro'}>
            <span className="autor">{mensagem.autor === 'consumidor' ? 'Você' : 'StockBot'}</span>
            {mensagem.texto}
          </li>
        ))}
        {pensando && <li className="balao outro digitando">StockBot está escrevendo...</li>}
      </ul>

      {mensagens.length === 0 && (
        <div className="chips">
          {SUGESTOES.map((sugestao) => (
            <button key={sugestao} type="button" className="chip" onClick={() => perguntar(sugestao)}>{sugestao}</button>
          ))}
        </div>
      )}

      {erro && <p className="erro" role="alert">{erro}</p>}
      <form className="busca" onSubmit={(evento) => { evento.preventDefault(); perguntar(pergunta) }}>
        <input type="text" placeholder="Digite sua dúvida" aria-label="Sua dúvida" maxLength={TAMANHO_MAXIMO}
          value={pergunta} onChange={(e) => setPergunta(e.target.value)} />
        <button type="submit" disabled={pensando || !pergunta.trim()}>Enviar</button>
      </form>
      <p className="dica">As respostas são geradas por IA e podem conter erros. Confirme os detalhes com o vendedor.</p>
    </section>
  )
}
