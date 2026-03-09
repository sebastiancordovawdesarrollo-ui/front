import { useSelector, useDispatch } from "react-redux";
import { addToCart } from "../../redux/slices/cartSlice";

function Home() {

  const dispatch = useDispatch();

  const products = useSelector((state) => state.products.products);

  const handleAddToCart = (product) => {
    dispatch(addToCart(product));
  };

  return (
    <div>

      <h1>Productos</h1>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
          gap: "20px"
        }}
      >

        {products.map((product) => (

          <div
            key={product.id}
            style={{
              border: "1px solid #ddd",
              padding: "10px",
              borderRadius: "8px"
            }}
          >

            <img
              src={product.image}
              alt={product.name}
              style={{ width: "100%" }}
            />

            <h3>{product.name}</h3>

            <p>${product.price}</p>

            <button onClick={() => handleAddToCart(product)}>
              Agregar al carrito
            </button>

          </div>

        ))}

      </div>

    </div>
  );
}

export default Home;