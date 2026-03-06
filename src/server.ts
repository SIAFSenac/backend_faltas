import { createServer } from "http";
import app from "./app";
import { sequelize } from "./config/database";
import "./models";
import { initSocket } from "./shared/websocket";

const PORT = 4000;

async function startServer() {
  try {
    await sequelize.authenticate();
    console.log("Database connected");

    await sequelize.sync({ alter: true });
    console.log("Tables synchronized");

    const httpServer = createServer(app);
    initSocket(httpServer);

    httpServer.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Error starting server:", error);
  }
}

startServer();
