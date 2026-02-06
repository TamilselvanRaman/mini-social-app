import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import CreatePost from '../components/CreatePost';
import './Create.css';

function Create() {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    navigate('/login');
    return null;
  }

  const handlePostCreated = (newPost) => {
    // Navigate back to feed after post is created
    navigate('/');
  };

  return (
    <div className="create-container">
      <div className="create-content">
        <CreatePost onPostCreated={handlePostCreated} />
      </div>
    </div>
  );
}

export default Create;
