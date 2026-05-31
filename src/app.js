// Конфигурация Express-приложения
const express = require('express');
const cors = require('cors');

const userRoutes = require('./routes/user');
const ordersRoutes = require('./routes/orders');
const referencesRoutes = require('./routes/references');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Разрешаем запросы с фронтенда Telegram Mini App
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  methods: ['GET', 'POST', 'OPTIONS'],
}));

app.use(express.json());

// Health check — для проверки работоспособности сервера
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Маршруты API
// /api/user/init, /api/user/update, /api/user/orders
app.use('/api/user', userRoutes);

// /api/order/create
app.use('/api/order', ordersRoutes);

// /api/cities, /api/cargo-types, /api/branches
app.use('/api', referencesRoutes);

// 404 для неизвестных маршрутов
app.use((req, res) => {
  res.status(404).json({ error: `Маршрут не найден: ${req.method} ${req.path}` });
});

// Централизованная обработка ошибок (должна быть последней)
app.use(errorHandler);

module.exports = app;
