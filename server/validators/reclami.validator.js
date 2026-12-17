import mongoose from "mongoose";

// ==========================================
// CAMPI DIRETTI AUTORIZZATI
// ==========================================

const ALLOWED_FIELDS = new Set([
    "spcen",
    "settore",
    "agomento",
    "argomento",
    "risposta",
    "annullata",
    "codicePDR",
    "codicePdR",
    "codicePOD",
    "dataReclamo",
    "oggettoClaim",
    "subArgomento",
    "tipologiaClaim",
    "numeroContratto",
    "orarioContratto",
    "descrizioneLiber",
    "idProfiloUtility",
    "indirizzoFornitura",
    "riferimentoReclamo",
    "soggettoProvenienza",
    "provenienzaClaim",
    "clienteFinale",
    "tipologiaContratto",
    "tipologiaFornitura",
    "sMCAnno",
    "reclamo",
    "contrattoFornitura",
    "potenzaKW"
]);

// ==========================================
// CAMPI AUTORIZZATI PER CIASCUN ARRAY
// ==========================================

const ALLOWED_ARRAY_FIELDS = {

    personaFisica: new Set([
        "pec",
        "nome",
        "stato",
        "civico",
        "cognome",
        "cellulare",
        "indirizzo",
        "provincia",
        "codFiscale",
        "dataNascita",
        "docIdentità",
        "comuneNascita",
        "telefonoFisso",
        "eMailUfficiale",
        "statoResidenza",
        "cittàResidenza",
        "tipoDocIdenità",
        "scadenzaDocIdentità",
        "dataRilascioDocIdentità",
        "enteRilascioDocIdentità"
    ]),

    personaGiuridica: new Set([
        "pec",
        "stato",
        "città",
        "civico",
        "cellulare",
        "indirizzo",
        "provincia",
        "telefonoFisso",
        "eMailUfficiale",
        "ragioneSociale"
    ]),

    profilazioneARERA: new Set([
        "presente"
    ]),

    profilazioneLettere: new Set([
        "presente"
    ]),

    profilazioneTemplate: new Set([
        "presente"
    ]),

    profilazioneRischi: new Set([
        "presente",
        "upload",
        "valutazioneRischio",
        "note"
    ]),

    stato: new Set([
        "codStato",
        "dataInizio",
        "descrizioneStato"
    ])
};

const PROFILAZIONI_SEMPLICI = new Set([
    "profilazioneARERA",
    "profilazioneLettere",
    "profilazioneTemplate"
]);

export function isProfilazioneSemplice(array) {

    return PROFILAZIONI_SEMPLICI.has(array);
}
// ==========================================
// ERRORE DI VALIDAZIONE
// ==========================================

export class ReclamoValidationError extends Error {

    constructor(message) {
        super(message);
        this.name = "ReclamoValidationError";
        this.statusCode = 400;
    }
}

// ==========================================
// VALIDAZIONE NUMERO RECLAMO
// ==========================================

export function validateNumReclamo(value) {

    const numero = Number(value);

    if (
        !/^\d+$/.test(String(value)) ||
        !Number.isSafeInteger(numero) ||
        numero <= 0
    ) {
        throw new ReclamoValidationError(
            "Numero reclamo non valido"
        );
    }

    return numero;
}

// ==========================================
// VALIDAZIONE CAMPO DIRETTO
// ==========================================

export function validateField(field) {

    if (!ALLOWED_FIELDS.has(field)) {
        throw new ReclamoValidationError(
            "Campo non autorizzato"
        );
    }

    return field;
}

// ==========================================
// VALIDAZIONE CAMPO ARRAY
// ==========================================

export function validateArrayField(array, field) {

    if (!Object.hasOwn(ALLOWED_ARRAY_FIELDS, array)) {
        throw new ReclamoValidationError(
            "Array non autorizzato"
        );
    }

    if (!ALLOWED_ARRAY_FIELDS[array].has(field)) {
        throw new ReclamoValidationError(
            "Campo array non autorizzato"
        );
    }

    return field;
}

