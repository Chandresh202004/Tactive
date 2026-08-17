const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { dbGet } = require('../config/db');
require('dotenv').config();

const login = async (req, res) => {
  const { email, password } = req.body;

  // Validate request body
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    // Find user
    const user = await dbGet('SELECT * FROM Users WHERE email = ?', [email.trim().toLowerCase()]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // Verify password
    const isPasswordValid = bcrypt.compareSync(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // Generate JWT
    const token = jwt.sign(
      {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      process.env.JWT_SECRET || 'super_secret_jwt_key_123_leave_approval_system',
      { expiresIn: '8h' }
    );

    // Return success response with user info and token
    return res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        leaveBalance: user.leaveBalance
      }
    });
  } catch (error) {
    console.error('Login controller error:', error);
    return res.status(500).json({ error: 'An internal server error occurred.' });
  }
};

module.exports = {
  login
};
