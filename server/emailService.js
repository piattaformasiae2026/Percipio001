import nodemailer from "nodemailer";

function createTransporter() {

    const required = [
        "MAIL_HOST",
        "MAIL_PORT",
        "MAIL_USER",
        "MAIL_PASSWORD",
        "MAIL_FROM"
    ];

    for (const variable of required) {

        if (!process.env[variable]) {
            throw new Error(
                `Variabile non configurata: ${variable}`
            );
        }
    }

    const port = Number(process.env.MAIL_PORT);

    return nodemailer.createTransport({
        host: process.env.MAIL_HOST,
        port,
        secure: port === 465,
        requireTLS: port !== 465,
        auth: {
            user: process.env.MAIL_USER,
            pass: process.env.MAIL_PASSWORD
        }
    });
}

export async function inviaMail({
    to,
    cc,
    subject,
    text,
    html
}) {

    const transporter = createTransporter();

    return transporter.sendMail({
        from: process.env.MAIL_FROM,
        to,
        cc,
        subject,
        text,
        html
    });
}