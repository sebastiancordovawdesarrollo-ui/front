import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

function ProtectedRoute({ children }){

  const isAuthenticated = useSelector(
    state => state.auth.isAuthenticated
  );

  if(!isAuthenticated){

    return <Navigate to="/auth/login"/>

  }

  return children;

}

export default ProtectedRoute;