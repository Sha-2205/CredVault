# CredVault: Certificate Issuing & Verification Platform

ELEVATE SDE Internship, Task 4 (full stack). The Task 2 frontend is connected to the Task 3 backend, and all data comes from the database.

Users request a certificate and track the application. An admin issues, rejects or revokes. Anyone can verify a certificate by its ID.

## Demo Video
[▶ Watch the demo](CredVault_final.mp4)

## Features
- Certificate request form with validation and a sequential Application ID
- Application tracking by ID
- Admin login with JWT-protected pages
- Issue, reject and revoke, each with a confirmation prompt
- Public certificate verification showing Valid, Revoked or Not Found

## Tech Stack
| Layer | Technology |
|---|---|
| Frontend | React + Vite, Tailwind CSS, React Router |
| Backend | Node.js + Express |
| Database | SQLite (better-sqlite3) |
| Admin auth | JWT (Bearer token), bcrypt password hash |

## Project Structure
    ELEVATE-SDE-Task-4/
    ├── backend/
    │   ├── server.js        # Express app
    │   ├── routes.js        # API endpoints
    │   ├── db.js            # SQLite tables and default admin
    │   ├── auth.js          # JWT creation and check
    │   └── README.md        # API details
    ├── frontend/
    │   ├── src/
    │   │   ├── main.jsx     # Routes
    │   │   ├── pages.jsx    # Home, Request, Track, Verify
    │   │   ├── admin.jsx    # Login, Applications, Certificates
    │   │   ├── Header.jsx
    │   │   ├── api.js       # Backend calls
    │   │   └── styles.css
    │   ├── index.html
    │   └── vite.config.js   # Forwards /api to the backend
    ├── screenshots/
    ├── CredVault_final.mp4
    ├── package.json         # Runs frontend and backend together
    └── README.md

## Getting Started
Requires Node.js 20 or newer.

    git clone https://github.com/Sha-2205/CredVault.git
    cd CredVault/ELEVATE-SDE-Task-4
    npm run install:all
    npm run dev

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- Admin login: `admin` / `admin` (for demo use only)

The database file `backend/credvault.db` is created on first start.

Optional environment variables: `JWT_SECRET` (if unset, a random one is used and logins expire on restart) and `PORT` (if you change it, update the proxy in `frontend/vite.config.js` too).

## How It Works
1. `/request`: submit the form and get an Application ID (starts at `#APP-0001`).
2. `/track`: enter the Application ID to see Name, Status and Submission Date.
3. `/admin/login`: log in. Admin pages redirect here without a token.
4. `/admin/applications`: Issue (creates a Certificate ID) or Reject.
5. `/admin/certificates`: Revoke a certificate. The application record stays unchanged.
6. `/verify`: enter the Certificate ID to see Name, Phone, Issued on Date and Status.

| Record | Statuses |
|---|---|
| Application | Pending, Approved, Rejected |
| Certificate | Valid, Revoked |

## API
| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/applications` | Public |
| GET | `/api/applications/track/:applicationId` | Public |
| GET | `/api/certificates/verify/:certificateId` | Public |
| POST | `/api/admin/login` | Public |
| GET | `/api/admin/applications` | Admin |
| PATCH | `/api/admin/applications/:applicationId/approve` | Admin |
| PATCH | `/api/admin/applications/:applicationId/reject` | Admin |
| GET | `/api/admin/certificates` | Admin |
| GET | `/api/admin/certificates/:certificateId/revoke` | Admin |

Admin requests need `Authorization: Bearer <token>`. See [backend/README.md](backend/README.md) for request bodies and error codes.

## Screenshots

### Home
![Home](screenshots/home.png)

### Request Certificate
![Request Certificate](screenshots/request-certificate.png)

### Request Validation
![Request Validation](screenshots/request-validation.png)

### Request Filled
![Request Filled](screenshots/request-filled.png)

### Request Success
![Request Success](screenshots/request-success.png)

### Track Application
![Track Application](screenshots/track-application.png)

### Track Not Found
![Track Not Found](screenshots/track-not-found.png)

### Admin Login
![Admin Login](screenshots/admin-login.png)

### Admin Protected
Opening an admin page without logging in redirects to login.

![Admin Protected](screenshots/admin-protected.png)

### Admin Applications
![Admin Applications](screenshots/admin-applications-pending.png)

### Admin Issue
![Admin Issue](screenshots/admin-issue.png)

### Admin Certificates
![Admin Certificates](screenshots/admin-certificates.png)

### Track Approved
![Track Approved](screenshots/track-approved.png)

### Verify Certificate
![Verify Certificate](screenshots/verify-certificate.png)

### Verify Not Found
![Verify Not Found](screenshots/verify-not-found.png)

### Admin Revoke
![Admin Revoke](screenshots/admin-revoke.png)

### Verify Revoked
![Verify Revoked](screenshots/verify-revoked.png)

### Applications After Revoke
Revoking a certificate leaves the application records unchanged.

![Applications After Revoke](screenshots/admin-applications-final.png)
