import express from 'express';
import multer from 'multer';
import path from 'path';
import { auth } from '../middleware/auth.js';
import User from '../models/User.js';
import Post from '../models/Post.js';

// Configure multer for avatar uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/avatars');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'avatar-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

const router = express.Router();

// Get user profile by username
router.get('/:username', async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .select('-password -email');
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get user's posts
    const posts = await Post.find({ author: user.username })
      .sort({ createdAt: -1 });

    res.json({
      user: {
        username: user.username,
        bio: user.bio,
        avatar: user.avatar,
        followersCount: user.followers.length,
        followingCount: user.following.length,
        postsCount: posts.length,
        followers: user.followers,
        following: user.following
      },
      posts
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Follow/Unfollow user
router.post('/:username/follow', auth, async (req, res) => {
  try {
    const currentUsername = req.user.username;
    const targetUsername = req.params.username;

    if (currentUsername === targetUsername) {
      return res.status(400).json({ error: 'Cannot follow yourself' });
    }

    const currentUser = await User.findOne({ username: currentUsername });
    const targetUser = await User.findOne({ username: targetUsername });

    if (!targetUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    const isFollowing = currentUser.following.includes(targetUsername);

    if (isFollowing) {
      // Unfollow
      currentUser.following = currentUser.following.filter(u => u !== targetUsername);
      targetUser.followers = targetUser.followers.filter(u => u !== currentUsername);
    } else {
      // Follow
      currentUser.following.push(targetUsername);
      targetUser.followers.push(currentUsername);
    }

    await currentUser.save();
    await targetUser.save();

    res.json({
      message: isFollowing ? 'Unfollowed successfully' : 'Followed successfully',
      isFollowing: !isFollowing
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Search users
router.get('/search/users', async (req, res) => {
  try {
    const query = req.query.q || '';
    
    if (!query.trim()) {
      return res.json([]);
    }

    const users = await User.find({
      username: { $regex: query, $options: 'i' }
    })
    .select('username bio avatar')
    .limit(10);

    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user suggestions (users not followed by current user)
router.get('/suggestions/users', auth, async (req, res) => {
  try {
    const currentUser = await User.findOne({ username: req.user.username });
    
    const suggestions = await User.find({
      username: { 
        $ne: req.user.username,
        $nin: currentUser.following
      }
    })
    .select('username bio avatar followers')
    .limit(5);

    res.json(suggestions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user profile
router.put('/profile/update', auth, async (req, res) => {
  try {
    const { bio, avatar, username } = req.body;
    
    const user = await User.findOne({ username: req.user.username });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // If username is being changed, check if it's already taken
    if (username && username !== user.username) {
      const existingUser = await User.findOne({ username });
      if (existingUser) {
        return res.status(400).json({ error: 'Username already taken' });
      }
      
      // Update username in all posts
      await Post.updateMany(
        { author: user.username },
        { $set: { author: username } }
      );
      
      // Update username in all comments
      await Post.updateMany(
        { 'comments.username': user.username },
        { $set: { 'comments.$[elem].username': username } },
        { arrayFilters: [{ 'elem.username': user.username }] }
      );
      
      user.username = username;
    }

    if (bio !== undefined) user.bio = bio;
    if (avatar !== undefined) user.avatar = avatar;

    await user.save();

    res.json({
      message: 'Profile updated successfully',
      user: {
        username: user.username,
        email: user.email,
        bio: user.bio,
        avatar: user.avatar,
        followersCount: user.followers.length,
        followingCount: user.following.length,
        postsCount: user.postsCount
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Upload avatar
router.put('/profile/avatar', auth, upload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const user = await User.findOne({ username: req.user.username });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update avatar path
    user.avatar = `uploads/avatars/${req.file.filename}`;
    await user.save();

    res.json({
      message: 'Avatar updated successfully',
      avatar: user.avatar
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

