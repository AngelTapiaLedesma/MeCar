const express = require('express');
const cors = require('cors');
const { getConnection, sql } = require('./db');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

// Middlewares: Para que la API entienda JSON y acepte peticiones de tu futuro frontend
app.use(cors());
app.use(express.json());

// Endpoint de prueba
app.get('/', (req, res) => {
    res.send('API del Gestor Mecánico funcionando al 100% 🚗🔧');
});

// Health check para Docker / monitoreo
app.get('/health', async (req, res) => {
    try {
        const pool = await getConnection();
        await pool.request().query('SELECT 1');
        res.json({ status: 'ok', database: 'connected', timestamp: new Date().toISOString() });
    } catch (error) {
        res.status(503).json({ status: 'error', database: 'disconnected', error: error.message, timestamp: new Date().toISOString() });
    }
});

// Rutas
app.use(require('./routes/clientes.routes'));
app.use(require('./routes/vehiculos.routes'));
app.use(require('./routes/historial.routes'));
app.use(require('./routes/recordatorios.routes'));
app.use(require('./routes/catalogo.routes')); // NUEVO: catálogo de servicios
app.use(require('./routes/categorias.routes')); // NUEVO: categorías de recordatorios

// Levantar el servidor y comprobar la base de datos
app.listen(port, async () => {
    console.log(`[Servidor] Corriendo en http://localhost:${port}`);

    try {
        const db = await getConnection();
        if (db) {
            console.log('[Base de Datos] ¡Conexión a SQL Server exitosa! 🚀');
        }
    } catch (error) {
        console.error('[Base de Datos] No se pudo conectar al iniciar:', error.message);
    }
});