import React, { useState, useEffect } from 'react'; //managing state and side effects.
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import '../styles/CreatePost.css';

function CreatePost() {
  const { id } = useParams(); // if editing, post ID will be in URL
  const navigate = useNavigate();

  //useState is used to create state for each part of the form
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [image, setImage] = useState(null); // State to hold the selected image file
  const [categories, setCategories] = useState([]);

  // Fetching categories
  useEffect(() => {
    axios.get('http://localhost/blog-backend/api/categories.php')
      .then(res => {
        if (Array.isArray(res.data)) {
          setCategories(res.data);
        } else {
          console.error("Received non-array response for categories:", res.data);
          setCategories([]);
        }
      })
      .catch(err => console.error('Error fetching categories:', err))
      .finally(() => setCategories(prev => Array.isArray(prev) ? prev : [])); // Ensure it's always an array
  }, []);

  // In editing, fetch post data
  useEffect(() => {
    if (id) {
      axios.get(`http://localhost/blog-backend/api/get_posts.php?id=${id}`)
        .then(res => {
          const post = res.data;
          setTitle(post.title);
          setContent(post.content);
          setCategoryId(post.category_id || ''); // Ensure categoryId is set, default to empty string if null
        })
        .catch(err => console.error('Error fetching post:', err));
    }
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('title', title);
    formData.append('content', content);
    formData.append('category_id', categoryId);
    if (image) formData.append('image', image);
    if (id) formData.append('post_id', id); // for editing
    console.log(formData);
    
    try {
      const endpoint = id
        ? 'http://localhost/blog-backend/api/edit_post.php'
        : 'http://localhost/blog-backend/api/upload_post.php';

      const res = await axios.post(endpoint, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      console.log(res);
      

      if (res.data.success) {
        alert(id ? 'Post updated!' : 'Post created!');
        navigate('/admin/dashboard');
      } else {
        alert(res.data.message || 'An error occurred while saving the post.');
      }
    } catch (err) {
      console.error('Error saving post:', err);
      const errorMessage = err.response?.data?.message || err.response?.data || err.message;
      alert(`Error saving post: ${errorMessage}`);
    }
  };

  return (
    <div className="create-post-page">
      <h2>{id ? 'Edit Post' : 'Create New Post'}</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={e => setTitle(e.target.value)}
          required
        />
        <textarea
          placeholder="Content"
          value={content}
          onChange={e => setContent(e.target.value)}
          required
        />
        <select value={categoryId} onChange={e => setCategoryId(e.target.value)}>
          <option value="">Select Category</option>
          {categories.map(cat => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
        <input type="file" onChange={e => setImage(e.target.files[0])} />
        <button type="submit">{id ? 'Update Post' : 'Create Post'}</button>
      </form>
    </div>
  );
}

export default CreatePost;
