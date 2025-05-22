const express = require('express');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const cors = require('cors');
const app = express();
const cookieParser = require('cookie-parser');


// Load environment variables first
dotenv.config();

// Middleware
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: false }));

// Database connection
mongoose.connect(process.env.MONGO_URL)
  .then(() => console.log('DB connection successful!'))
  .catch(err => console.log('DB connection error:', err));

// Routes
app.use('/', require('./routes/authRoutes'));

const port = process.env.PORT;
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});