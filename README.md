# 🚀 ApnaGit – Your Own GitHub

**ApnaGit** is a GitHub-inspired, full-stack repository management platform that allows developers to create, manage, explore, and collaborate on repositories. It provides a centralized platform for managing source code, tracking development activities, and organizing projects through a modern web interface.

Built with modern web technologies, ApnaGit aims to simplify repository management while providing an intuitive developer experience.

---

## ✨ Features

### 🔐 Authentication & User Management
- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- User profile management.
- Follow and follower interface.

### 📁 Repository Management
- Create new repositories.
- Manage repository details and descriptions.
- Public and private repository visibility.
- Browse all available repositories.
- View repositories associated with a user.
- Search repositories by name.

### 🔍 Repository Discovery
- Explore suggested repositories.
- Browse repositories created by other users.
- Search and filter repositories.

### 🐛 Issue Tracking
- Repository issue management.
- Create and organize issues.
- Associate issues with repositories.

### 🎨 Modern User Interface
- Dark-themed interface.
- Responsive dashboard.
- Dedicated login and signup pages.
- User profile dashboard.
- Repository creation interface.
- Modern navigation and interactive UI elements.

---

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript, HTML5, CSS3 |
| Routing | React Router DOM |
| State Management | React Context API, Redux Toolkit |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| API Communication | REST APIs |
| Version Control | Git, GitHub |

---

## 📂 Project Structure

```text
ApnaGit/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       │   ├── dashboard/
│       │   ├── auth/
│       │   ├── user/
│       │   └── repository/
│       │
│       ├── authContext/
│       ├── App.jsx
│       └── main.jsx
│
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── config/
│   └── server.js
│
├── .gitignore
└── README.md
```

*Note: Adjust the directory names to match your actual project structure.*

---

## ⚙️ Installation & Setup

Follow these steps to run ApnaGit locally.

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

```bash
cd ApnaGit
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET_KEY=your_jwt_secret
```

Start the backend server:

```bash
npm start
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the React application:

```bash
npm start
```

The application should now be accessible at:

```text
http://localhost:3000
```

If your frontend uses Vite, use `npm run dev` instead.

---

## 🔗 API Overview

The backend exposes REST API endpoints for authentication and repository management.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/repo/all` | Fetch all repositories |
| GET | `/repo/user/:userId` | Fetch user repositories |
| POST | `/repo/create` | Create a repository |

Additional authentication, profile, and issue endpoints depend on the configured backend routes.

---

## 🔒 Security

- Password hashing using bcrypt.
- JWT-based authentication.
- Environment variables for sensitive configuration.
- Protected backend operations.
- MongoDB-based data persistence.

**Important:** Never commit your `.env` file, database credentials, or API secrets to GitHub.

---

## 🚀 Future Enhancements

- [ ] Complete Git-like commit history.
- [ ] Implement file staging and version tracking.
- [ ] Improve repository collaboration.
- [ ] Add pull request functionality.
- [ ] Add code review functionality.
- [ ] Implement advanced repository search.
- [ ] Add notifications and real-time updates.
- [ ] Improve repository analytics.

---

## 🎯 Project Objective

The primary objective of ApnaGit is to understand and implement the core concepts behind modern version control and repository management platforms.

Through this project, I explored:

- Full-stack application development.
- REST API development and integration.
- Authentication and authorization.
- MongoDB database management.
- React component architecture.
- State management.
- Repository and issue management.

---

## 👨‍💻 Author

**Akash Singh**

B.Tech Computer Science Engineering

- GitHub: [Your GitHub Profile](https://github.com/)
- LinkedIn: [Your LinkedIn Profile](https://www.linkedin.com/)

---

⭐ If you find ApnaGit interesting, consider giving this repository a star!

**Built with ❤️ by Akash Singh**
