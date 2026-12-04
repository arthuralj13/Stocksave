import { Link } from 'react-router-dom'
import Etiqueta from './Etiqueta'
import { diasAteVencer, percentualDesconto, textoVencimento } from '../lib/oferta'

const DIAS_URGENTE = 2

export default function CartaoOfertaPublica({ oferta }) {
  const urgente = diasAteVencer(oferta.data_validade) <= DIAS_URGENTE

  return (
    <Link to={`/ofertas/${oferta.id}`} className="encarte">
      <div className="encarte-foto">
        <img src={oferta.url_imagem} alt="" loading="lazy" />
        <span className="selo-desconto">-{percentualDesconto(oferta)}%</span>
      </div>
      <div className="encarte-corpo">
        <h2>{oferta.nome_produto}</h2>
        <p className="encarte-loja">
          <span>{oferta.estabelecimento.nome_fantasia}</span>
          <span>{oferta.estabelecimento.bairro}</span>
        </p>
        <Etiqueta de={oferta.preco_original} por={oferta.preco_promocional} />
        <span className={urgente ? 'selo-validade urgente' : 'selo-validade'}>{textoVencimento(oferta.data_validade)}</span>
      </div>
    </Link>
  )
}
