import { Router } from 'express';
import {
  addOrderItems,
  getOrderById,
  updateOrderToPaid,
  updateOrderStatus,
  getMyOrders,
  getOrders
} from '../controllers/orderController';
import { protect, authorize } from '../middleware/auth';

const router = Router();

router.route('/')
  .post(protect, authorize('customer'), addOrderItems)
  .get(protect, authorize('seller', 'admin'), getOrders);

router.route('/myorders')
  .get(protect, authorize('customer'), getMyOrders);

router.route('/:id')
  .get(protect, getOrderById);

router.route('/:id/pay')
  .put(protect, authorize('customer'), updateOrderToPaid);

router.route('/:id/status')
  .put(protect, authorize('seller', 'admin'), updateOrderStatus);

export default router;
