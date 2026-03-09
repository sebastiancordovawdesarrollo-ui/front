import { useSelector } from "react-redux";
import ProductCard from "./ProductCard";

function ProductList(){

  const products = useSelector(state => state.products.products);

  return (

    <div style={{
      display:"grid",
      gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",
      gap:"20px"
    }}>

      {products.map(product => (
        <ProductCard key={product.id} product={product}/>
      ))}

    </div>

  );
}

export default ProductList;