import { sessionsService } from '../services/sessions.service.js';
import { UserDTO } from '../dto/user.dto.js';

const COOKIE_NAME = 'currentUser';

const getCookieOptions = () => ({
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 3600000,
    secure: process.env.NODE_ENV === 'production'
});

export const registerUser = async (req, res, next) => {
    try {
        const userDTO = new UserDTO(req.user);
        return res.status(201).json({
            status: 'success',
            payload: userDTO
        });
    } catch (error) {
        next(error);
    }
};

export const loginUser = async (req, res, next) => {
    try {
        const { token, user } = await sessionsService.login(req.user);
        const userDTO = new UserDTO(user);

        res.cookie(COOKIE_NAME, token, getCookieOptions());
        return res.status(200).json({
            status: 'success',
            message: 'Login correcto',
            payload: userDTO
        });
    } catch (error) {
        next(error);
    }
};

export const getCurrentUser = async (req, res, next) => {
    try {
        const user = await sessionsService.getCurrentUser(req.user.id);
        const userDTO = new UserDTO(user);

        return res.status(200).json({
            status: 'success',
            payload: userDTO
        });
    } catch (error) {
        next(error);
    }
};

export const logoutUser = async (req, res) => {
    res.clearCookie(COOKIE_NAME, getCookieOptions());
    return res.status(200).json({ status: 'success', message: 'Sesión cerrada' });
};