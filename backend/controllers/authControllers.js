const User = require('../models/user');
const { hashPassword, comparePasswords } = require('../helpers/auth');
const jwt = require('jsonwebtoken');

const test = (req, res) => {
  res.json({ message: 'Hello from the server!' });
}
// Register endpoint
const registerUser = async (req, res) => {
  // Register a new user
  try {
    const { name, email, password } = req.body;
    // check if the name entered
    if (!name) {
      return res.json({ error: 'Name is required' });
    }
    //check if password is good
    if (!password || password.length < 6) {
      return res.json({ error: 'Password is required and should be at least 6 characters long' });
    }
    // check email 
    const exist = await User.findOne({ email });
    if (exist) {
      return res.json({ error: 'Email is take already' });
    }
    // hash password
    const hashedPassword = await hashPassword(password);
    // create new user
    const user = await User.create({ 
      name, 
      email, 
      password: hashedPassword
    });
    return res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      },
      message: 'User created successfully'
    });
  } catch (error) {
    console.log(error);
    return res.json({ error: 'Something went wrong' });
  }
}
// Login endpoint
const loginUser = async (req, res) => {
  // Login a registered user
  try {
    const { email, password } = req.body;
    // check email 
    const user = await User.findOne({ email });
    if (!user) {
      return res.json({ error: 'Invalid email' });
    }
    // check password
    const match = await comparePasswords(password, user.password);
    if (match) {
      jwt.sign(
        { 
          email: user.email, 
          id: user._id, 
          name: user.name
        },
        process.env.JWT_SECRET,
        {},
        (err, token) => {
          if (err) {
            console.log(err);
            return res.status(500).json({ error: 'Error signing token' });
          }

          // Set the cookie and send response
          res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production', // Use secure in production
            sameSite: 'strict',
            maxAge: 24 * 60 * 60 * 1000 // 24 hours
          }).json({
            message: 'Login successful',
            user: {
              id: user._id,
              name: user.name,
              email: user.email,
              role: user.role
            }
          });
        });
    }
    if (!match) {
      return res.json({ error: 'password does not match' });
    }
  }
  catch (error) {
    console.log(error);
    return res.json({ error: 'Something went wrong' });
  }
}

// Logout endpoint
const logoutUser = async (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logout successful' });
}

// get profile endpoint
const getProfile = async (req, res) => {
  const {token} = req.cookies;
  if (token) {
    jwt.verify(token, process.env.JWT_SECRET, async (err, decoded) => {
      if (err) throw err;
      const user = await User.findById(decoded.id)
      res.json({
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      });
    });
  } else {
    res.json(null);
  }
}

module.exports = { test, registerUser, loginUser, logoutUser, getProfile };