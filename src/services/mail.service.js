import nodemailer from 'nodemailer';

class MailService {
    getTransporter() {
        return nodemailer.createTransport({
            host: process.env.MAIL_HOST,
            port: Number(process.env.MAIL_PORT) || 587,
            auth: {
                user: process.env.MAIL_USER,
                pass: process.env.MAIL_PASS
            }
        });
    }

    async sendTicketConfirmation(toEmail, { reservationCode, eventTitle, quantity, eventDate }) {
        if (!process.env.MAIL_USER || !process.env.MAIL_PASS) return;

        const formattedDate = new Date(eventDate).toLocaleDateString('es-AR');
        const mailOptions = {
            from: process.env.MAIL_FROM,
            to: toEmail,
            subject: `Confirmación de Reserva - Código: ${reservationCode}`,
            html: `
                <h2>¡Tu reserva está confirmada!</h2>
                <p><strong>Evento:</strong> ${eventTitle}</p>
                <p><strong>Fecha:</strong> ${formattedDate}</p>
                <p><strong>Cantidad de lugares:</strong> ${quantity}</p>
                <p><strong>Código de reserva:</strong> ${reservationCode}</p>
            `
        };

        return await this.getTransporter().sendMail(mailOptions);
    }

    async sendTicketCancellation(toEmail, { reservationCode, eventTitle }) {
        if (!process.env.MAIL_USER || !process.env.MAIL_PASS) return;

        const mailOptions = {
            from: process.env.MAIL_FROM,
            to: toEmail,
            subject: `Cancelación de Reserva - Código: ${reservationCode}`,
            html: `<p>Tu reserva con código <strong>${reservationCode}</strong> para el evento <strong>${eventTitle}</strong> ha sido cancelada exitosamente.</p>`
        };

        return await this.getTransporter().sendMail(mailOptions);
    }
}

export const mailService = new MailService();