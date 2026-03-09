import { useParams } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { addToCart } from "../../redux/slices/cartSlice";

function ProductDetail() {

  const { id } = useParams();
  const dispatch = useDispatch();

  const product = useSelector((state) =>
    state.products.products.find(p => p.id === Number(id))
  );

  if (!product) return <p>Producto no encontrado</p>;

  return (
    <div>

      <h1>{product.name}</h1>

      <img src={product.image} alt={product.name} width="300"/>

      <p>{product.description}</p>

      <h2>${product.price}</h2>

      <button onClick={() => dispatch(addToCart(product))}>
        Agregar al carrito
      </button>

    </div>
  );
}

export default ProductDetail;