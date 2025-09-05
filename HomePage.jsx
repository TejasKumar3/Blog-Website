import React, { useState, useEffect } from 'react';
import axios from 'axios';  // gets posts from backend
import { Link } from 'react-router-dom';  // library for handling navigation in a single-page application
import '../styles/HomePage.css';


function HomePage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('http://localhost/blog-backend/api/get_posts.php')
      .then(res => {
        if (Array.isArray(res.data)) {
          setPosts(res.data);
        } else {
          console.error("Received non-array response for posts:", res.data);
          setPosts([]);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching posts:', err);
        setPosts([]);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <p>Loading posts...</p>;
  }

  return (
    <div className="home-page">
      <h1>Latest Posts</h1>
      {posts.length === 0 ? (
        <p>No posts have been published yet.</p>
      ) : (
        <div className="post-list">
          {posts.map(post => (
            <div key={post.id} className="post-preview-card card">
              {post.image && (
                <img
                  src={`http://localhost/blog-backend/uploads/${post.image}`}
                  alt={post.title}
                  className="post-preview-image"
                />
              )}
              <div className="post-preview-content">
                <h2>{post.title}</h2>
                <p className="post-preview-category"><strong>Category:</strong> {post.category_name || 'Uncategorized'}</p>
                <p>{post.content.substring(0, 200)}...</p>
                <Link to={`/post/${post.id}`}>
                  <button>Read More & Comment</button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default HomePage;
