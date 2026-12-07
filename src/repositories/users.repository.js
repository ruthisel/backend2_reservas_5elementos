import { UserDAO } from '../dao/users.dao.js';

const userDAO = new UserDAO();

export class UserRepository {
    async findById(id) {
        return await userDAO.getById(id);
    }

    async findByEmail(email) {
        return await userDAO.getByEmail(email);
    }

    async create(userData) {
        return await userDAO.create(userData);
    }
}

export const usersRepository = new UserRepository();