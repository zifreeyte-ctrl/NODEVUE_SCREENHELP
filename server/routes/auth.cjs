const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db.cjs');
const { authRequired } = require('../middleware/auth.cjs');

const router = express.Router();

function signToken(user) {
    return jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET || 'screenhelp_super_secret_change_me',
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
}

function publicUser(user) {
    return { id: user.id, name: user.name, email: user.email, role: user.role };
}

router.post('/login', async (req, res, next) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(422).json({ message: 'Введите email и пароль.' });
        }

        const [rows] = await pool.query('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);
        if (!rows.length) {
            return res.status(401).json({ message: 'Неверный email или пароль.' });
        }

        const user = rows[0];
        const ok = await bcrypt.compare(password, user.password);
        if (!ok) {
            return res.status(401).json({ message: 'Неверный email или пароль.' });
        }

        res.json({ token: signToken(user), user: publicUser(user) });
    } catch (error) {
        next(error);
    }
});

router.post('/register', async (req, res, next) => {
    try {
        const { name, email, password, password_confirmation } = req.body;
        if (!name || !email || !password) {
            return res.status(422).json({ message: 'Заполните имя, email и пароль.' });
        }
        if (password.length < 8) {
            return res.status(422).json({ message: 'Пароль должен быть не короче 8 символов.' });
        }
        if (password_confirmation !== undefined && password !== password_confirmation) {
            return res.status(422).json({ message: 'Пароли не совпадают.' });
        }

        const [exists] = await pool.query('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
        if (exists.length) {
            return res.status(409).json({ message: 'Такой email уже зарегистрирован.' });
        }

        const hash = await bcrypt.hash(password, 10);
        const [result] = await pool.query(
            'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
            [name, email, hash, 'user']
        );
        const user = { id: result.insertId, name, email, role: 'user' };
        res.status(201).json({ token: signToken(user), user });
    } catch (error) {
        next(error);
    }
});

router.get('/me', authRequired, (req, res) => {
    res.json({ user: req.user });
});

router.put('/profile', authRequired, async (req, res, next) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email) {
            return res.status(422).json({ message: 'Имя и email обязательны.' });
        }

        const [exists] = await pool.query('SELECT id FROM users WHERE email = ? AND id <> ? LIMIT 1', [email, req.user.id]);
        if (exists.length) {
            return res.status(409).json({ message: 'Этот email уже занят.' });
        }

        if (password) {
            const hash = await bcrypt.hash(password, 10);
            await pool.query('UPDATE users SET name = ?, email = ?, password = ? WHERE id = ?', [name, email, hash, req.user.id]);
        } else {
            await pool.query('UPDATE users SET name = ?, email = ? WHERE id = ?', [name, email, req.user.id]);
        }

        const user = { ...req.user, name, email };
        res.json({ user });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
