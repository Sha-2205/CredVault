# CredVault — Certificate Issuing & Verification Platform (Backend)

Backend application developed as part of the **ELEVATE SDE Internship – Task 3**. It provides APIs for submitting certificate applications, tracking application status, issuing certificates, and verifying or revoking certificates.

## Technology Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| Database | SQLite (`node:sqlite`) |
| Authentication | JWT |
| Password Security | Hashed admin password |

## Getting Started

**Prerequisites:** Node.js 22.13 or newer and npm.

### Installation

```bash
git clone https://github.com/Sha-2205/CredVault.git
cd CredVault/ELEVATE-SDE-Task-3
npm install
```

### Start the Server

```bash
npm start
```

The API runs at:

```text
http://localhost:5000
```

The SQLite database file (`database.sqlite`) and required tables are created automatically when the server starts for the first time.

An `ExperimentalWarning` related to SQLite may appear during startup. The server can still run normally.

**Default admin credentials (local demo only):**

- Username: `admin`
- Password: `admin`

## API Endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/applications` | Public | Submit a certificate application |
| GET | `/api/applications/track/:applicationId` | Public | Track an application |
| GET | `/api/certificates/verify/:certificateId` | Public | Verify a certificate |
| POST | `/api/admin/login` | Public | Admin login |
| GET | `/api/admin/applications` | Admin | List all applications |
| PATCH | `/api/admin/applications/:applicationId/approve` | Admin | Approve an application |
| PATCH | `/api/admin/applications/:applicationId/reject` | Admin | Reject an application |
| GET | `/api/admin/certificates` | Admin | List issued certificates |
| GET | `/api/admin/certificates/:certificateId/revoke` | Admin | Revoke a certificate |

Admin-protected routes require a valid JWT token in the request header:

```http
Authorization: Bearer <token>
```

The token is valid for **2 hours**.

## API Examples

### 1. Submit an Application

**POST** `/api/applications`

Request body:

```json
{
  "name": "Asha",
  "phone": "9876543210",
  "gender": "Female",
  "city": "Chennai",
  "state": "Tamil Nadu"
}
```

Sample response (`201 Created`):

```json
{
  "success": true,
  "message": "Application submitted successfully",
  "applicationId": "APP-0001",
  "status": "Pending"
}
```

### 2. Admin Login

**POST** `/api/admin/login`

Request body:

```json
{
  "username": "admin",
  "password": "admin"
}
```

The response provides a JWT token for accessing protected admin endpoints.

### 3. Reject an Application

**PATCH** `/api/admin/applications/:applicationId/reject`

Optional request body:

```json
{
  "reason": "Incomplete details"
}
```

The rejection reason is returned in the response but is not stored in the database.

## Database Design

SQLite stores the application, certificate, and administrator information in three tables.

| Table | Columns |
|---|---|
| `applications` | applicationId, name, phone, gender, city, state, status, submittedAt |
| `certificates` | certificateId, applicationId, issuedOn, status |
| `admins` | username, password (stored as a hash) |

## Application Workflow

1. An applicant submits an application, which is saved with **Pending** status and a unique application ID.
2. The administrator reviews the application and approves or rejects it.
3. Only pending applications can be approved or rejected.
4. When approved, the application status changes to **Approved**, and a certificate is generated with **Valid** status.
5. A certificate can be verified publicly using its unique certificate ID.
6. When a certificate is revoked, only its status changes to **Revoked**. The original application remains **Approved**.

## Validation and HTTP Status Codes

Application submission validates all five required fields. The phone number must contain 10 digits, and gender must be `Male`, `Female`, or `Other`.

| Status Code | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created successfully |
| 400 | Invalid input |
| 401 | Invalid login or missing/invalid token |
| 404 | Resource not found |
| 409 | Conflict, such as an already processed application or revoked certificate |
| 500 | Internal server error |

## Project Structure

```text
ELEVATE-SDE-Task-3/
│
├── server.js       # Express application setup
├── db.js           # Database, table creation and admin seed
├── auth.js         # JWT creation and admin authentication
├── utils.js        # ID generation and date helpers
│
├── routes/
│   ├── public.js   # Application and certificate verification APIs
│   └── admin.js    # Admin management APIs
│
├── database.sqlite # SQLite database (created automatically)
├── .env.example    # Environment variable template
├── .gitignore
├── package.json
└── README.md
```

## Environment Configuration

The application supports the following optional environment variables:

| Variable | Purpose |
|---|---|
| `PORT` | Server port |
| `JWT_SECRET` | Secret used to sign JWT tokens |
| `CORS_ORIGIN` | Allowed frontend origin (default: `http://localhost:5173`) |
| `DB_FILE` | SQLite database file path |
| `ADMIN_USERNAME` | Initial admin username |
| `ADMIN_PASSWORD` | Initial admin password |

Admin credentials are used when the database is created for the first time. Changing these variables later does not automatically update an existing admin record.

Create your local `.env` file using `.env.example`. Do not commit `.env`, real credentials, or private secrets to GitHub.

## Testing

The backend APIs were tested using Windows PowerShell.

The following operations were tested:

- Admin login and JWT token generation.
- Application submission and status tracking.
- Retrieving applications through protected admin APIs.
- Application approval and rejection.
- Certificate generation and listing.
- Public certificate verification.
- Certificate revocation and status verification.

## Security Notes

- Administrator passwords are stored as hashes.
- Admin management routes are protected using JWT authentication.
- JWT tokens expire after 2 hours.
- Environment variables are used for application configuration.
- Default admin credentials are intended for local development and testing only.

---

**Project:** CredVault – Certificate Issuing & Verification Platform  
**Internship:** ELEVATE SDE Internship – Task 3  
**Focus:** Backend Development, REST APIs, SQLite, and JWT Authentication
