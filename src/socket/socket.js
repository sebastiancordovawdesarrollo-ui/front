import { io } from "socket.io-client";

const URL = import.meta.env.VITE_URL_BACKEND;
let socket;

export const connectSocket = () => {
  if (!socket) {
    socket = io(URL, {
      transports: ["websocket"],
    });

    socket.on("connect", () => {
      const userId = localStorage.getItem("userId");
      console.log("Conectado al socket");

      if (userId) {
        socket.emit("joinUserRoom", userId);
      }
    });

    socket.on("connect_error", (error) => {
      console.log("Error al conectar:", error.message);
    });
  }

  return socket;
};