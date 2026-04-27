# Сначала собираем проект на Node.js
FROM node:20 as build-stage
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Потом берем быстрый сервер Nginx, чтобы отдавать готовые файлы
FROM nginx:stable-alpine
COPY --from=build-stage /app/dist /usr/share/nginx/html
# Копируем конфиг для Nginx (чтобы роутинг React работал)
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]