import { useSelector } from "react-redux";

function Checkout() {

  const { items, totalPrice } = useSelector((state) => state.cart);

  const phone = "56912345678";

  const generateMessage = () => {

    let message = "Hola, quiero comprar:%0A%0A";

    items.forEach(item => {
      message += `${item.quantity}x ${item.name} - $${item.price * item.quantity}%0A`;
    });

    message += `%0ATotal: $${totalPrice}`;

    return message;
  };

  const whatsappLink = `https://wa.me/${phone}?text=${generateMessage()}`;

  return (
    <div>

      <h1>Finalizar compra</h1>

      <a href={whatsappLink} target="_blank">
        <button>Enviar pedido por WhatsApp</button>
      </a>

    </div>
  );
}

export default Checkout;