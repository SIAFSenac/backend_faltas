import app from "./app";
import { sequelize } from "./config/database";
import "./models";

const PORT = 3000;

async function startServer() {
  try {
    await sequelize.authenticate();
    console.log("✅ Database connected");

    await sequelize.sync({ force: true }); // apenas DEV
    console.log("✅ Tables synchronized");

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("❌ Error starting server:", error);
  }
}

startServer();
