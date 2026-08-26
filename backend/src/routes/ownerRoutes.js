import { Router } from 'express';
import {
  getOwnerDashboard,
  createMyStore,
  updateMyStore,
} from '../controllers/ownerController.js';
import { authenticateToken, authorizeRoles } from '../middleware/authMiddleware.js';
import { validateStoreProfile } from '../middleware/validateInput.js';

const router = Router();

router.use(authenticateToken, authorizeRoles('STORE_OWNER'));

router.get('/dashboard', getOwnerDashboard);

// Self service store profile: create it once, edit it afterwards.
router
  .route('/store')
  .post(validateStoreProfile, createMyStore)
  .patch(validateStoreProfile, updateMyStore);

export default router;
