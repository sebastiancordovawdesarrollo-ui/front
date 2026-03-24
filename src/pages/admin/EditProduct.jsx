import { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import { Copy, Check, ImagePlus, X } from "lucide-react";
import toast from "react-hot-toast";
import { useForm } from "react-hook-form";

import {
  getProductByIdRequest,
  updateProductRequest,
  deleteProductImageRequest,
} from "../../services/productService";

import { connectSocket } from "../../socket/socket";

import { validateImages } from "../../utils/fileValidation";
import { templates } from "../../utils/productTemplates";
import { generateDescription } from "../../utils/generateDescription";

const socket = connectSocket();

function EditProduct() {
  const { id } = useParams();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm();

  const toastIdRef = useRef(null);
  const carouselRef = useRef(null);

  const name = watch("name");
  const price = watch("price");
  const description = watch("description");
  const templateId = watch("templateId");

  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);

  const [copied, setCopied] = useState(false);
  const [width, setWidth] = useState(false);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const [isMobile, setIsMobile] = useState(
    window.matchMedia("(max-width: 768px)").matches,
  );
  const selectedTemplate =
    templates.find((t) => t.id === Number(templateId)) || templates[0];

  const previewMessage = generateDescription(selectedTemplate.template, {
    nombre: name,
    precio: price,
    descripcion: description,
  });

  const showLoading = (message) => {
    if (!toastIdRef.current) {
      toastIdRef.current = toast.loading(message);
    } else {
      toast.loading(message, { id: toastIdRef.current });
    }
  };

  const showSuccess = (message) => {
    toast.success(message, { id: toastIdRef.current });
    toastIdRef.current = null;
  };

  const showError = (message) => {
    toast.error(message, { id: toastIdRef.current });
    toastIdRef.current = null;
  };

  function scrollToEnd() {
    setTimeout(() => {
      if (carouselRef.current) {
        carouselRef.current.scrollTo({
          left: carouselRef.current.scrollWidth,
          behavior: "auto",
        });
      }
    }, 50);
  }

  const fetchProduct = async () => {
    try {
      const product = await getProductByIdRequest(id);

      setValue("name", product.name);
      setValue("price", product.price);
      setValue("description", product.description || "");
      setValue("templateId", product.templateId);

      setExistingImages(product.images || []);
      setNewImages([]);

      setInitialLoading(false);
      scrollToEnd();
    } catch {
      toast.error("Error al cargar el producto");
    }
  };

  const updateWidth = () => {
    if (!isMobile) {
      return;
    }
    const parent = document.querySelector("#root");
    if (parent) {
      const w = parent.offsetWidth;
      setWidth(w);
    }
  };

  const totalImages = existingImages.length + newImages.length;

  const handleImages = (e) => {
    const files = Array.from(e.target.files);

    const { validFiles, errors } = validateImages(files);

    errors.forEach((err) => {
      if (err.error === "type") {
        showError(`${err.file.name} no es una imagen válida`);
      }

      if (err.error === "size") {
        showError(`${err.file.name} supera los 20MB`);
      }
    });

    setNewImages((prev) => {
      const availableSlots = 6 - (existingImages.length + prev.length);

      if (availableSlots <= 0) {
        showError("Solo puedes subir máximo 6 imágenes");
        return prev;
      }

      const filesToAdd = validFiles.slice(0, availableSlots);

      const mapped = filesToAdd.map((file) => ({
        file,
        url: URL.createObjectURL(file),
        isMain: false,
      }));

      if (
        existingImages.length === 0 &&
        prev.length === 0 &&
        mapped.length > 0
      ) {
        mapped[0].isMain = true;
      }

      clearErrors("images");

      return [...prev, ...mapped];
    });

    scrollToEnd();
    e.target.value = null;
  };

  const setMainImage = (index, isExisting) => {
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
    const total = existingImages.length + newImages.length;

    if (total <= 1) {
      showLoading("Debe quedar al menos una imagen");
      return;
    }
    const updated = newImages.filter((_, i) => i !== index);
    setNewImages(updated);
  };

  const removeExistingImage = async (index) => {
    const total = existingImages.length + newImages.length;
    if (total <= 1) {
      showError("Debe quedar al menos una imagen");
      return;
    }
    if (!confirm("¿Seguro de eliminar imagen?")) return;

    const image = existingImages[index];
    showLoading("Eliminando imagen...");

    try {
      await deleteProductImageRequest(id, image.id);

      const updated = existingImages.filter((_, i) => i !== index);

      if (image.isMain && updated.length > 0) {
        updated[0].isMain = true;
      }

      // si era principal y ya no quedan existentes → pasar principal a nuevas
      // si era principal y ya no quedan existentes → pasar principal a nuevas
      if (image.isMain && updated.length === 0 && newImages.length > 0) {
        const updatedNew = newImages.map((img, i) => ({
          ...img,
          isMain: i === 0,
        }));

        setNewImages(updatedNew);
      }
      setExistingImages(updated);

      showSuccess("Imagen eliminada")
    } catch {
      showError("Error al eliminar imagen");
    }
  };

  const copyToClipboard = (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text);
    } else {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.left = "-9999px";

      document.body.appendChild(textarea);

      textarea.focus();
      textarea.select();

      document.execCommand("copy");

      textarea.remove();
    }

    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  const onSubmit = async (data) => {
    if (existingImages.length + newImages.length === 0) {
      setError("images", {
        type: "manual",
        message: "Debes tener al menos una imagen",
      });
      return;
    }

    setLoading(true);
    showLoading("Actualizando producto...");

    try {
      const formData = new FormData();

      formData.append("name", data.name);
      formData.append("price", data.price);
      formData.append("description", data.description);
      formData.append("templateId", data.templateId);

      newImages.forEach((img) => {
        formData.append("images", img.file);
      });

      let mainImageIndex = -1;

      const mainExistingId = existingImages.find((img) => img.isMain)?.id;
      const mainNew = newImages.findIndex((img) => img.isMain);

      if (mainNew !== -1) {
        mainImageIndex = mainNew;
      }

      formData.append("mainImageIndex", mainImageIndex);
      formData.append("updatedExisting", mainExistingId);

      await updateProductRequest(id, formData, (progressEvent) => {
        const percent = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total,
        );

        if (newImages.length) {
          showLoading(`Optimizando imágenes... ${percent}%`);
        }
      });

      showSuccess("Producto actualizado correctamente");

      setNewImages([]);
      fetchProduct();
    } catch (error) {
      showError(error.response?.data.error || "Error al actualizar producto");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    updateWidth();
    window.addEventListener("resize", updateWidth);
    window.addEventListener("orientationchange", updateWidth);

    return () => {
      window.removeEventListener("resize", updateWidth);
      window.removeEventListener("orientationchange", updateWidth);
    };
  }, []);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 768px)");

    const listener = (e) => setIsMobile(e.matches);

    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, []);

  useEffect(() => {
    if (existingImages.length === 0 && newImages.length > 0) {
      if (!newImages.some((img) => img.isMain)) {
        const updated = newImages.map((img, i) => ({
          ...img,
          isMain: i === 0,
        }));

        setNewImages(updated);
      }
    }
  }, [existingImages, newImages]);

  useEffect(() => {
    socket.on("uploadProgress", (data) => {
      const message = `Subiendo imágenes ${data.current}/${data.total}`;
      showLoading(message);
    });

    return () => socket.off("uploadProgress");
  }, []);

  if (initialLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Cargando producto...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto contenedor">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="px-6 pt-3 pb-6 space-y-2"
      >
        <div className="flex justify-between items-center">
          <h2 className="font-semibold">Editar Producto</h2>

          <button
            type="submit"
            disabled={loading}
            className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50"
          >
            {loading ? "Guardando..." : "Guardar"}
          </button>
          
        </div>

        <input
          id="imageUpload"
          type="file"
          multiple
          accept="image/*"
          onChange={handleImages}
          disabled={totalImages >= 6}
          className="hidden"
        />

        {/* CAROUSEL IMAGES */}

        <div
          className={`corrousel-container ${
            totalImages === 0 ? "flex items-center justify-center" : ""
          }`}
          style={{ width: `${width - 48}px` }}
          ref={carouselRef}
        >
          <div className="carrousel">
            {existingImages.map((img, index) => (
              <div key={img.id} className="rounded-lg item bg-white shadow-sm">
                <div className="relative">
                  <img
                    src={img.url}
                    className="w-full h-32 object-cover rounded"
                  />

                  <button
                    type="button"
                    onClick={() => removeExistingImage(index)}
                    className="absolute top-2 right-2 w-6 h-6 flex items-center justify-center rounded-full bg-black/60 text-white"
                  >
                    <X size={14} />
                  </button>

                  <label className="absolute bottom-2 left-2 flex items-center gap-1 bg-black/50 text-white text-xs px-2 py-1 rounded cursor-pointer">
                    <input
                      type="radio"
                      name="mainImage"
                      checked={img.isMain}
                      onChange={() => setMainImage(index, true)}
                    />
                    Principal
                  </label>
                </div>
              </div>
            ))}

            {newImages.map((img, index) => (
              <div key={index} className="rounded-lg item bg-white shadow-sm">
                <div className="relative">
                  <img
                    src={img.url}
                    className="w-full h-32 object-cover rounded"
                  />

                  <button
                    type="button"
                    onClick={() => removeNewImage(index)}
                    className="absolute top-2 right-2 w-6 h-6 flex items-center justify-center rounded-full bg-black/60 text-white"
                  >
                    <X size={14} />
                  </button>

                  <label className="absolute bottom-2 left-2 flex items-center gap-1 bg-black/50 text-white text-xs px-2 py-1 rounded cursor-pointer">
                    <input
                      type="radio"
                      name="mainImage"
                      checked={img.isMain}
                      onChange={() => setMainImage(index, false)}
                    />
                    Principal
                  </label>
                </div>
              </div>
            ))}

            {totalImages < 6 && (
              <div className="flex flex-col items-center justify-center gap-2">
                <label
                  htmlFor="imageUpload"
                  className="mx-6 w-16 h-16 flex items-center justify-center rounded-full border-2 border-dashed cursor-pointer hover:bg-gray-100 transition"
                >
                  <ImagePlus size={24} />
                </label>

                <span className="text-sm text-gray-600 text-center">
                  Agregar imagen
                </span>
              </div>
            )}
          </div>
        </div>

        <div>
          <label className="block font-medium text-sm text-gray-500">
            Imágenes ({totalImages}/6)
          </label>
        </div>

        {errors.images && (
          <p className="text-red-500 text-sm">{errors.images.message}</p>
        )}

        <div>
          <label className="block font-medium mb-1 text-gray-500">Nombre</label>

          <input
            {...register("name", {
              required: "El nombre es obligatorio",
              minLength: { value: 3, message: "Mínimo 3 caracteres" },
            })}
            className="w-full border rounded-lg p-2 border-gray-500 text-gray-500"
            placeholder="Nombre del producto"
          />

          {errors.name && (
            <p className="text-red-500 text-sm">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label className="block font-medium mb-1 text-gray-500">Precio</label>

          <input
            type="number"
            {...register("price", {
              required: "El precio es obligatorio",
              min: { value: 1, message: "Debe ser mayor a 0" },
            })}
            className="w-full border rounded-lg p-2 border-gray-500 text-gray-500"
            placeholder="Precio"
          />

          {errors.price && (
            <p className="text-red-500 text-sm">{errors.price.message}</p>
          )}
        </div>

        <div>
          <label className="block font-medium mb-1 text-gray-500">
            Descripción
          </label>

          <textarea
            {...register("description")}
            className="w-full border rounded-lg p-2 border-gray-500 text-gray-500"
            rows="3"
          />
        </div>

        <div>
          <label className="block font-medium mb-1 text-gray-500">
            Plantilla de descripción
          </label>

          <select
            {...register("templateId")}
            className="w-full border rounded-lg p-2 border-gray-500 text-gray-500"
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
              className="absolute top-3 right-3 p-2 hover:bg-gray-200 rounded-md"
              type="button"
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
            </button>

            <pre className="whitespace-pre-wrap text-sm">{previewMessage}</pre>
          </div>
        )}
      </form>
    </div>
  );
}

export default EditProduct;
