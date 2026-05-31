// Утилиты для работы с Telegram Mini App
const crypto = require('crypto');

/**
 * Проверяем подпись initData от Telegram.
 * Документация: https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
 *
 * В режиме разработки (BOT_TOKEN не задан или равен "test") проверка пропускается.
 */
function validateInitData(initData, botToken) {
  if (!botToken || botToken === 'test') return true;

  const params = new URLSearchParams(initData);
  const receivedHash = params.get('hash');
  if (!receivedHash) return false;

  params.delete('hash');

  // Строка для проверки: все поля отсортированы по имени, разделены переводом строки
  const dataCheckString = Array.from(params.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');

  // Секретный ключ: HMAC-SHA256("WebAppData", botToken)
  const secretKey = crypto
    .createHmac('sha256', 'WebAppData')
    .update(botToken)
    .digest();

  const expectedHash = crypto
    .createHmac('sha256', secretKey)
    .update(dataCheckString)
    .digest('hex');

  return receivedHash === expectedHash;
}

/**
 * Извлекаем данные пользователя из initData.
 * Возвращает объект { id, first_name, last_name, username, ... } или null.
 */
function parseUserFromInitData(initData) {
  try {
    const params = new URLSearchParams(initData);
    const userStr = params.get('user');
    if (!userStr) return null;
    return JSON.parse(userStr);
  } catch {
    return null;
  }
}

module.exports = { validateInitData, parseUserFromInitData };
