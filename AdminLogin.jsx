import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import '../styles/AdminLogin.css';

function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {  //triggered when the form is submitted
    e.preventDefault();  // stops the browser's default behavior of reloading the page when a form is submitted

    const params = {
      username: username,
      password: password
    };


    try {
      const res = await axios.post('http://localhost/blog-backend/api/login.php', params);
      console.log(res);
      
      if (res.data.success) {
        localStorage.setItem('adminToken', res.data.token);
        navigate('/admin/dashboard');
      } else {
        setError(res.data.message || 'Invalid credentials');
      }
    } catch (err) {
      console.error('Login error:', err);
      const message = err.response?.data?.message || 'Something went wrong. Please try again.';
      setError(message);
    }
  };

  return (
    <div className="login-container">
      <div className="login-form card">
        <h2>Admin Login</h2>
        <form onSubmit={handleLogin}>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={e => setUsername(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
          <button type="submit">Login</button>
        </form>
        {error && <p className="error-text">{error}</p>}
      </div>
    </div>
  );
}

export default AdminLogin;
