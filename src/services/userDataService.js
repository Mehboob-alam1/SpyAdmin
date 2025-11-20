import { ref, onValue, get } from 'firebase/database';
import { database } from '../config/firebase';

export const getAllUsers = () => {
  return new Promise((resolve) => {
    const usersRef = ref(database, 'users');
    onValue(usersRef, async (snapshot) => {
      const users = [];
      const promises = [];
      
      snapshot.forEach((child) => {
        const userId = child.key;
        const userData = child.val();
        
        // Crea una promise per ogni utente per caricare i conteggi dai nodi separati
        const userPromise = (async () => {
          const actualUserId = userData.userId || userId;
          
          // Carica i conteggi dai nodi separati
          const [smsSnapshot, callsSnapshot, contactsSnapshot, imagesSnapshot, whatsappImagesSnapshot, notificationsSnapshot] = await Promise.all([
            get(ref(database, `sms/${actualUserId}`)).catch(() => ({ exists: () => false })),
            get(ref(database, `call_logs/${actualUserId}`)).catch(() => ({ exists: () => false })),
            get(ref(database, `contacts/${actualUserId}`)).catch(() => ({ exists: () => false })),
            get(ref(database, `images/${actualUserId}`)).catch(() => ({ exists: () => false })),
            get(ref(database, `whatsapp_images/${actualUserId}`)).catch(() => ({ exists: () => false })),
            get(ref(database, `notifications/${actualUserId}`)).catch(() => ({ exists: () => false }))
          ]);
          
          return {
            userId: actualUserId,
            userInfo: {
              userId: actualUserId,
              fullName: userData.fullName || '',
              email: userData.email || '',
              address: userData.address || '',
              whatsappNumber: userData.whatsappNumber || '',
              loginType: userData.loginType || '',
              emailVerified: userData.emailVerified || false,
              createdAt: userData.createdAt || null,
              password: userData.password || ''
            },
            metadata: userData.metadata || {},
            // Conta dai nodi separati o dal nodo users
            smsCount: smsSnapshot.exists() ? Object.keys(smsSnapshot.val() || {}).length : 
                     (userData.sms ? Object.keys(userData.sms).length : 0),
            callsCount: callsSnapshot.exists() ? Object.keys(callsSnapshot.val() || {}).length : 
                       (userData.call_logs ? Object.keys(userData.call_logs).length : 0),
            contactsCount: contactsSnapshot.exists() ? Object.keys(contactsSnapshot.val() || {}).length : 
                          (userData.contacts ? Object.keys(userData.contacts).length : 0),
            imagesCount: imagesSnapshot.exists() ? Object.keys(imagesSnapshot.val() || {}).length : 
                        (whatsappImagesSnapshot.exists() ? Object.keys(whatsappImagesSnapshot.val() || {}).length : 
                        (userData.whatsapp_images ? Object.keys(userData.whatsapp_images).length : 0)),
            notificationsCount: notificationsSnapshot.exists() ? Object.keys(notificationsSnapshot.val() || {}).length : 
                                (userData.notifications ? Object.keys(userData.notifications).length : 0)
          };
        })();
        
        promises.push(userPromise);
      });
      
      // Attendi che tutti i dati vengano caricati
      const usersData = await Promise.all(promises);
      resolve(usersData);
    });
  });
};

