import { useState } from "react";
import { useDispatch } from "react-redux";
import { addProduct, setLoading, setError, setUploadProgress } from "../../redux/slices/productSlice";
import { createProductRequest } from "../../services/productService";
import { socket } from "../../socket/socket";
import { useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { validateImages } from "../../utils/fileValidation";

import { Copy, Check } from "lucide-react";  


import { templates } from "../../utils/productTemplates";
import { generateDescription } from "../../utils/generateDescription";

function CreateProduct() {

const [selectedTemplate,setSelectedTemplate] = useState(templates[0]);

  const dispatch = useDispatch();
  const toastIdRef = useRef(null);
  const [name,setName] = useState("");
  const [price,setPrice] = useState("");
  const [description,setDescription] = useState("");
  const [images,setImages] = useState([]);
  const [copied, setCopied] = useState(false);

  const previewMessage = generateDescription(selectedTemplate.template, {
  nombre: name,
  precio: price,
  descripcion: description
});

  const [loading,setLocalLoading] = useState(false);

  const handleImages = (e) => {

  const files = Array.from(e.target.files);

  const { validFiles, errors } = validateImages(files);

  // mostrar errores separados
  errors.forEach((err) => {

    if (err.error === "type") {
      toast.error(`${err.file.name} no es una imagen válida`);
    }

    if (err.error === "size") {
      toast.error(`${err.file.name} supera los 20MB`);
    }

  });

  setImages((prevImages) => {

    const availableSlots = 6 - prevImages.length;

    if (availableSlots <= 0) {
      toast.error("Solo puedes subir máximo 6 imágenes");
      return prevImages;
    }

    const filesToAdd = validFiles.slice(0, availableSlots);

    const newImages = filesToAdd.map((file) => ({
      file,
      url: URL.createObjectURL(file),
      isMain: false
    }));

    const merged = [...prevImages, ...newImages];

    if (!merged.some(img => img.isMain) && merged.length > 0) {
      merged[0].isMain = true;
    }

    return merged;

  });

  e.target.value = null;
};

useEffect(()=>{

  const data = {
    nombre: name,
    precio: price,
    descripcion: description
  };

  const result = generateDescription(selectedTemplate.template,data);

},[selectedTemplate]);

 useEffect(() => {
  
  socket.on("uploadProgress", (data) => {
    console.log("ejecutando useEffect de CreateProduct 2");
    const message = `Subiendo imágenes ${data.current}/${data.total}`;
    
    if (!toastIdRef.current) {
      // crear toast una sola vez
      toastIdRef.current = toast.loading(message);
      console.log("pasando por aqui");
    } else {
      // actualizar toast existente
      toast.loading(message, {
        id: toastIdRef.current
      });
    }

    // cuando termina
    if (data.current === data.total) {
      toast.success("Fotos subidas correctamente", {
        id: toastIdRef.current
      });
      toastIdRef.current = null;
    }

  });

      return () => {
       socket.off("uploadProgress");
    };

  }, []);

  const setMainImage = (index)=>{

    const newImages = images.map((img,i)=>({
      ...img,
      isMain: i === index
    }));

    setImages(newImages);
  };

  const removeImage = (index)=>{

    const newImages = images.filter((_,i)=>i !== index);

    if(newImages.length > 0 && !newImages.some(img=>img.isMain)){
      newImages[0].isMain = true;
    }

    setImages(newImages);
  };

  const handleSubmit = async (e)=>{

    e.preventDefault();
    setLocalLoading(true);
    const toastId = toast.loading("Creando producto...");
    try{

      dispatch(setLoading(true));
      dispatch(setUploadProgress(0));
      const formData = new FormData();
      formData.append("name",name);
      formData.append("price",price);
      formData.append("description",description);
      formData.append("templateId",selectedTemplate.id);

      console.log("data",formData);
      images.forEach((img)=>{
        formData.append("images",img.file);
      });

      const mainIndex = images.findIndex(img=>img.isMain);

      formData.append("mainImageIndex",mainIndex);

      const res = await createProductRequest(formData, (progressEvent) => {
        const percent = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
  
        dispatch(setUploadProgress(percent));
        toast.loading(`Optimizando imágenes... ${percent}%`, { id: toastId });
      });

      dispatch(addProduct(res.data));

      toast.success("Producto creado correctamente",{
        id: toastId
      });

      setName("");
      setPrice("");
      setDescription("");
      setImages([]);
      setSelectedTemplate(templates[0]);

    }catch(error){
   
      dispatch(setError(error.message));
      toast.error(
      error.response?.data.error || "Error al crear el producto",
      { id: toastId }
    );

    }finally{

      dispatch(setLoading(false));
      setLocalLoading(false); 
      dispatch(setUploadProgress(0));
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
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }

    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 2000); // vuelve al icono original en 2 segundos
  };




  return(

    <div className="max-w-4xl mx-auto p-6">

      <h1 className="text-2xl font-bold mb-6">
        Crear producto
      </h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white shadow rounded-xl p-6 space-y-6"
      >

        {/* nombre */}
        <div>

          <label className="block font-medium mb-1">
            Nombre
          </label>

          <input
            className="w-full border rounded-lg p-2"
            placeholder="Nombre del producto"
            value={name}
            onChange={(e)=>setName(e.target.value)}
            required
          />

        </div>

        {/* precio */}
        <div>

          <label className="block font-medium mb-1">
            Precio
          </label>

          <input
            type="number"
            className="w-full border rounded-lg p-2"
            placeholder="Precio"
            value={price}
            onChange={(e)=>setPrice(e.target.value)}
            required
          />

        </div>



        {/* descripcion */}
        <div>

          <label className="block font-medium mb-1">
            Descripción
          </label>

          <textarea
            className="w-full border rounded-lg p-2"
            rows="3"
            placeholder="Descripción"
            value={description}
            onChange={(e)=>setDescription(e.target.value)}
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
onChange={(e)=>{

  const template = templates.find(
    t => t.id === Number(e.target.value)
  );

  setSelectedTemplate(template);

}}
>

{templates.map((t)=>(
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

    <pre className="whitespace-pre-wrap text-sm">
      {previewMessage}
    </pre>

  </div>
)}

        {/* subir imagenes */}
        <div>

          <label className="block font-medium mb-2">
            Imágenes ({images.length}/6)
          </label>

          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleImages}
            disabled={images.length >= 6}
            className="w-full border rounded-lg p-2"
          />

          
        </div>

        {/* preview */}
        {images.length > 0 && (

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">

            {images.map((img,index)=>(

              <div
                key={index}
                className="border rounded-lg p-2"
              >

                <img
                  src={img.url}
                  alt=""
                  className="w-full h-32 object-cover rounded"
                />

                <div className="flex items-center justify-between mt-2">

                  <label className="flex items-center gap-1 text-sm">

                    <input
                      type="radio"
                      name="mainImage"
                      checked={img.isMain}
                      onChange={()=>setMainImage(index)}
                    />

                    Principal

                  </label>

                  <button
                    type="button"
                    onClick={()=>removeImage(index)}
                    className="text-red-500 text-sm"
                  >
                    eliminar
                  </button>

                </div>

              </div>

            ))}

          </div>

        )}

        {/* guardar */}
       <button
          type="submit"
          disabled={loading}
          className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50"
        >
          {loading ? "Guardando..." : "Guardar producto"}
       </button>

      </form>

    </div>

  );

}

export default CreateProduct;