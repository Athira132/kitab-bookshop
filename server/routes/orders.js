const express = require('express');
const router = express.Router();
const {
  getAllOrders,
  getOrder,
  createOrder,
  createStaffOrder,
  updateOrderStatus,
  getDashboardStats,
} = require('../controllers/orderController');
const { requireStaffAuth } = require('../controllers/authController');

// Public — customers placing an order at checkout
router.post('/', createOrder);

// Staff-only — viewing/managing orders
router.post('/staff', requireStaffAuth, createStaffOrder);
router.get('/stats/dashboard', requireStaffAuth, getDashboardStats);
router.get('/', requireStaffAuth, getAllOrders);
router.get('/:id', requireStaffAuth, getOrder);
router.put('/:id', requireStaffAuth, updateOrderStatus);

module.exports = router;

