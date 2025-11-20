import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import JSZip from 'jszip';

// Note: If JSZip import fails, use: import JSZip from 'jszip/dist/jszip.min.js';

// Export SMS to Excel
export const exportSmsToExcel = (smsData, userId) => {
  const smsArray = Object.entries(smsData).map(([key, sms]) => ({
    'Timestamp Key': key,
    'Phone Number': sms.address || '-',
    'Message': sms.body || '-',
    'Date': sms.date ? new Date(sms.date).toLocaleString() : '-',
    'Type': sms.type === 1 ? 'Received' : 'Sent',
    'Uploaded At': sms.uploadedAt ? new Date(sms.uploadedAt).toLocaleString() : '-'
  }));

  const ws = XLSX.utils.json_to_sheet(smsArray);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'SMS');
  
  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  saveAs(blob, `sms_${userId}_${Date.now()}.xlsx`);
};

// Export Call Logs to Excel
export const exportCallsToExcel = (callLogsData, userId) => {
  const callsArray = Object.entries(callLogsData).map(([key, call]) => ({
    'Timestamp Key': key,
    'Phone Number': call.number || '-',
    'Date': call.date ? new Date(call.date).toLocaleString() : '-',
    'Duration (seconds)': call.duration || 0,
    'Duration (formatted)': call.duration ? `${Math.floor(call.duration / 60)}:${String(call.duration % 60).padStart(2, '0')}` : '-',
    'Type': call.type === 1 ? 'Incoming' : call.type === 2 ? 'Outgoing' : 'Missed',
    'Uploaded At': call.uploadedAt ? new Date(call.uploadedAt).toLocaleString() : '-'
  }));

  const ws = XLSX.utils.json_to_sheet(callsArray);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Call Logs');
  
  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  saveAs(blob, `call_logs_${userId}_${Date.now()}.xlsx`);
};

// Export Contacts to Excel
export const exportContactsToExcel = (contactsData, userId) => {
  const contactsArray = Object.entries(contactsData).map(([key, contact]) => ({
    'Number Key': key,
    'Name': contact.name || '-',
    'Phone Number': contact.number || '-',
    'Type': contact.type || '-',
    'Uploaded At': contact.uploadedAt ? new Date(contact.uploadedAt).toLocaleString() : '-'
  }));

  const ws = XLSX.utils.json_to_sheet(contactsArray);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Contacts');
  
  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  saveAs(blob, `contacts_${userId}_${Date.now()}.xlsx`);
};

// Download single image
export const downloadImage = async (imageUrl, fileName) => {
  try {
    const response = await fetch(imageUrl);
    const blob = await response.blob();
    saveAs(blob, fileName || `image_${Date.now()}.jpg`);
  } catch (error) {
    console.error('Error downloading image:', error);
    throw error;
  }
};

// Export Notifications to Excel
export const exportNotificationsToExcel = (notificationsData, userId) => {
  const notificationsArray = Object.entries(notificationsData).map(([key, notification]) => ({
    'Timestamp Key': key,
    'Title': notification.title || notification.Title || '-',
    'Message': notification.message || notification.Message || notification.body || notification.Body || '-',
    'Date': notification.date || notification.Date || notification.timestamp || notification.Timestamp
      ? new Date(notification.date || notification.Date || notification.timestamp || notification.Timestamp).toLocaleString()
      : '-',
    'Read': notification.read || notification.Read ? 'Yes' : 'No',
    'Uploaded At': notification.uploadedAt ? new Date(notification.uploadedAt).toLocaleString() : '-'
  }));

  const ws = XLSX.utils.json_to_sheet(notificationsArray);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Notifications');
  
  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  saveAs(blob, `notifications_${userId}_${Date.now()}.xlsx`);
};

// Download all images as ZIP
export const downloadAllImagesAsZip = async (imagesData, userId) => {
  try {
    const zip = new JSZip();
    const imageFolder = zip.folder('images');
    
    const imageEntries = Object.entries(imagesData);
    
    if (imageEntries.length === 0) {
      alert('No images to download');
      return;
    }

    // Download images in batches to avoid memory issues
    for (let i = 0; i < imageEntries.length; i++) {
      const [key, image] = imageEntries[i];
      try {
        const response = await fetch(image.url);
        const blob = await response.blob();
        const fileName = image.fileName || `image_${key}.jpg`;
        imageFolder.file(fileName, blob);
      } catch (error) {
        console.error(`Error downloading image ${key}:`, error);
      }
      
      // Show progress
      if ((i + 1) % 10 === 0 || i === imageEntries.length - 1) {
        console.log(`Downloaded ${i + 1}/${imageEntries.length} images`);
      }
    }

    // Generate ZIP file
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    saveAs(zipBlob, `whatsapp_images_${userId}_${Date.now()}.zip`);
    alert(`Successfully downloaded ${imageEntries.length} images as ZIP file`);
  } catch (error) {
    console.error('Error creating ZIP file:', error);
    alert('Error downloading images. Please try again.');
  }
};

