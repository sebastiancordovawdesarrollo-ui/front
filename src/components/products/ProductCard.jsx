import { useDispatch } from "react-redux";
import { addToCart } from "../../redux/slices/cartSlice";

function ProductCard({ product }) {

  const dispatch = useDispatch();

  return (
    <div style={{
      border:"1px solid #ddd",
      padding:"10px",
      borderRadius:"8px"
    }}>

      <img src={product.image} alt={product.name} width="200"/>

      <h3>{product.name}</h3>

      <p>${product.price}</p>

      <button onClick={() => dispatch(addToCart(product))}>
        Agregar al carrito
      </button>

    </div>
  );
}

export default ProductCard;