// ==========================================
// VALIDAZIONE OBJECT ID
// ==========================================

export function validateRowId(rowId) {

    if (
        typeof rowId !== "string" ||
        !/^[a-fA-F0-9]{24}$/.test(rowId)
    ) {
        throw new ReclamoValidationError(
            "Identificativo elemento non valido"
        );
    }

    return new mongoose.Types.ObjectId(rowId);
}

// ==========================================
// VALIDAZIONE BODY PATCH
// ==========================================

export function validatePatchBody(body) {

    if (
        !body ||
        typeof body !== "object" ||
        Array.isArray(body)
    ) {
        throw new ReclamoValidationError(
            "Body della richiesta non valido"
        );
    }

    if (
        typeof body.field !== "string" ||
        !body.field.trim()
    ) {
        throw new ReclamoValidationError(
            "Campo obbligatorio: field"
        );
    }

    if (!Object.hasOwn(body, "value")) {
        throw new ReclamoValidationError(
            "Campo obbligatorio: value"
        );
    }
}

// ==========================================
// VALIDAZIONE ARRAY
// ==========================================

export function validateArray(array) {

    if (
        typeof array !== "string" ||
        !Object.hasOwn(ALLOWED_ARRAY_FIELDS, array)
    ) {
        throw new ReclamoValidationError(
            "Array non autorizzato"
        );
    }

    return array;
}

// ==========================================
// VALIDAZIONE NUOVO SUBDOCUMENTO
// ==========================================

export function validateNewArrayElement(array, data) {

    validateArray(array);

    if (
        !data ||
        typeof data !== "object" ||
        Array.isArray(data) ||
        Object.keys(data).length === 0
    ) {
        throw new ReclamoValidationError(
            "Dati del subdocumento non validi"
        );
    }

    for (const field of Object.keys(data)) {

        validateArrayField(array, field);

    }

    return data;
}

// ==========================================
// VALIDAZIONE PROFILAZIONE SEMPLICE
// ==========================================

export function validateProfilazione(
    array,
    field,
    value,
    rowData
) {

    if (!isProfilazioneSemplice(array)) {

        throw new ReclamoValidationError(
            "Profilazione non autorizzata"
        );
    }

    validateArrayField(array, field);

    if (value !== 0 && value !== 1) {

        throw new ReclamoValidationError(
            "Il campo presente deve essere 0 oppure 1"
        );
    }

    if (
        typeof rowData?.nome !== "string" ||
        !rowData.nome.trim()
    ) {

        throw new ReclamoValidationError(
            "Nome profilazione obbligatorio"
        );
    }

    return rowData.nome.trim();
}

export function validateProfilazioneRischio(
    field,
    value,
    rowData
) {
    if (field !== "presente") {
        throw new ReclamoValidationError(
            "Campo profilazione rischio non autorizzato"
        );
    }

    if (value !== 0 && value !== 1) {
        throw new ReclamoValidationError(
            "Il campo presente deve essere 0 oppure 1"
        );
    }

    return validateRowId(rowData?.idControllo);
}


export function validateIstruttoria(data) {

    if (
        !data ||
        typeof data.nomeFile !== "string" ||
        !data.nomeFile.trim() ||
        typeof data.cella !== "string" ||
        !data.cella.trim()
    ) {
        throw new ReclamoValidationError(
            "Nome file e cella obbligatori"
        );
    }

    for (const campo of ["note", "osservazioni"]) {
        if (
            Object.hasOwn(data, campo) &&
            typeof data[campo] !== "string"
        ) {
            throw new ReclamoValidationError(
                `Campo ${campo} non valido`
            );
        }
    }

    return {
        nomeFile: data.nomeFile,
        cella: data.cella,
        ...(Object.hasOwn(data, "note")
            ? { note: data.note }
            : {}),
        ...(Object.hasOwn(data, "osservazioni")
            ? { osservazioni: data.osservazioni }
            : {})
    };
}