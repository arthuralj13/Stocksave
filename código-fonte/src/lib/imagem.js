import { supabase } from './supabase'

// Reduz e envia uma foto ao bucket, na pasta da loja. Devolve o caminho dela no bucket.
export async function enviarFotoProduto(estabelecimentoId, arquivo) {
  const imagem = await reduzirImagem(arquivo)
  const caminho = `${estabelecimentoId}/${crypto.randomUUID()}.jpg`
  const { error } = await supabase.storage.from('produtos').upload(caminho, imagem, { contentType: 'image/jpeg' })
  if (error) throw new Error('Não foi possível enviar a foto. Tente de novo.')
  return caminho
}

// Reduz a foto antes do envio: fotos de celular costumam ter vários MB, o que deixaria
// o envio e a análise da IA lentos (RNF-03). 1600 px é suficiente para ler o rótulo.
export async function reduzirImagem(arquivo, ladoMaximo = 1600, qualidade = 0.85) {
  const bitmap = await createImageBitmap(arquivo)
  const escala = Math.min(1, ladoMaximo / Math.max(bitmap.width, bitmap.height))

  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * escala)
  canvas.height = Math.round(bitmap.height * escala)
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Não foi possível processar a foto.'))),
      'image/jpeg',
      qualidade,
    )
  })
}
