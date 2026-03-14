import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "../pages/auth/Login";
import Success from "../pages/auth/Success";

import Home from "../pages/shop/Home";
import Cart from "../pages/shop/Cart";

import Dashboard from "../pages/admin/Dashboard";
import Products from "../pages/admin/Products";
import CreateProduct from "../pages/admin/CreateProduct";
import EditProduct from "../pages/admin/EditProduct";
import EditPerfil from "../pages/admin/Profile";

import AdminLayout from "../layouts/AdminLayout";
import ShopLayout from "../layouts/ShopLayout";

import ProtectedRoute from "../components/auth/ProtectedRoute";
import PublicRoute from "../components/auth/PublicRoute";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicRoute />}>
          <Route path="/auth/login" element={<Login />} />
          <Route path="/auth/success" element={<Success />} />
        </Route>

        {/* TIENDA */}

        <Route element={<ShopLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/cart" element={<Cart />} />
        </Route>

        {/* ADMIN PROTEGIDO */}

        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="perfil" element={<EditPerfil />} />
          <Route path="products" element={<Products />} />
          <Route path="products/new" element={<CreateProduct />} />
          <Route path="products/:id/edit" element={<EditProduct />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
