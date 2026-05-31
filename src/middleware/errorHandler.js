// Централизованный обработчик ошибок Express
function errorHandler(err, req, res, next) {
  console.error(`[${new Date().toISOString()}] ${req.method} ${req.path}:`, err.message);

  // Ошибки валидации
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }

  // Ошибки Prisma: нарушение уникальности
  if (err.code === 'P2002') {
    return res.status(409).json({ error: 'Запись уже существует' });
  }

  // Ошибки Prisma: запись не найдена
  if (err.code === 'P2025') {
    return res.status(404).json({ error: 'Запись не найдена' });
  }

  // Все остальные ошибки
  const status = err.status || 500;
  const message = process.env.NODE_ENV === 'production'
    ? 'Внутренняя ошибка сервера'
    : err.message;

  res.status(status).json({ error: message });
}

module.exports = errorHandler;
