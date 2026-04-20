import express, { urlencoded } from 'express'
import authRouter from './routes/auth.routes.js';
import cookieParser from 'cookie-parser';

// Create the Express application
const app = express();

// ---- MIDDLEWARE ----
// Allow the server to understand JSON request bodies
app.use(express.json());
app.use(express.urlencoded( {extended: true }))
app.use(cookieParser());

// ---- ROUTES ----
// Auth routes: /api/auth/register and /api/auth/login
app.use('/api/auth', authRouter);

// ---- START SERVER ----
const PORT = 3000;

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});
