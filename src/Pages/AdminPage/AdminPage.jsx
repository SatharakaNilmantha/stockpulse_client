import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Icon from '../../Components/IconComponent/Icon';
import BrandLogo from '../../Components/BrandLogoComponent/BrandLogo';
import ThemeToggle from '../../Components/ThemeToggleComponent/ThemeToggle';
import Modal from '../../Components/ModalComponent/Modal';
import { useAuth } from '../../Context/AuthContext';
import { userService } from '../../Services/userService';
import { showToast } from '../../Components/PopupMessageComponent/PopupMessage';

const INITIAL_USERS = [
  { id: 1, name: 'Admin User', email: 'admin@stockpulse.lk', initials: 'AD', role: 'ADMIN', phone: '077 000 1111', joined: 'Jan 12, 2026', status: 'active' },
  { id: 2, name: 'Tharushi Madushani', email: 'tharushi@stockpulse.lk', initials: 'TM', role: 'MANAGER', phone: '071 222 3344', joined: 'Feb 03, 2026', status: 'active' },
  { id: 3, name: 'Nimal Perera', email: 'nimal@mail.com', initials: 'NP', role: 'BUYER', phone: '077 123 4567', joined: 'Nov 29, 2026', status: 'active' },
  { id: 4, name: 'Kasun Silva', email: 'kasun@mail.com', initials: 'KS', role: 'BUYER', phone: '076 555 8899', joined: 'Nov 28, 2026', status: 'active' },
  { id: 5, name: 'Sachini Rathnayake', email: 'sachini@mail.com', initials: 'SR', role: 'BUYER', phone: '070 888 2211', joined: 'Aug 19, 2026', status: 'inactive' },
  { id: 6, name: 'Ruwan Bandara', email: 'ruwan@stockpulse.lk', initials: 'RB', role: 'MANAGER', phone: '072 334 5566', joined: 'Mar 21, 2026', status: 'active' },
];

const INITIAL_NOTIFS = [
  { id: 1, recipient: 'nimal@mail.com', event: 'Order confirmed · ORD-0418', time: '10:42 AM', status: 'sent' },
  { id: 2, recipient: 'kasun@mail.com', event: 'Order shipped · ORD-0415', time: '10:20 AM', status: 'failed' },
  { id: 3, recipient: 'tharushi@stockpulse.lk', event: 'Low stock · Barcode Scanner', time: '09:58 AM', status: 'sent' },
  { id: 4, recipient: 'sachini@mail.com', event: 'Order cancelled · ORD-0409', time: '09:12 AM', status: 'failed' },
  { id: 5, recipient: 'ruwan@stockpulse.lk', event: 'New order · ORD-0417', time: '08:47 AM', status: 'sent' },
];

