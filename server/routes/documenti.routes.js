import { Router } from "express";

import {
    getDocumenti,
    createDocumento,
    deleteDocumento,
    updateValiditaDocumento
} from "../controllers/documenti.controller.js";

const router = Router();

router.get(
    "/api/documenti-configurazione",
    getDocumenti
);

router.post(
    "/api/documenti-configurazione",
    createDocumento
);

router.patch(
    "/api/documenti-configurazione/:id",
    updateValiditaDocumento
);

router.delete(
    "/api/documenti-configurazione/:id",
    deleteDocumento
);

export default router;