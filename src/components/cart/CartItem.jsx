import { useDispatch } from "react-redux";
import {
  increaseQuantity,
  decreaseQuantity
} from "../../redux/slices/cartSlice";

function CartItem({ item }){

  const dispatch = useDispatch();

  return (

    <div>

      <h3>{item.name}</h3>

      <p>Cantidad: {item.quantity}</p>

      <button onClick={()=>dispatch(increaseQuantity(item.id))}>
        +
      </button>

      <button onClick={()=>dispatch(decreaseQuantity(item.id))}>
        -
      </button>

    </div>

  );

}

export default CartItem;