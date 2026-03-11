import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";

function PublicRoute({ children }) {

  const isAuthenticated = useSelector(
    (state) => state.auth.isAuthenticated
  );

  if (isAuthenticated) {

    return <Navigate to="/admin" replace />;
  }

  return <Outlet />;
}

export default PublicRoute;