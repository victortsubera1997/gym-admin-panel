import Workout from '../models/Workout.model.js';
import User from '../models/User.model.js';

// ===== Отримати всі тренування =====
export const getAllWorkouts = async (req, res) => {
  try {
    const { 
      type, 
      coach, 
      date, 
      difficulty, 
      page = 1, 
      limit = 10,
      upcoming = true 
    } = req.query;

    const filter = { isActive: true };
    
    if (type) filter.type = type;
    if (coach) filter.coach = { $regex: coach, $options: 'i' };
    if (difficulty) filter.difficulty = difficulty;
    
    if (upcoming === 'true') {
      filter.date = { $gte: new Date() };
    }

    const skip = (page - 1) * limit;
    
    const workouts = await Workout.find(filter)
      .sort({ date: 1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('participants.userId', 'name phone');

    const total = await Workout.countDocuments(filter);

    res.json({
      workouts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Помилка отримання тренувань:', error);
    res.status(500).json({ message: 'Помилка сервера', error: error.message });
  }
};

// ===== Створити нове тренування =====
export const createWorkout = async (req, res) => {
  try {
    const {
      title,
      description,
      type,
      coach,
      date,
      duration,
      maxParticipants,
      price = 0,
      location,
      equipment = [],
      difficulty = 'intermediate'
    } = req.body;

    if (!title || !type || !coach || !date || !duration || !maxParticipants) {
      return res.status(400).json({
        message: 'Заповніть всі обов\'язкові поля'
      });
    }

    const workout = new Workout({
      title,
      description,
      type,
      coach,
      date: new Date(date),
      duration: parseInt(duration),
      maxParticipants: parseInt(maxParticipants),
      price: parseFloat(price),
      location,
      equipment,
      difficulty
    });

    await workout.save();
    res.status(201).json({
      message: 'Тренування створено успішно',
      workout
    });
  } catch (error) {
    console.error('Помилка створення тренування:', error);
    res.status(500).json({ message: 'Помилка сервера', error: error.message });
  }
};

// ===== Оновити тренування =====
export const updateWorkout = async (req, res) => {
  try {
    const workout = await Workout.findById(req.params.id);
    if (!workout) {
      return res.status(404).json({ message: 'Тренування не знайдено' });
    }

    const updates = req.body;
    Object.keys(updates).forEach(key => {
      if (key === 'date') {
        workout[key] = new Date(updates[key]);
      } else if (key === 'duration' || key === 'maxParticipants' || key === 'price') {
        workout[key] = parseInt(updates[key]);
      } else {
        workout[key] = updates[key];
      }
    });

    await workout.save();
    res.json({
      message: 'Тренування оновлено успішно',
      workout
    });
  } catch (error) {
    console.error('Помилка оновлення тренування:', error);
    res.status(500).json({ message: 'Помилка сервера', error: error.message });
  }
};

// ===== Видалити тренування =====
export const deleteWorkout = async (req, res) => {
  try {
    const workout = await Workout.findById(req.params.id);
    if (!workout) {
      return res.status(404).json({ message: 'Тренування не знайдено' });
    }

    if (workout.participants.length > 0) {
      return res.status(400).json({
        message: 'Неможливо видалити тренування з заброньованими учасниками'
      });
    }

    await Workout.findByIdAndDelete(req.params.id);
    res.json({ message: 'Тренування видалено успішно' });
  } catch (error) {
    console.error('Помилка видалення тренування:', error);
    res.status(500).json({ message: 'Помилка сервера', error: error.message });
  }
};

// ===== Отримати тренування за ID =====
export const getWorkoutById = async (req, res) => {
  try {
    const workout = await Workout.findById(req.params.id)
      .populate('participants.userId', 'name phone');
    
    if (!workout) {
      return res.status(404).json({ message: 'Тренування не знайдено' });
    }

    res.json({ workout });
  } catch (error) {
    console.error('Помилка отримання тренування:', error);
    res.status(500).json({ message: 'Помилка сервера', error: error.message });
  }
};

// ===== Забронювати тренування =====
export const bookWorkout = async (req, res) => {
  try {
    const workout = await Workout.findById(req.params.id);
    if (!workout) {
      return res.status(404).json({ message: 'Тренування не знайдено' });
    }

    const userId = req.user._id;

    // Перевіряємо членство користувача
    const user = await User.findById(userId);
    if (!user.membership || !user.membershipEnd || new Date() > new Date(user.membershipEnd)) {
      return res.status(400).json({ message: 'Активний абонемент необхідний для бронювання' });
    }

    await workout.bookWorkout(userId);
    
    res.json({
      message: 'Тренування заброньовано успішно',
      workout
    });
  } catch (error) {
    console.error('Помилка бронювання тренування:', error);
    res.status(400).json({ message: error.message });
  }
};

// ===== Скасувати бронювання =====
export const cancelWorkout = async (req, res) => {
  try {
    const workout = await Workout.findById(req.params.id);
    if (!workout) {
      return res.status(404).json({ message: 'Тренування не знайдено' });
    }

    const userId = req.user._id;
    await workout.cancelWorkout(userId);
    
    res.json({
      message: 'Бронювання скасовано успішно',
      workout
    });
  } catch (error) {
    console.error('Помилка скасування бронювання:', error);
    res.status(400).json({ message: error.message });
  }
};

// ===== Отримати статистику тренувань =====
export const getWorkoutStats = async (req, res) => {
  try {
    const totalWorkouts = await Workout.countDocuments();
    const activeWorkouts = await Workout.countDocuments({ isActive: true });
    const upcomingWorkouts = await Workout.countDocuments({
      date: { $gte: new Date() },
      isActive: true
    });

    // Статистика по типах
    const typeStats = await Workout.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);

    // Статистика по тренерах
    const coachStats = await Workout.aggregate([
      { $group: { _id: '$coach', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // Популярні тренування
    const popularWorkouts = await Workout.aggregate([
      { $sort: { currentParticipants: -1 } },
      { $limit: 5 },
      { $project: { title: 1, currentParticipants: 1, maxParticipants: 1 } }
    ]);

    res.json({
      totalWorkouts,
      activeWorkouts,
      upcomingWorkouts,
      typeStats,
      coachStats,
      popularWorkouts
    });
  } catch (error) {
    console.error('Помилка отримання статистики тренувань:', error);
    res.status(500).json({ message: 'Помилка сервера', error: error.message });
  }
};
