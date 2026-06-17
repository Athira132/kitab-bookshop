const express = require('express');
const router = express.Router();
const {
  getAllBooks,
  getBook,
  createBook,
  updateBook,
  deleteBook,
  bulkCreateBooks,
} = require('../controllers/bookController');
const { requireStaffAuth } = require('../controllers/authController');

// Public — customers need to browse the catalog
router.get('/', getAllBooks);
router.get('/:id', getBook);

// Staff-only — managing inventory
router.post('/bulk', requireStaffAuth, bulkCreateBooks);
router.post('/', requireStaffAuth, createBook);
router.put('/:id', requireStaffAuth, updateBook);
router.delete('/:id', requireStaffAuth, deleteBook);

module.exports = router;

