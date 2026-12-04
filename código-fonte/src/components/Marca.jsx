import { Link } from 'react-router-dom'

// Logotipo: a etiqueta de preço amarela + o nome em letra condensada.
export default function Marca({ para = '/', complemento }) {
  return (
    <Link to={para} className="marca" aria-label="StockSave, página inicial">
      <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M3 12.6V4.5A1.5 1.5 0 0 1 4.5 3h8.1a1.5 1.5 0 0 1 1.06.44l6.9 6.9a1.5 1.5 0 0 1 0 2.12l-8.1 8.1a1.5 1.5 0 0 1-2.12 0l-6.9-6.9A1.5 1.5 0 0 1 3 12.6Z"
          fill="#FFD43B" stroke="#17211B" strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="8" cy="8" r="1.6" fill="#17211B" />
      </svg>
      <span>StockSave</span>
      {complemento && <small>{complemento}</small>}
    </Link>
  )
}
