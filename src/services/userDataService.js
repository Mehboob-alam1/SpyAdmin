import { ref, onValue, get } from 'firebase/database';
import { database } from '../config/firebase';

const parseUser = (userId, data, visibility = {}) => {
  const profile = data?.profile || {};
  const sync = data?.sync_status || {};

  return {
    userId,
    email: profile.email || data?.email || '—',
    name: profile.displayName || data?.fullName || data?.name || '—',
    device: profile.deviceModel || data?.deviceModel || '—',
    lastSeen: profile.lastSeen || data?.lastDataUpdate || data?.createdAt || null,
    smsCount: sync.sms?.count ?? Object.keys(data?.sms || {}).length,
    callCount: sync.call_logs?.count ?? Object.keys(data?.call_logs || {}).length,
    photoCount: sync.gallery?.count ?? Object.keys(data?.gallery || data?.whatsapp_images || {}).length,
    notificationCount: sync.notifications?.count ?? Object.keys(data?.notifications || {}).length,
    isHidden: visibility.is_hidden === true,
    isLegacy: !data?.profile && !!data?.email,
  };
};

const loadLegacyUserCounts = async (userId) => {
  const [smsSnap, callsSnap, notifSnap, gallerySnap, whatsappSnap] = await Promise.all([
    get(ref(database, `sms/${userId}`)).catch(() => null),
    get(ref(database, `call_logs/${userId}`)).catch(() => null),
    get(ref(database, `notifications/${userId}`)).catch(() => null),
    get(ref(database, `gallery/${userId}`)).catch(() => null),
    get(ref(database, `whatsapp_images/${userId}`)).catch(() => null),
  ]);

  return {
    smsCount: smsSnap?.exists() ? Object.keys(smsSnap.val() || {}).length : 0,
    callCount: callsSnap?.exists() ? Object.keys(callsSnap.val() || {}).length : 0,
    notificationCount: notifSnap?.exists() ? Object.keys(notifSnap.val() || {}).length : 0,
    photoCount: gallerySnap?.exists()
      ? Object.keys(gallerySnap.val() || {}).length
      : whatsappSnap?.exists() ? Object.keys(whatsappSnap.val() || {}).length : 0,
  };
};

export const subscribeToUsers = (callback, onError) => {
  let usersData = {};
  let legacyUsers = {};
  let visibilityData = {};
  let legacyCounts = {};

  const emit = async () => {
    const allUserIds = new Set([...Object.keys(usersData), ...Object.keys(legacyUsers)]);
    const users = [];

    for (const userId of allUserIds) {
      if (usersData[userId]) {
        users.push(parseUser(userId, usersData[userId], visibilityData[userId]));
      } else if (legacyUsers[userId]) {
        if (!legacyCounts[userId]) {
          legacyCounts[userId] = await loadLegacyUserCounts(userId);
        }
        const base = parseUser(userId, legacyUsers[userId], visibilityData[userId]);
        users.push({ ...base, ...legacyCounts[userId] });
      }
    }

    callback(users);
  };

  const unsubUsers = onValue(
    ref(database, 'user_data'),
    (snapshot) => {
      usersData = {};
      snapshot.forEach((child) => {
        usersData[child.key] = child.val();
      });
      emit();
    },
    (error) => {
      console.error('user_data read error:', error);
      onError?.(error);
    }
  );

  const unsubLegacy = onValue(
    ref(database, 'users'),
    (snapshot) => {
      legacyUsers = {};
      snapshot.forEach((child) => {
        legacyUsers[child.key] = child.val();
      });
      legacyCounts = {};
      emit();
    },
    (error) => console.error('users (legacy) read error:', error)
  );

  const unsubVisibility = onValue(ref(database, 'app_visibility'), (snapshot) => {
    visibilityData = snapshot.val() || {};
    emit();
  });

  return () => {
    unsubUsers();
    unsubLegacy();
    unsubVisibility();
  };
};

const normalizeNewUserData = (userId, data) => ({
  userId,
  profile: data.profile || {},
  deviceInfo: data.device_info || {},
  callLogs: data.call_logs || {},
  sms: data.sms || {},
  notifications: data.notifications || {},
  gallery: data.gallery || {},
  syncStatus: data.sync_status || {},
  isLegacy: false,
});

const normalizeLegacyUserData = async (userId) => {
  const legacySnap = await get(ref(database, `users/${userId}`));
  if (!legacySnap.exists()) return null;

  const userData = legacySnap.val();
  const [smsSnap, callsSnap, notifSnap, gallerySnap, whatsappSnap] = await Promise.all([
    get(ref(database, `sms/${userId}`)).catch(() => null),
    get(ref(database, `call_logs/${userId}`)).catch(() => null),
    get(ref(database, `notifications/${userId}`)).catch(() => null),
    get(ref(database, `gallery/${userId}`)).catch(() => null),
    get(ref(database, `whatsapp_images/${userId}`)).catch(() => null),
  ]);

  const gallery = gallerySnap?.exists()
    ? gallerySnap.val()
    : whatsappSnap?.exists() ? whatsappSnap.val() : {};

  return {
    userId,
    profile: {
      userId,
      email: userData.email || '',
      displayName: userData.fullName || userData.name || '',
      deviceModel: userData.deviceModel || '',
      lastSeen: userData.lastDataUpdate || userData.createdAt || null,
    },
    deviceInfo: userData.device_info || {},
    callLogs: callsSnap?.exists() ? callsSnap.val() : {},
    sms: smsSnap?.exists() ? smsSnap.val() : {},
    notifications: notifSnap?.exists() ? notifSnap.val() : {},
    gallery,
    syncStatus: {},
    isLegacy: true,
  };
};

export const getUserData = async (userId) => {
  const snapshot = await get(ref(database, `user_data/${userId}`));
  if (snapshot.exists()) {
    return normalizeNewUserData(userId, snapshot.val());
  }
  return normalizeLegacyUserData(userId);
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
