import fs from 'fs/promises';
import path from 'path';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const filePath = path.join(process.cwd() + '/src/database/users.json')
console.log(filePath)

export const postRegister = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // --- Validation ---
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide name, email, and password' });
    }

    // Check if a user with this email already exists
    const data = await fs.readFile(filePath, 'utf-8');
    const users = JSON.parse(data || '[]');

    if (users.find(user => user.email === email)) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // --- Save user to database ---
    const user = {
      name,
      email,
      password: hashedPassword,
    };

    users.push(user)

    await fs.writeFile(filePath, JSON.stringify(users, null, 2));

    // --- Return user info + token ---
    res.status(201).json({
      success: true,
      message: "User Created Successfully",
    });

  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: `Server error during registration: ${error.message}` });
  }
};

export const postLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Basic Validation
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    // 2. Read the "database"
    const data = await fs.readFile(filePath, 'utf-8');
    const users = JSON.parse(data || '[]');

    // 3. Find user by email
    const user = users.find(u => u.email === email);
    if (!user) {
      // Use a generic message for security so attackers don't know which part is wrong
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // 4. Check Password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // 5. JWT token Generate
    const token = jwt.sign({ 
      email: email,
      name: user.name
    }, process.env.JWT_SECRET, 
  { expiresIn: '1d'})

    res.status(200)
    .cookie("token", token)
    .json({
      success: true,
      message: "Login successful",
      user: user
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

export const getHome = (req, res) => {
  res.send("Yes Home")
}

export const getLogout = (req, res) => {
  res.clearCookie("token").json({
    message: "Logout Successfull"
  })
}
