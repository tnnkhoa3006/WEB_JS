import { useEffect, useState } from 'react';
import axios from 'axios';
import styles from '../../assets/css/page.css/admin.css/bookManager.module.css';
import { toast } from 'react-hot-toast';

function ManageBooks() {
  const [books, setBooks] = useState([]);
  const [oldCoverImage, setOldCoverImage] = useState('');
  const [oldContentUrl, setOldContentUrl] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentEditId, setCurrentEditId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'sach',
    category: '',
    author: '',
    isPaid: false,
    price: 0,
    contentUrl: '',
    coverImage: ''
  });

  const fetchBooks = async () => {
    try {
      const res = await axios.get('/admin/books');
      setBooks(res.data);
    } catch (err) {
      console.error(err);
      toast.error("Không thể tải danh sách sách");
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // hàm tải file lên thư mục upload nầm trên backend
  const handleFileUpload = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    const form = new FormData();
    form.append(type === 'cover' ? 'cover' : 'content', file);

    try {
      const res = await axios.post(
        type === 'cover' ? '/upload/covers' : '/upload/contents',
        form,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );

      if (res.data?.url) {
        setFormData(prev => ({
          ...prev,
          [type === 'cover' ? 'coverImage' : 'contentUrl']: res.data.url
        }));
        toast.success(`Tải ${type === 'cover' ? 'ảnh bìa' : 'nội dung'} thành công`);
      }
    } catch (err) {
      console.error(err);
      toast.error(`Tải ${type === 'cover' ? 'ảnh bìa' : 'nội dung'} thất bại`);
    }
  };

  // hàm thên sách
  const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    if (isEditMode) {
      const res = await axios.patch(`/admin/books/${currentEditId}`, {
        ...formData,
        oldCoverImage,
        oldContentUrl,
      });
      setBooks(prev =>
        prev.map(book => book._id === currentEditId ? res.data : book)
      );
      toast.success("Cập nhật sách thành công");
    } else {
      const res = await axios.post('/admin/createbooks', formData);
      setBooks(prev => [...prev, res.data]);
      toast.success('Thêm sách thành công');
    }

    setShowModal(false);
    setIsEditMode(false);
    setCurrentEditId(null);
    resetForm();
    } catch (err) {
    console.error("Lỗi khi lưu sách:", err);
    toast.error(isEditMode ? "Cập nhật thất bại" : "Thêm sách thất bại");
    }
  };


  const handleCancel = async () => {
    try {
      if (!isEditMode) {
        if (formData.coverImage) {
          await axios.delete('/upload/delete', { data: { filePath: formData.coverImage } });
        }
        if (formData.contentUrl) {
          await axios.delete('/upload/delete', { data: { filePath: formData.contentUrl } });
        }
      }
    } catch (error) {
      console.error('Lỗi khi xóa file:', error);
      toast.error('Xóa file thất bại');
    }

    setShowModal(false);
    setIsEditMode(false);
    setCurrentEditId(null);
    resetForm();
  };

  const handleDelete = async (id) => {
  if (!window.confirm("Bạn có chắc chắn muốn xóa sách này?")) return;

  try {
    await axios.delete(`/admin/books/${id}`);
    setBooks(prev => prev.filter(book => book._id !== id));
    toast.success("Xóa sách thành công");
    } catch (error) {
      console.error("Lỗi khi xóa sách:", error);
      toast.error("Xóa sách thất bại");
    }
  };

  // hàm reset form
  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      type: 'sach',
      category: '',
      author: '',
      isPaid: false,
      price: 0,
      contentUrl: '',
      coverImage: ''
    });
    setOldCoverImage('');
    setOldContentUrl('');
  };

  return (
    <div className={styles.container}>
      <h2>Quản lý sách</h2>

      <button className={styles.addButton} onClick={() => {
        setIsEditMode(false);
        setShowModal(true);
        resetForm();
      }}>
        + Thêm sách
      </button>

      <table className={styles.bookTable}>
        <thead>
          <tr>
            <th>Tiêu đề</th>
            <th>Thể loại</th>
            <th>Tác giả</th>
            <th>Trả phí</th>
            <th>Giá</th>
            <th>Loại</th>
            <th>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {books.map((book) => (
            <tr key={book._id}>
              <td>{book.title}</td>
              <td>{book.category?.name || 'Không có'}</td>
              <td>{book.author}</td>
              <td>{book.isPaid ? 'Có' : 'Miễn phí'}</td>
              <td>{book.price}</td>
              <td>{book.type}</td>
              <td>
                <button
                  className={styles.editBtn}
                  onClick={() => {
                    setIsEditMode(true);
                    setCurrentEditId(book._id);
                    setOldCoverImage(book.coverImage);
                    setOldContentUrl(book.contentUrl);
                    setFormData({
                      title: book.title,
                      description: book.description,
                      type: book.type,
                      category: book.category?._id || '',
                      author: book.author,
                      isPaid: book.isPaid,
                      price: book.price,
                      contentUrl: book.contentUrl,
                      coverImage: book.coverImage
                    });
                    setShowModal(true);
                  }}
                >
                  Sửa
                </button>
                <button className={styles.deleteBtn} onClick={() => handleDelete(book._id)}>Xoá</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h3>{isEditMode ? 'Sửa sách' : 'Thêm sách mới'}</h3>
            <form onSubmit={handleSubmit}>
              <input type="text" name="title" placeholder="Tiêu đề" value={formData.title} onChange={handleChange} required />
              <input type="text" name="description" placeholder="Mô tả" value={formData.description} onChange={handleChange} />
              <select name="type" value={formData.type} onChange={handleChange}>
                <option value="sach">Sách</option>
                <option value="truyen">Truyện</option>
              </select>
              <input type="text" name="category" placeholder="ID danh mục" value={formData.category} onChange={handleChange} />
              <input type="text" name="author" placeholder="Tác giả" value={formData.author} onChange={handleChange} />
              <label>
                <input type="checkbox" name="isPaid" checked={formData.isPaid} onChange={handleChange} />
                Trả phí
              </label>
              {formData.isPaid && (
                <input type="number" name="price" placeholder="Giá" value={formData.price} onChange={handleChange} />
              )}

              <label>Upload nội dung sách (PDF, ePub...)</label>
              <input type="file" accept=".pdf,.epub,.txt" onChange={(e) => handleFileUpload(e, 'content')} />
              {formData.contentUrl && <p className={styles.uploadedText}>Đã tải nội dung: {formData.contentUrl}</p>}

              <label>Upload ảnh bìa</label>
              <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, 'cover')} />
              {formData.coverImage && <p className={styles.uploadedText}>Đã tải ảnh bìa: {formData.coverImage}</p>}

              <div className={styles.modalActions}>
                <button type="submit">Lưu</button>
                <button type="button" onClick={handleCancel}>Hủy</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


export default ManageBooks;
