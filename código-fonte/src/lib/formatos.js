// Máscaras e validações de documentos brasileiros.
// No banco tudo é gravado sem pontuação; as máscaras são só para exibir e digitar.

export function somenteNumeros(texto) {
  return (texto ?? '').replace(/\D/g, '')
}

// ---------------------------------------------------------------------------
// CNPJ: a partir de julho de 2026 a Receita também emite CNPJ alfanumérico.
// Formato: 12 caracteres (letras A-Z ou números) + 2 dígitos verificadores numéricos.
// ---------------------------------------------------------------------------

export function normalizarCnpj(valor) {
  return (valor ?? '').toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 14)
}

// 12.ABC.345/01DE-35
export function formatarCnpj(valor) {
  const cnpj = normalizarCnpj(valor)
  return [
    cnpj.slice(0, 2),
    cnpj.length > 2 ? '.' + cnpj.slice(2, 5) : '',
    cnpj.length > 5 ? '.' + cnpj.slice(5, 8) : '',
    cnpj.length > 8 ? '/' + cnpj.slice(8, 12) : '',
    cnpj.length > 12 ? '-' + cnpj.slice(12, 14) : '',
  ].join('')
}

// Cada caractere vale o seu código ASCII menos 48 ('0' = 0 ... '9' = 9, 'A' = 17 ... 'Z' = 42).
// Para CNPJs só com números, o cálculo é o mesmo de sempre.
function calcularDigitoCnpj(base) {
  let soma = 0
  let peso = base.length - 7
  for (const caractere of base) {
    soma += (caractere.charCodeAt(0) - 48) * peso
    peso = peso === 2 ? 9 : peso - 1
  }
  const resto = soma % 11
  return resto < 2 ? 0 : 11 - resto
}

export function cnpjValido(valor) {
  const cnpj = normalizarCnpj(valor)
  if (!/^[0-9A-Z]{12}[0-9]{2}$/.test(cnpj) || /^(.)\1{13}$/.test(cnpj)) return false

  const digito1 = calcularDigitoCnpj(cnpj.slice(0, 12))
  const digito2 = calcularDigitoCnpj(cnpj.slice(0, 12) + digito1)
  return cnpj.endsWith(`${digito1}${digito2}`)
}

// ---------------------------------------------------------------------------
// Telefone: DDD + número. 10 dígitos para fixo, 11 para celular.
// ---------------------------------------------------------------------------

// (31) 3333-4444 ou (31) 98765-4321
export function formatarTelefone(valor) {
  const numeros = somenteNumeros(valor).slice(0, 11)
  if (numeros.length === 0) return ''
  if (numeros.length <= 2) return `(${numeros}`

  const ddd = numeros.slice(0, 2)
  const resto = numeros.slice(2)
  const tamanhoPrimeiraParte = numeros.length === 11 ? 5 : 4
  if (resto.length <= tamanhoPrimeiraParte) return `(${ddd}) ${resto}`
  return `(${ddd}) ${resto.slice(0, tamanhoPrimeiraParte)}-${resto.slice(tamanhoPrimeiraParte)}`
}

export function telefoneValido(valor) {
  const numeros = somenteNumeros(valor)
  return numeros.length === 10 || numeros.length === 11
}

// ---------------------------------------------------------------------------
// CEP
// ---------------------------------------------------------------------------

// 30130-010
export function formatarCep(valor) {
  const numeros = somenteNumeros(valor).slice(0, 8)
  return numeros.length > 5 ? `${numeros.slice(0, 5)}-${numeros.slice(5)}` : numeros
}
