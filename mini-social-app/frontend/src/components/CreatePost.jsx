import { useState } from 'react';
import api from '../api/axios';
import './CreatePost.css';

function CreatePost({ onPostCreated, onClose }) {
  const [text, setText] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleImageChange = (file) => {
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size should be less than 5MB');
        return;
      }
      
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
      setError('');
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    handleImageChange(file);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleImageChange(e.dataTransfer.files[0]);
    }
  };

  const handleRemoveImage = () => {
    setImage(null);
    setImagePreview('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!text.trim() && !image) {
      setError('Post must contain either text or image');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('text', text);
      if (image) {
        formData.append('image', image);
      }

      const response = await api.post('/posts', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (onPostCreated) {
        onPostCreated(response.data.post);
      }
      
      // Reset form
      setText('');
      setImage(null);
      setImagePreview('');
      
      // Close modal
      if (onClose) {
        onClose();
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-post-modal-overlay" onClick={onClose}>
      <div className="create-post-modal" onClick={(e) => e.stopPropagation()}>
        <div className="create-post-modal-header">
          <h2>Create new post</h2>
          <button className="modal-close-btn" onClick={onClose}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <div className="create-post-modal-content">
          {!imagePreview ? (
            <div 
              className={`drag-drop-area ${dragActive ? 'drag-active' : ''}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <svg width="96" height="77" viewBox="0 0 96 77" fill="none">
                <path d="M34.9 47.4L42.4 39.9C43.2 39.1 44.5 39.1 45.3 39.9L56.1 50.6L74.6 32.1C75.4 31.3 76.7 31.3 77.5 32.1L87.9 42.5V59C87.9 61.2 86.1 63 83.9 63H12.1C9.9 63 8.1 61.2 8.1 59V43.7L34.9 47.4Z" fill="currentColor"/>
                <circle cx="33.5" cy="23.5" r="6.5" fill="currentColor"/>
                <path d="M81 2H15C11.7 2 9 4.7 9 8V68C9 71.3 11.7 74 15 74H81C84.3 74 87 71.3 87 68V8C87 4.7 84.3 2 81 2Z" stroke="currentColor" strokeWidth="4"/>
              </svg>
              <p className="drag-text">Drag photos and videos here</p>
              <label className="select-computer-btn">
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleFileSelect}
                  style={{ display: 'none' }}
                />
                Select from computer
              </label>
            </div>
          ) : (
            <div className="image-preview-container">
              <img src={imagePreview} alt="Preview" />
              <button className="remove-image-btn" onClick={handleRemoveImage}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
          )}

          <div className="post-caption-section">
            <textarea
              placeholder="Write a caption..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              disabled={loading}
            />
          </div>
        </div>

        <div className="create-post-modal-footer">
          <button 
            className="btn btn-primary share-btn" 
            onClick={handleSubmit}
            disabled={loading || (!text.trim() && !image)}
          >
            {loading ? 'Sharing...' : 'Share'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default CreatePost;
