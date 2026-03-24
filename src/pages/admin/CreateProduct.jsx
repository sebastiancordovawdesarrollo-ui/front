import { useState, useRef, useEffect } from "react";
import { Copy, Check, ImagePlus, X } from "lucide-react";
import toast from "react-hot-toast";
import { useForm } from "react-hook-form";

import { createProductRequest } from "../../services/productService";
import { connectSocket } from "../../socket/socket";

import { validateImages } from "../../utils/fileValidation";
import { templates } from "../../utils/productTemplates";
import { generateDescription } from "../../utils/generateDescription";

const socket = connectSocket();

function CreateProduct() {
  const {
    register,
    handleSubmit,
    watch,
    setError,
    clearErrors,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: {
      name: "",
      price: "",
      description: "",
      templateId: templates[0].id,
    },
  });

  const name = watch("name");
  const price = watch("price");
  const description = watch("description");
  const templateId = watch("templateId");

  const selectedTemplate = templates.find((t) => t.id === Number(templateId));

  const [images, setImages] = useState([]);
  const [copied, setCopied] = useState(false);
  const [width, setWidth] = useState(false);
  const [loading, setLocalLoading] = useState(false);

  const [isMobile, setIsMobile] = useState(
    window.matchMedia("(max-width: 768px)").matches,
  );

  const toastIdRef = useRef(null);
  const carouselRef = useRef(null);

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

  const onSubmit = async (data) => {
    if (images.length === 0) {
      setError("images", { message: "Debes subir al menos una imagen" });
      return;
    }

    setLocalLoading(true);
    showLoading("Creando producto...");

    try {
      const formData = new FormData();

      formData.append("name", data.name);
      formData.append("price", data.price);
      formData.append("description", data.description);
      formData.append("templateId", data.templateId);

      images.forEach((img) => {
        formData.append("images", img.file);
      });

      const mainIndex = images.findIndex((img) => img.isMain);
      formData.append("mainImageIndex", mainIndex);

      await createProductRequest(formData, (progressEvent) => {
        const percent = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total,
        );

        showLoading(`Optimizando imágenes... ${percent}%`);
      });

      showSuccess("Producto creado correctamente");

      reset();
      setImages([]);
    } catch (error) {
      showError(error.response?.data.error || "Error al crear el producto");
    } finally {
      setLocalLoading(false);
    }
  };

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

    setImages((prevImages) => {
      const availableSlots = 6 - prevImages.length;

      if (availableSlots <= 0) {
        showError("Solo puedes subir máximo 6 imágenes");
        return prevImages;
      }

      const filesToAdd = validFiles.slice(0, availableSlots);

      const newImages = filesToAdd.map((file) => ({
        file,
        url: URL.createObjectURL(file),
        isMain: false,
      }));

      const merged = [...prevImages, ...newImages];

      if (!merged.some((img) => img.isMain) && merged.length > 0) {
        merged[0].isMain = true;
      }

      clearErrors("images");

      return merged;
    });

    setTimeout(() => {
      if (carouselRef.current) {
        carouselRef.current.scrollTo({
          left: carouselRef.current.scrollWidth,
          behavior: "auto",
        });
      }
    }, 50);

    e.target.value = null;
  };

  const setMainImage = (index) => {
    const newImages = images.map((img, i) => ({
      ...img,
      isMain: i === index,
    }));

    setImages(newImages);
  };

  const removeImage = (index) => {
    const newImages = images.filter((_, i) => i !== index);

    if (newImages.length > 0 && !newImages.some((img) => img.isMain)) {
      newImages[0].isMain = true;
    }

    setImages(newImages);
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

  const updateWidth = () => {

    if(!isMobile) {return;}
    const parent = document.querySelector("#root");
    if (parent) {
      const w = parent.offsetWidth;
      setWidth(w);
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
    socket.on("uploadProgress", (data) => {
      const message = `Subiendo imágenes ${data.current}/${data.total}`;
      showLoading(message);
    });

    return () => {
      socket.off("uploadProgress");
    };
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 768px)");

    const listener = (e) => setIsMobile(e.matches);

    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, []);

  return (
    <div className="max-w-4xl mx-auto contenedor">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="px-6 pt-3 pb-6 space-y-2"
      >
        <div className="flex justify-between items-center">
          <h2 className="font-semibold">Crear Producto</h2>

          <button
            type="submit"
            disabled={loading}
            className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50"
          >
            {loading ? "Publicando..." : "Publicar"}
          </button>
        </div>

        <input
          id="imageUpload"
          type="file"
          multiple
          accept="image/*"
          onChange={handleImages}
          disabled={images.length >= 6}
          className="hidden"
        />

        <div
          className={`corrousel-container ${
            images.length === 0 ? "flex items-center justify-center" : ""
          }`}
          style={{ width: `${width - 48}px` }}
          ref={carouselRef}
        >
          <div className="carrousel">
            {images.map((img, index) => (
              <div
                key={index}
                className="rounded-lg item bg-white shadow-sm hover:shadow-md transition"
              >
                <div className="relative">
                  <img
                    src={img.url}
                    alt=""
                    className="w-full h-32 object-cover rounded"
                  />

                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-2 right-2 w-6 h-6 flex items-center justify-center rounded-full bg-black/60 text-white"
                  >
                    <X size={14} />
                  </button>

                  <label className="absolute bottom-2 left-2 flex items-center gap-1 bg-black/50 text-white text-xs px-2 py-1 rounded cursor-pointer">
                    <input
                      type="radio"
                      name="mainImage"
                      checked={img.isMain}
                      onChange={() => setMainImage(index)}
                    />
                    Principal
                  </label>
                </div>
              </div>
            ))}

            {images.length < 6 && (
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
            Imágenes ({images.length}/6)
          </label>
          {errors.images && (
            <p className="text-red-500 text-sm">{errors.images.message}</p>
          )}
        </div>

        <div>
          <label className="block font-medium mb-1 text-gray-500">Nombre</label>

          <input
            {...register("name", {
              required: "El nombre es obligatorio",
              minLength: { value: 3, message: "Mínimo 3 caracteres" },
            })}
            className="w-full border rounded-lg p-2 border-gray-500"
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
            className="w-full border rounded-lg p-2 border-gray-500"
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
            className="w-full border rounded-lg p-2 border-gray-500"
            rows="3"
            placeholder="Descripción"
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

export default CreateProduct;
