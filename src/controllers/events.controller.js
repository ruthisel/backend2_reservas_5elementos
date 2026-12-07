import { eventsService } from '../services/events.service.js';
import { EventDTO } from '../dto/event.dto.js';

export const createEvent = async (req, res, next) => {
    try {
        const event = await eventsService.createEvent(req.body, req.user.id);
        res.status(201).json({ status: 'success', payload: new EventDTO(event) });
    } catch (error) {
        next(error);
    }
};

export const getEvents = async (req, res, next) => {
    try {
        const result = await eventsService.getEvents(req.query);
        const formattedData = result.data.map((event) => new EventDTO(event));

        res.status(200).json({
            status: 'success',
            ...result,
            data: formattedData
        });
    } catch (error) {
        next(error);
    }
};

export const getEventById = async (req, res, next) => {
    try {
        const event = await eventsService.getEventById(req.params.id);
        res.status(200).json({ status: 'success', payload: new EventDTO(event) });
    } catch (error) {
        next(error);
    }
};

export const updateEvent = async (req, res, next) => {
    try {
        const updated = await eventsService.updateEvent(req.params.id, req.body, req.user);
        res.status(200).json({ status: 'success', payload: new EventDTO(updated) });
    } catch (error) {
        next(error);
    }
};

export const updateEventStatus = async (req, res, next) => {
    try {
        const { status } = req.body;
        const updated = await eventsService.updateStatus(req.params.id, status, req.user);
        res.status(200).json({ status: 'success', payload: new EventDTO(updated) });
    } catch (error) {
        next(error);
    }
};