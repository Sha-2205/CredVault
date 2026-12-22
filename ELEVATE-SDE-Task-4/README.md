# CredVault: Certificate Issuing & Verification Platform
ELEVATE SDE Internship, Task 4 (full stack). The Task 2 frontend is connected to the Task 3 backend. All data comes from the database.

| Layer | Technology |
|---|---|
| Frontend | React + Vite, Tailwind CSS, React Router |
| Backend | Node.js + Express |
| Database | SQLite |
| Admin auth | JWT (Bearer token) |

## Run
    npm run install:all
    npm run dev

Requires Node.js 20 or newer. Frontend: http://localhost:5173. Backend: http://localhost:5000 (the frontend forwards `/api` calls to it). The database file `backend/credvault.db` is created on first start.
Admin login: `admin` / `admin`.

## Flow
1. `/request`: submit the form and get a real Application ID (starts at `#APP-0001`).
2. `/track`: enter the Application ID to see live Name, Status and Submission Date.
3. `/admin/login`: log in. All `/admin/*` pages need the token and redirect to login without it.
4. `/admin/applications`: Issue (creates a Certificate ID) or Reject.
5. `/admin/certificates`: Revoke a certificate. The application record stays unchanged.
6. `/verify`: enter the Certificate ID to see Name, Phone, Issued on Date and Status.

Statuses: Pending, Approved, Rejected, Valid, Revoked. API details are in `backend/README.md`.

## Screenshots

### Home
![Home](screenshots/home.png)

### Request Certificate
![Request Certificate](screenshots/request-certificate.png)

### Request Success
![Request Success](screenshots/request-success.png)

### Track Application
![Track Application](screenshots/track-application.png)

### Admin Login
![Admin Login](screenshots/admin-login.png)

### Admin Applications
![Admin Applications](screenshots/admin-applications.png)

### Admin Issue
![Admin Issue](screenshots/admin-issue.png)

### Admin Certificates
![Admin Certificates](screenshots/admin-certificates.png)

### Verify Certificate
![Verify Certificate](screenshots/verify-certificate.png)

### Admin Revoke
![Admin Revoke](screenshots/admin-revoke.png)

### Verify Revoked
![Verify Revoked](screenshots/verify-revoked.png)

