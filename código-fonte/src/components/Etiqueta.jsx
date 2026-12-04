import { formatarMoeda } from '../lib/oferta'

// Etiqueta de preço no estilo do encarte de supermercado: reais grandes e centavos pequenos.
export default function Etiqueta({ de, por, grande = false }) {
  const [reais, centavos] = Number(por).toFixed(2).split('.')
  return (
    <p className={grande ? 'etiqueta grande' : 'etiqueta'}>
      <span className="etiqueta-de">de <s>{formatarMoeda(de)}</s></span>
      <span className="etiqueta-por" aria-label={`por ${formatarMoeda(por)}`}>
        <span aria-hidden="true">
          <small>R$</small>{reais}<sup>,{centavos}</sup>
        </span>
      </span>
    </p>
  )
}
