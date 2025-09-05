import React, { useEffect, useState } from 'react';
import axios from 'axios';  //requests to backend
import { Link } from 'react-router-dom'; // creating navigation links that don't trigger a full page reload.
import '../styles/AdminDashboard.css';


function AdminDashboard() {
  const [posts, setPosts] = useState([]);  //hold the list of post objects fetched from the API.

  useEffect(() => {
    axios.get('http://localhost/blog-backend/api/get_posts.php')
      .then(res => {
        if (Array.isArray(res.data)) {
          setPosts(res.data);
        } else {
          console.error("Received non-array response for posts:", res.data);
          setPosts([]);
        }
      })
      .catch(err => {
        console.error('Error fetching posts:', err);
        setPosts([]);
      });
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        const params = new URLSearchParams();
        params.append('id', id);
        const res = await axios.post('http://localhost/blog-backend/api/delete_post.php', params);
        //Sends the delete request to the delete_post.php endpoint
        if (res.data.success) {
          setPosts(posts.filter(post => post.id !== id));
        } else {
          alert(res.data.message || 'Failed to delete post.');
        }
      } catch (err) { 
        const errorMessage = err.response?.data?.message || err.response?.data || err.message;
        console.error('Error deleting post:', errorMessage, err.response);
        alert(`Failed to delete post: ${errorMessage}`);
      }
    }
  };


  return (
    <div className="admin-dashboard">
      <h2>Admin Dashboard</h2>
      <div className="admin-actions">
        <Link to="/create"><button>Create New Post</button></Link>
        <Link to="/admin/categories"><button>Manage Categories</button></Link>
      </div>
      {posts.length === 0 ? (
        <p>No posts found.</p>
      ) : (
        <div className="post-management-list">
          {posts.map(post => (
            <div key={post.id} className="post-management-item card">
              {post.image && (
                <img
                  src={`http://localhost/blog-backend/uploads/${post.image}`}
                  alt={post.title}
                  className="post-management-image"
                />
              )}
              <div className="post-management-details">
                <h3>{post.title}</h3>
                <p><strong>Category:</strong> {post.category_name || 'Uncategorized'}</p>
                <div className="post-management-actions">
                  <Link to={`/edit/${post.id}`}><button className="btn-edit">Edit</button></Link>
                  <button onClick={() => handleDelete(post.id)} className="btn-delete" style={{backgroundColor:"red", color:"white", border:"none"}}>Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
