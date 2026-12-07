import { usersRepository } from '../repositories/users.repository.js';
import { createHash, isValidPassword } from '../utils/hash.js';
import { generateToken } from '../utils/jwt.js';

class SessionsService {
    async register({ first_name, last_name, email, password }) {
        if (!first_name || !last_name || !email || !password) {
            throw { statusCode: 400, message: 'Faltan campos obligatorios' };
        }

        const normalizedEmail = email.trim().toLowerCase();
        const existingUser = await usersRepository.findByEmail(normalizedEmail);

        if (existingUser) {
            throw { statusCode: 409, message: 'El email ya está registrado' };
        }

        // El registro público siempre asigna 'user' e ignora cualquier 'role' enviado en el body
        return await usersRepository.create({
            first_name: first_name.trim(),
            last_name: last_name.trim(),
            email: normalizedEmail,
            password: createHash(password),
            role: 'user'
        });
    }

    async validateUserCredentials(email, password) {
        if (!email || !password) {
            throw { statusCode: 401, message: 'Credenciales inválidas' };
        }

        const normalizedEmail = email.trim().toLowerCase();
        const user = await usersRepository.findByEmail(normalizedEmail);

        if (!user || !isValidPassword(password, user.password)) {
            throw { statusCode: 401, message: 'Credenciales inválidas' };
        }

        return user;
    }

    async login(user) {
        const tokenPayload = {
            id: user._id || user.id,
            email: user.email,
            role: user.role || 'user'
        };

        const token = generateToken(tokenPayload);
        return { token, user };
    }

    async getCurrentUser(userId) {
        const user = await usersRepository.findById(userId);
        if (!user) {
            throw { statusCode: 404, message: 'Usuario no encontrado' };
        }
        return user;
    }
}

export const sessionsService = new SessionsService();