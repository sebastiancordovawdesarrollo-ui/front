import { socket } from "../../socket/socket";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getProductsRequest,
  removeProductRequest,
} from "../../services/productService";
import toast from "react-hot-toast";
import { MoreVertical, Pencil, Trash2, Eye, PackageX, X } from "lucide-react";

function Products() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [menuProduct, setMenuProduct] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);

        const data = await getProductsRequest();

        if (Array.isArray(data)) {
          setProducts(data);
          setError(null);
          setInitialLoading(false);
        } else {
          setError("Formato de respuesta incorrecto del servidor");
        }
      } catch (err) {
        setError("Error al cargar los productos");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    socket.on("productDeleted", (deletedProduct) => {
      setProducts((prev) => prev.filter((p) => p.id !== deletedProduct.id));
    });

    return () => socket.off("productDeleted");
  }, []);

  const handleDelete = async (productId, productName) => {
    if (!confirm(`¿Eliminar "${productName}"?`)) return;

    const toastId = toast.loading("Eliminando producto...");

    try {
      await removeProductRequest(productId);

      toast.success("Producto eliminado", { id: toastId });

      setMenuProduct(null);
    } catch {
      toast.error("Error al eliminar", { id: toastId });
    }
  };

  const markAsSoldOut = (id) => {
    toast("Producto marcado como agotado");
    setMenuProduct(null);
  };

  if (initialLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Cargando productos...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-3 px-6">
      {/* HEADER */}

      <div className="flex justify-between items-center">
        <h1 className="font-semibold">Productos</h1>

        <button
          onClick={() => navigate("/admin/products/new")}
          className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700"
        >
          + Nuevo Producto
        </button>
      </div>

      {/* ERROR */}

      {error && (
        <div className="text-center py-12">
          <p className="text-red-500 mb-4">{error}</p>

          <button
            onClick={() => window.location.reload()}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg"
          >
            Reintentar
          </button>
        </div>
      )}

      {/* EMPTY */}

      {!loading && !error && products.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">No hay productos</p>

          <button
            onClick={() => navigate("/admin/products/new")}
            className="bg-green-600 text-white px-4 py-2 rounded-lg"
          >
            Crear producto
          </button>
        </div>
      )}

      {/* PRODUCTS */}

      {!loading && !error && products.length > 0 && (
        <div className="space-y-4">
          {products.map((product) => (
            <div
              key={product.id}
              onClick={() => navigate(`/admin/products/${product.id}/edit`)}
              className="bg-white rounded-lg shadow p-4 flex items-center gap-4"
            >
              {/* IMAGE */}

              <div className="w-28 h-20 flex-shrink-0">
                {product.images?.length > 0 && (
                  <img
                    src={product.images[0].url}
                    alt={product.name}
                    className="w-full h-full object-cover rounded-lg"
                  />
                )}
              </div>

              {/* INFO */}

              <div className="flex-1">
                <h3 className="font-semibold">{product.name}</h3>

                <p className="text-gray-600">${product.price}</p>

                {product.description && (
                  <p className="text-sm text-gray-500 line-clamp-2">
                    {product.description}
                  </p>
                )}

                <p className="text-xs text-gray-400">
                  {product.images?.length || 0} imágenes
                </p>
              </div>

              {/* MENU BUTTON */}

              <button
                onClick={(e) => {
                  e.stopPropagation(); // evita que se active el click de la card
                  setMenuProduct(product);
                }}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <MoreVertical size={20} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* BOTTOM ACTION MENU */}

      {menuProduct && (
        <>
          {/* OVERLAY */}

          <div
            onClick={() => setMenuProduct(null)}
            className="fixed inset-0 bg-black/40 z-40"
          />

          {/* MENU */}

          <div className="fixed bottom-0 left-0 w-full bg-white rounded-t-2xl shadow-xl z-50 animate-[slideUp_.25s_ease]">
            <div className="p-4 flex justify-between items-center">
              <p className="font-semibold">{menuProduct.name}</p>

              <button onClick={() => setMenuProduct(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="p-2">
              <button
                onClick={() =>
                  navigate(`/admin/products/${menuProduct.id}/edit`)
                }
                className="flex items-center gap-3 w-full px-4 py-3 hover:bg-gray-100 rounded-lg"
              >
                <Pencil size={18} />
                Editar
              </button>

              <button
                onClick={() => navigate(`/products/${menuProduct.id}`)}
                className="flex items-center gap-3 w-full px-4 py-3 hover:bg-gray-100 rounded-lg"
              >
                <Eye size={18} />
                Ver publicación
              </button>

              <button
                onClick={() => markAsSoldOut(menuProduct.id)}
                className="flex items-center gap-3 w-full px-4 py-3 hover:bg-gray-100 rounded-lg"
              >
                <PackageX size={18} />
                Marcar como agotado
              </button>

              <button
                onClick={() => handleDelete(menuProduct.id, menuProduct.name)}
                className="flex items-center gap-3 w-full px-4 py-3 hover:bg-red-50 rounded-lg text-red-600"
              >
                <Trash2 size={18} />
                Eliminar
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Products;
