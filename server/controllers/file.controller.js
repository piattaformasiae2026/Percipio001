import File from "../models/fileModel.js";

export async function getFileByTipo(req, res) {

    try {

        const tipoFile = req.params.tipoFile;

        const listaFile = await File.find({
            tipo: tipoFile
        }).lean();

        res.json(listaFile);

    } catch (error) {

        console.error("Errore recupero file:", error);

        res.status(500).json({
            error: error.message
        });

    }
}