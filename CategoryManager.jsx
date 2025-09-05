import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import '../styles/CategoryManager.css';


const CategoryManager = () => {
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');

  //useCallback hook with an empty dependency array [] ensures that this function definition is created only once and doesn't change on re-renders
  const fetchCategories = useCallback(() => {
    axios.get('http://localhost/blog-backend/api/categories.php')
      .then(res => {
        if (Array.isArray(res.data)) {
          setCategories(res.data);
        } else {
          console.error("Received non-array response for categories:", res.data);
          setCategories([]);
        }
      })
      .catch(err => {
        console.error('Error fetching categories:', err);
        setCategories([]);
      });
  }, []); // useCallback ensures this function is not recreated on every render

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleAdd = useCallback(() => {
    if (!newCategory.trim()) return;
    // Send data as form-urlencoded so PHP can read it from $_POST
    const params = new URLSearchParams();
    params.append('name', newCategory.trim());

    axios.post('http://localhost/blog-backend/api/add_category.php', params)
      .then((res) => {
        if (res.data.success) {
          setNewCategory('');
          fetchCategories();
        } else {
          alert(res.data.message || 'Failed to add category.');
        }
      })
      .catch(err => {
        const errorMessage = err.response?.data?.message || err.response?.data || err.message;
        console.error('Error adding category:', errorMessage, err.response);
        alert(`Failed to add category: ${errorMessage}`);
      });
  }, [newCategory, fetchCategories]);

  const handleEdit = (id, name) => {
    setEditingId(id);
    setEditingName(name);
  };

  const handleUpdate = useCallback(() => {
    if (!editingName.trim()) return;
    const params = new URLSearchParams();
    params.append('id', editingId);
    params.append('name', editingName.trim());

    axios.post('http://localhost/blog-backend/api/update_category.php', params).then((res) => {
      if (res.data.success) {
        setEditingId(null);
        setEditingName('');
        fetchCategories();
      } else {
        alert(res.data.message || 'Failed to update category.');
      }
    }).catch(err => {
      const errorMessage = err.response?.data?.message || err.response?.data || err.message;
      console.error('Error updating category:', errorMessage, err.response);
      alert(`Failed to update category: ${errorMessage}`);
    });
  }, [editingId, editingName, fetchCategories]);

  const handleDelete = useCallback((id) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      const params = new URLSearchParams();
      params.append('id', id);
      axios.post('http://localhost/blog-backend/api/delete_category.php', params)
        .then((res) => {
          if (res.data.success) {
            fetchCategories();
          } else {
            alert(res.data.message || 'Failed to delete category.');
          }
        })
        .catch(err => {
          const errorMessage = err.response?.data?.message || err.response?.data || err.message;
          console.error('Error deleting category:', errorMessage, err.response);
          alert(`Failed to delete category: ${errorMessage}`);
        });
    }
  }, [fetchCategories]);


  return (
    <div className="category-manager">
      <h2>Category Manager</h2>
      <div className="add-category-form card">
        <input
          type="text"
          placeholder="New category name"
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
        />
        <button onClick={handleAdd} className="btn-add">Add Category</button>
      </div>

      <ul className="category-list">
        {categories.map(cat => (
          <li key={cat.id} className="category-item card">
            {editingId === cat.id ? (
              <div className="edit-view">
                <input
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                />
                <div className="edit-actions">
                  <button onClick={handleUpdate} className="btn-save">Save</button>
                  <button onClick={() => setEditingId(null)} className="btn-cancel">Cancel</button>
                </div>
              </div>
            ) : (
              <div className="display-view">
                <span>{cat.name}</span>
                <div className="item-actions">
                  <button onClick={() => handleEdit(cat.id, cat.name)} className="btn-edit">Edit</button>
                  <button onClick={() => handleDelete(cat.id)} className="btn-delete"style={{backgroundColor:"red", color:"white", border:"none"}}>Delete</button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default CategoryManager;
