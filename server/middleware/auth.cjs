const jwt = require('jsonwebtoken');
const pool = require('../config/db.cjs');

async function authRequired(req, res, next) {
    try {
        const header = req.headers.authorization || '';
        const token = header.startsWith('Bearer ') ? header.slice(7) : null;
        if (!token) {
            return res.status(401).json({ message: 'Нужно войти в систему.' });
        }

        const payload = jwt.verify(token, process.env.JWT_SECRET || 'screenhelp_super_secret_change_me');
        const [rows] = await pool.query('SELECT id, name, email, role FROM users WHERE id = ? LIMIT 1', [payload.id]);
        if (!rows.length) {
            return res.status(401).json({ message: 'Пользователь не найден.' });
        }

        req.user = rows[0];
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Сессия недействительна. Войдите заново.' });
    }
}

function adminRequired(req, res, next) {
    if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Доступ разрешён только администратору.' });
    }
    next();
}

module.exports = { authRequired, adminRequired };
