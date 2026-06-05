const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth.cjs');
const monitorRoutes = require('./routes/monitors.cjs');
const repairRoutes = require('./routes/repairs.cjs');

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(cors({
    origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : true,
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/images', express.static(path.join(__dirname, 'public', 'images')));
app.use('/uploads', express.static(path.join(__dirname, 'public', 'uploads')));
app.use('/css', express.static(path.join(__dirname, 'public', 'css')));

app.get('/api/health', (_req, res) => res.json({ status: 'ok', project: 'ScreenHelp Node.js + Vue.js' }));
app.use('/api/auth', authRoutes);
app.use('/api/monitors', monitorRoutes);
app.use('/api/repairs', repairRoutes);

app.use(express.static(path.join(__dirname, 'public', 'client')));
app.get('*', (req, res) => {
    const indexPath = path.join(__dirname, 'public', 'client', 'index.html');
    res.sendFile(indexPath, (error) => {
        if (error) {
            res.status(404).send('Vue-сборка не найдена. Выполните: cd client && npm run build');
        }
    });
});

app.use((error, _req, res, _next) => {
    logger.error({
        message: error.message,
        stack: error.stack,
        url: _req.originalUrl,
        method: _req.method
    });
    res.status(error.status || 500).json({
        message: error.message || 'Внутренняя ошибка сервера.'
    });
});

app.listen(PORT, () => {
    console.log(`ScreenHelp server: http://127.0.0.1:${PORT}`);
});
