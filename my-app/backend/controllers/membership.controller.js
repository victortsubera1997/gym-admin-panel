import Membership from '../models/Membership.model.js';
import User from '../models/User.model.js';

// ===== Отримати всі абонементи =====
export const getAllMemberships = async (req, res) => {
  try {
    const memberships = await Membership.find().sort({ createdAt: -1 });
    res.json({ memberships });
  } catch (error) {
    console.error('Помилка отримання абонементів:', error);
    res.status(500).json({ message: 'Помилка сервера', error: error.message });
  }
};

// ===== Отримати абонемент за ID =====
export const getMembershipById = async (req, res) => {
  try {
    const membership = await Membership.findById(req.params.id);
    if (!membership) {
      return res.status(404).json({ message: 'Абонемент не знайдено' });
    }
    res.json({ membership });
  } catch (error) {
    console.error('Помилка отримання абонементу:', error);
    res.status(500).json({ message: 'Помилка сервера', error: error.message });
  }
};

// ===== Створити новий абонемент =====
export const createMembership = async (req, res) => {
  try {
    const { name, price, durationDays, visits, description } = req.body;

    if (!name || !price || !durationDays) {
      return res.status(400).json({ 
        message: 'Назва, ціна та тривалість є обов\'язковими полями' 
      });
    }

    const membership = new Membership({
      name,
      price: Number(price),
      durationDays: Number(durationDays),
      visits: visits ? Number(visits) : null, // null = безліміт
      description: description || '',
    });

    await membership.save();
    res.status(201).json({ 
      message: 'Абонемент створено успішно', 
      membership 
    });
  } catch (error) {
    console.error('Помилка створення абонементу:', error);
    res.status(500).json({ message: 'Помилка сервера', error: error.message });
  }
};

// ===== Оновити абонемент =====
export const updateMembership = async (req, res) => {
  try {
    const { name, price, durationDays, visits, description } = req.body;
    const membership = await Membership.findById(req.params.id);

    if (!membership) {
      return res.status(404).json({ message: 'Абонемент не знайдено' });
    }

    membership.name = name || membership.name;
    membership.price = price ? Number(price) : membership.price;
    membership.durationDays = durationDays ? Number(durationDays) : membership.durationDays;
    membership.visits = visits !== undefined ? (visits ? Number(visits) : null) : membership.visits;
    membership.description = description !== undefined ? description : membership.description;

    await membership.save();
    res.json({ 
      message: 'Абонемент оновлено успішно', 
      membership 
    });
  } catch (error) {
    console.error('Помилка оновлення абонементу:', error);
    res.status(500).json({ message: 'Помилка сервера', error: error.message });
  }
};

// ===== Видалити абонемент =====
export const deleteMembership = async (req, res) => {
  try {
    const membership = await Membership.findById(req.params.id);
    if (!membership) {
      return res.status(404).json({ message: 'Абонемент не знайдено' });
    }

    // Перевіряємо, чи є користувачі з цим абонементом
    const usersWithMembership = await User.countDocuments({ membership: req.params.id });
    if (usersWithMembership > 0) {
      return res.status(400).json({ 
        message: `Неможливо видалити абонемент. ${usersWithMembership} користувачів мають цей абонемент.` 
      });
    }

    await Membership.findByIdAndDelete(req.params.id);
    res.json({ message: 'Абонемент видалено успішно' });
  } catch (error) {
    console.error('Помилка видалення абонементу:', error);
    res.status(500).json({ message: 'Помилка сервера', error: error.message });
  }
};

// ===== Отримати статистику абонементів =====
export const getMembershipStats = async (req, res) => {
  try {
    const totalMemberships = await Membership.countDocuments();
    const totalUsers = await User.countDocuments();
    const usersWithMembership = await User.countDocuments({ membership: { $exists: true, $ne: null } });
    const usersWithoutMembership = totalUsers - usersWithMembership;

    // Статистика по типах абонементів
    const membershipStats = await User.aggregate([
      {
        $lookup: {
          from: 'memberships',
          localField: 'membership',
          foreignField: '_id',
          as: 'membershipData'
        }
      },
      {
        $unwind: '$membershipData'
      },
      {
        $group: {
          _id: '$membershipData.name',
          count: { $sum: 1 },
          totalVisits: { $sum: '$membershipData.visits' }
        }
      }
    ]);

    res.json({
      totalMemberships,
      totalUsers,
      usersWithMembership,
      usersWithoutMembership,
      membershipStats
    });
  } catch (error) {
    console.error('Помилка отримання статистики:', error);
    res.status(500).json({ message: 'Помилка сервера', error: error.message });
  }
};