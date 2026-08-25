import { Router } from 'express';
import {
  getDashboardStats,
  createUser,
  listUsers,
  getUserById,
  listAvailableOwners,
  createStore,
  listStores,
} from '../controllers/adminController.js';
import { authenticateToken, authorizeRoles } from '../middleware/authMiddleware.js';
import { validateCreateUser, validateCreateStore } from '../middleware/validateInput.js';

const router = Router();

// Every admin route sits behind both guards.
router.use(authenticateToken, authorizeRoles('ADMIN'));

router.get('/dashboard-stats', getDashboardStats);

// Feeds the owner dropdown on the Add Store form.
router.get('/store-owners', listAvailableOwners);

router.route('/users').get(listUsers).post(validateCreateUser, createUser);
router.get('/users/:id', getUserById);

router.route('/stores').get(listStores).post(validateCreateStore, createStore);

export default router;
