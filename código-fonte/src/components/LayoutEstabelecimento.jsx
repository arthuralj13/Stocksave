import { NavLink, Outlet, useNavigate, useOutletContext } from 'react-router-dom'
import Icone from './Icone'
import Marca from './Marca'
import { supabase } from '../lib/supabase'

const LINKS = [
  { para: '/estabelecimento/painel', rotulo: 'Ofertas', icone: 'ofertas' },
  { para: '/estabelecimento/ofertas/nova', rotulo: 'Nova oferta', icone: 'nova' },
  { para: '/estabelecimento/conversas', rotulo: 'Conversas', icone: 'conversas' },
  { para: '/estabelecimento/meu-estabelecimento', rotulo: 'Minha loja', icone: 'loja' },
]

function Links({ classe }) {
  return (
    <nav className={classe} aria-label="Área do estabelecimento">
      {LINKS.map((link) => (
        <NavLink key={link.para} to={link.para} end={link.para.endsWith('/nova')}>
          <Icone nome={link.icone} />
          <span>{link.rotulo}</span>
        </NavLink>
      ))}
    </nav>
  )
}

export default function LayoutEstabelecimento() {
  const navigate = useNavigate()
  // Repassa às telas o id do estabelecimento recebido da RotaProtegida.
  const contexto = useOutletContext()

  async function sair() {
    await supabase?.auth.signOut()
    navigate('/estabelecimento/login')
  }

  return (
    <div className="app com-barra area-loja">
      <header className="cabecalho">
        <Marca para="/estabelecimento/painel" complemento="para lojas" />
        <Links classe="nav-topo" />
        <button type="button" className="link-cabecalho" onClick={sair}>Sair</button>
      </header>
      <main>
        <Outlet context={contexto} />
      </main>
      <Links classe="barra-abas" />
    </div>
  )
}
