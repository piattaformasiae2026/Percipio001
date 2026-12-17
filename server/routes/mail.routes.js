import { Router } from "express";

import {
    sendMail
} from "../controllers/mail.controller.js";

const router = Router();

router.post(
    "/api/mail/invia",
    sendMail
);

export default router;