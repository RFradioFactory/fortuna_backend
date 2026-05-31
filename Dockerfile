FROM node:20-alpine

WORKDIR /app

# Копируем манифесты и устанавливаем зависимости
# (включая devDependencies — нужен prisma CLI для миграций)
COPY package*.json ./
RUN npm ci

# Генерируем Prisma Client под целевую платформу контейнера
COPY prisma ./prisma/
RUN npx prisma generate

# Копируем исходный код
COPY src ./src/
COPY server.js ./

EXPOSE 3000

# При старте: применяем миграции, затем запускаем сервер
CMD ["sh", "-c", "npx prisma migrate deploy && node server.js"]
