import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import JSZip from 'jszip';

const formatSmsType = (type) => {
  if (type === 'inbox' || type === 1) return 'Inbox';
  if (type === 'sent' || type === 2) return 'Sent';
  if (type === 'incoming') return 'Incoming (live)';
  return type || '-';
};

const formatCallType = (type) => {
  if (typeof type === 'string') return type;
  if (type === 1) return 'Incoming';
  if (type === 2) return 'Outgoing';
  if (type === 3) return 'Missed';
  return '-';
};

export const exportSmsToExcel = (smsData, userId) => {
  const smsArray = Object.entries(smsData).map(([key, sms]) => ({
    'ID': key,
    'Phone Number': sms.address || '-',
    'Message': sms.body || '-',
    'Date': sms.date ? new Date(sms.date).toLocaleString() : '-',
    'Type': formatSmsType(sms.type),
    'Uploaded At': sms.uploadedAt ? new Date(sms.uploadedAt).toLocaleString() : '-',
  }));

  const ws = XLSX.utils.json_to_sheet(smsArray);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'SMS');

  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  saveAs(blob, `sms_${userId}_${Date.now()}.xlsx`);
};

export const exportCallsToExcel = (callLogsData, userId) => {
  const callsArray = Object.entries(callLogsData).map(([key, call]) => ({
    'ID': key,
    'Phone Number': call.number || '-',
    'Date': call.date ? new Date(call.date).toLocaleString() : '-',
    'Duration (seconds)': call.duration || 0,
    'Duration (formatted)': call.duration ? `${Math.floor(call.duration / 60)}:${String(call.duration % 60).padStart(2, '0')}` : '-',
    'Type': formatCallType(call.type),
    'Uploaded At': call.uploadedAt ? new Date(call.uploadedAt).toLocaleString() : '-',
  }));

  const ws = XLSX.utils.json_to_sheet(callsArray);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Call Logs');

  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  saveAs(blob, `call_logs_${userId}_${Date.now()}.xlsx`);
};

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

export const exportNotificationsToExcel = (notificationsData, userId) => {
  const notificationsArray = Object.entries(notificationsData).map(([key, notification]) => ({
    'ID': key,
    'App': notification.packageName || '-',
    'Title': notification.title || '-',
    'Text': notification.text || notification.message || '-',
    'Date': notification.timestamp
      ? new Date(notification.timestamp).toLocaleString()
      : '-',
    'Uploaded At': notification.uploadedAt ? new Date(notification.uploadedAt).toLocaleString() : '-',
  }));

  const ws = XLSX.utils.json_to_sheet(notificationsArray);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Notifications');

  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  saveAs(blob, `notifications_${userId}_${Date.now()}.xlsx`);
};

export const downloadAllImagesAsZip = async (imagesData, userId) => {
  try {
    const zip = new JSZip();
    const imageFolder = zip.folder('gallery');

    const imageEntries = Object.entries(imagesData);

    if (imageEntries.length === 0) {
      alert('No images to download');
      return;
    }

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
    }

    const zipBlob = await zip.generateAsync({ type: 'blob' });
    saveAs(zipBlob, `gallery_${userId}_${Date.now()}.zip`);
    alert(`Successfully downloaded ${imageEntries.length} images as ZIP file`);
  } catch (error) {
    console.error('Error creating ZIP file:', error);
    alert('Error downloading images. Please try again.');
  }
};
