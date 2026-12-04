import { supabase } from './supabase'

export const UFS = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR',
  'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO']

// Consulta o endereço pelo CEP (ViaCEP). Devolve null se não achar ou se o serviço falhar: o usuário digita à mão.
export async function buscarEnderecoPorCep(cep) {
  try {
    const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`)
    const endereco = await resposta.json()
    return endereco.erro ? null : endereco
  } catch {
    return null
  }
}

// Id do estabelecimento do usuário logado, ou null se ele não for responsável.
export async function buscarMeuEstabelecimentoId() {
  const { data, error } = await supabase.rpc('meu_estabelecimento_id')
  if (error) throw error
  return data
}

// Quando o Supabase exige confirmação de e-mail, não há sessão logo após o sign-up.
// Por isso os dados da loja ficam guardados no usuário e o cadastro é concluído no primeiro login.
export async function concluirCadastroPendente(usuario) {
  const pendente = usuario?.user_metadata?.cadastro_pendente
  if (!pendente) return

  const { error } = await supabase.rpc('cadastrar_estabelecimento', pendente)
  if (error) throw error
  await supabase.auth.updateUser({ data: { cadastro_pendente: null } })
}

const MENSAGENS = [
  ['estabelecimento_cnpj_key', 'Já existe um estabelecimento com este CNPJ.'],
  ['Invalid login credentials', 'E-mail ou senha incorretos.'],
  ['Email not confirmed', 'Confirme seu e-mail pelo link que enviamos antes de entrar.'],
  ['User already registered', 'Já existe uma conta com este e-mail.'],
  ['Password should be at least', 'A senha precisa ter pelo menos 6 caracteres.'],
  ['rate limit', 'Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente de novo.'],
  ['Failed to fetch', 'Não foi possível conectar. Verifique sua internet.'],
]

export function traduzirErro(erro) {
  const mensagem = erro?.message ?? String(erro)
  const traducao = MENSAGENS.find(([trecho]) => mensagem.includes(trecho))
  return traducao ? traducao[1] : mensagem
}
