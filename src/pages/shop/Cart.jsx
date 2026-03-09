import { useSelector, useDispatch } from "react-redux";
import {
  increaseQuantity,
  decreaseQuantity,
  removeFromCart
} from "../../redux/slices/cartSlice";
import { Link } from "react-router-dom";

function Cart() {

  const dispatch = useDispatch();

  const { items, totalPrice } = useSelector((state) => state.cart);

  if (items.length === 0) {
    return <h2>El carrito está vacío</h2>;
  }

  return (
    <div>

      <h1>Carrito</h1>

      {items.map(item => (

        <div key={item.id} style={{borderBottom:"1px solid #ddd", padding:"10px"}}>

          <h3>{item.name}</h3>

          <p>${item.price}</p>

          <p>Cantidad: {item.quantity}</p>

          <button onClick={() => dispatch(increaseQuantity(item.id))}>
            +
          </button>

          <button onClick={() => dispatch(decreaseQuantity(item.id))}>
            -
          </button>

          <button onClick={() => dispatch(removeFromCart(item.id))}>
            eliminar
          </button>

        </div>

      ))}

      <h2>Total: ${totalPrice}</h2>

      <Link to="/checkout">
        <button>Finalizar compra</button>
      </Link>

    </div>
  );
}

export default Cart;