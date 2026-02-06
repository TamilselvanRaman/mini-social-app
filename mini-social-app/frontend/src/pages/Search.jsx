import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import './Search.css';

function Search() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAllUsers();
  }, []);

  const fetchAllUsers = async () => {
    try {
      const response = await api.get('/messages/users/all');
      setAllUsers(response.data);
      setSearchResults(response.data); // Show all users initially
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    
    if (!query.trim()) {
      setSearchResults(allUsers);
      return;
    }

    const filtered = allUsers.filter(u =>
      u.username.toLowerCase().includes(query.toLowerCase()) ||
      u.email.toLowerCase().includes(query.toLowerCase())
    );
    setSearchResults(filtered);
  };

  const handleUserClick = (username) => {
    navigate(`/profile/${username}`);
  };

  return (
    <div className="search-container">
      <div className="search-content">
        <div className="search-header">
          <h2>Search</h2>
        </div>

        <div className="search-input-wrapper">
          <input
            type="text"
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="search-input"
            autoFocus
          />
          {searchQuery && (
            <button
              className="clear-search"
              onClick={() => handleSearch('')}
            >
              ×
            </button>
          )}
        </div>

        <div className="search-results">
          {loading ? (
            <div className="loading-container">
              <div className="spinner"></div>
              <p>Searching...</p>
            </div>
          ) : searchResults.length === 0 ? (
            <div className="no-results">
              <p>No users found</p>
              <span>Try searching for different username</span>
            </div>
          ) : (
            <div className="users-list">
              {searchResults.map((u) => (
                <div
                  key={u.username}
                  className="user-item"
                  onClick={() => handleUserClick(u.username)}
                >
                  <div className="user-avatar">
                    {u.username[0].toUpperCase()}
                  </div>
                  <div className="user-info">
                    <span className="user-name">{u.username}</span>
                    <span className="user-email">{u.email}</span>
                  </div>
                  <svg
                    className="chevron-icon"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="9 18 15 12 9 6"></polyline>
                  </svg>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Search;
