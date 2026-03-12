export const templates = [
  {
  id: 0,
  name: "Sin plantilla",

  template: `{descripcion}`,

  fields: ["descripcion"],
},

{
  id: 1,
  name: "Simple",

  template: `✨ *{nombre}*

📌 Descripción:
{descripcion}

💰 Precio: ${"{precio}"}

📦 Disponible ahora

¿Quieres comprar *{nombre}*? Escríbenos por WhatsApp 📲`,

  fields: ["nombre", "descripcion", "precio"],
},

{
  id: 2,
  name: "Gracioso",

  template: `😎 *{nombre}*

👀 Mira esto:
{descripcion}

💰 Solo cuesta: ${"{precio}"}

⚡ Advertencia: puede que te encante demasiado

¿Quieres comprar *{nombre}*? Escríbenos por WhatsApp 📲`,

  fields: ["nombre", "descripcion", "precio"],
},

{
  id: 3,
  name: "Profesional",

  template: `📦 *{nombre}*

📋 Detalles del producto:
{descripcion}

💰 Precio: ${"{precio}"}

✔ Producto disponible
✔ Compra segura

¿Quieres comprar *{nombre}*? Escríbenos por WhatsApp 📲`,

  fields: ["nombre", "descripcion", "precio"],
},

{
  id: 4,
  name: "Oferta",

  template: `🔥 *OFERTA* 🔥

🛍 Producto: *{nombre}*

📌 Descripción:
{descripcion}

💰 Precio especial: ${"{precio}"}

⏳ Promoción por tiempo limitado

¿Quieres comprar *{nombre}*? Escríbenos por WhatsApp 📲`,

  fields: ["nombre", "descripcion", "precio"],
},

{
  id: 5,
  name: "Premium",

  template: `🌟 *{nombre}*

💎 Producto destacado

📌 Descripción:
{descripcion}

💰 Precio: ${"{precio}"}

✨ Calidad que marca la diferencia

¿Quieres comprar *{nombre}*? Escríbenos por WhatsApp 📲`,

  fields: ["nombre", "descripcion", "precio"],
}

];