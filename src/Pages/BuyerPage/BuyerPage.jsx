import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Icon from '../../Components/IconComponent/Icon';
import BrandLogo from '../../Components/BrandLogoComponent/BrandLogo';
import ThemeToggle from '../../Components/ThemeToggleComponent/ThemeToggle';
import Modal from '../../Components/ModalComponent/Modal';
import { useAuth } from '../../Context/AuthContext';
import { useCart } from '../../Context/CartContext';
import { productService } from '../../Services/productService';
import { categoryService } from '../../Services/categoryService';
import { orderService } from '../../Services/orderService';
import { notificationService } from '../../Services/notificationService';
import { userService } from '../../Services/userService';
import { extractApiError, resolveAssetUrl } from '../../Services/api';
import { showToast } from '../../Components/PopupMessageComponent/PopupMessage';

function mapOrderStatusToUi(rawStatus) {
  const s = String(rawStatus || 'PENDING').toUpperCase();
  const label = s.charAt(0) + s.slice(1).toLowerCase();
  const stepMap = { PENDING: 1, CONFIRMED: 2, SHIPPED: 3, DELIVERED: 4, CANCELLED: 0, FAILED: 0 };
  return { rawStatus: s, statusLabel: label, step: stepMap[s] ?? 1 };
}

function formatDateLabel(iso) {
  if (!iso) return 'Recently';
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    return d.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return String(iso);
  }
}

