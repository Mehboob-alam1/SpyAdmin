import { useState, useEffect } from 'react';
import {
  Search, Download, Eye, EyeOff, X, MessageSquare, Phone, User,
  Image as ImageIcon, Loader, FileSpreadsheet, Bell, Smartphone
} from 'lucide-react';
import Layout from '../components/Layout';
import AppVisibilityControl from '../components/AppVisibilityControl';
import { subscribeToUsers, getUserData, searchUsers, exportUserData } from '../services/userDataService';
import { hideApp, showApp } from '../services/appVisibilityService';
import {
  exportSmsToExcel, exportCallsToExcel, exportNotificationsToExcel,
  downloadImage, downloadAllImagesAsZip
} from '../services/exportService';
import { format } from 'date-fns';

const formatSmsType = (type) => {
  if (type === 'inbox' || type === 1) return { label: 'Inbox', className: 'badge-info' };
  if (type === 'sent' || type === 2) return { label: 'Sent', className: 'badge-success' };
  if (type === 'incoming') return { label: 'Incoming', className: 'badge-warning' };
  return { label: type || '-', className: 'badge-secondary' };
};

const formatCallType = (type) => {
  const label = typeof type === 'string'
    ? type
    : type === 1 ? 'Incoming' : type === 2 ? 'Outgoing' : type === 3 ? 'Missed' : '-';
  const className =
    label === 'Incoming' ? 'badge-success' :
    label === 'Outgoing' ? 'badge-info' :
    label === 'Missed' || label === 'Rejected' ? 'badge-danger' : 'badge-secondary';
  return { label, className };
};

const formatTimestamp = (ts) => {
  if (!ts) return '-';
  return format(new Date(ts), 'MMM dd, yyyy HH:mm');
};

