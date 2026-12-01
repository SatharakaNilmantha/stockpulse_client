import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Icon from '../../Components/IconComponent/Icon';
import ThemeToggle from '../../Components/ThemeToggleComponent/ThemeToggle';
import Modal from '../../Components/ModalComponent/Modal';
import { useAuth } from '../../Context/AuthContext';
import { useCart } from '../../Context/CartContext';
import { showToast } from '../../Components/PopupMessageComponent/PopupMessage';

export default function BuyerPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const {
    cart,
    items: cartItems,
    cartCount,
    subtotal,
    total,
    addToCart,
    updateQty,
    clearCart,
    isCartOpen,
    setIsCartOpen,
    isNotifOpen,
    setIsNotifOpen,
    isCheckoutOpen,
    setIsCheckoutOpen,
    INITIAL_PRODUCTS
  } = useCart();

  const [activeTab, setActiveTab] = useState(() => {
    const hash = window.location.hash.replace('#', '');
    return hash || 'shop';
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortOption, setSortOption] = useState('feat'); // feat, lo, hi

  // Orders State
  const [orders, setOrders] = useState([
    {
      id: 'ORD-0418',
      placed: 'Placed today, 10:42 AM',
      status: 'Pending',
      step: 1,
      items: [
        { name: 'Barcode Scanner X2 × 2', price: 37800 },
        { name: 'Thermal Label Roll × 8', price: 10000 },
      ],
      total: 47800,
    },
    {
      id: 'ORD-0415',
      placed: 'Placed Nov 26 · Ships to Colombo 03',
      status: 'Shipped',
      step: 3,
      items: [
        { name: 'Pallet Jack 2.5T × 4', price: 24800 },
      ],
      total: 248000,
      expected: 'Expected: Dec 1',
    },
    {
      id: 'ORD-0409',
      placed: 'Placed Nov 20',
      status: 'Delivered',
      step: 4,
      items: [
        { name: 'Safety Vest Hi-Vis × 3', price: 6300 },
      ],
      total: 6300,
    },
  ]);

  // Notifications
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'ORD-0415 has shipped', time: '2 hours ago', unread: true, icon: 'truck' },
    { id: 2, title: 'ORD-0418 received', time: 'Today, 10:42 AM', unread: true, icon: 'check' },
    { id: 3, title: 'ORD-0409 delivered', time: 'Nov 23', unread: false, icon: 'check' },
  ]);

  // Checkout address
  const [shippingAddress, setShippingAddress] = useState('42 Galle Road, Colombo 03');
  const [deliveryNotes, setDeliveryNotes] = useState('');

  // Profile Form
  const [profileName, setProfileName] = useState('Nimal Perera');
  const [profilePhone, setProfilePhone] = useState('077 123 4567');
  const [profileAddress, setProfileAddress] = useState('42 Galle Road, Colombo 03');

  useEffect(() => {
    const hash = location.hash.replace('#', '');
    if (hash && ['shop', 'orders', 'profile'].includes(hash)) {
      setActiveTab(hash);
    }
  }, [location.hash]);

  const switchTab = (tab) => {
    setActiveTab(tab);
    window.location.hash = tab;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const categories = ['All', ...new Set(INITIAL_PRODUCTS.map(p => p.c))];

  const filteredProducts = INITIAL_PRODUCTS.filter(p => {
    const matchesCat = selectedCategory === 'All' || p.c === selectedCategory;
    const matchesQuery = p.n.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesQuery;
  }).sort((a, b) => {
    if (sortOption === 'lo') return a.p - b.p;
    if (sortOption === 'hi') return b.p - a.p;
    return a.id - b.id;
  });

  const handleAddToCart = (product) => {
    const result = addToCart(product);
    showToast(result.message, result.success ? 'success' : 'error');
  };

  const handleCancelOrder = (orderId) => {
    setOrders(orders.map(o => o.id === orderId ? { ...o, status: 'Cancelled', step: 0 } : o));
    showToast('Order cancelled — stock released');
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    const newOrder = {
      id: `ORD-0${Math.floor(400 + Math.random() * 600)}`,
      placed: 'Placed just now',
      status: 'Pending',
      step: 1,
      items: cartItems.map(item => ({
        name: `${item.n} × ${item.q}`,
        price: item.p * item.q,
      })),
      total: total,
    };

    setOrders([newOrder, ...orders]);
    clearCart();
    setIsCheckoutOpen(false);
    showToast('Order placed — stock reserved');
    switchTab('orders');
  };

  return (
    <>
      {/* SHOP NAVIGATION */}
      <header className="shop-nav">
        <div className="container">
          <Link to="/" className="logo">
            <span className="logo-mark"><Icon name="pulse" /></span>
            StockPulse
          </Link>

          <nav className="shop-tabs" aria-label="Shop">
            <button
              className={activeTab === 'shop' ? 'active' : ''}
              onClick={() => switchTab('shop')}
            >
              Shop
            </button>
            <button
              className={activeTab === 'orders' ? 'active' : ''}
              onClick={() => switchTab('orders')}
            >
              My orders
            </button>
            <button
              className={activeTab === 'profile' ? 'active' : ''}
              onClick={() => switchTab('profile')}
            >
              Profile
            </button>
          </nav>

          <label className="search">
            <Icon name="search" />
            <input
              placeholder="Search products…"
              aria-label="Search products"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </label>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <ThemeToggle />
            <button
              className="iconbtn"
              aria-label="Notifications"
              onClick={() => setIsNotifOpen(true)}
            >
              <Icon name="bell" />
              {notifications.some(n => n.unread) && <i className="dot"></i>}
            </button>
            <button
              className="iconbtn"
              aria-label="Cart"
              onClick={() => setIsCartOpen(true)}
            >
              <Icon name="cart" />
              <span className={`cart-count ${cartCount > 0 ? 'bump' : ''}`}>
                {cartCount}
              </span>
            </button>
            <button
              type="button"
              className="iconbtn"
              aria-label="Log out"
              onClick={() => {
                logout();
                navigate('/login');
                showToast('Logged out');
              }}
            >
              <Icon name="logout" />
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="container" style={{ paddingBottom: '80px', minHeight: '80vh' }}>
        {/* SHOP TAB */}
        {activeTab === 'shop' && (
          <section className="view active" id="v-shop" style={{ padding: 0 }}>
            <div className="banner">
              <div>
                <span className="eyebrow">Welcome back, {user?.name || 'Nimal'}</span>
                <h2 style={{ marginTop: '8px' }}>Fresh stock arrived this week.</h2>
                <p>Live availability — what you see is what we can ship.</p>
              </div>
              <button
                type="button"
                className="btn primary"
                onClick={() => {
                  document.querySelector('.products')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Browse products
              </button>
            </div>

            <div className="head-row">
              <div>
                <h2>All products</h2>
                <p id="count" className="muted">
                  {filteredProducts.length} products
                </p>
              </div>
              <div className="tools">
                <select
                  className="select"
                  id="sort"
                  style={{ width: '190px' }}
                  aria-label="Sort"
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value)}
                >
                  <option value="feat">Featured</option>
                  <option value="lo">Price: low to high</option>
                  <option value="hi">Price: high to low</option>
                </select>
              </div>
            </div>

            {/* Category Chips */}
            <div className="chips" id="chips" style={{ marginBottom: '24px' }}>
              {categories.map((c) => (
                <button
                  key={c}
                  className={`chip ${c === selectedCategory ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(c)}
                >
                  {c}
                </button>
              ))}
            </div>

            {/* Products Grid */}
            <div className="products" id="grid">
              {filteredProducts.map((p, i) => (
                <article className="prod" key={p.id} style={{ '--n': i }}>
                  <div className="img">
                    <Icon name={p.i} />
                    <span style={{ position: 'absolute', top: '12px', left: '12px' }}>
                      {p.s === 0 ? (
                        <span className="badge bad">Out of stock</span>
                      ) : p.s <= 10 ? (
                        <span className="badge warn">Only {p.s} left</span>
                      ) : (
                        <span className="badge ok">In stock</span>
                      )}
                    </span>
                  </div>
                  <div className="info">
                    <span className="cat">{p.c}</span>
                    <h3>{p.n}</h3>
                    <div className="meta">
                      <span className="price">Rs. {p.p.toLocaleString()}</span>
                      {p.s === 0 ? (
                        <button className="btn sm ghost" disabled style={{ opacity: 0.5 }}>
                          Unavailable
                        </button>
                      ) : (
                        <button
                          className="btn sm primary"
                          onClick={() => handleAddToCart(p)}
                        >
                          <Icon name="plus" />
                          Add
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="empty" id="none">
                <Icon name="search" />
                <b>No products found</b>
                <p>Try a different search or category.</p>
              </div>
            )}
          </section>
        )}

        {/* ORDERS TAB */}
        {activeTab === 'orders' && (
          <section className="view active" id="v-orders" style={{ padding: 0 }}>
            <div className="head-row" style={{ marginTop: '32px' }}>
              <div>
                <h2>My orders</h2>
                <p>Track every order from confirmation to delivery.</p>
              </div>
            </div>

            {orders.map((order) => (
              <article className="order" key={order.id}>
                <div className="order-head">
                  <div>
                    <b>{order.id}</b><br />
                    <small className="faint">{order.placed}</small>
                  </div>
                  <span
                    className={`badge ${
                      order.status === 'Delivered'
                        ? 'ok'
                        : order.status === 'Pending'
                        ? 'warn'
                        : order.status === 'Cancelled'
                        ? 'bad'
                        : 'info'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="tl">
                  <div className={`st ${order.step >= 1 ? 'done' : ''}`}>
                    {order.step >= 1 ? <Icon name="check" /> : <i></i>}
                    Placed
                  </div>
                  <div className={`st ${order.step >= 2 ? 'done' : ''}`}>
                    {order.step >= 2 ? <Icon name="check" /> : <i></i>}
                    Confirmed
                  </div>
                  <div className={`st ${order.step >= 3 ? 'done' : ''}`}>
                    {order.step >= 3 ? <Icon name="check" /> : <i></i>}
                    Shipped
                  </div>
                  <div className={`st ${order.step >= 4 ? 'done' : ''}`}>
                    {order.step >= 4 ? <Icon name="check" /> : <i></i>}
                    Delivered
                  </div>
                </div>

                <div className="order-items">
                  {order.items.map((it, idx) => (
                    <div key={idx}>
                      <span>{it.name}</span>
                      <span>Rs. {it.price.toLocaleString()}</span>
                    </div>
                  ))}
                </div>

                <div className="order-foot">
                  <b className="price">Rs. {order.total.toLocaleString()}</b>
                  {order.status === 'Pending' && (
                    <button
                      className="btn danger sm"
                      onClick={() => handleCancelOrder(order.id)}
                    >
                      Cancel order
                    </button>
                  )}
                  {order.status === 'Shipped' && (
                    <span className="muted" style={{ fontSize: '.88rem' }}>
                      {order.expected || 'Expected soon'}
                    </span>
                  )}
                  {order.status === 'Delivered' && (
                    <button
                      className="btn ghost sm"
                      onClick={() => switchTab('shop')}
                    >
                      Order again
                    </button>
                  )}
                </div>
              </article>
            ))}
          </section>
        )}

        {/* PROFILE TAB */}
        {activeTab === 'profile' && (
          <section className="view active" id="v-profile" style={{ padding: 0 }}>
            <div className="head-row" style={{ marginTop: '32px' }}>
              <div>
                <h2>Profile</h2>
                <p>Your account details.</p>
              </div>
            </div>

            <form
              className="panel"
              style={{ maxWidth: '640px' }}
              onSubmit={(e) => {
                e.preventDefault();
                showToast('Profile updated');
              }}
            >
              <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '22px' }}>
                <div className="avatar" style={{ width: '64px', height: '64px', fontSize: '1.2rem' }}>
                  NP
                </div>
                <div>
                  <b style={{ fontSize: '1.1rem' }}>{profileName}</b><br />
                  <span className="badge info">Buyer</span>
                </div>
              </div>

              <div className="row2">
                <div className="field">
                  <label>Full name</label>
                  <input
                    className="input"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>Phone</label>
                  <input
                    className="input"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="field">
                <label>Email</label>
                <input className="input" defaultValue="nimal@mail.com" disabled />
              </div>

              <div className="field">
                <label>Default shipping address</label>
                <textarea
                  className="textarea"
                  style={{ minHeight: '80px' }}
                  value={profileAddress}
                  onChange={(e) => setProfileAddress(e.target.value)}
                />
              </div>

              <button className="btn primary" type="submit">
                Save changes
              </button>
            </form>
          </section>
        )}
      </main>

      {/* CART DRAWER */}
      <div
        className={`drawer-ov ${isCartOpen ? 'open' : ''}`}
        id="d-cart"
        onClick={(e) => {
          if (e.target.id === 'd-cart') setIsCartOpen(false);
        }}
      >
        <aside className="drawer" aria-label="Cart">
          <header>
            <h3 style={{ fontSize: '1.2rem' }}>Your cart</h3>
            <button
              className="iconbtn"
              onClick={() => setIsCartOpen(false)}
              aria-label="Close"
            >
              <Icon name="x" />
            </button>
          </header>

          <div className="body" id="cart-body">
            {cartItems.length > 0 ? (
              cartItems.map((item) => (
                <div className="cart-item" key={item.id}>
                  <div className="thumb"><Icon name={item.i} /></div>
                  <div style={{ flex: 1 }}>
                    <b style={{ fontSize: '.95rem' }}>{item.n}</b><br />
                    <small className="faint">Rs. {item.p.toLocaleString()}</small>
                  </div>
                  <div className="qty">
                    <button
                      onClick={() => updateQty(item.id, -1)}
                      aria-label="Decrease"
                    >
                      −
                    </button>
                    <span>{item.q}</span>
                    <button
                      onClick={() => updateQty(item.id, 1)}
                      aria-label="Increase"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty">
                <Icon name="cart" />
                <b>Your cart is empty</b>
                <p>Add something from the shop.</p>
              </div>
            )}
          </div>

          {cartItems.length > 0 && (
            <footer id="cart-foot">
              <div className="sum">
                <span>Subtotal</span>
                <span>Rs. {subtotal.toLocaleString()}</span>
              </div>
              <div className="sum">
                <span>Shipping</span>
                <span>Free</span>
              </div>
              <div className="sum total">
                <span>Total</span>
                <span>Rs. {total.toLocaleString()}</span>
              </div>
              <button
                className="btn primary block"
                style={{ marginTop: '14px' }}
                onClick={() => {
                  setIsCartOpen(false);
                  setIsCheckoutOpen(true);
                }}
              >
                Checkout <Icon name="arrow" />
              </button>
            </footer>
          )}
        </aside>
      </div>

      {/* NOTIFICATIONS DRAWER */}
      <div
        className={`drawer-ov ${isNotifOpen ? 'open' : ''}`}
        id="d-notif"
        onClick={(e) => {
          if (e.target.id === 'd-notif') setIsNotifOpen(false);
        }}
      >
        <aside className="drawer" aria-label="Notifications">
          <header>
            <h3 style={{ fontSize: '1.2rem' }}>Notifications</h3>
            <button
              className="iconbtn"
              onClick={() => setIsNotifOpen(false)}
              aria-label="Close"
            >
              <Icon name="x" />
            </button>
          </header>

          <div className="body">
            <div className="list">
              {notifications.map((n) => (
                <div className="li" key={n.id}>
                  <div className="thumb"><Icon name={n.icon} /></div>
                  <div className="grow">
                    <b>{n.title}</b>
                    <small>{n.time}</small>
                  </div>
                  {n.unread ? (
                    <span className="badge bad">New</span>
                  ) : (
                    <span className="badge mute">Read</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <footer>
            <button
              className="btn ghost block"
              onClick={() => {
                setNotifications(notifications.map(n => ({ ...n, unread: false })));
                showToast('All marked as read');
              }}
            >
              Mark all as read
            </button>
          </footer>
        </aside>
      </div>

      {/* CHECKOUT MODAL */}
      <Modal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        title="Checkout"
        subtitle="Confirm delivery details. Stock is reserved when you place the order."
      >
        <form onSubmit={handlePlaceOrder}>
          <div className="field">
            <label>Shipping address</label>
            <textarea
              className="textarea"
              style={{ minHeight: '90px' }}
              required
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
            />
          </div>
          <div className="field">
            <label>Notes (optional)</label>
            <input
              className="input"
              placeholder="Delivery instructions"
              value={deliveryNotes}
              onChange={(e) => setDeliveryNotes(e.target.value)}
            />
          </div>
          <div className="panel" style={{ background: 'var(--c1)', marginBottom: '18px' }}>
            <div className="sum">
              <span>Items</span>
              <span>{cartCount}</span>
            </div>
            <div className="sum total">
              <span>Total</span>
              <span>Rs. {total.toLocaleString()}</span>
            </div>
          </div>
          <div className="modal-foot">
            <button
              type="button"
              className="btn ghost"
              onClick={() => setIsCheckoutOpen(false)}
            >
              Back
            </button>
            <button className="btn primary" type="submit">
              Place order
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
