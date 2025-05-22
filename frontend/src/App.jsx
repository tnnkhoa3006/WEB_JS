import './App.css';
import { Routes, Route, useLocation } from 'react-router-dom';
import Home from './pages/public/Home';
import Login from './pages/public/Login';
import Register from './pages/public/register';
import ProFile from './pages/public/ProFile';
import Stats from './pages/admin/Stats';
import Header from './components/Header';
import AdminHeader from './components/AdminHeader';
import axios from 'axios';
import { Toaster } from 'react-hot-toast';
import { useContext } from 'react';
import { UserContextProvider, UserContext } from '../context/userContext';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageUsers from './pages/admin/ManageUsers';
import ManageBooks from './pages/admin/ManageBooks';

axios.defaults.baseURL = 'http://localhost:8000';
axios.defaults.withCredentials = true;

function AppContent() {
  const { user } = useContext(UserContext);

  return (
    <>
      {user?.role === 'admin' ? <AdminHeader /> : <Header />}

      <Toaster position="bottom-right" toastOptions={{ duration: 2000 }} />

      <Routes>
        // Public routes
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/profile" element={<ProFile />} />
        // Admin routes
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/stats" element={<Stats />} />
        <Route path="/admin/ManageUsers" element={<ManageUsers />} />
        <Route path="/admin/ManageBooks" element={<ManageBooks />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <UserContextProvider>
      <AppContent />
    </UserContextProvider>
  );
}

export default App;
