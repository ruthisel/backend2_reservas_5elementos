import { TicketDAO } from '../dao/tickets.dao.js';

const ticketDAO = new TicketDAO();

export class TicketRepository {
    async create(data) {
        return await ticketDAO.create(data);
    }

    async findById(id) {
        return await ticketDAO.getById(id);
    }

    async findActiveByUserAndEvent(userId, eventId) {
        return await ticketDAO.getActiveByUserAndEvent(userId, eventId);
    }

    async countOccupiedSpots(eventId) {
        return await ticketDAO.countOccupiedSpots(eventId);
    }

    async findByUser(userId) {
        return await ticketDAO.getByUser(userId);
    }

    async findByEvent(eventId) {
        return await ticketDAO.getByEvent(eventId);
    }

    async update(id, data) {
        return await ticketDAO.update(id, data);
    }
}

export const ticketsRepository = new TicketRepository();