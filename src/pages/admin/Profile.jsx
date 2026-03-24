import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import {
  updateProfileRequest,
  getUserByIdRequest,
  deleteProfileImageRequest,
} from "../../services/userService";
import toast from "react-hot-toast";
import { ImagePlus, X } from "lucide-react";
import { validateImageFile } from "../../utils/fileValidation";

function Profile() {
  const [initialLoading, setInitialLoading] = useState(true);
  const toastIdRef = useRef(null);
  const [newImage, setNewImage] = useState([]);
  const oldImg = useRef(false);
  const [url, setUrl] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm();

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

  const handleImage = (e) => {
    console.log(e.target.files[0]);
    const { valid, error } = validateImageFile(e.target.files[0]);

    if (error === "type") {
      showError(`${e.target.files[0].name} no es una imagen válida`);
    }

    if (error === "size") {
      showError(`${e.target.files[0].name} supera los 20MB`);
    }

    if (valid) {
      setNewImage({
        file: e.target.files[0],
        url: URL.createObjectURL(e.target.files[0]),
      });
      setUrl(URL.createObjectURL(e.target.files[0]));
      e.target.value = null;
    }
  };

  const onSubmit = async (data) => {
    showLoading("Actualizando perfil...");

    try {
      const formData = new FormData();
      formData.append("name", data.name);
      formData.append("storeName", data.storeName);
      formData.append("phone", data.phone);
      formData.append("images", newImage.file || "");

      if (newImage.file) {
        oldImg.current = true;
      }

      console.log([...formData]);

      await updateProfileRequest(formData);

      showSuccess("Perfil actualizado");
    } catch {
      showError("Error actualizando");
    }
  };

  const fetchUser = async () => {
    setInitialLoading(true);
    const id = localStorage.getItem("userId");

    try {
      const user = await getUserByIdRequest(id);
      setValue("name", user.name || "");
      setValue("storeName", user.storeName || "");
      setValue("phone", user.phone || "");
      setUrl(user.url || "");

      if (user.url) {
        oldImg.current = true;
      }

      setInitialLoading(false);
    } catch {
      setInitialLoading(false);
      oldImg.current = false;
      showError("Error cargando perfil");
    }
  };

  const removeNewImage = (e) => {
    console.log("NEW");
    e.stopPropagation();
    oldImg.current = false;
    setNewImage({
      file: null,
      url: null,
    });
    setUrl("");
  };

  const removeOldImage = async (e) => {
    console.log("OLD");
    const id = localStorage.getItem("userId");
    e.stopPropagation();
    if (!confirm("¿Seguro de eliminar imagen?")) return;
    showLoading("Eliminando imagen...");

    try {
      await deleteProfileImageRequest(id);
      showSuccess("Imagen eliminada");
      setNewImage({
        file: null,
        url: null,
      });
      setUrl("");
      oldImg.current = false;
    } catch {
      showError("Error al eliminar imagen");
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  if (initialLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Cargando Perfil...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="px-6 pt-3 pb-6 space-y-2"
      >
        {/* Header */}
        <div className="flex justify-between items-center">
          <h2 className="font-semibold">Editar Perfil</h2>

          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50"
          >
            {isSubmitting ? "Guardando..." : "Guardar"}
          </button>
        </div>

        <div>
        {!oldImg.current && (
        <input
            id="imageUpload"
            type="file"
            accept="image/*"
            onChange={handleImage}
            className="hidden"
          />
          )}
          
          <div className="flex flex-col items-center justify-center">
            <div className="w-40 relative flex flex-col items-center justify-center">
              <label
                htmlFor="imageUpload"
                className="w-16 h-16 flex items-center justify-center relative rounded-full border-2 border-dashed cursor-pointer hover:bg-gray-100 transition"
              >
                {url ? (
                  <img
                    src={url}
                    className="w-15 h-15 rounded-full object-cover absolute"
                  />
                ) : (
                  <ImagePlus size={24} />
                )}
              </label>

              {url && (
                <button
                  type="button"
                  onClick={(e) =>
                    oldImg.current ? removeOldImage(e) : removeNewImage(e)
                  }
                  className="absolute cursor-pointer -top-2 right-12 w-6 h-6 flex items-center justify-center rounded-full bg-black/60 text-white"
                >
                  <X size={14} />
                </button>
              )}

              <span className="text-sm text-gray-600 text-center mt-2">
                Agregar imagen
              </span>
            </div>
          </div>
        </div>

        {/* Nombre */}
        <div>
          <label className="block font-medium mb-1 text-gray-500">Nombre</label>

          <input
            placeholder="Nombre"
            {...register("name", {
              required: "El nombre es obligatorio",
              minLength: {
                value: 2,
                message: "El nombre debe tener al menos 2 caracteres",
              },
            })}
            className="w-full border rounded-lg p-2 border-gray-500 text-gray-500"
          />

          {errors.name && (
            <p className="text-red-500 text-sm">{errors.name.message}</p>
          )}
        </div>

        {/* Nombre tienda */}
        <div>
          <label className="block font-medium mb-1 text-gray-500">
            Nombre de tienda
          </label>

          <input
            placeholder="Nombre de tienda"
            {...register("storeName", {
              required: "El nombre de la tienda es obligatorio",
            })}
            className="w-full border rounded-lg p-2 border-gray-500 text-gray-500"
          />

          {errors.storeName && (
            <p className="text-red-500 text-sm">{errors.storeName.message}</p>
          )}
        </div>

        {/* Teléfono */}
        <div>
          <label className="block font-medium mb-1 text-gray-500">
            Teléfono
          </label>

          <input
            placeholder="Teléfono"
            {...register("phone", {
              required: "El teléfono es obligatorio",
              pattern: {
                value: /^[0-9+\s()-]{8,20}$/,
                message: "Ingrese un teléfono válido",
              },
            })}
            className="w-full border rounded-lg p-2 border-gray-500 text-gray-500"
          />

          {errors.phone && (
            <p className="text-red-500 text-sm">{errors.phone.message}</p>
          )}
        </div>
      </form>
    </div>
  );
}

export default Profile;
