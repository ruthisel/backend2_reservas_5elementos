import { ticketsService } from '../services/tickets.service.js';
import { TicketDTO } from '../dto/ticket.dto.js';

export const createTicket = async (req, res, next) => {
    try {
        const { eid } = req.params;
        const { quantity } = req.body;
        const ticket = await ticketsService.createTicket(eid, req.user.id, req.user.email, quantity);
        return res.status(201).json({ status: 'success', payload: new TicketDTO(ticket) });
    } catch (error) {
        next(error);
    }
};

export const getMyTickets = async (req, res, next) => {
    try {
        const tickets = await ticketsService.getMyTickets(req.user.id);
        const formattedTickets = tickets.map((ticket) => new TicketDTO(ticket));
        return res.status(200).json({ status: 'success', payload: formattedTickets });
    } catch (error) {
        next(error);
    }
};

export const getEventTickets = async (req, res, next) => {
    try {
        const { eid } = req.params;
        const tickets = await ticketsService.getEventTickets(eid, req.user);
        const formattedTickets = tickets.map((ticket) => new TicketDTO(ticket));
        return res.status(200).json({ status: 'success', payload: formattedTickets });
    } catch (error) {
        next(error);
    }
};

export const cancelTicket = async (req, res, next) => {
    try {
        const { tid } = req.params;
        const ticket = await ticketsService.cancelTicket(tid, req.user);
        return res.status(200).json({ status: 'success', payload: new TicketDTO(ticket) });
    } catch (error) {
        next(error);
    }
};