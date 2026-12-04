import { NavLink, Link, Outlet } from 'react-router-dom'
import Icone from './Icone'
import Marca from './Marca'
import { useCarrinho } from '../lib/carrinho'
import { useSessao } from '../lib/sessao'
import { supabase } from '../lib/supabase'

const LINKS = [
  { para: '/', rotulo: 'Ofertas', icone: 'ofertas', fim: true },
  { para: '/pesquisar', rotulo: 'Pesquisar', icone: 'pesquisar' },
  { para: '/carrinho', rotulo: 'Carrinho', icone: 'carrinho' },
  { para: '/minhas-conversas', rotulo: 'Conversas', icone: 'conversas' },
]

// No celular os links ficam numa barra fixa embaixo; do tablet em diante, no cabeçalho.
function Links({ classe, quantidadeCarrinho }) {
  return (
    <nav className={classe} aria-label="Navegação principal">
      {LINKS.map((link) => (
        <NavLink key={link.para} to={link.para} end={link.fim}>
          <span className="icone-com-selo">
            <Icone nome={link.icone} />
            {link.icone === 'carrinho' && quantidadeCarrinho > 0 && (
              <span className="selo-contador" aria-label={`${quantidadeCarrinho} no carrinho`}>{quantidadeCarrinho}</span>
            )}
          </span>
          <span>{link.rotulo}</span>
        </NavLink>
      ))}
    </nav>
  )
}

export default function LayoutPublico() {
  const sessao = useSessao()
  const carrinho = useCarrinho()

  return (
    <div className="app com-barra">
      <header className="cabecalho">
        <Marca />
        <Links classe="nav-topo" quantidadeCarrinho={carrinho.length} />
        {sessao
          ? <button type="button" className="link-cabecalho" onClick={() => supabase.auth.signOut()}>Sair</button>
          : <Link to="/estabelecimento/login" className="link-cabecalho">Sou estabelecimento</Link>}
      </header>
      <main>
        <Outlet />
      </main>
      <Links classe="barra-abas" quantidadeCarrinho={carrinho.length} />
    </div>
  )
}
