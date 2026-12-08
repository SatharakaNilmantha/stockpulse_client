import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Icon from '../../Components/IconComponent/Icon';
import BrandLogo from '../../Components/BrandLogoComponent/BrandLogo';
import ThemeToggle from '../../Components/ThemeToggleComponent/ThemeToggle';
import Modal from '../../Components/ModalComponent/Modal';
import { useAuth } from '../../Context/AuthContext';
import { productService } from '../../Services/productService';
import { categoryService } from '../../Services/categoryService';
import { orderService } from '../../Services/orderService';
import { notificationService } from '../../Services/notificationService';
import { userService } from '../../Services/userService';
import { extractApiError, resolveAssetUrl } from '../../Services/api';
import { showToast } from '../../Components/PopupMessageComponent/PopupMessage';

function inferCategoryIcon(name = '') {
  const n = String(name).toLowerCase();
  if (n.includes('stor') || n.includes('shelf')) return 'layers';
  if (n.includes('devic') || n.includes('scan') || n.includes('pos')) return 'cpu';
  if (n.includes('pack') || n.includes('label') || n.includes('tape')) return 'tag';
  if (n.includes('equip') || n.includes('pallet')) return 'truck';
  if (n.includes('safe') || n.includes('vest')) return 'shield';
  return 'box';
}

function formatDateTime(iso) {
  if (!iso) return 'Just now';
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    return d.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return String(iso);
  }
}

const INITIAL_PRODUCTS = [
  { id: 1, name: 'Industrial Shelf Unit', subtitle: 'Heavy-duty steel', sku: 'SKU-1001', category: 'Storage', price: 24500, available: 120, reserved: 6, status: 'ok', stockPercent: 80, icon: 'layers' },
  { id: 2, name: 'Barcode Scanner X2', subtitle: 'Wireless, 2D', sku: 'SKU-2040', category: 'Devices', price: 18900, available: 8, reserved: 3, status: 'low', stockPercent: 22, icon: 'cpu' },
  { id: 3, name: 'Thermal Label Roll', subtitle: '100×150 mm', sku: 'SKU-3012', category: 'Packaging', price: 1250, available: 3, reserved: 0, status: 'low', stockPercent: 8, icon: 'tag' },
  { id: 4, name: 'Pallet Jack 2.5T', subtitle: 'Manual hydraulic', sku: 'SKU-1180', category: 'Equipment', price: 62000, available: 34, reserved: 2, status: 'ok', stockPercent: 55, icon: 'truck' },
  { id: 5, name: 'Safety Vest Hi-Vis', subtitle: 'Size L', sku: 'SKU-4400', category: 'Safety', price: 2100, available: 0, reserved: 0, status: 'out', stockPercent: 2, icon: 'shield' },
];

const INITIAL_CATEGORIES = [
  { id: 1, name: 'Storage', desc: 'Shelving, racks and bins', count: 148, active: true, icon: 'layers' },
  { id: 2, name: 'Devices', desc: 'Scanners, printers and terminals', count: 76, active: true, icon: 'cpu' },
  { id: 3, name: 'Packaging', desc: 'Labels, wrap and boxes', count: 212, active: true, icon: 'box2' },
  { id: 4, name: 'Equipment', desc: 'Pallet jacks and trolleys', count: 41, active: true, icon: 'truck' },
  { id: 5, name: 'Safety', desc: 'PPE and signage', count: 93, active: true, icon: 'shield' },
  { id: 6, name: 'Seasonal', desc: 'Limited-time items', count: 0, active: false, icon: 'tag' },
];

const INITIAL_MOVEMENTS = [
  { id: 1, time: '10:42 AM', product: 'Barcode Scanner X2', type: 'RESERVE', qty: '−2', ref: 'ORD-0418', by: 'System' },
  { id: 2, time: '09:30 AM', product: 'Industrial Shelf Unit', type: 'IN', qty: '+50', ref: 'PO-7721', by: 'Tharushi M.' },
  { id: 3, time: '09:05 AM', product: 'Pallet Jack 2.5T', type: 'OUT', qty: '−4', ref: 'ORD-0415', by: 'System' },
  { id: 4, time: 'Yesterday', product: 'Thermal Label Roll', type: 'ADJUST', qty: '−5', ref: 'Damaged', by: 'Ruwan B.' },
  { id: 5, time: 'Yesterday', product: 'Safety Vest Hi-Vis', type: 'IN', qty: '+200', ref: 'PO-7702', by: 'Tharushi M.' },
];

const INITIAL_ORDERS = [
  { id: 'ORD-0418', buyer: 'Nimal Perera', items: 3, total: 48500, status: 'PENDING' },
  { id: 'ORD-0417', buyer: 'Kasun Silva', items: 1, total: 12900, status: 'PENDING' },
  { id: 'ORD-0416', buyer: 'Sachini Rathnayake', items: 5, total: 91200, status: 'CONFIRMED' },
  { id: 'ORD-0415', buyer: 'Kasun Silva', items: 4, total: 248000, status: 'SHIPPED' },
  { id: 'ORD-0409', buyer: 'Nimal Perera', items: 2, total: 6400, status: 'DELIVERED' },
];

