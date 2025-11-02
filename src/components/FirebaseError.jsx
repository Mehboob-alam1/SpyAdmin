import { AlertCircle } from 'lucide-react';

export default function FirebaseError() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '20px'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '16px',
        padding: '40px',
        maxWidth: '600px',
        boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
        textAlign: 'center'
      }}>
        <AlertCircle size={64} style={{ color: '#f5576c', marginBottom: '20px' }} />
        <h1 style={{
          fontSize: '24px',
          fontWeight: 'bold',
          marginBottom: '16px',
          color: '#333'
        }}>
          Firebase Configuration Missing
        </h1>
        <p style={{
          color: '#666',
          marginBottom: '20px',
          lineHeight: '1.6'
        }}>
          Please configure your Firebase credentials in the <code style={{
            background: '#f0f0f0',
            padding: '2px 8px',
            borderRadius: '4px',
            fontFamily: 'monospace',
            fontSize: '14px'
          }}>.env</code> file.
        </p>
        <div style={{
          background: '#f8f9fa',
          padding: '20px',
          borderRadius: '8px',
          textAlign: 'left',
          marginBottom: '20px'
        }}>
          <p style={{ fontSize: '14px', color: '#666', marginBottom: '10px', fontWeight: '600' }}>
            Create a <code>.env</code> file in the root directory with:
          </p>
          <pre style={{
            background: '#fff',
            padding: '12px',
            borderRadius: '4px',
            overflow: 'auto',
            fontSize: '12px',
            color: '#333',
            border: '1px solid #e0e0e0'
          }}>
{`VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain_here
VITE_FIREBASE_PROJECT_ID=your_project_id_here
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket_here
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id_here
VITE_FIREBASE_APP_ID=your_app_id_here`}
          </pre>
        </div>
        <p style={{
          fontSize: '14px',
          color: '#999',
          fontStyle: 'italic'
        }}>
          After updating the .env file, restart the development server.
        </p>
      </div>
    </div>
  );
}

