// Общие функции сериализации моделей в формат фронтенда

/**
 * Приводит заявку из Prisma-модели к формату, ожидаемому фронтендом.
 * Преобразует числовой id в строку и раскрывает составные поля.
 */
function serializeOrder(order) {
  return {
    id: String(order.id),
    cityFrom: order.cityFromId,
    cityTo: order.cityToId,
    cargoType: order.cargoTypeId,
    cargoWeight: order.cargoWeight,
    dateMode: order.dateMode,
    selectedDate: order.selectedDate ? order.selectedDate.toISOString() : null,
    status: order.status,
    createdAt: order.createdAt.toISOString(),
  };
}

module.exports = { serializeOrder };
