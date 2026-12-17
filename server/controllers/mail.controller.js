import { inviaMail } from "../services/email.service.js";

export async function sendMail(req, res) {

    try {

        const {
            to,
            cc,
            subject,
            text,
            html
        } = req.body ?? {};

        if (
            !to ||
            (Array.isArray(to) && to.length === 0) ||
            (typeof to === "string" && !to.trim())
        ) {
            return res.status(400).json({
                ok: false,
                error: "Destinatario obbligatorio"
            });
        }

        if (
            typeof subject !== "string" ||
            !subject.trim()
        ) {
            return res.status(400).json({
                ok: false,
                error: "Oggetto obbligatorio"
            });
        }

        if (
            !(typeof text === "string" && text.trim()) &&
            !(typeof html === "string" && html.trim())
        ) {
            return res.status(400).json({
                ok: false,
                error: "Corpo della mail obbligatorio"
            });
        }

        const risultato = await inviaMail({
            to,
            cc,
            subject,
            text,
            html
        });

        return res.json({
            ok: true,
            messageId: risultato.messageId
        });

    } catch (error) {

        console.error(
            "ERRORE INVIO MAIL:",
            error.name,
            error.code
        );

        return res.status(500).json({
            ok: false,
            error: "Errore durante l'invio della mail"
        });
    }
}