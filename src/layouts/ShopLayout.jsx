import { Link, Outlet } from "react-router-dom";

function ShopLayout() {
  return (
    <div>

      <header style={{
        display: "flex",
        justifyContent: "space-between",
        padding: "10px 20px",
        background: "#f5f5f5"
      }}>
        <h2>Tienda</h2>

        <nav>
          <Link to="/" style={{ marginRight: "10px" }}>
            Productos
          </Link>

          <Link to="/cart">
            Carrito
          </Link>
        </nav>
      </header>

      <main style={{ padding: "20px" }}>
        <Outlet />
      </main>

    </div>
  );
}

export default ShopLayout;