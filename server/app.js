import express from "express";
import cors from "cors";

import reclamiRoutes from "./routes/reclami.routes.js";
import tipologicheRoutes from "./routes/tipologiche.routes.js";
import fileRoutes from "./routes/file.routes.js";
import documentiRoutes from "./routes/documenti.routes.js";
import mailRoutes from "./routes/mail.routes.js";

const app = express();

app.use(cors());
app.use(express.json());

// Registrazione delle routes
app.use(reclamiRoutes);
app.use(tipologicheRoutes);
app.use(fileRoutes);
app.use(documentiRoutes);
app.use(mailRoutes);

export default app;