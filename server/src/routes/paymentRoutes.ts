import { Router } from 'express';
import { createCheckoutSession, verifyPayment } from '../controllers/paymentController';
import { protect } from '../middleware/auth';

const router = Router();

router.post('/checkout-session', protect, createCheckoutSession);
router.post('/verify', protect, verifyPayment);

export default router;
