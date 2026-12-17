import mongoose from "mongoose";

export async function connectDB() {

    const uri = process.env.MONGODB_URI;

    if (!uri) {
        throw new Error("MONGODB_URI non configurata");
    }

    await mongoose.connect(uri);

    console.log("Connessione a MongoDB riuscita");
}