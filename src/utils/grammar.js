export function getArticulo(nombre) {

  const femenino = ["a","ión","dad"]
  const plural = nombre.endsWith("s")

  let articulo = "el"

  femenino.forEach(end=>{
    if(nombre.toLowerCase().endsWith(end)){
      articulo = "la"
    }
  })

  if(plural){
    articulo = articulo === "la" ? "las" : "los"
  }

  return articulo
}