export default function ManagerPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const [activeView, setActiveView] = useState(() => {
    const hash = window.location.hash.replace('#', '');
    return hash || 'overview';
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Search & Filter States
  const [globalSearch, setGlobalSearch] = useState('');
  const [productTab, setProductTab] = useState('all'); // all, ok, low, out
  const [categoryTab, setCategoryTab] = useState('all');
  const [movementTab, setMovementTab] = useState('all');
  const [orderTab, setOrderTab] = useState('all');

  // Data States
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [movements, setMovements] = useState([]);
  const [orders, setOrders] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [profileData, setProfileData] = useState(null);
  const [saving, setSaving] = useState(false);

  // Modals
  const [prodModalOpen, setProdModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [prodImageFile, setProdImageFile] = useState(null);
  const [stockModalOpen, setStockModalOpen] = useState(false);
  const [stockTarget, setStockTarget] = useState(null);
  const [stockMovementType, setStockMovementType] = useState('IN');
  const [stockQty, setStockQty] = useState(1);
  const [stockRef, setStockRef] = useState('');
  const [stockNotes, setStockNotes] = useState('');

  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catActive, setCatActive] = useState(true);

  const [viewDetails, setViewDetails] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Product Form
  const [prodForm, setProdForm] = useState({
    name: '',
    sku: '',
    categoryId: '',
    price: '',
    quantity: 0,
    threshold: 10,
    desc: '',
    imageUrl: '',
  });

  // Profile tabs
  const [profileTab, setProfileTab] = useState(0);

  useEffect(() => {
    const hash = location.hash.replace('#', '');
    if (hash && ['overview', 'products', 'categories', 'movements', 'orders', 'alerts', 'profile'].includes(hash)) {
      setActiveView(hash);
    }
  }, [location.hash]);

  const switchView = (v) => {
    setActiveView(v);
    window.location.hash = v;
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const fetchMovementsForProducts = async (prodList) => {
    if (!Array.isArray(prodList) || prodList.length === 0) {
      setMovements([]);
      return;
    }
    const nameById = Object.fromEntries(prodList.map((p) => [p.id, p.name]));
    const results = await Promise.allSettled(
      prodList.slice(0, 25).map((p) => productService.getMovements(p.id))
    );
    const merged = [];
    results.forEach((res) => {
      if (res.status === 'fulfilled' && Array.isArray(res.value)) {
        res.value.forEach((m) => {
          const type = String(m.movementType || 'ADJUST').toUpperCase();
          const sign = type === 'OUT' || type === 'RESERVE' ? '−' : '+';
          merged.push({
            id: m.id,
            time: formatDateTime(m.createdAt),
            createdAtMs: m.createdAt ? new Date(m.createdAt).getTime() : 0,
            product: nameById[m.productId] || `Product #${m.productId}`,
            type,
            qty: `${sign}${Math.abs(Number(m.quantity || 0))}`,
            ref: m.referenceId || m.notes || '—',
            by: m.performedBy ? `User #${m.performedBy}` : 'System',
          });
        });
      }
    });
    merged.sort((a, b) => b.createdAtMs - a.createdAtMs);
    setMovements(merged);
  };

  const loadAllManagerData = async () => {
    try {
      const [prodRes, catRes, ordRes, notifRes] = await Promise.allSettled([
        productService.getAll(),
        categoryService.getAll(),
        orderService.getAllOrders(),
        notificationService.getMy(0, 20),
      ]);

      const rawCats = catRes.status === 'fulfilled' && Array.isArray(catRes.value) ? catRes.value : [];
      const rawProds = prodRes.status === 'fulfilled' && Array.isArray(prodRes.value) ? prodRes.value : [];
      const catNameMap = Object.fromEntries(rawCats.map((c) => [c.id, c.name]));

      const mappedProds = rawProds
        .filter((p) => p.isActive !== false)
        .map((p) => {
          const avail = Number(p.quantityAvailable ?? 0);
          const threshold = Number(p.lowStockThreshold ?? 10);
          const status = avail <= 0 ? 'out' : avail <= threshold ? 'low' : 'ok';
          const catName = catNameMap[p.categoryId] || 'Uncategorized';
          return {
            ...p,
            subtitle: p.description || 'Catalog item',
            category: catName,
            available: avail,
            reserved: Number(p.quantityReserved ?? 0),
            threshold,
            price: Number(p.price ?? 0),
            status,
            stockPercent: Math.min(100, Math.max(avail > 0 ? 8 : 0, Math.round((avail / Math.max(threshold * 4, 50)) * 100))),
            icon: inferCategoryIcon(catName || p.name),
            resolvedImageUrl: resolveAssetUrl(p.imageUrl),
          };
        });
      setProducts(mappedProds);

      const countsByCat = {};
      mappedProds.forEach((p) => {
        countsByCat[p.categoryId] = (countsByCat[p.categoryId] || 0) + 1;
      });
      setCategories(
        rawCats.map((c) => ({
          ...c,
          desc: c.description || 'Product category',
          count: countsByCat[c.id] || 0,
          active: c.isActive !== false,
          icon: inferCategoryIcon(c.name),
        }))
      );

      if (ordRes.status === 'fulfilled' && Array.isArray(ordRes.value)) {
        setOrders(
          ordRes.value.map((o) => ({
            ...o,
            displayId: o.orderNumber || `ORD-${o.id}`,
            buyer: o.shippingAddress || `Order #${o.id}`,
            itemsCount: Array.isArray(o.items) ? o.items.length : 0,
            itemsList: Array.isArray(o.items) ? o.items : [],
            total: Number(o.totalAmount || 0),
            status: String(o.status || 'PENDING').toUpperCase(),
          }))
        );
      }

      if (notifRes.status === 'fulfilled') {
        const list = Array.isArray(notifRes.value?.content) ? notifRes.value.content : [];
        setAlerts(
          list.map((n) => ({
            id: n.id,
            title: n.title || n.message || n.type || 'Notification',
            sub: `${n.message || ''} · ${formatDateTime(n.createdAt || n.sentAt)}`,
            type: String(n.status || '').toUpperCase() === 'FAILED'
              ? 'bad'
              : String(n.type || '').toUpperCase().includes('LOW')
              ? 'warn'
              : String(n.type || '').toUpperCase().includes('ORDER')
              ? 'cart'
              : 'check',
            read: Boolean(n.readAt),
          }))
        );
      }

      await fetchMovementsForProducts(mappedProds);
    } catch (err) {
      showToast(extractApiError(err, 'Failed to load manager data'), 'error');
    }
  };

  useEffect(() => {
    loadAllManagerData();
    if (user?.email) {
      userService.getMe(user.email).then(setProfileData).catch(() => {});
    }
  }, [user?.email]);

  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    setProdImageFile(null);
    const defaultCatId = categories[0]?.id || '';
    setProdForm({
      name: '',
      sku: `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
      categoryId: defaultCatId,
      price: '',
      quantity: 0,
      threshold: 10,
      desc: '',
      imageUrl: '',
    });
    setProdModalOpen(true);
  };

  const handleOpenEditProduct = async (p) => {
    setProdImageFile(null);
    try {
      const fresh = await productService.getById(p.id);
      setEditingProduct({ ...p, ...fresh });
      setProdForm({
        name: fresh.name ?? p.name,
        sku: fresh.sku ?? p.sku,
        categoryId: fresh.categoryId ?? p.categoryId ?? categories[0]?.id ?? '',
        price: fresh.price ?? p.price,
        quantity: fresh.quantityAvailable ?? p.available,
        threshold: fresh.lowStockThreshold ?? p.threshold ?? 10,
        desc: fresh.description ?? p.subtitle ?? '',
        imageUrl: fresh.imageUrl || p.imageUrl || '',
      });
    } catch {
      setEditingProduct(p);
      setProdForm({
        name: p.name,
        sku: p.sku,
        categoryId: p.categoryId ?? categories[0]?.id ?? '',
        price: p.price,
        quantity: p.available,
        threshold: p.threshold ?? 10,
        desc: p.subtitle,
        imageUrl: p.imageUrl || '',
      });
    }
    setProdModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      if (editingProduct) {
        await productService.update(editingProduct.id, {
          name: prodForm.name,
          sku: prodForm.sku,
          description: prodForm.desc,
          categoryId: Number(prodForm.categoryId),
          price: Number(prodForm.price),
          quantityAvailable: Number(prodForm.quantity),
          lowStockThreshold: Number(prodForm.threshold),
          isActive: true,
        });
        if (prodImageFile) {
          await productService.uploadImage(editingProduct.id, prodImageFile);
        }
        showToast('Product updated');
      } else {
        await productService.create(
          {
            name: prodForm.name,
            sku: prodForm.sku,
            description: prodForm.desc,
            categoryId: Number(prodForm.categoryId),
            price: Number(prodForm.price),
            quantityAvailable: Number(prodForm.quantity) || 0,
            lowStockThreshold: Number(prodForm.threshold) || 10,
            isActive: true,
          },
          prodImageFile
        );
        showToast('Product saved');
      }
      setProdModalOpen(false);
      setProdImageFile(null);
      await loadAllManagerData();
    } catch (err) {
      showToast(extractApiError(err, 'Failed to save product'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveProductImage = async () => {
    if (!editingProduct?.id) return;
    try {
      await productService.deleteImage(editingProduct.id);
      setProdForm((prev) => ({ ...prev, imageUrl: '' }));
      showToast('Product image removed');
      await loadAllManagerData();
    } catch (err) {
      showToast(extractApiError(err, 'Failed to delete image'), 'error');
    }
  };

  const handleSaveStock = async (e) => {
    e.preventDefault();
    if (!stockTarget || saving) return;
    setSaving(true);
    try {
      await productService.adjustStock(stockTarget.id, {
        movementType: stockMovementType,
        quantity: Number(stockQty),
        notes: [stockRef, stockNotes].filter(Boolean).join(' · ') || 'Manual adjustment',
      });
      showToast('Stock updated');
      setStockModalOpen(false);
      setStockRef('');
      setStockNotes('');
      await loadAllManagerData();
    } catch (err) {
      showToast(extractApiError(err, 'Failed to adjust stock'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleOpenAddCategory = () => {
    setEditingCategory(null);
    setCatName('');
    setCatDesc('');
    setCatActive(true);
    setCatModalOpen(true);
  };

  const handleOpenEditCategory = async (c) => {
    try {
      const fresh = await categoryService.getById(c.id);
      setEditingCategory(fresh);
      setCatName(fresh.name || c.name);
      setCatDesc(fresh.description || c.desc || '');
      setCatActive(fresh.isActive !== false);
    } catch {
      setEditingCategory(c);
      setCatName(c.name);
      setCatDesc(c.desc || '');
      setCatActive(c.active !== false);
    }
    setCatModalOpen(true);
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      if (editingCategory) {
        await categoryService.update(editingCategory.id, {
          name: catName.trim(),
          description: catDesc.trim(),
          isActive: catActive,
        });
        showToast('Category updated');
      } else {
        await categoryService.create({
          name: catName.trim(),
          description: catDesc.trim(),
          isActive: true,
        });
        showToast('Category created');
      }
      setCatName('');
      setCatDesc('');
      setEditingCategory(null);
      setCatModalOpen(false);
      await loadAllManagerData();
    } catch (err) {
      showToast(extractApiError(err, 'Failed to save category'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId, nextStatus, displayNumber) => {
    try {
      const msg = await orderService.updateStatus(orderId, nextStatus);
      showToast(typeof msg === 'string' && msg ? msg : `${displayNumber || orderId} updated to ${nextStatus}`);
      await loadAllManagerData();
    } catch (err) {
      showToast(extractApiError(err, 'Failed to update order status'), 'error');
    }
  };

  const handleViewOrder = async (o) => {
    try {
      const fresh = await orderService.getOrderById(o.id);
      setViewDetails({
        ...o,
        ...fresh,
        displayId: fresh.orderNumber || o.displayId || `ORD-${fresh.id}`,
        itemsList: Array.isArray(fresh.items) ? fresh.items : o.itemsList || [],
        total: Number(fresh.totalAmount ?? o.total ?? 0),
      });
    } catch {
      setViewDetails(o);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.type === 'product') {
        await productService.delete(deleteTarget.data.id);
        showToast(`${deleteTarget.data.name} deleted`);
      } else if (deleteTarget.type === 'category') {
        await categoryService.delete(deleteTarget.data.id);
        showToast(`${deleteTarget.data.name} deleted`);
      }
      setDeleteTarget(null);
      await loadAllManagerData();
    } catch (err) {
      showToast(extractApiError(err, 'Delete failed'), 'error');
    }
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(globalSearch.toLowerCase()) || p.sku.toLowerCase().includes(globalSearch.toLowerCase());
    const matchesTab = productTab === 'all' || p.status === productTab;
    return matchesSearch && matchesTab;
  });

  const filteredMovements = movements.filter(m => {
    return movementTab === 'all' || m.type === movementTab;
  });

  const filteredOrders = orders.filter(o => {
    return orderTab === 'all' || o.status === orderTab;
  });

  const getPageTitle = () => {
    switch (activeView) {
      case 'overview': return 'Dashboard';
      case 'products': return 'Products';
      case 'categories': return 'Categories';
      case 'movements': return 'Stock movements';
      case 'orders': return 'Orders';
      case 'alerts': return 'Alerts';
      case 'profile': return 'My profile';
      default: return 'Manager console';
    }
  };

  return (
    <div className={`app ${sidebarOpen ? 'side-open' : ''}`}>
      {/* SIDEBAR */}
      <aside className="side">
        <div className="side-head-row">
          <BrandLogo to="/" variant="dark" />
          <button
            type="button"
            className="iconbtn side-close"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <Icon name="x" />
          </button>
        </div>
        <span className="badge ok" style={{ alignSelf: 'flex-start', margin: '0 12px 6px' }}>
          Manager
        </span>

        <small className="grp">Overview</small>
        <button
          className={`nav-item ${activeView === 'overview' ? 'active' : ''}`}
          onClick={() => switchView('overview')}
        >
          <Icon name="grid" />
          Dashboard
        </button>

        <small className="grp">Inventory</small>
        <button
          className={`nav-item ${activeView === 'products' ? 'active' : ''}`}
          onClick={() => switchView('products')}
        >
          <Icon name="box" />
          Products
        </button>
        <button
          className={`nav-item ${activeView === 'categories' ? 'active' : ''}`}
          onClick={() => switchView('categories')}
        >
          <Icon name="tag" />
          Categories
        </button>
        <button
          className={`nav-item ${activeView === 'movements' ? 'active' : ''}`}
          onClick={() => switchView('movements')}
        >
          <Icon name="swap" />
          Stock movements
        </button>

        <small className="grp">Sales</small>
        <button
          className={`nav-item ${activeView === 'orders' ? 'active' : ''}`}
          onClick={() => switchView('orders')}
        >
          <Icon name="list" />
          Orders
          <span className="count">{orders.filter(o => o.status === 'PENDING').length}</span>
        </button>
        <button
          className={`nav-item ${activeView === 'alerts' ? 'active' : ''}`}
          onClick={() => switchView('alerts')}
        >
          <Icon name="bell" />
          Alerts
          <span className="count">{alerts.filter(a => !a.read).length}</span>
        </button>

        <small className="grp">Account</small>
        <button
          className={`nav-item ${activeView === 'profile' ? 'active' : ''}`}
          onClick={() => switchView('profile')}
        >
          <Icon name="user" />
          My profile
        </button>

        <div className="me" onClick={() => switchView('profile')}>
          <div className="avatar">TM</div>
          <div>
            <b>{user?.name || 'Tharushi M.'}</b>
            <small>Manager</small>
          </div>
          <button
            type="button"
            className="iconbtn"
            style={{ marginLeft: 'auto', width: '34px', height: '34px' }}
            aria-label="Log out"
            onClick={(e) => {
              e.stopPropagation();
              logout();
              navigate('/login');
              showToast('Logged out');
            }}
          >
            <Icon name="logout" />
          </button>
        </div>
      </aside>

      {/* OVERLAY FOR MOBILE SIDEBAR */}
      {sidebarOpen && (
        <div
          className="side-backdrop"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* MAIN CONTAINER */}
      <div className="main">
        <header className="topbar">
          <button
            type="button"
            className="iconbtn menu"
            aria-label="Menu"
            aria-expanded={sidebarOpen}
            onClick={() => setSidebarOpen(prev => !prev)}
          >
            <Icon name="menu" />
          </button>
          <div>
            <span className="crumb">Manager console / StockPulse</span>
            <h1 id="page-title">{getPageTitle()}</h1>
          </div>
          <label className="search">
            <Icon name="search" />
            <input
              placeholder="Search SKU, product, order…"
              aria-label="Search"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
            />
          </label>
          <ThemeToggle />
          <button
            className="iconbtn"
            aria-label="Alerts"
            onClick={() => switchView('alerts')}
          >
            <Icon name="bell" />
            <i className="dot"></i>
          </button>
          <button className="btn primary sm" onClick={handleOpenAddProduct} aria-label="Add product">
            <Icon name="plus" />
            <span className="btn-label">Add product</span>
          </button>
        </header>

        <div className="content">
          {/* OVERVIEW / DASHBOARD TAB */}
          {activeView === 'overview' && (
            <section className="view active" id="v-overview">
              <div className="kpi-grid">
                <div className="kpi">
                  <small><Icon name="box" />Active products</small>
                  <b>{products.length}</b>
                  <span className="delta up">{categories.length} categories</span>
                </div>
                <div className="kpi">
                  <small><Icon name="layers" />Units in stock</small>
                  <b>{products.reduce((sum, p) => sum + (p.available || 0), 0).toLocaleString()}</b>
                  <span className="delta up">{products.reduce((sum, p) => sum + (p.reserved || 0), 0)} reserved</span>
                </div>
                <div className="kpi">
                  <small><Icon name="alert" />Low stock items</small>
                  <b style={{ color: 'var(--warn)' }}>{products.filter((p) => p.status === 'low' || p.status === 'out').length}</b>
                  <span className="delta down">Restock soon</span>
                </div>
                <div className="kpi">
                  <small><Icon name="cart" />Pending orders</small>
                  <b>{orders.filter(o => o.status === 'PENDING').length}</b>
                  <span className="delta up">Awaiting confirmation</span>
                </div>
              </div>

              <div className="cols">
                <div className="panel">
                  <h3>Orders this week</h3>
                  <p className="sub">Orders placed per day</p>
                  <div className="bars">
                    <div className="b"><i style={{ height: '52%' }}></i><span>Mon</span></div>
                    <div className="b"><i style={{ height: '70%' }}></i><span>Tue</span></div>
                    <div className="b"><i style={{ height: '44%' }}></i><span>Wed</span></div>
                    <div className="b"><i style={{ height: '88%' }}></i><span>Thu</span></div>
                    <div className="b"><i style={{ height: '76%' }}></i><span>Fri</span></div>
                    <div className="b"><i style={{ height: '96%' }}></i><span>Sat</span></div>
                    <div className="b"><i style={{ height: '60%' }}></i><span>Sun</span></div>
                  </div>
                </div>

                <div className="panel">
                  <h3>Low stock</h3>
                  <p className="sub">At or below threshold</p>
                  <div className="list">
                    {products.filter((p) => p.status === 'low' || p.status === 'out').slice(0, 4).map((p) => (
                      <div className="li" key={p.id}>
                        <div className="thumb"><Icon name={p.icon || 'box'} /></div>
                        <div className="grow">
                          <b>{p.name}</b>
                          <small>{p.available} left · limit {p.threshold}</small>
                        </div>
                        <span className={`badge ${p.status === 'out' ? 'bad' : 'warn'}`}>
                          {p.status === 'out' ? 'Out' : 'Low'}
                        </span>
                      </div>
                    ))}
                    {products.filter((p) => p.status === 'low' || p.status === 'out').length === 0 && (
                      <div className="li">
                        <div className="thumb"><Icon name="check" /></div>
                        <div className="grow">
                          <b>All products healthy</b>
                          <small>Nothing below threshold</small>
                        </div>
                      </div>
                    )}
                  </div>
                  <button
                    className="btn ghost sm block"
                    style={{ marginTop: '14px' }}
                    onClick={() => switchView('products')}
                  >
                    Open products
                  </button>
                </div>
              </div>

              <div className="panel">
                <h3>Orders waiting for you</h3>
                <p className="sub">Confirm to begin fulfilment</p>
                <div className="list">
                  {orders.filter(o => o.status === 'PENDING').map(o => (
                    <div className="li" key={o.id}>
                      <div className="thumb"><Icon name="cart" /></div>
                      <div className="grow">
                        <b>{o.displayId || o.id} · {o.buyer}</b>
                        <small>{o.itemsCount ?? o.items?.length ?? 0} items · Rs. {o.total.toLocaleString()}</small>
                      </div>
                      <span className="badge warn">Pending</span>
                      <button
                        className="btn sm primary"
                        onClick={() => handleUpdateOrderStatus(o.id, 'CONFIRMED', o.displayId)}
                      >
                        Confirm
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* PRODUCTS TAB */}
          {activeView === 'products' && (
            <section className="view active" id="v-products">
              <div className="head-row">
                <div>
                  <h2>Products</h2>
                  <p>Manage your catalogue and stock levels.</p>
                </div>
                <div className="tools">
                  <label className="search">
                    <Icon name="search" />
                    <input
                      placeholder="Filter products…"
                      value={globalSearch}
                      onChange={(e) => setGlobalSearch(e.target.value)}
                    />
                  </label>
                  <div className="tabs">
                    <button
                      className={productTab === 'all' ? 'active' : ''}
                      onClick={() => setProductTab('all')}
                    >
                      All
                    </button>
                    <button
                      className={productTab === 'ok' ? 'active' : ''}
                      onClick={() => setProductTab('ok')}
                    >
                      In stock
                    </button>
                    <button
                      className={productTab === 'low' ? 'active' : ''}
                      onClick={() => setProductTab('low')}
                    >
                      Low
                    </button>
                    <button
                      className={productTab === 'out' ? 'active' : ''}
                      onClick={() => setProductTab('out')}
                    >
                      Out
                    </button>
                  </div>
                </div>
              </div>

              <div className="tbl-wrap">
                <table id="pt">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>SKU</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Available</th>
                      <th>Reserved</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((p) => (
                      <tr key={p.id} data-status={p.status}>
                        <td>
                          <div className="cell">
                            <div className="thumb" style={{ overflow: 'hidden' }}>
                              {p.resolvedImageUrl ? (
                                <img
                                  src={p.resolvedImageUrl}
                                  alt={p.name}
                                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                              ) : (
                                <Icon name={p.icon || 'box'} />
                              )}
                            </div>
                            <div>
                              {p.name}
                              <small>{p.subtitle}</small>
                            </div>
                          </div>
                        </td>
                        <td className="mono">{p.sku}</td>
                        <td>{p.category}</td>
                        <td>Rs. {p.price.toLocaleString()}</td>
                        <td>
                          {p.available}
                          <div className={`stockbar ${p.status === 'low' ? 'low' : p.status === 'out' ? 'out' : ''}`}>
                            <i style={{ width: `${p.stockPercent}%` }}></i>
                          </div>
                        </td>
                        <td>{p.reserved}</td>
                        <td>
                          <span className={`badge ${p.status === 'ok' ? 'ok' : p.status === 'low' ? 'warn' : 'bad'}`}>
                            {p.status === 'ok' ? 'In stock' : p.status === 'low' ? 'Low stock' : 'Out of stock'}
                          </span>
                        </td>
                        <td>
                          <div className="actions">
                            <button
                              className="btn sm dark"
                              onClick={() => {
                                setStockTarget(p);
                                setStockModalOpen(true);
                              }}
                            >
                              Stock
                            </button>
                            <button
                              type="button"
                              className="ia edit"
                              aria-label="Edit"
                              onClick={() => handleOpenEditProduct(p)}
                            >
                              <Icon name="edit" />
                            </button>
                            <button
                              type="button"
                              className="ia del"
                              aria-label="Delete"
                              onClick={() => setDeleteTarget({ type: 'product', data: p })}
                            >
                              <Icon name="trash" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* CATEGORIES TAB */}
          {activeView === 'categories' && (
            <section className="view active" id="v-categories">
              <div className="head-row">
                <div>
                  <h2>Categories</h2>
                  <p>Group products so buyers find them faster.</p>
                </div>
                <button className="btn primary sm" onClick={handleOpenAddCategory}>
                  <Icon name="plus" />
                  New category
                </button>
              </div>

              <div className="grid g3">
                {categories.map((c) => (
                  <div
                    className="card hover"
                    key={c.id}
                    style={{ opacity: c.active ? 1 : 0.7 }}
                  >
                    <div className="card-acts">
                      <button
                        className="ia edit"
                        aria-label="Edit"
                        onClick={() => handleOpenEditCategory(c)}
                      >
                        <Icon name="edit" />
                      </button>
                      <button
                        className="ia del"
                        aria-label="Delete"
                        onClick={() => setDeleteTarget({ type: 'category', data: c })}
                      >
                        <Icon name="trash" />
                      </button>
                    </div>
                    <div className="ico-tile"><Icon name={c.icon || 'layers'} /></div>
                    <h3>{c.name}</h3>
                    <p>{c.desc}</p>
                    <p style={{ marginTop: '12px' }}>
                      <span className={`badge ${c.active ? 'ok' : 'mute'}`}>
                        {c.active ? 'Active' : 'Inactive'}
                      </span>{' '}
                      &nbsp;
                      <span className="faint">{c.count} products</span>
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* STOCK MOVEMENTS TAB */}
          {activeView === 'movements' && (
            <section className="view active" id="v-movements">
              <div className="head-row">
                <div>
                  <h2>Stock movements</h2>
                  <p>Every change to inventory, with who made it.</p>
                </div>
                <div className="tools">
                  <div className="tabs">
                    <button
                      className={movementTab === 'all' ? 'active' : ''}
                      onClick={() => setMovementTab('all')}
                    >
                      All
                    </button>
                    <button
                      className={movementTab === 'IN' ? 'active' : ''}
                      onClick={() => setMovementTab('IN')}
                    >
                      IN
                    </button>
                    <button
                      className={movementTab === 'OUT' ? 'active' : ''}
                      onClick={() => setMovementTab('OUT')}
                    >
                      OUT
                    </button>
                    <button
                      className={movementTab === 'RESERVE' ? 'active' : ''}
                      onClick={() => setMovementTab('RESERVE')}
                    >
                      RESERVE
                    </button>
                    <button
                      className={movementTab === 'ADJUST' ? 'active' : ''}
                      onClick={() => setMovementTab('ADJUST')}
                    >
                      ADJUST
                    </button>
                  </div>
                </div>
              </div>

              <div className="tbl-wrap">
                <table id="mt">
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>Product</th>
                      <th>Type</th>
                      <th>Qty</th>
                      <th>Reference</th>
                      <th>By</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMovements.map((m) => (
                      <tr key={m.id} data-status={m.type}>
                        <td>{m.time}</td>
                        <td>{m.product}</td>
                        <td>
                          <span
                            className={`badge ${
                              m.type === 'IN' ? 'ok' : m.type === 'OUT' ? 'bad' : m.type === 'RESERVE' ? 'info' : 'warn'
                            }`}
                          >
                            {m.type}
                          </span>
                        </td>
                        <td>{m.qty}</td>
                        <td className="mono">{m.ref}</td>
                        <td>{m.by}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* ORDERS TAB */}
          {activeView === 'orders' && (
            <section className="view active" id="v-orders">
              <div className="head-row">
                <div>
                  <h2>Orders</h2>
                  <p>Move orders through fulfilment.</p>
                </div>
                <div className="tabs">
                  <button
                    className={orderTab === 'all' ? 'active' : ''}
                    onClick={() => setOrderTab('all')}
                  >
                    All
                  </button>
                  <button
                    className={orderTab === 'PENDING' ? 'active' : ''}
                    onClick={() => setOrderTab('PENDING')}
                  >
                    Pending
                  </button>
                  <button
                    className={orderTab === 'CONFIRMED' ? 'active' : ''}
                    onClick={() => setOrderTab('CONFIRMED')}
                  >
                    Confirmed
                  </button>
                  <button
                    className={orderTab === 'SHIPPED' ? 'active' : ''}
                    onClick={() => setOrderTab('SHIPPED')}
                  >
                    Shipped
                  </button>
                  <button
                    className={orderTab === 'DELIVERED' ? 'active' : ''}
                    onClick={() => setOrderTab('DELIVERED')}
                  >
                    Delivered
                  </button>
                </div>
              </div>

              <div className="tbl-wrap">
                <table id="ot">
                  <thead>
                    <tr>
                      <th>Order</th>
                      <th>Buyer</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((o) => (
                      <tr key={o.id} data-status={o.status}>
                        <td className="mono">{o.displayId || o.id}</td>
                        <td>{o.buyer}</td>
                        <td>{o.itemsCount ?? o.items}</td>
                        <td>Rs. {o.total.toLocaleString()}</td>
                        <td>
                          <span
                            className={`badge ${
                              o.status === 'DELIVERED'
                                ? 'ok'
                                : o.status === 'PENDING'
                                ? 'warn'
                                : o.status === 'CANCELLED' || o.status === 'FAILED'
                                ? 'bad'
                                : 'info'
                            }`}
                          >
                            {o.status[0] + o.status.slice(1).toLowerCase()}
                          </span>
                        </td>
                        <td>
                          <div className="actions">
                            {o.status === 'PENDING' && (
                              <>
                                <button
                                  className="btn sm primary"
                                  onClick={() => handleUpdateOrderStatus(o.id, 'CONFIRMED', o.displayId)}
                                >
                                  Confirm
                                </button>
                                <button
                                  className="btn sm danger"
                                  onClick={() => handleUpdateOrderStatus(o.id, 'CANCELLED', o.displayId)}
                                >
                                  Cancel
                                </button>
                              </>
                            )}
                            {o.status === 'CONFIRMED' && (
                              <button
                                className="btn sm dark"
                                onClick={() => handleUpdateOrderStatus(o.id, 'SHIPPED', o.displayId)}
                              >
                                Mark shipped
                              </button>
                            )}
                            {o.status === 'SHIPPED' && (
                              <button
                                className="btn sm dark"
                                onClick={() => handleUpdateOrderStatus(o.id, 'DELIVERED', o.displayId)}
                              >
                                Mark delivered
                              </button>
                            )}
                            <button
                              type="button"
                              className="ia view"
                              title="View order"
                              onClick={() => handleViewOrder(o)}
                            >
                              <Icon name="eye" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* ALERTS TAB */}
          {activeView === 'alerts' && (
            <section className="view active" id="v-alerts">
              <div className="head-row">
                <div>
                  <h2>Alerts</h2>
                  <p>Low stock and order notifications.</p>
                </div>
                <button
                  className="btn ghost sm"
                  onClick={async () => {
                    try {
                      await notificationService.markAllAsRead();
                      setAlerts(alerts.map(a => ({ ...a, read: true })));
                      showToast('All marked as read');
                    } catch (err) {
                      showToast(extractApiError(err, 'Failed to mark notifications read'), 'error');
                    }
                  }}
                >
                  <Icon name="check" />
                  Mark all read
                </button>
              </div>

              <div className="panel">
                <div className="list">
                  {alerts.length === 0 && (
                    <div className="empty">
                      <Icon name="bell" />
                      <b>No alerts yet</b>
                      <p>Low-stock and order alerts will appear here.</p>
                    </div>
                  )}
                  {alerts.map((a) => (
                    <div
                      className="li"
                      key={a.id}
                      style={{ cursor: 'pointer' }}
                      onClick={async () => {
                        if (a.read) return;
                        try {
                          await notificationService.markAsRead(a.id);
                          setAlerts((prev) => prev.map((x) => (x.id === a.id ? { ...x, read: true } : x)));
                        } catch {
                          // Ignore
                        }
                      }}
                    >
                      <div
                        className="thumb"
                        style={{
                          color: a.type === 'bad' ? 'var(--bad)' : a.type === 'warn' ? 'var(--warn)' : 'var(--text)',
                        }}
                      >
                        <Icon name={a.type === 'cart' ? 'cart' : a.type === 'check' ? 'check' : 'alert'} />
                      </div>
                      <div className="grow">
                        <b>{a.title}</b>
                        <small>{a.sub}</small>
                      </div>
                      <span className={`badge ${a.read ? 'mute' : a.type === 'bad' ? 'bad' : 'warn'}`}>
                        {a.read ? 'Read' : 'New'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* MY PROFILE TAB */}
          {activeView === 'profile' && (
            <section className="view active" id="v-profile">
              <div className="head-row">
                <div>
                  <h2>My profile</h2>
                  <p>Manage your account details, security and notification settings.</p>
                </div>
              </div>

              <div className="pf-head">
                <div className="avatar">
                  {(profileData?.fullName || user?.fullName || user?.name || 'MG')
                    .split(' ')
                    .map((w) => w[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: '220px' }}>
                  <h2>{profileData?.fullName || user?.fullName || user?.name || 'Manager'}</h2>
                  <div style={{ color: 'var(--muted)' }}>Warehouse Manager · Warehouse Operations</div>
                  <div className="pf-meta">
                    <span>ID USR-{profileData?.id || user?.id || '—'}</span>
                    <span>{profileData?.email || user?.email || 'manager@stockpulse.lk'}</span>
                    <span>{profileData?.phone || 'Phone not set'}</span>
                  </div>
                </div>
                <span className={`badge ${profileData?.isActive === false ? 'mute' : 'ok'}`}>
                  {profileData?.isActive === false ? 'Inactive' : 'Account active'}
                </span>
              </div>

              <div className="pf-tabs">
                {['Personal details', 'Security', 'Notifications', 'Access & permissions', 'Recent activity'].map((t, i) => (
                  <button
                    key={i}
                    className={profileTab === i ? 'active' : ''}
                    onClick={() => setProfileTab(i)}
                  >
                    {t}
                  </button>
                ))}
              </div>

              {profileTab === 0 && (
                <div className="pf-grid">
                  <form className="panel" onSubmit={(e) => { e.preventDefault(); showToast('Profile details saved'); }}>
                    <h3>Personal information</h3>
                    <p className="muted" style={{ marginBottom: '18px', fontSize: '.9rem' }}>
                      Used on order documents and system e-mails.
                    </p>
                    <div className="row2">
                      <div className="field">
                        <label>Full name</label>
                        <input className="input" defaultValue="Tharushi M." />
                      </div>
                      <div className="field">
                        <label>Job title</label>
                        <input className="input" defaultValue="Warehouse Manager" />
                      </div>
                    </div>
                    <div className="row2">
                      <div className="field">
                        <label>Work e-mail</label>
                        <input className="input" defaultValue="tharushi.m@stockpulse.lk" disabled />
                      </div>
                      <div className="field">
                        <label>Mobile</label>
                        <input className="input" defaultValue="+94 77 412 0866" />
                      </div>
                    </div>
                    <div className="row2">
                      <div className="field">
                        <label>Department</label>
                        <input className="input" defaultValue="Warehouse Operations" disabled />
                      </div>
                      <div className="field">
                        <label>Work location</label>
                        <input className="input" defaultValue="Colombo Central DC · Bay 3" />
                      </div>
                    </div>
                    <button className="btn primary" type="submit">Save changes</button>
                  </form>

                  <div className="panel">
                    <h3>Account summary</h3>
                    <div className="pf-row">
                      <small>Role</small><b>Manager</b>
                    </div>
                    <div className="pf-row">
                      <small>Employee ID</small><b>EMP-0143</b>
                    </div>
                    <div className="pf-row">
                      <small>Member since</small><b>March 2025</b>
                    </div>
                    <div className="pf-row">
                      <small>Reports to</small><b>Head of Operations</b>
                    </div>
                  </div>
                </div>
              )}

              {profileTab === 1 && (
                <div className="pf-grid">
                  <form className="panel" onSubmit={(e) => { e.preventDefault(); showToast('Password updated'); }}>
                    <h3>Change password</h3>
                    <div className="field">
                      <label>Current password</label>
                      <input type="password" className="input" />
                    </div>
                    <div className="row2">
                      <div className="field">
                        <label>New password</label>
                        <input type="password" className="input" />
                      </div>
                      <div className="field">
                        <label>Confirm new password</label>
                        <input type="password" className="input" />
                      </div>
                    </div>
                    <button className="btn primary" type="submit">Update password</button>
                  </form>
                </div>
              )}

              {profileTab === 2 && (
                <div className="panel" style={{ maxWidth: '720px' }}>
                  <h3>E-mail notifications</h3>
                  <div className="pf-row">
                    <div>
                      <b>Low-stock alerts</b>
                      <small>When quantity falls to or below threshold</small>
                    </div>
                    <span className="switch on" role="switch"></span>
                  </div>
                  <div className="pf-row">
                    <div>
                      <b>New order received</b>
                      <small>Every new purchase order in the queue</small>
                    </div>
                    <span className="switch on" role="switch"></span>
                  </div>
                  <button className="btn primary" style={{ marginTop: '16px' }} onClick={() => showToast('Preferences saved')}>
                    Save preferences
                  </button>
                </div>
              )}

              {profileTab === 3 && (
                <div className="panel" style={{ maxWidth: '720px' }}>
                  <h3>Role permissions</h3>
                  <div className="perm">
                    <span><Icon name="check" />Create &amp; edit products and SKUs</span>
                    <span><Icon name="check" />Receive stock (IN) and adjust (ADJUST)</span>
                    <span><Icon name="check" />Confirm, ship and cancel orders</span>
                    <span><Icon name="check" />Manage categories and thresholds</span>
                    <span><Icon name="check" />Receive low-stock alerts</span>
                    <span><Icon name="check" />Export stock movement reports</span>
                  </div>
                </div>
              )}

              {profileTab === 4 && (
                <div className="tbl-scroll">
                  <table className="spec">
                    <thead>
                      <tr>
                        <th>Time</th>
                        <th>Action</th>
                        <th>Reference</th>
                        <th>IP address</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>07:41</td>
                        <td>Signed in</td>
                        <td>—</td>
                        <td>10.20.4.31</td>
                      </tr>
                      <tr>
                        <td>07:58</td>
                        <td>Received stock (IN) +240</td>
                        <td>SKU HW-BR-0231</td>
                        <td>10.20.4.31</td>
                      </tr>
                      <tr>
                        <td>08:20</td>
                        <td>Confirmed order</td>
                        <td>ORD-0415</td>
                        <td>10.20.4.31</td>
                      </tr>
                      <tr>
                        <td>Yesterday 17:05</td>
                        <td>Adjusted stock −3 (damaged)</td>
                        <td>SKU EL-CB-0117</td>
                        <td>10.20.4.31</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </div>
      </div>

      {/* ADD / EDIT PRODUCT MODAL */}
      <Modal
        isOpen={prodModalOpen}
        onClose={() => setProdModalOpen(false)}
        title={editingProduct ? 'Edit product' : 'Add product'}
        subtitle={editingProduct ? 'Update product details.' : 'Create a new item in your catalogue.'}
      >
        <form onSubmit={handleSaveProduct}>
          <div className="row2">
            <div className="field">
              <label>Product name</label>
              <input
                className="input"
                required
                value={prodForm.name}
                onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
              />
            </div>
            <div className="field">
              <label>SKU</label>
              <input
                className="input"
                required
                placeholder="SKU-0000"
                value={prodForm.sku}
                onChange={(e) => setProdForm({ ...prodForm, sku: e.target.value })}
              />
            </div>
          </div>
          <div className="row2">
            <div className="field">
              <label>Category</label>
              <select
                className="select"
                value={prodForm.categoryId}
                required
                onChange={(e) => setProdForm({ ...prodForm, categoryId: e.target.value })}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Price (Rs.)</label>
              <input
                type="number"
                className="input"
                min="0"
                step="0.01"
                required
                value={prodForm.price}
                onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
              />
            </div>
          </div>
          <div className="row2">
            <div className="field">
              <label>Opening quantity</label>
              <input
                type="number"
                className="input"
                min="0"
                value={prodForm.quantity}
                onChange={(e) => setProdForm({ ...prodForm, quantity: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Low-stock threshold</label>
              <input
                type="number"
                className="input"
                min="0"
                value={prodForm.threshold}
                onChange={(e) => setProdForm({ ...prodForm, threshold: e.target.value })}
              />
            </div>
          </div>
          <div className="field">
            <label>Description</label>
            <textarea
              className="textarea"
              style={{ minHeight: '80px' }}
              value={prodForm.desc}
              onChange={(e) => setProdForm({ ...prodForm, desc: e.target.value })}
            ></textarea>
          </div>
          <div className="field">
            <label>Image</label>
            <label className="drop" style={{ cursor: 'pointer', display: 'block' }}>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                style={{ display: 'none' }}
                onChange={(e) => setProdImageFile(e.target.files?.[0] || null)}
              />
              <Icon name="upload" /><br />
              {prodImageFile
                ? `Selected: ${prodImageFile.name}`
                : prodForm.imageUrl
                ? 'Click to replace current product image'
                : 'Click to upload image (PNG, JPG, WEBP)'}
            </label>
            {editingProduct && prodForm.imageUrl && (
              <button
                type="button"
                className="btn ghost sm"
                style={{ marginTop: '8px' }}
                onClick={handleRemoveProductImage}
              >
                Remove current image
              </button>
            )}
          </div>
          <div className="modal-foot">
            <button type="button" className="btn ghost" onClick={() => setProdModalOpen(false)}>
              Cancel
            </button>
            <button className="btn primary" type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save product'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ADJUST STOCK MODAL */}
      <Modal
        isOpen={stockModalOpen}
        onClose={() => setStockModalOpen(false)}
        title="Adjust stock"
        subtitle={`Record a stock movement for ${stockTarget?.name || 'this item'}. It will appear in the audit log.`}
      >
        <form onSubmit={handleSaveStock}>
          <div className="field">
            <label>Movement type</label>
            <div className="tabs">
              <button
                type="button"
                className={stockMovementType === 'IN' ? 'active' : ''}
                onClick={() => setStockMovementType('IN')}
              >
                IN
              </button>
              <button
                type="button"
                className={stockMovementType === 'OUT' ? 'active' : ''}
                onClick={() => setStockMovementType('OUT')}
              >
                OUT
              </button>
              <button
                type="button"
                className={stockMovementType === 'ADJUST' ? 'active' : ''}
                onClick={() => setStockMovementType('ADJUST')}
              >
                ADJUST
              </button>
            </div>
          </div>
          <div className="row2">
            <div className="field">
              <label>Quantity</label>
              <input
                type="number"
                className="input"
                min="1"
                required
                value={stockQty}
                onChange={(e) => setStockQty(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Reference</label>
              <input
                className="input"
                placeholder="PO-0000 or reason"
                value={stockRef}
                onChange={(e) => setStockRef(e.target.value)}
              />
            </div>
          </div>
          <div className="field">
            <label>Notes</label>
            <input
              className="input"
              placeholder="Optional notes"
              value={stockNotes}
              onChange={(e) => setStockNotes(e.target.value)}
            />
          </div>
          <div className="modal-foot">
            <button type="button" className="btn ghost" onClick={() => setStockModalOpen(false)}>
              Cancel
            </button>
            <button className="btn primary" type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Update stock'}
            </button>
          </div>
        </form>
      </Modal>

      {/* NEW / EDIT CATEGORY MODAL */}
      <Modal
        isOpen={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        title={editingCategory ? 'Edit category' : 'New category'}
        subtitle={editingCategory ? 'Update category details.' : 'Add a product group.'}
      >
        <form onSubmit={handleCreateCategory}>
          <div className="field">
            <label>Name</label>
            <input
              className="input"
              required
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
            />
          </div>
          <div className="field">
            <label>Description</label>
            <input
              className="input"
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
            />
          </div>
          {editingCategory && (
            <div className="field">
              <label>
                <input
                  type="checkbox"
                  checked={catActive}
                  onChange={(e) => setCatActive(e.target.checked)}
                />{' '}
                Category active
              </label>
            </div>
          )}
          <div className="modal-foot">
            <button type="button" className="btn ghost" onClick={() => setCatModalOpen(false)}>
              Cancel
            </button>
            <button className="btn primary" type="submit" disabled={saving}>
              {saving ? 'Saving...' : editingCategory ? 'Save changes' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ORDER DETAILS MODAL */}
      <Modal
        isOpen={!!viewDetails}
        onClose={() => setViewDetails(null)}
        title={viewDetails ? `Order ${viewDetails.displayId || viewDetails.id}` : 'Order details'}
        subtitle="Summary and fulfilment state"
      >
        {viewDetails && (
          <div>
            <div className="kv">
              <div><span>Order Number</span><b>{viewDetails.displayId || viewDetails.id}</b></div>
              <div><span>Shipping Address</span><b>{viewDetails.shippingAddress || viewDetails.buyer}</b></div>
              <div><span>Total Lines</span><b>{viewDetails.itemsList?.length ?? viewDetails.itemsCount ?? 0}</b></div>
              <div><span>Total Amount</span><b>Rs. {Number(viewDetails.total || 0).toLocaleString()}</b></div>
              <div><span>Status</span><b>{viewDetails.status}</b></div>
              {viewDetails.notes && <div><span>Notes</span><b>{viewDetails.notes}</b></div>}
            </div>
            {Array.isArray(viewDetails.itemsList) && viewDetails.itemsList.length > 0 && (
              <div className="panel" style={{ marginTop: '14px', padding: '12px' }}>
                <b style={{ display: 'block', marginBottom: '8px' }}>Order Items</b>
                {viewDetails.itemsList.map((it, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.9rem', padding: '4px 0' }}>
                    <span>{it.productName || `Product #${it.productId}`} × {it.quantity}</span>
                    <b>Rs. {Number(it.subtotal ?? (it.unitPrice * it.quantity)).toLocaleString()}</b>
                  </div>
                ))}
              </div>
            )}
            <div className="modal-foot">
              <button className="btn ghost" onClick={() => setViewDetails(null)}>
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* DELETE CONFIRM MODAL */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        size="sm"
      >
        <div className="cf-ico"><Icon name="trash" /></div>
        <h3>Delete {deleteTarget?.data?.name}?</h3>
        <p className="sub">This action cannot be undone.</p>
        <div className="modal-foot" style={{ justifyContent: 'center' }}>
          <button className="btn ghost" onClick={() => setDeleteTarget(null)}>
            Cancel
          </button>
          <button className="btn danger" onClick={handleDelete}>
            Yes, delete
          </button>
        </div>
      </Modal>
    </div>
  );
}
