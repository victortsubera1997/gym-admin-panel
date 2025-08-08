import express from 'express';
import {
  register,
  login,
  getProfile,
  updateProfile,
  checkin,
  getAllUsers,
  assignMembership,
  deleteUser,
  searchUsers,
  checkinByQR,
  checkinByQRParam,
} from '../controllers/auth.controller.js';
import { protect, adminOnly } from '../middlewares/auth.middleware.js';
import { validateUser } from '../middlewares/validation.middleware.js';

const router = express.Router();

// Публічні маршрути
router.post('/register', validateUser, register);
router.post('/login', login);

// Захищені маршрути
router.get('/profile', protect, getProfile);
router.put('/profile', protect, validateUser, updateProfile);
router.post('/checkin', protect, checkin);
router.post('/checkin/qr', protect, adminOnly, checkinByQR);
router.post('/checkin/:code', protect, adminOnly, checkinByQRParam);

// Адмін маршрути для керування користувачами (очікувані адмінкою)
router.get('/users', protect, adminOnly, getAllUsers);
router.delete('/users/:id', protect, adminOnly, deleteUser);
router.post('/assign-membership', protect, adminOnly, assignMembership);
router.get('/search', protect, adminOnly, searchUsers);

export default router;
