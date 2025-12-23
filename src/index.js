import "dotenv/config";
import express from "express";
import uploadRoutes from "./routes/upload.routes.js";
import chatRoutes from "./routes/chat.routes.js";


const app = express();
app.use(express.json());

app.use("/upload", uploadRoutes);
app.use("/chat", chatRoutes);

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
