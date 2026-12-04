// Rótulo + campo de formulário. Os demais atributos vão direto para o <input>.
export default function Campo({ rotulo, opcional = false, ...atributos }) {
  return (
    <label className="campo">
      <span>
        {rotulo}
        {opcional && <small> (opcional)</small>}
      </span>
      <input required={!opcional} {...atributos} />
    </label>
  )
}
