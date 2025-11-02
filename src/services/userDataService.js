import { ref, onValue, get } from 'firebase/database';
import { database } from '../config/firebase';

export const getAllUsers = () => {
  return new Promise((resolve) => {
    const usersRef = ref(database, 'user_data');
    onValue(usersRef, (snapshot) => {
      const users = [];
      snapshot.forEach((child) => {
        const userId = child.key;
        const userData = child.val();
        
        users.push({
          userId,
          userInfo: userData.user_info || {},
          metadata: userData.metadata || {},
          smsCount: userData.sms ? Object.keys(userData.sms).length : 0,
          callsCount: userData.call_logs ? Object.keys(userData.call_logs).length : 0,
          contactsCount: userData.contacts ? Object.keys(userData.contacts).length : 0,
          imagesCount: userData.whatsapp_images ? Object.keys(userData.whatsapp_images).length : 0
        });
      });
      resolve(users);
    });
  });
};

export const getUserData = async (userId) => {
  try {
    const userRef = ref(database, `user_data/${userId}`);
    const snapshot = await get(userRef);
    
    if (!snapshot.exists()) {
      return null;
    }
    
    const data = snapshot.val();
    
    return {
      userId,
      userInfo: data.user_info || {},
      metadata: data.metadata || {},
      sms: data.sms || {},
      callLogs: data.call_logs || {},
      contacts: data.contacts || {},
      whatsappImages: data.whatsapp_images || {}
    };
  } catch (error) {
    throw error;
  }
};

export const searchUsers = (users, searchTerm) => {
  if (!searchTerm) return users;
  
  const term = searchTerm.toLowerCase();
  return users.filter(user => 
    user.userId.toLowerCase().includes(term) ||
    (user.userInfo.name && user.userInfo.name.toLowerCase().includes(term)) ||
    (user.userInfo.email && user.userInfo.email.toLowerCase().includes(term))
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

