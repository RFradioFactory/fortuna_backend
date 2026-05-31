// Интеграционные тесты API Fortuna Express
// Используют реальную БД (тестовую схему) через Supertest
require('dotenv').config();

const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/prisma');

// Тестовый Telegram ID — не пересекается с реальными данными
const TEST_TG_ID = 77700000001;

// Формируем initData с тестовым пользователем
const makeInitData = (tgId = TEST_TG_ID) =>
  `user=%7B%22id%22%3A${tgId}%2C%22first_name%22%3A%22Test%22%2C%22last_name%22%3A%22User%22%2C%22username%22%3A%22testuser%22%7D&auth_date=1717000000&hash=test`;

let authToken = '';   // JWT-токен, получаемый при init
let userId = '';      // ID пользователя в БД

// ─── Подготовка ─────────────────────────────────────────────────────────────

// Вспомогательная функция очистки тестового пользователя (соблюдает порядок FK)
async function cleanupTestUser() {
  const user = await prisma.user.findUnique({ where: { telegramId: BigInt(TEST_TG_ID) } });
  if (user) {
    await prisma.order.deleteMany({ where: { userId: user.id } });
    await prisma.userProfile.deleteMany({ where: { userId: user.id } });
    await prisma.user.delete({ where: { id: user.id } });
  }
}

beforeAll(async () => {
  // Удаляем тестового пользователя если остался с прошлого запуска
  await cleanupTestUser();
});

afterAll(async () => {
  // Чистим тестовые данные после всех тестов
  await cleanupTestUser();
  await prisma.$disconnect();
});

// ─── /health ────────────────────────────────────────────────────────────────

describe('GET /health', () => {
  it('возвращает статус ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.timestamp).toBeDefined();
  });
});

// ─── POST /api/user/init ─────────────────────────────────────────────────────

describe('POST /api/user/init', () => {
  it('создаёт нового пользователя со статусом new', async () => {
    const res = await request(app)
      .post('/api/user/init')
      .send({ initData: makeInitData() });

    expect(res.status).toBe(200);
    expect(res.body.userStatus.status).toBe('new');
    expect(res.body.userStatus.token).toBeDefined();
    expect(res.body.userStatus.userData.id).toBeDefined();

    // Сохраняем токен для следующих тестов
    authToken = res.body.userStatus.token;
    userId = res.body.userStatus.userData.id;
  });

  it('повторный вход без заявок всё ещё возвращает new', async () => {
    const res = await request(app)
      .post('/api/user/init')
      .send({ initData: makeInitData() });

    expect(res.status).toBe(200);
    // Статус остаётся new пока не будет оформлена первая заявка
    expect(res.body.userStatus.status).toBe('new');
  });

  it('после первой заявки возвращает статус existing', async () => {
    // Создаём заявку от имени тестового пользователя
    await request(app)
      .post('/api/order/create')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        cityFrom: 'msc', cityTo: 'spb', cargoType: 'standard',
        cargoWeight: '100 кг', dateMode: 'asap',
      });

    // Следующий init должен вернуть existing
    const res = await request(app)
      .post('/api/user/init')
      .send({ initData: makeInitData() });

    expect(res.status).toBe(200);
    expect(res.body.userStatus.status).toBe('existing');
  });

  it('без initData возвращает 400', async () => {
    const res = await request(app)
      .post('/api/user/init')
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });
});

// ─── POST /api/user/update ───────────────────────────────────────────────────

describe('POST /api/user/update', () => {
  it('обновляет профиль авторизованного пользователя', async () => {
    const res = await request(app)
      .post('/api/user/update')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        firstName: 'Иван',
        lastName: 'Петров',
        middleName: 'Сергеевич',
        email: 'ivan@test.ru',
      });

    expect(res.status).toBe(200);
    expect(res.body.userProfile.firstName).toBe('Иван');
    expect(res.body.userProfile.email).toBe('ivan@test.ru');
  });

  it('без токена возвращает 401', async () => {
    const res = await request(app)
      .post('/api/user/update')
      .send({ firstName: 'Хакер' });

    expect(res.status).toBe(401);
  });
});

// ─── Справочники ─────────────────────────────────────────────────────────────

describe('GET /api/cities', () => {
  it('возвращает список городов', async () => {
    const res = await request(app).get('/api/cities');

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.items)).toBe(true);
    expect(res.body.items.length).toBeGreaterThan(0);

    // Проверяем структуру элемента
    const city = res.body.items[0];
    expect(city.id).toBeDefined();
    expect(city.name).toBeDefined();
  });
});

