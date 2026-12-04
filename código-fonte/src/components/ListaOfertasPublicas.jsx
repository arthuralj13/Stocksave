import CartaoOfertaPublica from './CartaoOfertaPublica'

export default function ListaOfertasPublicas({ ofertas, carregando, erro, mensagemVazia }) {
  if (erro) return <p className="erro" role="alert">Não foi possível carregar as ofertas. Tente de novo.</p>
  if (carregando) return <p className="dica carregando">Carregando ofertas...</p>
  if (ofertas.length === 0) return <p className="vazio">{mensagemVazia}</p>

  return (
    <ul className="grade-ofertas">
      {ofertas.map((oferta) => (
        <li key={oferta.id}><CartaoOfertaPublica oferta={oferta} /></li>
      ))}
    </ul>
  )
}
