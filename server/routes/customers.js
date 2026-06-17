const express = require('express');
const router = express.Router();
const {
  getAllCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
} = require('../controllers/customerController');
const { requireStaffAuth } = require('../controllers/authController');

// Public — used by customer checkout (lookup-or-create by email)
router.get('/', getAllCustomers);
router.get('/:id', getCustomer);
router.post('/', createCustomer);

// Staff-only — editing customer records
router.put('/:id', requireStaffAuth, updateCustomer);

module.exports = router;

