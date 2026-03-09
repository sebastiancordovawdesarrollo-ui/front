import { useState } from "react";

function ProductForm({ onSubmit }){

  const [name,setName] = useState("");
  const [price,setPrice] = useState("");

  const handleSubmit = (e)=>{

    e.preventDefault();

    onSubmit({
      name,
      price:Number(price)
    });

    setName("");
    setPrice("");
  };

  return (

    <form onSubmit={handleSubmit}>

      <input
        placeholder="Nombre producto"
        value={name}
        onChange={(e)=>setName(e.target.value)}
      />

      <input
        placeholder="Precio"
        value={price}
        onChange={(e)=>setPrice(e.target.value)}
      />

      <button type="submit">Guardar</button>

    </form>

  );

}

export default ProductForm;