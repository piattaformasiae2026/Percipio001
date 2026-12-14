import Tipologiche from "../models/tipologicheModel.js";

export async function getTipologiche(req, res) {

    try {

        const tipologiche = await Tipologiche.find();

        res.json(tipologiche);

    } catch (error) {

        console.error("Errore recupero tipologiche");

        res.status(500).json({
            error: "Errore recupero tipologiche"
        });

    }
}