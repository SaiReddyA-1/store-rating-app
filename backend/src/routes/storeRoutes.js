import { Router } from 'express';
import { getStoresForUser, submitRating } from '../controllers/storeController.js';
import { authenticateToken, authorizeRoles } from '../middleware/authMiddleware.js';
import { validateRating } from '../middleware/validateInput.js';

const router = Router();

router.use(authenticateToken);

// Any signed in role may browse the listing, only normal users may rate.
router.get('/', getStoresForUser);
router.post('/:storeId/rate', authorizeRoles('NORMAL_USER'), validateRating, submitRating);

export default router;
