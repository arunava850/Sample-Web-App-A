# Spoke Web Application - Central SSO Integration

A secure Spoke Web Application that integrates with a Central SSO service. This application uses session-based authentication exclusively, with all authentication verification performed server-side.

## Features

- ✅ Simple web interface with login button
- ✅ Central SSO authentication integration
- ✅ No direct Entra ID interaction (handled by Central Auth)
- ✅ No token handling in the application
- ✅ Session-based authentication only
- ✅ Server-side auth verification
- ✅ Fail-closed security model

## Tech Stack

- **Node.js** 18+
- **Express.js** - Web framework
- **EJS** - Template engine
- **cookie-parser** - Cookie handling
- **dotenv** - Environment variables
- **axios** - HTTP client for Central Auth API calls

## Architecture

### Security Model

- **No JWT parsing** - The app does not process JWT tokens
- **No tokens in browser** - All tokens are handled by Central Auth
- **No auth state in frontend** - All authentication is server-side
- **All auth verified server-side** - Every request verifies auth via Central Auth API
- **Fail closed** - On any auth error, users are redirected to login

### Authentication Flow

1. User visits `/`
   - If authenticated → redirect to `/dashboard`
   - If not authenticated → show "Login with SSO" button

2. User clicks login button
   - Redirects to: `https://auth.yourdomain.com/login?return_to=https://appA.yourdomain.com/auth/callback`

3. Central Auth performs authentication
   - Handles all authentication logic
   - Sets session cookie

4. User redirected to `/auth/callback`
   - No token processing
   - Assumes Central Auth cookie exists
   - Redirects to `/dashboard`

5. Dashboard displays user information
   - Server-side call to `GET https://auth.yourdomain.com/api/me`
   - If 401 → redirect to `/`
   - Else render user info

6. Logout
   - Redirects to `https://auth.yourdomain.com/logout`

## Installation

1. **Clone or download this repository**

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Create a `.env` file in the root directory:
   ```env
   PORT=4000
   APP_BASE_URL=https://appA.yourdomain.com
   CENTRAL_AUTH_BASE_URL=https://auth.yourdomain.com
   ```

   For local development:
   ```env
   PORT=4000
   APP_BASE_URL=http://localhost:4000
   CENTRAL_AUTH_BASE_URL=https://auth.yourdomain.com
   ```

## Running the Application

### Development
```bash
npm run dev
```

### Production
```bash
npm start
```

The application will start on `http://localhost:4000` (or the port specified in `.env`).

## Routes

### GET `/`
- **Purpose:** Home/login page
- **Behavior:**
  - Checks authentication via Central Auth API
  - If authenticated → redirects to `/dashboard`
  - If not authenticated → shows login button

### GET `/auth/callback`
- **Purpose:** Callback route after Central Auth login
- **Behavior:**
  - No token processing
  - Assumes Central Auth cookie exists
  - Redirects to `/dashboard`

### GET `/dashboard`
- **Purpose:** Protected dashboard
- **Behavior:**
  - Server-side verification via `GET https://auth.yourdomain.com/api/me`
  - If 401 → redirect to `/`
  - If 200 → render dashboard with user info
  - On error → fail closed, redirect to `/`

### GET `/logout`
- **Purpose:** Logout route
- **Behavior:**
  - Redirects to Central Auth logout endpoint

### GET `/health`
- **Purpose:** Health check endpoint
- **Behavior:**
  - Returns JSON with status and timestamp

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `4000` |
| `APP_BASE_URL` | Base URL of this application | `http://localhost:4000` |
| `CENTRAL_AUTH_BASE_URL` | Base URL of Central Auth service | `https://auth.yourdomain.com` |

## Central Auth API Requirements

This application expects the Central Auth service to provide:

### GET `/api/me`
- **Purpose:** Verify authentication and return user information
- **Authentication:** Session cookie (set by Central Auth)
- **Response (200 OK):**
  ```json
  {
    "id": "user-123",
    "email": "user@example.com",
    "name": "John Doe",
    // ... other user fields
  }
  ```
- **Response (401 Unauthorized):**
  - User is not authenticated

### GET `/login?return_to=<url>`
- **Purpose:** Authentication endpoint
- **Behavior:**
  - Performs authentication
  - Sets session cookie
  - Redirects to `return_to` URL after successful authentication

### GET `/logout`
- **Purpose:** Logout endpoint
- **Behavior:**
  - Clears session cookie
  - Logs user out

## Integration Notes

### Cookie Handling

- The application forwards all cookies from incoming requests to Central Auth API
- Central Auth is responsible for setting and managing session cookies
- Cookies are passed via `Cookie` header in axios requests

### Session Verification

Every protected route makes a server-side call to Central Auth `/api/me` endpoint to verify authentication. This ensures:
- Authentication state is always current
- No stale authentication data in the browser
- Central Auth has full control over session lifecycle

### Error Handling

The application follows a **fail-closed** security model:
- Any authentication error (401, network error, etc.) → redirect to login
- All auth errors are logged server-side
- No sensitive error information exposed to the client

## Production Deployment

### Security Considerations

1. **HTTPS:** Always use HTTPS in production
   - Update `APP_BASE_URL` to use `https://`
   - Ensure Central Auth uses HTTPS

2. **Environment Variables:** Never commit `.env` file
   - Use environment variables in your deployment platform
   - Use secrets management for sensitive values

3. **Cookie Settings:** Central Auth should set secure, HttpOnly cookies
   - This is handled by Central Auth service
   - No configuration needed in this app

4. **CORS:** If needed, configure CORS appropriately
   - Add CORS middleware if Central Auth requires it

### Deployment Steps

1. Set environment variables in your deployment platform
2. Install dependencies: `npm install --production`
3. Start the application: `npm start`
4. Ensure the application is accessible at `APP_BASE_URL`
5. Verify Central Auth can redirect to `APP_BASE_URL/auth/callback`

## Troubleshooting

### Common Issues

**Issue:** Redirect loop after login
- **Cause:** Cookie not being forwarded correctly
- **Solution:** Ensure cookies are being set with correct domain/path by Central Auth

**Issue:** 401 errors even after login
- **Cause:** Central Auth session expired or cookie not set
- **Solution:** Check Central Auth session configuration and cookie settings

**Issue:** Cannot connect to Central Auth
- **Cause:** Network issues or incorrect `CENTRAL_AUTH_BASE_URL`
- **Solution:** Verify the URL is correct and accessible from your server

## License

ISC
