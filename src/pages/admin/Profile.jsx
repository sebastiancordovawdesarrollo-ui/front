import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import {
  updateProfileRequest,
  getUserByIdRequest,
} from "../../services/userService";
import toast from "react-hot-toast";

function Profile() {
  const [initialLoading, setInitialLoading] = useState(true);
  const toastIdRef = useRef(null);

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

  const onSubmit = async (data) => {
    showLoading("Actualizando perfil...");

    try {
      const formData = new FormData();
      formData.append("name", data.name);
      formData.append("storeName", data.storeName);
      formData.append("phone", data.phone);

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

      setInitialLoading(false);
    } catch {
      setInitialLoading(false);
      showError("Error cargando perfil");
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
