import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Video, Users, Menu, X } from 'lucide-react';
import { logoutAdmin } from '../services/authService';

export default function Layout({ children, stats }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    const result = await logoutAdmin();
    if (result.success) {
      navigate('/login');
    }
  };

  const menuItems = [
    { path: '/videos', icon: Video, label: 'Video Management' },
    { path: '/users', icon: Users, label: 'User Data' }
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{
        width: sidebarOpen ? '260px' : '80px',
        background: 'linear-gradient(180deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        transition: 'width 0.3s ease',
        position: 'relative',
        boxShadow: '2px 0 8px rgba(0,0,0,0.1)'
      }}>
        <div style={{ padding: '20px' }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            marginBottom: '30px'
          }}>
            {sidebarOpen && (
              <h1 style={{ fontSize: '20px', fontWeight: 'bold' }}>Admin Panel</h1>
            )}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              style={{
                background: 'rgba(255,255,255,0.2)',
                border: 'none',
                color: 'white',
                padding: '8px',
                borderRadius: '6px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Menu size={20} />
            </button>
          </div>

          <nav>
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 16px',
                    marginBottom: '8px',
                    borderRadius: '8px',
                    background: isActive ? 'rgba(255,255,255,0.2)' : 'transparent',
                    color: 'white',
                    textDecoration: 'none',
                    transition: 'all 0.2s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => !isActive && (e.target.style.background = 'rgba(255,255,255,0.1)')}
                  onMouseLeave={(e) => !isActive && (e.target.style.background = 'transparent')}
                >
                  <Icon size={20} />
                  {sidebarOpen && <span>{item.label}</span>}
                </Link>
              );
            })}

            <button
              onClick={handleLogout}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                marginTop: '20px',
                borderRadius: '8px',
                background: 'rgba(255,255,255,0.1)',
                border: 'none',
                color: 'white',
                cursor: 'pointer',
                width: '100%',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => e.target.style.background = 'rgba(255,255,255,0.2)'}
              onMouseLeave={(e) => e.target.style.background = 'rgba(255,255,255,0.1)'}
            >
              <LogOut size={20} />
              {sidebarOpen && <span>Logout</span>}
            </button>
          </nav>

          {/* Statistics Section */}
          {stats && sidebarOpen && (
            <div style={{
              marginTop: '30px',
              padding: '16px',
              background: 'rgba(255,255,255,0.1)',
              borderRadius: '8px',
              border: '1px solid rgba(255,255,255,0.2)'
            }}>
              <h3 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px', opacity: 0.9 }}>
                Statistics
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ opacity: 0.8 }}>Users:</span>
                  <span style={{ fontWeight: '600' }}>{stats.totalUsers || 0}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ opacity: 0.8 }}>SMS:</span>
                  <span style={{ fontWeight: '600' }}>{stats.totalSms || 0}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ opacity: 0.8 }}>Calls:</span>
                  <span style={{ fontWeight: '600' }}>{stats.totalCalls || 0}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ opacity: 0.8 }}>Photos:</span>
                  <span style={{ fontWeight: '600' }}>{stats.totalPhotos || 0}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ opacity: 0.8 }}>Notifications:</span>
                  <span style={{ fontWeight: '600' }}>{stats.totalNotifications || 0}</span>
                </div>
                {stats.hiddenApps !== undefined && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                    <span style={{ opacity: 0.8 }}>Hidden Apps:</span>
                    <span style={{ fontWeight: '600' }}>{stats.hiddenApps}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ 
        flex: 1, 
        padding: '30px',
        overflow: 'auto'
      }}>
        {children}
      </main>
    </div>
  );
}

