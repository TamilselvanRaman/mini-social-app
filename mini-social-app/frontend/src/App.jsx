import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Sidebar from './components/Sidebar';
import Signup from './pages/Signup';
import Login from './pages/Login';
import Feed from './pages/Feed';
import Profile from './pages/Profile';
import Messages from './pages/Messages';
import Search from './pages/Search';
import CreatePost from './components/CreatePost';

function AppContent() {
  const location = useLocation();
  const isAuthPage = location.pathname === '/login' || location.pathname === '/signup';
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Close Create Post modal when navigating to different pages
  useEffect(() => {
    setShowCreateModal(false);
  }, [location.pathname]);

  const handleCreateClick = () => {
    setShowCreateModal(true);
  };

  const handleCloseModal = () => {
    setShowCreateModal(false);
  };

  return (
    <div className="app-layout">
      {!isAuthPage && <Sidebar onCreateClick={handleCreateClick} />}
      <div className="main-content" style={isAuthPage ? { marginLeft: 0 } : {}}>
        <Routes>
          <Route path="/" element={<Feed />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Login />} />
          <Route path="/profile/:username" element={<Profile />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/search" element={<Search />} />
        </Routes>
      </div>
      
      {showCreateModal && (
        <CreatePost 
          onClose={handleCloseModal}
          onPostCreated={() => {
            setShowCreateModal(false);
            // Refresh is handled by Feed component
          }}
        />
      )}
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
