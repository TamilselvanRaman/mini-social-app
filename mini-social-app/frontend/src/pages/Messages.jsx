import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from '../api/axios';
import './Messages.css';

function Messages() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');
  const [allUsers, setAllUsers] = useState([]);
  const [showNewChat, setShowNewChat] = useState(false);
  const [loading, setLoading] = useState(false);

  // Fetch conversations on mount
  useEffect(() => {
    fetchConversations();
    fetchAllUsers();
  }, []);

  const fetchConversations = async () => {
    try {
      const response = await axios.get('/api/messages/conversations');
      setConversations(response.data);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    }
  };

  const fetchAllUsers = async () => {
    try {
      const response = await axios.get('/api/messages/users/all');
      setAllUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchMessages = async (username) => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/messages/${username}`);
      setMessages(response.data);
      setActiveChat(username);
      setLoading(false);
      
      // Refresh conversations to update unread count
      fetchConversations();
    } catch (error) {
      console.error('Error fetching messages:', error);
      setLoading(false);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    
    if (!messageText.trim() || !activeChat) return;

    try {
      const response = await axios.post('/api/messages/send', {
        receiver: activeChat,
        text: messageText
      });

      setMessages([...messages, response.data]);
      setMessageText('');
      
      // Update conversations list
      fetchConversations();

      // Scroll to bottom
      setTimeout(() => {
        const chatMessages = document.querySelector('.chat-messages');
        if (chatMessages) {
          chatMessages.scrollTop = chatMessages.scrollHeight;
        }
      }, 100);
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const startNewChat = (username) => {
    setActiveChat(username);
    setMessages([]);
    setShowNewChat(false);
    fetchMessages(username);
  };

  const formatTime = (date) => {
    const messageDate = new Date(date);
    const now = new Date();
    const diffInHours = (now - messageDate) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return messageDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    } else if (diffInHours < 168) {
      return messageDate.toLocaleDateString('en-US', { weekday: 'short' });
    } else {
      return messageDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  return (
    <div className="messages-container">
      {/* Left Panel - Conversations List */}
      <div className="conversations-panel">
        <div className="conversations-header">
          <h2>{user?.username}</h2>
          <button className="new-message-btn" onClick={() => setShowNewChat(!showNewChat)}>
            <svg aria-label="New message" fill="currentColor" height="24" viewBox="0 0 24 24" width="24">
              <path d="M12.202 3.203H5.25a3 3 0 0 0-3 3V18.75a3 3 0 0 0 3 3h12.547a3 3 0 0 0 3-3v-6.952" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
              <path d="M10.002 17.226H6.774v-3.228L18.607 2.165a1.417 1.417 0 0 1 2.004 0l1.224 1.225a1.417 1.417 0 0 1 0 2.004Z" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
              <line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="16.848" x2="20.076" y1="3.924" y2="7.153"></line>
            </svg>
          </button>
        </div>

        <div className="conversations-list">
          {showNewChat ? (
            <div className="new-chat-panel">
              <div className="new-chat-header">
                <button onClick={() => setShowNewChat(false)}>← Back</button>
                <h3>New Message</h3>
              </div>
              <div className="users-list">
                {allUsers.map((u) => (
                  <div key={u.username} className="user-item" onClick={() => startNewChat(u.username)}>
                    <div className="user-avatar">{u.username[0].toUpperCase()}</div>
                    <div className="user-info">
                      <span className="user-name">{u.username}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <>
              {conversations.length === 0 ? (
                <div className="no-conversations">
                  <p>No messages yet</p>
                  <p className="hint">Start a new conversation</p>
                </div>
              ) : (
                conversations.map((conv) => (
                  <div
                    key={conv.username}
                    className={`conversation-item ${activeChat === conv.username ? 'active' : ''}`}
                    onClick={() => fetchMessages(conv.username)}
                  >
                    <div className="conversation-avatar">
                      {conv.username[0].toUpperCase()}
                    </div>
                    <div className="conversation-info">
                      <div className="conversation-top">
                        <span className="conversation-name">{conv.username}</span>
                        <span className="conversation-time">{formatTime(conv.lastMessageTime)}</span>
                      </div>
                      <div className="conversation-bottom">
                        <span className="conversation-preview">
                          {conv.lastMessage.length > 30 ? conv.lastMessage.substring(0, 30) + '...' : conv.lastMessage}
                        </span>
                        {conv.unreadCount > 0 && (
                          <span className="unread-badge">{conv.unreadCount}</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </>
          )}
        </div>
      </div>

      {/* Right Panel - Chat Window */}
      <div className="chat-panel">
        {activeChat ? (
          <>
            <div className="chat-header">
              <div className="chat-user-info">
                <div className="chat-avatar">{activeChat[0].toUpperCase()}</div>
                <span className="chat-username">{activeChat}</span>
              </div>
            </div>

            <div className="chat-messages">
              {loading ? (
                <div className="loading">Loading messages...</div>
              ) : messages.length === 0 ? (
                <div className="no-messages">
                  <p>No messages yet</p>
                  <p className="hint">Send a message to start the conversation</p>
                </div>
              ) : (
                messages.map((msg, index) => (
                  <div
                    key={msg._id || index}
                    className={`message ${msg.sender === user.username ? 'sent' : 'received'}`}
                  >
                    <div className="message-bubble">
                      <p>{msg.text}</p>
                      <span className="message-time">{formatTime(msg.createdAt)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <form className="chat-input-form" onSubmit={sendMessage}>
              <input
                type="text"
                placeholder="Message..."
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                className="chat-input"
              />
              <button type="submit" disabled={!messageText.trim()} className="send-btn">
                Send
              </button>
            </form>
          </>
        ) : (
          <div className="no-chat-selected">
            <div className="no-chat-content">
              <div className="message-icon">
                <svg aria-label="Direct messaging" fill="currentColor" height="96" viewBox="0 0 96 96" width="96">
                  <path d="M48 0C21.532 0 0 21.533 0 48s21.532 48 48 48 48-21.532 48-48S74.468 0 48 0Zm0 90C24.804 90 6 71.196 6 48S24.804 6 48 6s42 18.804 42 42-18.804 42-42 42Zm12.31-23.688L44.337 48l15.973-18.312a2.997 2.997 0 1 0-4.512-3.937L38.688 45.063a3 3 0 0 0 0 3.937l17.11 19.312a2.997 2.997 0 0 0 4.512-3.937Z"></path>
                </svg>
              </div>
              <h2>Your Messages</h2>
              <p>Send private messages to your friends</p>
              <button className="start-chat-btn" onClick={() => setShowNewChat(true)}>
                Send Message
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Messages;
