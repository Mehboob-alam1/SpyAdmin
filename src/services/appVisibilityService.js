import { ref, get, update, onValue, serverTimestamp } from 'firebase/database';
import { database } from '../config/firebase';

const parseVisibilityData = (data) => ({
  is_hidden: data?.is_hidden === true,
  hidden_at: data?.hidden_at || null,
  shown_at: data?.shown_at || null,
});

export const getAppVisibility = async (userId) => {
  const snapshot = await get(ref(database, `app_visibility/${userId}`));
  return parseVisibilityData(snapshot.val());
};

export const hideApp = async (userId) => {
  await update(ref(database, `app_visibility/${userId}`), {
    is_hidden: true,
    hidden_at: serverTimestamp(),
  });
};

export const showApp = async (userId) => {
  await update(ref(database, `app_visibility/${userId}`), {
    is_hidden: false,
    shown_at: serverTimestamp(),
  });
};

export const subscribeToAppVisibility = (userId, callback) => {
  const visibilityRef = ref(database, `app_visibility/${userId}`);
  return onValue(visibilityRef, (snapshot) => {
    callback(parseVisibilityData(snapshot.val()));
  });
};
