const express = require('express');
const pool = require('../config/db.cjs');
const upload = require('../middleware/upload.cjs');
const { authRequired, adminRequired } = require('../middleware/auth.cjs');

const router = express.Router();

const fields = [
    'Бренд',
    'Модель',
    'Диагональ',
    'Резолюция',
    'Тип_Матрицы',
    'Частота_Обновления',
    'Цена',
    'Количество',
    'image_url'
];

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
        'Бренд': ['brand', 'Бренд'],
        'Модель': ['model', 'Модель'],
        'Диагональ': ['diagonal', 'Диагональ'],
        'Резолюция': ['resolution', 'Резолюция'],
        'Тип_Матрицы': ['panel_type', 'Тип_Матрицы'],
        'Частота_Обновления': ['refresh_rate', 'Частота_Обновления'],
        'Цена': ['price', 'Цена'],
        'Количество': ['quantity', 'Количество'],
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
        'Бренд',
        'Модель',
        'Диагональ',
        'Резолюция',
        'Тип_Матрицы',
        'Частота_Обновления',
        'Цена',
        'Количество'
    ];

    for (const field of required) {
        if (data[field] === undefined || data[field] === null || String(data[field]).trim() === '') {
            return `Поле «${field.replaceAll('_', ' ')}» обязательно.`;
        }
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

        if (req.query.brand) {
            where.push('`Бренд` LIKE ?');
            params.push(`%${req.query.brand}%`);
        }

        if (req.query.model) {
            where.push('`Модель` LIKE ?');
            params.push(`%${req.query.model}%`);
        }

        const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

        const [countRows] = await pool.query(
            `SELECT COUNT(*) AS total FROM monitors ${whereSql}`,
            params
        );

        const [rows] = await pool.query(
            `SELECT * FROM monitors ${whereSql} ORDER BY id DESC LIMIT ? OFFSET ?`,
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
            'SELECT * FROM monitors WHERE id = ? LIMIT 1',
            [req.params.id]
        );

        if (!rows.length) {
            return res.status(404).json({ message: 'Монитор не найден.' });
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
            INSERT INTO monitors
            (
                \`Бренд\`,
                \`Модель\`,
                \`Диагональ\`,
                \`Резолюция\`,
                \`Тип_Матрицы\`,
                \`Частота_Обновления\`,
                \`Цена\`,
                \`Количество\`,
                image_url
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const values = fields.map((field) => normalizeEmpty(data[field]));

        const [result] = await pool.query(sql, values);

        const [rows] = await pool.query(
            'SELECT * FROM monitors WHERE id = ?',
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
            'SELECT * FROM monitors WHERE id = ? LIMIT 1',
            [req.params.id]
        );

        if (!exists.length) {
            return res.status(404).json({ message: 'Монитор не найден.' });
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
            UPDATE monitors SET
                \`Бренд\` = ?,
                \`Модель\` = ?,
                \`Диагональ\` = ?,
                \`Резолюция\` = ?,
                \`Тип_Матрицы\` = ?,
                \`Частота_Обновления\` = ?,
                \`Цена\` = ?,
                \`Количество\` = ?,
                image_url = ?
            WHERE id = ?
        `;

        const values = [
            ...fields.map((field) => normalizeEmpty(data[field])),
            req.params.id
        ];

        await pool.query(sql, values);

        const [rows] = await pool.query(
            'SELECT * FROM monitors WHERE id = ?',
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
            'DELETE FROM monitors WHERE id = ?',
            [req.params.id]
        );

        if (!result.affectedRows) {
            return res.status(404).json({ message: 'Монитор не найден.' });
        }

        res.json({ message: 'Монитор удалён.' });
    } catch (error) {
        next(error);
    }
});

module.exports = router;