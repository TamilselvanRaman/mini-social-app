import express from 'express';
import Message from '../models/Message.js';
import User from '../models/User.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// Get all conversations for the logged-in user
router.get('/conversations', auth, async (req, res) => {
  try {
    const username = req.user.username;

    // Get all unique users the current user has messaged with
    const messages = await Message.find({
      $or: [{ sender: username }, { receiver: username }]
    }).sort({ createdAt: -1 });

    // Extract unique conversation partners
    const conversationPartners = new Set();
    const conversationsMap = new Map();

    messages.forEach(msg => {
      const partner = msg.sender === username ? msg.receiver : msg.sender;
      
      if (!conversationsMap.has(partner)) {
        conversationsMap.set(partner, {
          username: partner,
          lastMessage: msg.text,
          lastMessageTime: msg.createdAt,
          unreadCount: 0
        });
      }

      // Count unread messages
      if (msg.receiver === username && !msg.read) {
        conversationsMap.get(partner).unreadCount++;
      }
    });

    const conversations = Array.from(conversationsMap.values());
    
    res.json(conversations);
  } catch (error) {
    console.error('Error fetching conversations:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all messages with a specific user
router.get('/:username', auth, async (req, res) => {
  try {
    const currentUser = req.user.username;
    const otherUser = req.params.username;

    const messages = await Message.find({
      $or: [
        { sender: currentUser, receiver: otherUser },
        { sender: otherUser, receiver: currentUser }
      ]
    }).sort({ createdAt: 1 });

    // Mark messages as read
    await Message.updateMany(
      { sender: otherUser, receiver: currentUser, read: false },
      { read: true }
    );

    res.json(messages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Send a new message
router.post('/send', auth, async (req, res) => {
  try {
    const { receiver, text } = req.body;

    if (!receiver || !text) {
      return res.status(400).json({ message: 'Receiver and message text are required' });
    }

    // Check if receiver exists
    const receiverUser = await User.findOne({ username: receiver });
    if (!receiverUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    const message = new Message({
      sender: req.user.username,
      receiver,
      text
    });

    await message.save();

    res.status(201).json(message);
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all users (for starting new conversations)
router.get('/users/all', auth, async (req, res) => {
  try {
    const currentUser = req.user.username;
    const users = await User.find({ username: { $ne: currentUser } })
      .select('username email')
      .limit(50);

    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
