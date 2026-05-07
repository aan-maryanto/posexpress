const db = require('../config/Db');

const logActivity = async (req, res, next) => {
    // Skip logging for static files or favicon to avoid noise
    if (req.path.startsWith('/public') || req.path.startsWith('/auth') || req.path === '/favicon.ico') {
        return next();
    }

    const userId = req.user ? req.user.id : null; // Asumsi req.user diset oleh auth middleware, jika tidak ada maka null
    const endpoint = req.originalUrl;
    const method = req.method;
    const parameters = { ...req.query, ...req.params }; // Gabung query dan params sebagai JSON
    const body = req.body || {}; // Body request, kosong jika tidak ada
    const ipAddress = req.ip || req.connection.remoteAddress || req.socket.remoteAddress;

    try {
        await db.none(
            'INSERT INTO application_logs (user_id, endpoint, method, parameters, body, ip_address) VALUES ($1, $2, $3, $4, $5, $6)',
            [userId, endpoint, method, JSON.stringify(parameters), JSON.stringify(body), ipAddress]
        );
    } catch (error) {
        console.error('Error logging activity:', error);
        // Jangan hentikan request jika log gagal
    }

    next();
};

module.exports = logActivity;