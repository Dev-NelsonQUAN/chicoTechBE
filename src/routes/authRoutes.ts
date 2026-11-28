import { Router } from 'express';
import { register, login, deleteAdmin, updateProfile } from '../controllers/authController';
import { protect } from '../middleware/authMiddleware';

const router: Router = Router();

router.post('/register', register);
router.post('/login', login);
router.delete('/delete-account', protect, deleteAdmin);
router.patch('/profile', protect, updateProfile);

export default router;