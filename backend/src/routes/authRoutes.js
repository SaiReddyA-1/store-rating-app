import { Router } from 'express';
import { signup, login, me, updatePassword } from '../controllers/authController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';
import {
  validateRegister,
  validateLogin,
  validateUpdatePassword,
} from '../middleware/validateInput.js';

const router = Router();

router.post('/signup', validateRegister, signup);
router.post('/login', validateLogin, login);
router.get('/me', authenticateToken, me);
router.patch('/update-password', authenticateToken, validateUpdatePassword, updatePassword);

export default router;
