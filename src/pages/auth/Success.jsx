import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { loginSuccess } from "../../redux/slices/authSlice";
import { useNavigate } from "react-router-dom";

function AuthSuccess() {

  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {

    const params = new URLSearchParams(window.location.search);

    const token = params.get("token");

    if (token) {

      dispatch(
        loginSuccess({
          user: {},
          token
        })
      );

      navigate("/admin");

    }

  }, []);

  return <p>Iniciando sesión...</p>;

}

export default AuthSuccess;