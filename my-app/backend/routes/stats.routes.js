import express from 'express';
import {
  getDashboardStats,
  getMembershipStats,
  getWorkoutStats,
  getUserStats,
  getRevenueStats,
} from '../controllers/stats.controller.js';
import { protect, adminOnly } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Всі маршрути захищені та доступні тільки адміністраторам
router.get('/dashboard', protect, adminOnly, getDashboardStats);
router.get('/memberships', protect, adminOnly, getMembershipStats);
router.get('/workouts', protect, adminOnly, getWorkoutStats);
router.get('/users', protect, adminOnly, getUserStats);
router.get('/revenue', protect, adminOnly, getRevenueStats);

export default router;
