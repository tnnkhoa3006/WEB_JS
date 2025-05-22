const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Tạo thư mục nếu chưa tồn tại
const makeDirIfNotExist = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

// Thư mục riêng cho ảnh và nội dung
const coverDir = path.join(__dirname, '..', 'uploads', 'covers');
const contentDir = path.join(__dirname, '..', 'uploads', 'contents');
makeDirIfNotExist(coverDir);
makeDirIfNotExist(contentDir);

// Cấu hình lưu ảnh bìa
const storageCover = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, coverDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, 'cover-' + uniqueSuffix + ext);
  }
});

// Cấu hình lưu nội dung sách
const storageContent = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, contentDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, 'content-' + uniqueSuffix + ext);
  }
});

// Middleware upload riêng
const uploadCover = multer({ storage: storageCover });
const uploadContent = multer({ storage: storageContent });

// Controller upload ảnh bìa
const uploadCoverImage = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Không có file ảnh.' });
  }
  const imageUrl = `/uploads/covers/${req.file.filename}`;
  res.status(200).json({ url: imageUrl });
};

// Controller upload nội dung
const uploadBookContent = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Không có file nội dung.' });
  }
  const contentUrl = `/uploads/contents/${req.file.filename}`;
  res.status(200).json({ url: contentUrl });
};


const deleteFileController = (req, res) => {
  const { filePath } = req.body;

  if (!filePath) {
    return res.status(400).json({ error: 'Thiếu đường dẫn file' });
  }

  // Chuyển URL thành đường dẫn thực tế trên máy
  const fullPath = path.join(__dirname, '..', filePath);

  fs.unlink(fullPath, (err) => {
    if (err) {
      console.error('Lỗi khi xóa file:', err);
      return res.status(500).json({ error: 'Xóa file thất bại' });
    }

    console.log(`Đã xóa file: ${fullPath}`);
    res.status(200).json({ message: 'Xóa file thành công' });
  });
};



module.exports = {
  uploadCover,
  uploadContent,
  uploadCoverImage,
  uploadBookContent, 
  deleteFileController
};
