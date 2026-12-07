import { EventModel } from '../models/Event.js';

export class EventDAO {
    async getById(id) {
        return await EventModel.findById(id).populate('organizer', 'first_name last_name email role');
    }

    async create(data) {
        return await EventModel.create(data);
    }

    async update(id, data) {
        return await EventModel.findByIdAndUpdate(id, data, { new: true })
            .populate('organizer', 'first_name last_name email role');
    }

    async paginate(filters, options) {
        return await EventModel.paginate(filters, options);
    }

    async updateCapacityAtomic(eventId, quantity) {
        return await EventModel.findOneAndUpdate(
            { _id: eventId, capacity: { $gte: quantity } },
            { $inc: { capacity: -quantity } },
            { new: true }
        );
    }
}