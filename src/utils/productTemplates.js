export const templates = [
  {
    id: 0,
    name: "Sin plantilla",

    template: `{descripcion}

🌐 Ver en Google:
https://www.google.com/search?q={nombre}

¿Quieres comprar *{nombre}*? Escríbenos al WhatsApp 📲
📞 {telefono}`,

    fields: ["nombre", "descripcion", "telefono"],
  },

  {
    id: 1,
    name: "Simple",

    template: `
✨ *{nombre}*

📌 Descripción:
{descripcion}

💰 Precio: ${"{precio}"}
📦 Disponible ahora

🌐 Ver en Google:
https://www.google.com/search?q={nombre}

¿Quieres comprar *{nombre}*? Escríbenos por WhatsApp 📲
📞 {telefono}`,

    fields: ["nombre", "descripcion", "precio", "telefono"],
  },

  {
    id: 2,
    name: "Gracioso",

    template: `😎 *{nombre}*

👀 Mira esto:
{descripcion}

💰 Solo cuesta: ${"{precio}"}
⚡ Advertencia: puede que te encante demasiado

🌐 Ver en Google:
https://www.google.com/search?q={nombre}

¿Quieres comprar *{nombre}*? Escríbenos por WhatsApp 📲
📞 {telefono}`,

    fields: ["nombre", "descripcion", "precio", "telefono"],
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

🌐 Ver en Google:
https://www.google.com/search?q={nombre}

¿Quieres comprar *{nombre}*? Escríbenos por WhatsApp 📲
📞 {telefono}`,

    fields: ["nombre", "descripcion", "precio", "telefono"],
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

🌐 Ver en Google:
https://www.google.com/search?q={nombre}

¿Quieres comprar *{nombre}*? Escríbenos por WhatsApp 📲
📞 {telefono}`,

    fields: ["nombre", "descripcion", "precio", "telefono"],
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

🌐 Ver en Google:
https://www.google.com/search?q={nombre}

¿Quieres comprar *{nombre}*? Escríbenos por WhatsApp 📲
📞 {telefono}`,

    fields: ["nombre", "descripcion", "precio", "telefono"],
  }
];