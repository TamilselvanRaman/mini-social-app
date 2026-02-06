import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import './Suggestions.css';

function Suggestions() {
  const [suggestions, setSuggestions] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchSuggestions();
  }, []);

  const fetchSuggestions = async () => {
    try {
      const response = await api.get('/messages/users/all');
      // Limit to 5 suggestions
      setSuggestions(response.data.slice(0, 5));
    } catch (error) {
      console.error('Error fetching suggestions:', error);
    }
  };

  const handleViewProfile = (username) => {
    navigate(`/profile/${username}`);
  };

  return (
    <div className="suggestions-sidebar">
      <div className="suggestions-header">
        <span className="suggestions-title">Suggestions For You</span>
        <button className="see-all-btn">See All</button>
      </div>

      <div className="suggestions-list">
        {suggestions.map((user) => (
          <div 
            key={user.username} 
            className="suggestion-item"
            onClick={() => handleViewProfile(user.username)}
          >
            <div className="suggestion-avatar">
              {user.avatar ? (
                <img src={user.avatar} alt={user.username} />
              ) : (
                <span>{user.username[0].toUpperCase()}</span>
              )}
            </div>
            <div className="suggestion-info">
              <div className="suggestion-username">
                {user.username}
              </div>
              <div className="suggestion-meta">
                Suggested for you
              </div>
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
    </div>
  );
}

export default Suggestions;
