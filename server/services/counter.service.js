import Counter from "../models/counterModel.js";

export async function getNextSequence(nome) {

    const counter = await Counter.findOneAndUpdate(
        { _id: nome },
        { $inc: { sequence: 1 } },
        { new: true }
    );

    if (!counter) {
        throw new Error(
            `Contatore non inizializzato: ${nome}`
        );
    }

    return counter.sequence;
}