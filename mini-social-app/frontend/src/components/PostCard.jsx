import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import './PostCard.css';

function PostCard({ post, currentUser, onLike, onComment, onDelete, onEdit }) {
  const navigate = useNavigate();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [isLiked, setIsLiked] = useState(post.likes.includes(currentUser?.username));
  const [showMenu, setShowMenu] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editText, setEditText] = useState(post.text);
  const [isEditing, setIsEditing] = useState(false);
  const [shareMessage, setShareMessage] = useState('');

  const handleShare = async () => {
    const postUrl = `${window.location.origin}/post/${post._id}`;
    
    try {
      if (navigator.share) {
        // Use native share API if available
        await navigator.share({
          title: `${post.author}'s post`,
          text: post.text || 'Check out this post!',
          url: postUrl,
        });
      } else {
        // Fallback: Copy to clipboard
        await navigator.clipboard.writeText(postUrl);
        setShareMessage('Link copied to clipboard!');
        setTimeout(() => setShareMessage(''), 3000);
      }
    } catch (error) {
      console.error('Error sharing:', error);
      // Fallback if clipboard fails
      try {
        await navigator.clipboard.writeText(postUrl);
        setShareMessage('Link copied!');
        setTimeout(() => setShareMessage(''), 3000);
      } catch (clipboardError) {
        setShareMessage('Could not share');
        setTimeout(() => setShareMessage(''), 3000);
      }
    }
  };

  const handleLike = async () => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    setIsLiked(!isLiked);
    await onLike(post._id);
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      navigate('/login');
      return;
    }
    if (commentText.trim()) {
      await onComment(post._id, commentText);
      setCommentText('');
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await api.delete(`/posts/${post._id}`);
        if (onDelete) onDelete(post._id);
      } catch (error) {
        console.error('Error deleting post:', error);
        alert('Failed to delete post');
      }
    }
    setShowMenu(false);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editText.trim()) return;
    
    setIsEditing(true);
    try {
      await api.put(`/posts/${post._id}`, { text: editText });
      if (onEdit) onEdit(post._id, editText);
      setShowEditModal(false);
    } catch (error) {
      console.error('Error editing post:', error);
      alert('Failed to edit post');
    } finally {
      setIsEditing(false);
    }
  };

  const isOwnPost = currentUser && post.author === currentUser.username;

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return `${diffInSeconds}s`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d`;
    return `${Math.floor(diffInSeconds / 604800)}w`;
  };

  return (
    <>
      <div className="post-card">
        <div className="post-header">
          <div className="post-author">
            <div className="author-avatar" onClick={() => navigate(`/profile/${post.author}`)}>
              <div className="author-avatar-inner">
                {post.author[0].toUpperCase()}
              </div>
            </div>
            <div className="author-info">
              <div className="author-name" onClick={() => navigate(`/profile/${post.author}`)}>
                {post.author}
              </div>
            </div>
          </div>
          <div style={{ position: 'relative' }}>
            <button className="post-menu" onClick={() => setShowMenu(!showMenu)} aria-label="Post options">
              <svg aria-label="More options" fill="currentColor" height="24" viewBox="0 0 24 24" width="24">
                <circle cx="12" cy="12" r="1.5"></circle>
                <circle cx="12" cy="6" r="1.5"></circle>
                <circle cx="12" cy="18" r="1.5"></circle>
              </svg>
            </button>
            {showMenu && (
              <div className="post-menu-dropdown">
                {isOwnPost ? (
                  <>
                    <button onClick={() => { setShowEditModal(true); setShowMenu(false); }}>
                      <svg aria-label="Edit" fill="none" height="20" viewBox="0 0 24 24" width="20">
                        <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                      Edit
                    </button>
                    <button onClick={handleDelete} className="delete-btn">
                      <svg aria-label="Delete" fill="none" height="20" viewBox="0 0 24 24" width="20">
                        <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                      Delete
                    </button>
                  </>
                ) : (
                  <button onClick={() => setShowMenu(false)}>
                    <svg aria-label="Cancel" fill="none" height="20" viewBox="0 0 24 24" width="20">
                      <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                    Cancel
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {post.imageUrl && (
          <div className="post-image">
            <img src={`http://localhost:5000${post.imageUrl}`} alt="Post" />
          </div>
        )}

        <div className="post-actions">
          <button className={`action-btn ${isLiked ? 'liked' : ''}`} onClick={handleLike}>
            <svg aria-label="Like" fill={isLiked ? 'currentColor' : 'none'} height="24" viewBox="0 0 24 24" width="24">
              <path d="M16.792 3.904A4.989 4.989 0 0 1 21.5 9.122c0 3.072-2.652 4.959-5.197 7.222-2.512 2.243-3.865 3.469-4.303 3.752-.477-.309-2.143-1.823-4.303-3.752C5.141 14.072 2.5 12.167 2.5 9.122a4.989 4.989 0 0 1 4.708-5.218 4.21 4.21 0 0 1 3.675 1.941c.84 1.175.98 1.763 1.12 1.763s.278-.588 1.11-1.766a4.17 4.17 0 0 1 3.679-1.938m0-2a6.04 6.04 0 0 0-4.797 2.127 6.052 6.052 0 0 0-4.787-2.127A6.985 6.985 0 0 0 .5 9.122c0 3.61 2.55 5.827 5.015 7.97.283.246.569.494.853.747l1.027.918a44.998 44.998 0 0 0 3.518 3.018 2 2 0 0 0 2.174 0 45.263 45.263 0 0 0 3.626-3.115l.922-.824c.293-.26.59-.519.885-.774 2.334-2.025 4.98-4.32 4.98-7.94a6.985 6.985 0 0 0-6.708-7.218Z" stroke="currentColor" strokeWidth={isLiked ? "0" : "2"}></path>
            </svg>
          </button>
          <button className="action-btn" onClick={() => setShowComments(!showComments)}>
            <svg aria-label="Comment" fill="none" height="24" viewBox="0 0 24 24" width="24">
              <path d="M20.656 17.008a9.993 9.993 0 1 0-3.59 3.615L22 22Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="2"></path>
            </svg>
          </button>
          <button className="action-btn">
            <svg aria-label="Share" fill="none" height="24" viewBox="0 0 24 24" width="24">
              <line stroke="currentColor" strokeLinejoin="round" strokeWidth="2" x1="22" x2="9.218" y1="3" y2="10.083"></line>
              <polygon fill="none" points="11.698 20.334 22 3.001 2 3.001 9.218 10.084 11.698 20.334" stroke="currentColor" strokeLinejoin="round" strokeWidth="2"></polygon>
            </svg>
          </button>
        </div>

        <div className="post-stats">
          <span>{post.likes.length} {post.likes.length === 1 ? 'like' : 'likes'}</span>
        </div>

        <div className="post-content">
          {post.text && (
            <div className="post-text">
              <span className="author-name">{post.author}</span>
              {post.text}
            </div>
          )}
          {post.comments.length > 0 && !showComments && (
            <button 
              className="view-comments" 
              onClick={() => setShowComments(true)}
              style={{ background: 'none', border: 'none', color: 'var(--ig-gray)', cursor: 'pointer', padding: 0, fontSize: '14px' }}
            >
              View all {post.comments.length} comments
            </button>
          )}
          <div className="post-time" style={{ fontSize: '10px', color: 'var(--ig-gray)', marginTop: '4px', textTransform: 'uppercase' }}>
            {formatTime(post.createdAt)}
          </div>
        </div>

        {showComments && (
          <div className="comments-section">
            <div className="comments-list">
              {post.comments.length === 0 ? (
                <p className="no-comments">No comments yet</p>
              ) : (
                post.comments.map((comment, index) => (
                  <div key={index} className="comment">
                    <div className="comment-avatar">
                      {comment.username[0].toUpperCase()}
                    </div>
                    <div className="comment-content">
                      <span className="comment-author">{comment.username}</span>
                      <span className="comment-text">{comment.text}</span>
                      <span className="comment-time">{formatTime(comment.createdAt || post.createdAt)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        <form className="comment-form" onSubmit={handleCommentSubmit}>
          <input
            type="text"
            placeholder="Add a comment..."
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
          />
          <button type="submit" disabled={!commentText.trim()}>
            Post
          </button>
        </form>
      </div>

      {showEditModal && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Edit Post</h3>
              <button className="modal-close" onClick={() => setShowEditModal(false)}>×</button>
            </div>
            <form onSubmit={handleEditSubmit}>
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                placeholder="What's on your mind?"
                rows="4"
              />
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowEditModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isEditing || !editText.trim()}>
                  {isEditing ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default PostCard;
