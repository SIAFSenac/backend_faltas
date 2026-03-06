import { Server as HttpServer } from "http";
import { Server } from "socket.io";

let io: Server | null = null;

export function initSocket(server: HttpServer) {
  io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log(`socket connected: ${socket.id}`);

    socket.on("disconnect", () => {
      console.log(`socket disconnected: ${socket.id}`);
    });
  });

  return io;
}

export function emitDataChanged(source: string) {
  if (!io) return;
  console.log(`[socket] emit data:changed -> ${source}`);
  io.emit("data:changed", {
    source,
    timestamp: new Date().toISOString(),
  });
}
