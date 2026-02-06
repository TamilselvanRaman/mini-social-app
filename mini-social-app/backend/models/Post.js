import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true
  },
  text: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

const postSchema = new mongoose.Schema({
  text: {
    type: String,
    default: ''
  },
  imageUrl: {
    type: String,
    default: ''
  },
  author: {
    type: String,
    required: true
  },
  likes: [{
    type: String
  }],
  comments: [commentSchema]
}, {
  timestamps: true
});

// Validation: at least one of text or imageUrl must be present
postSchema.pre('save', function(next) {
  if (!this.text && !this.imageUrl) {
    next(new Error('Post must contain either text or image'));
  } else {
    next();
  }
});

const Post = mongoose.model('Post', postSchema);

export default Post;
