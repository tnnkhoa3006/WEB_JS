import React from 'react'
import axios from 'axios'
import styles from '../../assets/css/page.css/admin.css/userManager.module.css'
import { toast } from 'react-hot-toast'
import { useEffect, useState } from 'react'


function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [editingUserId, setEditingUserId] = useState(null);
  const [newRole, setNewRole] = useState('');

  const fetchUsers = async () => {
    try {
      const res = await axios.get('/admin/users');
      setUsers(res.data);
    } catch (err) {
      toast.error('Lỗi khi tải danh sách người dùng');
      console.error(err);
    }
  };

  const handleDelete = async (userId) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa người dùng này?')) return;
    try {
      await axios.delete(`/admin/users/${userId}`);
      toast.success('Đã xóa người dùng');
      fetchUsers();
    } catch (err) {
      toast.error('Lỗi khi xóa người dùng');
      console.error(err);
    }
  };

  const handleUpdateRole = async (userId) => {
    try {
      await axios.patch(`/admin/users/${userId}`, { role: newRole });
      toast.success('Cập nhật quyền thành công');
      setEditingUserId(null);
      fetchUsers();
    } catch (err) {
      toast.error('Lỗi khi cập nhật quyền');
      console.error(err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);


  return (
    <div className={styles.container}>
      <h2>Quản lý người dùng</h2>
      <table className={styles.userTable}>
        <thead>
          <tr>
            <th>Tên</th>
            <th>Email</th>
            <th>Quyền</th>
            <th>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user._id}>
              <td>{user.name || 'Chưa có tên'}</td>
              <td>{user.email}</td>
              <td>
                {editingUserId === user._id ? (
                  <>
                    <select
                      value={newRole}
                      onChange={(e) => setNewRole(e.target.value)}
                    >
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                    <button onClick={() => handleUpdateRole(user._id)}>Lưu</button>
                    <button onClick={() => setEditingUserId(null)}>Hủy</button>
                  </>
                ) : (
                  <>
                    {user.role}
                    <button
                      onClick={() => {
                        setEditingUserId(user._id);
                        setNewRole(user.role);
                      }}
                    >
                      Sửa
                    </button>
                  </>
                )}
              </td>
              <td>
                <button onClick={() => handleDelete(user._id)}>Xóa</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default ManageUsers
