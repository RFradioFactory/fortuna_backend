// Работа с JWT токенами
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-замените-в-продакшене';
const JWT_EXPIRES = process.env.JWT_EXPIRES || '30d';

// Создаём токен с данными пользователя
function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES });
}

// Проверяем токен и возвращаем payload; бросает ошибку если токен невалиден
function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

module.exports = { signToken, verifyToken };
