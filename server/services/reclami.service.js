import {
    findByNumReclamo,
    updateField,
    updateArrayElementById,
    insertArrayElement,
    upsertProfilazione,
    upsertProfilazioneRischio,
    upsertIstruttoria
} from "../repositories/reclami.repository.js";

import {
    validateNumReclamo,
    validateField,
    validateArrayField,
    validateRowId,
    validatePatchBody,
    ReclamoValidationError,
    validateNewArrayElement,
    validateProfilazione,
    isProfilazioneSemplice,
    validateProfilazioneRischio,
    validateIstruttoria
} from "../validators/reclami.validator.js";
import mongoose from "mongoose";

import {
    findControlloById
} from "../repositories/arera.repository.js";

// ==========================================
// ERRORE APPLICATIVO
// ==========================================

export class ReclamoNotFoundError extends Error {

    constructor(message) {
        super(message);
        this.name = "ReclamoNotFoundError";
        this.statusCode = 404;
    }
}

// ==========================================
// AGGIORNAMENTO RECLAMO
// ==========================================

export async function patchReclamo(numero, body) {

    // Validazione parametri generali

    const NumReclamo = validateNumReclamo(numero);

    validatePatchBody(body);

    const {
        field,
        value,
        array,
        rowData
    } = body;

    // Compatibilità con il frontend legacy
    const rowId = body.rowId ?? rowData?._id;

    if (
        body.rowId != null &&
        rowData?._id != null &&
        body.rowId !== rowData._id
    ) {
        throw new ReclamoValidationError(
            "Identificativi del subdocumento discordanti"
        );
    }

    if (
        array === "istruttoria" &&
        field === "annotazione"
    ) {

        const annotazione = validateIstruttoria(value);

        const result = await upsertIstruttoria(
            NumReclamo,
            annotazione
        );

        if (result.matchedCount === 0) {
            throw new ReclamoNotFoundError(
                "Reclamo non trovato"
            );
        }

        return {
            NumReclamo,
            array,
            operation: "UPSERT_ISTRUTTORIA",
            modified: result.modifiedCount > 0
        };
    }
    // ==========================================
    // CASO 1 - AGGIORNAMENTO CAMPO DIRETTO
    // ==========================================

    if (!array) {

        if (rowId != null || rowData != null) {
            throw new ReclamoValidationError(
                "Array obbligatorio per aggiornare un elemento"
            );
        }

        validateField(field);

        const result = await updateField(
            NumReclamo,
            field,
            value
        );

        if (result.matchedCount === 0) {
            throw new ReclamoNotFoundError(
                "Reclamo non trovato"
            );
        }

        return {
            NumReclamo,
            operation: "UPDATE_FIELD",
            modified: result.modifiedCount > 0
        };
    }


    if (
    array === "profilazioneRischi" &&
    field === "presente"
) {

    const idControllo = validateProfilazioneRischio(
        field,
        value,
        rowData
    );

    const controllo = await findControlloById(
        idControllo
    );

    if (!controllo) {
        throw new ReclamoNotFoundError(
            "Controllo ARERA non trovato"
        );
    }

    const result = await upsertProfilazioneRischio(
            NumReclamo,
            idControllo,
            controllo,
            value
        );

        if (result.matchedCount === 0) {
            throw new ReclamoNotFoundError(
                "Reclamo non trovato"
            );
        }

        return {
            NumReclamo,
            array,
            operation: "UPSERT_PROFILAZIONE_RISCHIO",
            modified: result.modifiedCount > 0
        };
    }
    // ==========================================
    // PROFILAZIONI SEMPLICI
    // ==========================================

    if (isProfilazioneSemplice(array)) {

        const nome = validateProfilazione(
            array,
            field,
            value,
            rowData
        );

        const result = await upsertProfilazione(
            NumReclamo,
            array,
            nome,
            value
        );

        if (result.matchedCount === 0) {

            throw new ReclamoNotFoundError(
                "Reclamo non trovato"
            );
        }

        return {
            NumReclamo,
            array,
            operation: "UPSERT_PROFILAZIONE",
            modified: result.modifiedCount > 0
        };
    }
    // ==========================================
    // VALIDAZIONE ARRAY E CAMPO
    // ==========================================

    validateArrayField(array, field);

    // ==========================================
    // CASO 2 - AGGIORNAMENTO ELEMENTO TRAMITE ID
    // ==========================================

    if (rowId != null) {

        const objectId = validateRowId(rowId);

        const result = await updateArrayElementById(
            NumReclamo,
            array,
            objectId,
            field,
            value
        );

        if (result.matchedCount === 0) {

            const reclamo = await findByNumReclamo(
                NumReclamo
            );

            if (!reclamo) {
                throw new ReclamoNotFoundError(
                    "Reclamo non trovato"
                );
            }

            throw new ReclamoNotFoundError(
                "Elemento dell'array non trovato"
            );
        }

        return {
            NumReclamo,
            operation: "UPDATE_ARRAY_ELEMENT",
            modified: result.modifiedCount > 0
        };
    }

    // ==========================================
    // CASO 3 - GESTIONE ROWDATA
    // DA IMPLEMENTARE
    // ==========================================

    if (rowData != null) {

        throw new ReclamoValidationError(
            "Aggiornamento tramite rowData non ancora implementato"
        );
    }

    throw new ReclamoValidationError(
        "Modalità di aggiornamento non riconosciuta"
    );
}
// ==========================================
// CREAZIONE SUBDOCUMENTO
// ==========================================

export async function createArrayElement(
    numero,
    array,
    data
) {

    const NumReclamo = validateNumReclamo(numero);

    validateNewArrayElement(array, data);

    const element = {
        ...data,
        _id: new mongoose.Types.ObjectId()
    };

    const result = await insertArrayElement(
        NumReclamo,
        array,
        element
    );

    if (result.matchedCount === 0) {

        throw new ReclamoNotFoundError(
            "Reclamo non trovato"
        );

    }

    return {
        NumReclamo,
        array,
        operation: "ADD_ARRAY_ELEMENT",
        element
    };
}