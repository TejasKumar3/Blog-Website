import React, { useEffect } from 'react';  // use effect->deals with side effects 
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'; // library for handling navigation in a single-page application
import HomePage from './pages/HomePage';
import BlogPost from './pages/BlogPost';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import CreatePost from './pages/CreatePost';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import CategoryManager from './pages/CategoryManager';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';

function App() {
  useEffect(() => {
  }, []);

  return (
    <Router>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/post/:id" element={<BlogPost />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          
          {/* Protected Routes */}
          <Route path="/admin/dashboard" element={
            <PrivateRoute><AdminDashboard /></PrivateRoute>
          } />
          <Route
            path="/admin/categories"
            element={<PrivateRoute><CategoryManager /></PrivateRoute>}
          />
          <Route path="/create" element={
            <PrivateRoute><CreatePost /></PrivateRoute>
          } />
          <Route path="/edit/:id" element={
            <PrivateRoute><CreatePost /></PrivateRoute>
          } />
        </Routes>
      </main>
    </Router>
  );
}

export default App;
