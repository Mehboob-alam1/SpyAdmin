import { useState, useEffect } from 'react';
import { Eye, EyeOff, Loader } from 'lucide-react';
import { format } from 'date-fns';
import { hideApp, showApp, subscribeToAppVisibility } from '../services/appVisibilityService';

export default function AppVisibilityControl({ userId }) {
  const [visibility, setVisibility] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!userId) return;

    setLoading(true);
    const unsubscribe = subscribeToAppVisibility(userId, (data) => {
      setVisibility(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userId]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleHide = async () => {
    setActionLoading('hide');
    try {
      await hideApp(userId);
      setToast({ type: 'success', message: 'App hide command sent' });
    } catch (error) {
      console.error('Error hiding app:', error);
      setToast({ type: 'error', message: error.message || 'Failed to hide app' });
    } finally {
      setActionLoading(null);
    }
  };

  const handleShow = async () => {
    setActionLoading('show');
    try {
      await showApp(userId);
      setToast({ type: 'success', message: 'App show command sent' });
    } catch (error) {
      console.error('Error showing app:', error);
      setToast({ type: 'error', message: error.message || 'Failed to show app' });
    } finally {
      setActionLoading(null);
    }
  };

  const isHidden = visibility?.is_hidden === true;
  const lastChanged = isHidden ? visibility?.hidden_at : visibility?.shown_at;
  const lastChangedLabel = isHidden ? 'Last hidden' : 'Last shown';

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '16px 0', color: '#666' }}>
        <Loader size={16} className="spinner" style={{ animation: 'spin 1s linear infinite' }} />
        Loading app visibility...
      </div>
    );
  }

  return (
    <div style={{ marginTop: '24px' }}>
      {toast && (
        <div
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            padding: '12px 20px',
            borderRadius: '8px',
            background: toast.type === 'success' ? '#28a745' : '#dc3545',
            color: 'white',
            fontSize: '14px',
            fontWeight: '500',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            zIndex: 10000,
          }}
        >
          {toast.message}
        </div>
      )}

      <h3 style={{ marginBottom: '16px', fontSize: '18px', fontWeight: '600' }}>App Visibility</h3>

      <div
        style={{
          padding: '20px',
          background: '#f8f9fa',
          borderRadius: '12px',
          border: '1px solid #e9ecef',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
          <strong>Status:</strong>
          <span className={`badge ${isHidden ? 'badge-danger' : 'badge-success'}`}>
            {isHidden ? 'Hidden' : 'Visible'}
          </span>
        </div>

        <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
          <button
            onClick={handleHide}
            disabled={isHidden || actionLoading}
            className="btn btn-danger"
            style={{ padding: '8px 16px', fontSize: '14px' }}
          >
            {actionLoading === 'hide' ? (
              <Loader size={16} className="spinner" style={{ animation: 'spin 1s linear infinite' }} />
            ) : (
              <EyeOff size={16} />
            )}
            Hide App
          </button>
          <button
            onClick={handleShow}
            disabled={!isHidden || actionLoading}
            className="btn btn-primary"
            style={{ padding: '8px 16px', fontSize: '14px' }}
          >
            {actionLoading === 'show' ? (
              <Loader size={16} className="spinner" style={{ animation: 'spin 1s linear infinite' }} />
            ) : (
              <Eye size={16} />
            )}
            Show App
          </button>
        </div>

        {lastChanged && (
          <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>
            {lastChangedLabel}: {format(new Date(lastChanged), 'MMM dd, yyyy h:mm a')}
          </p>
        )}
      </div>
    </div>
  );
}
