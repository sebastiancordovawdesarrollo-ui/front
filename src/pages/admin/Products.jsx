import { useSelector, useDispatch } from "react-redux";
import { addProduct, updateProduct, deleteProduct } from "../../redux/slices/productSlice";
import { socket } from "../../socket/socket";
import { useEffect } from "react";

function Products(){

  const dispatch = useDispatch();
  const products = useSelector(state => state.products.products);

  useEffect(() => {
    socket.on("productCreated", (newProduct) => {
      dispatch(addProduct(newProduct));
    });

    socket.on("productUpdated", (updatedProduct) => {
      dispatch(updateProduct(updatedProduct));
    });

    socket.on("productDeleted", (deletedProduct) => {
      dispatch(deleteProduct(deletedProduct.id));
    });

    return () => {
      socket.off("productCreated");
      socket.off("productUpdated");
      socket.off("productDeleted");
    };
  }, [dispatch]);

  return (

    <div>

      <h1>Productos</h1>

      {products.map(product => (

        <div key={product.id}>

          <h3>{product.name}</h3>
          <p>${product.price}</p>

        </div>

      ))}

    </div>

  );
}

export default Products;