import { getViewModel } from "../models/createViewModel.js";
import Reclami from "../models/reclamiModel.js";
import { getNextSequence } from "../services/counter.service.js";
import {
    patchReclamo,
    createArrayElement
} from "../services/reclami.service.js";

// ==========================================
// CONFIGURAZIONE VISTE MONGODB
// ==========================================

const viste = {
    reclamiLettere: "ReclamiLettere",
    reclamiTemplate: "ReclamiTemplate",
    reclamiCheckRischi: "ReclamiCheckRischi",
    reclamiRischi: "ReclamiRischi",
    reclamiArera: "ReclamiArera",
    reclamiUploadClienteFinale: "ReclamiUploadClienteFinale",
    reclamiUploadUtility: "ReclamiUploadUtility",
    reclamoCompleto: "Reclami"
};

// ==========================================
// RECUPERO RECLAMO ATTRAVERSO VISTA
// ==========================================

export async function getReclamoByVista(req, res) {

    try {

        const NumReclamo = parseInt(req.params.NumReclamo, 10);
        const vista = req.params.vista;

        if (!Object.hasOwn(viste, vista)) {
            return res.status(400).json({
                message: "Vista non valida: " + vista
            });
        }

        const modelName = viste[vista];

        const Model = getViewModel(modelName);

        const reclamo = await Model.findOne({
            NumReclamo
        });

        if (!reclamo) {
            return res.status(404).json({
                message: "Reclamo non trovato " + NumReclamo
            });
        }

        res.json(reclamo);

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }
}

// ==========================================
// RICERCA RECLAMI
// ==========================================

// ==========================================
// RICERCA IBRIDA RECLAMI
// ==========================================

export async function searchReclami(req, res) {

    try {

        const q = req.query.q;

        if (typeof q !== "string" || !q.trim()) {
            return res.json([]);
        }

        const testo = q.trim();
        const valore = testo.toUpperCase();

        let filtro;
        let strategia;

        // ==========================================
        // PDR - 14 caratteri numerici
        // ==========================================

        if (/^\d{14}$/.test(valore)) {

            strategia = "PDR";

            filtro = {
                $or: [
                    { codicePDR: valore },
                    { codicePdR: valore }
                ]
            };

        // ==========================================
        // NUMERO RECLAMO
        // ==========================================

        } else if (
            /^\d+$/.test(valore) &&
            Number.isSafeInteger(Number(valore))
        ) {

            strategia = "NUMERO_RECLAMO";

            filtro = {
                NumReclamo: Number(valore)
            };

        // ==========================================
        // CODICE FISCALE
        // ==========================================

        } else if (/^[A-Z0-9]{16}$/.test(valore)) {

            strategia = "CODICE_FISCALE";

            filtro = {
                "personaFisica.codFiscale": valore
            };

        // ==========================================
        // POD
        // ==========================================

        } else if (/^IT\d{3}E[A-Z0-9]{8,9}$/.test(valore)) {

            strategia = "POD";

            filtro = {
                codicePOD: valore
            };

        // ==========================================
        // FULL TEXT SEARCH
        // ==========================================

        } else {

            strategia = "FULL_TEXT";

            filtro = {
                $text: {
                    $search: testo
                }
            };
        }

        // ==========================================
        // ESECUZIONE DELLA RICERCA
        // ==========================================

        let risultati;

        if (strategia === "FULL_TEXT") {

            risultati = await Reclami.find(
                filtro,
                { score: { $meta: "textScore" } }
            )
                .sort({ score: { $meta: "textScore" } })
                .lean();

        } else {

            risultati = await Reclami.find(filtro)
                .sort({ NumReclamo: -1 })
                .lean();
        }

        console.log(
            `[RICERCA] Strategia: ${strategia}` +
            ` - Risultati: ${risultati.length}`
        );

        return res.json(risultati);

    } catch (error) {

        console.error("Errore ricerca reclami:", error.message);

        return res.status(500).json({
            error: "Errore ricerca reclami"
        });
    }
}

// ==========================================
// CREAZIONE NUOVO RECLAMO
// ==========================================

export async function createReclamo(req, res) {

    try {

        if (
            !req.body ||
            typeof req.body !== "object" ||
            Array.isArray(req.body) ||
            Object.keys(req.body).length === 0
        ) {
            return res.status(400).json({
                message: "Dati del reclamo non validi"
            });
        }

        const dati = { ...req.body };

        // Identificativi gestiti dal backend
        delete dati._id;
        delete dati.__v;
        delete dati.NumReclamo;

        const NumReclamo = await getNextSequence(
            "NumReclamo"
        );

        const nuovoDocumento = new Reclami({
            ...dati,
            NumReclamo
        });

        const result = await nuovoDocumento.save();

        console.log(
            `[RECLAMI] Creato reclamo ${NumReclamo}`
        );

        return res.status(201).json({
            message: "Reclamo inserito correttamente",
            insertedId: result._id,
            NumReclamo,
            trovato: true
        });

    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                message: "Identificativo reclamo duplicato"
            });
        }

        console.error(
            "[RECLAMI] Errore durante la creazione:",
            error.name,
            error.code
        );

        return res.status(500).json({
            message: "Errore durante l'inserimento"
        });
    }
}

// ==========================================
// AGGIORNAMENTO RECLAMO
// ==========================================

export async function updateReclamo(req, res) {

    try {

        const result = await patchReclamo(
            req.params.NumReclamo,
            req.body
        );

        return res.status(200).json({
            message: "Reclamo aggiornato correttamente",
            ...result
        });

    } catch (error) {

        if (
            error.name === "ReclamoValidationError" ||
            error.name === "ReclamoNotFoundError"
        ) {

            return res.status(error.statusCode).json({
                message: error.message
            });
        }

        console.error(
            "[RECLAMI] Errore aggiornamento:",
            error.name,
            error.code
        );

        return res.status(500).json({
            message: "Errore durante l'aggiornamento"
        });
    }
}

// ==========================================
// CREAZIONE SUBDOCUMENTO
// ==========================================

export async function addReclamoArrayElement(req, res) {

    try {

        const result = await createArrayElement(
            req.params.NumReclamo,
            req.params.array,
            req.body
        );

        return res.status(201).json({
            message: "Elemento inserito correttamente",
            ...result
        });

    } catch (error) {

        if (
            error.name === "ReclamoValidationError" ||
            error.name === "ReclamoNotFoundError"
        ) {

            return res.status(error.statusCode).json({
                message: error.message
            });

        }

        console.error(
            "[RECLAMI] Errore inserimento elemento:",
            error.name,
            error.code
        );

        return res.status(500).json({
            message: "Errore durante l'inserimento"
        });

    }
}