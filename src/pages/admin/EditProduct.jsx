import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  getProductByIdRequest,
  updateProductRequest,
  deleteProductImageRequest,
} from "../../services/productService";
import { socket } from "../../socket/socket";
import toast from "react-hot-toast";
import { validateImages } from "../../utils/fileValidation";

import { Copy, Check } from "lucide-react";

import { templates } from "../../utils/productTemplates";
import { generateDescription } from "../../utils/generateDescription";

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toastIdRef = useRef(null);

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [newImages, setNewImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState(templates[0]);
  const previewMessage = generateDescription(selectedTemplate.template, {
    nombre: name,
    precio: price,
    descripcion: description,
  });
  const [copied, setCopied] = useState(false);

  // Cargar producto
  const fetchProduct = async () => {
    try {
      const product = await getProductByIdRequest(id);
      setName(product.name);
      setPrice(product.price);
      setDescription(product.description || "");
      setExistingImages(product.images || []);
      setInitialLoading(false);
      setSelectedTemplate(templates[product.templateId] || templates[0]);

      setNewImages([]);
    } catch (error) {
      toast.error("Error al cargar el producto");
    }
  };

  useEffect(() => {
    fetchProduct();
  }, [id, navigate]);

  useEffect(() => {
    const data = {
      nombre: name,
      precio: price,
      descripcion: description,
    };

    const result = generateDescription(selectedTemplate.template, data);
  }, [selectedTemplate]);

  // Socket para progreso de subida
  useEffect(() => {
    socket.on("uploadProgress", (data) => {
      const message = `Subiendo imágenes ${data.current}/${data.total}`;

      if (!toastIdRef.current) {
        toastIdRef.current = toast.loading(message);
      } else {
        toast.loading(message, {
          id: toastIdRef.current,
        });
      }

      if (data.current === data.total) {
        toast.success("Fotos subidas correctamente", {
          id: toastIdRef.current,
        });
        toastIdRef.current = null;
      }
    });

    return () => {
      socket.off("uploadProgress");
    };
  }, []);

  const handleNewImages = (e) => {
    const files = Array.from(e.target.files);
    const { validFiles, errors } = validateImages(files);

    errors.forEach((err) => {
      if (err.error === "type") {
        toast.error(`${err.file.name} no es una imagen válida`);
      }
      if (err.error === "size") {
        toast.error(`${err.file.name} supera los 20MB`);
      }
    });

    setNewImages((prevImages) => {
      const currentTotal = existingImages.length + prevImages.length;
      const availableSlots = 6 - currentTotal;

      if (availableSlots <= 0) {
        toast.error(
          "Ya tienes el máximo de 6 imágenes. Elimina algunas antes de agregar nuevas.",
        );
        return prevImages;
      }

      const filesToAdd = validFiles.slice(0, availableSlots);
      const newImagesData = filesToAdd.map((file) => ({
        file,
        url: URL.createObjectURL(file),
        isMain: false,
      }));

      return [...prevImages, ...newImagesData];
    });

    e.target.value = null;
  };

  const setMainImage = (index, isExisting = false) => {
    const updatedExisting = existingImages.map((img, i) => ({
      ...img,
      isMain: isExisting && i === index,
    }));

    const updatedNew = newImages.map((img, i) => ({
      ...img,
      isMain: !isExisting && i === index,
    }));

    setExistingImages(updatedExisting);
    setNewImages(updatedNew);
  };

  const removeNewImage = (index) => {
    const updatedImages = newImages.filter((_, i) => i !== index);
    setNewImages(updatedImages);
  };

  const removeExistingImage = async (index) => {
    if (confirm("¿Seguro de eliminar imagen?")) {
      const image = existingImages[index];
      const toastId = toast.loading("Eliminando imagen...");

      try {
        await deleteProductImageRequest(id, image.id);
        const updatedImages = existingImages.filter((_, i) => i !== index);

        // Si la imagen eliminada era principal, marcar la primera como principal
        if (image.isMain && updatedImages.length > 0) {
          updatedImages[0].isMain = true;
        }

        setExistingImages(updatedImages);
        toast.success("Imagen eliminada", { id: toastId });
      } catch (error) {
        toast.error("Error al eliminar la imagen", { id: toastId });
        console.error("Error:", error);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const toastId = toast.loading("Actualizando producto...");

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("price", price);
      formData.append("description", description);

      // Agregar nuevas imágenes si existen
      newImages.forEach((img) => {
        formData.append("images", img.file);
      });
      formData.append("templateId", selectedTemplate.id);

      // Determinar índice de imagen principal
      let mainImageIndex = -1;
      const mainExistingId = existingImages.find((img) => img.isMain)?.id;
      const mainNew = newImages.findIndex((img) => img.isMain);

      if (mainNew !== -1) {
        mainImageIndex = mainNew;
      }

      formData.append("mainImageIndex", mainImageIndex);
      formData.append("updatedExisting", mainExistingId);
      console.log("pasa 1");
      const res = await updateProductRequest(id, formData, (progressEvent) => {
        const percent = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total,
        );
        toast.loading(`Optimizando imágenes... ${percent}%`, { id: toastId });
      });

      console.log("pasa 2", res);

    

      toast.success("Producto actualizado correctamente", {
        id: toastId,
      });
      fetchProduct();
      //navigate("/admin/products");
    } catch (error) {
      console.log("pasa 3");
      toast.error(
        error.response?.data.error || "Error al actualizar el producto",
        { id: toastId },
      );
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Cargando producto...</div>
      </div>
    );
  }

  const copyToClipboard = (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text);
    } else {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }

    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 2000); // vuelve al icono original en 2 segundos
  };

  const totalImages = existingImages.length + newImages.length;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Editar producto</h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white shadow rounded-xl p-6 space-y-6"
      >
        {/* nombre */}
        <div>
          <label className="block font-medium mb-1">Nombre</label>
          <input
            className="w-full border rounded-lg p-2"
            placeholder="Nombre del producto"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        {/* precio */}
        <div>
          <label className="block font-medium mb-1">Precio</label>
          <input
            type="number"
            className="w-full border rounded-lg p-2"
            placeholder="Precio"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
        </div>

        {/* descripcion */}
        <div>
          <label className="block font-medium mb-1">Descripción</label>
          <textarea
            className="w-full border rounded-lg p-2"
            rows="3"
            placeholder="Descripción"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {/* plantilla */}
        <div>
          <label className="block font-medium mb-1">
            Plantilla de descripción
          </label>

          <select
            className="w-full border rounded-lg p-2"
            value={selectedTemplate.id}
            onChange={(e) => {
              const template = templates.find(
                (t) => t.id === Number(e.target.value),
              );

              setSelectedTemplate(template);
            }}
          >
            {templates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        {selectedTemplate?.id > 0 && (
          <div className="bg-gray-100 p-4 rounded-lg mt-3 border relative">
            <p className="text-sm font-semibold mb-2">
              Vista previa del mensaje
            </p>

            <button
              onClick={() => copyToClipboard(previewMessage)}
              className="absolute top-3 right-3 p-2 hover:bg-gray-200 rounded-md transition"
              title="Copiar mensaje"
              type="button"
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
            </button>

            <pre className="whitespace-pre-wrap text-sm">{previewMessage}</pre>
          </div>
        )}

        {/* imágenes existentes */}
        {existingImages.length > 0 && (
          <div>
            <label className="block font-medium mb-2">
              Imágenes actuales ({existingImages.length})
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {existingImages.map((img, index) => (
                <div key={img.id} className="border rounded-lg p-2 relative">
                  <img
                    src={img.url}
                    alt=""
                    className="w-full h-32 object-cover rounded"
                  />
                  {img.isMain && (
                    <div className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded">
                      Principal
                    </div>
                  )}
                  <div className="flex items-center justify-between mt-2 gap-2 flex-col">
                    <label className="flex items-center gap-1 text-sm">
                      <input
                        type="radio"
                        name="mainImage"
                        checked={img.isMain}
                        onChange={() => setMainImage(index, true)}
                      />
                      Principal
                    </label>
                    <button
                      type="button"
                      onClick={() => removeExistingImage(index)}
                      className="text-red-500 text-sm w-full py-1 border border-red-500 rounded hover:bg-red-50"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* subir nuevas imágenes */}
        <div>
          <label className="block font-medium mb-2">
            Agregar imágenes ({totalImages}/6)
            {totalImages === 6 && (
              <span className="text-sm text-gray-500 ml-2">
                (Alcanzaste el máximo)
              </span>
            )}
          </label>

          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleNewImages}
            disabled={totalImages >= 6}
            className="w-full border rounded-lg p-2"
          />
        </div>

        {/* preview de nuevas imágenes */}
        {newImages.length > 0 && (
          <div>
            <label className="block font-medium mb-2">
              Nuevas imágenes ({newImages.length})
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {newImages.map((img, index) => (
                <div key={index} className="border rounded-lg p-2">
                  <img
                    src={img.url}
                    alt=""
                    className="w-full h-32 object-cover rounded"
                  />

                  <div className="flex items-center justify-between mt-2 gap-2 flex-col">
                    <label className="flex items-center gap-1 text-sm">
                      <input
                        type="radio"
                        name="mainImageNew"
                        checked={img.isMain}
                        onChange={() => setMainImage(index, false)}
                      />
                      Principal
                    </label>

                    <button
                      type="button"
                      onClick={() => removeNewImage(index)}
                      className="text-red-500 text-sm w-full py-1 border border-red-500 rounded hover:bg-red-50"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* guardar */}
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50"
          >
            {loading ? "Guardando..." : "Guardar cambios"}
          </button>
          <button
            type="button"
            onClick={() => navigate("/admin/products")}
            className="flex-1 bg-gray-300 text-gray-800 py-3 rounded-lg font-semibold hover:bg-gray-400"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditProduct;
