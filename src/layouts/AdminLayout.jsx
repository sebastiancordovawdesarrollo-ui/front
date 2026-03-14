import { Link, Outlet, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useState } from "react";
import ButtonLogout from "../components/ui/ButtonLogout";

function AdminLayout() {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [open, setOpen] = useState(false);

  const closeMenu = () => setOpen(false);

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" />;
  }

  return (
    <div className="flex h-screen bg-white">
      {/* OVERLAY MOVIL */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
          onClick={closeMenu}
        ></div>
      )}

      {/* SIDEBAR */}
      <aside
        className={`bg-gray-900 text-white w-64 space-y-6 py-7 px-4 fixed inset-y-0 left-0 transform
        ${open ? "translate-x-0" : "-translate-x-full"}
        md:relative md:translate-x-0 transition duration-200 ease-in-out z-40`}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Admin</h2>

          {/* BOTON CERRAR MOVIL */}
          <button onClick={closeMenu} className="md:hidden text-xl">
            ✕
          </button>
        </div>

        <nav className="flex flex-col space-y-3">
          <Link
            to="/admin"
            onClick={closeMenu}
            className="hover:bg-gray-700 p-2 rounded"
          >
            Dashboard
          </Link>

          <Link
            to="/admin/perfil"
            onClick={closeMenu}
            className="hover:bg-gray-700 p-2 rounded"
          >
            Perfil
          </Link>

          <Link
            to="/admin/products"
            onClick={closeMenu}
            className="hover:bg-gray-700 p-2 rounded"
          >
            Productos
          </Link>

          <Link
            to="/admin/products/new"
            onClick={closeMenu}
            className="hover:bg-gray-700 p-2 rounded"
          >
            Crear Producto
          </Link>

          <Link
            to="/admin/orders"
            onClick={closeMenu}
            className="hover:bg-gray-700 p-2 rounded"
          >
            Pedidos
          </Link>

          <Link
            to="/admin/orders"
            onClick={closeMenu}
            className="hover:bg-gray-700 p-2 rounded"
          >
            Pedidos
          </Link>

          <ButtonLogout />
        </nav>
      </aside>

      {/* CONTENIDO */}
      <div className="flex-1 flex flex-col">
        {/* HEADER */}
        <header className="bg-white shadow p-4 flex items-center justify-between">
          <button
            onClick={() => setOpen(true)}
            className="md:hidden text-gray-700 text-xl"
          >
            ☰
          </button>

          <h1 className="text-lg font-semibold">Panel de administración</h1>
        </header>

        {/* MAIN */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
