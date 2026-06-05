# ScreenHelp — Node.js + Vue.js + MySQL

Это версия проекта ScreenHelp, переписанная с Laravel на связку:

- **Node.js 22 + Express** — серверная часть;
- **Vue.js 3 + Vue Router + Vite** — страницы сайта;
- **MySQL** — база данных;
- **JWT + роли** — авторизация и разграничение прав;
- **multer** — загрузка фото с компьютера.

Тема, данные и логика сохранены как в Laravel-проекте: сервис ремонта и продажи мониторов, главная страница, «О нас», «Контакты», таблицы «Мониторы» и «Заявки на ремонт».

## 1. Структура проекта

```text
ScreenHelp_NodeVue/
├── server/                 # Node.js сервер
│   ├── app.cjs             # главный файл запуска сервера
│   ├── routes/             # маршруты API: auth, monitors, repairs
│   ├── middleware/         # авторизация, проверка admin, загрузка файлов
│   ├── config/db.cjs       # подключение к MySQL
│   ├── scripts/setup-db.cjs # создание и заполнение БД
│   └── public/             # картинки, uploads и готовая сборка Vue
├── client/                 # Vue.js приложение
│   ├── src/pages/          # страницы сайта
│   ├── src/router/         # маршруты Vue Router
│   ├── src/services/api.js # подключение к API
│   └── vite.config.js      # сборка Vue в server/public/client
└── database/schema.sql     # SQL-структура БД
```

## 2. Данные для входа

Администратор:

```text
admin@example.com
admin12345
```

Пользователь:

```text
user@example.com
user12345
```

Администратор может добавлять, редактировать и удалять записи. Пользователь может смотреть таблицы и подробный просмотр. Гость таблицы не видит.

## 3. Подготовка MySQL

Проверь, что MySQL запущен:

```bash
sudo systemctl status mysql
```

Если MySQL не установлен:

```bash
sudo apt update
sudo apt install mysql-server -y
sudo systemctl enable mysql
sudo systemctl start mysql
```

## 4. Запуск сервера Node.js

Перейти в папку сервера:

```bash
cd ScreenHelp_NodeVue/server
```

Установить зависимости:

```bash
npm install
```

Создать `.env` из примера:

```bash
cp .env.example .env
```

Открыть настройки:

```bash
nano .env
```

Пример для локального MySQL от root:

```env
PORT=3000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=screenhelp_node_vue
DB_USERNAME=root
DB_PASSWORD=
JWT_SECRET=screenhelp_super_secret_change_me
CLIENT_ORIGIN=http://localhost:5173
```

Создать базу, таблицы и стартовые записи:

```bash
npm run db:setup
```

Запустить сервер:

```bash
npm run dev
```

Сервер будет работать по адресу:

```text
http://127.0.0.1:3000
```

Проверка API:

```text
http://127.0.0.1:3000/api/health
```

## 5. Запуск Vue.js

Во втором терминале перейти в клиент:

```bash
cd ScreenHelp_NodeVue/client
```

Установить зависимости:

```bash
npm install
```

Запустить Vue:

```bash
npm run dev
```

Открыть сайт:

```text
http://127.0.0.1:5173
```

## 6. Проверка таблиц в MySQL

```bash
sudo mysql
```

```sql
USE screenhelp_node_vue;
SHOW TABLES;
SELECT * FROM users;
SELECT * FROM monitors LIMIT 5;
SELECT * FROM repairs LIMIT 5;
EXIT;
```

## 7. Сборка для обычного запуска и хостинга

Когда проект проверен, собрать Vue внутрь сервера:

```bash
cd ScreenHelp_NodeVue/client
npm run build
```

Vite положит готовые файлы в:

```text
server/public/client
```

После этого можно запускать только Node.js сервер:

```bash
cd ../server
npm start
```

Открыть:

```text
http://127.0.0.1:3000
```

## 8. Хостинг

Для хостинга нужны:

```text
server/
database/schema.sql
.htaccess
```

На хостинге нужно:

1. Создать MySQL-базу.
2. Импортировать `database/schema.sql` или выполнить `npm run db:setup`, если хостинг разрешает Node.js-скрипты.
3. В `server/.env` прописать данные базы хостинга.
4. Выполнить локально `cd client && npm run build`.
5. Загрузить папку `server` на хостинг.
6. Настроить запуск Node.js через `app.cjs`.

Файл `.htaccess` добавлен как пример для Passenger-хостинга. В нём нужно заменить путь:

```text
PassengerAppRoot /home/USER/public_html/server
```

на путь к папке проекта на конкретном хостинге.

## 9. Основные команды

```bash
cd server
npm install
cp .env.example .env
npm run db:setup
npm run dev
```

```bash
cd client
npm install
npm run dev
```

Сборка:

```bash
cd client
npm run build
cd ../server
npm start
```
