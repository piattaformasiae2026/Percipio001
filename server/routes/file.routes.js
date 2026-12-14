import { Router } from "express";

import {
    getFileByTipo
} from "../controllers/file.controller.js";

const router = Router();

// Recupero file per tipologia
router.get("/api/file/:tipoFile", getFileByTipo);

export default router;