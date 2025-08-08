import express from 'express';
import {
  getAllWorkouts,
  createWorkout,
  updateWorkout,
  deleteWorkout,
  getWorkoutById,
  bookWorkout,
  cancelWorkout,
  getWorkoutStats,
} from '../controllers/workout.controller.js';
import { protect, adminOnly } from '../middlewares/auth.middleware.js';
import { 
  validateWorkout, 
  validateId, 
  validatePagination, 
  validateFilters 
} from '../middlewares/validation.middleware.js';

const router = express.Router();

// Публічні маршрути
router.get('/', validatePagination, validateFilters, getAllWorkouts);
router.get('/stats', getWorkoutStats);

// Захищені маршрути (користувачі)
router.post('/:id/book', protect, validateId, bookWorkout);
router.delete('/:id/book', protect, validateId, cancelWorkout);

// Адміністративні маршрути
router.post('/', protect, adminOnly, validateWorkout, createWorkout);
router.put('/:id', protect, adminOnly, validateId, validateWorkout, updateWorkout);
router.delete('/:id', protect, adminOnly, validateId, deleteWorkout);
router.get('/:id', protect, adminOnly, validateId, getWorkoutById);

export default router;
