import { Router } from 'express';
import {
  currentAdmin,
  dashboard,
  getAdminSettings,
  signOutAllSessions,
  updateAdminSettings
} from '../controllers/adminController.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();
router.get('/me', requireAdmin, currentAdmin);
router.get('/dashboard', requireAdmin, dashboard);
router.get('/settings', requireAdmin, getAdminSettings);
router.put('/settings', requireAdmin, updateAdminSettings);
router.post('/security/sign-out-all', requireAdmin, signOutAllSessions);
export default router;
