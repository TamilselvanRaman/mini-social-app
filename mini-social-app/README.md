# Mini Social Post Application

A full-stack social media application built with React.js, Node.js, Express, and MongoDB. Users can sign up, log in, create posts with text and/or images, like posts, and add comments with instant UI updates.

## ✨ Features

- **User Authentication**: Secure signup/login with JWT tokens and bcrypt password hashing
- **Post Creation**: Create posts with text, images, or both
- **Social Interactions**: Like and comment on posts
- **Instant Updates**: UI updates immediately without page refresh
- **Modern UI**: Beautiful dark theme with glassmorphism effects and smooth animations
- **Security**: Protected routes prevent unauthenticated actions
- **Validation**: Client and server-side validation ensures data quality

## 🛠️ Tech Stack

### Frontend![alt text](image.png)
- React.js 18
- React Router for navigation
- Axios for API calls
- Vite for fast development
- Modern CSS with custom design system

### Backend
- Node.js with Express
- MongoDB with Mongoose ODM
- JWT for authentication
- Bcrypt for password hashing
- Multer for file uploads

## 📁 Project Structure

```
mini-social-app/
├── backend/
│   ├── models/
│   │   ├── User.js          # User schema (email, password, username)
│   │   └── Post.js          # Post schema (text, image, likes, comments)
│   ├── routes/
│   │   ├── auth.js          # Signup & login endpoints
│   │   └── posts.js         # Post CRUD, like, comment endpoints
│   ├── middleware/
│   │   └── auth.js          # JWT authentication middleware
│   ├── uploads/             # Uploaded images storage
│   ├── server.js            # Express server setup
│   ├── package.json
│   └── .env                 # Environment variables
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── CreatePost.jsx    # Post creation form
    │   │   └── PostCard.jsx      # Post display card
    │   ├── pages/
    │   │   ├── Signup.jsx        # Signup page
    │   │   ├── Login.jsx         # Login page
    │   │   └── Feed.jsx          # Main feed page
    │   ├── context/
    │   │   └── AuthContext.jsx   # Authentication context
    │   ├── api/
    │   │   └── axios.js          # Axios instance with interceptors
    │   ├── App.jsx               # Main app with routing
    │   ├── main.jsx              # React entry point
    │   └── index.css             # Global styles
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas account)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables in `.env`:
```env
MONGODB_URI=mongodb://localhost:27017/mini-social-app
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
PORT=5000
```

> **Note**: For MongoDB Atlas, use your connection string instead of `mongodb://localhost:27017/mini-social-app`

4. Start the backend server:
```bash
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

The server will start on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The application will open at `http://localhost:3000`

## 📊 Database Schema

The application uses **exactly 2 MongoDB collections**:

### 1. users
```javascript
{
  _id: ObjectId,
  username: String (unique),
  email: String (unique),
  password: String (hashed),
  createdAt: Date,
  updatedAt: Date
}
```

### 2. posts
```javascript
{
  _id: ObjectId,
  text: String,
  imageUrl: String,
  author: String (username),
  likes: [String] (array of usernames),
  comments: [{
    username: String,
    text: String,
    createdAt: Date
  }],
  createdAt: Date,
  updatedAt: Date
}
```

## 🧪 Test Cases Coverage

All 19 test cases are implemented:

### Authentication (AUTH_01-04)
- ✅ AUTH_01: Signup with valid credentials
- ✅ AUTH_02: Signup with existing email shows error
- ✅ AUTH_03: Login with valid credentials
- ✅ AUTH_04: Login with invalid password shows error

### Post Creation (POST_01-04)
- ✅ POST_01: Create post with text only
- ✅ POST_02: Create post with image only
- ✅ POST_03: Create post with text and image
- ✅ POST_04: Empty post creation fails with validation error

### Feed Display (FEED_01-02)
- ✅ FEED_01: View all users' posts in feed
- ✅ FEED_02: Post cards show username, content, likes, comments

### Likes (LIKE_01-02)
- ✅ LIKE_01: Like increases count and saves username
- ✅ LIKE_02: Same user cannot like multiple times (toggle)

### Comments (COMMENT_01-02)
- ✅ COMMENT_01: Add comment with username
- ✅ COMMENT_02: Comment count updates instantly

### UI Updates (UI_01-02)
- ✅ UI_01: Like updates UI without refresh
- ✅ UI_02: Comment appears instantly without refresh

### Database (DB_01)
- ✅ DB_01: Only users and posts collections exist

### Security (SEC_01-02)
- ✅ SEC_01: Unauthenticated users cannot create posts
- ✅ SEC_02: Unauthenticated users cannot like or comment

## 🎨 UI Features

- **Dark Theme**: Elegant dark mode with vibrant accent colors
- **Glassmorphism**: Modern frosted glass effect on cards
- **Gradients**: Beautiful color gradients for buttons and accents
- **Animations**: Smooth transitions and micro-animations
- **Responsive**: Works perfectly on desktop, tablet, and mobile
- **Typography**: Inter font family for crisp, modern text

## 🔐 Security Features

- JWT token-based authentication
- Password hashing with bcrypt (10 rounds)
- Protected API routes with authentication middleware
- Input validation on client and server
- Secure file uploads with type and size restrictions

## 📝 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login existing user

### Posts
- `GET /api/posts` - Get all posts (public)
- `POST /api/posts` - Create new post (protected)
- `POST /api/posts/:id/like` - Like/unlike post (protected)
- `POST /api/posts/:id/comment` - Add comment (protected)

## 🎯 Usage Guide

1. **Sign Up**: Create an account with username, email, and password
2. **Log In**: Use your credentials to access the feed
3. **Create Post**: Share text, images, or both
4. **Interact**: Like and comment on posts from the feed
5. **Explore**: Browse all posts from all users

## 🐛 Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running locally or check your Atlas connection string
- Verify the MONGODB_URI in `.env` is correct

### Port Already in Use
- Change the PORT in backend `.env`
- Update the proxy in frontend `vite.config.js`

### Images Not Loading
- Check that the `uploads/` directory exists in backend
- Verify backend server is running on port 5000

## 📄 License

This project is open source and available for educational purposes.

## 👨‍💻 Developer

Built as a demonstration of full-stack development with the MERN stack (MongoDB, Express, React, Node.js).
