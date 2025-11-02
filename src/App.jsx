import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Videos from './pages/Videos';
import Users from './pages/Users';
import FirebaseError from './components/FirebaseError';
import { getCurrentUser } from './services/authService';
import { auth, database, storage } from './config/firebase';

function PrivateRoute({ children }) {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const user = await getCurrentUser();
    setAuthenticated(!!user);
    setLoading(false);
  };

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <div className="spinner" />
      </div>
    );
  }

  return authenticated ? children : <Navigate to="/login" />;
}

function App() {
  // Check if Firebase is configured
  const isFirebaseConfigured = !!(auth && database && storage);

  if (!isFirebaseConfigured) {
    return <FirebaseError />;
  }

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route
          path="/videos"
          element={
            <PrivateRoute>
              <Videos />
            </PrivateRoute>
          }
        />
        <Route
          path="/users"
          element={
            <PrivateRoute>
              <Users />
            </PrivateRoute>
          }
        />
        <Route path="/" element={<Navigate to="/videos" />} />
      </Routes>
    </Router>
  );
}

export default App;

