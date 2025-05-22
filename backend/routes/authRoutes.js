const express = require('express');
const router = express.Router();
const cors = require('cors');
const { test, registerUser, loginUser, logoutUser, getProfile } = require('../controllers/authControllers');
const { stats } = require('../controllers/statsControllers');
const { getAllUsers, getUserById, updateRollUser, deleteUser } = require('../controllers/userManageControllers');
const { getAllBooks, getBookById, createBook, updateBook, deleteBook } = require('../controllers/bookManageControllers');
const {   uploadCover, uploadContent, uploadCoverImage, uploadBookContent, deleteFileController } = require('../controllers/uploadControllers');

router.use(
    cors({
        origin: 'http://localhost:5173',
        credentials: true,
    })
)

// Public routes
router.get('/test', test);
router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/logout', logoutUser);
router.get('/profile', getProfile);

// Admin routes
router.get('/admin/stats', stats);
router.get('/admin/users', getAllUsers);
router.get('/admin/users/:id', getUserById);
router.patch('/admin/users/:id', updateRollUser);
router.delete('/admin/users/:id', deleteUser);
router.get('/admin/books', getAllBooks);
router.get('/admin/books/:id', getBookById);
router.post('/admin/createbooks', createBook);
router.patch('/admin/books/:id', updateBook);
router.delete('/admin/books/:id', deleteBook);

// Upload routes
router.post('/upload/covers', uploadCover.single('cover'), uploadCoverImage);
router.post('/upload/contents', uploadContent.single('content'), uploadBookContent);
router.delete('/upload/delete', deleteFileController);




module.exports = router;
