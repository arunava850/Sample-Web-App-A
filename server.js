import express from 'express';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import axios from 'axios';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4000;
const APP_BASE_URL = process.env.APP_BASE_URL || `http://localhost:${PORT}`;
const CENTRAL_AUTH_BASE_URL = process.env.CENTRAL_AUTH_BASE_URL || 'https://auth.yourdomain.com';

// Middleware
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Set EJS as view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ====================================
// ROUTES
// ====================================

/**
 * GET /
 * Home route - shows login button if not authenticated
 * Redirects to /dashboard if already authenticated
 */
app.get('/', async (req, res) => {
  try {
    // Check if user is authenticated by calling Central Auth API
    // This verifies the session cookie server-side
    const response = await axios.get(`${CENTRAL_AUTH_BASE_URL}/api/me`, {
      headers: {
        Cookie: req.headers.cookie || '',
      },
      withCredentials: true,
      validateStatus: (status) => status < 500, // Don't throw on 401
    });

    // If authenticated (200 OK), redirect to dashboard
    if (response.status === 200) {
      return res.redirect('/dashboard');
    }

    // Not authenticated - show login page
    res.render('index', {
      loginUrl: `${CENTRAL_AUTH_BASE_URL}/login?return_to=${encodeURIComponent(`${APP_BASE_URL}/auth/callback`)}`,
    });
  } catch (error) {
    // Fail closed - on any error, show login
    console.error('Auth check error:', error.message);
    res.render('index', {
      loginUrl: `${CENTRAL_AUTH_BASE_URL}/login?return_to=${encodeURIComponent(`${APP_BASE_URL}/auth/callback`)}`,
    });
  }
});

/**
 * GET /auth/callback
 * Callback route after Central Auth login
 * Does NOT process tokens - assumes Central Auth cookie exists
 * Redirects to /dashboard
 */
app.get('/auth/callback', (req, res) => {
  // No token processing - Central Auth sets session cookie
  // Simply redirect to dashboard which will verify auth server-side
  res.redirect('/dashboard');
});

/**
 * GET /dashboard
 * Protected dashboard route
 */
app.get('/dashboard', async (req, res) => {
  try {
    console.log('--- Dashboard Debug ---');
    console.log('1. User visited /dashboard');
    console.log('2. Incoming Cookies from Browser:', req.headers.cookie || 'NONE');

    // Server-side auth verification
    const response = await axios.get(`${CENTRAL_AUTH_BASE_URL}/api/me`, {
      headers: {
        Cookie: req.headers.cookie || '',
      },
      withCredentials: true,
      validateStatus: (status) => status < 500,
    });

    console.log(`3. Central Auth Response Status: ${response.status}`);

    if (response.status === 401) {
      console.log('4. Auth failed: 401 Unauthorized. Redirecting to /');
      return res.redirect('/');
    }

    if (response.status !== 200) {
      console.error('4. Unexpected status:', response.status);
      return res.redirect('/');
    }

    console.log('4. Auth successful! Rendering dashboard.');
    const userInfo = response.data;
    res.render('dashboard', {
      user: userInfo,
      logoutUrl: `${CENTRAL_AUTH_BASE_URL}/logout`,
    });
  } catch (error) {
    console.error('!!! Dashboard Error !!!');
    console.error(error.message);
    res.redirect('/');
  }
});

/**
 * GET /logout
 * Logout route - redirects to Central Auth logout
 */
app.get('/logout', (req, res) => {
  res.redirect(`${CENTRAL_AUTH_BASE_URL}/logout`);
});

// Health check route (optional but useful)
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`Spoke Web App running on http://localhost:${PORT}`);
  console.log(`APP_BASE_URL: ${APP_BASE_URL}`);
  console.log(`CENTRAL_AUTH_BASE_URL: ${CENTRAL_AUTH_BASE_URL}`);
});
