import React, { useState } from 'react';
import { Navigate, NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import Home from './pages/Home';
import Workout from './pages/Workout';
import './styles/App.css';
import { useAuth } from './provider/AuthProvider';
import Login from './pages/Login';
import Signup from './pages/Signup';
import { getAuthErrorMessage, logoutUser } from './services/AuthService';

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { status } = useAuth();

  // Wait for the refresh-cookie check before deciding where to send the user.
  if (status === 'loading') return <p role="status">Checking your session...</p>;
  if (status === 'unauthenticated') return <Navigate to="/login" replace />;

  return <>{children}</>;
}

function App() {
  const { status, clearSession } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState('');

  const handleLogout = async () => {
    console.log("Logging out...");
    setLogoutError('');
    try {
      await logoutUser();
    } catch (error: unknown) {
      setLogoutError(getAuthErrorMessage(
        error,
        'Could not confirm logout with the server. Your session may return if you reload.'
      ));
    } finally {
      clearSession();
      navigate('/login', { replace: true });
    }
  };

  return (
    <div className="App">
      <header className="app-header">
        <NavLink className="brand" to="/" aria-label="Form home">
          <span className="brand-mark" aria-hidden="true">F</span>
          <span>FORM<span className="brand-period">.</span></span>
        </NavLink>
        {/* If user is not authed - render login/signup options */}
        {status !== 'authenticated' && (
          <nav className="main-nav" aria-label="Main navigation">
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/signup">Sign Up</NavLink>
          </nav>
        )}
        {/* Render below options if user is authed */}
        {status === 'authenticated' && (
          <nav className="main-nav" aria-label="Main navigation">
            <NavLink to="/" end>Dashboard</NavLink>
            <NavLink to="/workout">Workout</NavLink>
          </nav>
        )}
        <span className="header-status"><i /> FITNESS TRACKER</span>
      </header>

      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />

        {/* Authed Routes for User-specific content*/}
        <Route path="/dashboard" element={<RequireAuth><Home /></RequireAuth>} />
        <Route path="/workout" element={<RequireAuth><Workout /></RequireAuth>} />

        {/* Default Route to Login*/}
        <Route path="*" element={<Login />} />
      </Routes>

      <footer className="app-footer">
        <span>FORM<span className="brand-period">.</span></span>
        {logoutError && <span role="alert">{logoutError}</span>}
        {status === 'authenticated' && (
          <p
            className="button button-sm"
            onClick={() => void handleLogout()}
          >
            Logout
          </p>
        )}
      </footer>
    </div>
  );
}

export default App;
