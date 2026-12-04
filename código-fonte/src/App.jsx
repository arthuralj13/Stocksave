import { BrowserRouter, Route, Routes } from 'react-router-dom'
import LayoutPublico from './components/LayoutPublico'
import LayoutEstabelecimento from './components/LayoutEstabelecimento'
import RotaProtegida from './components/RotaProtegida'
import RotaConsumidor from './components/RotaConsumidor'

import Inicio from './pages/publico/Inicio'
import PesquisarOfertas from './pages/publico/PesquisarOfertas'
import DetalhesOferta from './pages/publico/DetalhesOferta'
import Carrinho from './pages/publico/Carrinho'
import ConversaVendedor from './pages/publico/ConversaVendedor'
import MinhasConversas from './pages/publico/MinhasConversas'

import Cadastro from './pages/estabelecimento/Cadastro'
import Login from './pages/estabelecimento/Login'
import Painel from './pages/estabelecimento/Painel'
import NovaOferta from './pages/estabelecimento/NovaOferta'
import EditarOferta from './pages/estabelecimento/EditarOferta'
import Conversas from './pages/estabelecimento/Conversas'
import ConversaLoja from './pages/estabelecimento/ConversaLoja'
import MeuEstabelecimento from './pages/estabelecimento/MeuEstabelecimento'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Área pública: consumidor (telas 1 a 5 e carrinho) e acesso do estabelecimento (telas 6 e 7) */}
        <Route element={<LayoutPublico />}>
          <Route path="/" element={<Inicio />} />
          <Route path="/pesquisar" element={<PesquisarOfertas />} />
          <Route path="/ofertas/:id" element={<DetalhesOferta />} />
          <Route path="/carrinho" element={<Carrinho />} />
          {/* Exigem login do consumidor com o Google (RF-17) */}
          <Route element={<RotaConsumidor />}>
            <Route path="/conversas/:estabelecimentoId" element={<ConversaVendedor />} />
            <Route path="/minhas-conversas" element={<MinhasConversas />} />
          </Route>
          <Route path="/estabelecimento/cadastro" element={<Cadastro />} />
          <Route path="/estabelecimento/login" element={<Login />} />
        </Route>

        {/* Área do estabelecimento: exige login (telas 8 a 14) */}
        <Route element={<RotaProtegida />}>
          <Route element={<LayoutEstabelecimento />}>
            <Route path="/estabelecimento/painel" element={<Painel />} />
            <Route path="/estabelecimento/ofertas/nova" element={<NovaOferta />} />
            <Route path="/estabelecimento/ofertas/:id" element={<EditarOferta />} />
            <Route path="/estabelecimento/conversas" element={<Conversas />} />
            <Route path="/estabelecimento/conversas/:conversaId" element={<ConversaLoja />} />
            <Route path="/estabelecimento/meu-estabelecimento" element={<MeuEstabelecimento />} />
          </Route>
        </Route>

        <Route path="*" element={<p className="pagina">Página não encontrada.</p>} />
      </Routes>
    </BrowserRouter>
  )
}
