import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const MODE = import.meta.env.MODE;

export const getSocket = () => {
  if (!socket) {
    socket =
      MODE === "development"
        ? io(API_BASE_URL, {
            withCredentials: true,
            transports: ["polling", "websocket"],
          })
        : io({
            path: "/socket.io",
            withCredentials: true,
            transports: ["websocket", "polling"],
          });
  }

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