describe('GET /api/cargo-types', () => {
  it('возвращает 4 типа груза', async () => {
    const res = await request(app).get('/api/cargo-types');

    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(4);

    const ids = res.body.items.map(c => c.id);
    expect(ids).toContain('standard');
    expect(ids).toContain('pallets');
    expect(ids).toContain('docs');
    expect(ids).toContain('other');
  });
});

describe('GET /api/branches', () => {
  it('возвращает список филиалов с координатами', async () => {
    const res = await request(app).get('/api/branches');

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.items)).toBe(true);
    expect(res.body.items.length).toBeGreaterThan(0);

    // Проверяем структуру (нужна для карты в фронтенде)
    const branch = res.body.items[0];
    expect(branch.coordinates.lat).toBeDefined();
    expect(branch.coordinates.lng).toBeDefined();
    expect(branch.phone).toBeDefined();
  });
});

// ─── POST /api/order/create ──────────────────────────────────────────────────

describe('POST /api/order/create', () => {
  it('создаёт заявку с конкретной датой (dateMode=pick)', async () => {
    const res = await request(app)
      .post('/api/order/create')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        cityFrom: 'msc',
        cityTo: 'spb',
        cargoType: 'standard',
        cargoWeight: '500 кг',
        dateMode: 'pick',
        selectedDate: '2026-07-01T00:00:00.000Z',
        phone: '+79001234567',
      });

    expect(res.status).toBe(201);
    expect(res.body.order.id).toBeDefined();
    expect(res.body.order.cityFrom).toBe('msc');
    expect(res.body.order.cityTo).toBe('spb');
    expect(res.body.order.status).toBe('В обработке');
    expect(res.body.order.selectedDate).toBe('2026-07-01T00:00:00.000Z');
  });

  it('создаёт заявку "как можно скорее" (dateMode=asap)', async () => {
    const res = await request(app)
      .post('/api/order/create')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        cityFrom: 'ekb',
        cityTo: 'nsk',
        cargoType: 'pallets',
        cargoWeight: '8 паллет',
        dateMode: 'asap',
        phone: '+79001234567',
      });

    expect(res.status).toBe(201);
    expect(res.body.order.dateMode).toBe('asap');
    expect(res.body.order.selectedDate).toBeNull();
  });

  it('отклоняет совпадающие города (cityFrom === cityTo)', async () => {
    const res = await request(app)
      .post('/api/order/create')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        cityFrom: 'msc',
        cityTo: 'msc',
        cargoType: 'standard',
        cargoWeight: '100 кг',
        dateMode: 'asap',
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  it('отклоняет dateMode=pick без даты', async () => {
    const res = await request(app)
      .post('/api/order/create')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        cityFrom: 'msc',
        cityTo: 'spb',
        cargoType: 'standard',
        cargoWeight: '100 кг',
        dateMode: 'pick',
        // selectedDate намеренно не передаём
      });

    expect(res.status).toBe(400);
  });

  it('отклоняет несуществующий город', async () => {
    const res = await request(app)
      .post('/api/order/create')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        cityFrom: 'neverexist',
        cityTo: 'spb',
        cargoType: 'standard',
        cargoWeight: '100 кг',
        dateMode: 'asap',
      });

    expect(res.status).toBe(400);
  });

  it('без токена возвращает 401', async () => {
    const res = await request(app)
      .post('/api/order/create')
      .send({
        cityFrom: 'msc',
        cityTo: 'spb',
        cargoType: 'standard',
        cargoWeight: '100 кг',
        dateMode: 'asap',
      });

    expect(res.status).toBe(401);
  });
});

// ─── GET /api/user/orders ────────────────────────────────────────────────────

describe('GET /api/user/orders', () => {
  it('возвращает заявки только текущего пользователя', async () => {
    const res = await request(app)
      .get('/api/user/orders')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.items)).toBe(true);

    // Все заявки должны иметь правильную структуру
    res.body.items.forEach(order => {
      expect(order.id).toBeDefined();
      expect(order.cityFrom).toBeDefined();
      expect(order.cityTo).toBeDefined();
      expect(order.status).toBeDefined();
      expect(order.createdAt).toBeDefined();
    });
  });

  it('без токена возвращает 401', async () => {
    const res = await request(app).get('/api/user/orders');
    expect(res.status).toBe(401);
  });
});

// ─── 404 ──────────────────────────────────────────────────────────────────────

describe('Несуществующий маршрут', () => {
  it('возвращает 404 с описанием', async () => {
    const res = await request(app).get('/api/nonexistent');
    expect(res.status).toBe(404);
    expect(res.body.error).toBeDefined();
  });
});
