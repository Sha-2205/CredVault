# CredVault — Certificate Issuing & Verification Platform
ELEVATE SDE Internship, Task 2 (frontend only, dummy data).

| Layer | Technology |
|---|---|
| Frontend | React + Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| Icons | Lucide React |

## Run
    git clone https://github.com/Sha-2205/CredVault.git
    cd CredVault/ELEVATE-SDE-Task-2
    npm install
    npm run dev

## Expected flow
1. Home (`/`): choose Request Certificate, Track Application or Verify Certificate.
2. Request (`/request`): submit the form and receive an Application ID. Status is Pending.
3. Track (`/track`): enter the Application ID to see Name, Status and Submission Date.
4. Admin Login (click **Admin** in the top bar, or `/admin/login`): username `admin`, password `admin`.
5. Applications (`/admin/applications`): Issue (Approved, certificate created) or Reject (Rejected).
6. Certificates (`/admin/certificates`): Revoke a certificate (Valid to Revoked).
7. Verify (`/verify`): enter a Certificate ID to see Valid, Revoked or Not Found.

IDs start at APP-0001 and CERT-0001. Data is kept in the browser's localStorage; clear it to reset.
All fields are required, and the phone number must be 10 digits.
Backend connection point for the next task: `src/api.js`.

## Screenshots

### Home
![Home](CredVault-screenshots/screenshots/home.png)

### Request Certificate
![Request Certificate](CredVault-screenshots/screenshots/request-certificate.png)

### Request Success
![Request Success](CredVault-screenshots/screenshots/request-success.png)

### Track Application
![Track Application](CredVault-screenshots/screenshots/track-application.png)

### Admin Login
![Admin Login](CredVault-screenshots/screenshots/admin-login.png)

### Admin Applications
![Admin Applications](CredVault-screenshots/screenshots/admin-applications.png)

### Admin Certificates
![Admin Certificates](CredVault-screenshots/screenshots/admin-certificates.png)

### Verify Certificate
![Verify Certificate](CredVault-screenshots/screenshots/verify-certificate.png)

### Verify Revoked
![Verify Revoked](CredVault-screenshots/screenshots/verify-revoked.png)
