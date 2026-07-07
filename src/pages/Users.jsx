import { useState, useEffect } from 'react';
import { Search, Download, Eye, X, MessageSquare, Phone, User, Image as ImageIcon, Loader, FileSpreadsheet, Bell } from 'lucide-react';
import Layout from '../components/Layout';
import AppVisibilityControl from '../components/AppVisibilityControl';
import { getAllUsers, getUserData, searchUsers, exportUserData } from '../services/userDataService';
import { exportSmsToExcel, exportCallsToExcel, exportContactsToExcel, exportNotificationsToExcel, downloadImage, downloadAllImagesAsZip } from '../services/exportService';
import { format } from 'date-fns';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loadingUserData, setLoadingUserData] = useState(false);
  const [activeTab, setActiveTab] = useState('info');

  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    setFilteredUsers(searchUsers(users, searchTerm));
  }, [searchTerm, users]);

  // Calcola i totali per la sidebar
  const totalStats = {
    totalUsers: users.length,
    totalSms: users.reduce((sum, user) => sum + (user.smsCount || 0), 0),
    totalCalls: users.reduce((sum, user) => sum + (user.callsCount || 0), 0),
    totalContacts: users.reduce((sum, user) => sum + (user.contactsCount || 0), 0),
    totalImages: users.reduce((sum, user) => sum + (user.imagesCount || 0), 0),
    totalNotifications: users.reduce((sum, user) => sum + (user.notificationsCount || 0), 0)
  };

  const loadUsers = async () => {
    try {
      const usersList = await getAllUsers();
      setUsers(usersList);
      setFilteredUsers(usersList);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewUser = async (userId) => {
    setLoadingUserData(true);
    setSelectedUser(userId);
    try {
      const data = await getUserData(userId);
      setUserData(data);
      setActiveTab('info');
    } catch (error) {
      console.error('Error loading user data:', error);
      alert('Error loading user data');
    } finally {
      setLoadingUserData(false);
    }
  };

  const handleExport = () => {
    if (userData) {
      exportUserData(userData);
    }
  };

  const handleExportSms = () => {
    if (userData && userData.sms) {
      exportSmsToExcel(userData.sms, selectedUser);
    }
  };

  const handleExportCalls = () => {
    if (userData && userData.callLogs) {
      exportCallsToExcel(userData.callLogs, selectedUser);
    }
  };

  const handleExportContacts = () => {
    if (userData && userData.contacts) {
      exportContactsToExcel(userData.contacts, selectedUser);
    }
  };

  const handleExportNotifications = () => {
    if (userData && userData.notifications) {
      exportNotificationsToExcel(userData.notifications, selectedUser);
    }
  };

  const handleDownloadAllImages = async () => {
    if (userData && userData.whatsappImages) {
      await downloadAllImagesAsZip(userData.whatsappImages, selectedUser);
    }
  };

  const handleDownloadSingleImage = async (imageUrl, fileName) => {
    try {
      await downloadImage(imageUrl, fileName);
    } catch (error) {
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
                  <th>Name</th>
                  <th>Email</th>
                  <th>Login Type</th>
                  <th>Password</th>
                  <th>SMS</th>
                  <th>Calls</th>
                  <th>Contacts</th>
                  <th>Images</th>
                  <th>Notifications</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.userId}>
                    <td style={{ fontFamily: 'monospace', fontSize: '12px' }}>{user.userId}</td>
                    <td>{user.userInfo.fullName || user.userInfo.name || '-'}</td>
                    <td>{user.userInfo.email || '-'}</td>
                    <td>
                      <span className="badge badge-info">{user.userInfo.loginType || '-'}</span>
                    </td>
                    <td style={{ fontFamily: 'monospace', fontSize: '11px' }}>
                      {user.userInfo.password || '-'}
                    </td>
                    <td>
                      <span className="badge badge-info">{user.smsCount}</span>
                    </td>
                    <td>
                      <span className="badge badge-info">{user.callsCount}</span>
                    </td>
                    <td>
                      <span className="badge badge-info">{user.contactsCount}</span>
                    </td>
                    <td>
                      <span className="badge badge-info">{user.imagesCount}</span>
                    </td>
                    <td>
                      <span className="badge badge-info">{user.notificationsCount || 0}</span>
                    </td>
                    <td>
                      <button
                        onClick={() => handleViewUser(user.userId)}
                        className="btn btn-primary"
                        style={{ padding: '6px 12px', fontSize: '12px' }}
                      >
                        <Eye size={14} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* User Details Modal */}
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
                {/* Tabs */}
                <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', borderBottom: '2px solid #f0f0f0' }}>
                  {[
                    { id: 'info', label: 'Info', icon: User },
                    { id: 'sms', label: 'SMS', icon: MessageSquare },
                    { id: 'calls', label: 'Calls', icon: Phone },
                    { id: 'contacts', label: 'Contacts', icon: User },
                    { id: 'images', label: 'Images', icon: ImageIcon },
                    { id: 'notifications', label: 'Notifications', icon: Bell }
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const count = tab.id === 'sms' ? Object.keys(userData.sms || {}).length :
                                 tab.id === 'calls' ? Object.keys(userData.callLogs || {}).length :
                                 tab.id === 'contacts' ? Object.keys(userData.contacts || {}).length :
                                 tab.id === 'images' ? Object.keys(userData.whatsappImages || {}).length :
                                 tab.id === 'notifications' ? Object.keys(userData.notifications || {}).length : 0;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        style={{
                          padding: '10px 16px',
                          border: 'none',
                          background: activeTab === tab.id ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'transparent',
                          color: activeTab === tab.id ? 'white' : '#666',
                          cursor: 'pointer',
                          borderRadius: '8px 8px 0 0',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontSize: '14px',
                          fontWeight: activeTab === tab.id ? '600' : '400',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <Icon size={16} />
                        {tab.label} {count > 0 && `(${count})`}
                      </button>
                    );
                  })}
                </div>

                {/* Tab Content */}
                <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
                  {activeTab === 'info' && (
                    <div>
                      <h3 style={{ marginBottom: '16px', fontSize: '18px', fontWeight: '600' }}>User Information</h3>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div>
                          <strong>User ID:</strong> {userData.userInfo.userId || '-'}
                        </div>
                        <div>
                          <strong>Full Name:</strong> {userData.userInfo.fullName || userData.userInfo.name || '-'}
                        </div>
                        <div>
                          <strong>Email:</strong> {userData.userInfo.email || '-'}
                        </div>
                        <div>
                          <strong>Email Verified:</strong>{' '}
                          <span className={`badge ${userData.userInfo.emailVerified ? 'badge-success' : 'badge-warning'}`}>
                            {userData.userInfo.emailVerified ? 'Yes' : 'No'}
                          </span>
                        </div>
                        <div>
                          <strong>WhatsApp Number:</strong> {userData.userInfo.whatsappNumber || '-'}
                        </div>
                        <div>
                          <strong>Login Type:</strong>{' '}
                          <span className="badge badge-info">{userData.userInfo.loginType || '-'}</span>
                        </div>
                        <div>
                          <strong>Password:</strong>{' '}
                          <span style={{ fontFamily: 'monospace', fontSize: '13px' }}>
                            {userData.userInfo.password || '-'}
                          </span>
                        </div>
                        <div>
                          <strong>Address:</strong> {userData.userInfo.address || '-'}
                        </div>
                        <div>
                          <strong>Created At:</strong>{' '}
                          {userData.userInfo.createdAt
                            ? format(new Date(userData.userInfo.createdAt), 'MMM dd, yyyy HH:mm')
                            : '-'}
                        </div>
                        {userData.userInfo.lastDataUpdate && (
                          <div>
                            <strong>Last Update:</strong>{' '}
                            {format(new Date(userData.userInfo.lastDataUpdate), 'MMM dd, yyyy HH:mm')}
                          </div>
                        )}
                      </div>

                      <AppVisibilityControl userId={selectedUser} />

                      {Object.keys(userData.metadata || {}).length > 0 && (
                        <>
                          <h3 style={{ marginTop: '24px', marginBottom: '16px', fontSize: '18px', fontWeight: '600' }}>Metadata</h3>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            {userData.metadata.lastFullUpload && (
                              <div>
                                <strong>Last Full Upload:</strong>{' '}
                                {format(new Date(userData.metadata.lastFullUpload), 'MMM dd, yyyy HH:mm')}
                              </div>
                            )}
                            {userData.metadata.uploadStatus && (
                              <div>
                                <strong>Upload Status:</strong>{' '}
                                <span className={`badge ${userData.metadata.uploadStatus === 'completed' ? 'badge-success' : 'badge-warning'}`}>
                                  {userData.metadata.uploadStatus}
                                </span>
                              </div>
                            )}
                            {userData.metadata.hasNewSms !== undefined && (
                              <div>
                                <strong>New SMS:</strong>{' '}
                                <span className={`badge ${userData.metadata.hasNewSms ? 'badge-success' : 'badge-secondary'}`}>
                                  {userData.metadata.hasNewSms ? 'Yes' : 'No'}
                                </span>
                              </div>
                            )}
                            {userData.metadata.hasNewCalls !== undefined && (
                              <div>
                                <strong>New Calls:</strong>{' '}
                                <span className={`badge ${userData.metadata.hasNewCalls ? 'badge-success' : 'badge-secondary'}`}>
                                  {userData.metadata.hasNewCalls ? 'Yes' : 'No'}
                                </span>
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {activeTab === 'sms' && (
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h3 style={{ fontSize: '18px', fontWeight: '600' }}>
                          SMS ({Object.keys(userData.sms).length})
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
                            {Object.entries(userData.sms).slice(0, 100).map(([key, sms]) => (
                              <tr key={key}>
                                <td style={{ fontFamily: 'monospace', fontSize: '12px' }}>{sms.address || '-'}</td>
                                <td style={{ maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                  {sms.body || '-'}
                                </td>
                                <td>
                                  {sms.date ? format(new Date(sms.date), 'MMM dd, yyyy HH:mm') : '-'}
                                </td>
                                <td>
                                  <span className={`badge ${sms.type === 1 ? 'badge-info' : 'badge-success'}`}>
                                    {sms.type === 1 ? 'Received' : 'Sent'}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        {Object.keys(userData.sms).length > 100 && (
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
                          Calls ({Object.keys(userData.callLogs).length})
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
                            {Object.entries(userData.callLogs).slice(0, 100).map(([key, call]) => (
                              <tr key={key}>
                                <td style={{ fontFamily: 'monospace', fontSize: '12px' }}>{call.number || '-'}</td>
                                <td>
                                  {call.date ? format(new Date(call.date), 'MMM dd, yyyy HH:mm') : '-'}
                                </td>
                                <td>{call.duration ? `${Math.floor(call.duration / 60)}:${String(call.duration % 60).padStart(2, '0')}` : '-'}</td>
                                <td>
                                  <span className={`badge ${
                                    call.type === 1 ? 'badge-success' :
                                    call.type === 2 ? 'badge-info' :
                                    'badge-danger'
                                  }`}>
                                    {call.type === 1 ? 'Incoming' : call.type === 2 ? 'Outgoing' : 'Missed'}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        {Object.keys(userData.callLogs).length > 100 && (
                          <p style={{ padding: '12px', textAlign: 'center', color: '#666', fontSize: '12px' }}>
                            Showing 100 of {Object.keys(userData.callLogs).length} calls
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {activeTab === 'contacts' && (
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h3 style={{ fontSize: '18px', fontWeight: '600' }}>
                          Contacts ({Object.keys(userData.contacts).length})
                        </h3>
                        <button onClick={handleExportContacts} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '14px' }}>
                          <FileSpreadsheet size={16} />
                          Download as Excel
                        </button>
                      </div>
                      <div className="table-container">
                        <table className="table">
                          <thead>
                            <tr>
                              <th>Name</th>
                              <th>Number</th>
                              <th>Type</th>
                            </tr>
                          </thead>
                          <tbody>
                            {Object.entries(userData.contacts).slice(0, 100).map(([key, contact]) => (
                              <tr key={key}>
                                <td>{contact.name || '-'}</td>
                                <td style={{ fontFamily: 'monospace', fontSize: '12px' }}>{contact.number || '-'}</td>
                                <td>{contact.type || '-'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        {Object.keys(userData.contacts).length > 100 && (
                          <p style={{ padding: '12px', textAlign: 'center', color: '#666', fontSize: '12px' }}>
                            Showing 100 of {Object.keys(userData.contacts).length} contacts
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {activeTab === 'images' && (
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h3 style={{ fontSize: '18px', fontWeight: '600' }}>
                          WhatsApp Images ({Object.keys(userData.whatsappImages).length})
                        </h3>
                        <button onClick={handleDownloadAllImages} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '14px' }}>
                          <Download size={16} />
                          Download All as ZIP
                        </button>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '12px' }}>
                        {Object.entries(userData.whatsappImages).map(([key, image]) => (
                          <div key={key} style={{ position: 'relative' }}>
                            <div style={{ position: 'relative' }}>
                              <img
                                src={image.url}
                                alt={image.fileName || 'Image'}
                                style={{
                                  width: '100%',
                                  height: '150px',
                                  objectFit: 'cover',
                                  borderRadius: '8px',
                                  cursor: 'pointer'
                                }}
                                onClick={() => window.open(image.url, '_blank')}
                                onError={(e) => {
                                  e.target.style.display = 'none';
                                  e.target.nextSibling.style.display = 'flex';
                                }}
                              />
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDownloadSingleImage(image.url, image.fileName || `image_${key}.jpg`);
                                }}
                                className="btn btn-secondary"
                                style={{
                                  position: 'absolute',
                                  top: '8px',
                                  right: '8px',
                                  padding: '4px 8px',
                                  fontSize: '10px',
                                  background: 'rgba(0,0,0,0.7)',
                                  border: 'none',
                                  color: 'white',
                                  borderRadius: '4px',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '4px'
                                }}
                              >
                                <Download size={12} />
                              </button>
                              <div style={{
                                width: '100%',
                                height: '150px',
                                display: 'none',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: '#f0f0f0',
                                borderRadius: '8px',
                                fontSize: '12px',
                                color: '#999'
                              }}>
                                Image not available
                              </div>
                            </div>
                            <p style={{ marginTop: '4px', fontSize: '11px', color: '#666', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {image.fileName || 'Image'}
                            </p>
                          </div>
                        ))}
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
                              <th>Title</th>
                              <th>Message</th>
                              <th>Date</th>
                              <th>Read</th>
                            </tr>
                          </thead>
                          <tbody>
                            {Object.entries(userData.notifications || {}).slice(0, 100).map(([key, notification]) => (
                              <tr key={key}>
                                <td>{notification.title || notification.Title || '-'}</td>
                                <td style={{ maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                  {notification.message || notification.Message || notification.body || notification.Body || '-'}
                                </td>
                                <td>
                                  {notification.date || notification.Date || notification.timestamp || notification.Timestamp
                                    ? format(new Date(notification.date || notification.Date || notification.timestamp || notification.Timestamp), 'MMM dd, yyyy HH:mm')
                                    : '-'}
                                </td>
                                <td>
                                  <span className={`badge ${notification.read || notification.Read ? 'badge-success' : 'badge-warning'}`}>
                                    {notification.read || notification.Read ? 'Yes' : 'No'}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        {Object.keys(userData.notifications || {}).length === 0 && (
                          <p style={{ padding: '12px', textAlign: 'center', color: '#666', fontSize: '14px' }}>
                            No notifications found
                          </p>
                        )}
                        {Object.keys(userData.notifications || {}).length > 100 && (
                          <p style={{ padding: '12px', textAlign: 'center', color: '#666', fontSize: '12px' }}>
                            Showing 100 of {Object.keys(userData.notifications || {}).length} notifications
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
                  <button onClick={handleExport} className="btn btn-primary">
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

