import { authMiddleware } from '../controllers/auth.controller.js';
import express from 'express'
import { addCartItem, deleteCartItem, getCartItems, updateCartQuantity } from '../controllers/cart.controller.js';

const router = express.Router();

router.use(authMiddleware);
router.post('/add', addCartItem);
router.get('/get/:userId', getCartItems);
router.put('/update-cart', updateCartQuantity);
router.delete('/:userId/:productId', deleteCartItem);

export default router;