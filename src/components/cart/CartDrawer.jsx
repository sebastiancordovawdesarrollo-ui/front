import { useSelector } from "react-redux";

function CartDrawer(){

  const { items } = useSelector(state => state.cart);

  return (

    <div>

      <h2>Carrito</h2>

      {items.map(item => (
        <p key={item.id}>
          {item.name} x {item.quantity}
        </p>
      ))}

    </div>

  );

}

export default CartDrawer;