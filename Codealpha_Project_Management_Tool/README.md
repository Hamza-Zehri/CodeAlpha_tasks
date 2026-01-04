# ProjectHub - Collaborative Project Management Tool

**Task 3: Project Management Tool**  
**Internship:** CodeAlpha - Full Stack Development  
**Developer:** Hamza Asad

## Overview

ProjectHub is a premium, real-time project management application inspired by Trello and Asana. It allows teams to create project boards, manage tasks through a Kanban interface, and collaborate in real-time. Built with a focus on visual excellence and seamless synchronization.

## Features

-   **Seamless Authentication**: Secure login and registration system using JWT (JSON Web Tokens) and bcrypt password hashing.
-   **Dynamic Project Boards**: Create and manage multiple projects with distinct boards.
-   **Kanban Workflow**: Drag-and-drop style organization with "To Do", "In Progress", and "Done" columns.
-   **Task Details & Management**: 
    -   Detailed task modals for titles, descriptions, priorities, and due dates.
    -   Assign tasks to specific team members.
-   **Team Collaboration**: 
    -   **Add Members**: Search for users by username or email to invite them to your project boards.
    -   **Real-time Comments**: Discuss tasks within specialized comment sections with instant updates.
-   **Real-time Engine**: Powered by **Socket.io** for instant synchronization of tasks, columns, and discussions across all connected users.
-   **Premium Glassmorphism UI**: A stunning dark-themed design featuring glassmorphism effects, smooth animations (Framer Motion style), and a responsive layout built entirely with **Vanilla CSS**.

## Tech Stack

### Frontend
-   **React** (Vite)
-   **Lucide React** (Icons)
-   **Socket.io-client** (Real-time)
-   **Vanilla CSS** (Design System)

### Backend
-   **Node.js & Express**
-   **SQLite** (Database)
-   **JWT & Bcrypt** (Security)
-   **Socket.io** (WebSockets)

## Getting Started

### Prerequisites
-   Node.js installed on your machine.

### Installation

1.  **Clone the repository**:
    ```bash
    git clone [repository-url]
    cd "Task3 Project Management Tool"
    ```

2.  **Setup Backend**:
    ```bash
    cd server
    npm install
    npm start
    ```
    *The server runs on http://localhost:5000*

3.  **Setup Frontend**:
    ```bash
    cd ../client
    npm install
    npm run dev -- --port 3000
    ```
    *The frontend runs on http://localhost:3000*

## Project Structure

```text
├── client/                 # React Frontend (Vite)
│   ├── src/
│   │   ├── components/     # UI Components (Auth, Board, Dashboard, Layout)
│   │   ├── App.jsx         # Main Routing
│   │   └── index.css       # Global Design System
├── server/                 # Node.js Backend
│   ├── routes/             # API Endpoints (Auth, Projects, Tasks, Users)
│   ├── db.js               # SQLite Initialization
│   └── index.js            # Express & Socket.io Server
└── README.md
```

## Developer Credits

**Hamza Asad**  
*Full Stack Developer Intern at CodeAlpha*
