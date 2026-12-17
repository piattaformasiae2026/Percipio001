import mongoose from "mongoose";

import DocumentoConfigurazione
    from "../models/documentoConfigurazioneModel.js";

const TIPI_DOCUMENTO = new Set([
    "TIPOLOGIE",
    "ARERA",
    "LETTERE",
    "TEMPLATE_FINITE"
]);

// =====================================================
// GET - RICERCA DOCUMENTI
// =====================================================

export async function getDocumenti(req, res) {

    try {

        const { reclamo, tipoDocumento } = req.query;

        const filtro = {};

        if (reclamo !== undefined) {

            const numero = Number(reclamo);

            if (
                !/^\d+$/.test(reclamo) ||
                !Number.isSafeInteger(numero)
            ) {
                return res.status(400).json({
                    error: "Numero reclamo non valido"
                });
            }

            filtro.reclamo = numero;
        }

        if (tipoDocumento !== undefined) {

            if (!TIPI_DOCUMENTO.has(tipoDocumento)) {
                return res.status(400).json({
                    error: "Tipo documento non valido"
                });
            }

            filtro.tipoDocumento = tipoDocumento;
        }

        const documenti =
            await DocumentoConfigurazione
                .find(filtro)
                .sort({ createdAt: -1 })
                .lean();

        return res.json(documenti);

    } catch (error) {

        console.error("GET DOCUMENTI:", error.name);

        return res.status(500).json({
            error: "Errore recupero documenti"
        });
    }
}

// =====================================================
// POST - CREAZIONE DOCUMENTO
// =====================================================

export async function createDocumento(req, res) {

    try {

        const {
            nomeFile,
            tipoDocumento,
            reclamo = 0,
            valido = false,
            path,
            fullPath,
            versione = 1
        } = req.body ?? {};

        if (
            typeof nomeFile !== "string" ||
            !nomeFile.trim()
        ) {
            return res.status(400).json({
                ok: false,
                error: "nomeFile obbligatorio"
            });
        }

        if (!TIPI_DOCUMENTO.has(tipoDocumento)) {
            return res.status(400).json({
                ok: false,
                error: "Tipo documento non valido"
            });
        }

        if (
            !/^\d+$/.test(String(reclamo)) ||
            !Number.isSafeInteger(Number(reclamo))
        ) {
            return res.status(400).json({
                ok: false,
                error: "Numero reclamo non valido"
            });
        }

        if (
            !/^\d+$/.test(String(versione)) ||
            !Number.isSafeInteger(Number(versione)) ||
            Number(versione) < 1
        ) {
            return res.status(400).json({
                ok: false,
                error: "Versione non valida"
            });
        }

        const documento =
            await DocumentoConfigurazione.create({
                nomeFile,
                tipoDocumento,
                reclamo: Number(reclamo),
                valido: valido === true,
                path,
                fullPath,
                versione: Number(versione)
            });

        return res.status(201).json({
            ok: true,
            documento
        });

    } catch (error) {

        if (
            error.name === "ValidationError" ||
            error.name === "CastError"
        ) {
            return res.status(400).json({
                ok: false,
                error: "Dati documento non validi"
            });
        }

        console.error("POST DOCUMENTI:", error.name);

        return res.status(500).json({
            ok: false,
            error: "Errore creazione documento"
        });
    }
}

// =====================================================
// DELETE - ELIMINAZIONE DOCUMENTO
// =====================================================

export async function deleteDocumento(req, res) {

    try {

        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                ok: false,
                error: "ID documento non valido"
            });
        }

        const documento =
            await DocumentoConfigurazione
                .findByIdAndDelete(id);

        if (!documento) {
            return res.status(404).json({
                ok: false,
                error: "Documento non trovato"
            });
        }

        return res.json({
            ok: true,
            deletedId: id,
            nomeFile: documento.nomeFile
        });

    } catch (error) {

        console.error("DELETE DOCUMENTI:", error.name);

        return res.status(500).json({
            ok: false,
            error: "Errore eliminazione documento"
        });
    }
}

export async function updateValiditaDocumento(req, res) {

    try {

        const { id } = req.params;
        const { valido } = req.body ?? {};

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                ok: false,
                error: "ID documento non valido"
            });
        }

        if (typeof valido !== "boolean") {
            return res.status(400).json({
                ok: false,
                error: "Il campo valido deve essere booleano"
            });
        }

        const documento =
            await DocumentoConfigurazione.findByIdAndUpdate(
                id,
                { $set: { valido } },
                {
                    new: true,
                    runValidators: true
                }
            );

        if (!documento) {
            return res.status(404).json({
                ok: false,
                error: "Documento non trovato"
            });
        }

        return res.json({
            ok: true,
            documento
        });

    } catch (error) {

        console.error("PATCH DOCUMENTI:", error.name);

        return res.status(500).json({
            ok: false,
            error: "Errore aggiornamento documento"
        });
    }
}