function inferCategoryIcon(name = '') {
  const n = String(name).toLowerCase();
  if (n.includes('stor') || n.includes('shelf')) return 'layers';
  if (n.includes('devic') || n.includes('scan') || n.includes('pos')) return 'cpu';
  if (n.includes('pack') || n.includes('label') || n.includes('tape')) return 'tag';
  if (n.includes('equip') || n.includes('pallet')) return 'truck';
  if (n.includes('safe') || n.includes('vest')) return 'shield';
  return 'box';
}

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
  } = useCart();

  const [products, setProducts] = useState([]);
  const [categoryList, setCategoryList] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);

  const [activeTab, setActiveTab] = useState(() => {
    const hash = window.location.hash.replace('#', '');
    return hash || 'shop';
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortOption, setSortOption] = useState('feat'); // feat, lo, hi
  const [orderTab, setOrderTab] = useState('All');

  // Orders State
  const [orders, setOrders] = useState([]);

  // Notifications
  const [notifications, setNotifications] = useState([]);

  // Checkout address
  const [shippingAddress, setShippingAddress] = useState('42 Galle Road, Colombo 03');
  const [deliveryNotes, setDeliveryNotes] = useState('');

  // Profile Form
  const [profileName, setProfileName] = useState(user?.fullName || user?.name || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [profileEmail, setProfileEmail] = useState(user?.email || '');
  const [profileAddress, setProfileAddress] = useState('42 Galle Road, Colombo 03');

  const fetchShopData = async () => {
    setLoadingProducts(true);
    try {
      const [prodRes, catRes] = await Promise.allSettled([
        productService.getAll(),
        categoryService.getAll(),
      ]);

      const cats = catRes.status === 'fulfilled' && Array.isArray(catRes.value) ? catRes.value : [];
      setCategoryList(cats);
      const catMap = Object.fromEntries(cats.map((c) => [c.id, c.name]));

      if (prodRes.status === 'fulfilled' && Array.isArray(prodRes.value)) {
        const mapped = prodRes.value
          .filter((p) => p.isActive !== false)
          .map((p) => {
            const catName = catMap[p.categoryId] || 'General';
            return {
              ...p,
              n: p.name,
              c: catName,
              p: Number(p.price || 0),
              s: Number(p.quantityAvailable ?? 0),
              lowThreshold: Number(p.lowStockThreshold ?? 10),
              i: inferCategoryIcon(catName || p.name),
              resolvedImageUrl: resolveAssetUrl(p.imageUrl),
            };
          });
        setProducts(mapped);
      }
    } catch (err) {
      showToast(extractApiError(err, 'Failed to load catalog'), 'error');
    } finally {
      setLoadingProducts(false);
    }
  };

  const fetchBuyerOrders = async () => {
    try {
      const data = await orderService.getMyOrders();
      if (Array.isArray(data)) {
        const mapped = data.map((o) => {
          const ui = mapOrderStatusToUi(o.status);
          return {
            ...o,
            displayNumber: o.orderNumber || `ORD-${o.id}`,
            placed: `Placed ${formatDateLabel(o.createdAt)}${o.shippingAddress ? ` · ${o.shippingAddress}` : ''}`,
            status: ui.statusLabel,
            rawStatus: ui.rawStatus,
            step: ui.step,
            items: Array.isArray(o.items)
              ? o.items.map((it) => ({
                  name: `${it.productName || `Item #${it.productId}`} × ${it.quantity}`,
                  price: Number(it.subtotal ?? (Number(it.unitPrice || 0) * Number(it.quantity || 0))),
                }))
              : [],
            total: Number(o.totalAmount || 0),
          };
        });
        setOrders(mapped);
      }
    } catch {
      // Ignore quietly if unauthenticated in preview
    }
  };

  const fetchBuyerNotifications = async () => {
    try {
      const pageData = await notificationService.getMy(0, 20);
      const list = Array.isArray(pageData?.content) ? pageData.content : [];
      setNotifications(
        list.map((n) => ({
          id: n.id,
          title: n.title || n.message || n.type || 'Notification',
          message: n.message,
          time: formatDateLabel(n.createdAt || n.sentAt),
          unread: !n.readAt,
          icon: String(n.type || '').toUpperCase().includes('ORDER') ? 'truck' : 'bell',
        }))
      );
    } catch {
      // Ignore quietly if unavailable
    }
  };

  const fetchProfile = async () => {
    if (!user?.email) return;
    try {
      const me = await userService.getMe(user.email);
      setProfileName(me.fullName || user.name || '');
      setProfilePhone(me.phone || '');
      setProfileEmail(me.email || user.email || '');
    } catch {
      // Keep auth context defaults
    }
  };

  useEffect(() => {
    fetchShopData();
    fetchBuyerOrders();
    fetchBuyerNotifications();
    fetchProfile();
  }, [user?.email]);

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

  const categories = [
    'All',
    ...new Set([
      ...categoryList.filter((c) => c.isActive !== false).map((c) => c.name),
      ...products.map((p) => p.c),
    ]),
  ];

  const filteredProducts = products
    .filter((p) => {
      const matchesCat = selectedCategory === 'All' || p.c === selectedCategory;
      const q = searchQuery.toLowerCase();
      const matchesQuery =
        p.n.toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    })
    .sort((a, b) => {
      if (sortOption === 'lo') return a.p - b.p;
      if (sortOption === 'hi') return b.p - a.p;
      return a.id - b.id;
    });

  const handleAddToCart = (product) => {
    const result = addToCart(product, product.s);
    showToast(result.message, result.success ? 'success' : 'error');
  };

  const handleCancelOrder = async (orderId) => {
    try {
      const msg = await orderService.cancelOrder(orderId);
      showToast(typeof msg === 'string' && msg ? msg : 'Order cancelled — stock released');
      await Promise.all([fetchBuyerOrders(), fetchShopData()]);
    } catch (err) {
      showToast(extractApiError(err, 'Unable to cancel order'), 'error');
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0 || placingOrder) return;
    setPlacingOrder(true);
    try {
      const msg = await orderService.placeOrder({
        shippingAddress: shippingAddress.trim(),
        notes: deliveryNotes.trim(),
        items: cartItems.map((item) => ({
          productId: item.id,
          quantity: item.q,
        })),
      });
      clearCart();
      setIsCheckoutOpen(false);
      showToast(typeof msg === 'string' && msg ? msg : 'Order placed — stock reserved');
      await Promise.all([fetchBuyerOrders(), fetchShopData(), fetchBuyerNotifications()]);
      switchTab('orders');
    } catch (err) {
      showToast(extractApiError(err, 'Failed to place order'), 'error');
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <>
      {/* SHOP NAVIGATION */}
      <header className="shop-nav">
        <div className="container">
          <BrandLogo to="/" />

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

        {/* MOBILE TAB SWITCHER */}
        <nav className="mobile-shop-tabs" aria-label="Mobile Shop Navigation">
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
            My orders ({orders.length})
          </button>
          <button
            className={activeTab === 'profile' ? 'active' : ''}
            onClick={() => switchTab('profile')}
          >
            Profile
          </button>
        </nav>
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
                    {p.resolvedImageUrl ? (
                      <img
                        src={p.resolvedImageUrl}
                        alt={p.n}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <Icon name={p.i} />
                    )}
                    <span style={{ position: 'absolute', top: '12px', left: '12px' }}>
                      {p.s === 0 ? (
                        <span className="badge bad">Out of stock</span>
                      ) : p.s <= (p.lowThreshold || 10) ? (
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

            {!loadingProducts && filteredProducts.length === 0 && (
              <div className="empty" id="none">
                <Icon name="search" />
                <b>No products found</b>
                <p>Try a different search or category.</p>
              </div>
            )}
          </section>
        )}

        {/* ORDERS TAB */}
        {activeTab === 'orders' && (() => {
          const filteredOrders =
            orderTab === 'All'
              ? orders
              : orders.filter((o) => o.status === orderTab);

          const orderSteps = [
            { step: 1, label: 'Placed' },
            { step: 2, label: 'Confirmed' },
            { step: 3, label: 'Shipped' },
            { step: 4, label: 'Delivered' },
          ];

          return (
            <section className="view active" id="v-orders" style={{ padding: 0 }}>
              <div className="head-row" style={{ marginTop: '32px' }}>
                <div>
                  <h2>My orders</h2>
                  <p>Track every order from confirmation to delivery.</p>
                </div>

                <div className="tabs" role="tablist" aria-label="Filter orders">
                  {['All', 'Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].map((status) => (
                    <button
                      key={status}
                      type="button"
                      role="tab"
                      aria-selected={orderTab === status}
                      className={orderTab === status ? 'active' : ''}
                      onClick={() => setOrderTab(status)}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="empty">
                  <Icon name="box" />
                  <b>No {orderTab.toLowerCase()} orders</b>
                  <p>Orders matching this status will appear here.</p>
                </div>
              ) : (
                filteredOrders.map((order, idx) => {
                  const isCancelled = order.status === 'Cancelled';
                  return (
                    <article
                      className="order"
                      key={order.id}
                      style={{ '--n': idx }}
                    >
                      <div className="order-head">
                        <div>
                          <b>{order.displayNumber || order.id}</b><br />
                          <small className="faint">{order.placed}</small>
                        </div>
                        <span
                          className={`badge ${
                            order.status === 'Delivered'
                              ? 'ok'
                              : order.status === 'Pending'
                              ? 'warn'
                              : isCancelled
                              ? 'bad'
                              : 'info'
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>

                      <div className="tl">
                        {orderSteps.map((s) => {
                          const isDone = !isCancelled && order.step >= s.step;
                          const isCancelStep = isCancelled && s.step === 1;
                          return (
                            <div
                              key={s.step}
                              className={`st ${isDone ? 'done' : ''} ${isCancelStep ? 'cancelled' : ''}`.trim()}
                            >
                              <i>
                                {isDone && <Icon name="check" />}
                                {isCancelStep && <Icon name="x" />}
                              </i>
                              <span>{isCancelStep ? 'Cancelled' : s.label}</span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="order-items">
                        {order.items.map((it, itemIdx) => (
                          <div key={itemIdx}>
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
                        {isCancelled && (
                          <span className="muted" style={{ fontSize: '.88rem' }}>
                            Order cancelled — reserved stock released
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })
              )}
            </section>
          );
        })()}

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
                  {(profileName || 'SP').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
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
                <input className="input" value={profileEmail} disabled />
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
              {notifications.length === 0 ? (
                <div className="empty">
                  <Icon name="bell" />
                  <b>No notifications yet</b>
                  <p>Order and delivery updates will appear here.</p>
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    className="li"
                    key={n.id}
                    style={{ cursor: 'pointer' }}
                    onClick={async () => {
                      if (!n.unread) return;
                      try {
                        await notificationService.markAsRead(n.id);
                        setNotifications((prev) =>
                          prev.map((item) => (item.id === n.id ? { ...item, unread: false } : item))
                        );
                      } catch {
                        // Ignore
                      }
                    }}
                  >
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
                ))
              )}
            </div>
          </div>

          <footer>
            <button
              className="btn ghost block"
              onClick={async () => {
                try {
                  await notificationService.markAllAsRead();
                  setNotifications(notifications.map((n) => ({ ...n, unread: false })));
                  showToast('All marked as read');
                } catch (err) {
                  showToast(extractApiError(err, 'Unable to update notifications'), 'error');
                }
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
            <button className="btn primary" type="submit" disabled={placingOrder}>
              {placingOrder ? 'Placing order...' : 'Place order'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
