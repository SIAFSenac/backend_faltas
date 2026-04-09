import express from "express";
import cors from "cors";
import routes from "./routes";
// teste
const app = express();
// comentario
app.use(cors());
app.use(express.json());

app.use("/api", routes);

export default app;
