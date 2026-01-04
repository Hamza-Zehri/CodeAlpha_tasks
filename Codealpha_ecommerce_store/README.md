# Simple Ecommerce Store

A premium, full-stack e-commerce application built for the **CodeAlpha** internship task (Task 1: Full Stack Development). This project features a modern, responsive frontend and a robust backend with SQLite database integration.

## 🚀 Features

- **Product Management**: Browse a curated collection of products with detailed views.
- **Shopping Cart**: Dynamic cart functionality to add, remove, and manage items.
- **User Authentication**: Secure user registration and login system with JWT tokens.
- **Order Processing**: Users can place orders and view their order history.
- **Premium Design**: A high-end, responsive UI featuring Inter typography, smooth gradients, and micro-animations.
- **RESTful API**: A structured backend API built with Node.js and Express.

## 🛠️ Tech Stack

### Frontend
- **HTML5 & CSS3**: Vanilla CSS with a focus on modern design principles.
- **JavaScript (ES6+)**: Dynamic content rendering and API interaction.
- **Font Awesome**: Premium iconography.
- **Google Fonts**: Inter font family for a sleek look.

### Backend
- **Node.js**: Server-side runtime environment.
- **Express.js**: Web framework for building the API.
- **SQLite3**: Lightweight, file-based database.
- **JWT (JSON Web Tokens)**: Secure authentication and session management.
- **Bcrypt.js**: Industry-standard password hashing.

## 📂 Project Structure

```text
Task1 ecommerce store/
├── backend/
│   ├── server.js          # Express server and API routes
│   ├── db.js              # Database connection and schema
│   ├── ecommerce.db       # SQLite database file
│   └── package.json       # Backend dependencies
├── frontend/
│   ├── index.html         # Homepage (Product listing)
│   ├── product.html       # Product detail page
│   ├── cart.html          # Shopping cart
│   ├── login.html         # User login
│   ├── register.html      # User registration
│   ├── style.css          # Global premium styles
│   └── app.js             # Frontend logic and API calls
└── README.md              # Project documentation
```

## ⚙️ Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v14 or higher)
- npm (Node Package Manager)

### Step 1: Clone or Download the Project
```bash
git clone <repository-url>
cd "Task1 ecommerce store"
```

### Step 2: Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm start
   ```
   The server will run on `http://localhost:3000`.

### Step 3: Frontend Setup
1. Simply open `frontend/index.html` in your favorite web browser.
2. *Note: Ensure the backend server is running for full functionality.*

## 📖 Usage
1. **Register/Login**: Create an account to access features like order history.
2. **Shop**: Browse products on the homepage and click on them for details.
3. **Add to Cart**: Add items to your cart and adjust quantities.
4. **Checkout**: Proceed to the cart page to place your order.

---

**Developer:** Hamza Asad  
**Task:** Task 1 - Simple Ecommerce Store  
**Company:** CodeAlpha (Full Stack Development Internship)
