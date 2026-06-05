const express = require('express');
const pool = require('../config/db.cjs');
const upload = require('../middleware/upload.cjs');
const { authRequired, adminRequired } = require('../middleware/auth.cjs');

const router = express.Router();

const fields = [
    'Имя_Клиента',
    'Телефон_Клиента',
    'Бренд_Монитора',
    'Модель_Монитора',
    'Описание_Вопроса',
    'Диагностический_Результат',
    'Стоимость_Ремонта',
    'Статус',
    'image_url'
];

const statuses = ['Принят', 'Диагностика', 'Ремонт', 'Готов', 'Выдан'];

function pick(req, names) {
    for (const name of names) {
        if (Object.prototype.hasOwnProperty.call(req.body, name)) {
            return req.body[name];
        }
    }

    return undefined;
}

function uploadedOrBody(req) {
    const data = {};

    const map = {
        'Имя_Клиента': ['client_name', 'Имя_Клиента'],
        'Телефон_Клиента': ['client_phone', 'Телефон_Клиента'],
        'Бренд_Монитора': ['monitor_brand', 'Бренд_Монитора'],
        'Модель_Монитора': ['monitor_model', 'Модель_Монитора'],
        'Описание_Вопроса': ['problem_description', 'Описание_Вопроса'],
        'Диагностический_Результат': ['diagnostic_result', 'Диагностический_Результат'],
        'Стоимость_Ремонта': ['repair_cost', 'Стоимость_Ремонта'],
        'Статус': ['status', 'Статус'],
        image_url: ['image_url']
    };

    for (const [dbField, names] of Object.entries(map)) {
        const value = pick(req, names);

        if (value !== undefined) {
            data[dbField] = value;
        }
    }

    if (req.file) {
        data.image_url = `uploads/${req.file.filename}`;
    }

    return data;
}

function normalizeEmpty(value) {
    if (value === '') {
        return null;
    }

    return value ?? null;
}

function validate(data) {
    const required = [
        'Имя_Клиента',
        'Телефон_Клиента',
        'Бренд_Монитора',
        'Модель_Монитора',
        'Описание_Вопроса',
        'Статус'
    ];

    for (const field of required) {
        if (data[field] === undefined || data[field] === null || String(data[field]).trim() === '') {
            return `Поле «${field.replaceAll('_', ' ')}» обязательно.`;
        }
    }

    if (!statuses.includes(data['Статус'])) {
        return 'Выберите корректный статус.';
    }

    return null;
}

router.get('/', authRequired, async (req, res, next) => {
    try {
        const page = Math.max(Number(req.query.page || 1), 1);
        const limit = Math.min(Math.max(Number(req.query.limit || 10), 1), 50);
        const offset = (page - 1) * limit;

        const where = [];
        const params = [];

        if (req.query.client) {
            where.push('`Имя_Клиента` LIKE ?');
            params.push(`%${req.query.client}%`);
        }

        if (req.query.phone) {
            where.push('`Телефон_Клиента` LIKE ?');
            params.push(`%${req.query.phone}%`);
        }

        if (req.query.status) {
            where.push('`Статус` = ?');
            params.push(req.query.status);
        }

        const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

        const [countRows] = await pool.query(
            `SELECT COUNT(*) AS total FROM repairs ${whereSql}`,
            params
        );

        const [rows] = await pool.query(
            `SELECT * FROM repairs ${whereSql} ORDER BY id DESC LIMIT ? OFFSET ?`,
            [...params, limit, offset]
        );

        const total = countRows[0].total;

        res.json({
            data: rows,
            page,
            limit,
            total,
            lastPage: Math.max(Math.ceil(total / limit), 1)
        });
    } catch (error) {
        next(error);
    }
});

router.get('/:id', authRequired, async (req, res, next) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM repairs WHERE id = ? LIMIT 1',
            [req.params.id]
        );

        if (!rows.length) {
            return res.status(404).json({ message: 'Заявка не найдена.' });
        }

        res.json(rows[0]);
    } catch (error) {
        next(error);
    }
});

router.post('/', authRequired, adminRequired, upload.single('photo'), async (req, res, next) => {
    try {
        const data = uploadedOrBody(req);
        const error = validate(data);

        if (error) {
            return res.status(422).json({ message: error });
        }

        const sql = `
            INSERT INTO repairs
            (
                \`Имя_Клиента\`,
                \`Телефон_Клиента\`,
                \`Бренд_Монитора\`,
                \`Модель_Монитора\`,
                \`Описание_Вопроса\`,
                \`Диагностический_Результат\`,
                \`Стоимость_Ремонта\`,
                \`Статус\`,
                image_url
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const values = fields.map((field) => normalizeEmpty(data[field]));

        const [result] = await pool.query(sql, values);

        const [rows] = await pool.query(
            'SELECT * FROM repairs WHERE id = ?',
            [result.insertId]
        );

        res.status(201).json(rows[0]);
    } catch (error) {
        next(error);
    }
});

router.put('/:id', authRequired, adminRequired, upload.single('photo'), async (req, res, next) => {
    try {
        const [exists] = await pool.query(
            'SELECT * FROM repairs WHERE id = ? LIMIT 1',
            [req.params.id]
        );

        if (!exists.length) {
            return res.status(404).json({ message: 'Заявка не найдена.' });
        }

        const data = {
            ...exists[0],
            ...uploadedOrBody(req)
        };

        const error = validate(data);

        if (error) {
            return res.status(422).json({ message: error });
        }

        const sql = `
            UPDATE repairs SET
                \`Имя_Клиента\` = ?,
                \`Телефон_Клиента\` = ?,
                \`Бренд_Монитора\` = ?,
                \`Модель_Монитора\` = ?,
                \`Описание_Вопроса\` = ?,
                \`Диагностический_Результат\` = ?,
                \`Стоимость_Ремонта\` = ?,
                \`Статус\` = ?,
                image_url = ?
            WHERE id = ?
        `;

        const values = [
            ...fields.map((field) => normalizeEmpty(data[field])),
            req.params.id
        ];

        await pool.query(sql, values);

        const [rows] = await pool.query(
            'SELECT * FROM repairs WHERE id = ?',
            [req.params.id]
        );

        res.json(rows[0]);
    } catch (error) {
        next(error);
    }
});

router.delete('/:id', authRequired, adminRequired, async (req, res, next) => {
    try {
        const [result] = await pool.query(
            'DELETE FROM repairs WHERE id = ?',
            [req.params.id]
        );

        if (!result.affectedRows) {
            return res.status(404).json({ message: 'Заявка не найдена.' });
        }

        res.json({ message: 'Заявка удалена.' });
    } catch (error) {
        next(error);
    }
});

module.exports = router;