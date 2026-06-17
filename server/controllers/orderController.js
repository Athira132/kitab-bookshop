const Order = require('../models/Order');
const Book = require('../models/Book');

// GET /api/orders
exports.getAllOrders = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const orders = await Order.find(filter)
      .populate('customer', 'name email phone')
      .populate('items.book', 'title author coverUrl price')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, data: orders });
  } catch (err) {
    next(err);
  }
};

// GET /api/orders/:id
exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name email phone')
      .populate('items.book', 'title author coverUrl price');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

// POST /api/orders  — creates order as pending (pay at counter). Stock is validated but NOT decremented yet.
exports.createOrder = async (req, res, next) => {
  try {
    const { customer, items, paymentMethod } = req.body;

    // Check stock availability and calculate total
    let total = 0;
    for (const item of items) {
      const book = await Book.findById(item.book);
      if (!book) return res.status(404).json({ success: false, message: `Book not found: ${item.book}` });
      if (book.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for "${book.title}". Available: ${book.stock}`,
        });
      }
      item.price = book.price;
      total += book.price * item.quantity;
    }

    // Create order as pending — customer will pay & collect at the counter.
    // Stock is reserved (checked above) but only decremented when staff marks it paid.
    const order = await Order.create({ customer, items, total, paymentMethod, status: 'pending' });

    const populated = await order.populate([
      { path: 'customer', select: 'name email phone' },
      { path: 'items.book', select: 'title author coverUrl price' },
    ]);

    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

// POST /api/orders/staff  — staff-assisted billing: customer is at the counter, already paid.
// Marks the order 'paid' immediately and decrements stock right away (staff-only route).
exports.createStaffOrder = async (req, res, next) => {
  try {
    const { customer, items, paymentMethod } = req.body;

    // Check stock availability and calculate total
    let total = 0;
    for (const item of items) {
      const book = await Book.findById(item.book);
      if (!book) return res.status(404).json({ success: false, message: `Book not found: ${item.book}` });
      if (book.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for "${book.title}". Available: ${book.stock}`,
        });
      }
      item.price = book.price;
      total += book.price * item.quantity;
    }

    // Create order as already paid/collected — staff is handling this in person at the counter.
    const order = await Order.create({ customer, items, total, paymentMethod, status: 'paid' });

    // Decrement stock immediately since the sale is complete.
    for (const item of items) {
      await Book.findByIdAndUpdate(item.book, { $inc: { stock: -item.quantity } });
    }

    const populated = await order.populate([
      { path: 'customer', select: 'name email phone' },
      { path: 'items.book', select: 'title author coverUrl price' },
    ]);

    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

// PUT /api/orders/:id  — update status. Decrements stock only when moving INTO 'paid' (collected at counter).
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    const wasPaid = order.status === 'paid';
    const becomingPaid = status === 'paid' && !wasPaid;

    if (becomingPaid) {
      // Re-check stock at collection time, then decrement
      for (const item of order.items) {
        const book = await Book.findById(item.book);
        if (!book) return res.status(404).json({ success: false, message: 'A book in this order no longer exists' });
        if (book.stock < item.quantity) {
          return res.status(400).json({
            success: false,
            message: `Insufficient stock for "${book.title}". Available: ${book.stock}`,
          });
        }
      }
      for (const item of order.items) {
        await Book.findByIdAndUpdate(item.book, { $inc: { stock: -item.quantity } });
      }
    }

    order.status = status;
    await order.save();

    const populated = await order.populate([
      { path: 'customer', select: 'name email phone' },
      { path: 'items.book', select: 'title author coverUrl price' },
    ]);

    res.json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

// GET /api/orders/stats/dashboard
exports.getDashboardStats = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [totalOrders, todayOrders, pendingOrders] = await Promise.all([
      Order.countDocuments(),
      Order.find({ createdAt: { $gte: today }, status: 'paid' }),
      Order.countDocuments({ status: 'pending' }),
    ]);

    const todaySales = todayOrders.reduce((sum, o) => sum + o.total, 0);

    res.json({
      success: true,
      data: { totalOrders, todaySales, pendingOrders },
    });
  } catch (err) {
    next(err);
  }
};
