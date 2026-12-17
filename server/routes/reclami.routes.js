import { Router } from "express";

import {
    getReclamoByVista,
    searchReclami,
    createReclamo,
    updateReclamo,
    addReclamoArrayElement
} from "../controllers/reclami.controller.js";

const router = Router();

router.get("/api/reclami/search", searchReclami);

router.get("/reclami/:vista/:NumReclamo", getReclamoByVista);

router.post("/Reclami", createReclamo);

router.patch("/api/reclami/:NumReclamo", updateReclamo);

router.post(
    "/api/reclami/:NumReclamo/:array",
    addReclamoArrayElement
);

export default router;