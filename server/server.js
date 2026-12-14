import "dotenv/config";

import app from "./app.js";
import { connectDB } from "./config/database.js";

const PORT = process.env.PORT || 5000;

async function startServer() {

    try {

        await connectDB();

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server avviato sulla porta ${PORT}`);
        });

    } catch (error) {

        console.error("Errore durante l'avvio del server:", error.message);
        process.exit(1);

    }
}

startServer();