import ARERA from "../models/areraModel.js";

export async function findControlloById(idControllo) {

    const risultati = await ARERA.aggregate([
        {
            $match: {
                "dati.idControllo": idControllo
            }
        },
        {
            $unwind: "$dati"
        },
        {
            $match: {
                "dati.idControllo": idControllo
            }
        },
        {
            $replaceRoot: {
                newRoot: {
                    $mergeObjects: [
                        "$dati",
                        { nome: "$nome" }
                    ]
                }
            }
        },
        {
            $limit: 1
        }
    ]);

    return risultati[0] ?? null;
}