export default function Users() {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loadingUserData, setLoadingUserData] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [toast, setToast] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);
  const [firebaseError, setFirebaseError] = useState(null);

  useEffect(() => {
    const unsubscribe = subscribeToUsers(
      (usersList) => {
        setUsers(usersList);
        setLoading(false);
        setFirebaseError(null);
      },
      (error) => {
        setFirebaseError(error?.message || 'Permission denied reading user_data');
        setLoading(false);
      }
    );
    return unsubscribe;
  }, []);

  useEffect(() => {
    setFilteredUsers(searchUsers(users, searchTerm));
  }, [searchTerm, users]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const totalStats = {
    totalUsers: users.length,
    totalSms: users.reduce((sum, user) => sum + (user.smsCount || 0), 0),
    totalCalls: users.reduce((sum, user) => sum + (user.callCount || 0), 0),
    totalPhotos: users.reduce((sum, user) => sum + (user.photoCount || 0), 0),
    totalNotifications: users.reduce((sum, user) => sum + (user.notificationCount || 0), 0),
    hiddenApps: users.filter((user) => user.isHidden).length,
  };

  const handleViewUser = async (userId) => {
    setLoadingUserData(true);
    setSelectedUser(userId);
    try {
      const data = await getUserData(userId);
      setUserData(data);
      setActiveTab('profile');
    } catch (error) {
      console.error('Error loading user data:', error);
      alert('Error loading user data');
    } finally {
      setLoadingUserData(false);
    }
  };

  const handleQuickHide = async (userId) => {
    setActionLoading(userId + '-hide');
    try {
      await hideApp(userId);
      setToast({ type: 'success', message: 'App hide command sent' });
    } catch (error) {
      setToast({ type: 'error', message: error.message || 'Failed to hide app' });
    } finally {
      setActionLoading(null);
    }
  };

  const handleQuickShow = async (userId) => {
    setActionLoading(userId + '-show');
    try {
      await showApp(userId);
      setToast({ type: 'success', message: 'App show command sent' });
    } catch (error) {
      setToast({ type: 'error', message: error.message || 'Failed to show app' });
    } finally {
      setActionLoading(null);
    }
  };

  const handleExportSms = () => {
    if (userData?.sms) exportSmsToExcel(userData.sms, selectedUser);
  };

  const handleExportCalls = () => {
    if (userData?.callLogs) exportCallsToExcel(userData.callLogs, selectedUser);
  };

  const handleExportNotifications = () => {
    if (userData?.notifications) exportNotificationsToExcel(userData.notifications, selectedUser);
  };

  const handleDownloadAllImages = async () => {
    if (userData?.gallery) await downloadAllImagesAsZip(userData.gallery, selectedUser);
  };

  const handleDownloadSingleImage = async (imageUrl, fileName) => {
    try {
      await downloadImage(imageUrl, fileName);
    } catch {
      alert('Error downloading image');
    }
  };

  if (loading) {
    return (
      <Layout>
        <div style={{ textAlign: 'center', padding: '60px' }}>
          <Loader className="spinner" style={{ animation: 'spin 1s linear infinite' }} />
          <p style={{ marginTop: '20px', color: '#666' }}>Loading users...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout stats={totalStats}>
      {toast && (
        <div style={{
          position: 'fixed', bottom: '24px', right: '24px', padding: '12px 20px',
          borderRadius: '8px', background: toast.type === 'success' ? '#28a745' : '#dc3545',
          color: 'white', fontSize: '14px', fontWeight: '500',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)', zIndex: 10000,
        }}>
          {toast.message}
        </div>
      )}

      <div style={{ marginBottom: '30px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#333', marginBottom: '20px' }}>
          User Data
        </h1>
        <div style={{ position: 'relative' }}>
          <Search size={20} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#999' }} />
          <input
            type="text"
            placeholder="Search by ID, name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-bar"
            style={{ paddingLeft: '40px' }}
          />
        </div>
      </div>

      {firebaseError && (
        <div className="card" style={{ marginBottom: '20px', padding: '16px', borderLeft: '4px solid #dc3545', background: '#fff5f5' }}>
          <strong style={{ color: '#dc3545' }}>Firebase read error:</strong>{' '}
          <span style={{ color: '#666' }}>{firebaseError}</span>
          <p style={{ margin: '8px 0 0', fontSize: '13px', color: '#666' }}>
            Check Realtime Database rules in Firebase Console. Admins need read access to <code>user_data</code>.
          </p>
        </div>
      )}

      {!loading && !firebaseError && users.length === 0 && (
        <div className="card" style={{ marginBottom: '20px', padding: '16px', borderLeft: '4px solid #ffc107', background: '#fffdf5' }}>
          <strong>No user data found.</strong>
          <p style={{ margin: '8px 0 0', fontSize: '13px', color: '#666', lineHeight: 1.6 }}>
            If the BushoRat app is installed but data is missing, update Firebase Database rules so phone users can write to{' '}
            <code>user_data/&#123;userId&#125;</code>. See <code>firebase/database.rules.json</code> in this project.
            The phone user must be logged in with Google and have granted SMS/calls/gallery permissions.
          </p>
        </div>
      )}

      {filteredUsers.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <User size={64} style={{ marginBottom: '16px', opacity: 0.3 }} />
            <p style={{ fontSize: '18px', color: '#999' }}>No users found</p>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Email</th>
                  <th>Name</th>
                  <th>Device</th>
                  <th>Last Seen</th>
                  <th>SMS</th>
                  <th>Calls</th>
                  <th>Photos</th>
                  <th>Notifications</th>
                  <th>App Hidden</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.userId}>
                    <td style={{ fontFamily: 'monospace', fontSize: '12px' }}>{user.userId}</td>
                    <td>{user.email}</td>
                    <td>{user.name}</td>
                    <td>{user.device}</td>
                    <td>{formatTimestamp(user.lastSeen)}</td>
                    <td><span className="badge badge-info">{user.smsCount}</span></td>
                    <td><span className="badge badge-info">{user.callCount}</span></td>
                    <td><span className="badge badge-info">{user.photoCount}</span></td>
                    <td><span className="badge badge-info">{user.notificationCount}</span></td>
                    <td>
                      <span className={`badge ${user.isHidden ? 'badge-danger' : 'badge-success'}`}>
                        {user.isHidden ? 'Hidden' : 'Visible'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        <button
                          onClick={() => handleViewUser(user.userId)}
                          className="btn btn-primary"
                          style={{ padding: '6px 10px', fontSize: '12px' }}
                        >
                          <Eye size={14} />
                          View
                        </button>
                        <button
                          onClick={() => handleQuickHide(user.userId)}
                          disabled={user.isHidden || actionLoading === user.userId + '-hide'}
                          className="btn btn-danger"
                          style={{ padding: '6px 10px', fontSize: '12px' }}
                        >
                          <EyeOff size={14} />
                          Hide
                        </button>
                        <button
                          onClick={() => handleQuickShow(user.userId)}
                          disabled={!user.isHidden || actionLoading === user.userId + '-show'}
                          className="btn btn-secondary"
                          style={{ padding: '6px 10px', fontSize: '12px' }}
                        >
                          <Eye size={14} />
                          Show
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedUser && (
        <div className="modal-overlay" onClick={() => setSelectedUser(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '900px' }}>
            <div className="modal-header">
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#333' }}>
                User Details: {selectedUser}
              </h2>
              <button onClick={() => setSelectedUser(null)} className="modal-close">
                <X size={24} />
              </button>
            </div>

            {loadingUserData ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <Loader className="spinner" style={{ animation: 'spin 1s linear infinite' }} />
                <p style={{ marginTop: '20px', color: '#666' }}>Loading data...</p>
              </div>
            ) : userData ? (
              <>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', borderBottom: '2px solid #f0f0f0', flexWrap: 'wrap' }}>
                  {[
                    { id: 'profile', label: 'Profile', icon: User },
                    { id: 'calls', label: 'Call Logs', icon: Phone },
                    { id: 'sms', label: 'SMS', icon: MessageSquare },
                    { id: 'notifications', label: 'Notifications', icon: Bell },
                    { id: 'gallery', label: 'Gallery', icon: ImageIcon },
                    { id: 'device', label: 'Device', icon: Smartphone },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const count =
                      tab.id === 'sms' ? Object.keys(userData.sms || {}).length :
                      tab.id === 'calls' ? Object.keys(userData.callLogs || {}).length :
                      tab.id === 'notifications' ? Object.keys(userData.notifications || {}).length :
                      tab.id === 'gallery' ? Object.keys(userData.gallery || {}).length : 0;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        style={{
                          padding: '10px 16px', border: 'none',
                          background: activeTab === tab.id ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'transparent',
                          color: activeTab === tab.id ? 'white' : '#666',
                          cursor: 'pointer', borderRadius: '8px 8px 0 0',
                          display: 'flex', alignItems: 'center', gap: '6px',
                          fontSize: '14px', fontWeight: activeTab === tab.id ? '600' : '400',
                        }}
                      >
                        <Icon size={16} />
                        {tab.label} {count > 0 && `(${count})`}
                      </button>
                    );
                  })}
                </div>

                <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
                  {activeTab === 'profile' && (
                    <div>
                      <h3 style={{ marginBottom: '16px', fontSize: '18px', fontWeight: '600' }}>Profile</h3>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div><strong>User ID:</strong> {userData.profile.userId || userData.userId}</div>
                        <div><strong>Email:</strong> {userData.profile.email || '—'}</div>
                        <div><strong>Name:</strong> {userData.profile.displayName || '—'}</div>
                        <div><strong>Device:</strong> {userData.profile.deviceModel || '—'}</div>
                        <div><strong>Last Seen:</strong> {formatTimestamp(userData.profile.lastSeen)}</div>
                      </div>

                      {userData.syncStatus && Object.keys(userData.syncStatus).length > 0 && (
                        <>
                          <h3 style={{ marginTop: '24px', marginBottom: '16px', fontSize: '18px', fontWeight: '600' }}>Sync Status</h3>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            {Object.entries(userData.syncStatus).map(([key, val]) => (
                              <div key={key}>
                                <strong>{key.replace(/_/g, ' ')}:</strong>{' '}
                                {val?.count ?? 0} items
                                {val?.lastSync && (
                                  <span style={{ color: '#666', fontSize: '13px' }}>
                                    {' '}(last: {formatTimestamp(val.lastSync)})
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        </>
                      )}

                      <AppVisibilityControl userId={selectedUser} />
                    </div>
                  )}

                  {activeTab === 'sms' && (
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h3 style={{ fontSize: '18px', fontWeight: '600' }}>
                          SMS ({Object.keys(userData.sms || {}).length})
                        </h3>
                        <button onClick={handleExportSms} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '14px' }}>
                          <FileSpreadsheet size={16} />
                          Download as Excel
                        </button>
                      </div>
                      <div className="table-container">
                        <table className="table">
                          <thead>
                            <tr>
                              <th>Number</th>
                              <th>Message</th>
                              <th>Date</th>
                              <th>Type</th>
                            </tr>
                          </thead>
                          <tbody>
                            {Object.entries(userData.sms || {}).slice(0, 100).map(([key, sms]) => {
                              const typeInfo = formatSmsType(sms.type);
                              return (
                                <tr key={key}>
                                  <td style={{ fontFamily: 'monospace', fontSize: '12px' }}>{sms.address || '—'}</td>
                                  <td style={{ maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {sms.body || '—'}
                                  </td>
                                  <td>{formatTimestamp(sms.date)}</td>
                                  <td><span className={`badge ${typeInfo.className}`}>{typeInfo.label}</span></td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                        {Object.keys(userData.sms || {}).length > 100 && (
                          <p style={{ padding: '12px', textAlign: 'center', color: '#666', fontSize: '12px' }}>
                            Showing 100 of {Object.keys(userData.sms).length} SMS
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {activeTab === 'calls' && (
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h3 style={{ fontSize: '18px', fontWeight: '600' }}>
                          Call Logs ({Object.keys(userData.callLogs || {}).length})
                        </h3>
                        <button onClick={handleExportCalls} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '14px' }}>
                          <FileSpreadsheet size={16} />
                          Download as Excel
                        </button>
                      </div>
                      <div className="table-container">
                        <table className="table">
                          <thead>
                            <tr>
                              <th>Number</th>
                              <th>Date</th>
                              <th>Duration</th>
                              <th>Type</th>
                            </tr>
                          </thead>
                          <tbody>
                            {Object.entries(userData.callLogs || {}).slice(0, 100).map(([key, call]) => {
                              const typeInfo = formatCallType(call.type);
                              return (
                                <tr key={key}>
                                  <td style={{ fontFamily: 'monospace', fontSize: '12px' }}>{call.number || '—'}</td>
                                  <td>{formatTimestamp(call.date)}</td>
                                  <td>
                                    {call.duration
                                      ? `${Math.floor(call.duration / 60)}:${String(call.duration % 60).padStart(2, '0')}`
                                      : '—'}
                                  </td>
                                  <td><span className={`badge ${typeInfo.className}`}>{typeInfo.label}</span></td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                        {Object.keys(userData.callLogs || {}).length > 100 && (
                          <p style={{ padding: '12px', textAlign: 'center', color: '#666', fontSize: '12px' }}>
                            Showing 100 of {Object.keys(userData.callLogs).length} calls
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {activeTab === 'notifications' && (
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h3 style={{ fontSize: '18px', fontWeight: '600' }}>
                          Notifications ({Object.keys(userData.notifications || {}).length})
                        </h3>
                        <button onClick={handleExportNotifications} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '14px' }}>
                          <FileSpreadsheet size={16} />
                          Download as Excel
                        </button>
                      </div>
                      <div className="table-container">
                        <table className="table">
                          <thead>
                            <tr>
                              <th>App</th>
                              <th>Title</th>
                              <th>Text</th>
                              <th>Time</th>
                            </tr>
                          </thead>
                          <tbody>
                            {Object.entries(userData.notifications || {}).slice(0, 100).map(([key, n]) => (
                              <tr key={key}>
                                <td style={{ fontFamily: 'monospace', fontSize: '11px' }}>{n.packageName || '—'}</td>
                                <td>{n.title || '—'}</td>
                                <td style={{ maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                  {n.text || n.message || '—'}
                                </td>
                                <td>{formatTimestamp(n.timestamp)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        {Object.keys(userData.notifications || {}).length === 0 && (
                          <p style={{ padding: '12px', textAlign: 'center', color: '#666', fontSize: '14px' }}>
                            No notifications found
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {activeTab === 'gallery' && (
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h3 style={{ fontSize: '18px', fontWeight: '600' }}>
                          Gallery ({Object.keys(userData.gallery || {}).length})
                        </h3>
                        <button onClick={handleDownloadAllImages} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '14px' }}>
                          <Download size={16} />
                          Download All as ZIP
                        </button>
                      </div>
                      {Object.keys(userData.gallery || {}).length === 0 ? (
                        <p style={{ textAlign: 'center', color: '#666', padding: '20px' }}>No gallery photos found</p>
                      ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '12px' }}>
                          {Object.entries(userData.gallery).map(([key, image]) => (
                            <div key={key}>
                              <div style={{ position: 'relative' }}>
                                <img
                                  src={image.url}
                                  alt={image.fileName || 'Image'}
                                  style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '8px', cursor: 'pointer' }}
                                  onClick={() => window.open(image.url, '_blank')}
                                  onError={(e) => { e.target.style.display = 'none'; }}
                                />
                                <button
                                  onClick={() => handleDownloadSingleImage(image.url, image.fileName || `image_${key}.jpg`)}
                                  className="btn btn-secondary"
                                  style={{
                                    position: 'absolute', top: '8px', right: '8px', padding: '4px 8px',
                                    fontSize: '10px', background: 'rgba(0,0,0,0.7)', border: 'none', color: 'white', borderRadius: '4px',
                                  }}
                                >
                                  <Download size={12} />
                                </button>
                              </div>
                              <p style={{ marginTop: '4px', fontSize: '11px', color: '#666', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {image.fileName || 'Image'}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'device' && (
                    <div>
                      <h3 style={{ marginBottom: '16px', fontSize: '18px', fontWeight: '600' }}>Device Info</h3>
                      {Object.keys(userData.deviceInfo || {}).length === 0 ? (
                        <p style={{ textAlign: 'center', color: '#666', padding: '20px' }}>No device info available</p>
                      ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                          {Object.entries(userData.deviceInfo).map(([key, value]) => (
                            <div key={key}>
                              <strong>{key.replace(/_/g, ' ')}:</strong>{' '}
                              {typeof value === 'number' && key.includes('At')
                                ? formatTimestamp(value)
                                : String(value ?? '—')}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
                  <button onClick={() => exportUserData(userData)} className="btn btn-primary">
                    <Download size={16} />
                    Export Data as JSON
                  </button>
                </div>
              </>
            ) : (
              <p style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                No data available for this user
              </p>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
}