export const getUserData = async (userId) => {
  try {
    // Carica i dati dal nodo users
    const userRef = ref(database, `users/${userId}`);
    const snapshot = await get(userRef);
    
    let userInfo = {};
    let metadata = {};
    
    if (snapshot.exists()) {
      const data = snapshot.val();
      userInfo = {
        userId: data.userId || userId,
        fullName: data.fullName || '',
        email: data.email || '',
        address: data.address || '',
        whatsappNumber: data.whatsappNumber || '',
        loginType: data.loginType || '',
        emailVerified: data.emailVerified || false,
        createdAt: data.createdAt || null,
        password: data.password || ''
      };
      metadata = data.metadata || {};
    } else {
      // Fallback alla vecchia struttura per compatibilità
      const oldUserRef = ref(database, `user_data/${userId}`);
      const oldSnapshot = await get(oldUserRef);
      
      if (!oldSnapshot.exists()) {
        return null;
      }
      
      const data = oldSnapshot.val();
      userInfo = data.user_info || {};
      metadata = data.metadata || {};
    }
    
    // Carica i dati dai nodi separati: sms, contacts, call_logs, images, whatsapp_images, notifications
    const [smsSnapshot, callsSnapshot, contactsSnapshot, imagesSnapshot, whatsappImagesSnapshot, notificationsSnapshot] = await Promise.all([
      get(ref(database, `sms/${userId}`)).catch(() => ({ exists: () => false })),
      get(ref(database, `call_logs/${userId}`)).catch(() => ({ exists: () => false })),
      get(ref(database, `contacts/${userId}`)).catch(() => ({ exists: () => false })),
      get(ref(database, `images/${userId}`)).catch(() => ({ exists: () => false })),
      get(ref(database, `whatsapp_images/${userId}`)).catch(() => ({ exists: () => false })),
      get(ref(database, `notifications/${userId}`)).catch(() => ({ exists: () => false }))
    ]);
    
    // Se non trovati nei nodi separati, prova a cercare nel nodo users o user_data
    let sms = {};
    let callLogs = {};
    let contacts = {};
    let whatsappImages = {};
    let notifications = {};
    
    if (smsSnapshot.exists()) {
      sms = smsSnapshot.val() || {};
    } else if (snapshot.exists() && snapshot.val().sms) {
      sms = snapshot.val().sms;
    } else {
      // Prova user_data
      const oldUserRef = ref(database, `user_data/${userId}`);
      const oldSnapshot = await get(oldUserRef);
      if (oldSnapshot.exists() && oldSnapshot.val().sms) {
        sms = oldSnapshot.val().sms;
      }
    }
    
    if (callsSnapshot.exists()) {
      callLogs = callsSnapshot.val() || {};
    } else if (snapshot.exists() && snapshot.val().call_logs) {
      callLogs = snapshot.val().call_logs;
    } else {
      // Prova user_data
      const oldUserRef = ref(database, `user_data/${userId}`);
      const oldSnapshot = await get(oldUserRef);
      if (oldSnapshot.exists() && oldSnapshot.val().call_logs) {
        callLogs = oldSnapshot.val().call_logs;
      }
    }
    
    if (contactsSnapshot.exists()) {
      contacts = contactsSnapshot.val() || {};
    } else if (snapshot.exists() && snapshot.val().contacts) {
      contacts = snapshot.val().contacts;
    } else {
      // Prova user_data
      const oldUserRef = ref(database, `user_data/${userId}`);
      const oldSnapshot = await get(oldUserRef);
      if (oldSnapshot.exists() && oldSnapshot.val().contacts) {
        contacts = oldSnapshot.val().contacts;
      }
    }
    
    if (imagesSnapshot.exists()) {
      whatsappImages = imagesSnapshot.val() || {};
    } else if (whatsappImagesSnapshot.exists()) {
      whatsappImages = whatsappImagesSnapshot.val() || {};
    } else if (snapshot.exists() && snapshot.val().whatsapp_images) {
      whatsappImages = snapshot.val().whatsapp_images;
    } else {
      // Prova user_data
      const oldUserRef = ref(database, `user_data/${userId}`);
      const oldSnapshot = await get(oldUserRef);
      if (oldSnapshot.exists() && oldSnapshot.val().whatsapp_images) {
        whatsappImages = oldSnapshot.val().whatsapp_images;
      }
    }
    
    if (notificationsSnapshot.exists()) {
      notifications = notificationsSnapshot.val() || {};
    } else if (snapshot.exists() && snapshot.val().notifications) {
      notifications = snapshot.val().notifications;
    } else {
      // Prova user_data
      const oldUserRef = ref(database, `user_data/${userId}`);
      const oldSnapshot = await get(oldUserRef);
      if (oldSnapshot.exists() && oldSnapshot.val().notifications) {
        notifications = oldSnapshot.val().notifications;
      }
    }
    
    return {
      userId: userInfo.userId || userId,
      userInfo,
      metadata,
      sms,
      callLogs,
      contacts,
      whatsappImages,
      notifications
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
    (user.userInfo.fullName && user.userInfo.fullName.toLowerCase().includes(term)) ||
    (user.userInfo.name && user.userInfo.name.toLowerCase().includes(term)) ||
    (user.userInfo.email && user.userInfo.email.toLowerCase().includes(term)) ||
    (user.userInfo.whatsappNumber && user.userInfo.whatsappNumber.toLowerCase().includes(term))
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

