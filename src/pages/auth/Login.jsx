import { useDispatch } from "react-redux";
import { loginSuccess } from "../../redux/slices/authSlice";

function Login() {

  const handleGoogleLogin = () => {

    window.location.href = `${import.meta.env.VITE_URL_BACKEND}/auth/google`;

  };

  return (

    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">

      <div className="bg-white shadow-lg rounded-xl w-full max-w-sm p-6 sm:p-8 text-center">

        <h1 className="text-xl font-semibold mb-2">
          Iniciar sesión
        </h1>

        <p className="text-gray-500 text-sm mb-6">
          Accede usando tu cuenta de Google
        </p>

        <button
          onClick={handleGoogleLogin}
          className="flex items-center justify-center gap-3 w-full border border-gray-300 hover:bg-gray-100 text-gray-700 font-medium py-3 rounded-lg transition"
        >

          <img
            src="https://upload.wikimedia.org/wikipedia/commons/4/4a/Logo_2013_Google.png"
            alt="Google"
            className="w-6"
          />

          Iniciar sesión con Google

        </button>

      </div>

    </div>

  );

}

export default Login;