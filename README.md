# 🏋️‍♂️ Gym Management System

Повноцінна система управління спортзалом з мобільним додатком та адмін-панеллю.

## 📱 Особливості

### Мобільний додаток (React Native/Expo)
- ✅ Авторизація користувачів
- ✅ Перегляд та бронювання тренувань
- ✅ Управління абонементами
- ✅ QR-код для входу в зал
- ✅ Профіль користувача з налаштуваннями
- ✅ Анімації та сучасний UI/UX
- ✅ Офлайн функціональність

### Адмін-панель (React/Material-UI)
- ✅ Дашборд зі статистикою
- ✅ Управління користувачами
- ✅ Управління абонементами
- ✅ Управління тренуваннями
- ✅ Експорт даних
- ✅ Темна/світла тема

### Бекенд (Node.js/Express)
- ✅ RESTful API
- ✅ JWT авторизація
- ✅ MongoDB з Mongoose
- ✅ Валідація даних
- ✅ Rate limiting
- ✅ CORS налаштування

## 🚀 Швидкий старт

### Вимоги
- Node.js 18+
- MongoDB
- Expo CLI
- npm або yarn

### Встановлення

1. **Клонування репозиторію**
```bash
git clone <repository-url>
cd gym-management-system
```

2. **Бекенд**
```bash
cd my-app/backend
npm install
npm run dev
```

3. **Мобільний додаток**
```bash
cd my-app
npm install
npm start
```

4. **Адмін-панель**
```bash
cd admin-panel
npm install
npm start
```

## 📁 Структура проекту

```
gym-management-system/
├── my-app/                    # Мобільний додаток
│   ├── app/                   # Екрани додатку
│   ├── components/            # React компоненти
│   ├── context/              # React Context
│   ├── utils/                # Утиліти
│   └── backend/              # Бекенд API
│       ├── controllers/      # Контролери
│       ├── models/           # Mongoose моделі
│       ├── routes/           # API маршрути
│       └── middlewares/      # Middleware
├── admin-panel/              # Адмін-панель
│   ├── src/
│   │   ├── components/       # React компоненти
│   │   ├── pages/           # Сторінки
│   │   └── api/             # API клієнт
└── README.md
```

## 🔧 API Endpoints

### Авторизація
- `POST /api/auth/register` - Реєстрація
- `POST /api/auth/login` - Вхід
- `GET /api/auth/profile` - Профіль
- `PUT /api/auth/profile` - Оновлення профілю

### Абонементи
- `GET /api/memberships` - Список абонементів
- `POST /api/memberships` - Створення абонементу
- `PUT /api/memberships/:id` - Оновлення абонементу
- `DELETE /api/memberships/:id` - Видалення абонементу

### Тренування
- `GET /api/workouts` - Список тренувань
- `POST /api/workouts` - Створення тренування
- `PUT /api/workouts/:id` - Оновлення тренування
- `DELETE /api/workouts/:id` - Видалення тренування
- `POST /api/workouts/:id/book` - Бронювання тренування
- `DELETE /api/workouts/:id/book` - Скасування бронювання

### Статистика
- `GET /api/stats/dashboard` - Статистика дашборду
- `GET /api/stats/memberships` - Статистика абонементів
- `GET /api/stats/workouts` - Статистика тренувань
- `GET /api/stats/users` - Статистика користувачів
- `GET /api/stats/revenue` - Статистика доходів

## 🎨 UI/UX Особливості

### Мобільний додаток
- Сучасний дизайн з картками
- Плавні анімації
- Кольорове кодування типів тренувань
- Інтуїтивна навігація
- Темна/світла тема

### Адмін-панель
- Material-UI компоненти
- Інтерактивні діаграми
- Адаптивний дизайн
- Експорт даних
- Фільтрація та пошук

## 🔒 Безпека

- JWT токени для авторизації
- Хешування паролів з bcrypt
- Валідація вхідних даних
- Rate limiting
- CORS налаштування
- Захист від SQL ін'єкцій

## 📊 База даних

### Моделі
- **User** - Користувачі
- **Membership** - Абонементи
- **Workout** - Тренування

### Зв'язки
- User ↔ Membership (один до одного)
- User ↔ Workout (багато до багато через participants)

## 🚀 Розгортання

### Локальна розробка
```bash
# Бекенд
cd my-app/backend
npm run dev

# Мобільний додаток
cd my-app
npm start

# Адмін-панель
cd admin-panel
npm start
```

### Продакшн
```bash
# Бекенд
npm run build
npm start

# Адмін-панель
npm run build
serve -s build
```

## 🛠️ Технології

### Frontend
- **React Native** - Мобільний додаток
- **Expo** - Фреймворк для React Native
- **React** - Адмін-панель
- **Material-UI** - UI компоненти
- **TypeScript** - Типізація

### Backend
- **Node.js** - Сервер
- **Express** - Web фреймворк
- **MongoDB** - База даних
- **Mongoose** - ODM
- **JWT** - Авторизація
- **bcrypt** - Хешування

### Інструменти
- **nodemon** - Автоперезапуск сервера
- **recharts** - Діаграми
- **react-native-qrcode-svg** - QR коди

## 📈 Статистика проекту

- **5 годин розробки**
- **30+ нових компонентів**
- **15+ API endpoints**
- **Повна CRUD функціональність**
- **Сучасний UI/UX**
- **Анімації та інтерактивність**

## 🎯 Наступні кроки

- [ ] Push сповіщення
- [ ] Платежі онлайн
- [ ] Розширена аналітика
- [ ] Мультимовність
- [ ] PWA версія адмін-панелі
- [ ] Тестування (Jest, Cypress)
- [ ] CI/CD пайплайн

## 📞 Підтримка

Якщо у вас є питання або пропозиції, створіть issue або зверніться до розробника.

## 📄 Ліцензія

MIT License - дивіться файл LICENSE для деталей.

---

**Розроблено з ❤️ для спортзалів України**
