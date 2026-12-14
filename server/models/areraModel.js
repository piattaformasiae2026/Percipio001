import mongoose from "mongoose";

const areraSchema = new mongoose.Schema(
    {},
    {
        strict: false,
        collection: "ARERA"
    }
);

const ARERA = mongoose.model("ARERA", areraSchema);

export default ARERA;