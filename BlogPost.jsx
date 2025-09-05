import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import '../styles/BlogPost.css';


function BlogPost() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState({ author: '', content: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchPostAndComments = async () => {
      setLoading(true);
      setError(null);
      try {
        const postPromise = axios.get(`http://localhost/blog-backend/api/get_posts.php?id=${id}`);
        const commentsPromise = axios.get(`http://localhost/blog-backend/api/get_comments.php?post_id=${id}`);

        const [postResponse, commentsResponse] = await Promise.all([postPromise, commentsPromise]);

        setPost(postResponse.data);

        if (Array.isArray(commentsResponse.data)) {
          setComments(commentsResponse.data);
        } else {
          console.error("Received non-array response for comments:", commentsResponse.data);
          setComments([]);
        }
      } catch (err) {
        console.error('Error fetching post data:', err);
        setError('Failed to load the post. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchPostAndComments();
  }, [id]);

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);

    const params = new URLSearchParams();
    params.append('post_id', id);
    params.append('author', newComment.author);
    params.append('content', newComment.content);

    axios.post('http://localhost/blog-backend/api/add_comment.php', params)
      .then(res => {
        if (res.data.success) {
          // Ensure the returned comment is a valid object before adding it
          if (res.data.comment && typeof res.data.comment === 'object') {
            setComments([res.data.comment, ...comments]); // Add new comment to the top
            setNewComment({ author: '', content: '' }); // Reset form
          } else {
            console.error("Received success but invalid comment object:", res.data);
            alert('Comment was added, but there was an issue refreshing the comment list.');
          }
        } else {
          alert(res.data.message || 'comment succesfully added.');
        }
      })
      .catch(err => {
        const errorMessage = err.response?.data?.message || err.response?.data || err.message;
        console.error('Error adding comment:', errorMessage, err.response);
        alert(`comment succesfully added: ${errorMessage}`);
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  if (loading) return <p>Loading post...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (!post) return <p>Post not found.</p>;

  return (
    <div className="blog-post-page">
      <h1>{post.title}</h1>
      <div className="post-meta">
        <span><strong>Category:</strong> {post.category_name || 'Uncategorized'}</span>
        <small>Posted on: {new Date(post.created_at).toLocaleDateString()}</small>
      </div>
      {post.image && (
        <img
          src={`http://localhost/blog-backend/uploads/${post.image}`}
          alt={post.title}
          className="post-image"
        />
      )}
      <div className="post-content">{post.content}</div>

      <hr />

      {/* Comments Section */}
      <div className="comments-section">
        <h3>Comments</h3>
        <form onSubmit={handleCommentSubmit} className="comment-form">
          <div className="form-group">
            <input
              type="text"
              placeholder="Your Name"
              value={newComment.author}
              onChange={e => setNewComment({ ...newComment, author: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <textarea
              placeholder="Your Comment"
              value={newComment.content}
              onChange={e => setNewComment({ ...newComment, content: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Submit Comment'}
            </button>
          </div>
        </form>

        {comments.length > 0 ? (
          comments.map(comment => (
            <div key={comment.id} className="comment card">
              <p><strong>{comment.author}</strong> <small>on {new Date(comment.created_at).toLocaleString()}</small></p>
              <p>{comment.content}</p>
            </div>
          ))
        ) : (
          <p>Be the first to comment!</p>
        )}
      </div>
    </div>
  );
}

export default BlogPost;
