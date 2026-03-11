import { useDispatch } from "react-redux";
import { addProduct, updateProduct, deleteProduct } from "../../redux/slices/productSlice";
import { socket } from "../../socket/socket";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProductsRequest, removeProductRequest } from "../../services/productService";
import toast from "react-hot-toast";

function Products(){

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Obtener productos del backend
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const data = await getProductsRequest();
        // Validar que data es un array
        if (Array.isArray(data)) {
          setProducts(data);
          setError(null);
        } else {
          console.error("Respuesta inválida del servidor:", data);
          setError("Formato de respuesta incorrecto del servidor");
        }
      } catch (err) {
        setError("Error al cargar los productos");
        console.error("Error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    socket.on("productCreated", (newProduct) => {
      setProducts(prev => [newProduct, ...prev]);
      dispatch(addProduct(newProduct));
    });

    socket.on("productUpdated", (updatedProduct) => {
      setProducts(prev => 
        prev.map(p => p.id === updatedProduct.id ? updatedProduct : p)
      );
      dispatch(updateProduct(updatedProduct));
    });

    socket.on("productDeleted", (deletedProduct) => {
      setProducts(prev => prev.filter(p => p.id !== deletedProduct.id));
      dispatch(deleteProduct(deletedProduct.id));
    });

    return () => {
      socket.off("productCreated");
      socket.off("productUpdated");
      socket.off("productDeleted");
    };
  }, [dispatch]);

  const handleDelete = async (productId, productName) => {

  if (!confirm(`¿Estás seguro de que deseas eliminar "${productName}"?`)) return;

  const toastId = toast.loading("Eliminando producto...");

  try {

    await removeProductRequest(productId);

    toast.success("Producto eliminado correctamente", {
      id: toastId
    });

  } catch (error) {

    toast.error("Error al eliminar el producto", {
      id: toastId
    });

  }
};

  return (

    <div className="max-w-6xl mx-auto p-6">

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Productos</h1>
        <button
          onClick={() => navigate("/admin/products/new")}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
        >
          + Nuevo Producto
        </button>
      </div>

      {loading && (
        <div className="text-center py-12">
          <p className="text-gray-500">Cargando productos...</p>
        </div>
      )}

      {error && (
        <div className="text-center py-12">
          <p className="text-red-500 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Reintentar
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">No hay productos aún</p>
          <button
            onClick={() => navigate("/admin/products/new")}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
          >
            Crear un producto
          </button>
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map(product => (
            <div key={product.id} className="bg-white rounded-lg shadow p-4">
              
              {product.images && product.images.length > 0 && (
                <img
                  src={product.images[0]?.url}
                  alt={product.name}
                  className="w-full h-48 object-cover rounded-lg mb-4"
                />
              )}

              <h3 className="text-lg font-semibold">{product.name}</h3>
              
              <p className="text-gray-600 mb-2">${product.price}</p>
              
              {product.description && (
                <p className="text-sm text-gray-500 mb-3 line-clamp-2">
                  {product.description}
                </p>
              )}

              <p className="text-xs text-gray-400 mb-4">
                {product.images?.length || 0} imágenes
              </p>

              <div className="flex gap-2">
                <button
                  onClick={() => navigate(`/admin/products/${product.id}/edit`)}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 text-sm font-medium"
                >
                  Editar
                </button>
                <button
                  onClick={() => handleDelete(product.id, product.name)}
                  className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 text-sm font-medium"
                >
                  Eliminar
                </button>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>

  );
}

export default Products;