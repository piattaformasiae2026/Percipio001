import mongoose from "mongoose";

const counterSchema = new mongoose.Schema(
    {
        _id: {
            type: String,
            required: true
        },
        sequence: {
            type: Number,
            required: true
        }
    },
    {
        versionKey: false
    }
);

const Counter = mongoose.model(
    "Counter",
    counterSchema,
    "Counters"
);

export default Counter;