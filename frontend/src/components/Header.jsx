import React from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import logo from '../assets/images/logo.png'
import { UserContext } from "../../context/userContext"
import { useContext } from "react"
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast"
import styles from '../assets/css/components.css/header.module.css'

export default function Header() {
  const navigate = useNavigate();
  const { user, setUser } = useContext(UserContext);
  const handleLogout = async () => {
    try {
      const { data } = await axios.get('/logout'); // Gọi đến backend xóa cookie
      setUser && setUser(null); // Xóa user ở frontend context (nếu có)
      toast.success(data.message || 'Đăng xuất thành công');
      navigate('/login'); // Chuyển hướng về login
    } catch (error) {
      console.log(error);
      toast.error('Có lỗi xảy ra khi đăng xuất');
    }
  };
  return (
    <header className={styles.Header}>
      <div className={styles.groupheader}>
        <img src={logo} alt="Logo" className={styles.logo} />
        <h1 className={styles.h1}>My Website</h1>
      </div>
      <nav className={styles.nav}>
        <div className={styles.navLinks}>
          <Link to="/" className={styles.link}>Home</Link>
          {!user && (
            <>
              <Link to="/login" className={styles.link}>Login</Link>
              <Link to="/register" className={styles.link}>Register</Link>
            </>
          )}
          {user && <Link to="/profile" className={styles.link}>Profile</Link>}
        </div>
        {user && <button onClick={handleLogout} className={styles.button}>Logout</button>}
      </nav>
    </header>
  );
}
