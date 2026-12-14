import { Router } from "express";

import {
    getTipologiche
} from "../controllers/tipologiche.controller.js";

const router = Router();

router.get("/api/tipologiche", getTipologiche);

export default router;