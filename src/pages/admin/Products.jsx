import { useSelector } from "react-redux";

function Products(){

  const products = useSelector(state => state.products.products);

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