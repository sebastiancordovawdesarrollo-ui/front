import { io } from "socket.io-client";

const URL = import.meta.env.VITE_URL_BACKEND;
console.log(URL)
export const socket = io(URL, {
  autoConnect: true, 
  transports: ["websocket"]
});

// Listener de prueba
socket.on("connect", () => {

  const userId = localStorage.getItem("userId");
  console.log("entra 0",userId)
  if (userId) {
    console.log("entra")
    socket.emit("joinUserRoom", userId);
  }

});