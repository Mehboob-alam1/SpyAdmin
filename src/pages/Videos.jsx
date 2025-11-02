import { useState, useEffect } from 'react';
import { Upload, Trash2, Video as VideoIcon, X, Loader } from 'lucide-react';
import Layout from '../components/Layout';
import { uploadVideo, getAllVideos, deleteVideo } from '../services/videoService';
import { auth } from '../config/firebase';
import { format } from 'date-fns';

export default function Videos() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    loadVideos();
  }, []);

  const loadVideos = async () => {
    try {
      const videosList = await getAllVideos();
      setVideos(videosList);
    } catch (error) {
      console.error('Error loading videos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.type.startsWith('video/')) {
        setFile(selectedFile);
      } else {
        alert('Please select a video file');
      }
    }
  };

  const handleUpload = async () => {
    if (!file || !title.trim()) {
      alert('Please enter a title and select a file');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      const adminEmail = auth.currentUser?.email || 'unknown';
      await uploadVideo(file, title, adminEmail);
      
      setTitle('');
      setFile(null);
      setShowModal(false);
      await loadVideos();
      alert('Video uploaded successfully!');
    } catch (error) {
      console.error('Upload error:', error);
      alert('Error uploading video');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDelete = async (videoId, videoUrl) => {
    if (!window.confirm('Are you sure you want to delete this video?')) {
      return;
    }

    setDeleting(videoId);
    try {
      await deleteVideo(videoId, videoUrl);
      await loadVideos();
      alert('Video deleted successfully!');
    } catch (error) {
      console.error('Delete error:', error);
      alert('Error deleting video');
    } finally {
      setDeleting(null);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div style={{ textAlign: 'center', padding: '60px' }}>
          <Loader className="spinner" style={{ animation: 'spin 1s linear infinite' }} />
          <p style={{ marginTop: '20px', color: '#666' }}>Loading videos...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div style={{ marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#333' }}>Video Management</h1>
        <button
          onClick={() => setShowModal(true)}
          className="btn btn-primary"
        >
          <Upload size={20} />
          Upload Video
        </button>
      </div>

      {videos.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <VideoIcon size={64} style={{ marginBottom: '16px', opacity: 0.3 }} />
            <p style={{ fontSize: '18px', color: '#999' }}>No videos uploaded</p>
            <p style={{ fontSize: '14px', color: '#bbb', marginTop: '8px' }}>
              Click "Upload Video" to get started
            </p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
          {videos.map((video) => (
            <div key={video.id} className="card">
              <div style={{ marginBottom: '16px' }}>
                <video
                  src={video.url}
                  controls
                  style={{
                    width: '100%',
                    borderRadius: '8px',
                    maxHeight: '200px',
                    objectFit: 'cover'
                  }}
                />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px', color: '#333' }}>
                {video.title}
              </h3>
              <p style={{ fontSize: '12px', color: '#666', marginBottom: '12px' }}>
                Uploaded: {format(new Date(video.uploadedAt), 'MMM dd, yyyy HH:mm')}
              </p>
              <p style={{ fontSize: '12px', color: '#666', marginBottom: '16px' }}>
                By: {video.uploadedBy}
              </p>
              <button
                onClick={() => handleDelete(video.id, video.url)}
                disabled={deleting === video.id}
                className="btn btn-danger"
                style={{ width: '100%' }}
              >
                {deleting === video.id ? (
                  <>
                    <Loader size={16} style={{ animation: 'spin 1s linear infinite' }} />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    Delete
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => !uploading && setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#333' }}>Upload New Video</h2>
              <button
                onClick={() => !uploading && setShowModal(false)}
                disabled={uploading}
                className="modal-close"
              >
                <X size={24} />
              </button>
            </div>

            <div className="input-group">
              <label>Video Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter video title"
                disabled={uploading}
              />
            </div>

            <div className="input-group">
              <label>File Video</label>
              <input
                type="file"
                accept="video/*"
                onChange={handleFileChange}
                disabled={uploading}
                style={{ padding: '8px' }}
              />
              {file && (
                <p style={{ marginTop: '8px', fontSize: '14px', color: '#666' }}>
                  File selezionato: {file.name}
                </p>
              )}
            </div>

            {uploading && (
              <div style={{ marginBottom: '20px' }}>
                <div style={{
                  width: '100%',
                  height: '8px',
                  background: '#e0e0e0',
                  borderRadius: '4px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: `${uploadProgress}%`,
                    height: '100%',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    transition: 'width 0.3s ease'
                  }} />
                </div>
                <p style={{ marginTop: '8px', fontSize: '12px', color: '#666', textAlign: 'center' }}>
                  Uploading: {Math.round(uploadProgress)}%
                </p>
              </div>
            )}

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setShowModal(false)}
                disabled={uploading}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleUpload}
                disabled={uploading || !file || !title.trim()}
                className="btn btn-primary"
              >
                {uploading ? (
                  <>
                    <Loader size={16} style={{ animation: 'spin 1s linear infinite' }} />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload size={16} />
                    Upload
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}

