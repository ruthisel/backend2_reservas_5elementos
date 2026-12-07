import { UserDTO } from './user.dto.js';
import { EventDTO } from './event.dto.js';

export class TicketDTO {
    constructor(ticket) {
        this.id = ticket._id || ticket.id;
        this.reservationCode = ticket.reservationCode;
        this.quantity = ticket.quantity;
        this.status = ticket.status;
        this.createdAt = ticket.createdAt;
        this.cancelledAt = ticket.cancelledAt || null;
        this.user = ticket.user && ticket.user.email ? new UserDTO(ticket.user) : ticket.user;
        this.event = ticket.event && ticket.event.title ? new EventDTO(ticket.event) : ticket.event;
    }
}