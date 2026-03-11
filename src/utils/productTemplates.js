export const templates = [
{
  id: 1,
  name: "Producto simple",

  template: `✨ *{nombre}*

📌 Descripción:
{descripcion}

💰 Precio: ${"{precio}"}

📦 Disponible ahora

¿Te gustaría pedir *{articulo} {nombre}*? 😊`,

  fields: ["nombre", "descripcion", "precio"],
},

{
  id: 2,
  name: "Producto con características",

  template: `🔥 *{nombre}*

📌 Características:
{caracteristicas}

💰 Precio: ${"{precio}"}

🛒 ¡Disponible!

¿Quieres comprar *{articulo} {nombre}*? Escríbenos por WhatsApp 📲`,

  fields: ["nombre", "caracteristicas", "precio"],
}
]