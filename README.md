# DevConnect – Developer Collaboration Hub

DevConnect is a platform built to help developers find people with complementary skills and work together on projects. Developers can create profiles, showcase their technical skills, share project ideas, discover suitable collaborators and manage collaboration requests in one place.

## Features

- User Authentication: Register and log in securely using JWT authentication and bcrypt password hashing.
- Developer Profiles: Create and update profiles with a bio, role and technical skills.
- Developer Search: Find developers by name, bio or role and filter results by multiple skills.
- Project Management: Create, edit, close and delete projects.
- Smart Developer Matching: Automatically ranks developers based on how many of a project's required skills they possess.
- Collaboration Requests: Invite developers to projects or send requests to join existing projects.
- Request Management: Accept, reject or cancel collaboration requests and track their status.
- Privacy: Email addresses are shared only after a collaboration request is accepted.
- Project Workspace: Collaborators can create, upload, edit and download files. Supports folders, PDF uploads and file version history with the ability to restore previous versions. The last 10 versions of each file are maintained.
- Project Categories: Organise and filter projects by category.
- Dashboard: View statistics, connections and recommended projects.

## Technologies Used

| Layer | Technologies |
|---|---|
| Frontend | React, React Router, Axios, Vite, CSS |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Testing | Node.js Test Runner, Supertest |

## Project Structure

```text
devconnect/
│
├── client/
│   └── src/
│       ├── api/           # Axios configuration and token handling
│       ├── context/       # Logged-in user context
│       ├── hooks/         # Reusable hooks
│       ├── components/    # Reusable UI components
│       └── pages/         # Application pages
│
├── server/
│   └── src/
│       ├── routes/        # API route definitions
│       ├── middleware/    # Authentication and error handling
│       ├── controllers/   # Application logic
│       ├── models/        # MongoDB models
│       └── utils/         # Helper functions and matching algorithm
│
├── docs/
│   └── screenshots/
│
└── package.json
```

## How It Works

### 1. Developer Registration

Developers create an account and log in to access the platform. Passwords are securely hashed using bcrypt, and JWT is used for authentication.

### 2. Create a Developer Profile

After logging in, developers can add their information, including their bio, role and technical skills.

### 3. Explore Developers

Users can search for other developers by name, bio or role. They can also apply skill filters to find people with specific technical knowledge.

### 4. Publish a Project

Developers can publish project ideas by providing a title, description, category and list of required skills.

### 5. Smart Developer Matching

DevConnect compares the skills required by a project with the skills listed in developer profiles.

The matching score is calculated as:

```text
Matching Score =
(Number of Matched Skills / Total Required Skills) × 100
```

Developers with higher matching scores appear first in the results.

### 6. Collaboration Requests

Project owners can invite developers, and developers can request to join projects. Requests can be accepted, rejected or cancelled depending on their status and the user's role.

### 7. Project Workspace

Once a collaboration request is accepted, the project owner and accepted collaborators can access the project workspace to manage files and folders.

## Database Models

The application uses three main MongoDB models:

| Model | Description |
|---|---|
| User | Stores developer details, authentication information, bio and skills. |
| Project | Stores project details, required skills, status and owner information. |
| CollaborationRequest | Stores sender, receiver, project, message and request status. |

A partial unique index on `(pairKey, project)` prevents duplicate pending collaboration requests between the same developers for a particular project, including simultaneous requests.

## Getting Started

### Requirements

Make sure you have the following installed:

- Node.js 22.12 or newer
- MongoDB (local installation or MongoDB Atlas)
- Git

### Installation

1. Clone the repository

```bash
git clone <your-repository-url>
```
2. Navigate to the project directory

```bash
cd devconnect
```

3. Install dependencies

```bash
npm run install:all
```

4. Create the environment file

For Windows:

```bash
copy server\.env.example server\.env
```

For Linux/macOS:

```bash
cp server/.env.example server/.env
```

5. Configure environment variables

