const Book = require('../models/Book');

// GET /api/books
exports.getAllBooks = async (req, res, next) => {
  try {
    const { genre, search, stock } = req.query;
    const filter = {};

    if (genre) filter.genre = genre;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
        { isbn: { $regex: search, $options: 'i' } },
      ];
    }
    if (stock === 'low') filter.stock = { $lte: 5 };

    const books = await Book.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: books.length, data: books });
  } catch (err) {
    next(err);
  }
};

// GET /api/books/:id
exports.getBook = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
    res.json({ success: true, data: book });
  } catch (err) {
    next(err);
  }
};

// POST /api/books
exports.createBook = async (req, res, next) => {
  try {
    const book = await Book.create(req.body);
    res.status(201).json({ success: true, data: book });
  } catch (err) {
    next(err);
  }
};

// PUT /api/books/:id
exports.updateBook = async (req, res, next) => {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
    res.json({ success: true, data: book });
  } catch (err) {
    next(err);
  }
};

// POST /api/books/bulk  — import multiple books from CSV (upsert by ISBN)
exports.bulkCreateBooks = async (req, res, next) => {
  try {
    const { books } = req.body;

    if (!Array.isArray(books) || books.length === 0) {
      return res.status(400).json({ success: false, message: 'No books provided.' });
    }

    const results = { inserted: 0, updated: 0, failed: [] };

    for (let i = 0; i < books.length; i++) {
      const row = books[i];
      try {
        // Basic required-field check
        if (!row.title || !row.author || !row.isbn || row.price === undefined || row.price === '') {
          results.failed.push({ row: i + 1, isbn: row.isbn || '', reason: 'Missing required field (title, author, isbn, or price)' });
          continue;
        }

        const payload = {
          title: String(row.title).trim(),
          author: String(row.author).trim(),
          isbn: String(row.isbn).trim(),
          genre: row.genre ? String(row.genre).trim() : 'Other',
          price: Number(row.price),
          stock: row.stock !== undefined && row.stock !== '' ? Number(row.stock) : 0,
          coverUrl: row.coverUrl ? String(row.coverUrl).trim() : '',
          description: row.description ? String(row.description).trim() : '',
        };

        const existing = await Book.findOne({ isbn: payload.isbn });
        if (existing) {
          await Book.findByIdAndUpdate(existing._id, payload, { runValidators: true });
          results.updated++;
        } else {
          await Book.create(payload);
          results.inserted++;
        }
      } catch (err) {
        results.failed.push({ row: i + 1, isbn: row.isbn || '', reason: err.message });
      }
    }

    res.status(201).json({ success: true, data: results });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/books/:id
exports.deleteBook = async (req, res, next) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
    res.json({ success: true, message: 'Book deleted' });
  } catch (err) {
    next(err);
  }
};
