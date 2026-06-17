import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getBooks } from '../services/bookService';
import { createCustomer, getCustomers } from '../services/customerService';
import { createOrder } from '../services/orderService';
import '../styles/Customer.css';

const GENRES = ['Fiction', 'Biography', 'Historical', 'Short Stories', 'Self-Help', 'Science', 'Poetry', 'Other'];
const emptyCustomer = { name: '', email: '', phone: '' };

function BookCover({ src, title }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="customer-cover-fallback">
        <span>{title?.slice(0, 1) || 'B'}</span>
      </div>
    );
  }

  return <img className="customer-cover" src={src} alt={title} onError={() => setFailed(true)} />;
}

function CustomerBooks() {
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState([]);
  const [customer, setCustomer] = useState(emptyCustomer);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [message, setMessage] = useState('');
  const [placingOrder, setPlacingOrder] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (genre) params.genre = genre;
      const res = await getBooks(params);
      setBooks(res.data.data);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to load books right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handle = setTimeout(fetchBooks, 250);
    return () => clearTimeout(handle);
  }, [search, genre]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const hasFilters = search.trim() || genre;

  const visibleGenres = useMemo(() => {
    const present = new Set(books.map((book) => book.genre).filter(Boolean));
    return GENRES.filter((item) => present.has(item) || item === genre);
  }, [books, genre]);

  const addToCart = (book) => {
    if (book.stock <= 0) return;
    setMessage('');
    setCartOpen(true);
    setCart((items) => {
      const existing = items.find((item) => item.book === book._id);
      if (existing) {
        if (existing.quantity >= book.stock) return items;
        return items.map((item) => item.book === book._id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [
        ...items,
        {
          book: book._id,
          title: book.title,
          author: book.author,
          price: book.price,
          stock: book.stock,
          coverUrl: book.coverUrl,
          quantity: 1,
        },
      ];
    });
  };

  const changeQuantity = (bookId, delta) => {
    setCart((items) => items
      .map((item) => {
        if (item.book !== bookId) return item;
        const nextQuantity = Math.min(item.stock, Math.max(0, item.quantity + delta));
        return { ...item, quantity: nextQuantity };
      })
      .filter((item) => item.quantity > 0));
  };

  const removeFromCart = (bookId) => {
    setCart((items) => items.filter((item) => item.book !== bookId));
  };

  const updateCustomer = (field, value) => {
    setCustomer((current) => ({ ...current, [field]: value }));
  };

  const getOrCreateCustomer = async () => {
    const email = customer.email.trim().toLowerCase();
    const existing = await getCustomers({ search: email });
    const match = existing.data.data.find((item) => item.email?.toLowerCase() === email);
    if (match) return match._id;

    const created = await createCustomer({
      name: customer.name.trim(),
      email,
      phone: customer.phone.trim(),
    });
    return created.data.data._id;
  };

  const placeOrder = async () => {
    if (!customer.name.trim() || !customer.email.trim() || !customer.phone.trim()) {
      setMessage('Please enter your name, email, and phone number.');
      return;
    }
    if (cart.length === 0) {
      setMessage('Add at least one book to your cart.');
      return;
    }

    setPlacingOrder(true);
    setMessage('');
    try {
      const customerId = await getOrCreateCustomer();
      const order = await createOrder({
        customer: customerId,
        items: cart.map(({ book, quantity }) => ({ book, quantity })),
        paymentMethod,
      });

      setPlacedOrder({
        ...order.data.data,
        customerSnapshot: { name: customer.name.trim(), email: customer.email.trim(), phone: customer.phone.trim() },
      });
      setCart([]);
      setCustomer(emptyCustomer);
      fetchBooks();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not place the order.');
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="customer-view">
      <header className="customer-header">
        <div className="customer-header-main">
          <button className="back-btn" onClick={() => navigate('/')}>Back</button>
          <div>
           
            <h1 className="customer-title">Browse Books</h1>
          </div>
        </div>
        <button className="customer-cart-button" onClick={() => setCartOpen(true)}>
          <span>Cart</span>
          <strong>{cartCount}</strong>
        </button>
      </header>

      <main className="customer-main">
        <section className="customer-toolbar">
          <div className="customer-search">
            <span>Search</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Title, author, or ISBN"
            />
          </div>
          <select value={genre} onChange={(event) => setGenre(event.target.value)}>
            <option value="">All genres</option>
            {(visibleGenres.length ? visibleGenres : GENRES).map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
          {hasFilters && (
            <button className="customer-clear" onClick={() => { setSearch(''); setGenre(''); }}>
              Clear
            </button>
          )}
        </section>

        {message && <div className="customer-message">{message}</div>}

        {loading ? (
          <div className="loading-state">Loading books...</div>
        ) : books.length === 0 ? (
          <div className="empty-state">No books match your search.</div>
        ) : (
          <section className="customer-book-grid">
            {books.map((book) => (
              <article key={book._id} className="customer-book-card">
                <BookCover src={book.coverUrl} title={book.title} />
                <div className="customer-book-body">
                  <div className="customer-book-meta">
                    <span>{book.genre}</span>
                    <span>{book.stock > 0 ? `${book.stock} left` : 'Out of stock'}</span>
                  </div>
                  <h2 className="customer-book-title">{book.title}</h2>
                  <p className="customer-book-author">{book.author}</p>
                  <p className="customer-book-description">{book.description || 'No description available.'}</p>
                  <div className="customer-book-actions">
                    <strong>Rs {book.price}</strong>
                    <button
                      className="customer-add"
                      onClick={() => addToCart(book)}
                      disabled={book.stock <= 0}
                    >
                      {book.stock > 0 ? 'Add to cart' : 'Unavailable'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>

      {cartOpen && (
        <div className="cart-shell" onClick={() => setCartOpen(false)}>
          <aside className="cart-panel" onClick={(event) => event.stopPropagation()}>
            {placedOrder ? (
              <>
                <div className="cart-header">
                  <div>
                    <p className="customer-kicker">Order placed</p>
                    <h2>Your Bill</h2>
                  </div>
                  <button className="cart-close" onClick={() => { setPlacedOrder(null); setCartOpen(false); }}>Close</button>
                </div>

                <div className="bill-receipt" id="bill-receipt-print">
                  <div className="bill-shop-name">Kitab</div>
                  <div className="bill-meta">
                    <span>Order #{placedOrder._id.slice(-6).toUpperCase()}</span>
                    <span>{new Date(placedOrder.createdAt).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="bill-customer">
                    <div>{placedOrder.customerSnapshot.name}</div>
                    <div>{placedOrder.customerSnapshot.email}</div>
                    <div>{placedOrder.customerSnapshot.phone}</div>
                  </div>
                  <div className="bill-items">
                    {placedOrder.items.map((item) => (
                      <div key={item.book._id || item.book} className="bill-item-row">
                        <span>{item.book.title || 'Book'} × {item.quantity}</span>
                        <span>Rs {item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>
                  <div className="bill-total-row">
                    <span>Total</span>
                    <strong>Rs {placedOrder.total}</strong>
                  </div>
                  <div className="bill-payment-row">
                    <span>Payment method</span>
                    <strong>{placedOrder.paymentMethod}</strong>
                  </div>
                  <div className="bill-pickup-note">
                    Please pay this amount at the billing counter and collect your books. Show this bill (or your order number) to the staff.
                  </div>
                </div>

                <button className="checkout-button" onClick={() => window.print()}>Print bill</button>
              </>
            ) : (
              <>
                <div className="cart-header">
                  <div>
                    <p className="customer-kicker">Checkout</p>
                    <h2>Your Cart</h2>
                  </div>
                  <button className="cart-close" onClick={() => setCartOpen(false)}>Close</button>
                </div>

                <div className="cart-items">
                  {cart.length === 0 ? (
                    <div className="cart-empty">Your cart is empty.</div>
                  ) : cart.map((item) => (
                    <div key={item.book} className="cart-item">
                      <BookCover src={item.coverUrl} title={item.title} />
                      <div className="cart-item-main">
                        <h3>{item.title}</h3>
                        <p>{item.author}</p>
                        <strong>Rs {item.price * item.quantity}</strong>
                      </div>
                      <div className="cart-quantity">
                        <button onClick={() => changeQuantity(item.book, -1)}>-</button>
                        <span>{item.quantity}</span>
                        <button onClick={() => changeQuantity(item.book, 1)} disabled={item.quantity >= item.stock}>+</button>
                        <button className="cart-remove" onClick={() => removeFromCart(item.book)}>Remove</button>
                      </div>
                    </div>
                  ))}
                </div>

                {cart.length > 0 && (
                  <>
                    <div className="checkout-form">
                      <div className="form-row">
                        <label>Name</label>
                        <input value={customer.name} onChange={(event) => updateCustomer('name', event.target.value)} />
                      </div>
                      <div className="form-row">
                        <label>Email</label>
                        <input type="email" value={customer.email} onChange={(event) => updateCustomer('email', event.target.value)} />
                      </div>
                      <div className="form-row">
                        <label>Phone</label>
                        <input value={customer.phone} onChange={(event) => updateCustomer('phone', event.target.value)} />
                      </div>
                      <div className="form-row">
                        <label>Payment method</label>
                        <select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)}>
                          <option>UPI</option>
                          <option>Card</option>
                          <option>Cash</option>
                        </select>
                      </div>
                    </div>

                    <p className="pay-at-counter-note">
                      You'll pay at the billing counter when you collect your books. This just reserves your order.
                    </p>

                    <div className="cart-total">
                      <span>Total</span>
                      <strong>Rs {cartTotal}</strong>
                    </div>
                    <button className="checkout-button" onClick={placeOrder} disabled={placingOrder}>
                      {placingOrder ? 'Placing order...' : 'Place order'}
                    </button>
                  </>
                )}
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}

export default CustomerBooks;
