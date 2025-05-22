const Book = require('../models/book');
const Category = require('../models/category');
const fs = require('fs');
const path = require('path');

const getAllBooks = async (req, res) => {
  try {
    const books = await Book.find().populate('category');
    res.status(200).json(books);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching books' });
  }
}

const getBookById = async (req, res) => {
  const { id } = req.params;
  try {
    const book = await Book.findById(id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    res.status(200).json(book);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching book' });
  }
}

const createBook = async (req, res) => {
  const { title, author, description, price, category, type, contentUrl, coverImage, isPaid } = req.body;
  
  // Validate category có tồn tại (nếu có model Category, thêm check)
  if (!category) {
    return res.status(400).json({ message: 'Category is required' });
  }

  try {
    const newBook = new Book({
      title,
      author,
      description,
      price: isPaid ? price : 0, // nếu không trả phí thì giá 0
      category,
      type,
      contentUrl,
      coverImage,
      isPaid
    });

    await newBook.save();
    res.status(201).json(newBook);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error creating book', error: error.message });
  }
};

const removeFile = (filePath) => {
  const fullPath = path.join(__dirname, '..', filePath);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
};

const updateBook = async (req, res) => {
  const { id } = req.params;
  const {
    title,
    author,
    description,
    type,
    price,
    category,
    isPaid,
    contentUrl,
    coverImage,
    oldCoverImage,
    oldContentUrl
  } = req.body;

  try {
    const book = await Book.findById(id);
    if (!book) return res.status(404).json({ message: 'Book not found' });

    // Nếu ảnh mới khác ảnh cũ, xóa ảnh cũ
    if (oldCoverImage && oldCoverImage !== coverImage) {
      removeFile(oldCoverImage);
    }
    // Nếu file nội dung mới khác file cũ, xóa file cũ
    if (oldContentUrl && oldContentUrl !== contentUrl) {
      removeFile(oldContentUrl);
    }

    // Cập nhật
    book.title = title;
    book.author = author;
    book.description = description;
    book.type = type;
    book.price = price;
    book.category = category;
    book.isPaid = isPaid;
    book.coverImage = coverImage;
    book.contentUrl = contentUrl;

    await book.save();
    res.status(200).json(book);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Update failed' });
  }
};


const deleteBook = async (req, res) => {
  const { id } = req.params;
  try {
    const book = await Book.findById(id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    // Xóa file ảnh bìa nếu tồn tại
    if (book.coverImage) {
      removeFile(book.coverImage);
    }
    // Xóa file nội dung nếu tồn tại
    if (book.contentUrl) {
      removeFile(book.contentUrl);
    }
    // Xóa sách trong DB
    await book.deleteOne();
    res.status(200).json({ message: 'Book deleted successfully' });
  } catch (error) {
    console.error('Delete book error:', error);
    res.status(500).json({ message: 'Failed to delete book' });
  }
};

module.exports = {
  getAllBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook
}