export default function AdminPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  // Active view state
  const [activeView, setActiveView] = useState(() => {
    const hash = window.location.hash.replace('#', '');
    return hash || 'overview';
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Users state
  const [users, setUsers] = useState(INITIAL_USERS);
  const [userFilter, setUserFilter] = useState('');
  const [userTab, setUserTab] = useState('all'); // 'all' | 'active' | 'inactive'

  // Notifs state
  const [notifs, setNotifs] = useState(INITIAL_NOTIFS);
  const [notifTab, setNotifTab] = useState('all'); // 'all' | 'sent' | 'failed'

  // Settings switches
  const [settings, setSettings] = useState({
    registrations: true,
    emails: true,
    autoretry: false,
  });

  // Modals state
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [viewItem, setViewItem] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // Form states
  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'BUYER',
    password: '',
  });

  // Profile tabs
  const [profileTab, setProfileTab] = useState(0);
  const [profileSwitches, setProfileSwitches] = useState({
    twoFactor: true,
    signInAlerts: true,
    autoSignOut: false,
    failedDelivery: true,
    weeklyDigest: false,
  });

  useEffect(() => {
    const hash = location.hash.replace('#', '');
    if (hash && ['overview', 'users', 'roles', 'system', 'notifs', 'settings', 'profile'].includes(hash)) {
      setActiveView(hash);
    }
  }, [location.hash]);

  const switchView = (v) => {
    setActiveView(v);
    window.location.hash = v;
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAddUser = () => {
    setEditingUser(null);
    setUserForm({ name: '', email: '', phone: '', role: 'BUYER', password: '' });
    setUserModalOpen(true);
  };

  const handleOpenEditUser = (u) => {
    setEditingUser(u);
    setUserForm({ name: u.name, email: u.email, phone: u.phone, role: u.role, password: '' });
    setUserModalOpen(true);
  };

  const handleSaveUser = (e) => {
    e.preventDefault();
    if (editingUser) {
      setUsers(users.map(u => (u.id === editingUser.id ? { ...u, ...userForm } : u)));
      showToast('User updated successfully');
    } else {
      const newUser = {
        id: Date.now(),
        name: userForm.name,
        email: userForm.email,
        phone: userForm.phone || '—',
        role: userForm.role,
        initials: userForm.name.split(' ').map(x => x[0]).join('').slice(0, 2).toUpperCase() || 'US',
        joined: 'Today',
        status: 'active',
      };
      setUsers([newUser, ...users]);
      showToast('User created successfully');
    }
    setUserModalOpen(false);
  };

  const handleDeleteUser = () => {
    if (!deleteConfirm) return;
    setUsers(users.filter(u => u.id !== deleteConfirm.id));
    showToast(`${deleteConfirm.name} deleted`);
    setDeleteConfirm(null);
  };

  const filteredUsers = users.filter((u) => {
    const matchesFilter =
      u.name.toLowerCase().includes(userFilter.toLowerCase()) ||
      u.email.toLowerCase().includes(userFilter.toLowerCase()) ||
      u.role.toLowerCase().includes(userFilter.toLowerCase());
    const matchesTab = userTab === 'all' || u.status === userTab;
    return matchesFilter && matchesTab;
  });

  const filteredNotifs = notifs.filter((n) => {
    return notifTab === 'all' || n.status === notifTab;
  });

  const getPageTitle = () => {
    switch (activeView) {
      case 'overview': return 'Dashboard';
      case 'users': return 'User management';
      case 'roles': return 'Roles & access';
      case 'system': return 'System health';
      case 'notifs': return 'Notification log';
      case 'settings': return 'Settings';
      case 'profile': return 'My profile';
      default: return 'Administration';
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
        <span className="badge warn" style={{ alignSelf: 'flex-start', margin: '0 12px 6px' }}>
          Admin
        </span>

        <small className="grp">Overview</small>
        <button
          className={`nav-item ${activeView === 'overview' ? 'active' : ''}`}
          onClick={() => switchView('overview')}
        >
          <Icon name="grid" />
          Dashboard
        </button>

        <small className="grp">Manage</small>
        <button
          className={`nav-item ${activeView === 'users' ? 'active' : ''}`}
          onClick={() => switchView('users')}
        >
          <Icon name="users" />
          Users
          <span className="count">{users.length}</span>
        </button>
        <button
          className={`nav-item ${activeView === 'roles' ? 'active' : ''}`}
          onClick={() => switchView('roles')}
        >
          <Icon name="shield" />
          Roles &amp; access
        </button>
        <button
          className={`nav-item ${activeView === 'system' ? 'active' : ''}`}
          onClick={() => switchView('system')}
        >
          <Icon name="server" />
          System health
        </button>
        <button
          className={`nav-item ${activeView === 'notifs' ? 'active' : ''}`}
          onClick={() => switchView('notifs')}
        >
          <Icon name="bell" />
          Notification log
        </button>

        <small className="grp">Account</small>
        <button
          className={`nav-item ${activeView === 'profile' ? 'active' : ''}`}
          onClick={() => switchView('profile')}
        >
          <Icon name="user" />
          My profile
        </button>
        <button
          className={`nav-item ${activeView === 'settings' ? 'active' : ''}`}
          onClick={() => switchView('settings')}
        >
          <Icon name="settings" />
          Settings
        </button>

        <div className="me" onClick={() => switchView('profile')}>
          <div className="avatar">AD</div>
          <div>
            <b>{user?.name || 'Admin User'}</b>
            <small>{user?.email || 'admin@stockpulse.lk'}</small>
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
            <span className="crumb">Administration / StockPulse</span>
            <h1 id="page-title">{getPageTitle()}</h1>
          </div>
          <label className="search">
            <Icon name="search" />
            <input
              placeholder="Search users, logs…"
              aria-label="Search"
              value={userFilter}
              onChange={(e) => setUserFilter(e.target.value)}
            />
          </label>
          <ThemeToggle />
          <button
            className="iconbtn"
            aria-label="Notifications"
            onClick={() => switchView('notifs')}
          >
            <Icon name="bell" />
            <i className="dot"></i>
          </button>
        </header>

        <div className="content">
          {/* OVERVIEW TAB */}
          {activeView === 'overview' && (
            <section className="view active" id="v-overview">
              <div className="kpi-grid">
                <div className="kpi">
                  <small><Icon name="users" />Total users</small>
                  <b>1,248</b>
                  <span className="delta up">▲ 6.4% this month</span>
                </div>
                <div className="kpi">
                  <small><Icon name="check" />Active accounts</small>
                  <b>1,182</b>
                  <span className="delta up">▲ 2.1%</span>
                </div>
                <div className="kpi">
                  <small><Icon name="cart" />Orders (30d)</small>
                  <b>3,904</b>
                  <span className="delta up">▲ 12.8%</span>
                </div>
                <div className="kpi">
                  <small><Icon name="mail" />Failed emails</small>
                  <b style={{ color: 'var(--warn)' }}>7</b>
                  <span className="delta down">Needs retry</span>
                </div>
              </div>

              <div className="cols">
                <div className="panel">
                  <h3>New registrations</h3>
                  <p className="sub">Last 7 days</p>
                  <div className="bars">
                    <div className="b"><i style={{ height: '45%' }}></i><span>Mon</span></div>
                    <div className="b"><i style={{ height: '62%' }}></i><span>Tue</span></div>
                    <div className="b"><i style={{ height: '38%' }}></i><span>Wed</span></div>
                    <div className="b"><i style={{ height: '80%' }}></i><span>Thu</span></div>
                    <div className="b"><i style={{ height: '68%' }}></i><span>Fri</span></div>
                    <div className="b"><i style={{ height: '92%' }}></i><span>Sat</span></div>
                    <div className="b"><i style={{ height: '54%' }}></i><span>Sun</span></div>
                  </div>
                </div>

                <div className="panel">
                  <h3>Users by role</h3>
                  <p className="sub">All accounts</p>
                  <div
                    className="donut"
                    style={{
                      background: 'conic-gradient(var(--c4) 0 82%, var(--c5) 82% 94%, var(--c6) 94% 100%)',
                    }}
                  >
                    <b>1,248</b>
                  </div>
                  <div className="legend">
                    <div><i style={{ background: 'var(--c4)' }}></i>Buyers<b>1,023</b></div>
                    <div><i style={{ background: 'var(--c5)' }}></i>Managers<b>150</b></div>
                    <div><i style={{ background: 'var(--c6)' }}></i>Admins<b>75</b></div>
                  </div>
                </div>
              </div>

              <div className="cols even">
                <div className="panel">
                  <h3>Recent users</h3>
                  <p className="sub">Newest sign-ups</p>
                  <div className="list">
                    <div className="li">
                      <div className="avatar">NP</div>
                      <div className="grow">
                        <b>Nimal Perera</b>
                        <small>Registered 2h ago</small>
                      </div>
                      <span className="badge info">Buyer</span>
                    </div>
                    <div className="li">
                      <div className="avatar">KS</div>
                      <div className="grow">
                        <b>Kasun Silva</b>
                        <small>Registered 5h ago</small>
                      </div>
                      <span className="badge info">Buyer</span>
                    </div>
                    <div className="li">
                      <div className="avatar">TM</div>
                      <div className="grow">
                        <b>Tharushi Madushani</b>
                        <small>Promoted yesterday</small>
                      </div>
                      <span className="badge ok">Manager</span>
                    </div>
                  </div>
                </div>

                <div className="panel">
                  <h3>Attention needed</h3>
                  <p className="sub">Items for you to review</p>
                  <div className="list">
                    <div className="li">
                      <div className="thumb"><Icon name="mail" /></div>
                      <div className="grow">
                        <b>7 emails failed</b>
                        <small>SMTP timeout</small>
                      </div>
                      <button className="btn sm dark" onClick={() => switchView('notifs')}>
                        Review
                      </button>
                    </div>
                    <div className="li">
                      <div className="thumb"><Icon name="users" /></div>
                      <div className="grow">
                        <b>3 inactive accounts</b>
                        <small>No login in 90 days</small>
                      </div>
                      <button className="btn sm dark" onClick={() => switchView('users')}>
                        View
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* USERS TAB */}
          {activeView === 'users' && (
            <section className="view active" id="v-users">
              <div className="head-row">
                <div>
                  <h2>User management</h2>
                  <p>Assign roles and control who can sign in.</p>
                </div>
                <div className="tools">
                  <label className="search">
                    <Icon name="search" />
                    <input
                      placeholder="Filter users…"
                      value={userFilter}
                      onChange={(e) => setUserFilter(e.target.value)}
                    />
                  </label>
                  <div className="tabs">
                    <button
                      className={userTab === 'all' ? 'active' : ''}
                      onClick={() => setUserTab('all')}
                    >
                      All
                    </button>
                    <button
                      className={userTab === 'active' ? 'active' : ''}
                      onClick={() => setUserTab('active')}
                    >
                      Active
                    </button>
                    <button
                      className={userTab === 'inactive' ? 'active' : ''}
                      onClick={() => setUserTab('inactive')}
                    >
                      Inactive
                    </button>
                  </div>
                  <button className="btn primary sm" onClick={handleOpenAddUser}>
                    <Icon name="plus" />
                    Add user
                  </button>
                </div>
              </div>

              <div className="tbl-wrap">
                <table id="ut">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Role</th>
                      <th>Phone</th>
                      <th>Joined</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => (
                      <tr key={u.id} data-status={u.status}>
                        <td>
                          <div className="cell">
                            <div className="avatar">{u.initials}</div>
                            <div>
                              {u.name}
                              <small>{u.email}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <select
                            className="select"
                            style={{ width: '130px', padding: '7px 34px 7px 12px' }}
                            value={u.role}
                            onChange={(e) => {
                              const nextRole = e.target.value;
                              setUsers(users.map(item => item.id === u.id ? { ...item, role: nextRole } : item));
                              showToast(`Role updated to ${nextRole}`);
                            }}
                          >
                            <option value="ADMIN">ADMIN</option>
                            <option value="MANAGER">MANAGER</option>
                            <option value="BUYER">BUYER</option>
                          </select>
                        </td>
                        <td>{u.phone}</td>
                        <td>{u.joined}</td>
                        <td>
                          <span
                            className={`badge cursor-pointer ${u.status === 'active' ? 'ok' : 'mute'}`}
                            onClick={() => {
                              const nextStatus = u.status === 'active' ? 'inactive' : 'active';
                              setUsers(users.map(item => item.id === u.id ? { ...item, status: nextStatus } : item));
                              showToast(`Account status set to ${nextStatus}`);
                            }}
                          >
                            {u.status === 'active' ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td>
                          <div className="actions">
                            <button
                              type="button"
                              className="ia view"
                              title="View details"
                              onClick={() => setViewItem({ type: 'User', data: u })}
                            >
                              <Icon name="eye" />
                            </button>
                            <button
                              type="button"
                              className="ia edit"
                              title="Edit user"
                              onClick={() => handleOpenEditUser(u)}
                            >
                              <Icon name="edit" />
                            </button>
                            <button
                              type="button"
                              className="ia del"
                              title="Delete user"
                              onClick={() => setDeleteConfirm(u)}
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

          {/* ROLES TAB */}
          {activeView === 'roles' && (
            <section className="view active" id="v-roles">
              <div className="head-row">
                <div>
                  <h2>Roles &amp; access</h2>
                  <p>What each role can do across StockPulse.</p>
                </div>
              </div>
              <div className="grid g3">
                <div className="card">
                  <span className="badge warn">ADMIN</span>
                  <h3>Full control</h3>
                  <div className="list" style={{ marginTop: '14px', fontSize: '.92rem', color: 'var(--muted)' }}>
                    <div>✓ Manage users &amp; roles</div>
                    <div>✓ Activate / deactivate accounts</div>
                    <div>✓ System &amp; notification logs</div>
                    <div>✓ Everything a manager can do</div>
                  </div>
                </div>
                <div className="card">
                  <span className="badge ok">MANAGER</span>
                  <h3>Operations</h3>
                  <div className="list" style={{ marginTop: '14px', fontSize: '.92rem', color: 'var(--muted)' }}>
                    <div>✓ Products &amp; categories</div>
                    <div>✓ Stock IN / OUT / ADJUST</div>
                    <div>✓ Update order status</div>
                    <div>✕ Cannot manage users</div>
                  </div>
                </div>
                <div className="card">
                  <span className="badge info">BUYER</span>
                  <h3>Shopping</h3>
                  <div className="list" style={{ marginTop: '14px', fontSize: '.92rem', color: 'var(--muted)' }}>
                    <div>✓ Browse products</div>
                    <div>✓ Place &amp; cancel own orders</div>
                    <div>✓ View own notifications</div>
                    <div>✕ No management access</div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* SYSTEM HEALTH TAB */}
          {activeView === 'system' && (
            <section className="view active" id="v-system">
              <div className="head-row">
                <div>
                  <h2>System health</h2>
                  <p>Registered microservices from the discovery server.</p>
                </div>
                <button
                  className="btn ghost sm"
                  onClick={() => showToast('Status refreshed')}
                >
                  <Icon name="zap" />
                  Refresh
                </button>
              </div>
              <div className="grid g2">
                <div className="svc">
                  <span className="pulse"></span>
                  <div style={{ flex: 1 }}>
                    <b>API Gateway</b><br />
                    <small className="faint">Routing · JWT header filter</small>
                  </div>
                  <span className="badge ok">UP · 38ms</span>
                </div>
                <div className="svc">
                  <span className="pulse"></span>
                  <div style={{ flex: 1 }}>
                    <b>User Service</b><br />
                    <small className="faint">Auth · roles · profiles</small>
                  </div>
                  <span className="badge ok">UP · 52ms</span>
                </div>
                <div className="svc">
                  <span className="pulse"></span>
                  <div style={{ flex: 1 }}>
                    <b>Inventory Service</b><br />
                    <small className="faint">Products · stock · images</small>
                  </div>
                  <span className="badge ok">UP · 61ms</span>
                </div>
                <div className="svc">
                  <span className="pulse"></span>
                  <div style={{ flex: 1 }}>
                    <b>Order Service</b><br />
                    <small className="faint">Orders · outbox publisher</small>
                  </div>
                  <span className="badge ok">UP · 47ms</span>
                </div>
                <div className="svc">
                  <span className="pulse warn"></span>
                  <div style={{ flex: 1 }}>
                    <b>Notification Service</b><br />
                    <small className="faint">Kafka consumers · email</small>
                  </div>
                  <span className="badge warn">Degraded · 7 retries</span>
                </div>
                <div className="svc">
                  <span className="pulse"></span>
                  <div style={{ flex: 1 }}>
                    <b>Discovery Server</b><br />
                    <small className="faint">Service registry</small>
                  </div>
                  <span className="badge ok">UP</span>
                </div>
              </div>
            </section>
          )}

          {/* NOTIFICATION LOG TAB */}
          {activeView === 'notifs' && (
            <section className="view active" id="v-notifs">
              <div className="head-row">
                <div>
                  <h2>Notification log</h2>
                  <p>Email delivery results across the platform.</p>
                </div>
                <div className="tabs">
                  <button
                    className={notifTab === 'all' ? 'active' : ''}
                    onClick={() => setNotifTab('all')}
                  >
                    All
                  </button>
                  <button
                    className={notifTab === 'sent' ? 'active' : ''}
                    onClick={() => setNotifTab('sent')}
                  >
                    Sent
                  </button>
                  <button
                    className={notifTab === 'failed' ? 'active' : ''}
                    onClick={() => setNotifTab('failed')}
                  >
                    Failed
                  </button>
                </div>
              </div>

              <div className="tbl-wrap">
                <table id="nt">
                  <thead>
                    <tr>
                      <th>Recipient</th>
                      <th>Event</th>
                      <th>Time</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredNotifs.map((n) => (
                      <tr key={n.id} data-status={n.status}>
                        <td>{n.recipient}</td>
                        <td>{n.event}</td>
                        <td>{n.time}</td>
                        <td>
                          <span className={`badge ${n.status === 'sent' ? 'ok' : 'bad'}`}>
                            {n.status === 'sent' ? 'Sent' : 'Failed'}
                          </span>
                        </td>
                        <td>
                          {n.status === 'failed' ? (
                            <div className="actions">
                              <button
                                className="btn sm dark"
                                onClick={() => {
                                  showToast('Retry queued for ' + n.recipient);
                                  setNotifs(notifs.map(x => x.id === n.id ? { ...x, status: 'sent' } : x));
                                }}
                              >
                                Retry
                              </button>
                            </div>
                          ) : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* SETTINGS TAB */}
          {activeView === 'settings' && (
            <section className="view active" id="v-settings">
              <div className="head-row">
                <div>
                  <h2>Settings</h2>
                  <p>Platform preferences.</p>
                </div>
              </div>
              <div className="panel" style={{ maxWidth: '640px' }}>
                <div className="list">
                  <div className="li">
                    <div className="grow">
                      <b>Allow new buyer registrations</b>
                      <small>Public sign-up on the login page</small>
                    </div>
                    <div
                      className={`switch ${settings.registrations ? 'on' : ''}`}
                      role="switch"
                      tabIndex={0}
                      onClick={() => {
                        setSettings(s => ({ ...s, registrations: !s.registrations }));
                        showToast('Setting updated');
                      }}
                    ></div>
                  </div>
                  <div className="li">
                    <div className="grow">
                      <b>Email notifications</b>
                      <small>Send order and stock emails</small>
                    </div>
                    <div
                      className={`switch ${settings.emails ? 'on' : ''}`}
                      role="switch"
                      tabIndex={0}
                      onClick={() => {
                        setSettings(s => ({ ...s, emails: !s.emails }));
                        showToast('Setting updated');
                      }}
                    ></div>
                  </div>
                  <div className="li">
                    <div className="grow">
                      <b>Auto-retry failed emails</b>
                      <small>Retry up to 3 times</small>
                    </div>
                    <div
                      className={`switch ${settings.autoretry ? 'on' : ''}`}
                      role="switch"
                      tabIndex={0}
                      onClick={() => {
                        setSettings(s => ({ ...s, autoretry: !s.autoretry }));
                        showToast('Setting updated');
                      }}
                    ></div>
                  </div>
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
                <div className="avatar">AD</div>
                <div style={{ flex: 1, minWidth: '220px' }}>
                  <h2>Admin User</h2>
                  <div style={{ color: 'var(--muted)' }}>System Administrator · Platform &amp; Security</div>
                  <div className="pf-meta">
                    <span>ID EMP-0001</span>
                    <span>admin@stockpulse.lk</span>
                    <span>Last sign-in: Today, 08:12 · Colombo (Chrome, Windows)</span>
                  </div>
                </div>
                <span className="badge ok">Account active</span>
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
                        <input className="input" defaultValue="Admin User" />
                      </div>
                      <div className="field">
                        <label>Job title</label>
                        <input className="input" defaultValue="System Administrator" />
                      </div>
                    </div>
                    <div className="row2">
                      <div className="field">
                        <label>Work e-mail</label>
                        <input className="input" defaultValue="admin@stockpulse.lk" disabled />
                      </div>
                      <div className="field">
                        <label>Mobile</label>
                        <input className="input" defaultValue="+94 11 234 5678" />
                      </div>
                    </div>
                    <div className="row2">
                      <div className="field">
                        <label>Department</label>
                        <input className="input" defaultValue="Platform &amp; Security" disabled />
                      </div>
                      <div className="field">
                        <label>Work location</label>
                        <input className="input" defaultValue="Head Office · Colombo 02" />
                      </div>
                    </div>
                    <div className="row2">
                      <div className="field">
                        <label>Language</label>
                        <select className="select">
                          <option>English</option>
                          <option>සිංහල</option>
                          <option>தமிழ்</option>
                        </select>
                      </div>
                      <div className="field">
                        <label>Time zone</label>
                        <select className="select">
                          <option>(UTC+05:30) Asia/Colombo</option>
                        </select>
                      </div>
                    </div>
                    <button className="btn primary" type="submit">Save changes</button>
                  </form>

                  <div className="panel">
                    <h3>Account summary</h3>
                    <div className="pf-row">
                      <small>Role</small><b>Admin</b>
                    </div>
                    <div className="pf-row">
                      <small>Employee ID</small><b>EMP-0001</b>
                    </div>
                    <div className="pf-row">
                      <small>Member since</small><b>March 2025</b>
                    </div>
                    <div className="pf-row">
                      <small>Reports to</small><b>IT Director</b>
                    </div>
                  </div>
                </div>
              )}

              {profileTab === 1 && (
                <div className="pf-grid">
                  <form className="panel" onSubmit={(e) => { e.preventDefault(); showToast('Password updated'); }}>
                    <h3>Change password</h3>
                    <p className="muted" style={{ marginBottom: '18px', fontSize: '.9rem' }}>
                      Use at least 10 characters with a number and a symbol.
                    </p>
                    <div className="field">
                      <label>Current password</label>
                      <input type="password" className="input" autoComplete="current-password" />
                    </div>
                    <div className="row2">
                      <div className="field">
                        <label>New password</label>
                        <input type="password" className="input" autoComplete="new-password" />
                      </div>
                      <div className="field">
                        <label>Confirm new password</label>
                        <input type="password" className="input" autoComplete="new-password" />
                      </div>
                    </div>
                    <button className="btn primary" type="submit">Update password</button>
                  </form>

                  <div className="panel">
                    <h3>Sign-in protection</h3>
                    <div className="pf-row">
                      <div>
                        <b>Two-factor authentication</b>
                        <small>Authenticator app code at sign-in</small>
                      </div>
                      <span
                        className={`switch ${profileSwitches.twoFactor ? 'on' : ''}`}
                        role="switch"
                        onClick={() => setProfileSwitches(s => ({ ...s, twoFactor: !s.twoFactor }))}
                      />
                    </div>
                    <div className="pf-row">
                      <div>
                        <b>Sign-in alerts</b>
                        <small>E-mail me on new device logins</small>
                      </div>
                      <span
                        className={`switch ${profileSwitches.signInAlerts ? 'on' : ''}`}
                        role="switch"
                        onClick={() => setProfileSwitches(s => ({ ...s, signInAlerts: !s.signInAlerts }))}
                      />
                    </div>
                    <div className="pf-row">
                      <div>
                        <b>Auto sign-out after 30 min idle</b>
                        <small>Recommended on shared warehouse terminals</small>
                      </div>
                      <span
                        className={`switch ${profileSwitches.autoSignOut ? 'on' : ''}`}
                        role="switch"
                        onClick={() => setProfileSwitches(s => ({ ...s, autoSignOut: !s.autoSignOut }))}
                      />
                    </div>

                    <h3 style={{ marginTop: '20px' }}>Active sessions</h3>
                    <div className="pf-row">
                      <div>
                        <b>This device</b>
                        <small>Colombo · Chrome, Windows</small>
                      </div>
                      <span className="badge ok">Current</span>
                    </div>
                  </div>
                </div>
              )}

              {profileTab === 2 && (
                <div className="panel" style={{ maxWidth: '720px' }}>
                  <h3>E-mail notifications</h3>
                  <p className="muted" style={{ fontSize: '.9rem' }}>
                    Delivered to admin@stockpulse.lk
                  </p>
                  <div className="pf-row">
                    <div>
                      <b>Failed e-mail deliveries</b>
                      <small>Notification service retry failures</small>
                    </div>
                    <span
                      className={`switch ${profileSwitches.failedDelivery ? 'on' : ''}`}
                      role="switch"
                      onClick={() => setProfileSwitches(s => ({ ...s, failedDelivery: !s.failedDelivery }))}
                    />
                  </div>
                  <div className="pf-row">
                    <div>
                      <b>Weekly platform summary</b>
                      <small>Monday 08:00 digest</small>
                    </div>
                    <span
                      className={`switch ${profileSwitches.weeklyDigest ? 'on' : ''}`}
                      role="switch"
                      onClick={() => setProfileSwitches(s => ({ ...s, weeklyDigest: !s.weeklyDigest }))}
                    />
                  </div>
                  <button
                    className="btn primary"
                    style={{ marginTop: '16px' }}
                    onClick={() => showToast('Notification preferences saved')}
                  >
                    Save preferences
                  </button>
                </div>
              )}

              {profileTab === 3 && (
                <div className="panel" style={{ maxWidth: '720px' }}>
                  <h3>Role permissions</h3>
                  <p className="muted" style={{ fontSize: '.9rem' }}>
                    Assigned by your system administrator. Contact support to request changes.
                  </p>
                  <div className="perm">
                    <span><Icon name="check" />Create &amp; disable user accounts</span>
                    <span><Icon name="check" />Assign roles (ADMIN / MANAGER / BUYER)</span>
                    <span><Icon name="check" />View all notification logs</span>
                    <span><Icon name="check" />Retry failed e-mail deliveries</span>
                    <span><Icon name="check" />View service health &amp; audit trail</span>
                    <span><Icon name="check" />Reset user passwords</span>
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
                        <td>08:12</td>
                        <td>Signed in</td>
                        <td>—</td>
                        <td>10.20.1.5</td>
                      </tr>
                      <tr>
                        <td>08:30</td>
                        <td>Role changed to MANAGER</td>
                        <td>USR-0143</td>
                        <td>10.20.1.5</td>
                      </tr>
                      <tr>
                        <td>Yesterday 15:22</td>
                        <td>Retried failed e-mail</td>
                        <td>NTF-2291</td>
                        <td>10.20.1.5</td>
                      </tr>
                      <tr>
                        <td>Mon 10:10</td>
                        <td>Disabled account</td>
                        <td>USR-0087</td>
                        <td>10.20.1.5</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </div>
      </div>

      {/* ADD / EDIT USER MODAL */}
      <Modal
        isOpen={userModalOpen}
        onClose={() => setUserModalOpen(false)}
        title={editingUser ? 'Edit user' : 'Add user'}
        subtitle={editingUser ? 'Update account details and role.' : 'Create an account and assign a role.'}
      >
        <form onSubmit={handleSaveUser}>
          <div className="field">
            <label>Full name</label>
            <input
              className="input"
              required
              value={userForm.name}
              onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
            />
          </div>
          <div className="row2">
            <div className="field">
              <label>Email</label>
              <input
                type="email"
                className="input"
                required
                value={userForm.email}
                onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Phone</label>
              <input
                className="input"
                value={userForm.phone}
                onChange={(e) => setUserForm({ ...userForm, phone: e.target.value })}
              />
            </div>
          </div>
          <div className="row2">
            <div className="field">
              <label>Role</label>
              <select
                className="select"
                value={userForm.role}
                onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
              >
                <option value="BUYER">BUYER</option>
                <option value="MANAGER">MANAGER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>
            <div className="field">
              <label>{editingUser ? 'New password (optional)' : 'Temporary password'}</label>
              <input
                type="password"
                className="input"
                required={!editingUser}
                value={userForm.password}
                onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
              />
            </div>
          </div>
          <div className="modal-foot">
            <button type="button" className="btn ghost" onClick={() => setUserModalOpen(false)}>
              Cancel
            </button>
            <button className="btn primary" type="submit">
              {editingUser ? 'Save changes' : 'Create user'}
            </button>
          </div>
        </form>
      </Modal>

      {/* VIEW DETAILS MODAL */}
      <Modal
        isOpen={!!viewItem}
        onClose={() => setViewItem(null)}
        title={viewItem?.data?.name || 'Details'}
        subtitle="Record details"
      >
        {viewItem && (
          <div>
            <div className="kv">
              <div><span>User ID</span><b>USR-{viewItem.data.id}</b></div>
              <div><span>Name</span><b>{viewItem.data.name}</b></div>
              <div><span>Email</span><b>{viewItem.data.email}</b></div>
              <div><span>Role</span><b>{viewItem.data.role}</b></div>
              <div><span>Phone</span><b>{viewItem.data.phone}</b></div>
              <div><span>Joined</span><b>{viewItem.data.joined}</b></div>
              <div><span>Status</span><b>{viewItem.data.status}</b></div>
            </div>
            <div className="modal-foot">
              <button className="btn ghost" onClick={() => setViewItem(null)}>
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* CONFIRM DELETE MODAL */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        size="sm"
      >
        <div className="cf-ico">
          <Icon name="trash" />
        </div>
        <h3 id="cf-t">Delete {deleteConfirm?.name}?</h3>
        <p className="sub" id="cf-s">This action cannot be undone.</p>
        <div className="modal-foot" style={{ justifyContent: 'center' }}>
          <button className="btn ghost" onClick={() => setDeleteConfirm(null)}>
            Cancel
          </button>
          <button className="btn danger" onClick={handleDeleteUser}>
            Yes, delete
          </button>
        </div>
      </Modal>
    </div>
  );
}
