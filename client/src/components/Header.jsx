import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Leaf, Wallet, LogOut, LayoutDashboard, ShoppingCart, Trophy, Bell } from 'lucide-react';
import axios from 'axios';
import './Header.css';

const Header = ({ user, walletAddress, onConnectWallet, logout }) => {
  const location = useLocation();
  const [notifications, setNotifications] = React.useState([]);
  const [showNotif, setShowNotif] = React.useState(false);

  React.useEffect(() => {
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 10000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const res = await axios.get('/api/notifications', {
        headers: { 'x-auth-token': localStorage.getItem('token') }
      });
      setNotifications(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const markAsRead = async () => {
    try {
      await axios.put('/api/notifications/read', {}, {
        headers: { 'x-auth-token': localStorage.getItem('token') }
      });
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const getDashboardLink = () => {
    if (!user) return '/';
    const role = user.role?.toLowerCase();
    if (role === 'admin') return '/admin';
    if (role === 'donor') return '/donor';
    if (role === 'ngo') return '/ngo';
    return '/';
  };

  return (
    <nav className="header-v3 glass-nav">
      <div className="container header-inner-v3">
        <Link to="/" className="logo-v3">
          <div className="logo-icon-v3"><Leaf size={24} /></div>
          <span>Food-chain</span>
        </Link>
        
        <div className="nav-links-v3">
          <Link to="/marketplace" className={location.pathname === '/marketplace' ? 'active' : ''}>
            <ShoppingCart size={18} />
            <span>Marketplace</span>
          </Link>
          <Link to="/leaderboard" className={location.pathname === '/leaderboard' ? 'active' : ''}>
            <Trophy size={18} />
            <span>Leaderboard</span>
          </Link>
          {user && (
            <Link to={getDashboardLink()} className={location.pathname === getDashboardLink() ? 'active' : ''}>
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </Link>
          )}
        </div>

        <div className="header-actions-v3">
          {user ? (
            <>
              {user.role === 'donor' && (
                <div className="credits-badge-v3">
                   <div className="credits-icon-v3">✨</div>
                   <span>{user.impactCredits || 0} IMP</span>
                </div>
              )}
              <button onClick={() => onConnectWallet()} className="button-primary wallet-btn-v3">
                <Wallet size={18} />
                <span>
                  { (walletAddress || user?.walletAddress) 
                    ? `${(walletAddress || user?.walletAddress).slice(0, 6)}...` 
                    : 'Connect' }
                </span>
              </button>
              <div style={{position: 'relative'}}>
                 <button 
                    className="notif-btn-v3" 
                    onClick={() => { setShowNotif(!showNotif); if (!showNotif) markAsRead(); }}
                    style={{background: 'none', border: 'none', color: '#666', cursor: 'pointer', position: 'relative', padding: '5px'}}
                 >
                    <Bell size={22} />
                    {notifications.filter(n => !n.isRead).length > 0 && (
                       <span className="notif-badge-v3"></span>
                    )}
                 </button>
                 
                 {showNotif && (
                    <div className="notif-dropdown-v3 animate-fade ui-card">
                       <div className="notif-header-v3">
                          <h4>Notifications</h4>
                       </div>
                       <div className="notif-list-v3">
                          {notifications.length === 0 ? (
                             <div className="notif-empty-v3">No notifications</div>
                          ) : (
                             notifications.map(n => (
                                <div key={n._id} className={`notif-item-v3 ${!n.isRead ? 'unread' : ''}`}>
                                   <div style={{fontWeight: 'bold', fontSize: '0.85rem'}}>{n.title}</div>
                                   <div style={{fontSize: '0.75rem', color: '#666'}}>{n.message}</div>
                                   <div style={{fontSize: '0.65rem', color: '#999', marginTop: '4px'}}>{new Date(n.createdAt).toLocaleTimeString()}</div>
                                </div>
                             ))
                          )}
                       </div>
                    </div>
                 )}
              </div>

              <button onClick={logout} className="logout-btn-v3" title="Logout">
                <LogOut size={20} />
              </button>
            </>
          ) : (
            <div className="guest-actions-v3">
              <Link to="/login" className="login-link-v3">Login</Link>
              <Link to="/login" className="button-primary signup-btn-v3">Get Started</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Header;
