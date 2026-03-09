import { useSelector } from "react-redux";

function Orders(){

  const orders = useSelector(state => state.orders.orders);

  return (

    <div>

      <h1>Pedidos</h1>

      {orders.map(order => (

        <div key={order.id}>

          <h3>Pedido #{order.id}</h3>

          <p>Total: ${order.total}</p>

          <p>Estado: {order.status}</p>

        </div>

      ))}

    </div>

  );
}

export default Orders;