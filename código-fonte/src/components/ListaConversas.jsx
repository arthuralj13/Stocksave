import { Link } from 'react-router-dom'
import { formatarHorario } from '../lib/conversa'

// Lista de conversas com a última mensagem. "titulo" e "link" vêm de quem usa (consumidor ou loja).
export default function ListaConversas({ conversas, carregando, erro, titulo, link, rotuloUltima, aguardando, mensagemVazia }) {
  if (erro) return <p className="erro" role="alert">Não foi possível carregar as conversas. Tente de novo.</p>
  if (carregando) return <p className="dica">Carregando...</p>
  if (conversas.length === 0) return <p className="vazio">{mensagemVazia}</p>

  return (
    <ul className="lista-conversas">
      {conversas.map((conversa) => {
        const ultima = conversa.mensagem[0]
        return (
          <li key={conversa.id}>
            <Link to={link(conversa)}>
              <div className="titulo-com-acao">
                <strong>{titulo(conversa)}</strong>
                <span className="dica">{formatarHorario(ultima.criada_em)}</span>
              </div>
              <p className="previa">{rotuloUltima(ultima)}: {ultima.conteudo}</p>
              {aguardando?.(ultima) && <span className="selo-aguardando">Aguardando resposta</span>}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
