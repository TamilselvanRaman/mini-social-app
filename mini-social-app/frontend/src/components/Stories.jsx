import { useState, useEffect } from 'react';
import api from '../api/axios';
import './Stories.css';

function Stories() {
  const [stories, setStories] = useState([]);

  useEffect(() => {
    // Fetch random users for demo stories
    fetchStories();
  }, []);

  const fetchStories = async () => {
    try {
      // Get some users to show as stories (demo)
      const response = await api.get('/users/search/users?q=');
      // Mock stories - in real app, would have actual story data
      setStories(response.data.slice(0, 10));
    } catch (error) {
      console.error('Error fetching stories:', error);
      // Use mock data if API fails
      setStories([
        { username: 'user1', avatar: '' },
        { username: 'user2', avatar: '' },
        { username: 'user3', avatar: '' },
      ]);
    }
  };

  return (
    <div className="stories-container">
      <div className="stories-scroll">
        {stories.map((user, index) => (
          <div key={index} className="story-item">
            <div className="story-avatar-ring">
              <div className="story-avatar">
                {user.avatar ? (
                  <img src={user.avatar} alt={user.username} />
                ) : (
                  <span>{user.username[0].toUpperCase()}</span>
                )}
              </div>
            </div>
            <span className="story-username">{user.username}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Stories;
