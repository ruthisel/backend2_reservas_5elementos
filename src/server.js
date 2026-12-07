import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';

const PORT = process.env.PORT || 8080;

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`[BACKEND2_RESERVAS_5ELEMENTOS] Servidor corriendo en http://localhost:${PORT}`);
    });
});