import passport from 'passport';
import local from 'passport-local';
import jwt from 'passport-jwt';
import { sessionsService } from '../services/sessions.service.js';

const LocalStrategy = local.Strategy;
const JWTStrategy = jwt.Strategy;
const ExtractJWT = jwt.ExtractJwt;

const cookieExtractor = (req) => {
    let token = null;
    if (req && req.cookies) {
        token = req.cookies['currentUser'];
    }
    return token;
};

export const initializePassport = () => {
    passport.use(
        'register',
        new LocalStrategy(
            { usernameField: 'email', passReqToCallback: true },
            async (req, email, password, done) => {
                try {
                    const newUser = await sessionsService.register({
                        ...req.body,
                        email,
                        password
                    });
                    return done(null, newUser);
                } catch (error) {
                    if (error.statusCode) {
                        return done(null, false, { message: error.message });
                    }
                    return done(error);
                }
            }
        )
    );

    passport.use(
        'login',
        new LocalStrategy(
            { usernameField: 'email' },
            async (email, password, done) => {
                try {
                    const user = await sessionsService.validateUserCredentials(email, password);
                    return done(null, user);
                } catch (error) {
                    if (error.statusCode) {
                        return done(null, false, { message: error.message });
                    }
                    return done(error);
                }
            }
        )
    );

    passport.use(
        'current',
        new JWTStrategy(
            {
                jwtFromRequest: ExtractJWT.fromExtractors([cookieExtractor]),
                secretOrKey: process.env.JWT_SECRET || 'secreto_fallback_jwt'
            },
            async (jwt_payload, done) => {
                try {
                    return done(null, jwt_payload);
                } catch (error) {
                    return done(error);
                }
            }
        )
    );
};