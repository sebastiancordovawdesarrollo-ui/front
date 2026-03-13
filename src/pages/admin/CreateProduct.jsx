import { useState, useRef, useEffect } from "react";
import { Copy, Check, ImagePlus, X } from "lucide-react";
import toast from "react-hot-toast";

import { createProductRequest } from "../../services/productService";
import { socket } from "../../socket/socket";

//UTILS
import { validateImages } from "../../utils/fileValidation";
import { templates } from "../../utils/productTemplates";
import { generateDescription } from "../../utils/generateDescription";

function CreateProduct() {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [images, setImages] = useState([]);

  const [selectedTemplate, setSelectedTemplate] = useState(templates[0]);
  const toastIdRef = useRef(null);
  const carouselRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const [width, setWidth] = useState(false);
  const [loading, setLocalLoading] = useState(false);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalLoading(true);
    showLoading("Creando producto...");
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("price", price);
      formData.append("description", description);
      formData.append("templateId", selectedTemplate.id);

      images.forEach((img) => {
        formData.append("images", img.file);
      });

      const mainIndex = images.findIndex((img) => img.isMain);

      formData.append("mainImageIndex", mainIndex);

      const res = await createProductRequest(formData, (progressEvent) => {
        const percent = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total,
        );

        showLoading(`Optimizando imágenes... ${percent}%`);
      });

      showSuccess("Producto creado correctamente");

      setName("");
      setPrice("");
      setDescription("");
      setImages([]);
      setSelectedTemplate(templates[0]);
    } catch (error) {
      showError(error.response?.data.error || "Error al crear el producto");
    } finally {
      setLocalLoading(false);
    }
  };

  const handleImages = (e) => {
    const files = Array.from(e.target.files);

    const { validFiles, errors } = validateImages(files);

    // mostrar errores separados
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

      return merged;
    });

    // scroll al final del carrusel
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
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }

    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 2000); // vuelve al icono original en 2 segundos
  };

  const updateWidth = () => {
    const parent = document.querySelector("#root");
    if (parent) {
      const w = parent.offsetWidth;
      setWidth(w);
    }
  };

  useEffect(() => {
    const handleResize = () => {
      updateWidth();
    };
    updateWidth();
    window.addEventListener("resize", handleResize);
    window.addEventListener("orientationchange", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleResize);
    };
  }, []);

  useEffect(() => {
    const data = {
      nombre: name,
      precio: price,
      descripcion: description,
    };

    const result = generateDescription(selectedTemplate.template, data);
  }, [selectedTemplate]);

  useEffect(() => {
    socket.on("uploadProgress", (data) => {
      const message = `Subiendo imágenes ${data.current}/${data.total}`;
      showLoading(message);
      // cuando termina
      if (data.current === data.total) {
        //showSuccess("Fotos subidas correctamente");
      }
    });

    return () => {
      socket.off("uploadProgress");
    };
  }, []);

  return (
    <div className="max-w-4xl mx-auto contenedor">
      <form
        onSubmit={handleSubmit}
        className=" px-6 pt-3 pb-6 space-y-2"
        id="createProductForm"
      >
        <div className=" left-0 w-full bg-white px-6 py-3 flex justify-between items-center">
          <h2 className="font-semibold">Crear Producto</h2>

          <button
            type="submit"
            form="createProductForm"
            disabled={loading}
            className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50"
          >
            {loading ? "Publicando..." : "Publicar"}
          </button>
        </div>
        {/* subir imagenes */}
        <div className>
          {/* input oculto */}
          <input
            id="imageUpload"
            type="file"
            multiple
            accept="image/*"
            onChange={handleImages}
            disabled={images.length >= 6}
            className="hidden"
          />
        </div>

        {/* preview */}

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

                  {/* botón eliminar */}
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-2 right-2 w-6 h-6 flex items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80 transition"
                  >
                    <X size={14} />
                  </button>

                  {/* radio principal */}
                  <label className="absolute bottom-2 left-2 flex items-center gap-1 bg-black/50 text-white text-xs px-2 py-1 rounded cursor-pointer">
                    <input
                      type="radio"
                      name="mainImage"
                      checked={img.isMain}
                      onChange={() => setMainImage(index)}
                      className="accent-gray-500"
                    />
                    Principal
                  </label>
                </div>
              </div>
            ))}

            {/* botón agregar */}
            <div className="flex flex-col items-center justify-center gap-2">
              <label
                htmlFor="imageUpload"
                className={`mx-6 w-16 h-16 flex items-center justify-center rounded-full border-2 border-dashed cursor-pointer hover:bg-gray-100 transition
      ${images.length >= 6 ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <ImagePlus size={24} />
              </label>

              <span className="text-sm text-gray-600 text-center">
                Agregar imagen
              </span>
            </div>
          </div>
        </div>

        <div>
          <label className="block font-medium text-sm text-gray-500">
            Imágenes ({images.length}/6)
          </label>
        </div>

        {/* nombre */}
        <div>
          <label className="block font-medium mb-1 text-gray-500">Nombre</label>

          <input
            className="w-full border rounded-lg p-2 border-gray-500"
            placeholder="Nombre del producto"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            type="text"
          />
        </div>

        {/* precio */}
        <div>
          <label className="block font-medium mb-1 text-gray-500">Precio</label>

          <input
            type="number"
            className="w-full border rounded-lg p-2 border-gray-500"
            placeholder="Precio"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
        </div>

        {/* descripcion */}
        <div>
          <label className="block font-medium mb-1 text-gray-500">Descripción</label>

          <textarea
            className="w-full border rounded-lg p-2 border-gray-500"
            rows="3"
            placeholder="Descripción"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {/* plantilla */}
        <div>
          <label className="block font-medium mb-1 text-gray-500">
            Plantilla de descripción
          </label>

          <select
            className="w-full border rounded-lg p-2 border-gray-500 text-gray-500"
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
         <div className=" left-0 w-full bg-white px-6 py-3 flex justify-between items-center">
          <h2 className="font-semibold">Crear Producto</h2>

          <button
            type="submit"
            form="createProductForm"
            disabled={loading}
            className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50"
          >
            {loading ? "Publicando..." : "Publicar"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateProduct;
