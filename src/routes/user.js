// Маршруты пользователя: инициализация и обновление профиля
const { Router } = require('express');
const { validateInitData, parseUserFromInitData } = require('../utils/telegram');
const { signToken } = require('../utils/jwt');
const authMiddleware = require('../middleware/auth');
const prisma = require('../prisma');
const { serializeOrder } = require('../utils/serializers');

const router = Router();

/**
 * POST /api/user/init
 * Инициализация сессии через Telegram initData.
 * Создаёт пользователя если он заходит впервые, иначе возвращает существующего.
 * Возвращает JWT токен и статус пользователя.
 */
router.post('/init', async (req, res, next) => {
  try {
    const { initData } = req.body;

    if (!initData) {
      return res.status(400).json({ error: 'initData обязателен' });
    }

    // Проверяем подпись Telegram (в dev-режиме пропускается)
    const isValid = validateInitData(initData, process.env.BOT_TOKEN);
    if (!isValid) {
      return res.status(401).json({ error: 'Недействительная подпись initData' });
    }

    // Извлекаем данные пользователя из initData
    const tgUser = parseUserFromInitData(initData);
    if (!tgUser || !tgUser.id) {
      return res.status(400).json({ error: 'Не удалось получить данные пользователя' });
    }

    // Создаём или обновляем пользователя, подтягиваем профиль и считаем заявки
    const user = await prisma.user.upsert({
      where: { telegramId: BigInt(tgUser.id) },
      update: {
        // Обновляем Telegram-данные при каждом входе
        username: tgUser.username || null,
        firstName: tgUser.first_name || null,
        lastName: tgUser.last_name || null,
      },
      create: {
        telegramId: BigInt(tgUser.id),
        username: tgUser.username || null,
        firstName: tgUser.first_name || null,
        lastName: tgUser.last_name || null,
      },
      include: {
        profile: true,
        // Берём одну заявку — нам важен только факт её наличия
        orders: { take: 1, select: { id: true } },
      },
    });

    // Новый пользователь — тот, у кого ещё нет ни одной оформленной заявки
    const isNew = user.orders.length === 0;

    const token = signToken({ userId: user.id, telegramId: String(user.telegramId) });

    // Формируем ответ в формате, который ожидает фронтенд
    const userProfile = user.profile
      ? {
          firstName: user.profile.firstName || '',
          lastName: user.profile.lastName || '',
          middleName: user.profile.middleName || '',
          email: user.profile.email || '',
        }
      : undefined;

    res.json({
      userStatus: {
        status: isNew ? 'new' : 'existing',
        userData: {
          id: String(user.id),
          userProfile,
        },
        token,
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/user/update
 * Обновление профиля пользователя (имя, фамилия, отчество, email).
 * Требует авторизации.
 */
router.post('/update', authMiddleware, async (req, res, next) => {
  try {
    const { firstName, lastName, middleName, email } = req.body;
    const userId = req.user.id;

    // Создаём или обновляем профиль (upsert)
    const profile = await prisma.userProfile.upsert({
      where: { userId },
      update: {
        firstName: firstName ?? undefined,
        lastName: lastName ?? undefined,
        middleName: middleName ?? undefined,
        email: email ?? undefined,
      },
      create: {
        userId,
        firstName: firstName || null,
        lastName: lastName || null,
        middleName: middleName || null,
        email: email || null,
      },
    });

    res.json({
      userProfile: {
        firstName: profile.firstName || '',
        lastName: profile.lastName || '',
        middleName: profile.middleName || '',
        email: profile.email || '',
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/user/orders
 * Список заявок текущего пользователя, отсортированных по дате создания.
 * Требует авторизации.
 */
router.get('/orders', authMiddleware, async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ items: orders.map(serializeOrder) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
