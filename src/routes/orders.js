// Маршруты заявок на перевозку
const { Router } = require('express');
const authMiddleware = require('../middleware/auth');
const prisma = require('../prisma');
const { serializeOrder } = require('../utils/serializers');

const router = Router();

// Допустимые статусы заявки
const VALID_DATE_MODES = ['asap', 'pick'];

/**
 * POST /api/order/create
 * Создание новой заявки на перевозку.
 * Требует авторизации.
 */
router.post('/create', authMiddleware, async (req, res, next) => {
  try {
    const { cityFrom, cityTo, cargoType, cargoWeight, dateMode, selectedDate, phone } = req.body;
    const userId = req.user.id;

    // Валидация обязательных полей
    if (!cityFrom || !cityTo || !cargoType || !cargoWeight || !dateMode) {
      return res.status(400).json({ error: 'Заполните все обязательные поля' });
    }

    if (!VALID_DATE_MODES.includes(dateMode)) {
      return res.status(400).json({ error: 'Недопустимое значение dateMode' });
    }

    if (dateMode === 'pick' && !selectedDate) {
      return res.status(400).json({ error: 'Укажите дату отправления' });
    }

    if (cityFrom === cityTo) {
      return res.status(400).json({ error: 'Города отправления и назначения должны различаться' });
    }

    // Проверяем существование города отправления
    const fromCity = await prisma.city.findUnique({ where: { id: cityFrom } });
    if (!fromCity) {
      return res.status(400).json({ error: `Город отправления не найден: ${cityFrom}` });
    }

    // Проверяем существование города назначения
    const toCity = await prisma.city.findUnique({ where: { id: cityTo } });
    if (!toCity) {
      return res.status(400).json({ error: `Город назначения не найден: ${cityTo}` });
    }

    // Проверяем тип груза
    const cargo = await prisma.cargoType.findUnique({ where: { id: cargoType } });
    if (!cargo) {
      return res.status(400).json({ error: `Тип груза не найден: ${cargoType}` });
    }

    // Если телефон передан и в профиле ещё не сохранён — сохраняем
    if (phone && !req.user.profile?.phone) {
      await prisma.userProfile.upsert({
        where: { userId },
        update: { phone },
        create: { userId, phone },
      });
    }

    const order = await prisma.order.create({
      data: {
        userId,
        cityFromId: cityFrom,
        cityToId: cityTo,
        cargoTypeId: cargoType,
        cargoWeight,
        dateMode,
        selectedDate: selectedDate ? new Date(selectedDate) : null,
        phone: phone || null,
        status: 'В обработке',
      },
    });

    res.status(201).json({
      order: serializeOrder(order),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
