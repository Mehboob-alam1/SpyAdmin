import { ref, uploadBytesResumable, getDownloadURL, deleteObject, listAll } from 'firebase/storage';
import { ref as dbRef, push, set, onValue, remove } from 'firebase/database';
import { storage, database } from '../config/firebase';

export const uploadVideo = async (file, title, adminEmail) => {
  try {
    const timestamp = Date.now();
    const fileName = `${timestamp}_${file.name}`;
    const storageRef = ref(storage, `videos/${fileName}`);
    
    const uploadTask = uploadBytesResumable(storageRef, file);
    
    return new Promise((resolve, reject) => {
      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          console.log('Upload progress:', progress);
        },
        (error) => {
          reject(error);
        },
        async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          
          const videoData = {
            title,
            url: downloadURL,
            timestamp: Date.now(),
            uploadedBy: adminEmail,
            uploadedAt: new Date().toISOString()
          };
          
          const videosRef = dbRef(database, 'videos');
          const newVideoRef = push(videosRef);
          await set(newVideoRef, videoData);
          
          resolve({ success: true, id: newVideoRef.key, ...videoData });
        }
      );
    });
  } catch (error) {
    throw error;
  }
};

export const getAllVideos = () => {
  return new Promise((resolve) => {
    const videosRef = dbRef(database, 'videos');
    onValue(videosRef, (snapshot) => {
      const videos = [];
      snapshot.forEach((child) => {
        videos.push({
          id: child.key,
          ...child.val()
        });
      });
      resolve(videos.reverse());
    });
  });
};

export const deleteVideo = async (videoId, videoUrl) => {
  try {
    // Delete from database
    const videoRef = dbRef(database, `videos/${videoId}`);
    await remove(videoRef);
    
    // Delete from storage
    if (videoUrl) {
      const storageRef = ref(storage, videoUrl);
      await deleteObject(storageRef);
    }
    
    return { success: true };
  } catch (error) {
    throw error;
  }
};

