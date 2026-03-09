export function generateWhatsappMessage(items,total){

  let message = "Hola quiero comprar:%0A%0A";

  items.forEach(item => {

    message += `${item.quantity}x ${item.name} - $${item.price * item.quantity}%0A`;

  });

  message += `%0ATotal: $${total}`;

  return message;

}