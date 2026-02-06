import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import PostCard from '../components/PostCard';
import './Profile.css';

function Profile() {
  const { username } = useParams();
  const { user: currentUser, setUser } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editUsername, setEditUsername] = useState('');
  const [editBio, setEditBio] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const isOwnProfile = currentUser && currentUser.username === username;

  useEffect(() => {
    fetchProfile();
  }, [username]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await api.get(`/users/${username}`);
      setProfile(response.data.user);
      setPosts(response.data.posts);
      
      if (currentUser) {
        setIsFollowing(response.data.user.followers.includes(currentUser.username));
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      setError('User not found');
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    if (!currentUser) {
      navigate('/login');
      return;
    }

    try {
      const response = await api.post(`/users/${username}/follow`);
      setIsFollowing(response.data.isFollowing);
      
      // Update follower count
      setProfile(prev => ({
        ...prev,
        followersCount: response.data.isFollowing ? prev.followersCount + 1 : prev.followersCount - 1
      }));
    } catch (error) {
      console.error('Error following/unfollowing user:', error);
    }
  };

  const handleLike = async (postId) => {
    try {
      await api.post(`/posts/${postId}/like`);
      setPosts(posts.map(post => {
        if (post._id === postId) {
          const isLiked = post.likes.includes(currentUser?.username);
          return {
            ...post,
            likes: isLiked
              ? post.likes.filter(u => u !== currentUser.username)
              : [...post.likes, currentUser.username]
          };
        }
        return post;
      }));
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const handleComment = async (postId, text) => {
    try {
      const response = await api.post(`/posts/${postId}/comment`, { text });
      setPosts(posts.map(post =>
        post._id === postId
          ? { ...post, comments: [...post.comments, response.data.comment] }
          : post
      ));
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const handleDeletePost = (postId) => {
    setPosts(posts.filter(post => post._id !== postId));
    setProfile(prev => ({ ...prev, postsCount: prev.postsCount - 1 }));
  };

  const handleEditPost = (postId, newText) => {
    setPosts(posts.map(post =>
      post._id === postId ? { ...post, text: newText } : post
    ));
  };

  const openEditModal = () => {
    setEditUsername(profile.username);
    setEditBio(profile.bio || '');
    setShowEditModal(true);
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    setError('');

    try {
      const response = await api.put('/users/profile/update', {
        username: editUsername,
        bio: editBio
      });

      // Update profile
      setProfile({ ...profile, username: editUsername, bio: editBio });
      
      // Update current user context
      if (setUser) {
        setUser(response.data.user);
      }

      setShowEditModal(false);

      // If username changed, navigate to new profile URL
      if (editUsername !== username) {
        navigate(`/profile/${editUsername}`);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      setError(error.response?.data?.error || 'Failed to update profile');
    } finally {
      setIsUpdating(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size should be less than 5MB');
      return;
    }

    try {
      setUploadingPhoto(true);
      setError('');

      const formData = new FormData();
      formData.append('avatar', file);

      const response = await api.put('/users/profile/avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      // Update profile with new avatar
      setProfile({ ...profile, avatar: response.data.avatar });
      
      // Update current user context
      if (setUser) {
        setUser({ ...currentUser, avatar: response.data.avatar });
      }
    } catch (error) {
      console.error('Error uploading photo:', error);
      setError('Failed to upload photo');
    } finally {
      setUploadingPhoto(false);
    }
  };

  if (loading) {
    return <div className="profile-container">Loading...</div>;
  }

  if (error && !profile) {
    return (
      <div className="profile-container">
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--ig-text-primary)' }}>
          <h2>User Not Found</h2>
          <p>The user you're looking for doesn't exist.</p>
          <button className="btn btn-primary" onClick={() => navigate('/')}>
            Go to Feed
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="profile-container">
        <div className="profile-header">
          <div 
            className={`profile-avatar-large ${isOwnProfile ? 'clickable' : ''}`}
            onClick={isOwnProfile ? () => document.getElementById('avatar-upload').click() : null}
          >
            {uploadingPhoto && (
              <div className="upload-overlay">
                <div className="spinner"></div>
              </div>
            )}
            {profile.avatar ? (
              <img src={`http://localhost:5000/${profile.avatar}`} alt={profile.username} />
            ) : (
              <span>{profile.username[0].toUpperCase()}</span>
            )}
            {isOwnProfile && !uploadingPhoto && (
              <div className="camera-overlay">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
                  <circle cx="12" cy="13" r="4"></circle>
                </svg>
              </div>
            )}
          </div>
          <input
            id="avatar-upload"
            type="file"
            accept="image/*"
            onChange={handlePhotoUpload}
            style={{ display: 'none' }}
          />
          <div className="profile-info">
            <div className="profile-top">
              <h1 className="profile-username">{profile.username}</h1>
              {isOwnProfile ? (
                <button className="edit-profile-btn" onClick={openEditModal}>
                  Edit Profile
                </button>
              ) : (
                <button
                  className={isFollowing ? 'edit-profile-btn' : 'follow-btn'}
                  onClick={handleFollow}
                >
                  {isFollowing ? 'Following' : 'Follow'}
                </button>
              )}
              <button className="profile-menu-btn">⚙</button>
            </div>

            <div className="profile-stats">
              <div className="stat">
                <span className="stat-number">{profile.postsCount}</span>
                <span className="stat-label">posts</span>
              </div>
              <div className="stat">
                <span className="stat-number">{profile.followersCount}</span>
                <span className="stat-label">followers</span>
              </div>
              <div className="stat">
                <span className="stat-number">{profile.followingCount}</span>
                <span className="stat-label">following</span>
              </div>
            </div>

            {profile.bio && <div className="profile-bio">{profile.bio}</div>}
          </div>
        </div>

        <div className="profile-tabs">
          <div className="tab active">
            <svg aria-label="Posts" fill="currentColor" height="12" viewBox="0 0 24 24" width="12">
              <rect fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" width="18" x="3" y="3"></rect>
              <line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="9.015" x2="9.015" y1="3" y2="21"></line>
              <line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="14.985" x2="14.985" y1="3" y2="21"></line>
              <line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="21" x2="3" y1="9.015" y2="9.015"></line>
              <line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="21" x2="3" y1="14.985" y2="14.985"></line>
            </svg>
            <span>POSTS</span>
          </div>
        </div>

        <div className="profile-posts">
          {posts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--ig-text-secondary)' }}>
              <p>No posts yet</p>
            </div>
          ) : (
            <div className="posts-grid">
              {posts.map(post => (
                <PostCard
                  key={post._id}
                  post={post}
                  currentUser={currentUser}
                  onLike={handleLike}
                  onComment={handleComment}
                  onDelete={handleDeletePost}
                  onEdit={handleEditPost}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {showEditModal && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-content edit-profile-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Edit Profile</h3>
              <button className="modal-close" onClick={() => setShowEditModal(false)}>×</button>
            </div>
            
            {error && <div className="error-message">{error}</div>}
            
            <form onSubmit={handleUpdateProfile}>
              <div className="edit-profile-body">
                {/* Profile Photo Section */}
                <div className="edit-avatar-section">
                  <div className="edit-avatar-preview">
                    {uploadingPhoto ? (
                      <div className="upload-overlay">
                        <div className="spinner"></div>
                      </div>
                    ) : profile.avatar ? (
                      <img src={`http://localhost:5000/${profile.avatar}`} alt={profile.username} />
                    ) : (
                      <span>{profile.username[0].toUpperCase()}</span>
                    )}
                  </div>
                  <div className="edit-avatar-info">
                    <h4>{profile.username}</h4>
                    <label className="change-photo-btn">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        style={{ display: 'none' }}
                      />
                      Change profile photo
                    </label>
                  </div>
                </div>

                {/* Form Fields */}
                <div className="edit-form-fields">
                  <div className="form-group">
                    <label>Username</label>
                    <input
                      type="text"
                      value={editUsername}
                      onChange={(e) => setEditUsername(e.target.value)}
                      placeholder="Username"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Bio</label>
                    <textarea
                      value={editBio}
                      onChange={(e) => setEditBio(e.target.value)}
                      placeholder="Tell us about yourself..."
                      rows="4"
                    />
                  </div>
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowEditModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isUpdating || uploadingPhoto}>
                  {isUpdating ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default Profile;
