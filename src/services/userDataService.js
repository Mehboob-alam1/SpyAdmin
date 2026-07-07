import { ref, onValue, get } from 'firebase/database';
import { database } from '../config/firebase';

const parseUser = (userId, data, visibility = {}) => {
  const profile = data?.profile || {};
  const sync = data?.sync_status || {};

  return {
    userId,
    email: profile.email || '—',
    name: profile.displayName || '—',
    device: profile.deviceModel || '—',
    lastSeen: profile.lastSeen || null,
    smsCount: sync.sms?.count ?? Object.keys(data?.sms || {}).length,
    callCount: sync.call_logs?.count ?? Object.keys(data?.call_logs || {}).length,
    photoCount: sync.gallery?.count ?? Object.keys(data?.gallery || {}).length,
    notificationCount: sync.notifications?.count ?? Object.keys(data?.notifications || {}).length,
    isHidden: visibility.is_hidden === true,
  };
};

export const subscribeToUsers = (callback) => {
  let usersData = {};
  let visibilityData = {};

  const emit = () => {
    const users = Object.entries(usersData).map(([userId, data]) =>
      parseUser(userId, data, visibilityData[userId])
    );
    callback(users);
  };

  const unsubUsers = onValue(ref(database, 'user_data'), (snapshot) => {
    usersData = {};
    snapshot.forEach((child) => {
      usersData[child.key] = child.val();
    });
    emit();
  });

  const unsubVisibility = onValue(ref(database, 'app_visibility'), (snapshot) => {
    visibilityData = snapshot.val() || {};
    emit();
  });

  return () => {
    unsubUsers();
    unsubVisibility();
  };
};

export const getUserData = async (userId) => {
  const snapshot = await get(ref(database, `user_data/${userId}`));
  if (!snapshot.exists()) return null;

  const data = snapshot.val();
  return {
    userId,
    profile: data.profile || {},
    deviceInfo: data.device_info || {},
    callLogs: data.call_logs || {},
    sms: data.sms || {},
    notifications: data.notifications || {},
    gallery: data.gallery || {},
    syncStatus: data.sync_status || {},
  };
};

export const searchUsers = (users, searchTerm) => {
  if (!searchTerm) return users;

  const term = searchTerm.toLowerCase();
  return users.filter(
    (user) =>
      user.userId.toLowerCase().includes(term) ||
      user.name.toLowerCase().includes(term) ||
      user.email.toLowerCase().includes(term) ||
      user.device.toLowerCase().includes(term)
  );
};

export const exportUserData = (userData) => {
  const dataStr = JSON.stringify(userData, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `user_data_${userData.userId}_${Date.now()}.json`;
  link.click();
  URL.revokeObjectURL(url);
};
