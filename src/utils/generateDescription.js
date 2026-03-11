import { getArticulo } from "./grammar"

export function generateDescription(template, data){

  const articulo = getArticulo(data.nombre)

  let text = template

  Object.keys(data).forEach(key=>{
    text = text.replaceAll(`{${key}}`, data[key])
  })

  text = text.replaceAll("{articulo}", articulo)

  return text
}