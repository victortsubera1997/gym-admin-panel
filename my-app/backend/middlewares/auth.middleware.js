import jwt from 'jsonwebtoken';
import User from '../models/User.model.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// ===== Захист маршрутів =====
export const protect = async (req, res, next) => {
  try {
    let token;

    // Перевіряємо заголовок Authorization
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ 
        message: 'Доступ заборонено. Токен не надано.' 
      });
    }

    try {
      // Верифікуємо токен
      const decoded = jwt.verify(token, JWT_SECRET);
      
      // Знаходимо користувача
      const user = await User.findById(decoded.id).select('-password');
      
      if (!user) {
        return res.status(401).json({ 
          message: 'Користувача не знайдено.' 
        });
      }

      // Додаємо користувача до запиту
      req.user = user;
      next();
    } catch (error) {
      return res.status(401).json({ 
        message: 'Недійсний токен.' 
      });
    }
  } catch (error) {
    console.error('Помилка авторизації:', error);
    res.status(500).json({ 
      message: 'Помилка сервера при авторизації.' 
    });
  }
};

// ===== Тільки для адміністраторів =====
export const adminOnly = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ 
        message: 'Доступ заборонено. Необхідна авторизація.' 
      });
    }

    // Перевіряємо роль користувача (в моделі зберігається у полі role)
    if (req.user.role !== 'admin') {
      return res.status(403).json({ 
        message: 'Доступ заборонено. Необхідні права адміністратора.' 
      });
    }

    next();
  } catch (error) {
    console.error('Помилка перевірки прав адміністратора:', error);
    res.status(500).json({ 
      message: 'Помилка сервера при перевірці прав.' 
    });
  }
};

// ===== Перевірка активного абонементу =====
export const requireMembership = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ 
        message: 'Доступ заборонено. Необхідна авторизація.' 
      });
    }

    const now = new Date();
    
    if (!req.user.membership || !req.user.membershipEnd || now > new Date(req.user.membershipEnd)) {
      return res.status(403).json({ 
        message: 'Доступ заборонено. Необхідний активний абонемент.' 
      });
    }

    next();
  } catch (error) {
    console.error('Помилка перевірки абонементу:', error);
    res.status(500).json({ 
      message: 'Помилка сервера при перевірці абонементу.' 
    });
  }
};

// ===== Опціональна авторизація =====
export const optionalAuth = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const user = await User.findById(decoded.id).select('-password');
        if (user) {
          req.user = user;
        }
      } catch (error) {
        // Токен недійсний, але це не критично для опціональної авторизації
        console.log('Недійсний токен для опціональної авторизації');
      }
    }

    next();
  } catch (error) {
    console.error('Помилка опціональної авторизації:', error);
    next(); // Продовжуємо виконання навіть при помилці
  }
};

// ===== Rate limiting middleware =====
export const rateLimit = (windowMs = 15 * 60 * 1000, max = 100) => {
  const requests = new Map();

  return (req, res, next) => {
    const ip = req.ip || req.connection.remoteAddress;
    const now = Date.now();
    const windowStart = now - windowMs;

    // Очищаємо старі запити
    if (requests.has(ip)) {
      requests.set(ip, requests.get(ip).filter(time => time > windowStart));
    } else {
      requests.set(ip, []);
    }

    const userRequests = requests.get(ip);
    
    if (userRequests.length >= max) {
      return res.status(429).json({ 
        message: 'Забагато запитів. Спробуйте пізніше.' 
      });
    }

    userRequests.push(now);
    next();
  };
};