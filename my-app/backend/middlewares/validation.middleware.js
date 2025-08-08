// ===== Валідація користувача =====
export const validateUser = (req, res, next) => {
  const { name, phone, email, password } = req.body;
  const errors = [];

  // Валідація імені
  if (!name || name.trim().length < 2) {
    errors.push('Ім\'я повинно містити мінімум 2 символи');
  }

  // Валідація телефону
  if (!phone || !/^\+?[0-9]{10,15}$/.test(phone.replace(/\s/g, ''))) {
    errors.push('Невірний формат телефону');
  }

  // Валідація email (якщо надано)
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push('Невірний формат email');
  }

  // Валідація пароля (для реєстрації)
  if (req.path === '/register' && (!password || password.length < 6)) {
    errors.push('Пароль повинен містити мінімум 6 символів');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      message: 'Помилка валідації',
      errors
    });
  }

  next();
};

// ===== Валідація абонементу =====
export const validateMembership = (req, res, next) => {
  const { name, price, durationDays, visits, description } = req.body;
  const errors = [];

  // Валідація назви
  if (!name || name.trim().length < 3) {
    errors.push('Назва абонементу повинна містити мінімум 3 символи');
  }

  // Валідація ціни
  if (price === undefined || price === null || price < 0) {
    errors.push('Ціна повинна бути не менше 0');
  }

  // Валідація тривалості
  if (!durationDays || durationDays < 1) {
    errors.push('Тривалість повинна бути не менше 1 дня');
  }

  // Валідація відвідувань (опціонально)
  if (visits !== undefined && visits !== null && visits < 0) {
    errors.push('Кількість відвідувань повинна бути не менше 0');
  }

  // Валідація опису (опціонально)
  if (description && description.length > 500) {
    errors.push('Опис не повинен перевищувати 500 символів');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      message: 'Помилка валідації абонементу',
      errors
    });
  }

  next();
};

// ===== Валідація тренування =====
export const validateWorkout = (req, res, next) => {
  const { title, type, coach, date, duration, maxParticipants, price, location, equipment, difficulty } = req.body;
  const errors = [];

  // Валідація назви
  if (!title || title.trim().length < 3) {
    errors.push('Назва тренування повинна містити мінімум 3 символи');
  }

  // Валідація типу
  const validTypes = ['cardio', 'strength', 'functional', 'yoga', 'pilates', 'boxing', 'swimming'];
  if (!type || !validTypes.includes(type)) {
    errors.push('Невірний тип тренування');
  }

  // Валідація тренера
  if (!coach || coach.trim().length < 2) {
    errors.push('Ім\'я тренера повинно містити мінімум 2 символи');
  }

  // Валідація дати
  if (!date || isNaN(new Date(date).getTime())) {
    errors.push('Невірна дата тренування');
  } else {
    const workoutDate = new Date(date);
    const now = new Date();
    if (workoutDate < now) {
      errors.push('Дата тренування не може бути в минулому');
    }
  }

  // Валідація тривалості
  if (!duration || duration < 15 || duration > 180) {
    errors.push('Тривалість повинна бути від 15 до 180 хвилин');
  }

  // Валідація максимальної кількості учасників
  if (!maxParticipants || maxParticipants < 1 || maxParticipants > 50) {
    errors.push('Максимальна кількість учасників повинна бути від 1 до 50');
  }

  // Валідація ціни (опціонально)
  if (price !== undefined && (price < 0 || price > 10000)) {
    errors.push('Ціна повинна бути від 0 до 10000 грн');
  }

  // Валідація місця проведення (опціонально)
  if (location && location.length > 100) {
    errors.push('Місце проведення не повинно перевищувати 100 символів');
  }

  // Валідація обладнання (опціонально)
  if (equipment && Array.isArray(equipment)) {
    equipment.forEach((item, index) => {
      if (!item || item.trim().length === 0) {
        errors.push(`Обладнання ${index + 1} не може бути порожнім`);
      }
    });
  }

  // Валідація складності
  const validDifficulties = ['beginner', 'intermediate', 'advanced'];
  if (difficulty && !validDifficulties.includes(difficulty)) {
    errors.push('Невірний рівень складності');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      message: 'Помилка валідації тренування',
      errors
    });
  }

  next();
};

// ===== Валідація ID =====
export const validateId = (req, res, next) => {
  const { id } = req.params;
  
  if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
    return res.status(400).json({
      message: 'Невірний формат ID'
    });
  }

  next();
};

// ===== Валідація пагінації =====
export const validatePagination = (req, res, next) => {
  const { page, limit } = req.query;
  const errors = [];

  if (page && (isNaN(page) || parseInt(page) < 1)) {
    errors.push('Номер сторінки повинен бути додатним числом');
  }

  if (limit && (isNaN(limit) || parseInt(limit) < 1 || parseInt(limit) > 100)) {
    errors.push('Ліміт повинен бути від 1 до 100');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      message: 'Помилка валідації пагінації',
      errors
    });
  }

  next();
};

// ===== Валідація фільтрів =====
export const validateFilters = (req, res, next) => {
  const { type, difficulty, coach, date } = req.query;
  const errors = [];

  // Валідація типу тренування
  if (type) {
    const validTypes = ['cardio', 'strength', 'functional', 'yoga', 'pilates', 'boxing', 'swimming'];
    if (!validTypes.includes(type)) {
      errors.push('Невірний тип тренування');
    }
  }

  // Валідація складності
  if (difficulty) {
    const validDifficulties = ['beginner', 'intermediate', 'advanced'];
    if (!validDifficulties.includes(difficulty)) {
      errors.push('Невірний рівень складності');
    }
  }

  // Валідація дати
  if (date) {
    if (isNaN(new Date(date).getTime())) {
      errors.push('Невірний формат дати');
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      message: 'Помилка валідації фільтрів',
      errors
    });
  }

  next();
};