Open `server/.env` and add your MongoDB connection string and JWT secret.

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_random_secret_key
```

## Running the Application

Start the backend and frontend separately during development.

Terminal 1 – Backend

```bash
npm run dev:server
```

Backend URL: `http://localhost:5000`

Terminal 2 – Frontend

```bash
npm run dev:client
```

Frontend URL: `http://localhost:5173`

Open the frontend URL in your browser to use DevConnect.

### Production Build

To build and run the production application:

```bash
npm run build
npm start
```

The application will be available at:

`http://localhost:5000`

## Demo Accounts

To add sample data, run:

```bash
npm run seed
```

You can log in using any of these demo accounts:

| Email | Password |
|---|---|
| rahul@example.com | password123 |
| priya@example.com | password123 |
| arjun@example.com | password123 |

These accounts are intended for local demonstrations only.

## API Endpoints

All API endpoints are available under `/api`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check server status |
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Log in |
| GET | `/auth/me` | Get current user |
| GET | `/developers` | Search developers |
| GET | `/developers/:id` | View developer profile |
| PUT | `/developers/me` | Update own profile |
| GET | `/projects` | View projects |
| POST | `/projects` | Create a project |
| PUT | `/projects/:id` | Update a project |
| DELETE | `/projects/:id` | Delete a project |
| GET | `/projects/:id/matches` | View matching developers |
| GET | `/requests` | View collaboration requests |
| POST | `/requests` | Send a collaboration request |
| PATCH | `/requests/:id` | Accept or reject a request |
| DELETE | `/requests/:id` | Cancel a pending request |
| GET | `/dashboard` | View dashboard information |

All endpoints except health, registration and login require a valid Bearer token.

## Screenshots

### Explore Developers

![Explore Developers](docs/screenshots/03-explore.png)

### Smart Developer Matching

![Smart Matching](docs/screenshots/05-matches.png)

### Collaboration Request

![Request Received](docs/screenshots/06-request-received.png)

### Dashboard

![Dashboard](docs/screenshots/07-dashboard.png)

## Testing

DevConnect uses Node.js's built-in test runner and Supertest for backend API testing.

Run the tests using:

```bash
npm test
```

A running MongoDB instance is required.

The test database is configured through `MONGODB_URI_TEST`. Its database name must end with `_test` because the database is cleared every time the tests run.

The tests cover:

- User authentication
- Input validation
- Access permissions
- Developer search
- Skill-based matching
- Collaboration request lifecycle
- Simultaneous duplicate request handling

## Known Limitations

Some areas of the application can be improved in future versions:

- Skill matching currently uses exact skill names, ignoring uppercase and lowercase differences. For example, React and React.js are treated as different skills.
- All required skills have equal importance.
- Developer experience levels are not considered during matching.
- JWT tokens are stored in localStorage. Using HttpOnly cookies would provide better protection against token theft through XSS vulnerabilities.
- Login rate limiting, email verification and password reset are not implemented.
- The project listing displays the newest 100 projects.
- Matching results display the top 10 developers.
- Pending requests can still be accepted after a project has been closed.
- Real-time notifications are not available.
- Automated frontend tests have not yet been added.

## AI Development Experience

AI tools were used during different stages of the development process to understand the requirements, plan the application and assist with implementation.

Code0 was initially used to assess the project idea, prepare the development plan and begin the initial setup. Due to the free request limit being reached during Phase 1, Claude (Anthropic) was also used to help with application code, testing and documentation.

### Work Done Using Code0

| No. | Task | Description | Outcome |
|---|---|---|---|
| 1 | Project assessment | Used Code0 to understand the difficulty and identify suitable features for the application. | DevConnect was selected as the project idea. |
| 2 | Project planning | Prepared and revised the development plan based on feedback. Claude was also used to review the plan and identify missing requirements. | The plan was corrected and finalised. |
| 3 | Initial setup | Started Phase 1 in a separate folder, including database models and middleware. | Work was stopped after reaching the free request limit. This generated setup was not used in the final repository. |

---

DevConnect – Bringing developers together through skills, ideas and collaboration.