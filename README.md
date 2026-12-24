# Digital SysAdmin Portfolio

Современный персональный сайт-портфолио с админ-панелью для Комрона Жураева - системного администратора, специализирующегося на сетях, информационной безопасности и автоматизации.

## ✨ Возможности

### Публичная часть
- 🏠 **Главная страница** с эффектом терминала
- 👤 **Обо мне** - информация о навыках и опыте
- 📁 **Проекты** - галерея выполненных проектов
- 🏆 **Сертификаты** - отображение сертификатов с модальным окном
- 💬 **Контакты** - форма обратной связи

### Админ-панель
- 🔐 **Авторизация** с защищенными сессиями
- ✏️ **Редактирование** раздела "Обо мне"
- 📝 **Управление проектами** - CRUD операции
- 🖼️ **Загрузка сертификатов** - через файловую систему
- 📰 **Управление постами** - для будущего блога
- 💌 **Просмотр сообщений** из формы обратной связи

## 🚀 Установка и запуск

### Требования
- Node.js (v14 или выше)
- npm

### Установка

1. Клонируйте репозиторий или распакуйте архив
2. Установите зависимости:

```bash
npm install
```

3. Запустите сервер:

```bash
npm start
```

Или в режиме разработки с автоперезагрузкой:

```bash
npm run dev
```

4. Откройте браузер и перейдите по адресу:

```
http://localhost:3000
```

5. Войдите в админ-панель:

```
http://localhost:3000/auth/admin/login
```

**Создание первого администратора:**

Проект **не создаёт** пользователя `admin` автоматически из соображений безопасности. Перед первым входом выполните из корня проекта (заменив пароль на свой):

```powershell
node -e "require('dotenv').config();const bcrypt=require('bcrypt');const {sequelize}=require('./config/database');const {User}=require('./models');(async()=>{await sequelize.authenticate();const username='admin';const password='ChangeMe123!';const exists=await User.findOne({where:{username}});if(exists){console.log('User already exists');process.exit(0);}const hash=await bcrypt.hash(password,10);await User.create({username,password:hash,role:'admin'});console.log('Admin created:',username,'/',password);process.exit(0);})().catch(e=>{console.error(e);process.exit(1);});"
```

⚠️ **Важно:** После первого входа измените пароль администратора для безопасности! Остальных пользователей можно создавать через `/admin/users`.

## 📂 Структура проекта

```
DigitalSysAdmin/
├── server.js                 # Точка входа приложения
├── package.json              # Зависимости проекта
├── .env                      # Переменные окружения
├── /config                   # Конфигурация БД и сессий
│   └── database.js
├── /models                   # Модели Sequelize
│   ├── User.js
│   ├── About.js
│   ├── Project.js
│   ├── Certificate.js
│   ├── Post.js
│   └── ContactMessage.js
├── /controllers              # Контроллеры для обработки запросов
│   ├── siteController.js
│   ├── adminController.js
│   ├── authController.js
│   └── contactController.js
├── /routes                   # Маршруты Express
│   ├── site.js
│   ├── admin.js
│   ├── auth.js
│   └── contact.js
├── /views                    # EJS шаблоны
│   ├── /partials
│   ├── index.ejs
│   ├── about.ejs
│   ├── projects.ejs
│   ├── certificates.ejs
│   ├── contact.ejs
│   └── /admin
├── /public                   # Статические файлы
│   ├── /css
│   ├── /js
│   ├── /images
│   └── /uploads
└── /data                     # База данных SQLite
    └── database.sqlite
```

## 🛠️ Технологии

- **Backend:**
  - Node.js + Express
  - Sequelize ORM
  - SQLite
  - bcrypt для хеширования паролей
  - express-session для сессий
  - multer для загрузки файлов

- **Frontend:**
  - EJS шаблонизатор
  - Vanilla JavaScript
  - CSS3 с кастомными анимациями

- **База данных:**
  - SQLite (легко мигрировать на PostgreSQL)

## 🎨 Дизайн

- **Темная тема:** Фон `#0d1117`, текст `#c9d1d9`, акценты `#00ff99`
- **Шрифт:** Fira Code / Roboto Mono
- **Стиль:** Минималистичный терминальный дизайн
- **Анимации:** Плавное появление, hover-эффекты, "набор текста"

## 📝 Использование админ-панели

### Редактирование "Обо мне"
1. Перейдите в `/admin/about`
2. Измените текст, навыки и аватар
3. Нажмите "Update About"

### Добавление проекта
1. Перейдите в `/admin/projects`
2. Нажмите "Add Project"
3. Заполните форму (название, описание, технологии, ссылки)
4. Сохраните проект

### Загрузка сертификата
1. Перейдите в `/admin/certificates`
2. Нажмите "Upload Certificate"
3. Выберите изображение (PNG, JPG, PDF)
4. Заполните информацию и загрузите

### Создание поста
1. Перейдите в `/admin/posts`
2. Нажмите "Create Post"
3. Заполните заголовок, текст
4. Включите "Publish Post" для публикации
5. Сохраните

## 🔧 Настройка

### Изменение порта
Отредактируйте файл `.env`:

```env
PORT=3000
```

### Настройка сессий
Измените секретный ключ в `.env`:

```env
SESSION_SECRET=your-secret-key-here
```

### Смена темы
Файл стилей: `public/css/style.css`
Переменные цветов в `:root`:

```css
:root {
    --bg-primary: #0d1117;
    --accent: #00ff99;
    /* ... */
}
```

## 📧 Контактная форма

Сообщения из контактной формы сохраняются в базу данных и доступны в админ-панели: `/admin/messages`

Для настройки отправки на email, отредактируйте `controllers/contactController.js` и настройте nodemailer.

## 🚢 Деплой

### На локальном сервере
1. Установите Node.js на сервер
2. Загрузите проект
3. Установите зависимости: `npm install`
4. Настройте переменные окружения
5. Запустите: `npm start`

### На хостинге
- Используйте процесс-менеджер (PM2): `pm2 start server.js`
- Настройте reverse proxy (nginx)
- Используйте SSL для безопасности

## 📄 Лицензия

ISC

## 👤 Автор

**Комрон Жураев**
- System Administrator & Security Enthusiast

---

Сделано с ❤️ для Digital SysAdmin




