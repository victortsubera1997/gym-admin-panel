import User from '../models/User.model.js';
import Membership from '../models/Membership.model.js';
import Workout from '../models/Workout.model.js';

// ===== Загальна статистика дашборду =====
export const getDashboardStats = async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    // Базова статистика
    const totalUsers = await User.countDocuments();
    const totalMemberships = await Membership.countDocuments();
    const totalWorkouts = await Workout.countDocuments();

    // Активні користувачі
    const activeUsers = await User.countDocuments({
      membership: { $exists: true, $ne: null },
      membershipEnd: { $gte: now }
    });

    // Тренування цього місяця
    const monthlyWorkouts = await Workout.countDocuments({
      date: { $gte: startOfMonth }
    });

    // Популярні типи тренувань
    const workoutTypes = await Workout.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // Статистика по місяцях
    const monthlyStats = await Workout.aggregate([
      {
        $match: {
          date: { $gte: startOfYear }
        }
      },
      {
        $group: {
          _id: { $month: '$date' },
          count: { $sum: 1 },
          participants: { $sum: '$currentParticipants' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      totalUsers,
      totalMemberships,
      totalWorkouts,
      activeUsers,
      monthlyWorkouts,
      workoutTypes,
      monthlyStats
    });
  } catch (error) {
    console.error('Помилка отримання статистики дашборду:', error);
    res.status(500).json({ message: 'Помилка сервера', error: error.message });
  }
};

// ===== Статистика абонементів =====
export const getMembershipStats = async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Загальна статистика абонементів
    const totalMemberships = await Membership.countDocuments();
    const activeMemberships = await User.countDocuments({
      membership: { $exists: true, $ne: null },
      membershipEnd: { $gte: now }
    });

    // Статистика по типах абонементів
    const membershipTypes = await User.aggregate([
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
          totalRevenue: { $sum: '$membershipData.price' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Абонементи що закінчуються скоро
    const expiringSoon = await User.countDocuments({
      membershipEnd: {
        $gte: now,
        $lte: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000) // 7 днів
      }
    });

    // Новиі абонементи цього місяця
    const newMembershipsThisMonth = await User.countDocuments({
      membershipStart: { $gte: startOfMonth }
    });

    res.json({
      totalMemberships,
      activeMemberships,
      membershipTypes,
      expiringSoon,
      newMembershipsThisMonth
    });
  } catch (error) {
    console.error('Помилка отримання статистики абонементів:', error);
    res.status(500).json({ message: 'Помилка сервера', error: error.message });
  }
};

// ===== Статистика тренувань =====
export const getWorkoutStats = async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Загальна статистика тренувань
    const totalWorkouts = await Workout.countDocuments();
    const activeWorkouts = await Workout.countDocuments({ isActive: true });
    const upcomingWorkouts = await Workout.countDocuments({
      date: { $gte: now },
      isActive: true
    });

    // Популярні тренування
    const popularWorkouts = await Workout.aggregate([
      { $sort: { currentParticipants: -1 } },
      { $limit: 10 },
      {
        $project: {
          title: 1,
          type: 1,
          currentParticipants: 1,
          maxParticipants: 1,
          coach: 1
        }
      }
    ]);

    // Статистика по тренерах
    const coachStats = await Workout.aggregate([
      {
        $group: {
          _id: '$coach',
          totalWorkouts: { $sum: 1 },
          totalParticipants: { $sum: '$currentParticipants' },
          avgParticipants: { $avg: '$currentParticipants' }
        }
      },
      { $sort: { totalWorkouts: -1 } }
    ]);

    // Статистика по типах
    const typeStats = await Workout.aggregate([
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
          totalParticipants: { $sum: '$currentParticipants' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Тренування цього місяця
    const monthlyWorkouts = await Workout.countDocuments({
      date: { $gte: startOfMonth }
    });

    res.json({
      totalWorkouts,
      activeWorkouts,
      upcomingWorkouts,
      popularWorkouts,
      coachStats,
      typeStats,
      monthlyWorkouts
    });
  } catch (error) {
    console.error('Помилка отримання статистики тренувань:', error);
    res.status(500).json({ message: 'Помилка сервера', error: error.message });
  }
};

// ===== Статистика користувачів =====
export const getUserStats = async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Загальна статистика користувачів
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({
      membership: { $exists: true, $ne: null },
      membershipEnd: { $gte: now }
    });

    // Новиі користувачі цього місяця
    const newUsersThisMonth = await User.countDocuments({
      createdAt: { $gte: startOfMonth }
    });

    // Користувачі без абонементу
    const usersWithoutMembership = await User.countDocuments({
      $or: [
        { membership: { $exists: false } },
        { membership: null }
      ]
    });

    // Статистика реєстрації по місяцях
    const registrationStats = await User.aggregate([
      {
        $group: {
          _id: { $month: '$createdAt' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Топ користувачів за відвідуванням
    const topUsers = await User.aggregate([
      {
        $lookup: {
          from: 'workouts',
          localField: '_id',
          foreignField: 'participants.userId',
          as: 'bookedWorkouts'
        }
      },
      {
        $project: {
          name: 1,
          phone: 1,
          workoutCount: { $size: '$bookedWorkouts' }
        }
      },
      { $sort: { workoutCount: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      totalUsers,
      activeUsers,
      newUsersThisMonth,
      usersWithoutMembership,
      registrationStats,
      topUsers
    });
  } catch (error) {
    console.error('Помилка отримання статистики користувачів:', error);
    res.status(500).json({ message: 'Помилка сервера', error: error.message });
  }
};

// ===== Статистика доходів =====
export const getRevenueStats = async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    // Загальний дохід
    const totalRevenue = await Membership.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: '$price' }
        }
      }
    ]);

    // Дохід цього місяця
    const monthlyRevenue = await User.aggregate([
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
        $match: {
          membershipStart: { $gte: startOfMonth }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$membershipData.price' }
        }
      }
    ]);

    // Дохід по місяцях
    const revenueByMonth = await User.aggregate([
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
        $match: {
          membershipStart: { $gte: startOfYear }
        }
      },
      {
        $group: {
          _id: { $month: '$membershipStart' },
          revenue: { $sum: '$membershipData.price' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Дохід по типах абонементів
    const revenueByType = await User.aggregate([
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
          revenue: { $sum: '$membershipData.price' },
          count: { $sum: 1 }
        }
      },
      { $sort: { revenue: -1 } }
    ]);

    res.json({
      totalRevenue: totalRevenue[0]?.total || 0,
      monthlyRevenue: monthlyRevenue[0]?.total || 0,
      revenueByMonth,
      revenueByType
    });
  } catch (error) {
    console.error('Помилка отримання статистики доходів:', error);
    res.status(500).json({ message: 'Помилка сервера', error: error.message });
  }
};
