import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";

function PublicRoute({ children }) {

  const isAuthenticated = useSelector(
    (state) => state.auth.isAuthenticated
  );

  if (isAuthenticated) {
    console.log("si")
    return <Navigate to="/admin" replace />;
  }
 console.log("no")
  return <Outlet />;
}

export default PublicRoute;