# Social Media App Platform

Welcome to the **Social Media App Platform**, a full-stack social networking application developed as part of the **CodeAlpha** internship task. This platform allows users to connect, share content, and interact with others in a modern, responsive environment.

## 🚀 Features

- **User Authentication**: Secure Login and Registration system using JWT.
- **Dynamic Feed**: view posts from users across the platform.
- **Content Creation**: Share your thoughts with text posts or upload images.
- **Interactions**: Like and Comment on posts to engage with the community.
- **User Discovery**: Search for other users and see suggestions for people to connect with.
- **Profile Management**: Customize your profile and view your own or others' activity.
- **Modern UI**: A premium, responsive design featuring glassmorphism and smooth animations.

## 🛠️ Tech Stack

### Frontend
- **HTML5 & CSS3**: Semantic structure and modern styling with a focus on aesthetics.
- **Vanilla JavaScript**: Robust client-side logic without the overhead of heavy frameworks.
- **Font Awesome**: High-quality vector icons.
- **UI Avatars**: Dynamic avatar generation.

### Backend
- **Node.js & Express.js**: Fast and scalable server-side environment.
- **Sequelize ORM**: Manage database interactions with ease.
- **SQLite**: Reliable, file-based database for quick development and testing.
- **JWT (JSON Web Tokens)**: Secure, stateless authentication.
- **Multer**: Handling multi-part data for image uploads.
- **Bcrypt.js**: Industry-standard password hashing.

## 📂 Project Structure

```text
├── client/             # Frontend files (HTML, CSS, JS)
│   ├── css/            # Stylesheets
│   ├── js/             # Client-side logic
│   ├── auth.html       # Login/Register page
│   ├── index.html      # Main feed
│   └── profile.html    # User profiles
├── server/             # Backend files (Node.js/Express)
│   ├── config/         # Sequelize configuration
│   ├── models/         # Database models
│   ├── routes/         # API endpoints
│   ├── middleware/     # Auth middleware
│   └── server.js       # Entry point
└── uploads/            # Storage for uploaded post images
```

## ⚙️ Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd "Task2 Social Media platform"
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the root directory and add:
   ```env
   JWT_SECRET=your_secret_key_here
   PORT=5000
   ```

4. **Start the server**:
   ```bash
   npm run dev
   ```

5. **Access the app**:
   Open `client/auth.html` in your browser or serve it using a local server.

## 📝 License

This project is licensed under the ISC License.

---
*Developed by **Hamza Asad** as Task 2 for **CodeAlpha** Full Stack Development Internship.*
