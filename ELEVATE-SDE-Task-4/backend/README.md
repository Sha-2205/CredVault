# CredVault Backend (ELEVATE SDE Task 3)
- **Backend:** Node.js with Express
- **Database:** SQLite (`credvault.db`, created on first start)

## Run
    npm install
    npm start

Runs on `http://localhost:5000`. Optional environment variables: `PORT`, `JWT_SECRET` (if unset, a random one is used and logins expire on restart).

Admin login: `admin` / `admin`. Send the token on admin routes as `Authorization: Bearer <token>`.

## API
| Method | Endpoint | Body | Success | Errors |
|---|---|---|---|---|
| POST | /api/applications | name, phone, gender, city, state | 201 | 400 |
| GET | /api/applications/track/:applicationId | | 200 | 404 |
| GET | /api/certificates/verify/:certificateId | | 200 | 404 |
| POST | /api/admin/login | username, password | 200 | 401 |
| GET | /api/admin/applications | | 200 | 401 |
| PATCH | /api/admin/applications/:applicationId/approve | | 200 | 401, 404, 409 |
| PATCH | /api/admin/applications/:applicationId/reject | reason (optional) | 200 | 401, 404, 409 |
| GET | /api/admin/certificates | | 200 | 401 |
| GET | /api/admin/certificates/:certificateId/revoke | | 200 | 401, 404, 409 |

IDs look like `APP-0001` and `CERT-0001` (leave out `#` in URLs).
