const mongoose = require('mongoose');
const { Schema } = mongoose;

// Định nghĩa schema cho Book
const bookSchema = new mongoose.Schema({
  title: String,
  description: String,
  type: { type: String, enum: ['truyen', 'sach'], required: true }, // ví dụ
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  author: String,
  isPaid: { type: Boolean, default: false },
  price: { type: Number, default: 0 },
  contentUrl: String, // có thể là file, link pdf hoặc link ảnh truyện
  coverImage: String,
}, { timestamps: true });

// Tạo model từ schema
const BookModel = mongoose.model('Book', bookSchema);
module.exports = BookModel;