import express from 'express';
import {
  getAllMemberships,
  createMembership,
  updateMembership,
  deleteMembership,
  getMembershipById,
  getMembershipStats,
} from '../controllers/membership.controller.js';
import { protect, adminOnly } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Публічні маршрути
router.get('/', getAllMemberships);
router.get('/stats', getMembershipStats);

// Захищені маршрути (тільки адміністратори)
router.post('/', protect, adminOnly, createMembership);
router.put('/:id', protect, adminOnly, updateMembership);
router.delete('/:id', protect, adminOnly, deleteMembership);
router.get('/:id', protect, adminOnly, getMembershipById);

export default router;