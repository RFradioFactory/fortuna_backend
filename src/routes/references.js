// Справочные данные: города, типы груза, филиалы (публичные, без авторизации)
const { Router } = require('express');
const prisma = require('../prisma');

const router = Router();

/**
 * GET /api/cities
 * Список всех городов для выбора маршрута.
 */
router.get('/cities', async (req, res, next) => {
  try {
    const cities = await prisma.city.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, region: true },
    });

    res.json({ items: cities });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/cargo-types
 * Список типов груза.
 */
router.get('/cargo-types', async (req, res, next) => {
  try {
    const types = await prisma.cargoType.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, description: true },
    });

    res.json({ items: types });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/branches
 * Список филиалов компании с контактными данными и координатами.
 */
router.get('/branches', async (req, res, next) => {
  try {
    const branches = await prisma.branch.findMany({
      orderBy: { name: 'asc' },
    });

    // Преобразуем плоские lat/lng в объект coordinates (формат фронтенда)
    const items = branches.map((b) => ({
      id: b.id,
      name: b.name,
      address: b.address,
      phone: b.phone,
      email: b.email,
      coordinates: { lat: b.lat, lng: b.lng },
    }));

    res.json({ items });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
