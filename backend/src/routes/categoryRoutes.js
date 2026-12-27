import { Router } from 'express';
import {
  createCategory,
  deleteCategory,
  getCategoryUsage,
  listCategories,
  updateCategory
} from '../controllers/categoryController.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();
router.get('/', listCategories);
router.get('/:id/usage', requireAdmin, getCategoryUsage);
router.post('/', requireAdmin, createCategory);
router.put('/:id', requireAdmin, updateCategory);
router.delete('/:id', requireAdmin, deleteCategory);
export default router;
