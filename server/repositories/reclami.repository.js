import mongoose from "mongoose";
import Reclami from "../models/reclamiModel.js";
// ==========================================
// RICERCA RECLAMO
// ==========================================

export async function findByNumReclamo(NumReclamo) {

    return Reclami.findOne({
        NumReclamo
    }).lean();
}

// ==========================================
// AGGIORNAMENTO CAMPO DIRETTO
// ==========================================

export async function updateField(
    NumReclamo,
    field,
    value
) {

    return Reclami.updateOne(
        { NumReclamo },
        {
            $set: {
                [field]: value
            }
        }
    );
}

// ==========================================
// AGGIORNAMENTO ELEMENTO ARRAY TRAMITE ID
// ==========================================

export async function updateArrayElementById(
    NumReclamo,
    array,
    rowId,
    field,
    value
) {

    return Reclami.updateOne(
        {
            NumReclamo,
            [`${array}._id`]: rowId
        },
        {
            $set: {
                [`${array}.$.${field}`]: value
            }
        }
    );
}

// ==========================================
// INSERIMENTO SUBDOCUMENTO
// ==========================================

export async function insertArrayElement(
    NumReclamo,
    array,
    element
) {

    return Reclami.updateOne(
        { NumReclamo },
        {
            $push: {
                [array]: element
            }
        }
    );
}



// ==========================================
// AGGIORNAMENTO ATOMICO PROFILAZIONE
// ==========================================

export async function upsertProfilazione(
    NumReclamo,
    array,
    nome,
    presente
) {

    const nuovoElemento = {
        _id: new mongoose.Types.ObjectId(),
        nome,
        presente
    };

    return Reclami.updateOne(
        { NumReclamo },
        [
            {
                $set: {
                    [array]: {
                        $let: {
                            vars: {
                                elementi: {
                                    $ifNull: [
                                        `$${array}`,
                                        []
                                    ]
                                }
                            },
                            in: {
                                $cond: [
                                    {
                                        $in: [
                                            { $literal: nome },
                                            "$$elementi.nome"
                                        ]
                                    },

                                    // Elemento esistente
                                    {
                                        $map: {
                                            input: "$$elementi",
                                            as: "elemento",
                                            in: {
                                                $cond: [
                                                    {
                                                        $eq: [
                                                            "$$elemento.nome",
                                                            { $literal: nome }
                                                        ]
                                                    },
                                                    {
                                                        $mergeObjects: [
                                                            "$$elemento",
                                                            { presente }
                                                        ]
                                                    },
                                                    "$$elemento"
                                                ]
                                            }
                                        }
                                    },

                                    // Elemento non esistente
                                    {
                                        $cond: [
                                            { $eq: [presente, 1] },
                                            {
                                                $concatArrays: [
                                                    "$$elementi",
                                                    [
                                                        {
                                                            $literal: nuovoElemento
                                                        }
                                                    ]
                                                ]
                                            },
                                            "$$elementi"
                                        ]
                                    }
                                ]
                            }
                        }
                    }
                }
            }
        ]
    );
}

export async function upsertProfilazioneRischio(
    NumReclamo,
    idControllo,
    controllo,
    presente
) {

    const nuovoElemento = {
        ...controllo,
        _id: new mongoose.Types.ObjectId(),
        NumReclamo,
        idControllo,
        presente
    };

    return Reclami.updateOne(
        { NumReclamo },
        [
            {
                $set: {
                    profilazioneRischi: {
                        $let: {
                            vars: {
                                elementi: {
                                    $ifNull: [
                                        "$profilazioneRischi",
                                        []
                                    ]
                                }
                            },
                            in: {
                                $cond: [
                                    {
                                        $in: [
                                            idControllo,
                                            "$$elementi.idControllo"
                                        ]
                                    },
                                    {
                                        $map: {
                                            input: "$$elementi",
                                            as: "elemento",
                                            in: {
                                                $cond: [
                                                    {
                                                        $eq: [
                                                            "$$elemento.idControllo",
                                                            idControllo
                                                        ]
                                                    },
                                                    {
                                                        $mergeObjects: [
                                                            "$$elemento",
                                                            { presente }
                                                        ]
                                                    },
                                                    "$$elemento"
                                                ]
                                            }
                                        }
                                    },
                                    {
                                        $cond: [
                                            { $eq: [presente, 1] },
                                            {
                                                $concatArrays: [
                                                    "$$elementi",
                                                    [
                                                        {
                                                            $literal: nuovoElemento
                                                        }
                                                    ]
                                                ]
                                            },
                                            "$$elementi"
                                        ]
                                    }
                                ]
                            }
                        }
                    }
                }
            }
        ]
    );
}

export async function upsertIstruttoria(
    NumReclamo,
    annotazione
) {

    const condizione = {
        $and: [
            {
                $eq: [
                    "$$elemento.nomeFile",
                    { $literal: annotazione.nomeFile }
                ]
            },
            {
                $eq: [
                    "$$elemento.cella",
                    { $literal: annotazione.cella }
                ]
            }
        ]
    };

    return Reclami.updateOne(
        { NumReclamo },
        [
            {
                $set: {
                    istruttoria: {
                        $let: {
                            vars: {
                                elementi: {
                                    $ifNull: [
                                        "$istruttoria",
                                        []
                                    ]
                                }
                            },
                            in: {
                                $cond: [
                                    {
                                        $anyElementTrue: [
                                            {
                                                $map: {
                                                    input: "$$elementi",
                                                    as: "elemento",
                                                    in: condizione
                                                }
                                            }
                                        ]
                                    },
                                    {
                                        $map: {
                                            input: "$$elementi",
                                            as: "elemento",
                                            in: {
                                                $cond: [
                                                    condizione,
                                                    {
                                                        $mergeObjects: [
                                                            "$$elemento",
                                                            {
                                                                $literal:
                                                                    annotazione
                                                            }
                                                        ]
                                                    },
                                                    "$$elemento"
                                                ]
                                            }
                                        }
                                    },
                                    {
                                        $concatArrays: [
                                            "$$elementi",
                                            [
                                                {
                                                    $literal: annotazione
                                                }
                                            ]
                                        ]
                                    }
                                ]
                            }
                        }
                    }
                }
            }
        ]
    );
}