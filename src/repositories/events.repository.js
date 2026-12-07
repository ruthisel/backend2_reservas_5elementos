import { EventDAO } from '../dao/events.dao.js';

const eventDAO = new EventDAO();

export class EventRepository {
    async findById(id) {
        return await eventDAO.getById(id);
    }

    async create(data) {
        return await eventDAO.create(data);
    }

    async update(id, data) {
        return await eventDAO.update(id, data);
    }

    async findPaginated(filters, options) {
        return await eventDAO.paginate(filters, options);
    }

    async reserveCapacity(eventId, quantity) {
        return await eventDAO.updateCapacityAtomic(eventId, quantity);
    }
}

export const eventsRepository = new EventRepository();