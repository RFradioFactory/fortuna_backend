// Точка входа: запуск HTTP-сервера
require('dotenv').config();
const app = require('./src/app');
const prisma = require('./src/prisma');

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    // Проверяем подключение к БД перед стартом
    await prisma.$connect();
    console.log('Подключение к БД установлено');

    app.listen(PORT, () => {
      console.log(`Сервер запущен на порту ${PORT} (${process.env.NODE_ENV || 'development'})`);
    });
  } catch (err) {
    console.error('Не удалось запустить сервер:', err);
    process.exit(1);
  }
}

// Graceful shutdown: закрываем соединение с БД при остановке
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  console.log('Соединение с БД закрыто');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

start();
