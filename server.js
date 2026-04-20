import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs/promises';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import upload from './utils/multer.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Database path
const dbPath = path.join(__dirname, 'database');
const usersFilePath = path.join(dbPath, 'users.json');

// Initialize database directory
await fs.mkdir(dbPath, { recursive: true });

// Initialize users.json if it doesn't exist
try {
  await fs.access(usersFilePath);
} catch {
  await fs.writeFile(usersFilePath, JSON.stringify([], null, 2));
}

// ---- MIDDLEWARE ----
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static('.')); // Serve static files
app.use('/public', express.static('public')); // Serve uploaded files

// JWT Verification Middleware
const verifyJWT = (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({
      message: "You are not authorized to access. Kindly login first"
    });
  }

  try {
    const decode = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decode;
    next();
  } catch (error) {
    res.status(401).json({
      message: "Invalid or expired token"
    });
  }
};

// ---- AUTHENTICATION ROUTES ----

// Register Route
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide name, email, and password' });
    }

    // Read existing users
    const data = await fs.readFile(usersFilePath, 'utf-8');
    const users = JSON.parse(data || '[]');

    // Check if user exists
    if (users.find(user => user.email === email)) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Save user
    const user = { name, email, password: hashedPassword };
    users.push(user);
    await fs.writeFile(usersFilePath, JSON.stringify(users, null, 2));

    res.status(201).json({
      success: true,
      message: "User registered successfully"
    });

  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
});

// Login Route
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    // Read users
    const data = await fs.readFile(usersFilePath, 'utf-8');
    const users = JSON.parse(data || '[]');

    // Find user
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Create JWT token
    const token = jwt.sign(
      { email: user.email, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Set cookie
    res.cookie('token', token, {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    });

    res.json({
      success: true,
      message: "Login successful",
      user: { name: user.name, email: user.email }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
});

// Logout Route
app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ success: true, message: 'Logged out successfully' });
});

// ---- FILE UPLOAD ROUTES ----

// Protected upload route
app.post('/upload', verifyJWT, upload.array('images', 12), (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ error: 'No files uploaded' });
        }
        
        const fileInfo = req.files.map(file => ({
            filename: file.filename,
            path: `/public/${file.filename}`,
            size: file.size,
            mimetype: file.mimetype
        }));
        
        res.json({ 
            success: true,
            message: 'Files uploaded successfully',
            files: fileInfo,
            user: req.user.name
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Public info route
app.get('/api/user', verifyJWT, (req, res) => {
  res.json({
    success: true,
    user: req.user
  });
});

// ---- START SERVER ----
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📝 Frontend: http://localhost:${PORT}/index.html`);
});
