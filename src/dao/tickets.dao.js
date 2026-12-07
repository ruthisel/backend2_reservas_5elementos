import mongoose from 'mongoose';
import { TicketModel } from '../models/Ticket.js';

export class TicketDAO {
    async create(data) {
        return await TicketModel.create(data);
    }

    async getById(id) {
        return await TicketModel.findById(id)
            .populate('event')
            .populate('user');
    }

    async getActiveByUserAndEvent(userId, eventId) {
        return await TicketModel.findOne({
            user: userId,
            event: eventId,
            status: { $ne: 'cancelled' }
        });
    }

    async countOccupiedSpots(eventId) {
        const objectId = new mongoose.Types.ObjectId(eventId);
        const result = await TicketModel.aggregate([
            { $match: { event: objectId, status: { $ne: 'cancelled' } } },
            { $group: { _id: null, total: { $sum: '$quantity' } } }
        ]);
        return result.length > 0 ? result[0].total : 0;
    }

    async getByUser(userId) {
        return await TicketModel.find({ user: userId })
            .populate('event')
            .sort({ createdAt: -1 });
    }

    async getByEvent(eventId) {
        return await TicketModel.find({ event: eventId, status: { $ne: 'cancelled' } })
            .populate('user')
            .sort({ createdAt: -1 });
    }

    async update(id, data) {
        return await TicketModel.findByIdAndUpdate(id, data, { new: true })
            .populate('event')
            .populate('user');
    }
}